/**
 * 渠道、加价规则、双人复核在页面上的写法（ADR 0023）：类型和状态的名字、徽标、五级的说明、复核的类别和改了什么。
 * 百分比一律以基点整数进出接口；页面上写成「12.5%」。
 */
import { mfaCopy } from "./mfa-texts.ts";
import type { CancellationPolicyRule } from "../api/order-money.ts";
import { POLICY_CATEGORY_NAMES, cancelReasonName, levelName, tiersText } from "./order-money-display.ts";
import { CHANNEL_RULES, PROFILE_FIELD_NAMES, COMPENSATION_SCENARIOS, COMPENSATION_SCENARIO_NAMES, type CompensationScenario, MENU_OPERATIONS, PLATFORM_MENUS, type ServiceCategory, TICKET_STATUS_NAMES, type TicketStatus, VIEW_LINK_VERIFICATION_NAMES, type ViewLinkVerification } from "@nozomi/domain";
import type { Approval, ApprovalKind, ApprovalStatus, ChannelPricing, ChannelStatus, ChannelType, MarkupRule, TenantScope } from "../api/channels.ts";
import type { SelectableCity } from "../api/city-options.ts";
import type { ComboboxOption } from "../components/Combobox.tsx";
import type { BadgeSpec } from "../components/StatusBadge.tsx";
import { basisPointsText, percentTextToBasisPoints } from "./adjust-form.ts";
import { formatInZone } from "./dispatch-display.ts";
import { changeText } from "./fx-display.ts";
import { SERVICE_CATEGORY_NAMES, countryLabel, displayName, formatLocalDateTime } from "./master-display.ts";
import { moneyText } from "./product-display.ts";
import { noShowCopy } from "./no-show-compensation-texts.ts";
import { usdLabel } from "./order-center-display.ts";

export const CHANNELS_PAGE_PATH = "/platform/channels";
export const CHANNEL_NEW_PATH = `${CHANNELS_PAGE_PATH}/new`;
export const APPROVALS_PAGE_PATH = "/platform/approvals";
export function channelPath(id: string): string {
  return `${CHANNELS_PAGE_PATH}/${encodeURIComponent(id)}`;
}

export const CHANNEL_TYPE_NAMES: Readonly<Record<ChannelType, string>> = { own: "自营", api: "API 分销商", ota: "OTA（连接器）", offline: "线下代理" };
export const CHANNEL_TYPE_HINTS: Readonly<Record<ChannelType, string>> = {
  own: "自己的官网、App，直接调用销售端接口",
  api: "旅行社、企业差旅平台，按我们的销售端接口对接",
  ota: "Klook、Trip.com 等，由我们开发连接器适配对方的规范",
  offline: "实体旅行社、酒店前台，在后台手工下单",
};

export const CHANNEL_STATUS_BADGES: Readonly<Record<ChannelStatus, BadgeSpec>> = {
  testing: { tone: "info", label: "测试" },
  active: { tone: "success", label: "启用" },
  paused: { tone: "warning", label: "暂停" },
};

export const TENANT_SCOPE_NAMES: Readonly<Record<TenantScope, string>> = { all: "全部供应商", allow: "只卖名单里的", deny: "名单里的不卖" };

/** 复核类别的名字（M4-03 起含改赔付表、超过阈值的工单判定，ADR 0034）。 */
export const APPROVAL_KIND_NAMES: Readonly<Record<ApprovalKind, string>> = {
  "channel.pricing": "改定价参数",
  "channel.pause": "暂停渠道",
  "markup_rule.create": "新增加价规则",
  "markup_rule.update": "修改加价规则",
  "markup_rule.delete": "删除加价规则",
  "fx_lock.create": "锁定汇率",
  "fx_lock.release": "解除汇率锁定",
  "tenant.suspend": "暂停供应商",
  "tenant.terminate": "清退供应商",
  "tenant.contract": "供应商合同新版本",
  "tenant.profile_change": "供应商资料修改（名称、法定名称、登记号）",
  "cancellation_policy.update": "修改平台取消政策",
  "order.cancel_refund": "代取消（多退给客人）",
  "order.proxy_pick_up": "代供应商回传「已接到客人」",
  "order.proxy_complete": "代供应商回传「已完成」",
  "order.view_link_email": "把官网订单链接发到新邮箱",
  "order.passenger_email": "代客人改乘客邮箱",
  "rescue.manual_assign": "救援改派：人工指定供应商",
  "compensation_table.update": "修改客人赔付表",
  "ticket.decision": "工单判定（赔付达到复核阈值）",
  "platform_role.update": "修改角色",
  "staff.mfa_reset": "重置两步验证",
  "tenant_user.mfa_reset": mfaCopy("approvalKind"),
  "statement.payout": "付款给供应商",
  "payout_account.activate": "启用供应商收款账户",
  "bank_file.generate": "生成银行转账文件",
};

