/**
 * 官网订单页（`/book/order`）用到的小规则里客人看到的固定文案（M11-04，ADR 0113）：`site-display.ts` 的订单状态、进度、取消原因、
 * 服务后费用和改单的状态、投诉和反馈的类型和结果、免费等待的注明；`order-money-display.ts` 的改单字段名、加收类型名；
 * `charter-itinerary.ts` 的 `orderItineraryText`。后台、司机页照旧取中文（函数的 `lang` 不传）。
 * 写法同 `book-display-texts.ts`（运行时只从 `lang-text.ts` 取：`guest-texts.ts` 登记时要引用这张表）。中文逐字同原来写在各文件里的。
 */
import { type LangTexts, langText } from "./lang-text.ts";
import type { GuestLang } from "./guest-lang.ts";

export type OrderDisplayTextKey =
  | "status.pending_payment"
  | "status.confirmed"
  | "status.assigned"
  | "status.departed"
  | "status.arrived"
  | "status.in_service"
  | "status.completed"
  | "status.no_show_claimed"
  | "status.no_show"
  | "status.cancelled"
  | "status.rescue_pending"
  | "status.rescued"
  | "timeline.pending_payment"
  | "timeline.confirmed"
  | "timeline.assigned"
  | "timeline.departed"
  | "timeline.arrived"
  | "timeline.in_service"
  | "timeline.completed"
  | "timeline.no_show_claimed"
  | "timeline.no_show"
  | "timeline.cancelled"
  | "timeline.rescue_pending"
  | "timeline.rescued"
  | "cancelReason.PAYMENT_TIMEOUT"
  | "cancelReason.PAYMENT_CANCELED"
  | "cancelReason.GUEST_REQUEST"
  | "cancelReason.CHANGE_NOT_CONFIRMED"
  | "cancelReason.FLIGHT_CANCELLED"
  | "cancelReason.FORCE_MAJEURE"
  | "cancelReason.SUPPLIER_FAULT"
  | "cancelReason.PLATFORM_FAULT"
  | "extraStatus.in_window"
  | "extraStatus.review"
  | "extraStatus.disputed"
  | "extraStatus.approved"
  | "extraStatus.charging"
  | "extraStatus.charged"
  | "extraStatus.charge_failed"
  | "extraStatus.rejected"
  | "extraStatus.withdrawn"
  | "changeStatus.awaiting_payment"
  | "changeStatus.pending_confirmation"
  | "changeStatus.adjusting"
  | "changeStatus.applied"
  | "changeStatus.rejected"
  | "changeStatus.expired"
  | "changeStatus.failed"
  | "changeStatus.cancelled"
  | "ticketType.complaint"
  | "ticketType.order_change"
  | "ticketType.lost_and_found"
  | "ticketType.other"
  | "ticketHint.complaint"
  | "ticketHint.order_change"
  | "ticketHint.lost_and_found"
  | "ticketHint.other"
  | "ticketDecided"
  | "ticketClosed"
  | "ticketOpen"
  | "ticketUpheld"
  | "ticketRejected"
  | "ticketResolved"
  | "freeWaitBasis.international"
  | "freeWaitBasis.domestic"
  | "freeWaitBasis.unconfirmed"
  | "freeWaitDispatched.international"
  | "freeWaitDispatched.domestic"
  | "freeWaitDispatched.unconfirmed"
  | "freeWaitWithNote"
  | "changeField.passenger"
  | "changeField.flight_no"
  | "changeField.flight_kind"
  | "changeField.messaging"
  | "changeField.notes"
  | "changeField.pickup_address"
  | "changeField.dropoff_address"
  | "changeField.service_time"
  | "changeField.passengers"
  | "changeField.luggage"
  | "extraType.charter_overtime"
  | "extraType.charter_over_km"
  | "extraType.waiting"
  | "extraType.extra_stop"
  | "extraType.extra_addon"
  | "extraType.toll"
  | "extraType.parking"
  | "orderItinerary";

