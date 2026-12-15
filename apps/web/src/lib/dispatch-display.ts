/**
 * 派车、司机 H5、Webhook 页面上的显示（M3-02）：用车时间按服务城市的时区（docs/design/04-data-display.md 第 4 节）、枚举的中文、错误码的说明。
 */
import type { ConsoleLang } from "./console-lang.ts";
import { FREE_WAIT_TEXTS } from "./free-wait-display.ts";
import { LANDING_SOURCE_NAMES, NO_SHOW_ITEM_NAMES, type NoShowItem, TENANT_WEBHOOK_EVENT_NAMES, type TenantWebhookEvent } from "@nozomi/domain";
import type { DriverLinkEmail, FreeWaitBasis, LandingSource, TenantOrder } from "../api/dispatch.ts";

export const ORDER_LIST_PATH = "/orders";
export const DRIVER_LIST_PATH = "/fleet/drivers";
export const VEHICLE_LIST_PATH = "/fleet/vehicles";
export const WEBHOOK_SETTINGS_PATH = "/settings/webhook";
export const PLATFORM_DELIVERIES_PAGE = "/platform/webhook-deliveries";
/** 司机 H5：令牌放在 # 后面（不会发给服务器、不进访问日志） */
export const DRIVER_PAGE_PATH = "/driver";

export function orderPath(id: string): string {
  return `${ORDER_LIST_PATH}/${encodeURIComponent(id)}`;
}

/** 某个时刻在某个时区的 `YYYY-MM-DD HH:mm`。时区换算只用 Intl（规范第 4 节）。 */
export interface DriverLinkEmailNotice {
  kind: "info" | "warning" | "danger" | "success";
  text: string;
}

/**
 * 司机链接邮件的发送状态的说法（ADR 0058）。只有「邮件服务器已接收」，不能写「司机已收到」：SMTP 不知道这件事。
 */
export function driverLinkEmailNotice(email: Pick<DriverLinkEmail, "state" | "recipient_masked" | "error_code" | "error_message" | "address_changed">, lang: ConsoleLang = "zh"): DriverLinkEmailNotice {
  if (lang === "en") return driverLinkEmailNoticeEn(email);
  const to = email.recipient_masked ?? "司机的邮箱";
  switch (email.state) {
    case "sent":
      return { kind: "success", text: `已自动发到 ${to}（邮件服务器已接收）。司机没有回应的话，请再联系他。` };
    case "pending":
      if (email.error_code === "NOT_CONFIGURED") return { kind: "warning", text: `${email.error_message ?? "邮件发送还没有配置好，请先复制链接手动发给司机"}。配置好后系统会发到 ${to}。` };
      if (email.error_code !== null) return { kind: "warning", text: `暂时没发出去，系统会自动重试（发到 ${to}）。着急的话请复制链接手动发。` };
      return { kind: "info", text: `正在自动发到 ${to}，等待邮件服务器接收。` };
    case "failed":
      return { kind: "danger", text: `发送失败：${email.error_message ?? "请复制链接手动发给司机"}` };
    case "manual":
      return { kind: "info", text: "当前设置是手动发送，请复制链接发给司机。" };
    case "no_email":
      return { kind: "warning", text: "这位司机没有邮箱，请复制链接手动发。需要自动发的话，到「车队 → 司机」补上邮箱。" };
    case "not_sent":
      if (email.address_changed) return { kind: "warning", text: `司机的邮箱改过了，之前那封邮件里的链接已作废。请点「重发邮件」发到 ${to}，或复制链接手动发。` };
      return { kind: "info", text: `这条链接还没有发邮件。可以点「重发邮件」发到 ${to}，或复制链接手动发。` };
    case "no_link":
      return { kind: "info", text: "现在没有有效的司机链接，要先重新生成才能发。" };
  }
}

