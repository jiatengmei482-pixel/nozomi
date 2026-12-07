import { test } from "node:test";
import assert from "node:assert/strict";
import { CHARTER_ITINERARY_LIMITS } from "./charter-itinerary-limits.ts";
import { ROUTE_TEMPLATE_RULES, type RouteTemplateContent, isRouteTemplateCode, routeTemplateCodeIssue, routeTemplateIssues } from "./route-template.ts";

const tokyoDay = (): RouteTemplateContent => ({
  name: { zh: "东京一日游", ja: "東京日帰り", en: "Tokyo day tour" },
  summary: { zh: "新宿出发，浅草、东京塔，银座结束" },
  cityId: "00000000-0000-4000-8000-000000000001",
  pickup: { name: "新宿駅", lat: 35.6896, lng: 139.7006 },
  waypoints: [
    { name: "浅草寺", lat: 35.7148, lng: 139.7967, stay_minutes: 60 },
    { name: "東京タワー", lat: 35.6586, lng: 139.7454, stay_minutes: 60 },
  ],
  dropoff: { name: "銀座", lat: 35.6717, lng: 139.765 },
  suggestedStart: "09:00",
  sortOrder: 0,
});

const reasons = (content: RouteTemplateContent) => routeTemplateIssues(content).map((issue) => `${issue.path}:${issue.reason}`);

test("东京一日游合格；没有经停点、没有简介、没有建议出发时间也合格", () => {
  assert.deepEqual(reasons(tokyoDay()), []);
  assert.deepEqual(reasons({ ...tokyoDay(), waypoints: [], summary: null, suggestedStart: null, name: { zh: "新宿到银座" } }), []);
});

test("线路代码：小写字母、数字、单个连字符分段，3–60 个字符", () => {
  for (const code of ["tokyo-day-tour", "abc", "a1-b2", "x".repeat(60)]) {
    assert.equal(routeTemplateCodeIssue(code), null, code);
    assert.equal(isRouteTemplateCode(code), true, code);
  }
  for (const code of ["Tokyo", "tokyo_day", "-tokyo", "tokyo-", "tokyo--day", "东京都", "tok yo"]) {
    assert.deepEqual(routeTemplateCodeIssue(code), { path: "/code", reason: "FORMAT" }, code);
    assert.equal(isRouteTemplateCode(code), false, code);
  }
  for (const code of ["ab", "x".repeat(61)]) {
    assert.deepEqual(routeTemplateCodeIssue(code), { path: "/code", reason: "OUT_OF_RANGE" }, code);
    assert.equal(isRouteTemplateCode(code), false, code);
  }
});

test("名称、简介：中文必填，每种语言看得见、首尾没有空白、不超长；不认识的语言不收", () => {
  assert.deepEqual(reasons({ ...tokyoDay(), name: { ja: "東京" } as never }), ["/name/zh:REQUIRED"]);
  assert.deepEqual(reasons({ ...tokyoDay(), name: { zh: " ​ " } }), ["/name/zh:BLANK"]);
  assert.deepEqual(reasons({ ...tokyoDay(), name: { zh: " 东京" } }), ["/name/zh:UNTRIMMED"]);
  assert.deepEqual(reasons({ ...tokyoDay(), name: { zh: "东".repeat(ROUTE_TEMPLATE_RULES.nameMaxLength + 1) } }), ["/name/zh:TOO_LONG"]);
  assert.deepEqual(reasons({ ...tokyoDay(), name: { zh: "东".repeat(ROUTE_TEMPLATE_RULES.nameMaxLength) } }), []);
  assert.deepEqual(reasons({ ...tokyoDay(), name: { zh: "东京", ko: "도쿄" } as never }), ["/name/ko:UNKNOWN_KEY"]);
  assert.deepEqual(reasons({ ...tokyoDay(), summary: { zh: "简".repeat(ROUTE_TEMPLATE_RULES.summaryMaxLength + 1) } }), ["/summary/zh:TOO_LONG"]);
  assert.deepEqual(reasons({ ...tokyoDay(), summary: { en: "Tour" } as never }), ["/summary/zh:REQUIRED"]);
});

test("经停点：最多 25 个（和包车询价同一个上限）；停留 30 分钟一档 30–480（和预订页同一口径）", () => {
  assert.equal(ROUTE_TEMPLATE_RULES.maxWaypoints, CHARTER_ITINERARY_LIMITS.maxWaypoints);
  const stop = { name: "経由地", lat: 35.7, lng: 139.7, stay_minutes: 30 };
  assert.deepEqual(reasons({ ...tokyoDay(), waypoints: Array.from({ length: 25 }, () => stop) }), []);
  assert.deepEqual(reasons({ ...tokyoDay(), waypoints: Array.from({ length: 26 }, () => stop) }), ["/waypoints:OUT_OF_RANGE"]);
  for (const stay of [30, 480]) assert.deepEqual(reasons({ ...tokyoDay(), waypoints: [{ ...stop, stay_minutes: stay }] }), [], String(stay));
  for (const stay of [0, 45, 510, 60.5]) assert.deepEqual(reasons({ ...tokyoDay(), waypoints: [{ ...stop, stay_minutes: stay }] }), ["/waypoints/0/stay_minutes:OUT_OF_RANGE"], String(stay));
});

test("地点：名称必填、首尾没有空白、≤ 200 字；坐标在范围内、最多 7 位小数；多的键不收", () => {
  assert.deepEqual(reasons({ ...tokyoDay(), pickup: { name: " ", lat: 35.7, lng: 139.7 } }), ["/pickup/name:REQUIRED"]);
  assert.deepEqual(reasons({ ...tokyoDay(), dropoff: { name: "银座 ", lat: 35.7, lng: 139.7 } }), ["/dropoff/name:OUT_OF_RANGE"]);
  assert.deepEqual(reasons({ ...tokyoDay(), pickup: { name: "新宿", lat: 91, lng: 139.7 } }), ["/pickup/lat:OUT_OF_RANGE"]);
  assert.deepEqual(reasons({ ...tokyoDay(), pickup: { name: "新宿", lat: 35.7, lng: 139.123456789 } }), ["/pickup/lng:OUT_OF_RANGE"]);
  assert.deepEqual(reasons({ ...tokyoDay(), pickup: { name: "新宿", lat: 35.7, lng: 139.7, stay_minutes: 30 } as never }), ["/pickup/stay_minutes:UNKNOWN_KEY"]);
  assert.deepEqual(reasons({ ...tokyoDay(), waypoints: [{ name: "浅草寺", lat: 35.7, lng: 139.7, stay_minutes: 60, arrive_by: "10:00" } as never] }), ["/waypoints/0/arrive_by:UNKNOWN_KEY"]);
});

test("建议出发时间 HH:MM（00:00–23:59）；排序号是范围内的整数", () => {
  for (const time of ["00:00", "23:59", "09:30"]) assert.deepEqual(reasons({ ...tokyoDay(), suggestedStart: time }), [], time);
  for (const time of ["24:00", "9:00", "09:60", "0900", "09:00:00"]) assert.deepEqual(reasons({ ...tokyoDay(), suggestedStart: time }), ["/suggested_start:FORMAT"], time);
  assert.deepEqual(reasons({ ...tokyoDay(), sortOrder: ROUTE_TEMPLATE_RULES.maxSortOrder }), []);
  for (const order of [ROUTE_TEMPLATE_RULES.maxSortOrder + 1, ROUTE_TEMPLATE_RULES.minSortOrder - 1, 1.5]) assert.deepEqual(reasons({ ...tokyoDay(), sortOrder: order }), ["/sort_order:OUT_OF_RANGE"], String(order));
});
