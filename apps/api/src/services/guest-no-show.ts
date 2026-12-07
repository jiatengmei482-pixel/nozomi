/**
 * 司机未到：客人在官网订单页报告、上传交通费凭证（M11-13，业主 2026-12-07「ドライバー不着保証」）。
 *
 * - 报告「司机没有到」：照旧记下报告时间（ADR 0035 的 `reportDriverMissing`，运营据此联系司机、发起救援），
 *   第一次报告时自动给运营建一张客人的工单（类型「投诉」：客人能建的类型里只有它合适），之后的赔付在工单里按赔偿表的「司机未到」场景做（ADR 0034）；
 * - 上传凭证：照片存进这一单的 order_files（kind = guest_receipt），客人在工单补充说明里引用（`replyAsGuest`）。
 * 订单链接（/site/v1/order）定位订单；不是这张单的渠道一律当作不存在。
 */
import { createHash } from "node:crypto";
import { EVIDENCE_FILE_RULES, detectEvidenceType } from "@nozomi/domain";
import type { AppContext } from "../context.ts";
import { withPlatformTx, withTenantTx } from "../db/context.ts";
import { AppError } from "../errors.ts";
import { type OrderFile, insertOrderFile } from "../repos/dispatch.ts";
import { findOrderForPlatform, findSale } from "../repos/orders.ts";
import { fileTooLarge } from "./driver-trip.ts";
import { notFound } from "./errors.ts";
import type { OrderLog } from "./orders.ts";
import { reportDriverMissing } from "./rescues.ts";
import type { Ticket } from "../repos/tickets.ts";
import { createTicketForChannel } from "./tickets.ts";
import { validationFailed } from "../validation.ts";

export const GUEST_NO_SHOW_TEXTS = {
  ticketSubject: "客人报告司机没有到",
  ticketDescription: "客人在订单页报告到了用车时间司机没有到。请先联系司机和供应商，联系不上在救援队列发起救援；客人另找交通的，按赔偿表「司机未到」处理（全额退款、交通费、司机不着补偿）。",
  noFile: "没有收到照片",
  badType: "只能上传 JPEG、PNG、WebP 或 HEIC 格式的照片，且请求头 Content-Type 要和文件一致",
  notPaid: "这张订单还没有付款，不能上传凭证",
  order: "订单",
};

/** 订单链接上传的交通费凭证（照片，和司机、供应商的照片同一套限制） */
export async function uploadGuestReceipt(ctx: AppContext, channelId: string, orderId: string, declaredType: string | undefined, data: Buffer): Promise<OrderFile> {
  if (data.length === 0) throw validationFailed("body", [{ path: "/", reason: "REQUIRED", message: GUEST_NO_SHOW_TEXTS.noFile }]);
  if (data.length > EVIDENCE_FILE_RULES.maxBytes) throw fileTooLarge();
  const detected = detectEvidenceType(data);
  const declared = (declaredType ?? "").split(";")[0]?.trim().toLowerCase();
  if (detected === null || detected !== declared) throw new AppError(415, "UNSUPPORTED_MEDIA_TYPE", GUEST_NO_SHOW_TEXTS.badType, { accepted: [...EVIDENCE_FILE_RULES.contentTypes] });
  const order = await withPlatformTx(ctx.pool, async (db) => {
    const sale = await findSale(db, orderId);
    return sale === null || sale.channelId !== channelId ? null : findOrderForPlatform(db, orderId);
  });
  if (order === null) throw notFound(GUEST_NO_SHOW_TEXTS.order);
  if (order.confirmedAt === null) throw new AppError(409, "ORDER_STATE_INVALID", GUEST_NO_SHOW_TEXTS.notPaid, { status: order.status, action: "upload" });
  return withTenantTx(ctx.pool, order.tenantId, (db) =>
    insertOrderFile(db, order.tenantId, { orderId, kind: "guest_receipt", contentType: detected, data, sha256: createHash("sha256").update(data).digest("hex"), uploadedAt: ctx.now(), linkId: null, uploadedBy: null }),
  );
}

/**
 * 客人报告司机没有到。第一次报告时给运营建工单（这一单客人的工单已到上限时不建，报告照样记下）；
 * 返回这次是不是第一次、建的工单（不是第一次或没建时为 null）。
 */
export async function reportDriverMissingAsGuest(ctx: AppContext, channelId: string, orderId: string, log: OrderLog): Promise<{ first: boolean; ticket: Ticket | null }> {
  const { first } = await reportDriverMissing(ctx, channelId, orderId, log);
  if (!first) return { first, ticket: null };
  try {
    const ticket = await createTicketForChannel(ctx, channelId, orderId, { type: "complaint", subject: GUEST_NO_SHOW_TEXTS.ticketSubject, description: GUEST_NO_SHOW_TEXTS.ticketDescription, language: null, priority: null, source: "guest" });
    return { first, ticket };
  } catch (err) {
    if (err instanceof AppError && err.code === "TICKET_LIMIT_REACHED") return { first, ticket: null };
    throw err;
  }
}