export const ORDER_DISPLAY_TEXTS: LangTexts<OrderDisplayTextKey> = {
  zh: {
    "status.pending_payment": "待付款",
    "status.confirmed": "已确认",
    "status.assigned": "已派车",
    "status.departed": "司机已出发",
    "status.arrived": "司机已到达",
    "status.in_service": "服务中",
    "status.completed": "已完成",
    "status.no_show_claimed": "司机报告未接到您（审核中）",
    "status.no_show": "未接到乘客",
    "status.cancelled": "已取消",
    "status.rescue_pending": "正在为您重新安排车辆",
    "status.rescued": "已为您重新安排车辆",
    "timeline.pending_payment": "已下单，等待付款",
    "timeline.confirmed": "付款成功，订单已确认",
    "timeline.assigned": "已安排司机和车辆",
    "timeline.departed": "司机已出发",
    "timeline.arrived": "司机已到达上车点",
    "timeline.in_service": "已上车",
    "timeline.completed": "服务完成",
    "timeline.no_show_claimed": "司机报告未接到您，平台审核中",
    "timeline.no_show": "审核结果：未接到乘客",
    "timeline.cancelled": "订单已取消",
    "timeline.rescue_pending": "正在为您重新安排车辆",
    "timeline.rescued": "已为您重新安排车辆",
    "cancelReason.PAYMENT_TIMEOUT": "超过付款期限没有付款，系统自动取消",
    "cancelReason.PAYMENT_CANCELED": "付款被取消",
    "cancelReason.GUEST_REQUEST": "您取消了订单",
    "cancelReason.CHANGE_NOT_CONFIRMED": "改期没有被确认，免费取消",
    "cancelReason.FLIGHT_CANCELLED": "航班取消，免费取消",
    "cancelReason.FORCE_MAJEURE": "不可抗力，免费取消",
    "cancelReason.SUPPLIER_FAULT": "服务方原因，免费取消",
    "cancelReason.PLATFORM_FAULT": "平台原因，免费取消",
    "extraStatus.in_window": "可提异议",
    "extraStatus.review": "平台审核中",
    "extraStatus.disputed": "已提异议，平台审核中",
    "extraStatus.approved": "审核通过，等待扣款",
    "extraStatus.charging": "扣款中",
    "extraStatus.charged": "已扣款",
    "extraStatus.charge_failed": "扣款没有成功，平台会联系您",
    "extraStatus.rejected": "不收取",
    "extraStatus.withdrawn": "已撤回",
    "changeStatus.awaiting_payment": "正在补收差价",
    "changeStatus.pending_confirmation": "修改待确认",
    "changeStatus.adjusting": "服务方正在协调",
    "changeStatus.applied": "已修改",
    "changeStatus.rejected": "没有被接受，原预约不变",
    "changeStatus.expired": "超时没有确认，原预约不变",
    "changeStatus.failed": "没有改成",
    "changeStatus.cancelled": "已作废",
    "ticketType.complaint": "投诉服务",
    "ticketType.order_change": "修改订单",
    "ticketType.lost_and_found": "失物招领",
    "ticketType.other": "其他问题",
    "ticketHint.complaint": "司机迟到、没举牌、车况或态度不好、车型不对等，服务结束后 14 天内可以投诉",
    "ticketHint.order_change": "网上改不了的内容（时间、地址以外的）",
    "ticketHint.lost_and_found": "东西落在车上了：写清楚是什么、坐的哪一程",
    "ticketHint.other": "别的问题",
    ticketDecided: "已有结果",
    ticketClosed: "已结束",
    ticketOpen: "处理中",
    ticketUpheld: "投诉成立，平台按赔付标准给您补偿",
    ticketRejected: "经核实投诉不成立",
    ticketResolved: "已处理",
    "freeWaitBasis.international": "国际航班",
    "freeWaitBasis.domestic": "国内航班",
    "freeWaitBasis.unconfirmed": "航班类型未确认，按国内线",
    "freeWaitDispatched.international": "按派单时的国际航班锁定 {minutes} 分钟",
    "freeWaitDispatched.domestic": "按派单时的国内航班锁定 {minutes} 分钟",
    "freeWaitDispatched.unconfirmed": "按派单时航班类型未确认（按国内线）锁定 {minutes} 分钟",
    freeWaitWithNote: "{text} · {note}",
    "changeField.passenger": "乘客",
    "changeField.flight_no": "航班号",
    "changeField.flight_kind": "航班类型",
    "changeField.messaging": "即时通讯",
    "changeField.notes": "备注",
    "changeField.pickup_address": "上车点地址",
    "changeField.dropoff_address": "下车点地址",
    "changeField.service_time": "用车时间",
    "changeField.passengers": "人数",
    "changeField.luggage": "行李",
    "extraType.charter_overtime": "包车超时",
    "extraType.charter_over_km": "包车超公里",
    "extraType.waiting": "付费等待",
    "extraType.extra_stop": "现场加停靠点",
    "extraType.extra_addon": "现场加附加服务",
    "extraType.toll": "高速费（凭票实报）",
    "extraType.parking": "停车费（凭票实报）",
    orderItinerary: "全程约 {km}，预计 {duration}（含停留）",
  },
  ja: {
    "status.pending_payment": "お支払い待ち",
    "status.confirmed": "確定済み",
    "status.assigned": "配車済み",
    "status.departed": "ドライバー出発済み",
    "status.arrived": "ドライバー到着済み",
    "status.in_service": "ご乗車中",
    "status.completed": "完了",
    "status.no_show_claimed": "ドライバーがお客様と会えなかったと報告（確認中）",
    "status.no_show": "お客様と会えませんでした",
    "status.cancelled": "キャンセル済み",
    "status.rescue_pending": "代わりの車両を手配中",
    "status.rescued": "代わりの車両を手配しました",
    "timeline.pending_payment": "ご予約を受け付けました（お支払い待ち）",
    "timeline.confirmed": "お支払い完了、ご予約が確定しました",
    "timeline.assigned": "ドライバーと車両を手配しました",
    "timeline.departed": "ドライバーが出発しました",
    "timeline.arrived": "ドライバーが乗車場所に到着しました",
    "timeline.in_service": "ご乗車",
    "timeline.completed": "サービス完了",
    "timeline.no_show_claimed": "ドライバーがお客様と会えなかったと報告し、確認中です",
    "timeline.no_show": "確認結果：お客様と会えませんでした",
    "timeline.cancelled": "ご予約はキャンセルされました",
    "timeline.rescue_pending": "代わりの車両を手配しています",
    "timeline.rescued": "代わりの車両を手配しました",
    "cancelReason.PAYMENT_TIMEOUT": "お支払い期限を過ぎたため、自動でキャンセルされました",
    "cancelReason.PAYMENT_CANCELED": "お支払いが取り消されました",
    "cancelReason.GUEST_REQUEST": "お客様がキャンセルしました",
    "cancelReason.CHANGE_NOT_CONFIRMED": "日時の変更が確定しなかったため、無料でキャンセル",
    "cancelReason.FLIGHT_CANCELLED": "フライト欠航のため、無料でキャンセル",
    "cancelReason.FORCE_MAJEURE": "不可抗力のため、無料でキャンセル",
    "cancelReason.SUPPLIER_FAULT": "運行会社の都合により、無料でキャンセル",
    "cancelReason.PLATFORM_FAULT": "当サイトの都合により、無料でキャンセル",
    "extraStatus.in_window": "異議申し立て可",
    "extraStatus.review": "当サイトで確認中",
    "extraStatus.disputed": "異議申し立て済み（確認中）",
    "extraStatus.approved": "承認済み（請求待ち）",
    "extraStatus.charging": "請求処理中",
    "extraStatus.charged": "請求済み",
    "extraStatus.charge_failed": "請求できませんでした。当サイトからご連絡します",
    "extraStatus.rejected": "請求なし",
    "extraStatus.withdrawn": "取り下げ済み",
    "changeStatus.awaiting_payment": "差額を請求中",
    "changeStatus.pending_confirmation": "変更の確認待ち",
    "changeStatus.adjusting": "運行会社が調整中",
    "changeStatus.applied": "変更済み",
    "changeStatus.rejected": "変更は承認されませんでした（元の予約のまま）",
    "changeStatus.expired": "期限内に確認されませんでした（元の予約のまま）",
    "changeStatus.failed": "変更できませんでした",
    "changeStatus.cancelled": "無効",
    "ticketType.complaint": "サービスへの苦情",
    "ticketType.order_change": "ご予約の変更",
    "ticketType.lost_and_found": "忘れ物",
    "ticketType.other": "その他のお問い合わせ",
    "ticketHint.complaint": "ドライバーの遅刻、ネームボードがない、車両の状態や対応が悪い、車種が違うなど。サービス終了後 14 日以内に申し立てできます",
    "ticketHint.order_change": "オンラインで変更できない内容（日時・住所以外）",
    "ticketHint.lost_and_found": "車内に忘れ物をした場合：何をどの便で忘れたかをご記入ください",
    "ticketHint.other": "その他",
    ticketDecided: "結果あり",
    ticketClosed: "終了",
    ticketOpen: "対応中",
    ticketUpheld: "苦情が認められました。補償基準に沿って補償いたします",
    ticketRejected: "確認の結果、苦情は認められませんでした",
    ticketResolved: "対応済み",
    "freeWaitBasis.international": "国際線",
    "freeWaitBasis.domestic": "国内線",
    "freeWaitBasis.unconfirmed": "フライト種別未確認のため国内線として計算",
    "freeWaitDispatched.international": "配車時の国際線の条件で {minutes} 分に確定",
    "freeWaitDispatched.domestic": "配車時の国内線の条件で {minutes} 分に確定",
    "freeWaitDispatched.unconfirmed": "配車時にフライト種別が未確認だったため、国内線として {minutes} 分に確定",
    freeWaitWithNote: "{text} · {note}",
    "changeField.passenger": "ご乗車の方",
    "changeField.flight_no": "便名",
    "changeField.flight_kind": "フライト種別",
    "changeField.messaging": "メッセージアプリ",
    "changeField.notes": "備考",
    "changeField.pickup_address": "乗車場所の住所",
    "changeField.dropoff_address": "降車場所の住所",
    "changeField.service_time": "ご利用日時",
    "changeField.passengers": "人数",
    "changeField.luggage": "荷物",
    "extraType.charter_overtime": "貸切の時間超過",
    "extraType.charter_over_km": "貸切の距離超過",
    "extraType.waiting": "有料待機",
    "extraType.extra_stop": "当日追加の立ち寄り",
    "extraType.extra_addon": "当日追加のオプション",
    "extraType.toll": "高速料金（領収書による実費）",
    "extraType.parking": "駐車料金（領収書による実費）",
    orderItinerary: "全行程 約 {km}、所要 約 {duration}（立ち寄り時間を含む）",
  },
  en: {
    "status.pending_payment": "Awaiting payment",
    "status.confirmed": "Confirmed",
    "status.assigned": "Driver assigned",
    "status.departed": "Driver on the way",
    "status.arrived": "Driver arrived",
    "status.in_service": "In progress",
    "status.completed": "Completed",
    "status.no_show_claimed": "Driver reported a no-show (under review)",
    "status.no_show": "Passenger not met",
    "status.cancelled": "Cancelled",
    "status.rescue_pending": "Arranging another vehicle for you",
    "status.rescued": "Another vehicle arranged for you",
    "timeline.pending_payment": "Order placed, awaiting payment",
    "timeline.confirmed": "Payment received, order confirmed",
    "timeline.assigned": "Driver and vehicle assigned",
    "timeline.departed": "Driver on the way",
    "timeline.arrived": "Driver arrived at the pickup location",
    "timeline.in_service": "Picked up",
    "timeline.completed": "Ride completed",
    "timeline.no_show_claimed": "Driver reported a no-show; we are reviewing it",
    "timeline.no_show": "Review result: passenger not met",
    "timeline.cancelled": "Order cancelled",
    "timeline.rescue_pending": "Arranging another vehicle for you",
    "timeline.rescued": "Another vehicle arranged for you",
    "cancelReason.PAYMENT_TIMEOUT": "Not paid by the payment deadline; cancelled automatically",
    "cancelReason.PAYMENT_CANCELED": "Payment was cancelled",
    "cancelReason.GUEST_REQUEST": "You cancelled the order",
    "cancelReason.CHANGE_NOT_CONFIRMED": "The new time was not confirmed; cancelled free of charge",
    "cancelReason.FLIGHT_CANCELLED": "Flight cancelled; cancelled free of charge",
    "cancelReason.FORCE_MAJEURE": "Force majeure; cancelled free of charge",
    "cancelReason.SUPPLIER_FAULT": "Cancelled free of charge due to the operator",
    "cancelReason.PLATFORM_FAULT": "Cancelled free of charge due to us",
    "extraStatus.in_window": "Open to dispute",
    "extraStatus.review": "Under review",
    "extraStatus.disputed": "Disputed, under review",
    "extraStatus.approved": "Approved, awaiting charge",
    "extraStatus.charging": "Charging",
    "extraStatus.charged": "Charged",
    "extraStatus.charge_failed": "Charge failed; we will contact you",
    "extraStatus.rejected": "Not charged",
    "extraStatus.withdrawn": "Withdrawn",
    "changeStatus.awaiting_payment": "Collecting the price difference",
    "changeStatus.pending_confirmation": "Change pending confirmation",
    "changeStatus.adjusting": "Operator is arranging",
    "changeStatus.applied": "Changed",
    "changeStatus.rejected": "Not accepted; original booking stands",
    "changeStatus.expired": "Not confirmed in time; original booking stands",
    "changeStatus.failed": "Change failed",
    "changeStatus.cancelled": "Void",
    "ticketType.complaint": "Service complaint",
    "ticketType.order_change": "Change my order",
    "ticketType.lost_and_found": "Lost and found",
    "ticketType.other": "Other question",
    "ticketHint.complaint": "Driver late, no name sign, poor vehicle condition or attitude, wrong vehicle type, etc. You can complain within 14 days after the ride",
    "ticketHint.order_change": "Things you can't change online (other than time and address)",
    "ticketHint.lost_and_found": "Left something in the car: tell us what it is and which ride",
    "ticketHint.other": "Anything else",
    ticketDecided: "Decided",
    ticketClosed: "Closed",
    ticketOpen: "In progress",
    ticketUpheld: "Complaint upheld; you will be compensated under our compensation rules",
    ticketRejected: "After checking, the complaint was not upheld",
    ticketResolved: "Resolved",
    "freeWaitBasis.international": "International flight",
    "freeWaitBasis.domestic": "Domestic flight",
    "freeWaitBasis.unconfirmed": "Flight type not confirmed; treated as domestic",
    "freeWaitDispatched.international": "Locked at {minutes} min for the international flight at dispatch",
    "freeWaitDispatched.domestic": "Locked at {minutes} min for the domestic flight at dispatch",
    "freeWaitDispatched.unconfirmed": "Locked at {minutes} min (flight type not confirmed at dispatch; treated as domestic)",
    freeWaitWithNote: "{text} · {note}",
    "changeField.passenger": "Passenger",
    "changeField.flight_no": "Flight number",
    "changeField.flight_kind": "Flight type",
    "changeField.messaging": "Messaging app",
    "changeField.notes": "Notes",
    "changeField.pickup_address": "Pickup address",
    "changeField.dropoff_address": "Drop-off address",
    "changeField.service_time": "Pickup time",
    "changeField.passengers": "Passengers",
    "changeField.luggage": "Luggage",
    "extraType.charter_overtime": "Charter overtime",
    "extraType.charter_over_km": "Charter extra distance",
    "extraType.waiting": "Paid waiting",
    "extraType.extra_stop": "Extra stop on the day",
    "extraType.extra_addon": "Extra added on the day",
    "extraType.toll": "Tolls (actual, with receipt)",
    "extraType.parking": "Parking (actual, with receipt)",
    orderItinerary: "About {km} in total, about {duration} (including stops)",
  },
};

export function orderDisplayCopy(key: OrderDisplayTextKey, lang: GuestLang = "zh", params: Readonly<Record<string, string | number>> = {}): string {
  return langText(ORDER_DISPLAY_TEXTS, key, lang, params);
}
