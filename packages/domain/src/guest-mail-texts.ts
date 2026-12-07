/**
 * 发给客人的邮件（通知中心，ADR 0049）的三语文案（M11-04，ADR 0113 第 5 节）：10 个客人模板的主题、正文，和邮件里按语言写的变量值。
 *
 * - `GUEST_MAIL_TEXTS`：`mail.<事件>.subject` / `mail.<事件>.body`，`{{变量}}` 是模板变量（渲染规则见 `notifications.ts`）。
 *   日文、英文的变量、可省略的行（`OPTIONAL_LINE_VARIABLES`，自成一行）、接在后面的变量（`OPTIONAL_SUFFIX_VARIABLES`）和中文一一对应，单元测试检查。
 *   中文和 M11-03 定稿的模板逐字相同。
 * - `GUEST_MAIL_NOTE_TEXTS`：变量的值（改了哪些项目、没通过的原因和建议、用车提醒那一句、服务后费用的项目、行程里的「包车 N 小时」、分隔符等）。
 *   `{名字}` 是占位，由 `guestMailNote` 替换。
 * - 写法同 `price-note-texts.ts`：中文必填，日文、英文取不到时退回中文；登记在 `apps/web/src/lib/guest-texts.ts`，进三语对照 `docs/copy/translations.csv`。
 * - 供应商、司机、平台员工的邮件只有中文，不在这里（ADR 0113 第 4 节）。
 */
import type { GuestLang } from "./guest-ui-language.ts";

/** 发给客人的 10 个事件 */
export const GUEST_MAIL_EVENTS = ["order.confirmed", "order.assigned", "order.service_reminder", "order.driver_arrived", "order.changed", "order.change_declined", "order.cancelled", "extra_charge.submitted", "order.view_link", "ticket.guest_reply"] as const;
export type GuestMailEvent = (typeof GUEST_MAIL_EVENTS)[number];

export type GuestMailTextKey = `mail.${GuestMailEvent}.${"subject" | "body"}`;

