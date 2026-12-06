/**
 * 包车行程在预订页上的说法（M11-04，ADR 0113）：`charter-itinerary.ts`（时长、按行程计价的说明、价格明细的各项、报不出价、最短套餐）、
 * `order-suggestion.ts`（建议顺序省了多少）、`itinerary-warnings.ts`（超限提醒、经停点上限）。
 * 写法同 `checkout-texts.ts`：`{ zh, ja, en }`，`{名字}` 占位，由 `itineraryDisplayCopy` 替换；只从 `lang-text.ts` 取类型和取值（不引 `guest-texts.ts`，那里反过来登记各表）。
 * 中文逐字同原来写在各文件里的；订单页、后台、司机页调用这些函数时不传语言，照旧中文。
 */
import type { GuestLang } from "./guest-lang.ts";
import { type LangTexts, langText } from "./lang-text.ts";

export type ItineraryDisplayTextKey =
  | "note"
  | "minutes"
  | "hours"
  | "hoursMinutes"
  | "hoursMinutesLong"
  | "estimate"
  | "estimateBuffer"
  | "estimateOver"
  | "pointRequired"
  | "stayRequired"
  | "autoHours"
  | "autoRange"
  | "km"
  | "itinerary"
  | "itineraryParts"
  | "itineraryPackage"
  | "routeFailure"
  | "routeFailureUnknown"
  | "kind.pickup"
  | "kind.dropoff"
  | "kind.waypoint"
  | "kind.over_km"
  | "kind.overtime"
  | "kind.adjust"
  | "kind.other"
  | "kindFallback"
  | "basePrice"
  | "basePackage"
  | "whereDropoff"
  | "labelDetail"
  | "detailSeparator"
  | "listSeparator"
  | "waypointUnpriced"
  | "waypointUnpricedAny"
  | "minOne"
  | "minMany"
  | "minOneChosen"
  | "minManyChosen"
  | "longDuration"
  | "longDistance"
  | "longestByTime"
  | "longestByDistance"
  | "waypointLimit";

