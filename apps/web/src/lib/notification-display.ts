/** 通知中心页面上的显示（M4-08，ADR 0049）。「已发送」只表示邮件服务器已接收：没有「已送达」，页面上说清楚。 */
import type { ConsoleLang } from "./console-lang.ts";
import { NOTIFICATION_AUDIENCE_NAMES, NOTIFICATION_ERROR_NAMES, NOTIFICATION_EVENT_NAMES, type NotificationAudience, type NotificationEvent } from "@nozomi/domain";

export const PLATFORM_NOTIFICATIONS_PATH = "/platform/notifications";
export const PLATFORM_NOTIFICATION_TEMPLATES_PATH = "/platform/notification-templates";
export const TENANT_NOTIFICATIONS_PATH = "/settings/notifications";

export function platformOrderNotificationsPath(orderId: string): string {
  return `${PLATFORM_NOTIFICATIONS_PATH}?order=${encodeURIComponent(orderId)}&status=all`;
}

export function tenantOrderNotificationsPath(orderId: string): string {
  return `${TENANT_NOTIFICATIONS_PATH}?order=${encodeURIComponent(orderId)}`;
}

/** 英文（供应商后台选 English 时，M13-06）：供应商收得到的那些；其余显示事件代码 */
const NOTIFICATION_EVENT_NAMES_EN: Readonly<Partial<Record<string, string>>> = {
  "order.confirmed": "Order confirmed", "order.assigned": "Driver details", "order.driver_link": "Driver link", "order.service_reminder": "Pickup reminder", "order.driver_arrived": "Driver arrived",
  "order.changed": "Order changed", "order.change_pending": "Change pending", "order.change_declined": "Change declined", "order.cancelled": "Order cancelled", "extra_charge.submitted": "Post-service charge",
  "order.rescue_assigned": "New rescue order", "order.rescue_started": "Moved to rescue reassignment", "order.dispatch_overdue": "Dispatch overdue", "order.departure_overdue": "Driver has not departed",
  "ticket.reply_requested": "Ticket awaiting your reply", "tenant.document_expiring": "Document expiring soon", "tenant.document_expired": "Document expired", "tenant.observation_started": "Under observation",
  "tenant.status_changed": "Supplier status changed", "tenant.profile_change_approved": "Profile change approved", "tenant.profile_change_rejected": "Profile change rejected",
  "payout_account.submitted": "Payout account submitted", "payout_account.approved": "Payout account approved", "payout_account.rejected": "Payout account rejected",
};
const NOTIFICATION_ERROR_NAMES_EN: Readonly<Record<string, string>> = {
  NOT_CONFIGURED: "Email sending is not set up yet; it will be sent once it is",
  QUIET_HOURS: "Within quiet hours; it will be sent when they end",
  EXPIRED: "Past its validity; it will not be sent",
  ORDER_STATE_CHANGED: "The order has changed, so it will not be sent",
  DRIVER_LINK_REVOKED: "The link was voided while queued, so it will not be sent",
  DRIVER_LINK_SUPERSEDED: "A newer send for this order replaced it",
  DRIVER_LINK_MANUAL: "You switched to manual sending, so it will not be sent",
  DRIVER_EMAIL_MISSING: "The driver no longer has an email, so it will not be sent",
  DRIVER_DISABLED: "The driver is disabled, so it will not be sent",
  CHANGE_DECIDED: "The change has been decided, so it will not be sent",
};
export const NOTIFICATION_STATUS_NAMES_EN: Readonly<Record<string, string>> = { pending: "Waiting to send", sending: "Sending", sent: "Sent", failed: "Failed", expired: "Expired" };

export function notificationEventName(event: NotificationEvent, lang: ConsoleLang = "zh"): string {
  if (lang === "en") return NOTIFICATION_EVENT_NAMES_EN[event] ?? event;
  return NOTIFICATION_EVENT_NAMES[event] ?? event;
}

export function notificationAudienceName(audience: NotificationAudience): string {
  return NOTIFICATION_AUDIENCE_NAMES[audience];
}

/** 模板语言的叫法（后台只有中文）。只有给客人的模板有日文、英文（M11-04，ADR 0113 第 5 节） */
export const NOTIFICATION_LOCALE_TEXTS: Readonly<Record<string, string>> = { "zh-CN": "简体中文", ja: "日文", en: "英文" };

export function notificationLocaleName(locale: string): string {
  return NOTIFICATION_LOCALE_TEXTS[locale] ?? locale;
}

/** 失败原因：后端的那句话优先（发信失败的说明），没有时按代码说；都没有就显示代码。 */
export function notificationErrorText(error: { code: string; message: string | null } | null, lang: ConsoleLang = "zh"): string | null {
  if (error === null) return null;
  if (lang === "en") return NOTIFICATION_ERROR_NAMES_EN[error.code] ?? `Not sent yet (${error.code})`;
  return error.message ?? NOTIFICATION_ERROR_NAMES[error.code] ?? error.code;
}