const ZH: Readonly<Record<GuestMailTextKey, string>> = {
  "mail.order.confirmed.subject": "【MoveGlobal】预订已确认：{{order_no}}",
  "mail.order.confirmed.body": "{{passenger_name}}，您好：\n\n我们已收到您的付款，订单已确认。\n\n订单号：{{order_no}}\n用车时间：{{service_time}}（当地时间）\n行程：{{route}}\n车型：{{vehicle_group}}\n同级车型：{{vehicle_similar}}\n最多乘客：{{vehicle_max_persons}}，最多行李：{{vehicle_max_luggage}}\n集合地点：{{meeting_point_note}}\n乘车处：{{pickup_point_note}}\n已付金额：{{paid_amount}}{{area_surcharge_note}}{{pricing_basis_note}}\n公里数：{{distance_note}}\n费用说明：{{fee_note}}\n\n派好司机后我们会再发邮件告诉您司机信息。\n\n查看和管理订单：\n{{view_url}}\n这个链接只属于您的这张订单，请不要转发给别人。\n\nMoveGlobal 用车",
  "mail.order.assigned.subject": "【MoveGlobal】司机信息：{{order_no}}",
  "mail.order.assigned.body": "{{passenger_name}}，您好：\n\n您的订单已安排司机。如果之前收到过司机信息，请以这一封为准。\n\n订单号：{{order_no}}\n用车时间：{{service_time}}（当地时间）\n行程：{{route}}\n车型：{{vehicle_group}}\n同级车型：{{vehicle_similar}}\n最多乘客：{{vehicle_max_persons}}，最多行李：{{vehicle_max_luggage}}\n集合地点：{{meeting_point_note}}\n乘车处：{{pickup_point_note}}\n司机：{{driver_name}}\n电话：{{driver_phone}}\n车牌：{{vehicle_plate}}\n\n查看和管理订单：\n{{view_url}}\n这个链接只属于您的这张订单，请不要转发给别人。\n\nMoveGlobal 用车",
  "mail.order.service_reminder.subject": "【MoveGlobal】用车提醒：{{service_time}}（{{order_no}}）",
  "mail.order.service_reminder.body": "{{passenger_name}}，您好：\n\n您的用车时间快到了，{{service_reminder_note}}。\n\n订单号：{{order_no}}\n用车时间：{{service_time}}（当地时间）\n行程：{{route}}\n车型：{{vehicle_group}}\n同级车型：{{vehicle_similar}}\n最多乘客：{{vehicle_max_persons}}，最多行李：{{vehicle_max_luggage}}\n集合地点：{{meeting_point_note}}\n乘车处：{{pickup_point_note}}\n\n查看和管理订单：\n{{view_url}}\n这个链接只属于您的这张订单，请不要转发给别人。\n\nMoveGlobal 用车",
  "mail.order.driver_arrived.subject": "【MoveGlobal】司机已到达：{{order_no}}",
  "mail.order.driver_arrived.body": "{{passenger_name}}，您好：\n\n司机已经到达上车点。\n\n司机：{{driver_name}}\n电话：{{driver_phone}}\n车牌：{{vehicle_plate}}\n\n查看和管理订单：\n{{view_url}}\n这个链接只属于您的这张订单，请不要转发给别人。\n\nMoveGlobal 用车",
  "mail.order.changed.subject": "【MoveGlobal】订单已修改：{{order_no}}",
  "mail.order.changed.body": "{{passenger_name}}，您好：\n\n您的订单修改已生效，改动的内容：{{changed_fields}}。\n\n订单号：{{order_no}}\n用车时间：{{service_time}}（当地时间）\n行程：{{route}}\n车型：{{vehicle_group}}\n同级车型：{{vehicle_similar}}\n最多乘客：{{vehicle_max_persons}}，最多行李：{{vehicle_max_luggage}}\n\n查看和管理订单：\n{{view_url}}\n这个链接只属于您的这张订单，请不要转发给别人。\n\nMoveGlobal 用车",
  "mail.order.change_declined.subject": "【MoveGlobal】修改没有成功：{{order_no}}",
  "mail.order.change_declined.body": "{{passenger_name}}，您好：\n\n很抱歉，您申请的修改（{{changed_fields}}）{{change_decline_reason}}，订单仍按原来的预约执行；如果修改时补过差价，会原路退回。{{change_decline_advice}}\n\n订单号：{{order_no}}\n用车时间：{{service_time}}（当地时间）\n行程：{{route}}\n车型：{{vehicle_group}}\n同级车型：{{vehicle_similar}}\n最多乘客：{{vehicle_max_persons}}，最多行李：{{vehicle_max_luggage}}\n\n查看和管理订单：\n{{view_url}}\n这个链接只属于您的这张订单，请不要转发给别人。\n\nMoveGlobal 用车",
  "mail.order.cancelled.subject": "【MoveGlobal】订单已取消：{{order_no}}",
  "mail.order.cancelled.body": "{{passenger_name}}，您好：\n\n您的订单已取消。如有退款，会按取消政策原路退回，金额可在订单页查看。\n\n订单号：{{order_no}}\n用车时间：{{service_time}}（当地时间）\n行程：{{route}}\n车型：{{vehicle_group}}\n同级车型：{{vehicle_similar}}\n最多乘客：{{vehicle_max_persons}}，最多行李：{{vehicle_max_luggage}}\n\n查看和管理订单：\n{{view_url}}\n这个链接只属于您的这张订单，请不要转发给别人。\n\nMoveGlobal 用车",
  "mail.extra_charge.submitted.subject": "【MoveGlobal】服务后费用待确认：{{order_no}}",
  "mail.extra_charge.submitted.body": "{{passenger_name}}，您好：\n\n服务方提交了一项服务后费用。\n\n项目：{{extra_charge_type}}\n金额：{{extra_charge_amount}}\n\n如有异议，请在 {{dispute_until}}（当地时间）之前在订单页提出；没有异议的，到时会从您保存的支付方式中扣款。\n\n查看和管理订单：\n{{view_url}}\n这个链接只属于您的这张订单，请不要转发给别人。\n\nMoveGlobal 用车",
  "mail.order.view_link.subject": "【MoveGlobal】您的订单链接：{{order_no}}",
  "mail.order.view_link.body": "您好：\n\n这是您申请的 MoveGlobal 用车订单链接（在官网「查订单」或联系客服时申请）。点下面的链接可以查看和管理订单 {{order_no}}：\n\n{{view_url}}\n\n这个链接只属于您的这张订单，请不要转发给别人。以前收到的链接仍然可以使用。\n\n如果不是您本人申请的，可以忽略这封邮件：没有这个链接，别人看不到您的订单。\n\nMoveGlobal 用车",
  "mail.ticket.guest_reply.subject": "【MoveGlobal】您的问题有新回复：{{order_no}}",
  "mail.ticket.guest_reply.body": "{{passenger_name}}，您好：\n\n客服回复了您关于订单 {{order_no}} 的问题，请到订单页查看。\n\n查看和管理订单：\n{{view_url}}\n这个链接只属于您的这张订单，请不要转发给别人。\n\nMoveGlobal 用车",
};

