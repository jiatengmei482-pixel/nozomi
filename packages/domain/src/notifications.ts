/**
 * 通知中心（M4-08，ADR 0049）的纯规则：事件清单、模板（代码常量）、渲染、发送失败怎么处理、有效期、发送前的过期判断、免打扰、邮箱打码。
 *
 * 模板按「事件 × 接收方 × 语言 × 通道」组织。变量按接收方有白名单：
 * **供应商的白名单里没有对外价、加价比例、客人付款金额、退款金额、汇率**（CLAUDE.md 规则 4），测试扫所有模板。
 */
import { parseTimeOfDay, instantToLocal, MINUTES_PER_DAY } from "./service-time.ts";
import { VEHICLE_LABEL_TEXTS } from "./vehicle-label.ts";
import type { ServiceCategory } from "./master-data.ts";
import type { TripDirection } from "./pricing.ts";
import { GUEST_MAIL_EVENTS, GUEST_MAIL_NOTE_TEXTS, type GuestMailEvent, type GuestMailNoteKey, guestMailCopy, guestMailNote } from "./guest-mail-texts.ts";
import type { GuestLang } from "./guest-ui-language.ts";

export const NOTIFICATION_AUDIENCES = ["guest", "tenant", "staff", "driver"] as const;
export type NotificationAudience = (typeof NOTIFICATION_AUDIENCES)[number];

export const NOTIFICATION_AUDIENCE_NAMES: Readonly<Record<NotificationAudience, string>> = { guest: "客人", tenant: "供应商", staff: "平台员工", driver: "司机" };

export const NOTIFICATION_EVENTS = [
  "order.confirmed",
  "order.assigned",
  "order.driver_link",
  "order.driver_change_pending",
  "order.driver_changed",
  "order.driver_change_declined",
  "order.driver_cancelled",
  "order.service_reminder",
  "order.driver_arrived",
  "order.changed",
  "order.change_pending",
  "order.change_declined",
  "order.cancelled",
  "extra_charge.submitted",
  "ticket.guest_reply",
  "order.view_link",
  "order.rescue_assigned",
  "order.rescue_started",
  "order.dispatch_overdue",
  "order.departure_overdue",
  "ticket.reply_requested",
  "tenant.document_expiring",
  "tenant.document_expired",
  "tenant.observation_started",
  "tenant.status_changed",
  "tenant.profile_updated",
  "tenant.profile_change_submitted",
  "tenant.profile_change_approved",
  "tenant.profile_change_rejected",
  "payout_account.submitted",
  "payout_account.approved",
  "payout_account.rejected",
  "exception.opened",
  "fx.alert",
  "site.lookup_ceiling",
] as const;
export type NotificationEvent = (typeof NOTIFICATION_EVENTS)[number];

export function isNotificationEvent(value: string): value is NotificationEvent {
  return (NOTIFICATION_EVENTS as readonly string[]).includes(value);
}

export const NOTIFICATION_EVENT_NAMES: Readonly<Record<NotificationEvent, string>> = {
  "order.confirmed": "订单确认",
  "order.assigned": "司机信息",
  "order.driver_link": "司机链接",
  "order.driver_change_pending": "司机：客人申请修改",
  "order.driver_changed": "司机：任务有更新",
  "order.driver_change_declined": "司机：修改没有通过",
  "order.driver_cancelled": "司机：任务取消",
  "order.service_reminder": "用车提醒",
  "order.driver_arrived": "司机已到达",
  "order.changed": "订单修改",
  "order.change_pending": "修改待确认",
  "order.change_declined": "修改未通过",
  "order.cancelled": "订单取消",
  "extra_charge.submitted": "服务后费用",
  "ticket.guest_reply": "工单回复",
  "order.view_link": "订单链接",
  "order.rescue_assigned": "救援新订单",
  "order.rescue_started": "进入救援改派",
  "order.dispatch_overdue": "超时未派车",
  "order.departure_overdue": "司机未出发",
  "ticket.reply_requested": "工单待回复",
  "tenant.document_expiring": "资质快到期",
  "tenant.document_expired": "资质已到期",
  "tenant.observation_started": "进入观察期",
  "tenant.status_changed": "供应商状态变化",
  "tenant.profile_updated": "供应商改了企业信息",
  "tenant.profile_change_submitted": "供应商申请修改资料",
  "tenant.profile_change_approved": "资料修改已生效",
  "tenant.profile_change_rejected": "资料修改被驳回",
  "payout_account.submitted": "收款账户已提交",
  "payout_account.approved": "收款账户已生效",
  "payout_account.rejected": "收款账户被驳回",
  "exception.opened": "新的异常",
  "fx.alert": "汇率告警",
  "site.lookup_ceiling": "官网找回告警",
};

export const NOTIFICATION_STATUSES = ["pending", "sending", "sent", "failed", "expired"] as const;
export type NotificationStatus = (typeof NOTIFICATION_STATUSES)[number];

/** 界面上的叫法。「已发送」只表示邮件服务器已接收（ADR 0049「不做」：没有已送达）。 */
export const NOTIFICATION_STATUS_NAMES: Readonly<Record<NotificationStatus, string>> = { pending: "等待发送", sending: "正在发送", sent: "已发送", failed: "失败", expired: "已过期" };

/** 模板语言。只有发给客人的模板有 `ja`、`en`（M11-04，ADR 0113 第 5 节）；供应商、司机、平台员工只有 `zh-CN` */
export const NOTIFICATION_LOCALES = ["zh-CN", "ja", "en"] as const;
export type NotificationLocale = (typeof NOTIFICATION_LOCALES)[number];

const LOCALE_OF_LANG: Readonly<Record<GuestLang, NotificationLocale>> = { zh: "zh-CN", ja: "ja", en: "en" };

