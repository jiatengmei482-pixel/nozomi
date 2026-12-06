/**
 * 包车行程地图和编号（M9P-20，ADR 0096）新增的固定文案，按键取（负责人 2026-11-15 定：文案一律走键，不写死在组件里，M11-01）。
 * 写法同嵌入页的 `EMBED_TEXTS`（按语言一张表）：中文必填，日文、英文已补齐（M11-04）；取不到时退回中文。
 * `{名字}` 是占位，由 `itineraryCopy` 按参数替换。
 */
import type { GuestLang } from "./guest-lang.ts";
import type { LangTexts } from "./guest-texts.ts";

export type ItineraryLang = GuestLang;

export type ItineraryTextKey =
  | "pickup"
  | "stop"
  | "dropoff"
  | "routeTitle"
  | "listOnly"
  | "updating"
  | "mapAlt"
  | "mapAltTotal"
  | "drive"
  | "driveKm"
  | "breakdownStops"
  | "unavailableStop"
  | "legFailure"
  | "areaStops"
  | "navigateTo"
  | "suggestTitle"
  | "suggestTitleSame"
  | "suggestTooLong"
  | "suggestPending"
  | "suggestCurrent"
  | "suggestSuggested"
  | "suggestAdopt"
  | "suggestKeep"
  | "suggestRecomputing"
  | "suggestRestore"
  | "suggestAdopted"
  | "suggestRestored"
  | "suggestPriceUpdated"
  | "suggestPrice"
  | "suggestRegion"
  | "optimizeTitle"
  | "optimizeIntro"
  | "optimizeCalls"
  | "optimizeLimit"
  | "optimizeRefused"
  | "rulesSuggestLegend"
  | "rulesSuggestLabel"
  | "rulesSuggestHint"
  | "arriveByLabel"
  | "arriveByNextDay"
  | "arriveByLaterDay"
  | "arriveByFormat"
  | "arriveByDeadline"
  | "arriveByLocked"
  | "arriveByLockedIcon"
  | "arriveByLate"
  | "arriveByLateStop"
  | "arriveByLateAdjust"
  | "timeDepart"
  | "timeArrive"
  | "timeArriveDepart"
  | "arriveByFieldHint"
  | "overKmLine"
  | "overKmByMeter";

const ZH: Readonly<Record<ItineraryTextKey, string>> = {
  pickup: "上车",
  stop: "经停",
  dropoff: "下车",
  routeTitle: "行程路线",
  listOnly: "经停较多，仅显示列表",
  updating: "路线更新中",
  mapAlt: "路线图：{chain}",
  mapAltTotal: "路线图：{chain}，约 {duration} · {km}",
  drive: "行驶约 {duration}",
  driveKm: "行驶约 {duration} · {km}",
  breakdownStops: "{numbers} · 经停",
  unavailableStop: "{number} 号点「{name}」",
  legFailure: "第 {leg} 段（{from}「{fromName}」→ {to}「{toName}」）",
  areaStops: "经停（{numbers} 号点）",
  navigateTo: "导航到 {number} 号点",
  suggestTitle: "建议顺序，可省 {saved}",
  suggestTitleSame: "建议顺序，可省 {saved}，价格不变",
  suggestTooLong: "当前顺序超过在线下单时长，按建议顺序约 {duration}，可以在线下单",
  suggestPending: "建议顺序：计算中…",
  suggestCurrent: "当前顺序",
  suggestSuggested: "建议顺序",
  suggestAdopt: "采用建议顺序",
  suggestKeep: "保持我的顺序",
  suggestRecomputing: "正在按最新行程重算建议…",
  suggestRestore: "恢复原来的顺序",
  suggestAdopted: "已按建议顺序排列：{chain}",
  suggestRestored: "已恢复原来的顺序",
  suggestPriceUpdated: "价格已更新：{vehicle} {price}",
  suggestPrice: "{vehicle} {price}",
  suggestRegion: "经停顺序建议",
  optimizeTitle: "经停顺序建议（谷歌地图）",
  optimizeIntro: "包车客人填 2 个以上经停时，用谷歌地图算更省路程的顺序（按调用次数计费，比路线预估贵一倍）。同一组经停 24 小时内不再调用；次数按东京时间每天 0 点重新计。",
  optimizeCalls: "今天的调用（{day}）",
  optimizeLimit: "{calls} / {limit} 次（含重试）",
  optimizeRefused: "今天被上限挡下",
  rulesSuggestLegend: "经停顺序建议",
  rulesSuggestLabel: "提示更省路程的经停顺序",
  rulesSuggestHint: "客人填 2 个以上经停时，提示更省路程的顺序，并给出按建议顺序的价格。关了只是这个商品不显示建议价，客人自己排的任何顺序照常报价。默认开。",
  arriveByLabel: "经停点 {number} 指定到达时间（选填）",
  arriveByNextDay: "次日 {time}",
  arriveByLaterDay: "第 {day} 天 {time}",
  arriveByFormat: "请按 HH:MM 填写到达时间，或清空",
  arriveByDeadline: "须在 {time} 前到达",
  arriveByLocked: "{name}，须在 {time} 前到达，已锁定，不参与建议顺序，只能用上移 / 下移调整",
  arriveByLockedIcon: "已锁定",
  arriveByLate: "预计 {eta} 到，晚于指定的 {time}",
  arriveByLateStop: "{name}：预计 {eta} 到，晚于指定的 {time}",
  arriveByLateAdjust: "预计 {eta} 到，晚于指定的 {time}，来不及。请把上车时间提前到 {start} 或更早，或减少前面的经停、缩短停留",
  timeDepart: "{time} 出发",
  timeArrive: "预计 {time} 到",
  timeArriveDepart: "预计 {arrive} 到 · {depart} 出发",
  arriveByFieldHint: "填了指定到达时间的经停会锁定位置，不参与建议顺序。",
  overKmLine: "超公里：全程 {route} 公里，套餐含 {packageKm} 公里，超出 {over} 公里 × 每公里 {perKm} = {fee}{note}",
  overKmByMeter: "（按米计，四舍五入）",
};