/** 供应商的复核（M4-01，ADR 0028）：对象是供应商，页面链接去供应商详情。 */
export function isTenantApproval(kind: ApprovalKind): boolean {
  return kind === "tenant.suspend" || kind === "tenant.terminate" || kind === "tenant.contract";
}

/** 汇率锁定的复核（M2-06）：对象是币种，页面链接去汇率页。 */
export function isFxApproval(kind: ApprovalKind): boolean {
  return kind === "fx_lock.create" || kind === "fx_lock.release";
}

export const APPROVAL_STATUS_BADGES: Readonly<Record<ApprovalStatus, BadgeSpec>> = {
  pending: { tone: "warning", label: "待审核" },
  approved: { tone: "success", label: "已批准" },
  rejected: { tone: "danger", label: "已驳回" },
  withdrawn: { tone: "neutral", label: "已撤回" },
};

export const MARKUP_LEVEL_NAMES: Readonly<Record<MarkupRule["level"], string>> = {
  1: "供应商 × 城市 × 品类 × 车型组",
  2: "供应商",
  3: "城市 × 品类 × 车型组",
  4: "城市 × 品类",
  5: "全渠道（促销期）",
};

/** 「12.5%」 */
export function percentText(bp: number): string {
  return `${basisPointsText(bp)}%`;
}

/** 输入框里的百分比（最多两位小数）→ 基点；读不出来返回 null。 */
export function readPercent(text: string): number | null {
  return percentTextToBasisPoints(text);
}

export const PLATFORM_FLOOR_TEXT = percentText(CHANNEL_RULES.platformMarkupFloorBp);

/** 一条加价规则的维度写成一句话：「NOZOMI 车队 · 东京 · 接送机 · 商务 7 座」。 */
export function ruleScopeText(rule: Pick<MarkupRule, "tenant" | "city" | "category" | "vehicle_group">): string {
  const parts = [rule.tenant?.name ?? (rule.tenant ? "（供应商）" : null), rule.city?.name ?? (rule.city ? "（城市）" : null), rule.category === null ? null : SERVICE_CATEGORY_NAMES[rule.category], rule.vehicle_group?.name ?? (rule.vehicle_group ? "（车型组）" : null)].filter((part): part is string => part !== null);
  return parts.length === 0 ? "全渠道" : parts.join(" · ");
}

export function ruleDatesText(rule: Pick<MarkupRule, "valid_from" | "valid_to">): string {
  if (rule.valid_from === null && rule.valid_to === null) return "不限";
  if (rule.valid_from !== null && rule.valid_from === rule.valid_to) return rule.valid_from;
  return `${rule.valid_from ?? "不限"} 至 ${rule.valid_to ?? "不限"}`;
}

/** 一组维度是五级里的哪一级；不是五种组合之一返回 null（和 @nozomi/domain 的 markupLevelOf 同一个规则）。 */
export function levelOf(dims: { tenant: boolean; city: boolean; category: boolean; vehicleGroup: boolean }): MarkupRule["level"] | null {
  const { tenant: t, city: c, category: k, vehicleGroup: v } = dims;
  if (t && c && k && v) return 1;
  if (t && !c && !k && !v) return 2;
  if (!t && c && k && v) return 3;
  if (!t && c && k && !v) return 4;
  if (!t && !c && !k && !v) return 5;
  return null;
}

export function pricingLines(pricing: ChannelPricing, settleCurrency: string): { label: string; value: string }[] {
  const rounding = Object.entries(pricing.sell_rounding);
  return [
    { label: "默认加价比例", value: percentText(pricing.default_markup_bp) },
    { label: "加价下限", value: percentText(pricing.markup_floor_bp) },
    { label: "价格带 δ", value: percentText(pricing.band_bp) },
    { label: "最低毛利", value: pricing.min_margin === 0 ? "不设" : moneyText(pricing.min_margin, settleCurrency) },
    { label: "对外价取整", value: rounding.length === 0 ? "不取整（四舍五入到最小单位）" : rounding.map(([currency, unit]) => `向上取整到 ${moneyText(unit, currency)}`).join("；") },
  ];
}

