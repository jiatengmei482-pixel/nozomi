/**
 * 预订页（`/book`）的小规则里客人看到的固定文案（M11-04，ADR 0113）：`book-new.ts`（标签、步骤、接机提示、报不出价、路线摘要、参考价）、
 * `site-display.ts` 里预订页用到的（地址栏、用车时间栏、免费等待、包车套餐、报不出价的原因、包车超出部分）、
 * `free-wait-display.ts` 里航班类型那一栏、`site-display.ts` 的取消政策（`guestCancelPolicyText`）。
 * 写法同 `checkout-texts.ts`（类型从 `lang-text.ts` 取，不引 `guest-texts.ts`：那里登记各表，互相引用会循环）：`{ zh, ja, en }`，`{名字}` 占位，由 `bookDisplayCopy` 替换。
 * 中文逐字同原来写在各文件里的。
 */
import type { SiteUnavailableReason } from "../api/site.ts";
import type { GuestLang } from "./guest-lang.ts";
import type { LangTexts } from "./lang-text.ts";

export type BookDisplayTextKey =
  | "travellers"
  | "tabTransfer"
  | "tabCharter"
  | "step1"
  | "step2"
  | "step3"
  | "step4"
  | "arrivalMinutes"
  | "arrivalRange"
  | "arrivalUnlimited"
  | "flightInternational"
  | "flightDomestic"
  | "pointName"
  | "newLeadTime"
  | "newCapacity"
  | "newNoOnline"
  | "routeSummary"
  | "fxNote"
  | "addressPickup"
  | "addressDropoff"
  | "timeArrivalDate"
  | "timeArrivalTime"
  | "timeArrivalFact"
  | "timeDate"
  | "timeTime"
  | "timeFact"
  | "freeWaitUnlimited"
  | "freeWaitCharter"
  | "freeWaitFromLanding"
  | "freeWaitFromPickup"
  | "packageHours"
  | "packageHoursKm"
  | "overageNote"
  | "flightKindLegend"
  | "flightKindHint"
  | "flightKindOption"
  | "cancelAnyTime"
  | "cancelBefore"
  | "cancelWithin"
  | "cancelBetween"
  | "cancelFree"
  | "cancelFull"
  | "cancelPercent"
  | "cancelTier"
  | "cancelSeparator"
  | `reason.${SiteUnavailableReason}`;