/** 订单记下的客人语言 → 客人邮件的模板语言（zh → zh-CN） */
export function guestNotificationLocale(lang: GuestLang): NotificationLocale {
  return LOCALE_OF_LANG[lang];
}

/** 模板语言 → 客人语言（变量按它取）；不认识的按中文 */
export function notificationLocaleLang(locale: string): GuestLang {
  return locale === "ja" || locale === "en" ? locale : "zh";
}

export function isNotificationLocale(value: string): value is NotificationLocale {
  return (NOTIFICATION_LOCALES as readonly string[]).includes(value);
}
export const NOTIFICATION_CHANNELS = ["email"] as const;
export type NotificationChannel = (typeof NOTIFICATION_CHANNELS)[number];

/** 客人邮件能用的变量。 */
export const GUEST_VARIABLES = ["order_no", "passenger_name", "service_time", "route", "vehicle_group", "vehicle_similar", "vehicle_max_persons", "vehicle_max_luggage", "paid_amount", "view_url", "driver_name", "driver_phone", "vehicle_plate", "changed_fields", "change_decline_reason", "change_decline_advice", "extra_charge_amount", "extra_charge_type", "dispute_until", "fee_note", "area_surcharge_note", "distance_note", "pricing_basis_note", "service_reminder_note", "meeting_point_note", "pickup_point_note"] as const;
/** 供应商邮件能用的变量：行程和编号。**不能往这里加对外价、加价比例、客人付的钱**（规则 4）。 */
export const TENANT_VARIABLES = ["order_no", "service_time", "route", "vehicle_group", "vehicle_similar", "vehicle_max_persons", "vehicle_max_luggage", "passengers", "order_url", "console_url", "dispatch_due_at", "confirm_due_at", "changed_fields", "free_wait_change", "driver_notice", "ticket_no", "document_type", "expires_on", "days_left", "tenant_status", "reasons", "payout_currency", "payout_account", "reject_reason", "charter_price_note"] as const;
/** 平台员工邮件能用的变量。 */
export const STAFF_VARIABLES = ["order_no", "exception_type", "console_url", "alert_kind", "detail", "tenant_name", "changed_fields"] as const;

/** 司机邮件能用的变量（ADR 0058）：行程概要和链接。**没有客人的姓名、电话、邮箱、详细地址，也没有任何价格**。 */
export const DRIVER_VARIABLES = ["driver_name", "order_no", "service_time", "trip_summary", "vehicle_group", "vehicle_similar", "vehicle_max_persons", "vehicle_max_luggage", "changed_fields", "driver_link_url", "link_expires_at"] as const;

/** 不能出现在供应商邮件里的内容：模板、变量名都不能含这些词（规则 4）。 */
export const TENANT_FORBIDDEN_PATTERN = /对外价|加价|markup|sell|paid|refund|fx_|汇率|客人付|实付/i;

/**
 * 可以整行省略的变量：值没有或为空时，正文里含它的那一行整行不出现，其余照常发；别的变量缺了仍然整封不发。
 * 只能用在正文里自成一行的地方（「标签：{{x}}」），主题里不能用。
 * - 车型标识（M7-04，ADR 0068）：`vehicle_similar`、`vehicle_max_persons`、`vehicle_max_luggage`；
 * - 一口价说明（M8-09，ADR 0070）：客人的 `fee_note`（分界前下的包车单为空）、供应商的 `charter_price_note`（只有分界后下的包车单有）；
 * - 含公里数（M8-13，ADR 0073 第四部分）：客人的 `distance_note`（只有设了含公里数的点对点单有）。
 */
export const OPTIONAL_LINE_VARIABLES = ["vehicle_similar", "vehicle_max_persons", "vehicle_max_luggage", "fee_note", "charter_price_note", "distance_note", "meeting_point_note", "pickup_point_note"] as const;

/**
 * 可以为空、接在别的内容后面的变量：为空时替换成空字符串，**那一行照常出现**（只是少了这一截）。同样只能用在正文里。
 * - 免费等待改了多少（M9E-28，ADR 0097 Q3）：供应商 `order.changed` 的 `free_wait_change`，接在「改动的内容」后面（「免费等待 60 → 90 分钟…」），没有重新锁定时为空。
 * - 含区域加价（M8-13，ADR 0073 第四部分）：客人的 `area_surcharge_note`，接在「已付金额」后面（「（含区域加价）」），没有区域加价的单为空。
 * - 计价方式（M8-30c，ADR 0080）：客人的 `pricing_basis_note`，接在「已付金额」后面（「（含里程费）」/「（按里程计价）」），一口价的单为空。
 */
export const OPTIONAL_SUFFIX_VARIABLES = ["area_surcharge_note", "pricing_basis_note", "free_wait_change"] as const;

const isOptionalLine = (name: string): boolean => (OPTIONAL_LINE_VARIABLES as readonly string[]).includes(name);
const isOptionalSuffix = (name: string): boolean => (OPTIONAL_SUFFIX_VARIABLES as readonly string[]).includes(name);

export function audienceVariables(audience: NotificationAudience): readonly string[] {
  if (audience === "driver") return DRIVER_VARIABLES;
  return audience === "guest" ? GUEST_VARIABLES : audience === "tenant" ? TENANT_VARIABLES : STAFF_VARIABLES;
}

export interface NotificationTemplate {
  event: NotificationEvent;
  audience: NotificationAudience;
  locale: NotificationLocale;
  channel: NotificationChannel;
  subject: string;
  body: string;
}

