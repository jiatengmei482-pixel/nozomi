/**
 * 预订页「常用线路」（M9E-04，ADR 0116）的纯逻辑：链接里的 `?route=`、线路名称按语言取、一行概况、选了以后预填什么。
 * 线路不带价格：预填以后照常询价，价格和手填同样的地点、停留一样（R21）。
 */
import { isRouteTemplateCode } from "@nozomi/domain";
import type { SiteRouteTemplate, SiteRouteTemplateText } from "../api/site.ts";
import type { BookingLink, TripPoint } from "./book-new.ts";
import { STAY_OPTIONS, type WaypointDraft, durationText, newWaypoint } from "./charter-itinerary.ts";
import type { GuestLang } from "./guest-lang.ts";
import { type DisplayText, displayName } from "./master-display.ts";
import { routeTemplateBookCopy } from "./route-template-book-texts.ts";

/** 链接里的线路：没带 / 带了合格的代码 / 带了但写法不对（不调接口，直接说没找到） */
export type RouteLink = { kind: "none" } | { kind: "code"; code: string } | { kind: "invalid" };

/** 读链接里的 `?route=`。带了预订草稿（`?draft=`）时草稿说了算，线路不看（和其余链接参数一样）。 */
export function routeLinkOf(search: string, link: Pick<BookingLink, "draft">): RouteLink {
  const code = new URLSearchParams(search).get("route");
  if (code === null || link.draft !== null) return { kind: "none" };
  return isRouteTemplateCode(code) ? { kind: "code", code } : { kind: "invalid" };
}

/** 线路的名称、简介按界面语言取，没有这种语言用中文；`lang` 是实际取到的语言（页面上标 `lang` 属性） */
export function routeTemplateLocalized(text: SiteRouteTemplateText, lang: GuestLang): DisplayText {
  return displayName(text, lang);
}

/** 一行概况：几个经停点 · 共停留多久 · 建议几点出发（没有经停点时只写「不经停」，没有建议时间时不写那一段） */
export function routeTemplateFacts(route: Pick<SiteRouteTemplate, "waypoints" | "suggested_start">, lang: GuestLang): string {
  const count = route.waypoints.length;
  const stay = route.waypoints.reduce((sum, stop) => sum + stop.stay_minutes, 0);
  const parts = [count === 0 ? routeTemplateBookCopy("noStops", lang) : count === 1 ? routeTemplateBookCopy("oneStop", lang) : routeTemplateBookCopy("stops", lang, { count })];
  if (stay > 0) parts.push(routeTemplateBookCopy("totalStay", lang, { stay: durationText(stay, lang) }));
  if (route.suggested_start !== null) parts.push(routeTemplateBookCopy("suggestedStart", lang, { time: route.suggested_start }));
  return parts.join(" · ");
}

/** 选了一条线路以后预填的内容：上下车点、经停点和停留（每次新的行，客人照样能改、删、排序）、建议出发时间（没有为空字符串） */
export interface RouteTemplateTrip {
  from: TripPoint;
  to: TripPoint;
  waypoints: WaypointDraft[];
  time: string;
}

const point = (value: SiteRouteTemplate["pickup"]): TripPoint => ({ name: value.name, lat: value.lat, lng: value.lng, kind: null });

export function routeTemplateTrip(route: SiteRouteTemplate): RouteTemplateTrip {
  return {
    from: point(route.pickup),
    to: point(route.dropoff),
    // 停留不在页面的选项里（服务端按同一套规则存，正常不会发生）时留空，客人重选
    waypoints: route.waypoints.map((stop) => ({ ...newWaypoint(), point: point(stop), stay: STAY_OPTIONS.includes(stop.stay_minutes) ? String(stop.stay_minutes) : "" })),
    time: route.suggested_start ?? "",
  };
}