export const BOOK_DISPLAY_TEXTS: LangTexts<BookDisplayTextKey> = {
  zh: {
    travellers: "{passengers} 人 · {luggage} 件",
    tabTransfer: "区间",
    tabCharter: "包车",
    step1: "行程",
    step2: "车型和价格",
    step3: "乘客信息",
    step4: "核对并付款",
    arrivalMinutes: "已识别为接机：司机按航班落地时间等候，落地后免费等待 {minutes} 分钟",
    arrivalRange: "已识别为接机：司机按航班落地时间等候，落地后免费等待：国际线最长 {international} 分钟、国内线最长 {domestic} 分钟",
    arrivalUnlimited: "已识别为接机：司机按航班落地时间等候，不限时免费等待",
    flightInternational: "国际航班",
    flightDomestic: "国内航班",
    pointName: "地图上选的位置（{lat}, {lng}）",
    newLeadTime: "时间太近，请选更晚的时间或联系客服",
    newCapacity: "人数或行李超过所有车型，可以分两辆车预订或联系客服",
    newNoOnline: "这个地址暂时没有在线报价，请联系客服",
    routeSummary: "约 {minutes} 分钟 · {km} 公里",
    fxNote: "按当前汇率换算，仅供参考，实际以支付金额为准",
    addressPickup: "上车地址或酒店名",
    addressDropoff: "下车地址或酒店名",
    timeArrivalDate: "航班到达日期（当地）",
    timeArrivalTime: "航班计划到达时间（当地）",
    timeArrivalFact: "航班计划到达",
    timeDate: "用车日期（当地）",
    timeTime: "上车时间（当地）",
    timeFact: "上车时间",
    freeWaitUnlimited: "不限时",
    freeWaitCharter: "不另计免费等待（从约定的开始时间起计入包车时长）",
    freeWaitFromLanding: "{minutes} 分钟（从航班落地起算）",
    freeWaitFromPickup: "{minutes} 分钟（从约定的上车时间起算）",
    packageHours: "{hours} 小时",
    packageHoursKm: "{hours} 小时，含 {km} 公里",
    overageNote: "{overage}：先通知您，48 小时内可以在订单页提异议。",
    flightKindLegend: "航班类型",
    flightKindHint: "按航班定免费等待：国际航班等得更久",
    flightKindOption: "落地后免费等待 {minutes} 分钟",
    cancelAnyTime: "任何时候取消",
    cancelBefore: "用车前 {hours} 小时以上取消",
    cancelWithin: "{hours} 小时内取消",
    cancelBetween: "{from}–{to} 小时内取消",
    cancelFree: "免费",
    cancelFull: "收全额",
    cancelPercent: "收 {percent}",
    cancelTier: "{when}{fee}",
    cancelSeparator: "；",
    "reason.NO_PRODUCT": "这里暂时没有这种服务可预订，请换一种服务或换一个城市。",
    "reason.OUT_OF_SERVICE_AREA": "这个地址不在服务范围内，请换一个更靠近市区的地址。",
    "reason.DROPOFF_REQUIRED": "包车请填写下车地点。",
    "reason.WAYPOINT_NOT_PRICED": "有途经景点暂时没有在线报价，请联系客服人工报价，或去掉这个景点再试。",
    "reason.PACKAGE_TOO_SHORT": "所选的套餐时长太短，请选更长的套餐。",
    "reason.ITINERARY_TOO_LONG": "该行程超出司机单日法定工作时长，无法在线预订。请缩减行程，或联系客服安排分两天用车。",
    "reason.LEAD_TIME_TOO_SHORT": "离用车时间太近了，请选晚一些的时间。",
    "reason.SOLD_OUT": "这一天已经订满了，请换一天。",
    "reason.OUTSIDE_SERVICE_TIME": "这个时间不在服务时间内，请换一个时间。",
    "reason.SERVICE_TIME_PASSED": "用车时间已经过了，请选一个以后的时间。",
    "reason.CAPACITY_EXCEEDED": "人数或行李超出了车辆能坐下的数量，请减少人数或行李。",
    "reason.ADDON_NOT_OFFERED": "所选的附加服务暂不提供。",
    "reason.DRIVER_LANGUAGE_NOT_OFFERED": "所选的司机语言暂不提供。",
    "reason.NO_ROUTE": "这两个地点之间没有可行驶的路线，请换一个地址。",
    "reason.TEMPORARILY_UNAVAILABLE": "暂时算不出这段路程的价格，请稍后再试，或改订包车。",
    "reason.NOT_AVAILABLE": "这个行程暂时无法在线报价，请联系客服人工报价，或调整行程后再试。",
  },
  ja: {
    travellers: "{passengers} 名 · 荷物 {luggage} 個",
    tabTransfer: "地点間送迎",
    tabCharter: "貸切",
    step1: "行程",
    step2: "車種と料金",
    step3: "乗客情報",
    step4: "確認とお支払い",
    arrivalMinutes: "空港お迎えとして承ります。ドライバーは便の到着時刻に合わせてお待ちし、着陸後 {minutes} 分間は無料で待機します",
    arrivalRange: "空港お迎えとして承ります。ドライバーは便の到着時刻に合わせてお待ちします。着陸後の無料待機：国際線は最大 {international} 分、国内線は最大 {domestic} 分",
    arrivalUnlimited: "空港お迎えとして承ります。ドライバーは便の到着時刻に合わせてお待ちし、無料待機に時間制限はありません",
    flightInternational: "国際線",
    flightDomestic: "国内線",
    pointName: "地図で選んだ場所（{lat}, {lng}）",
    newLeadTime: "時刻が近すぎます。もっと遅い時刻を選ぶか、カスタマーサポートにご連絡ください",
    newCapacity: "人数または荷物がどの車種にも収まりません。2 台に分けて予約するか、カスタマーサポートにご連絡ください",
    newNoOnline: "この住所は現在オンラインで料金を出せません。カスタマーサポートにご連絡ください",
    routeSummary: "約 {minutes} 分 · {km} km",
    fxNote: "現在の為替レートで換算した参考額です。実際のお支払い額が優先されます",
    addressPickup: "乗車場所の住所またはホテル名",
    addressDropoff: "降車場所の住所またはホテル名",
    timeArrivalDate: "便の到着日（現地）",
    timeArrivalTime: "便の到着予定時刻（現地）",
    timeArrivalFact: "便の到着予定",
    timeDate: "ご利用日（現地）",
    timeTime: "乗車時刻（現地）",
    timeFact: "乗車時刻",
    freeWaitUnlimited: "時間制限なし",
    freeWaitCharter: "無料待機はありません（約束の開始時刻から貸切時間に含まれます）",
    freeWaitFromLanding: "{minutes} 分（便の着陸から）",
    freeWaitFromPickup: "{minutes} 分（約束の乗車時刻から）",
    packageHours: "{hours} 時間",
    packageHoursKm: "{hours} 時間・{km} km 込み",
    overageNote: "{overage}。事前にお知らせし、48 時間以内であれば予約ページで異議を申し立てられます。",
    flightKindLegend: "便の種類",
    flightKindHint: "無料待機は便によって決まります。国際線のほうが長くお待ちします",
    flightKindOption: "着陸後 {minutes} 分間の無料待機",
    cancelAnyTime: "いつキャンセルしても",
    cancelBefore: "ご利用の {hours} 時間以上前のキャンセル",
    cancelWithin: "ご利用前 {hours} 時間以内のキャンセル",
    cancelBetween: "ご利用の {from}–{to} 時間前のキャンセル",
    cancelFree: "無料",
    cancelFull: "全額",
    cancelPercent: "料金の {percent}",
    cancelTier: "{when}：{fee}",
    cancelSeparator: " / ",
    "reason.NO_PRODUCT": "このエリアでは現在このサービスを予約できません。別のサービスか別の都市をお選びください。",
    "reason.OUT_OF_SERVICE_AREA": "この住所はサービスエリア外です。市街地に近い住所をお選びください。",
    "reason.DROPOFF_REQUIRED": "貸切の場合は降車場所を入力してください。",
    "reason.WAYPOINT_NOT_PRICED": "経由地の中にオンラインで料金を出せない場所があります。カスタマーサポートに見積もりをご依頼いただくか、その経由地を外してもう一度お試しください。",
    "reason.PACKAGE_TOO_SHORT": "選んだ貸切時間が短すぎます。もっと長いプランをお選びください。",
    "reason.ITINERARY_TOO_LONG": "この行程はドライバーの 1 日の法定労働時間を超えるため、オンラインで予約できません。行程を短くするか、カスタマーサポートに 2 日に分けた手配をご相談ください。",
    "reason.LEAD_TIME_TOO_SHORT": "ご利用時刻が近すぎます。もう少し遅い時刻をお選びください。",
    "reason.SOLD_OUT": "この日は予約がいっぱいです。別の日をお選びください。",
    "reason.OUTSIDE_SERVICE_TIME": "この時刻はサービス時間外です。別の時刻をお選びください。",
    "reason.SERVICE_TIME_PASSED": "ご利用時刻を過ぎています。これから先の時刻をお選びください。",
    "reason.CAPACITY_EXCEEDED": "人数または荷物が車両に乗せられる数を超えています。人数か荷物を減らしてください。",
    "reason.ADDON_NOT_OFFERED": "選んだオプションは現在提供していません。",
    "reason.DRIVER_LANGUAGE_NOT_OFFERED": "選んだドライバーの言語には現在対応していません。",
    "reason.NO_ROUTE": "この 2 地点の間に走行できるルートがありません。別の住所をお選びください。",
    "reason.TEMPORARILY_UNAVAILABLE": "現在この区間の料金を計算できません。しばらくしてからもう一度お試しいただくか、貸切をご利用ください。",
    "reason.NOT_AVAILABLE": "この行程は現在オンラインで料金を出せません。カスタマーサポートに見積もりをご依頼いただくか、行程を変えてもう一度お試しください。",
  },
  en: {
    travellers: "Passengers {passengers} · Bags {luggage}",
    tabTransfer: "Point-to-point",
    tabCharter: "Charter",
    step1: "Trip",
    step2: "Vehicle & price",
    step3: "Passenger details",
    step4: "Review & pay",
    arrivalMinutes: "Recognized as an airport pickup: the driver waits based on your landing time, with {minutes} minutes of free waiting after landing",
    arrivalRange: "Recognized as an airport pickup: the driver waits based on your landing time. Free waiting after landing: up to {international} minutes for international flights, up to {domestic} minutes for domestic flights",
    arrivalUnlimited: "Recognized as an airport pickup: the driver waits based on your landing time, with unlimited free waiting",
    flightInternational: "International flight",
    flightDomestic: "Domestic flight",
    pointName: "Location picked on the map ({lat}, {lng})",
    newLeadTime: "Too soon. Please choose a later time or contact customer support",
    newCapacity: "Too many passengers or bags for any vehicle. Book two cars or contact customer support",
    newNoOnline: "No online price for this address yet. Please contact customer support",
    routeSummary: "About {minutes} min · {km} km",
    fxNote: "Converted at the current exchange rate for reference only; the amount actually charged applies",
    addressPickup: "Pickup address or hotel name",
    addressDropoff: "Drop-off address or hotel name",
    timeArrivalDate: "Flight arrival date (local time)",
    timeArrivalTime: "Scheduled arrival time (local time)",
    timeArrivalFact: "Scheduled arrival",
    timeDate: "Pickup date (local time)",
    timeTime: "Pickup time (local time)",
    timeFact: "Pickup time",
    freeWaitUnlimited: "Unlimited",
    freeWaitCharter: "No separate free waiting time (charter time starts at the agreed start time)",
    freeWaitFromLanding: "{minutes} min (from landing)",
    freeWaitFromPickup: "{minutes} min (from the agreed pickup time)",
    packageHours: "{hours} h",
    packageHoursKm: "{hours} h, {km} km included",
    overageNote: "{overage}. We'll notify you first; you can dispute it on the order page within 48 hours.",
    flightKindLegend: "Flight type",
    flightKindHint: "Free waiting time depends on the flight: longer for international flights",
    flightKindOption: "{minutes} minutes of free waiting after landing",
    cancelAnyTime: "Cancel at any time",
    cancelBefore: "Cancel {hours}+ hours before pickup",
    cancelWithin: "Cancel within {hours} hours of pickup",
    cancelBetween: "Cancel {from}–{to} hours before pickup",
    cancelFree: "free",
    cancelFull: "full fare charged",
    cancelPercent: "{percent} charged",
    cancelTier: "{when}: {fee}",
    cancelSeparator: "; ",
    "reason.NO_PRODUCT": "This service can't be booked here right now. Please choose another service or city.",
    "reason.OUT_OF_SERVICE_AREA": "This address is outside our service area. Please choose an address closer to the city.",
    "reason.DROPOFF_REQUIRED": "Please enter a drop-off location for a charter.",
    "reason.WAYPOINT_NOT_PRICED": "One of the stops can't be priced online. Please ask customer support for a quote, or remove that stop and try again.",
    "reason.PACKAGE_TOO_SHORT": "The selected package is too short. Please choose a longer one.",
    "reason.ITINERARY_TOO_LONG": "This itinerary exceeds the driver's legal working hours for one day and can't be booked online. Please shorten it, or contact customer support to split it over two days.",
    "reason.LEAD_TIME_TOO_SHORT": "The pickup time is too soon. Please choose a later time.",
    "reason.SOLD_OUT": "This day is fully booked. Please choose another day.",
    "reason.OUTSIDE_SERVICE_TIME": "This time is outside service hours. Please choose another time.",
    "reason.SERVICE_TIME_PASSED": "This time has already passed. Please choose a future time.",
    "reason.CAPACITY_EXCEEDED": "There are more passengers or bags than the car can take. Please reduce them.",
    "reason.ADDON_NOT_OFFERED": "The selected extra is not available.",
    "reason.DRIVER_LANGUAGE_NOT_OFFERED": "The selected driver language is not available.",
    "reason.NO_ROUTE": "There's no drivable route between these two places. Please choose another address.",
    "reason.TEMPORARILY_UNAVAILABLE": "We can't price this route right now. Please try again later, or book a charter instead.",
    "reason.NOT_AVAILABLE": "This trip can't be priced online right now. Please ask customer support for a quote, or adjust the trip and try again.",
  },
};

export function bookDisplayCopy(key: BookDisplayTextKey, lang: GuestLang, params: Readonly<Record<string, string | number>> = {}): string {
  const template = BOOK_DISPLAY_TEXTS[lang][key] || BOOK_DISPLAY_TEXTS.zh[key];
  return template.replace(/\{(\w+)\}/g, (whole, name: string) => (name in params ? String(params[name]) : whole));
}
