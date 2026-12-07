/**
 * 预订页「常用线路」（M9E-04，ADR 0116）的固定文案，按语言分（M11-04，ADR 0113）。`{名字}` 是占位。
 * 线路的名称、简介是运营填的数据，不在这里。
 */
import type { GuestLang } from "./guest-lang.ts";
import { type LangTexts, langText } from "./lang-text.ts";

export type RouteTemplateBookTextKey = "title" | "intro" | "noStops" | "oneStop" | "stops" | "totalStay" | "suggestedStart" | "use" | "useLabel" | "applied" | "archived" | "notFound" | "failed";

export const ROUTE_TEMPLATE_BOOK_TEXTS: LangTexts<RouteTemplateBookTextKey> = {
  zh: {
    title: "常用线路",
    intro: "选一条线路，自动填好上车地点、经停点和停留时间、下车地点。填好后都可以修改；价格和平常一样按地点计算。",
    noStops: "不经停",
    oneStop: "1 个经停点",
    stops: "{count} 个经停点",
    totalStay: "共停留 {stay}",
    suggestedStart: "建议 {time} 出发",
    use: "用这条线路",
    useLabel: "用这条线路：{name}",
    applied: "已按「{name}」填好行程，可以继续修改，价格照常计算。",
    archived: "这条线路已下线。请选其他线路，或自己填写行程。",
    notFound: "没有找到这条线路，请检查链接是否完整；也可以选其他线路，或自己填写行程。",
    failed: "线路暂时没有读出来，请稍后刷新页面重试；也可以自己填写行程。",
  },
  ja: {
    title: "定番ルート",
    intro: "ルートを選ぶと、乗車場所、経由地と滞在時間、降車場所が入力されます。入力後もすべて変更できます。料金は乗降場所と経由地から通常どおり計算します。",
    noStops: "経由地なし",
    oneStop: "経由地 1 か所",
    stops: "経由地 {count} か所",
    totalStay: "合計滞在 {stay}",
    suggestedStart: "おすすめ出発時刻 {time}",
    use: "このルートを使う",
    useLabel: "このルートを使う：{name}",
    applied: "「{name}」の行程を入力しました。引き続き変更でき、料金は通常どおり計算します。",
    archived: "このルートは提供を終了しました。他のルートを選ぶか、行程をご自身で入力してください。",
    notFound: "このルートが見つかりません。リンクが正しいかご確認いただくか、他のルートを選ぶか、行程をご自身で入力してください。",
    failed: "ルートを読み込めませんでした。しばらくしてからページを再読み込みするか、行程をご自身で入力してください。",
  },
  en: {
    title: "Popular routes",
    intro: "Choose a route to fill in the pickup location, stops with stay times, and drop-off location. You can change everything afterwards; the price is calculated from the locations as usual.",
    noStops: "No stops",
    oneStop: "1 stop",
    stops: "{count} stops",
    totalStay: "{stay} total stay",
    suggestedStart: "Suggested start {time}",
    use: "Use this route",
    useLabel: "Use this route: {name}",
    applied: "We've filled in the itinerary for “{name}”. You can still change it; the price is calculated as usual.",
    archived: "This route is no longer available. Choose another route or enter your itinerary yourself.",
    notFound: "We couldn't find this route. Check that the link is complete, or choose another route or enter your itinerary yourself.",
    failed: "We couldn't load the route. Refresh the page in a moment, or enter your itinerary yourself.",
  },
};

export function routeTemplateBookCopy(key: RouteTemplateBookTextKey, lang: GuestLang, params: Readonly<Record<string, string | number>> = {}): string {
  return langText(ROUTE_TEMPLATE_BOOK_TEXTS, key, lang, params);
}