export const GUEST_MAIL_TEXTS: {
  zh: Readonly<Record<GuestMailTextKey, string>>;
  ja: Readonly<Partial<Record<GuestMailTextKey, string>>>;
  en: Readonly<Partial<Record<GuestMailTextKey, string>>>;
} = {
  zh: ZH,
  ja: {
    "mail.order.confirmed.subject": "【MoveGlobal】ご予約が確定しました：{{order_no}}",
    "mail.order.confirmed.body": "{{passenger_name}} 様\n\nお支払いを確認し、ご予約が確定しました。\n\n予約番号：{{order_no}}\nご利用日時：{{service_time}}（現地時間）\n行程：{{route}}\n車種：{{vehicle_group}}\n同等クラスの車種：{{vehicle_similar}}\n最大乗車人数：{{vehicle_max_persons}}、最大荷物数：{{vehicle_max_luggage}}\n待ち合わせ場所：{{meeting_point_note}}\n乗り場：{{pickup_point_note}}\nお支払い金額：{{paid_amount}}{{area_surcharge_note}}{{pricing_basis_note}}\n距離：{{distance_note}}\n料金について：{{fee_note}}\n\nドライバーが決まりましたら、改めてメールでお知らせします。\n\nご予約内容の確認・変更：\n{{view_url}}\nこのリンクはお客様のご予約専用です。他の方に転送しないでください。\n\nMoveGlobal",
    "mail.order.assigned.subject": "【MoveGlobal】ドライバーのご案内：{{order_no}}",
    "mail.order.assigned.body": "{{passenger_name}} 様\n\nご予約のドライバーが決まりました。以前にドライバーのご案内をお送りしている場合は、このメールの内容をご確認ください。\n\n予約番号：{{order_no}}\nご利用日時：{{service_time}}（現地時間）\n行程：{{route}}\n車種：{{vehicle_group}}\n同等クラスの車種：{{vehicle_similar}}\n最大乗車人数：{{vehicle_max_persons}}、最大荷物数：{{vehicle_max_luggage}}\n待ち合わせ場所：{{meeting_point_note}}\n乗り場：{{pickup_point_note}}\nドライバー：{{driver_name}}\n電話番号：{{driver_phone}}\n車両ナンバー：{{vehicle_plate}}\n\nご予約内容の確認・変更：\n{{view_url}}\nこのリンクはお客様のご予約専用です。他の方に転送しないでください。\n\nMoveGlobal",
    "mail.order.service_reminder.subject": "【MoveGlobal】ご利用日時のお知らせ：{{service_time}}（{{order_no}}）",
    "mail.order.service_reminder.body": "{{passenger_name}} 様\n\nまもなくご利用日時です。{{service_reminder_note}}。\n\n予約番号：{{order_no}}\nご利用日時：{{service_time}}（現地時間）\n行程：{{route}}\n車種：{{vehicle_group}}\n同等クラスの車種：{{vehicle_similar}}\n最大乗車人数：{{vehicle_max_persons}}、最大荷物数：{{vehicle_max_luggage}}\n待ち合わせ場所：{{meeting_point_note}}\n乗り場：{{pickup_point_note}}\n\nご予約内容の確認・変更：\n{{view_url}}\nこのリンクはお客様のご予約専用です。他の方に転送しないでください。\n\nMoveGlobal",
    "mail.order.driver_arrived.subject": "【MoveGlobal】ドライバーが到着しました：{{order_no}}",
    "mail.order.driver_arrived.body": "{{passenger_name}} 様\n\nドライバーが乗車場所に到着しました。\n\nドライバー：{{driver_name}}\n電話番号：{{driver_phone}}\n車両ナンバー：{{vehicle_plate}}\n\nご予約内容の確認・変更：\n{{view_url}}\nこのリンクはお客様のご予約専用です。他の方に転送しないでください。\n\nMoveGlobal",
    "mail.order.changed.subject": "【MoveGlobal】ご予約を変更しました：{{order_no}}",
    "mail.order.changed.body": "{{passenger_name}} 様\n\nご予約の変更が反映されました。変更した項目：{{changed_fields}}。\n\n予約番号：{{order_no}}\nご利用日時：{{service_time}}（現地時間）\n行程：{{route}}\n車種：{{vehicle_group}}\n同等クラスの車種：{{vehicle_similar}}\n最大乗車人数：{{vehicle_max_persons}}、最大荷物数：{{vehicle_max_luggage}}\n\nご予約内容の確認・変更：\n{{view_url}}\nこのリンクはお客様のご予約専用です。他の方に転送しないでください。\n\nMoveGlobal",
    "mail.order.change_declined.subject": "【MoveGlobal】ご予約を変更できませんでした：{{order_no}}",
    "mail.order.change_declined.body": "{{passenger_name}} 様\n\n申し訳ございません。ご依頼の変更（{{changed_fields}}）は{{change_decline_reason}}。ご予約は元のご予約のとおりです。変更時に差額をお支払いいただいた場合は、同じお支払い方法に返金します。{{change_decline_advice}}\n\n予約番号：{{order_no}}\nご利用日時：{{service_time}}（現地時間）\n行程：{{route}}\n車種：{{vehicle_group}}\n同等クラスの車種：{{vehicle_similar}}\n最大乗車人数：{{vehicle_max_persons}}、最大荷物数：{{vehicle_max_luggage}}\n\nご予約内容の確認・変更：\n{{view_url}}\nこのリンクはお客様のご予約専用です。他の方に転送しないでください。\n\nMoveGlobal",
    "mail.order.cancelled.subject": "【MoveGlobal】ご予約をキャンセルしました：{{order_no}}",
    "mail.order.cancelled.body": "{{passenger_name}} 様\n\nご予約はキャンセルされました。返金がある場合は、キャンセルポリシーに沿って元のお支払い方法に返金します。金額はご予約ページでご確認いただけます。\n\n予約番号：{{order_no}}\nご利用日時：{{service_time}}（現地時間）\n行程：{{route}}\n車種：{{vehicle_group}}\n同等クラスの車種：{{vehicle_similar}}\n最大乗車人数：{{vehicle_max_persons}}、最大荷物数：{{vehicle_max_luggage}}\n\nご予約内容の確認・変更：\n{{view_url}}\nこのリンクはお客様のご予約専用です。他の方に転送しないでください。\n\nMoveGlobal",
    "mail.extra_charge.submitted.subject": "【MoveGlobal】ご利用後の追加料金のご確認：{{order_no}}",
    "mail.extra_charge.submitted.body": "{{passenger_name}} 様\n\n運行会社から、ご利用後の追加料金が提出されました。\n\n項目：{{extra_charge_type}}\n金額：{{extra_charge_amount}}\n\n異議がある場合は、{{dispute_until}}（現地時間）までにご予約ページからお申し出ください。お申し出がない場合は、期限後に保存済みのお支払い方法に請求します。\n\nご予約内容の確認・変更：\n{{view_url}}\nこのリンクはお客様のご予約専用です。他の方に転送しないでください。\n\nMoveGlobal",
    "mail.order.view_link.subject": "【MoveGlobal】ご予約ページのリンク：{{order_no}}",
    "mail.order.view_link.body": "ご依頼いただいた MoveGlobal のご予約ページのリンクをお送りします（サイトの「予約の確認」、またはカスタマーサポートへのお問い合わせでご依頼いただいたものです）。下のリンクから、ご予約 {{order_no}} の確認・変更ができます。\n\n{{view_url}}\n\nこのリンクはお客様のご予約専用です。他の方に転送しないでください。以前お送りしたリンクも引き続きご利用いただけます。\n\nお心当たりがない場合は、このメールを無視してください。このリンクがなければ、他の方がご予約を見ることはできません。\n\nMoveGlobal",
    "mail.ticket.guest_reply.subject": "【MoveGlobal】お問い合わせに返信しました：{{order_no}}",
    "mail.ticket.guest_reply.body": "{{passenger_name}} 様\n\nご予約 {{order_no}} についてのお問い合わせに、カスタマーサポートから返信しました。ご予約ページでご確認ください。\n\nご予約内容の確認・変更：\n{{view_url}}\nこのリンクはお客様のご予約専用です。他の方に転送しないでください。\n\nMoveGlobal",
  },
  en: {
    "mail.order.confirmed.subject": "[MoveGlobal] Booking confirmed: {{order_no}}",
    "mail.order.confirmed.body": "Hello {{passenger_name}},\n\nWe have received your payment and your order is confirmed.\n\nOrder no.: {{order_no}}\nPickup time: {{service_time}} (local time)\nRoute: {{route}}\nVehicle: {{vehicle_group}}\nSimilar models: {{vehicle_similar}}\nMax passengers: {{vehicle_max_persons}}, Max luggage: {{vehicle_max_luggage}}\nMeeting point: {{meeting_point_note}}\nPickup point: {{pickup_point_note}}\nAmount paid: {{paid_amount}}{{area_surcharge_note}}{{pricing_basis_note}}\nDistance: {{distance_note}}\nAbout the price: {{fee_note}}\n\nWe will email you the driver details once a driver is assigned.\n\nView and manage your order:\n{{view_url}}\nThis link is for your order only. Please do not forward it to anyone.\n\nMoveGlobal",
    "mail.order.assigned.subject": "[MoveGlobal] Your driver: {{order_no}}",
    "mail.order.assigned.body": "Hello {{passenger_name}},\n\nA driver has been assigned to your order. If you received driver details before, please use the details in this email.\n\nOrder no.: {{order_no}}\nPickup time: {{service_time}} (local time)\nRoute: {{route}}\nVehicle: {{vehicle_group}}\nSimilar models: {{vehicle_similar}}\nMax passengers: {{vehicle_max_persons}}, Max luggage: {{vehicle_max_luggage}}\nMeeting point: {{meeting_point_note}}\nPickup point: {{pickup_point_note}}\nDriver: {{driver_name}}\nPhone: {{driver_phone}}\nLicense plate: {{vehicle_plate}}\n\nView and manage your order:\n{{view_url}}\nThis link is for your order only. Please do not forward it to anyone.\n\nMoveGlobal",
    "mail.order.service_reminder.subject": "[MoveGlobal] Ride reminder: {{service_time}} ({{order_no}})",
    "mail.order.service_reminder.body": "Hello {{passenger_name}},\n\nYour ride is coming up soon. {{service_reminder_note}}.\n\nOrder no.: {{order_no}}\nPickup time: {{service_time}} (local time)\nRoute: {{route}}\nVehicle: {{vehicle_group}}\nSimilar models: {{vehicle_similar}}\nMax passengers: {{vehicle_max_persons}}, Max luggage: {{vehicle_max_luggage}}\nMeeting point: {{meeting_point_note}}\nPickup point: {{pickup_point_note}}\n\nView and manage your order:\n{{view_url}}\nThis link is for your order only. Please do not forward it to anyone.\n\nMoveGlobal",
    "mail.order.driver_arrived.subject": "[MoveGlobal] Your driver has arrived: {{order_no}}",
    "mail.order.driver_arrived.body": "Hello {{passenger_name}},\n\nYour driver has arrived at the pickup location.\n\nDriver: {{driver_name}}\nPhone: {{driver_phone}}\nLicense plate: {{vehicle_plate}}\n\nView and manage your order:\n{{view_url}}\nThis link is for your order only. Please do not forward it to anyone.\n\nMoveGlobal",
    "mail.order.changed.subject": "[MoveGlobal] Order updated: {{order_no}}",
    "mail.order.changed.body": "Hello {{passenger_name}},\n\nYour order change has taken effect. Changed: {{changed_fields}}.\n\nOrder no.: {{order_no}}\nPickup time: {{service_time}} (local time)\nRoute: {{route}}\nVehicle: {{vehicle_group}}\nSimilar models: {{vehicle_similar}}\nMax passengers: {{vehicle_max_persons}}, Max luggage: {{vehicle_max_luggage}}\n\nView and manage your order:\n{{view_url}}\nThis link is for your order only. Please do not forward it to anyone.\n\nMoveGlobal",
    "mail.order.change_declined.subject": "[MoveGlobal] Your change was not made: {{order_no}}",
    "mail.order.change_declined.body": "Hello {{passenger_name}},\n\nSorry, your requested change ({{changed_fields}}) {{change_decline_reason}}, so your order stays as originally booked. If you paid a price difference for the change, it will be refunded to your original payment method. {{change_decline_advice}}\n\nOrder no.: {{order_no}}\nPickup time: {{service_time}} (local time)\nRoute: {{route}}\nVehicle: {{vehicle_group}}\nSimilar models: {{vehicle_similar}}\nMax passengers: {{vehicle_max_persons}}, Max luggage: {{vehicle_max_luggage}}\n\nView and manage your order:\n{{view_url}}\nThis link is for your order only. Please do not forward it to anyone.\n\nMoveGlobal",
    "mail.order.cancelled.subject": "[MoveGlobal] Order cancelled: {{order_no}}",
    "mail.order.cancelled.body": "Hello {{passenger_name}},\n\nYour order has been cancelled. Any refund will go back to your original payment method under the cancellation policy. You can see the amount on your order page.\n\nOrder no.: {{order_no}}\nPickup time: {{service_time}} (local time)\nRoute: {{route}}\nVehicle: {{vehicle_group}}\nSimilar models: {{vehicle_similar}}\nMax passengers: {{vehicle_max_persons}}, Max luggage: {{vehicle_max_luggage}}\n\nView and manage your order:\n{{view_url}}\nThis link is for your order only. Please do not forward it to anyone.\n\nMoveGlobal",
    "mail.extra_charge.submitted.subject": "[MoveGlobal] Additional charge to review: {{order_no}}",
    "mail.extra_charge.submitted.body": "Hello {{passenger_name}},\n\nThe operator has submitted an additional charge for your ride.\n\nItem: {{extra_charge_type}}\nAmount: {{extra_charge_amount}}\n\nIf you disagree, please let us know on your order page before {{dispute_until}} (local time). Otherwise, it will be charged to your saved payment method at that time.\n\nView and manage your order:\n{{view_url}}\nThis link is for your order only. Please do not forward it to anyone.\n\nMoveGlobal",
    "mail.order.view_link.subject": "[MoveGlobal] Your order link: {{order_no}}",
    "mail.order.view_link.body": "Hello,\n\nHere is the MoveGlobal order link you requested (via \"Look up your order\" on our website or through customer support). Use the link below to view and manage order {{order_no}}:\n\n{{view_url}}\n\nThis link is for your order only. Please do not forward it to anyone. Links you received before still work.\n\nIf you did not request this, you can ignore this email. Without this link, no one else can see your order.\n\nMoveGlobal",
    "mail.ticket.guest_reply.subject": "[MoveGlobal] New reply to your question: {{order_no}}",
    "mail.ticket.guest_reply.body": "Hello {{passenger_name}},\n\nCustomer support has replied to your question about order {{order_no}}. Please check your order page.\n\nView and manage your order:\n{{view_url}}\nThis link is for your order only. Please do not forward it to anyone.\n\nMoveGlobal",
  },
};