const TENANT_STATUS_TEXT: Readonly<Record<string, string>> = { applying: "申请中", reviewing: "审核中", signed: "已签约", trial: "试运营", active: "正式", suspended: "已暂停", terminated: "已清退" };

/** 供应商的复核里「改了什么」：暂停、清退是状态；合同是新版本的条款。 */
function tenantChanges(kind: ApprovalKind, before: Record<string, unknown> | null, after: Record<string, unknown>): { label: string; before: string; after: string }[] {
  const status = (value: unknown): string => (typeof value === "string" ? (TENANT_STATUS_TEXT[value] ?? value) : "—");
  if (kind === "tenant.suspend") return [{ label: "状态", before: status(before?.["status"]), after: "已暂停（人工暂停）" }];
  if (kind === "tenant.terminate") return [{ label: "状态", before: status(before?.["status"]), after: "已清退" }];
  const text = (value: unknown): string => (value === null || value === undefined || value === "" ? "—" : String(value));
  return [
    { label: "版本", before: before === null ? "（还没有合同）" : `第 ${text(before["version"])} 版`, after: `第 ${text(after["version"])} 版` },
    { label: "生效日期", before: before === null ? "—" : text(before["valid_from"]), after: text(after["valid_from"]) },
    { label: "结算币种", before: before === null ? "—" : text(before["settle_currency"]), after: text(after["settle_currency"]) },
    { label: "结算周期", before: before === null ? "—" : "月结，次月 20 日付款", after: "月结，次月 20 日付款" },
  ];
}

/**
 * 复核的摘要由后端生成并存档，里面的时刻写成「2026-10-26 03:00 UTC」；页面上其他时间（发起时间、「改了什么」的到期时间）都按查看者本地时区写（04-data-display.md 第 4 节）。
 * 显示时把摘要里的 UTC 时刻换成同一种写法，标题和表格里对得上（M1-18）。存档的原文不变。
 */
export function approvalSummaryText(summary: string): string {
  return summary.replace(/(\d{4}-\d{2}-\d{2}) (\d{2}:\d{2}) UTC/g, (_match, day: string, time: string) => formatLocalDateTime(`${day}T${time}:00Z`));
}

/** 汇率锁定的复核里「改了什么」：锁定值、到期时间、和发起时中央汇率的偏离。 */
function fxLockChanges(kind: ApprovalKind, before: Record<string, unknown> | null, after: Record<string, unknown>): { label: string; before: string; after: string }[] {
  const currency = typeof after["currency"] === "string" ? after["currency"] : "";
  const central = typeof after["central_rate"] === "string" ? after["central_rate"] : null;
  const rate = (value: unknown): string | null => (typeof value === "string" ? `1 USD = ${value} ${currency}` : null);
  const time = (value: unknown): string => (typeof value === "string" ? formatLocalDateTime(value) : "—");
  const notLocked = `未锁定（中央汇率 ${central === null ? "—" : `1 USD = ${central} ${currency}`}）`;
  if (kind === "fx_lock.release") {
    return [
      { label: "锁定值", before: rate(before?.["rate"]) ?? "—", after: `解除，恢复用中央汇率（发起时 ${central ?? "—"}）` },
      { label: "到期时间", before: time(before?.["expires_at"]), after: "—" },
    ];
  }
  return [
    { label: "锁定值", before: rate(before?.["rate"]) ?? notLocked, after: rate(after["rate"]) ?? "—" },
    { label: "到期时间", before: time(before?.["expires_at"]), after: time(after["expires_at"]) },
    { label: "和发起时中央汇率的偏离", before: "—", after: typeof after["deviation_bp"] === "number" ? changeText(after["deviation_bp"]) : "—" },
  ];
}

/** 修改角色的复核里「改了什么」（ADR 0030）：名字、说明、勾选的权限、数据范围、IP 白名单，只列变了的。 */
function roleChanges(before: Record<string, unknown> | null, after: Record<string, unknown>): { label: string; before: string; after: string }[] {
  const list = (value: unknown, empty: string): string => (Array.isArray(value) ? (value.length === 0 ? empty : value.map((item) => grantText(String(item))).join("、")) : empty);
  const scope = (value: unknown): string => (value === null || value === undefined ? "不限" : Array.isArray(value) ? (value.length === 0 ? "一个都不看" : `${value.length} 个`) : "—");
  const text = (value: unknown): string => (typeof value === "string" && value !== "" ? value : "—");
  const fields: { key: string; label: string; format: (value: unknown) => string }[] = [
    { key: "name", label: "名字", format: text },
    { key: "description", label: "说明", format: text },
    { key: "grants", label: "权限", format: (value) => list(value, "（没有勾选）") },
    { key: "scope_city_ids", label: "数据范围：城市", format: scope },
    { key: "scope_channel_ids", label: "数据范围：渠道", format: scope },
    { key: "ip_allowlist", label: "IP 白名单", format: (value) => (Array.isArray(value) ? (value.length === 0 ? "不限制" : value.join("、")) : "—") },
  ];
  return fields
    .map((field) => ({ label: field.label, before: before === null ? "—" : field.format(before[field.key]), after: field.format(after[field.key]) }))
    .filter((line) => before === null || line.before !== line.after);
}