const VEHICLE_TEXTS = VEHICLE_LABEL_TEXTS.zh;
/** 「车型」下面的车型标识（M7-04，ADR 0068）：同级车型说明一行、最多乘客 / 行李一行；值为空时整行不出现。代表车型就是同级说明的第一个，不单列。 */
const VEHICLE_LABEL_LINES = `\n${VEHICLE_TEXTS.similar}：{{vehicle_similar}}\n${VEHICLE_TEXTS.maxPassengers}：{{vehicle_max_persons}}，${VEHICLE_TEXTS.maxLuggage}：{{vehicle_max_luggage}}`;
const TENANT_TRIP = `订单号：{{order_no}}\n用车时间：{{service_time}}（当地时间）\n行程：{{route}}\n车型：{{vehicle_group}}${VEHICLE_LABEL_LINES}\n人数：{{passengers}}`;
const TENANT_FOOTER = "\n\n到后台处理：\n{{order_url}}\n\nNOZOMI 平台";
const DRIVER_TRIP = `订单号：{{order_no}}\n用车时间：{{service_time}}（当地时间）\n行程：{{trip_summary}}\n车型：{{vehicle_group}}${VEHICLE_LABEL_LINES}`;
const DRIVER_FOOTER = "\n\nNOZOMI 用车";
const COMPANY_FOOTER = "\n\n到后台查看：\n{{console_url}}\n\nNOZOMI 平台";

const zhEmail = (event: NotificationEvent, audience: NotificationAudience, subject: string, body: string): NotificationTemplate => ({ event, audience, locale: "zh-CN", channel: "email", subject, body });
/** 客人模板按语言取文案表（M11-04，ADR 0113 第 5 节） */
const guestEmail = (event: GuestMailEvent, lang: GuestLang): NotificationTemplate => ({ event, audience: "guest", locale: LOCALE_OF_LANG[lang], channel: "email", subject: guestMailCopy(`mail.${event}.subject`, lang), body: guestMailCopy(`mail.${event}.body`, lang) });