export const ITINERARY_TEXTS: LangTexts<ItineraryTextKey> = {
  zh: ZH,
  ja: {
    pickup: "乗車",
    stop: "経由",
    dropoff: "降車",
    routeTitle: "行程ルート",
    listOnly: "経由地が多いため、リストのみ表示しています",
    updating: "ルートを更新中",
    mapAlt: "ルート図：{chain}",
    mapAltTotal: "ルート図：{chain}、約 {duration}・{km}",
    drive: "走行 約 {duration}",
    driveKm: "走行 約 {duration}・{km}",
    breakdownStops: "{numbers}・経由地",
    unavailableStop: "{number} 番の地点「{name}」",
    legFailure: "第 {leg} 区間（{from}「{fromName}」→ {to}「{toName}」）",
    areaStops: "経由地（{numbers} 番の地点）",
    navigateTo: "{number} 番の地点へナビ",
    suggestTitle: "おすすめの順番で {saved} 短縮できます",
    suggestTitleSame: "おすすめの順番で {saved} 短縮できます（料金は変わりません）",
    suggestTooLong: "現在の順番ではオンライン予約できる時間を超えています。おすすめの順番なら約 {duration} で、オンラインで予約できます",
    suggestPending: "おすすめの順番：計算中…",
    suggestCurrent: "現在の順番",
    suggestSuggested: "おすすめの順番",
    suggestAdopt: "おすすめの順番にする",
    suggestKeep: "自分の順番のままにする",
    suggestRecomputing: "最新の行程でおすすめを再計算しています…",
    suggestRestore: "元の順番に戻す",
    suggestAdopted: "おすすめの順番に並べ替えました：{chain}",
    suggestRestored: "元の順番に戻しました",
    suggestPriceUpdated: "料金を更新しました：{vehicle} {price}",
    suggestPrice: "{vehicle} {price}",
    suggestRegion: "経由地の順番のおすすめ",
    optimizeTitle: "経由地の順番のおすすめ（Google マップ）",
    optimizeIntro: "貸切のお客様が経由地を 2 か所以上入力したとき、Google マップで移動距離の短い順番を計算します（呼び出し回数で課金され、ルート概算の 2 倍の料金です）。同じ経由地の組み合わせは 24 時間以内に再び呼び出しません。回数は東京時間の毎日 0 時にリセットされます。",
    optimizeCalls: "本日の呼び出し（{day}）",
    optimizeLimit: "{calls} / {limit} 回（再試行を含む）",
    optimizeRefused: "本日、上限で拒否された回数",
    rulesSuggestLegend: "経由地の順番のおすすめ",
    rulesSuggestLabel: "移動距離の短い経由地の順番を表示する",
    rulesSuggestHint: "お客様が経由地を 2 か所以上入力したとき、移動距離の短い順番と、その順番での料金を表示します。オフにしても、この商品でおすすめの料金を表示しないだけで、お客様が並べたどの順番でも通常どおり見積もります。初期値はオンです。",
    arriveByLabel: "経由地 {number} の到着指定時刻（任意）",
    arriveByNextDay: "翌日 {time}",
    arriveByLaterDay: "{day} 日目 {time}",
    arriveByFormat: "到着時刻は HH:MM で入力するか、空欄にしてください",
    arriveByDeadline: "{time} までに到着",
    arriveByLocked: "{name}、{time} までに到着。固定済みのため、おすすめの順番には含めません。「上へ」「下へ」でのみ移動できます",
    arriveByLockedIcon: "固定済み",
    arriveByLate: "到着予定 {eta}、指定の {time} より遅れます",
    arriveByLateStop: "{name}：到着予定 {eta}、指定の {time} より遅れます",
    arriveByLateAdjust: "到着予定 {eta}、指定の {time} に間に合いません。乗車時刻を {start} 以前に早めるか、手前の経由地を減らすか、滞在時間を短くしてください",
    timeDepart: "{time} 出発",
    timeArrive: "{time} 到着予定",
    timeArriveDepart: "{arrive} 到着予定・{depart} 出発",
    arriveByFieldHint: "到着指定時刻を入力した経由地は位置が固定され、おすすめの順番には含めません。",
    overKmLine: "距離超過：全行程 {route} km、プラン込み {packageKm} km、超過 {over} km × 1 km あたり {perKm} = {fee}{note}",
    overKmByMeter: "（メートル単位で計算、四捨五入）",
  },
  en: {
    pickup: "Pickup",
    stop: "Stop",
    dropoff: "Drop-off",
    routeTitle: "Route",
    listOnly: "Many stops: showing the list only",
    updating: "Updating route",
    mapAlt: "Route map: {chain}",
    mapAltTotal: "Route map: {chain}, about {duration} · {km}",
    drive: "About {duration} drive",
    driveKm: "About {duration} drive · {km}",
    breakdownStops: "{numbers} · stops",
    unavailableStop: "Point {number} “{name}”",
    legFailure: "Leg {leg} ({from} “{fromName}” → {to} “{toName}”)",
    areaStops: "Stops (points {numbers})",
    navigateTo: "Navigate to point {number}",
    suggestTitle: "Suggested order saves {saved}",
    suggestTitleSame: "Suggested order saves {saved} at the same price",
    suggestTooLong: "The current order is longer than we can book online. The suggested order takes about {duration} and can be booked online",
    suggestPending: "Suggested order: calculating…",
    suggestCurrent: "Current order",
    suggestSuggested: "Suggested order",
    suggestAdopt: "Use suggested order",
    suggestKeep: "Keep my order",
    suggestRecomputing: "Recalculating for your latest trip…",
    suggestRestore: "Restore original order",
    suggestAdopted: "Reordered as suggested: {chain}",
    suggestRestored: "Original order restored",
    suggestPriceUpdated: "Price updated: {vehicle} {price}",
    suggestPrice: "{vehicle} {price}",
    suggestRegion: "Suggested stop order",
    optimizeTitle: "Suggested stop order (Google Maps)",
    optimizeIntro: "When a charter guest enters 2 or more stops, Google Maps works out a shorter order (billed per call, twice the cost of a route estimate). The same set of stops is not sent again within 24 hours. The count resets daily at 0:00 Tokyo time.",
    optimizeCalls: "Calls today ({day})",
    optimizeLimit: "{calls} / {limit} (including retries)",
    optimizeRefused: "Refused by today's limit",
    rulesSuggestLegend: "Suggested stop order",
    rulesSuggestLabel: "Suggest a shorter stop order",
    rulesSuggestHint: "When a guest enters 2 or more stops, show a shorter order and its price. Turning this off only hides the suggested price for this product; any order the guest chooses is still quoted as usual. On by default.",
    arriveByLabel: "Stop {number} arrive-by time (optional)",
    arriveByNextDay: "{time} next day",
    arriveByLaterDay: "{time} on day {day}",
    arriveByFormat: "Enter the arrival time as HH:MM, or leave it blank",
    arriveByDeadline: "Arrive by {time}",
    arriveByLocked: "{name}, arrive by {time}. Locked: not included in the suggested order; move it only with Move up / Move down",
    arriveByLockedIcon: "Locked",
    arriveByLate: "Expected at {eta}, later than the requested {time}",
    arriveByLateStop: "{name}: expected at {eta}, later than the requested {time}",
    arriveByLateAdjust: "Expected at {eta}, too late for the requested {time}. Please move the pickup time to {start} or earlier, or remove earlier stops or shorten stays",
    timeDepart: "Depart {time}",
    timeArrive: "Arrive about {time}",
    timeArriveDepart: "Arrive about {arrive} · depart {depart}",
    arriveByFieldHint: "Stops with an arrive-by time are locked in place and not included in the suggested order.",
    overKmLine: "Extra distance: {route} km in total, {packageKm} km included, {over} km over × {perKm} per km = {fee}{note}",
    overKmByMeter: " (by the metre, rounded)",
  },
};

/** 按键取文案，替换 `{占位}`；这个语言没有译文时用中文。 */
export function itineraryCopy(key: ItineraryTextKey, params: Readonly<Record<string, string | number>> = {}, lang: ItineraryLang = "zh"): string {
  const template = ITINERARY_TEXTS[lang][key] || ZH[key];
  return template.replace(/\{(\w+)\}/g, (whole, name: string) => (name in params ? String(params[name]) : whole));
}