/** 「菜单:操作」的说法，如 `channels:edit` → 「渠道 · 编辑」。 */
export function grantText(grant: string): string {
  const [menuKey, operationKey] = grant.split(":");
  const menu = PLATFORM_MENUS.find((entry) => entry.key === menuKey);
  const operation = MENU_OPERATIONS.find((entry) => entry.key === operationKey);
  return menu && operation ? `${menu.name} · ${operation.name}` : grant;
}

/** 复核记录里「改了什么」：逐项列出改之前和改之后（只列变了的）。 */
/** 取消政策的复核（M3-03）：只列改了的「品类 × 车型级别」，阶梯写成一句话。 */
function policyChanges(before: Record<string, unknown> | null, after: Record<string, unknown>): { label: string; before: string; after: string }[] {
  const rules = (value: unknown): CancellationPolicyRule[] => (Array.isArray(value) ? (value as CancellationPolicyRule[]) : []);
  const old = rules(before?.["rules"]);
  return rules(after["rules"]).flatMap((rule) => {
    const was = old.find((entry) => entry.category === rule.category && entry.level === rule.level);
    const label = `${POLICY_CATEGORY_NAMES[rule.category]} · ${levelName(rule.level)}`;
    const now = tiersText(rule.tiers);
    const then = was === undefined ? "—" : tiersText(was.tiers);
    return then === now ? [] : [{ label, before: then, after: now }];
  });
}

/** 多退给客人的代取消（M3-03）：退多少、按取消政策本来退多少。 */
function refundChanges(after: Record<string, unknown>): { label: string; before: string; after: string }[] {
  const currency = typeof after["currency"] === "string" ? after["currency"] : null;
  const amount = (value: unknown): string => (typeof value === "number" ? moneyText(value, currency) : "—");
  return [
    { label: "取消原因", before: "—", after: cancelReasonName(typeof after["reason"] === "string" ? after["reason"] : null) + (after["waive_fee"] === true ? "（免收取消费）" : "") },
    { label: "退给客人", before: `${amount(after["policy_refund_minor"])}（按取消政策）`, after: amount(after["refund_minor"]) },
  ];
}

/** 代传「已接到客人」（M4-18）：发生时间。 */
function proxyPickUpChanges(after: Record<string, unknown>): { label: string; before: string; after: string }[] {
  const zone = typeof after["timezone"] === "string" ? after["timezone"] : "UTC";
  return [
    { label: "订单状态", before: "司机已到达", after: "服务中" },
    { label: "发生时间（当地）", before: "—", after: typeof after["occurred_at"] === "string" ? formatInZone(after["occurred_at"], zone) : "—" },
  ];
}

/** 代传「已完成」（M4-18）：发生时间、这一单进账单的结算价、包车的实际时长和里程。 */
/** 发到新邮箱（ADR 0061）：只有打码后的地址，核实方式按中文名；原因在发起说明里。 */
function viewLinkEmailChanges(after: Record<string, unknown>): { label: string; before: string; after: string }[] {
  const verification = typeof after["verification"] === "string" ? (VIEW_LINK_VERIFICATION_NAMES[after["verification"] as ViewLinkVerification] ?? after["verification"]) : "—";
  return [
    { label: "订单", before: "—", after: typeof after["order_no"] === "string" ? after["order_no"] : "—" },
    { label: "收件邮箱", before: typeof after["order_email_masked"] === "string" ? `${after["order_email_masked"]}（下单邮箱）` : "没有下单邮箱", after: typeof after["email_masked"] === "string" ? after["email_masked"] : "—" },
    { label: "核实方式", before: "—", after: verification },
  ];
}