/** 全部模板。加语言 = 在这里加常量（ADR 0049「模板」）；客人模板的日文、英文见 `guest-mail-texts.ts`（M11-04）。 */
export const NOTIFICATION_TEMPLATES: readonly NotificationTemplate[] = [
  // 客人的 10 个模板（三种语言）在 `guest-mail-texts.ts`：确认邮件写集合地点、乘车处（M12-06，接机且登记了才有那两行）；订单链接（ADR 0061）只有订单号和链接
  ...GUEST_MAIL_EVENTS.flatMap((event) => (["zh", "ja", "en"] as const).map((lang) => guestEmail(event, lang))),

  zhEmail("order.confirmed", "tenant", "新订单：{{order_no}}", `你有一张新订单，请在派车截止时间前派好司机和车辆。\n\n${TENANT_TRIP}\n派车截止：{{dispatch_due_at}}（东京时间）\n{{charter_price_note}}${TENANT_FOOTER}`),
  zhEmail("order.rescue_assigned", "tenant", "救援新订单：{{order_no}}", `这张救援单已经转给你，请尽快派好司机和车辆。\n\n${TENANT_TRIP}${TENANT_FOOTER}`),
  zhEmail("order.changed", "tenant", "订单已修改：{{order_no}}", `这张订单有修改，已经生效，改动的内容：{{changed_fields}}。{{free_wait_change}}\n{{driver_notice}}\n\n${TENANT_TRIP}${TENANT_FOOTER}`),
  zhEmail("order.change_pending", "tenant", "修改待确认：{{order_no}}", `客人申请修改订单（{{changed_fields}}），确认前原预约仍然有效。\n{{driver_notice}}\n\n请在 {{confirm_due_at}}（东京时间）之前到后台同意或拒绝；正在换司机或协调的，可以先标记「调整中」。超时没有结论的，修改不生效，客人可能免费取消。\n\n${TENANT_TRIP}${TENANT_FOOTER}`),
  zhEmail("order.cancelled", "tenant", "订单已取消：{{order_no}}", `这张订单已取消，不用再安排。\n{{driver_notice}}\n\n${TENANT_TRIP}${TENANT_FOOTER}`),
  zhEmail("order.rescue_started", "tenant", "订单进入救援改派：{{order_no}}", `这张订单已进入救援改派，平台在安排别的供应商，你不用再安排。\n{{driver_notice}}\n\n${TENANT_TRIP}${TENANT_FOOTER}`),
  zhEmail("order.dispatch_overdue", "tenant", "超时未派车：{{order_no}}", `这张订单已过派车截止时间，还没有派司机和车辆，请马上处理。用车前 6 小时仍未派车会进入救援改派，并按规则扣违约金。\n\n${TENANT_TRIP}\n派车截止：{{dispatch_due_at}}（东京时间）${TENANT_FOOTER}`),
  zhEmail("order.departure_overdue", "tenant", "司机还没有出发：{{order_no}}", `离用车不到 1 小时，司机还没有点「已出发」，请马上确认。\n\n${TENANT_TRIP}${TENANT_FOOTER}`),
  zhEmail("ticket.reply_requested", "tenant", "工单待回复：{{ticket_no}}", `平台在工单 {{ticket_no}} 里征求你的意见，请在 24 小时内回复并上传证据。${COMPANY_FOOTER}`),
  zhEmail("tenant.document_expiring", "tenant", "资质快到期：{{document_type}}", `你的「{{document_type}}」将在 {{expires_on}} 到期（还有 {{days_left}} 天），请尽快上传新的证件。到期后供应商会被自动暂停。${COMPANY_FOOTER}`),
  zhEmail("tenant.document_expired", "tenant", "资质已到期：{{document_type}}", `你的「{{document_type}}」已在 {{expires_on}} 到期，请尽快上传新的证件。${COMPANY_FOOTER}`),
  zhEmail("tenant.observation_started", "tenant", "进入观察期，请整改", `你的账号已进入观察期，原因：{{reasons}}。观察期内排序会受影响，请尽快整改。${COMPANY_FOOTER}`),
  zhEmail("tenant.status_changed", "tenant", "供应商状态变化：{{tenant_status}}", `你的供应商状态已变为「{{tenant_status}}」。${COMPANY_FOOTER}`),
  // 名称、法定名称、登记号的修改申请（ADR 0071）：只写改了哪几项，不抄新旧值（发给管理员，值在后台看）
  zhEmail("tenant.profile_change_approved", "tenant", "资料修改已生效", `你们申请修改的{{changed_fields}}已通过平台审核，现在起按新的内容显示和使用。\n\n如果不是你们提交的，请马上联系平台。${COMPANY_FOOTER}`),
  zhEmail("tenant.profile_change_rejected", "tenant", "资料修改没有通过", `你们申请修改的{{changed_fields}}没有通过平台审核，原因：{{reject_reason}}。原来的内容照常使用；核对后可以重新提交。${COMPANY_FOOTER}`),

  // 账号只有末 4 位（ADR 0051）。发给供应商的管理员：账号被盗用时，管理员能从这封邮件发现异常提交
  zhEmail("payout_account.submitted", "tenant", "收款账户变更已提交：{{payout_currency}}", `你们提交了新的 {{payout_currency}} 收款账户（账号 {{payout_account}}），平台审核通过后生效，批准之前现在的账户继续有效。\n\n如果不是你们提交的，请马上联系平台，并修改管理员密码。${COMPANY_FOOTER}`),
  zhEmail("payout_account.approved", "tenant", "收款账户已生效：{{payout_currency}}", `你们的 {{payout_currency}} 收款账户（账号 {{payout_account}}）已通过审核，之后的转账付到这个账户。\n\n如果不是你们提交的，请马上联系平台。${COMPANY_FOOTER}`),
  zhEmail("payout_account.rejected", "tenant", "收款账户被驳回：{{payout_currency}}", `你们提交的 {{payout_currency}} 收款账户（账号 {{payout_account}}）没有通过审核，原因：{{reject_reason}}。请核对后重新提交。${COMPANY_FOOTER}`),

  // 司机不需要账号，链接能看到客人信息（ADR 0058）：只放行程概要，写明不要转发
  zhEmail(
    "order.driver_link",
    "driver",
    "用车任务：{{service_time}}（{{order_no}}）",
    `{{driver_name}}，您好：\n\n调度给您安排了一张用车任务，请打开下面的链接查看详情，并在行程中回传出发、到达、接到客人、完成。\n\n${DRIVER_TRIP}\n\n打开任务：\n{{driver_link_url}}\n\n请不要转发这封邮件：这个链接能看到客人信息，只给您本人使用。\n链接到 {{link_expires_at}}（当地时间）失效；改派或调度重新生成后也会失效，打不开时请联系调度。\n\nNOZOMI 用车`,
  ),

  // 客人的修改和取消（ADR 0060）：只有行程概要和改了哪些项目的名称，不写值。只有「任务有更新」带链接
  zhEmail("order.driver_change_pending", "driver", "客人申请修改任务：{{service_time}}（{{order_no}}）", `{{driver_name}}，您好：\n\n客人申请修改下面这张任务（{{changed_fields}}），调度正在确认。确认之前请按原任务执行，有变化调度会再通知您。\n\n${DRIVER_TRIP}${DRIVER_FOOTER}`),
  zhEmail("order.driver_changed", "driver", "任务有更新：{{service_time}}（{{order_no}}）", `{{driver_name}}，您好：\n\n这张任务有更新（{{changed_fields}}），请打开下面的链接查看最新内容，以链接里的为准。\n\n${DRIVER_TRIP}\n\n打开任务：\n{{driver_link_url}}\n\n请不要转发这封邮件：这个链接能看到客人信息，只给您本人使用。\n链接到 {{link_expires_at}}（当地时间）失效；改派或调度重新生成后也会失效，打不开时请联系调度。${DRIVER_FOOTER}`),
  zhEmail("order.driver_change_declined", "driver", "客人的修改没有通过：{{service_time}}（{{order_no}}）", `{{driver_name}}，您好：\n\n客人申请的修改（{{changed_fields}}）没有通过，请继续按原任务执行。\n\n${DRIVER_TRIP}${DRIVER_FOOTER}`),
  zhEmail("order.driver_cancelled", "driver", "任务已取消：{{service_time}}（{{order_no}}）", `{{driver_name}}，您好：\n\n这张任务已取消或已转给别的供应商，您不用再去了。如已在路上，请联系调度。\n\n${DRIVER_TRIP}${DRIVER_FOOTER}`),

  zhEmail("exception.opened", "staff", "新的异常：{{exception_type}}（{{order_no}}）", `异常队列新增一条，请处理。\n\n类型：{{exception_type}}\n订单号：{{order_no}}${COMPANY_FOOTER}`),
  zhEmail("fx.alert", "staff", "汇率告警：{{alert_kind}}", `{{alert_kind}}\n\n{{detail}}${COMPANY_FOOTER}`),
  // 供应商的资料（ADR 0071）：只写哪家、改了哪几项；前后的值在审计日志和供应商详情里看
  zhEmail("tenant.profile_updated", "staff", "供应商改了企业信息：{{tenant_name}}", `供应商「{{tenant_name}}」在供应商后台直接改了：{{changed_fields}}。改动已经生效，改之前和改之后的内容见审计日志。如果对方没有事先打过招呼，请和供应商确认。${COMPANY_FOOTER}`),
  zhEmail("tenant.profile_change_submitted", "staff", "供应商申请修改资料：{{tenant_name}}", `供应商「{{tenant_name}}」申请修改：{{changed_fields}}。请按营业执照、登记簿核对后，在供应商详情里发起复核（另一位同事批准后生效）或驳回。审核期间原来的内容照常使用。${COMPANY_FOOTER}`),
  zhEmail("site.lookup_ceiling", "staff", "官网找回订单告警", `官网找回订单：同一个订单号 24 小时内失败满 100 次，接下来连对上的联系方式也会被挡，请留意是否有人在猜。\n\n{{detail}}${COMPANY_FOOTER}`),
];