/** 取一个客人模板的主题或正文；这种语言没有时用中文 */
export function guestMailCopy(key: GuestMailTextKey, lang: GuestLang = "zh"): string {
  return GUEST_MAIL_TEXTS[lang][key] || ZH[key];
}

export type GuestMailNoteKey =
  | "mailNote.routeJoin"
  | "mailNote.charterHours"
  | "mailNote.seeOrder"
  | "mailNote.listJoin"
  | "mailNote.changedFieldsFallback"
  | "mailNote.changeField.passenger"
  | "mailNote.changeField.flight_no"
  | "mailNote.changeField.flight_kind"
  | "mailNote.changeField.messaging"
  | "mailNote.changeField.notes"
  | "mailNote.changeField.pickup_address"
  | "mailNote.changeField.dropoff_address"
  | "mailNote.changeField.service_time"
  | "mailNote.changeField.passengers"
  | "mailNote.changeField.luggage"
  | "mailNote.declineReason.default"
  | "mailNote.declineReason.payment_failed"
  | "mailNote.declineAdvice.free_cancel"
  | "mailNote.declineAdvice.policy"
  | "mailNote.declineAdvice.rescue"
  | "mailNote.declineAdvice.started"
  | "mailNote.declineAdvice.payment_failed"
  | "mailNote.reminder.arrivals"
  | "mailNote.reminder.onTime"
  | "mailNote.extraType.charter_overtime"
  | "mailNote.extraType.charter_over_km"
  | "mailNote.extraType.waiting"
  | "mailNote.extraType.extra_stop"
  | "mailNote.extraType.extra_addon"
  | "mailNote.extraType.toll"
  | "mailNote.extraType.parking"
  | "mailNote.areaSurcharge"
  | "mailNote.pricingBasis"
  | "mailNote.meetingJoin";