/** 代改乘客邮箱（ADR 0065）：只有打码后的地址，核实方式按中文名；原因在发起说明里。 */
function passengerEmailChanges(after: Record<string, unknown>): { label: string; before: string; after: string }[] {
  const verification = typeof after["verification"] === "string" ? (VIEW_LINK_VERIFICATION_NAMES[after["verification"] as ViewLinkVerification] ?? after["verification"]) : "—";
  return [
    { label: "订单", before: "—", after: typeof after["order_no"] === "string" ? after["order_no"] : "—" },
    { label: "乘客邮箱", before: typeof after["order_email_masked"] === "string" ? after["order_email_masked"] : "没有邮箱", after: typeof after["email_masked"] === "string" ? after["email_masked"] : "—" },
    { label: "核实方式", before: "—", after: verification },
  ];
}

function proxyCompleteChanges(after: Record<string, unknown>): { label: string; before: string; after: string }[] {
  const zone = typeof after["timezone"] === "string" ? after["timezone"] : "UTC";
  const currency = typeof after["settlement_currency"] === "string" ? after["settlement_currency"] : null;
  return [
    { label: "订单状态", before: "服务中", after: "已完成" },
    { label: "发生时间（当地）", before: "—", after: typeof after["occurred_at"] === "string" ? formatInZone(after["occurred_at"], zone) : "—" },
    { label: "进供应商账单的结算价", before: "—", after: typeof after["settlement_minor"] === "number" ? moneyText(after["settlement_minor"], currency) : "—" },
    ...(typeof after["actual_minutes"] === "number" ? [{ label: "实际时长和里程", before: "—", after: `${after["actual_minutes"]} 分钟、${String(after["actual_km"] ?? "—")} 公里` }] : []),
  ];
}

/** 人工指定救援供应商（M3-04）：指定给谁、谈好的结算价、原结算价。 */
function manualAssignChanges(before: Record<string, unknown> | null, after: Record<string, unknown>): { label: string; before: string; after: string }[] {
  const currency = typeof after["currency"] === "string" ? after["currency"] : null;
  return [
    { label: "订单", before: "—", after: typeof after["order_no"] === "string" ? after["order_no"] : "—" },
    { label: "救援供应商", before: before?.["status"] === "exhausted" ? "候选都不接" : "—", after: typeof after["tenant_name"] === "string" ? after["tenant_name"] : "—" },
    { label: "结算价", before: "—", after: typeof after["settlement_minor"] === "number" ? moneyText(after["settlement_minor"], currency) : "—" },
  ];
}

/** 付款给供应商（M5-01，ADR 0040）：哪张账单、合计、应付日。 */
function payoutChanges(after: Record<string, unknown>): { label: string; before: string; after: string }[] {
  const currency = typeof after["currency"] === "string" ? after["currency"] : null;
  return [
    { label: "供应商", before: "—", after: typeof after["tenant_name"] === "string" ? after["tenant_name"] : "—" },
    { label: "账单", before: "—", after: typeof after["statement_no"] === "string" ? `${after["statement_no"]}（${typeof after["period"] === "string" ? after["period"] : "—"}）` : "—" },
    { label: "合计", before: "—", after: typeof after["total_minor"] === "number" ? moneyText(after["total_minor"], currency) : "—" },
    { label: "应付日", before: "—", after: typeof after["pay_due_on"] === "string" ? after["pay_due_on"] : "—" },
  ];
}

/** 启用收款账户（M5-02，ADR 0051）：只有账号末 4 位。 */
function payoutAccountChanges(before: Record<string, unknown> | null, after: Record<string, unknown>): { label: string; before: string; after: string }[] {
  const text = (side: Record<string, unknown> | null, key: string): string => (side !== null && typeof side[key] === "string" ? side[key] : "—");
  return [
    { label: "供应商", before: "—", after: text(after, "tenant_name") },
    { label: "币种", before: "—", after: text(after, "currency") },
    { label: "收款人", before: text(before, "beneficiary_name"), after: text(after, "beneficiary_name") },
    { label: "收款人地址", before: "—", after: text(after, "beneficiary_address") },
    { label: "银行", before: text(before, "bank_name"), after: text(after, "bank_name") },
    { label: "银行地址", before: "—", after: text(after, "bank_address") },
    { label: "SWIFT/BIC", before: text(before, "swift_bic"), after: text(after, "swift_bic") },
    { label: "账号", before: text(before, "account"), after: text(after, "account") },
  ];
}