/**
 * 客人「用车提醒」正文里那一句（M11-03）：接机单（接送机 + 接机方向）是司机按航班落地时间在到达口等，客人不用「按时到达上车点」；
 * 其余（送机、点对点、包车）照旧请客人按时到上车点。按客人语言（M11-04）。
 */
export function serviceReminderNote(trip: { category: ServiceCategory; direction: TripDirection | null }, lang: GuestLang = "zh"): string {
  return guestMailNote(trip.category === "airport_transfer" && trip.direction === "pickup" ? "mailNote.reminder.arrivals" : "mailNote.reminder.onTime", lang);
}

export function findNotificationTemplate(event: NotificationEvent, audience: NotificationAudience, locale: NotificationLocale, channel: NotificationChannel): NotificationTemplate | null {
  return NOTIFICATION_TEMPLATES.find((template) => template.event === event && template.audience === audience && template.locale === locale && template.channel === channel) ?? null;
}

/** 这个事件发给哪些接收方（有模板的）。 */
export function notificationAudiences(event: NotificationEvent): NotificationAudience[] {
  return NOTIFICATION_AUDIENCES.filter((audience) => NOTIFICATION_TEMPLATES.some((template) => template.event === event && template.audience === audience));
}

const PLACEHOLDER = /\{\{([a-z_]+)\}\}/g;

export function templatePlaceholders(template: Pick<NotificationTemplate, "subject" | "body">): string[] {
  return [...new Set([...`${template.subject}\n${template.body}`.matchAll(PLACEHOLDER)].map((match) => match[1] as string))];
}

export function templateNeedsViewLink(template: Pick<NotificationTemplate, "subject" | "body">): boolean {
  return templatePlaceholders(template).includes("view_url");
}

export type NotificationVariables = Readonly<Partial<Record<string, string>>>;

// 控制字符写成转义：这是正则要匹配的内容
const CONTROL_CHARS = new RegExp("[\\u0000-\\u001f\\u007f\\u0085\\u2028\\u2029]+", "g");

/** 有没有换行、行分隔符等控制字符。接口层用它拒绝单行字段（姓名、地址），渲染时另有一道规整。 */
export function hasControlChars(text: string): boolean {
  return new RegExp(CONTROL_CHARS.source).test(text);
}

const oneLine = (value: string): string => value.replace(CONTROL_CHARS, " ").trim();


/**
 * 渲染：一次替换（变量值里的 `{{x}}` 不会被再次替换），只认这个接收方白名单里的变量。缺变量返回 null（不发半截邮件）；
 * 例外是 `OPTIONAL_LINE_VARIABLES`：为空时正文里那一行整行不出现；`OPTIONAL_SUFFIX_VARIABLES`：为空时替换成空字符串、那一行照常（主题里用了这两类照样算缺）。
 * 接在后面的变量只去掉末尾的空白，开头的空格保留（英文「 (includes …)」，M11-04）。
 * 主题和正文里的变量都把换行、行分隔符等控制字符规整成空格：主题防邮件头注入，正文防客人填的内容伪造段落（如在发给供应商的邮件里伪造「平台通知」）。
 */
export function renderNotification(template: NotificationTemplate, variables: NotificationVariables): { subject: string; text: string } | null {
  const allowed = audienceVariables(template.audience);
  const subjectNames = new Set(templatePlaceholders({ subject: template.subject, body: "" }));
  const blank = (name: string): boolean => variables[name] === undefined || oneLine(variables[name] as string) === "";
  for (const name of templatePlaceholders(template)) {
    if (!allowed.includes(name)) return null;
    if (blank(name) && (!(isOptionalLine(name) || isOptionalSuffix(name)) || subjectNames.has(name))) return null;
  }
  // 可省略的变量为空：正文里含它的行整行去掉（不留空标签）
  const lineDropped = (line: string): boolean => [...line.matchAll(PLACEHOLDER)].some((match) => isOptionalLine(match[1] as string) && blank(match[1] as string));
  const body = template.body.split("\n").filter((line) => !lineDropped(line)).join("\n");
  // 接在后面的那一截保留开头的空格：英文的「 (includes an area surcharge)」要和前面的金额隔开（M11-04）；中文的值开头没有空格，不受影响
  const value = (name: string): string => (isOptionalSuffix(name) && !blank(name) ? (variables[name] as string).replace(CONTROL_CHARS, " ").trimEnd() : oneLine(variables[name] ?? ""));
  const fill = (text: string): string => text.replace(PLACEHOLDER, (_, name: string) => value(name));
  return { subject: fill(template.subject).slice(0, 200), text: fill(body) };
}

/** 邮箱打码：`ab***@example.com`。不像邮箱的整个打码。 */
export function maskEmail(email: string): string {
  const at = email.lastIndexOf("@");
  if (at < 1) return "***";
  const local = email.slice(0, at);
  return `${local.slice(0, local.length <= 2 ? 1 : 2)}***${email.slice(at)}`;
}