export const ITINERARY_DISPLAY_TEXTS: LangTexts<ItineraryDisplayTextKey> = {
  zh: {
    note: "价格按您填的经停点计算；当天临时去其他区域或超出预计可能会加收。",
    minutes: "{minutes} 分钟",
    hours: "{hours} 小时",
    hoursMinutes: "{hours} 小时 {minutes} 分",
    hoursMinutesLong: "{hours} 小时 {minutes} 分钟",
    estimate: "预计用时 {duration}",
    estimateBuffer: "预计用时 {duration}（含缓冲）",
    estimateOver: "{estimate}，超过套餐时长，超出部分服务后按实际收取",
    pointRequired: "请选择第 {n} 个经停点，或删除这一行",
    stayRequired: "请选择停留时长",
    autoHours: "自动（{hours} 小时）",
    autoRange: "自动（按车型 {low}–{high} 小时）",
    km: "{km} 公里",
    itinerary: "按行程预计 {total}，全程约 {km}",
    itineraryParts: "按行程预计 {total}（行驶 {drive} + 停留 {stay}），全程约 {km}",
    itineraryPackage: "{text}，套餐 {hours} 小时",
    routeFailure: "{where}路线暂时算不出来，没有在线报价。请联系客服人工报价，或调整经停点再试。",
    routeFailureUnknown: "有一段路线暂时算不出来，没有在线报价。请联系客服人工报价，或调整经停点再试。",
    "kind.pickup": "上车加价",
    "kind.dropoff": "下车加价",
    "kind.waypoint": "行程加价",
    "kind.over_km": "超公里费",
    "kind.overtime": "超时费",
    "kind.adjust": "调价",
    "kind.other": "其他费用（加急、夜间、附加服务等）",
    kindFallback: "其他费用",
    basePrice: "基础价",
    basePackage: "包车套餐 {hours} 小时",
    whereDropoff: "下车点",
    labelDetail: "{label}（{detail}）",
    detailSeparator: "，",
    listSeparator: "、",
    waypointUnpriced: "{stops}暂时没有在线报价，请联系客服人工报价，或去掉这个经停点再试。",
    waypointUnpricedAny: "有经停点暂时没有在线报价，请联系客服人工报价，或去掉这个经停点再试。",
    minOne: "有一个车型最短 {hours} 小时。",
    minMany: "有 {count} 个车型最短 {hours} 小时。",
    minOneChosen: "有一个车型最短 {hours} 小时，选 {chosen} 小时订不了。",
    minManyChosen: "有 {count} 个车型最短 {hours} 小时，选 {chosen} 小时订不了。",
    longDuration: "您的行程预计用时 {duration}，已超出司机单日法定工作时长的建议范围。建议适当缩减行程或减少经停点，让旅途更轻松舒适。",
    longDistance: "您的行程全程约 {km} 公里，超出单日包车的建议距离，将产生较多超公里费。建议适当缩减行程或减少经停点，让旅途更轻松舒适。",
    longestByTime: "耗时最长的一段：{from} → {to}，行驶约 {duration}。",
    longestByDistance: "距离最长的一段：{from} → {to}，约 {km} 公里。",
    waypointLimit: "最多 {max} 个经停点，更多请联系客服定制。",
  },
  ja: {
    note: "料金は入力された経由地で計算しています。当日に別のエリアへ行く場合や予定を超えた場合は、追加料金がかかることがあります。",
    minutes: "{minutes} 分",
    hours: "{hours} 時間",
    hoursMinutes: "{hours} 時間 {minutes} 分",
    hoursMinutesLong: "{hours} 時間 {minutes} 分",
    estimate: "予定所要時間 {duration}",
    estimateBuffer: "予定所要時間 {duration}（余裕時間込み）",
    estimateOver: "{estimate}。パッケージ時間を超えるため、超過分はサービス後に実費でご請求します",
    pointRequired: "{n} 番目の経由地を選ぶか、この行を削除してください",
    stayRequired: "滞在時間を選んでください",
    autoHours: "自動（{hours} 時間）",
    autoRange: "自動（車種により {low}–{high} 時間）",
    km: "{km} km",
    itinerary: "行程から予定 {total}、全行程 約 {km}",
    itineraryParts: "行程から予定 {total}（走行 {drive} + 滞在 {stay}）、全行程 約 {km}",
    itineraryPackage: "{text}、パッケージ {hours} 時間",
    routeFailure: "{where}のルートを現在計算できないため、オンラインで料金を出せません。カスタマーサポートに見積もりをご依頼いただくか、経由地を変えてもう一度お試しください。",
    routeFailureUnknown: "一部の区間のルートを現在計算できないため、オンラインで料金を出せません。カスタマーサポートに見積もりをご依頼いただくか、経由地を変えてもう一度お試しください。",
    "kind.pickup": "乗車場所の加算料金",
    "kind.dropoff": "降車場所の加算料金",
    "kind.waypoint": "行程の加算料金",
    "kind.over_km": "距離超過料金",
    "kind.overtime": "時間超過料金",
    "kind.adjust": "料金調整",
    "kind.other": "その他の料金（お急ぎ・深夜・オプションなど）",
    kindFallback: "その他の料金",
    basePrice: "基本料金",
    basePackage: "貸切パッケージ {hours} 時間",
    whereDropoff: "降車場所",
    labelDetail: "{label}（{detail}）",
    detailSeparator: "、",
    listSeparator: "、",
    waypointUnpriced: "{stops}は現在オンラインで料金を出せません。カスタマーサポートに見積もりをご依頼いただくか、その経由地を外してもう一度お試しください。",
    waypointUnpricedAny: "経由地の中に現在オンラインで料金を出せない場所があります。カスタマーサポートに見積もりをご依頼いただくか、その経由地を外してもう一度お試しください。",
    minOne: "最短 {hours} 時間の車種が 1 つあります。",
    minMany: "最短 {hours} 時間の車種が {count} つあります。",
    minOneChosen: "最短 {hours} 時間の車種が 1 つあり、{chosen} 時間では予約できません。",
    minManyChosen: "最短 {hours} 時間の車種が {count} つあり、{chosen} 時間では予約できません。",
    longDuration: "この行程の予定所要時間は {duration} で、ドライバーの 1 日の法定労働時間の目安を超えています。行程を短くするか経由地を減らすと、よりゆったりお過ごしいただけます。",
    longDistance: "この行程は全行程 約 {km} km で、1 日の貸切の目安距離を超えており、距離超過料金が多くかかります。行程を短くするか経由地を減らすと、よりゆったりお過ごしいただけます。",
    longestByTime: "最も時間がかかる区間：{from} → {to}、走行 約 {duration}。",
    longestByDistance: "最も距離が長い区間：{from} → {to}、約 {km} km。",
    waypointLimit: "経由地は最大 {max} か所です。それ以上はカスタマーサポートにご相談ください。",
  },
  en: {
    note: "The price is based on the stops you entered; going to other areas or running over the plan on the day may cost extra.",
    minutes: "{minutes} min",
    hours: "{hours} h",
    hoursMinutes: "{hours} h {minutes} min",
    hoursMinutesLong: "{hours} h {minutes} min",
    estimate: "Estimated time {duration}",
    estimateBuffer: "Estimated time {duration} (incl. buffer)",
    estimateOver: "{estimate}, longer than the package; the extra time is charged after the service at actual usage",
    pointRequired: "Choose stop {n}, or delete this row",
    stayRequired: "Choose how long to stay",
    autoHours: "Auto ({hours} h)",
    autoRange: "Auto ({low}–{high} h by vehicle)",
    km: "{km} km",
    itinerary: "Estimated {total} for this itinerary, about {km} in total",
    itineraryParts: "Estimated {total} for this itinerary (driving {drive} + stops {stay}), about {km} in total",
    itineraryPackage: "{text}; package {hours} h",
    routeFailure: "We can't calculate the route for {where} right now, so there's no online price. Please ask customer support for a quote, or adjust the stops and try again.",
    routeFailureUnknown: "We can't calculate the route for one leg right now, so there's no online price. Please ask customer support for a quote, or adjust the stops and try again.",
    "kind.pickup": "Pickup surcharge",
    "kind.dropoff": "Drop-off surcharge",
    "kind.waypoint": "Itinerary surcharge",
    "kind.over_km": "Extra distance",
    "kind.overtime": "Extra time",
    "kind.adjust": "Price adjustment",
    "kind.other": "Other charges (urgent, night, extras, etc.)",
    kindFallback: "Other charges",
    basePrice: "Base fare",
    basePackage: "Charter package {hours} h",
    whereDropoff: "drop-off",
    labelDetail: "{label} ({detail})",
    detailSeparator: ", ",
    listSeparator: ", ",
    waypointUnpriced: "{stops} can't be priced online right now. Please ask customer support for a quote, or remove that stop and try again.",
    waypointUnpricedAny: "One of the stops can't be priced online right now. Please ask customer support for a quote, or remove that stop and try again.",
    minOne: "One vehicle needs at least {hours} h.",
    minMany: "{count} vehicles need at least {hours} h.",
    minOneChosen: "One vehicle needs at least {hours} h and can't be booked for {chosen} h.",
    minManyChosen: "{count} vehicles need at least {hours} h and can't be booked for {chosen} h.",
    longDuration: "Your itinerary is estimated to take {duration}, beyond the recommended range of a driver's legal working hours for one day. Consider shortening it or removing some stops for a more relaxed trip.",
    longDistance: "Your itinerary is about {km} km in total, beyond the recommended distance for a one-day charter, and will incur significant extra-distance charges. Consider shortening it or removing some stops for a more relaxed trip.",
    longestByTime: "Longest leg by time: {from} → {to}, about {duration} of driving.",
    longestByDistance: "Longest leg by distance: {from} → {to}, about {km} km.",
    waypointLimit: "Up to {max} stops. For more, contact customer support for a custom trip.",
  },
};

export function itineraryDisplayCopy(key: ItineraryDisplayTextKey, lang: GuestLang = "zh", params: Readonly<Record<string, string | number>> = {}): string {
  return langText(ITINERARY_DISPLAY_TEXTS, key, lang, params);
}