/** 生成转账文件（M5-02，ADR 0051）：每一笔一行（只有账号末 4 位），排除的账单也列出来。 */
function bankFileChanges(after: Record<string, unknown>): { label: string; before: string; after: string }[] {
  const text = (key: string): string => (typeof after[key] === "string" ? after[key] : "—");
  const currency = text("currency");
  const rows = (key: string): Record<string, unknown>[] => (Array.isArray(after[key]) ? (after[key] as Record<string, unknown>[]) : []);
  return [
    { label: "付款日", before: "—", after: text("pay_date") },
    { label: "合计", before: "—", after: `${currency} ${text("total")}（${rows("items").length} 笔）` },
    { label: "手续费", before: "—", after: text("charge_bearer") },
    ...rows("items").map((item) => ({
      label: `付款：${String(item["statement_no"])}`,
      before: "—",
      after: `${String(item["tenant_name"])} · ${String(item["beneficiary_name"])} · ${String(item["swift_bic"])} · ${String(item["account"])} · ${currency} ${String(item["amount"])}${item["recently_changed"] === true ? " · 账户最近变更，请核实" : ""}`,
    })),
    ...rows("excluded").map((item) => ({ label: `排除：${String(item["statement_no"])}`, before: "—", after: `${String(item["tenant_name"])}：${String(item["message"])}` })),
  ];
}

/** 改赔付表（M4-02，ADR 0034）：只列改了的项。比例是对外价的百分比；报销上限是对外价的倍数。 */
function compensationTableChanges(before: Record<string, unknown> | null, after: Record<string, unknown>): { label: string; before: string; after: string }[] {
  const rules = (side: Record<string, unknown> | null): Record<string, unknown> | null => (side !== null && typeof side["rules"] === "object" && side["rules"] !== null ? (side["rules"] as Record<string, unknown>) : null);
  const old = rules(before);
  const now = rules(after);
  if (now === null) return [];
  const pct = (value: unknown): string => (typeof value === "number" ? percentText(value) : "—");
  const rates = (side: Record<string, unknown> | null): Record<string, unknown> => (side !== null && typeof side["customer_bp"] === "object" && side["customer_bp"] !== null ? (side["customer_bp"] as Record<string, unknown>) : {});
  const lines = COMPENSATION_SCENARIOS.map((scenario) => ({ label: `${COMPENSATION_SCENARIO_NAMES[scenario]}（赔对外价）`, before: old === null ? "—" : pct(rates(old)[scenario]), after: pct(rates(now)[scenario]) }));
  const yen = (value: unknown): string => (typeof value === "number" ? moneyText(value, "JPY") : "—");
  const times = (value: unknown): string => (typeof value === "number" ? `对外价的 ${percentText(value)}` : "—");
  lines.push({ label: "每笔至少等值", before: old === null ? "—" : yen(old["minimum_jpy"]), after: yen(now["minimum_jpy"]) });
  lines.push({ label: "替代交通报销上限", before: old === null ? "—" : times(old["reimbursement_cap_bp"]), after: times(now["reimbursement_cap_bp"]) });
  lines.push({ label: "判定要复核的阈值（赔客人达到）", before: old === null ? "—" : times(old["review_at_or_above_sell_bp"]), after: times(now["review_at_or_above_sell_bp"]) });
  const usd = (value: unknown): string => (typeof value === "number" ? usdLabel(value) : "—");
  lines.push({ label: noShowCopy("approvalTableFixed"), before: old === null ? "—" : usd(old["no_show_fixed_usd_minor"]), after: usd(now["no_show_fixed_usd_minor"]) });
  return lines.filter((line) => old === null || line.before !== line.after);
}

const OUTCOME_TEXT: Readonly<Record<string, string>> = { upheld: "成立", rejected: "不成立 / 驳回", approved: "通过", resolved: "已处理" };