export const NOTIFICATION_RULES = {
  /** 第一次失败后依次等多少秒；次数用完是最终失败 */
  retryDelaysSeconds: [60, 300, 1800, 7200, 21600],
  /** 邮件服务器明确拒绝（5xx）又不能确定是这个收件人的问题：等待本身解决不了，只留给运营改配置的时间，少试几次（ADR 0049） */
  rejectedRetryDelaysSeconds: [300, 1800],
  /** 配置问题（密码错、证书错）隔多久再试，不算次数 */
  configRetrySeconds: 300,
  arrivedLifetimeMs: 60 * 60_000,
  defaultLifetimeMs: 7 * 24 * 60 * 60_000,
  staffLifetimeMs: 24 * 60 * 60_000,
} as const;

export type NotificationFailureAction = { kind: "retry"; delaySeconds: number } | { kind: "hold"; delaySeconds: number } | { kind: "fail" };

/** 这一次发送失败之后怎么办（ADR 0049「状态和重试」）。`attemptsMade` 包含这一次。 */
export function notificationFailureAction(code: string, attemptsMade: number): NotificationFailureAction {
  if (code === "AUTH_FAILED" || code === "TLS_FAILED" || code === "TARGET_FORBIDDEN") return { kind: "hold", delaySeconds: NOTIFICATION_RULES.configRetrySeconds };
  if (code === "RECIPIENT_REJECTED" || code === "MESSAGE_INVALID" || code === "RENDER_FAILED") return { kind: "fail" };
  const delays: readonly number[] = code === "SENDER_REJECTED" || code === "MESSAGE_REJECTED" ? NOTIFICATION_RULES.rejectedRetryDelaysSeconds : NOTIFICATION_RULES.retryDelaysSeconds;
  const delay = delays[attemptsMade - 1];
  return delay === undefined ? { kind: "fail" } : { kind: "retry", delaySeconds: delay };
}

/** 能不能手动重试：失败的、纯粹过了有效期的。订单情况变了的不能（发了就是错的）。 */
export function notificationRetryable(status: NotificationStatus, errorCode: string | null): boolean {
  return status === "failed" || (status === "expired" && errorCode === "EXPIRED");
}

/** 发给司机的修改和取消通知：用车时间过了不用再发，但用车时间之后才发生的（如司机已到达时取消）也要能发。 */
const DRIVER_NOTICES: readonly NotificationEvent[] = ["order.driver_change_pending", "order.driver_changed", "order.driver_change_declined", "order.driver_cancelled"];

export function isDriverNoticeEvent(event: string): boolean {
  return (DRIVER_NOTICES as readonly string[]).includes(event);
}

const SERVICE_BOUND: readonly NotificationEvent[] = ["order.confirmed", "order.assigned", "order.service_reminder", "order.rescue_assigned", "order.change_pending", "order.dispatch_overdue", "order.departure_overdue"];

/** 有效期就是用车时间的事件：改期后要跟着改（改期待确认另有确认期限，不在内）。 */
export const NOTIFICATION_SERVICE_BOUND_EVENTS: readonly NotificationEvent[] = SERVICE_BOUND.filter((event) => event !== "order.change_pending");

/** 这条通知最晚什么时候还值得发。过了就记 `expired`，不会在配好邮件后把陈旧的通知砸给收件人。 */
export function notificationExpiresAt(event: NotificationEvent, input: { occurredAt: Date; serviceAt: Date | null; disputeUntil: Date | null; confirmDueAt?: Date | null }): Date {
  const after = (ms: number): Date => new Date(input.occurredAt.getTime() + ms);
  // 用车时间已经过了才提的申请（司机已到达时改航班号）：按确认期限
  if (event === "order.change_pending" && input.confirmDueAt !== undefined && input.confirmDueAt !== null) return input.serviceAt !== null && input.serviceAt > input.occurredAt && input.serviceAt < input.confirmDueAt ? input.serviceAt : input.confirmDueAt;
  if (DRIVER_NOTICES.includes(event)) return input.serviceAt !== null && input.serviceAt.getTime() > input.occurredAt.getTime() + NOTIFICATION_RULES.arrivedLifetimeMs ? input.serviceAt : after(NOTIFICATION_RULES.arrivedLifetimeMs);
  if (SERVICE_BOUND.includes(event) && input.serviceAt !== null) return input.serviceAt;
  if (event === "order.driver_arrived") return after(NOTIFICATION_RULES.arrivedLifetimeMs);
  if (event === "extra_charge.submitted" && input.disputeUntil !== null) return input.disputeUntil;
  // 订单链接（ADR 0061）：客人是刚在页面上申请的，晚一天才到的那封不如让他再申请一次
  if (event === "exception.opened" || event === "fx.alert" || event === "site.lookup_ceiling" || event === "order.view_link") return after(NOTIFICATION_RULES.staffLifetimeMs);
  return after(NOTIFICATION_RULES.defaultLifetimeMs);
}

const LIVE_STATUSES: readonly string[] = ["confirmed", "assigned", "departed", "arrived", "in_service"];

export interface NotificationOrderFacts {
  status: string;
  serviceAtMs: number;
  driverId: string | null;
  vehicleId: string | null;
}

/**
 * 发送前再看一眼订单：情况已经变了、再发只会误导的返回 true（记 `expired` + `ORDER_STATE_CHANGED`）。
 * `order` 为 null（这一行不存在了）一律不发。修改、取消、费用、工单这些「已经发生的事」不过期。
 * 救援改派中（`rescue_pending`）：客人的单还有效（平台在找别的供应商），确认和提醒照发，不能因为正好在救援就永远丢了确认邮件；
 * 供应商的那一行已经不归它了，新订单不发。
 */