const NOTE_ZH: Readonly<Record<GuestMailNoteKey, string>> = {
  /** 行程：城市、起止、包车时长之间 */
  "mailNote.routeJoin": "：",
  "mailNote.charterHours": "包车 {hours} 小时",
  /** 行程、车型都取不到时 */
  "mailNote.seeOrder": "见订单",
  /** 改了几项之间 */
  "mailNote.listJoin": "、",
  "mailNote.changedFieldsFallback": "订单信息",
  // 改了哪些项目：和 `ORDER_CHANGE_FIELD_NAMES`（供应商、司机邮件也用）逐字相同，单元测试检查
  "mailNote.changeField.passenger": "乘客信息",
  "mailNote.changeField.flight_no": "航班号",
  "mailNote.changeField.flight_kind": "航班类型",
  "mailNote.changeField.messaging": "即时通讯",
  "mailNote.changeField.notes": "备注",
  "mailNote.changeField.pickup_address": "上车地址",
  "mailNote.changeField.dropoff_address": "下车地址",
  "mailNote.changeField.service_time": "用车时间",
  "mailNote.changeField.passengers": "人数",
  "mailNote.changeField.luggage": "行李数",
  /** 修改没通过的原因（结果邮件那一句）：后台补差价被拒的不能说「没有得到确认」 */
  "mailNote.declineReason.default": "没有得到确认",
  "mailNote.declineReason.payment_failed": "因为用保存的支付方式补差价没有成功，没有生效",
  /** 被拒、超时、作废后告诉客人接下来能做什么（只说符合实际的那句，ADR 0060） */
  "mailNote.declineAdvice.free_cancel": "您也可以在订单页免费取消后重新下单。",
  "mailNote.declineAdvice.policy": "如不再需要用车，可以按取消政策在订单页取消。",
  "mailNote.declineAdvice.rescue": "我们正在为您安排新的服务方，订单继续有效。",
  "mailNote.declineAdvice.started": "服务已经开始，如有问题请联系客服。",
  "mailNote.declineAdvice.payment_failed": "如不再需要用车，可以按取消政策在订单页取消。",
  /** 用车提醒那一句（M11-03）：接机单司机按航班落地时间在到达口等；其余请客人按时到上车点 */
  "mailNote.reminder.arrivals": "司机会按航班落地时间在到达口等候",
  "mailNote.reminder.onTime": "请按时到达上车点",
  // 服务后费用的项目：和 `EXTRA_CHARGE_TYPE_NAMES` 逐字相同，单元测试检查
  "mailNote.extraType.charter_overtime": "包车超时",
  "mailNote.extraType.charter_over_km": "包车超公里",
  "mailNote.extraType.waiting": "付费等待",
  "mailNote.extraType.extra_stop": "现场加停靠点",
  "mailNote.extraType.extra_addon": "现场加附加服务",
  "mailNote.extraType.toll": "高速费（凭票实报）",
  "mailNote.extraType.parking": "停车费（凭票实报）",
  /** 确认邮件里接在已付金额后面（M8-13） */
  "mailNote.areaSurcharge": "（含区域加价）",
  /** 计价方式接在已付金额后面（M8-30c）：`{basis}` 是 `pricingBasisNote` 的那几个字 */
  "mailNote.pricingBasis": "（{basis}）",
  /** 集合地点、乘车处有不止一条时之间 */
  "mailNote.meetingJoin": "；",
};