/** 工单判定（M4-02，ADR 0034）：哪张工单、结论、情形和责任方、赔客人多少（按发起时算的）。 */
function ticketDecisionChanges(before: Record<string, unknown> | null, after: Record<string, unknown>): { label: string; before: string; after: string }[] {
  const currency = typeof after["currency"] === "string" ? after["currency"] : null;
  const amount = (value: unknown): string => (typeof value === "number" ? moneyText(value, currency) : "—");
  const compensation = typeof after["compensation"] === "object" && after["compensation"] !== null ? (after["compensation"] as Record<string, unknown>) : null;
  const scenario = compensation !== null && typeof compensation["scenario"] === "string" ? (COMPENSATION_SCENARIO_NAMES[compensation["scenario"] as CompensationScenario] ?? compensation["scenario"]) : "—";
  const liable = compensation?.["liable_party"] === "tenant" ? "供应商" : compensation?.["liable_party"] === "platform" ? "平台" : "—";
  return [
    { label: "工单", before: "—", after: typeof after["ticket_no"] === "string" ? after["ticket_no"] : "—" },
    { label: "状态", before: typeof before?.["status"] === "string" ? (TICKET_STATUS_NAMES[before["status"] as TicketStatus] ?? before["status"]) : "—", after: "已判定" },
    { label: "结论", before: "—", after: typeof after["outcome"] === "string" ? (OUTCOME_TEXT[after["outcome"]] ?? after["outcome"]) : "—" },
    { label: "情形 · 责任方", before: "—", after: `${scenario} · ${liable}` },
    { label: "赔客人", before: "—", after: amount(after["customer_compensation_minor"]) },
    { label: "其中退回原卡", before: "—", after: amount(after["customer_refund_minor"]) },
    { label: "其中财务另付", before: "—", after: amount(after["customer_manual_payout_minor"]) },
    ...(typeof after["customer_fixed_compensation_minor"] === "number" && after["customer_fixed_compensation_minor"] > 0 ? [{ label: noShowCopy("approvalDecisionFixed"), before: "—", after: amount(after["customer_fixed_compensation_minor"]) }] : []),
  ];
}

/** 供应商资料修改（ADR 0071）：申请里的每一项，改之前是提交时的值。 */
function profileChangeLines(before: Record<string, unknown> | null, after: Record<string, unknown>): { label: string; before: string; after: string }[] {
  const fields = Array.isArray(after["fields"]) ? after["fields"].map(String) : [];
  const text = (value: unknown): string => (typeof value === "string" && value !== "" ? value : "（空）");
  return fields.map((field) => ({ label: PROFILE_FIELD_NAMES[field as keyof typeof PROFILE_FIELD_NAMES] ?? field, before: text(before?.[field]), after: text(after[field]) }));
}

export function approvalChanges(kind: ApprovalKind, before: Record<string, unknown> | null, after: Record<string, unknown>, settleCurrency: string | null): { label: string; before: string; after: string }[] {
  if (isFxApproval(kind)) return fxLockChanges(kind, before, after);
  if (isTenantApproval(kind)) return tenantChanges(kind, before, after);
  if (kind === "cancellation_policy.update") return policyChanges(before, after);
  if (kind === "order.cancel_refund") return refundChanges(after);
  if (kind === "order.proxy_pick_up") return proxyPickUpChanges(after);
  if (kind === "order.proxy_complete") return proxyCompleteChanges(after);
  if (kind === "order.view_link_email") return viewLinkEmailChanges(after);
  if (kind === "order.passenger_email") return passengerEmailChanges(after);
  if (kind === "rescue.manual_assign") return manualAssignChanges(before, after);
  if (kind === "platform_role.update") return roleChanges(before, after);
  if (kind === "staff.mfa_reset") return [{ label: "两步验证", before: "已绑定", after: "清掉（下次登录重新绑定）" }];
  if (kind === "tenant_user.mfa_reset") return [{ label: mfaCopy("approvalDiffLabel"), before: mfaCopy("approvalDiffBefore"), after: mfaCopy("approvalDiffAfter") }];
  if (kind === "statement.payout") return payoutChanges(after);
  if (kind === "payout_account.activate") return payoutAccountChanges(before, after);
  if (kind === "tenant.profile_change") return profileChangeLines(before, after);
  if (kind === "bank_file.generate") return bankFileChanges(after);
  if (kind === "compensation_table.update") return compensationTableChanges(before, after);
  if (kind === "ticket.decision") return ticketDecisionChanges(before, after);
  const pct = (value: unknown): string => (typeof value === "number" ? percentText(value) : "—");
  const money = (value: unknown): string => (typeof value === "number" ? (value === 0 ? "不设" : moneyText(value, settleCurrency)) : "—");
  /** 「向上取整到 JPY 100」：moneyText 已经带了币种，不再在前面另写一遍（M1-17） */
  const rounding = (value: unknown): string => {
    const entries = typeof value === "object" && value !== null ? Object.entries(value as Record<string, number>) : [];
    return entries.length === 0 ? "不取整" : entries.map(([currency, unit]) => `向上取整到 ${moneyText(unit, currency)}`).join("；");
  };
  const text = (value: unknown): string => (value === null || value === undefined || value === "" ? "不限" : String(value));
  const fields: { key: string; label: string; format: (value: unknown) => string }[] =
    kind === "channel.pricing"
      ? [
          { key: "default_markup_bp", label: "默认加价比例", format: pct },
          { key: "markup_floor_bp", label: "加价下限", format: pct },
          { key: "band_bp", label: "价格带 δ", format: pct },
          { key: "min_margin_minor", label: "最低毛利", format: money },
          { key: "sell_rounding", label: "对外价取整", format: rounding },
        ]
      : kind === "channel.pause"
        ? [{ key: "status", label: "状态", format: (value) => (value === "paused" ? "暂停" : value === "active" ? "启用" : value === "testing" ? "测试" : "—") }]
        : [
            { key: "markup_bp", label: "加价比例", format: pct },
            { key: "valid_from", label: "开始日期", format: text },
            { key: "valid_to", label: "结束日期", format: text },
            { key: "note", label: "备注", format: (value) => (value === null || value === undefined || value === "" ? "—" : String(value)) },
          ];
  return fields
    .map((field) => ({ label: field.label, before: before === null ? "—" : field.format(before[field.key]), after: kind === "markup_rule.delete" ? "（删除）" : field.format(after[field.key]) }))
    .filter((line) => before === null || kind === "markup_rule.delete" || line.before !== line.after);
}