export function notificationStale(event: NotificationEvent, data: Readonly<Record<string, unknown>>, order: NotificationOrderFacts | null, context: { now?: Date; audience?: NotificationAudience } = {}): boolean {
  if (order === null) return true;
  const guestRescue = context.audience === "guest" && order.status === "rescue_pending";
  switch (event) {
    case "order.confirmed":
      return !guestRescue && !LIVE_STATUSES.includes(order.status);
    case "order.rescue_assigned":
      return !LIVE_STATUSES.includes(order.status);
    case "order.assigned":
      return !["assigned", "departed", "arrived"].includes(order.status) || data["driver_id"] !== order.driverId || data["vehicle_id"] !== order.vehicleId;
    case "order.service_reminder":
      return (!guestRescue && !["confirmed", "assigned", "departed", "arrived"].includes(order.status)) || data["service_at_ms"] !== order.serviceAtMs;
    case "order.driver_arrived":
      return order.status !== "arrived";
    case "order.dispatch_overdue":
      return order.status !== "confirmed";
    case "order.departure_overdue":
      return order.status !== "assigned";
    case "order.change_pending": {
      if (!LIVE_STATUSES.includes(order.status)) return true;
      // 过了确认期限：发了就是让人去确认一件已经结束的事
      const due = typeof data["confirm_due_at"] === "string" ? new Date(data["confirm_due_at"]).getTime() : Number.NaN;
      return context.now !== undefined && !Number.isNaN(due) && due <= context.now.getTime();
    }
    default:
      return false;
  }
}

export interface QuietHours {
  /** 东京时间 HH:mm */
  start: string;
  end: string;
}

export type QuietHoursIssue = "INVALID_TIME" | "SAME_TIME";

export function quietHoursIssue(hours: QuietHours): QuietHoursIssue | null {
  const start = parseTimeOfDay(hours.start);
  const end = parseTimeOfDay(hours.end);
  if (start === null || end === null) return "INVALID_TIME";
  return start === end ? "SAME_TIME" : null;
}

/** 现在在免打扰时段里的话，什么时候结束；不在时段里返回 null。可以跨午夜。 */
export function quietHoursResumeAt(hours: QuietHours, now: Date, timeZone: string): Date | null {
  const start = parseTimeOfDay(hours.start);
  const end = parseTimeOfDay(hours.end);
  if (start === null || end === null || start === end) return null;
  const minute = instantToLocal(now, timeZone).minuteOfDay;
  const inside = start < end ? minute >= start && minute < end : minute >= start || minute < end;
  if (!inside) return null;
  const wait = (end - minute + MINUTES_PER_DAY) % MINUTES_PER_DAY;
  return new Date(now.getTime() + wait * 60_000);
}

/** 紧急类（用车当天）不受免打扰限制（需求「紧急类（用车当天）不受限」）。日期按订单城市当地算；已经过了用车日的也算紧急。 */
export function notificationUrgent(serviceDate: string | null, now: Date, timeZone: string | null): boolean {
  if (serviceDate === null || timeZone === null) return false;
  return serviceDate <= instantToLocal(now, timeZone).date;
}

export const ORDER_CHANGE_FIELD_NAMES: Readonly<Record<string, string>> = {
  passenger: "乘客信息",
  flight_no: "航班号",
  flight_kind: "航班类型",
  messaging: "即时通讯",
  notes: "备注",
  pickup_address: "上车地址",
  dropoff_address: "下车地址",
  service_time: "用车时间",
  passengers: "人数",
  luggage: "行李数",
};

/**
 * 邮件里「改了哪些项目」：事件里的字段名 → 说法，按语言（M11-04；中文和 `ORDER_CHANGE_FIELD_NAMES` 逐字相同）；不认识的写原值，没有字段写「订单信息」。
 * 供应商邮件不传语言（中文）。
 */
export function changedFieldsMailText(fields: unknown, lang: GuestLang = "zh"): string {
  if (!Array.isArray(fields) || fields.length === 0) return guestMailNote("mailNote.changedFieldsFallback", lang);
  const name = (field: string): string => {
    const key = `mailNote.changeField.${field}`;
    return Object.hasOwn(GUEST_MAIL_NOTE_TEXTS.zh, key) ? guestMailNote(key as GuestMailNoteKey, lang) : field;
  };
  return fields.map((field) => name(String(field))).join(guestMailNote("mailNote.listJoin", lang));
}

const DECLINE_ADVICES = ["free_cancel", "policy", "rescue", "started", "payment_failed"] as const;
type DeclineAdvice = (typeof DECLINE_ADVICES)[number];

/** 被拒、超时、作废后告诉客人接下来能做什么（只说符合实际的那句，ADR 0060）。中文；按语言取用 `changeDeclineAdviceText` */
export const CHANGE_DECLINE_ADVICE: Readonly<Record<string, string>> = Object.fromEntries(DECLINE_ADVICES.map((advice) => [advice, guestMailNote(`mailNote.declineAdvice.${advice}`)]));

/** 接下来能做什么，按客人语言（M11-04）；不认识的按「按取消政策取消」那句 */
export function changeDeclineAdviceText(advice: string, lang: GuestLang = "zh"): string {
  const known: DeclineAdvice = (DECLINE_ADVICES as readonly string[]).includes(advice) ? (advice as DeclineAdvice) : "policy";
  return guestMailNote(`mailNote.declineAdvice.${known}`, lang);
}

/** 没通过的原因（结果邮件那一句）：后台补差价被拒的不能说「没有得到确认」。按客人语言（M11-04） */
export function changeDeclineReason(advice: string, lang: GuestLang = "zh"): string {
  return guestMailNote(advice === "payment_failed" ? "mailNote.declineReason.payment_failed" : "mailNote.declineReason.default", lang);
}

/** 事件里的这几种，供应商邮件要说明司机那边的情况。 */
export const TENANT_DRIVER_NOTICE_EVENTS: readonly NotificationEvent[] = ["order.changed", "order.change_pending", "order.cancelled", "order.rescue_started"];