export const GUEST_MAIL_NOTE_TEXTS: {
  zh: Readonly<Record<GuestMailNoteKey, string>>;
  ja: Readonly<Partial<Record<GuestMailNoteKey, string>>>;
  en: Readonly<Partial<Record<GuestMailNoteKey, string>>>;
} = {
  zh: NOTE_ZH,
  ja: {
    "mailNote.routeJoin": "：",
    "mailNote.charterHours": "貸切 {hours}時間",
    "mailNote.seeOrder": "ご予約ページをご確認ください",
    "mailNote.listJoin": "、",
    "mailNote.changedFieldsFallback": "ご予約内容",
    "mailNote.changeField.passenger": "ご乗車の方",
    "mailNote.changeField.flight_no": "便名",
    "mailNote.changeField.flight_kind": "フライト種別",
    "mailNote.changeField.messaging": "メッセージアプリ",
    "mailNote.changeField.notes": "備考",
    "mailNote.changeField.pickup_address": "乗車場所の住所",
    "mailNote.changeField.dropoff_address": "降車場所の住所",
    "mailNote.changeField.service_time": "ご利用日時",
    "mailNote.changeField.passengers": "人数",
    "mailNote.changeField.luggage": "荷物",
    "mailNote.declineReason.default": "確認が取れなかったため、反映されませんでした",
    "mailNote.declineReason.payment_failed": "保存済みのお支払い方法で差額をお支払いいただけなかったため、反映されませんでした",
    "mailNote.declineAdvice.free_cancel": "ご予約ページから無料でキャンセルし、改めてご予約いただくこともできます。",
    "mailNote.declineAdvice.policy": "ご利用にならない場合は、キャンセルポリシーに沿ってご予約ページからキャンセルできます。",
    "mailNote.declineAdvice.rescue": "現在、新しい運行会社を手配しています。ご予約は引き続き有効です。",
    "mailNote.declineAdvice.started": "サービスはすでに始まっています。お困りの場合はカスタマーサポートにご連絡ください。",
    "mailNote.declineAdvice.payment_failed": "ご利用にならない場合は、キャンセルポリシーに沿ってご予約ページからキャンセルできます。",
    "mailNote.reminder.arrivals": "ドライバーは便の到着時刻に合わせて到着口でお待ちします",
    "mailNote.reminder.onTime": "時間どおりに乗車場所へお越しください",
    "mailNote.extraType.charter_overtime": "貸切の時間超過",
    "mailNote.extraType.charter_over_km": "貸切の距離超過",
    "mailNote.extraType.waiting": "有料待機",
    "mailNote.extraType.extra_stop": "当日追加の立ち寄り",
    "mailNote.extraType.extra_addon": "当日追加のオプション",
    "mailNote.extraType.toll": "高速料金（領収書による実費）",
    "mailNote.extraType.parking": "駐車料金（領収書による実費）",
    "mailNote.areaSurcharge": "（エリア加算料金込み）",
    "mailNote.pricingBasis": "（{basis}）",
    "mailNote.meetingJoin": "／",
  },
  en: {
    "mailNote.routeJoin": ": ",
    "mailNote.charterHours": "Charter, {hours} hours",
    "mailNote.seeOrder": "See your order page",
    "mailNote.listJoin": ", ",
    "mailNote.changedFieldsFallback": "order details",
    "mailNote.changeField.passenger": "Passenger",
    "mailNote.changeField.flight_no": "Flight number",
    "mailNote.changeField.flight_kind": "Flight type",
    "mailNote.changeField.messaging": "Messaging app",
    "mailNote.changeField.notes": "Notes",
    "mailNote.changeField.pickup_address": "Pickup address",
    "mailNote.changeField.dropoff_address": "Drop-off address",
    "mailNote.changeField.service_time": "Pickup time",
    "mailNote.changeField.passengers": "Passengers",
    "mailNote.changeField.luggage": "Luggage",
    "mailNote.declineReason.default": "was not confirmed",
    "mailNote.declineReason.payment_failed": "did not take effect because the price difference could not be charged to your saved payment method",
    "mailNote.declineAdvice.free_cancel": "You can also cancel free of charge on your order page and book again.",
    "mailNote.declineAdvice.policy": "If you no longer need the ride, you can cancel on your order page under the cancellation policy.",
    "mailNote.declineAdvice.rescue": "We are arranging a new operator for you; your order remains valid.",
    "mailNote.declineAdvice.started": "The service has already started. If you have any problems, please contact customer support.",
    "mailNote.declineAdvice.payment_failed": "If you no longer need the ride, you can cancel on your order page under the cancellation policy.",
    "mailNote.reminder.arrivals": "Your driver will wait for you at the arrivals exit based on your flight's landing time",
    "mailNote.reminder.onTime": "Please be at the pickup location on time",
    "mailNote.extraType.charter_overtime": "Charter overtime",
    "mailNote.extraType.charter_over_km": "Charter extra distance",
    "mailNote.extraType.waiting": "Paid waiting",
    "mailNote.extraType.extra_stop": "Extra stop on the day",
    "mailNote.extraType.extra_addon": "Extra added on the day",
    "mailNote.extraType.toll": "Tolls (actual, with receipt)",
    "mailNote.extraType.parking": "Parking (actual, with receipt)",
    "mailNote.areaSurcharge": " (includes an area surcharge)",
    "mailNote.pricingBasis": " ({basis})",
    "mailNote.meetingJoin": "; ",
  },
};

/** 取客人邮件里的一个变量值（替换 `{名字}` 占位）；这种语言没有时用中文 */
export function guestMailNote(key: GuestMailNoteKey, lang: GuestLang = "zh", params: Readonly<Record<string, string | number>> = {}): string {
  const template = GUEST_MAIL_NOTE_TEXTS[lang][key] || NOTE_ZH[key];
  return template.replace(/\{(\w+)\}/g, (whole, name: string) => (name in params ? String(params[name]) : whole));
}