export function categoriesText(categories: readonly ServiceCategory[]): string {
  return categories.length === 3 ? "全部品类" : categories.map((category) => SERVICE_CATEGORY_NAMES[category]).join("、");
}

const NAME_ORDER = new Intl.Collator("zh-Hans-CN-u-co-pinyin", { numeric: true });

/**
 * 渠道表单、加价规则、角色的数据范围里选城市的选项（M1-17）：按国家分组，组里按显示名排（中文按拼音），右边写编码；
 * 用任意一种语言的名称、编码、国家都能筛。城市来自城市选项接口（M4-13），都是启用中的。
 */
export function cityChoices(cities: readonly SelectableCity[]): ComboboxOption[] {
  return cities
    .map((city) => ({ city, name: displayName(city.name).text, country: countryLabel(city.country_code) }))
    .sort((a, b) => NAME_ORDER.compare(a.country, b.country) || NAME_ORDER.compare(a.name, b.name) || a.city.code.localeCompare(b.city.code))
    .map(({ city, name, country }) => ({ value: city.id, label: name, detail: city.code, group: country, keywords: `${Object.values(city.name).join(" ")} ${country}` }));
}

/**
 * 调高下限被拦（409 RULES_BELOW_FLOOR，`details.rule_ids`）时，把挡住的规则一条条写出来（M1-17）：
 * 「第 2 级 · NOZOMI 车队 = 12%（用车日期 不限）」。规则表里找不到的（刚被别人改过、删了）写明刷新后再看。
 */
export function belowFloorRuleLines(details: Readonly<Record<string, unknown>>, rules: readonly MarkupRule[]): string[] {
  const ids = Array.isArray(details["rule_ids"]) ? details["rule_ids"].filter((id): id is string => typeof id === "string") : [];
  return ids.map((id) => {
    const rule = rules.find((entry) => entry.id === id);
    return rule ? `第 ${rule.level} 级 · ${ruleScopeText(rule)} = ${percentText(rule.markup_bp)}（用车日期 ${ruleDatesText(rule)}）` : "有一条规则这里还没有显示（可能刚被改过），刷新页面后再看";
  });
}

/**
 * 发起定价改动前，同一渠道上已经挂着、会和这次互相「过时」的待审核改动（M1-17，ADR 0023）：
 * 定价参数的复核核对渠道的 pricing_version（定价参数、加价规则、状态任何一个变了都加一），规则的修改、删除核对规则自己的版本。
 * - 改定价参数：这个渠道上所有待审核的改动都相关（谁先批准，另一边就过时）；
 * - 新增、修改、删除规则：待审核的定价参数改动相关（这次批准后它过时）；修改、删除时再加上同一条规则的修改、删除。
 * 只用于渠道类复核：汇率锁定（M2-06）的对象是币种、不核对渠道版本，和渠道的改动互不过时，不算在里面。
 */
export function relatedPending(target: { kind: "pricing" } | { kind: "rule"; ruleId: string | null }, pending: readonly Approval[]): Approval[] {
  return pending.filter((approval) => {
    if (approval.status !== "pending" || isFxApproval(approval.kind)) return false;
    if (target.kind === "pricing") return true;
    if (approval.kind === "channel.pricing") return true;
    return target.ruleId !== null && (approval.kind === "markup_rule.update" || approval.kind === "markup_rule.delete") && approval.payload["rule_id"] === target.ruleId;
  });
}