/**
 * 供应商邮件里司机那边的情况：`channel` 是系统怎么通知司机（`email` 系统发邮件；`manual` 设成了手动发送；`no_email` 司机没邮箱）。
 * 系统发不了的，明确告诉调度员要自己联系。
 */
export function tenantDriverNoticeText(event: NotificationEvent, driverName: string | null, channel: "email" | "manual" | "no_email", needsAdjustment: boolean): string {
  if (driverName === null) return "这张单还没有派司机。";
  const reason = channel === "manual" ? "你们设置了手动发送" : "这位司机没有邮箱";
  const tell = channel === "email" ? null : `系统没有给司机发邮件（${reason}），请马上联系司机。`;
  if (event === "order.change_pending") return `已派司机 ${driverName}，需调整司机：确认前司机按原任务执行。${tell ?? "系统已发邮件告诉司机。"}`;
  if (event === "order.changed") return needsAdjustment ? `已派司机 ${driverName}，需调整司机：请确认司机和车辆还合适。${tell ?? "系统已把最新任务发给司机。"}` : `已派司机 ${driverName}。${tell ?? "系统已把最新信息发给司机。"}`;
  return `已派司机 ${driverName}，需调整司机：司机不用再去了。${tell ?? "系统已发邮件告诉司机，请确认他已经知道。"}`;
}

export const OBSERVATION_REASON_NAMES: Readonly<Record<string, string>> = { score_below_threshold: "评分低于观察线", driver_no_show: "司机未到" };

/** 客人的修改和取消、救援转走：**任何时候都马上发**，免费窗口只决定客人付不付钱，不决定通知（ADR 0060）。 */
const NEVER_QUIET: readonly NotificationEvent[] = ["order.cancelled", "order.changed", "order.change_pending", "order.rescue_started"];

/** 用车前这么久之内，这些事件不受免打扰限制：晚发就来不及安排（新订单、救援、未出发、超时未派车）。 */
export const NOTIFICATION_CRITICAL_WINDOW_MS = 24 * 60 * 60_000;
const TIME_CRITICAL: readonly NotificationEvent[] = ["order.confirmed", "order.rescue_assigned", "order.departure_overdue", "order.dispatch_overdue"];

export interface QuietHoldInput {
  event: NotificationEvent;
  quietHours: QuietHours;
  now: Date;
  /** 免打扰时段的时区 */
  timeZone: string;
  serviceAt: Date | null;
  serviceDate: string | null;
  serviceTimeZone: string | null;
  expiresAt: Date;
  confirmDueAt: Date | null;
}

/**
 * 要不要因为免打扰推迟，推迟到什么时候；null = 现在就发。
 * 不只看「是不是用车当天」：跨午夜的时段里，第二天凌晨用车的单还不算当天，推迟到时段结束就已经晚了。所以这几种都马上发：
 * 用车当天；时段结束时已经过了有效期、确认期限或用车时间；要紧的事件且 24 小时内用车。
 */
export function notificationQuietUntil(input: QuietHoldInput): Date | null {
  if (NEVER_QUIET.includes(input.event)) return null;
  const resume = quietHoursResumeAt(input.quietHours, input.now, input.timeZone);
  if (resume === null) return null;
  if (notificationUrgent(input.serviceDate, input.now, input.serviceTimeZone)) return null;
  const deadlines = [input.expiresAt, input.serviceAt, input.confirmDueAt].filter((deadline): deadline is Date => deadline !== null);
  if (deadlines.some((deadline) => deadline.getTime() <= resume.getTime())) return null;
  if (TIME_CRITICAL.includes(input.event) && input.serviceAt !== null && input.serviceAt.getTime() - input.now.getTime() <= NOTIFICATION_CRITICAL_WINDOW_MS) return null;
  return resume;
}

/** 收件人去重：同一个地址只大小写不同算一个人（保留第一个的写法）。 */
export function uniqueRecipients(emails: readonly string[]): string[] {
  const seen = new Map<string, string>();
  for (const email of emails) if (!seen.has(email.toLowerCase())) seen.set(email.toLowerCase(), email);
  return [...seen.values()];
}

/** 失败代码的界面说法。 */
export const NOTIFICATION_ERROR_NAMES: Readonly<Record<string, string>> = {
  NOT_CONFIGURED: "邮件发送还没有配置，配好后自动发送",
  QUIET_HOURS: "在免打扰时段里，时段结束后发送",
  EXPIRED: "过了有效期，不再发送",
  ORDER_STATE_CHANGED: "订单情况变了，再发只会误导，不再发送",
  OUTCOME_UNKNOWN: "发送途中服务中断，不知道发出去了没有；可能已发出，重试前请先确认",
  RENDER_FAILED: "邮件内容生成失败（程序问题）",
  PASSENGER_DECRYPT_FAILED: "乘客信息解不开，没有发送；不会自动重试，请联系技术",
  MESSAGE_INVALID: "收件人地址或邮件内容不合格",
  UNEXPECTED: "准备或发送邮件时出错，系统会自动重试；一直不好请联系技术",
  DRIVER_LINK_REVOKED: "这封信排队期间链接已被作废（改派、吊销或重新生成），不再发送",
  DRIVER_LINK_SUPERSEDED: "这张单后来又发起了一次发送，只发最新的",
  DRIVER_LINK_MANUAL: "供应商已改成手动发送，不再发送",
  DRIVER_EMAIL_MISSING: "司机已经没有邮箱，不再发送",
  DRIVER_DISABLED: "司机已停用，不再发送",
  CHANGE_DECIDED: "这次修改已经有结论，不再发送",
};
