import assert from "node:assert/strict";
import { test } from "node:test";
import type { SiteRouteTemplate } from "../api/site.ts";
import { tableIssues } from "./guest-texts.ts";
import { routeLinkOf, routeTemplateFacts, routeTemplateLocalized, routeTemplateTrip } from "./route-template-book.ts";
import { ROUTE_TEMPLATE_BOOK_TEXTS } from "./route-template-book-texts.ts";

const route: SiteRouteTemplate = {
  code: "tokyo-day-tour",
  name: { zh: "东京一日游", en: "Tokyo day tour" },
  summary: null,
  city_id: "11111111-1111-4111-8111-111111111111",
  pickup: { name: "新宿", lat: 35.6896, lng: 139.7006 },
  waypoints: [
    { name: "浅草寺", lat: 35.7148, lng: 139.7967, stay_minutes: 60 },
    { name: "东京塔", lat: 35.6586, lng: 139.7454, stay_minutes: 90 },
  ],
  dropoff: { name: "银座", lat: 35.6717, lng: 139.765 },
  suggested_start: "09:30",
};

test("「常用线路」的文案表：日文、英文齐全，占位和中文一致", () => {
  assert.deepEqual(tableIssues({ name: "routeTemplateBook", file: "apps/web/src/lib/route-template-book-texts.ts", texts: ROUTE_TEMPLATE_BOOK_TEXTS, complete: true }), []);
});

test("链接里的 ?route=：合格的代码才调接口；写法不对直接算没找到；没带、或带了预订草稿时不看", () => {
  assert.deepEqual(routeLinkOf("?route=tokyo-day-tour", { draft: null }), { kind: "code", code: "tokyo-day-tour" });
  for (const bad of ["Tokyo", "a", "tokyo--tour", "-tokyo", "东京", "x".repeat(61), ""]) assert.deepEqual(routeLinkOf(`?route=${encodeURIComponent(bad)}`, { draft: null }), { kind: "invalid" }, bad);
  assert.deepEqual(routeLinkOf("?mode=charter", { draft: null }), { kind: "none" });
  assert.deepEqual(routeLinkOf("?route=tokyo-day-tour", { draft: "D".repeat(43) }), { kind: "none" }, "草稿说了算");
});

test("线路名称按界面语言取，没有这种语言用中文，并标出实际的语言", () => {
  assert.deepEqual(routeTemplateLocalized(route.name, "en"), { text: "Tokyo day tour", lang: "en" });
  assert.deepEqual(routeTemplateLocalized(route.name, "ja"), { text: "东京一日游", lang: "zh-Hans" });
  assert.deepEqual(routeTemplateLocalized(route.name, "zh"), { text: "东京一日游", lang: "zh-Hans" });
});

test("一行概况：经停点个数、共停留多久、建议出发时间；三种语言；没有经停点、没有建议时间时不写那一段", () => {
  assert.equal(routeTemplateFacts(route, "zh"), "2 个经停点 · 共停留 2 小时 30 分 · 建议 09:30 出发");
  assert.equal(routeTemplateFacts(route, "ja"), "経由地 2 か所 · 合計滞在 2 時間 30 分 · おすすめ出発時刻 09:30");
  assert.equal(routeTemplateFacts(route, "en"), "2 stops · 2 h 30 min total stay · Suggested start 09:30");
  assert.equal(routeTemplateFacts({ waypoints: [route.waypoints[0]!], suggested_start: null }, "en"), "1 stop · 1 h total stay");
  assert.equal(routeTemplateFacts({ waypoints: [], suggested_start: null }, "zh"), "不经停");
});

test("预填的内容：上下车点、经停点和停留（按顺序，每行新的 key）、建议出发时间；停留不在选项里时留空让客人重选", () => {
  const trip = routeTemplateTrip(route);
  assert.deepEqual(trip.from, { name: "新宿", lat: 35.6896, lng: 139.7006, kind: null });
  assert.deepEqual(trip.to, { name: "银座", lat: 35.6717, lng: 139.765, kind: null });
  assert.deepEqual(trip.waypoints.map((entry) => [entry.point?.name, entry.stay]), [["浅草寺", "60"], ["东京塔", "90"]]);
  assert.equal(new Set(trip.waypoints.map((entry) => entry.key)).size, 2);
  assert.equal(trip.time, "09:30");
  assert.equal(routeTemplateTrip({ ...route, suggested_start: null, waypoints: [{ ...route.waypoints[0]!, stay_minutes: 45 }] }).waypoints[0]?.stay, "");
  assert.equal(routeTemplateTrip({ ...route, suggested_start: null }).time, "");
});