export function formatInZone(iso: string | null, timeZone: string): string {
  if (iso === null) return "—";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "—";
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat("en-CA", { timeZone, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23" })
      .formatToParts(date)
      .map((part) => [part.type, part.value]),
  );
  return `${parts["year"]}-${parts["month"]}-${parts["day"]} ${parts["hour"]}:${parts["minute"]}`;
}

/** 英文（供应商后台选 English 时，M13-04）。后端的错误说明是中文，不显示 */
function driverLinkEmailNoticeEn(email: Pick<DriverLinkEmail, "state" | "recipient_masked" | "error_code" | "error_message" | "address_changed">): DriverLinkEmailNotice {
  const to = email.recipient_masked ?? "the driver's email";
  switch (email.state) {
    case "sent":
      return { kind: "success", text: `Sent automatically to ${to} (accepted by the mail server). If the driver does not respond, please contact them.` };
    case "pending":
      if (email.error_code === "NOT_CONFIGURED") return { kind: "warning", text: `Email sending is not set up yet; copy the link and send it to the driver yourself. Once it is set up, the system will send it to ${to}.` };
      if (email.error_code !== null) return { kind: "warning", text: `Not sent yet; the system will retry automatically (to ${to}). If it is urgent, copy the link and send it yourself.` };
      return { kind: "info", text: `Sending automatically to ${to}, waiting for the mail server to accept it.` };
    case "failed":
      return { kind: "danger", text: "Sending failed. Please copy the link and send it to the driver yourself." };
    case "manual":
      return { kind: "info", text: "Your setting is to send manually. Copy the link and send it to the driver." };
    case "no_email":
      return { kind: "warning", text: "This driver has no email. Copy the link and send it yourself. To send automatically, add an email under Fleet → Drivers." };
    case "not_sent":
      if (email.address_changed) return { kind: "warning", text: `The driver's email has changed, so the link in the earlier email no longer works. Click “Resend email” to send it to ${to}, or copy the link and send it yourself.` };
      return { kind: "info", text: `No email has been sent for this link yet. Click “Resend email” to send it to ${to}, or copy the link and send it yourself.` };
    default:
      return { kind: "info", text: "There is no valid driver link now. Generate a new one before sending." };
  }
}

/** 用车时间：`service_local` 就是城市当地时间，`YYYY-MM-DDTHH:mm` 写成 `YYYY-MM-DD HH:mm`。 */
export function serviceLocalText(order: Pick<TenantOrder, "service_local">): string {
  return order.service_local.replace("T", " ");
}

/** 路线：接机「机场 → 地址」、送机「地址 → 机场」、其他「上车点 → 下车点」。机场的名字页面另外查，这里用「机场」。 */
/**
 * 行程按品类写：接送机、点对点「起点 → 终点」（接送机缺的一头是机场）；
 * 包车没有终点，写「包车 8 小时 · 上车：地址」（有终点时照写「起点 → 终点」）。
 */
export function routeText(order: Pick<TenantOrder, "category" | "direction" | "pickup" | "dropoff"> & { package_hours?: number | null }, placeName?: string, lang: ConsoleLang = "zh"): string {
  placeName ??= lang === "en" ? "Airport" : "机场";
  if (order.category === "charter") {
    const head = lang === "en" ? (order.package_hours ? `Charter ${order.package_hours} h` : "Charter") : order.package_hours ? `包车 ${order.package_hours} 小时` : "包车";
    const from = order.pickup?.address ?? "—";
    if (lang === "en") return order.dropoff ? `${head} · ${from} → ${order.dropoff.address}` : `${head} · Pickup: ${from}`;
    return order.dropoff ? `${head} · ${from} → ${order.dropoff.address}` : `${head} · 上车：${from}`;
  }
  const from = order.pickup?.address ?? placeName;
  const to = order.dropoff?.address ?? placeName;
  return `${from} → ${to}`;
}

export const CATEGORY_NAMES: Readonly<Record<TenantOrder["category"], string>> = { airport_transfer: "接送机", point_to_point: "点对点", charter: "包车" };

export const CATEGORY_NAMES_EN: Readonly<Record<TenantOrder["category"], string>> = { airport_transfer: "Airport transfer", point_to_point: "Point to point", charter: "Charter" };

export function directionName(order: Pick<TenantOrder, "category" | "direction">, lang: ConsoleLang = "zh"): string {
  if (lang === "en") return order.category !== "airport_transfer" ? CATEGORY_NAMES_EN[order.category] : order.direction === "pickup" ? "Airport pickup" : "Airport drop-off";
  if (order.category !== "airport_transfer") return CATEGORY_NAMES[order.category];
  return order.direction === "pickup" ? "接机" : "送机";
}

/** 订单详情的品类一行：接送机写「接送机 · 接机」，其余品类方向名和品类名相同，只写一次。 */
export function orderCategoryText(order: Pick<TenantOrder, "category" | "direction" | "package_hours">, lang: ConsoleLang = "zh"): string {
  const parts = [...new Set([(lang === "en" ? CATEGORY_NAMES_EN : CATEGORY_NAMES)[order.category], directionName(order, lang)])];
  if (order.package_hours) parts.push(lang === "en" ? `${order.package_hours} hours` : `${order.package_hours} 小时`);
  return parts.join(" · ");
}

export function landingSourceName(source: LandingSource): string {
  return LANDING_SOURCE_NAMES[source];
}

export function noShowItemName(item: NoShowItem): string {
  return NO_SHOW_ITEM_NAMES[item];
}

const TENANT_WEBHOOK_EVENT_NAMES_EN: Readonly<Record<string, string>> = {
  "order.confirmed": "New order (confirmed automatically after the customer pays)",
  "order.assigned": "Driver assigned or reassigned (reassignment has change=true)",
  "order.status_changed": "Service status change (departed, arrived, picked up, completed, customer no-show)",
  "order.changed": "Order changed (time, flight, passengers, etc.)",
  "order.cancelled": "Order cancelled",
  "rescue.offered": "Rescue offer received",
  "order.rescued_away": "Order moved to a rescue supplier",
  "payout.paid": "Statement paid (bank reference filled in)",
};

export function webhookEventName(event: string, lang: ConsoleLang = "zh"): string {
  if (event === "webhook.test") return lang === "en" ? "Test event" : "测试事件";
  if (lang === "en") return TENANT_WEBHOOK_EVENT_NAMES_EN[event] ?? event;
  return TENANT_WEBHOOK_EVENT_NAMES[event as TenantWebhookEvent] ?? event;
}

/** 推送失败的原因（错误码 → 人话）。 */
const WEBHOOK_ERRORS: Readonly<Record<string, string>> = {
  WEBHOOK_TIMEOUT: "5 秒内没有应答",
  WEBHOOK_HTTP_STATUS: "对方返回的不是 2xx",
  WEBHOOK_REDIRECT_NOT_FOLLOWED: "对方返回了重定向（不跟随）",
  WEBHOOK_CONNECT_FAILED: "连不上对方",
  WEBHOOK_TLS_FAILED: "HTTPS 证书有问题",
  WEBHOOK_DNS_FAILED: "域名解析不了",
  WEBHOOK_TARGET_FORBIDDEN: "地址指向内网或本机，不允许推送",
  WEBHOOK_URL_INVALID: "接收地址不正确",
  WEBHOOK_SECRET_UNAVAILABLE: "签名密钥读不出来，请换一把新的",
  WEBHOOK_NOT_CONFIGURED: "Webhook 已删除或暂停",
  PASSENGER_DECRYPT_FAILED: "乘客信息解不开，没有发送，请联系平台",
};

const WEBHOOK_ERRORS_EN: Readonly<Record<string, string>> = {
  WEBHOOK_TIMEOUT: "No response within 5 seconds",
  WEBHOOK_HTTP_STATUS: "The receiver did not return 2xx",
  WEBHOOK_REDIRECT_NOT_FOLLOWED: "The receiver returned a redirect (not followed)",
  WEBHOOK_CONNECT_FAILED: "Could not connect to the receiver",
  WEBHOOK_TLS_FAILED: "HTTPS certificate problem",
  WEBHOOK_DNS_FAILED: "The domain could not be resolved",
  WEBHOOK_TARGET_FORBIDDEN: "The address points to a private network or localhost, which is not allowed",
  WEBHOOK_URL_INVALID: "The receiving URL is invalid",
  WEBHOOK_SECRET_UNAVAILABLE: "The signing secret cannot be read; please create a new one",
  WEBHOOK_NOT_CONFIGURED: "The webhook has been deleted or paused",
  PASSENGER_DECRYPT_FAILED: "Passenger details could not be decrypted, so nothing was sent; please contact the platform",
};

export function webhookErrorText(code: string | null, statusCode: number | null, lang: ConsoleLang = "zh"): string {
  if (code === null) return statusCode === null ? "—" : `HTTP ${statusCode}`;
  const text = (lang === "en" ? WEBHOOK_ERRORS_EN : WEBHOOK_ERRORS)[code] ?? code;
  return statusCode === null ? text : lang === "en" ? `${text} (HTTP ${statusCode})` : `${text}（HTTP ${statusCode}）`;
}

/** 秒数写成「1 分钟」「2 小时」「1 天」（重试间隔的说明用）。 */
export function durationText(seconds: number, lang: ConsoleLang = "zh"): string {
  if (lang === "en") {
    const unit = (value: number, name: string): string => `${value} ${name}${value === 1 ? "" : "s"}`;
    if (seconds % 86_400 === 0) return unit(seconds / 86_400, "day");
    if (seconds % 3_600 === 0) return unit(seconds / 3_600, "hour");
    if (seconds % 60 === 0) return unit(seconds / 60, "minute");
    return unit(seconds, "second");
  }
  if (seconds % 86_400 === 0) return `${seconds / 86_400} 天`;
  if (seconds % 3_600 === 0) return `${seconds / 3_600} 小时`;
  if (seconds % 60 === 0) return `${seconds / 60} 分钟`;
  return `${seconds} 秒`;
}

/** 金额：`{amount: "20000", currency: "JPY"}` → `20,000 JPY`（规范第 2 节：千分位、币种代码在后）。 */
export function moneyText(money: { amount: string; currency: string }): string {
  const negative = money.amount.startsWith("-");
  const [whole = "", fraction] = (negative ? money.amount.slice(1) : money.amount).split(".");
  return `${negative ? "-" : ""}${whole.replace(/\B(?=(\d{3})+(?!\d))/g, ",")}${fraction === undefined ? "" : `.${fraction}`} ${money.currency}`;
}

/** 司机链接的完整地址（本站域名 + `/driver#令牌`）。 */
export function driverLinkUrl(origin: string, path: string): string {
  return `${origin}${path}`;
}

/** 手动重推之后的提示。推送任务正在发这一条时重推什么都不做，提示稍后看结果。 */
export function retryResultText(response: { delivery: { status: string }; result: "sent" | "in_flight" | "not_configured" }, lang: ConsoleLang = "zh"): string {
  if (lang === "en") return response.result === "in_flight" ? "This delivery is being sent; refresh later to see the result" : response.result === "not_configured" ? "Your webhook settings were deleted or paused, so nothing was sent" : response.delivery.status === "succeeded" ? "Resent successfully" : "Resent, but your endpoint still did not receive it";
  if (response.result === "in_flight") return "这条推送正在发送，稍后刷新查看结果";
  if (response.result === "not_configured") return "供应商的 Webhook 设置已删除或暂停，没有发送";
  return response.delivery.status === "succeeded" ? "已重推成功" : "重推了，对方还是没收到";
}

/**
 * 供应商订单详情、司机页的免费等待（M9E-28，ADR 0097）：最终分钟数；按航班锁定的接机注明按哪种航班，
 * 平台按航班把商品设的值补高了的，写出商品设的值（供应商知道为什么比自己设的长）；M9E-31 起机场接机统一 90 / 60，
 * 商品设得更长或不限时的，写「机场接机按平台统一标准，商品设的不适用」（供应商知道为什么比自己设的短）。
 */
export function orderFreeWaitDetail(minutes: number | null, basis: FreeWaitBasis | null | undefined, lang: ConsoleLang = "zh"): string {
  if (lang === "en") return orderFreeWaitDetailEn(minutes, basis);
  const main = minutes === null ? "不限" : `${minutes} 分钟`;
  if (basis === null || basis === undefined) return main;
  const kind = FREE_WAIT_TEXTS.basisKind[basis.flight_kind ?? "unconfirmed"];
  const base = basis.base;
  // 商品没设免费等待（2026-11-15 按推荐，审查建议 7）写「商品没设」，不写「商品设 0 分钟」
  const raised = minutes !== null && (base === null || (base.mode === "limited" && base.minutes < minutes)) ? FREE_WAIT_TEXTS.basisRaised(base === null ? FREE_WAIT_TEXTS.baseNotSet : FREE_WAIT_TEXTS.baseSet(base.minutes), minutes) : "";
  const lowered = minutes !== null && base !== null && (base.mode === "unlimited" || base.minutes > minutes) ? FREE_WAIT_TEXTS.basisFixed(base.mode === "unlimited" ? "商品设的「不限时」" : FREE_WAIT_TEXTS.baseSet(base.minutes)) : "";
  return `${main}（${kind}${raised}${lowered}）`;
}

/** 免费等待的英文（M13-04） */
function orderFreeWaitDetailEn(minutes: number | null, basis: FreeWaitBasis | null | undefined): string {
  const main = minutes === null ? "Unlimited" : `${minutes} minutes`;
  if (basis === null || basis === undefined) return main;
  const kind = { international: "international flight", domestic: "domestic flight", unconfirmed: "flight type not confirmed, domestic rule applied" }[basis.flight_kind ?? "unconfirmed"];
  const base = basis.base;
  const baseText = base === null ? "your product has no setting" : base.mode === "unlimited" ? "your product's “unlimited”" : `your product's ${base.minutes} minutes`;
  const raised = minutes !== null && (base === null || (base.mode === "limited" && base.minutes < minutes)) ? `; ${baseText}, raised to ${minutes} minutes by platform rules` : "";
  const lowered = minutes !== null && base !== null && (base.mode === "unlimited" || base.minutes > minutes) ? `; airport pickups follow the platform standard, so ${baseText} does not apply` : "";
  return `${main} (${kind}${raised}${lowered})`;
}
