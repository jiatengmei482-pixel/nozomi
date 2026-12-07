/** 常用线路表单的草稿 ↔ 请求体、提交前核对、问题说法（M9E-04）。 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { ROUTE_TEMPLATE_RULES } from "@nozomi/domain";
import type { RouteTemplate } from "../api/route-templates.ts";
import { checkDraft, checkNewDraft, draftOf, issueText, newWaypointDraft, serverErrorsOf } from "./route-template-form.ts";

const CITY = "c1c1c1c1-0000-4000-8000-000000000001";
const TEMPLATE: RouteTemplate = {
  id: "a7a7a7a7-0000-4000-8000-000000000001",
  code: "tokyo-day-tour",
  name: { zh: "东京一日游", ja: "東京一日ツアー" },
  summary: { zh: "一天看完浅草和东京塔" },
  city_id: CITY,
  pickup: { name: "新宿站", lat: 35.690921, lng: 139.700258 },
  waypoints: [{ name: "浅草寺", lat: 35.7147651, lng: 139.796655, stay_minutes: 60 }],
  dropoff: { name: "银座", lat: 35.671989, lng: 139.763965 },
  suggested_start: "09:00",
  sort_order: -5,
  status: "published",
  version: 2,
  created_at: "2030-11-20T01:00:00.000Z",
  updated_at: "2030-11-20T01:00:00.000Z",
  created_by: { id: "u1", name: "甲" },
  updated_by: { id: "u1", name: "甲" },
};

test("带出现在的内容再原样提交：请求体和现在的一样（代码不带，状态照给的）", () => {
  const { body, errors } = checkDraft(draftOf(TEMPLATE), "published");
  assert.deepEqual(errors, {});
  const { id: _id, code: _code, version: _version, created_at: _created, updated_at: _updated, created_by: _by, updated_by: _updatedBy, ...content } = TEMPLATE;
  assert.deepEqual(body, content);
});

test("新建：空的排序号按 0、空的建议出发时间按 null、简介全空按 null，带代码和草稿状态", () => {
  const draft = { ...draftOf(TEMPLATE), code: " tokyo-day-tour ", summary: { zh: " ", ja: "", en: "" }, suggestedStart: "", sortOrder: "" };
  const { body } = checkNewDraft(draft);
  assert.equal(body?.code, "tokyo-day-tour");
  assert.equal(body?.summary, null);
  assert.equal(body?.suggested_start, null);
  assert.equal(body?.sort_order, 0);
  assert.equal(body?.status, "draft");
});

test("核对：只填了日文简介要求中文简介；排序号不是整数、建议出发时间写法不对、坐标超过 7 位小数都标在那一栏", () => {
  const draft = { ...draftOf(TEMPLATE), summary: { zh: "", ja: "一日ツアー", en: "" }, sortOrder: "1.5", suggestedStart: "9:00", pickup: { name: "新宿站", lat: "35.123456789", lng: "abc" } };
  const { body, errors } = checkDraft(draft, "draft");
  assert.equal(body, null);
  assert.equal(errors["/summary/zh"], "填了日文或英文简介时，中文简介也要填");
  assert.match(errors["/sort_order"] ?? "", /-100000 到 100000/);
  assert.match(errors["/suggested_start"] ?? "", /HH:MM/);
  assert.equal(errors["/pickup/lat"], "纬度要在 -90 到 90 之间，最多 7 位小数");
  assert.match(errors["/pickup/lng"] ?? "", /经度要填数字/);
});

test("经停点超过上限时只说最多几个，不逐个核对", () => {
  const draft = { ...draftOf(TEMPLATE), waypoints: Array.from({ length: ROUTE_TEMPLATE_RULES.maxWaypoints + 1 }, () => newWaypointDraft()) };
  const { errors } = checkDraft(draft, "draft");
  assert.deepEqual(Object.keys(errors), ["/waypoints"]);
  assert.equal(errors["/waypoints"], `经停点最多 ${ROUTE_TEMPLATE_RULES.maxWaypoints} 个`);
});

test("服务端的问题按路径落到各栏，同一栏只留第一句；认不出的说「写法不对」", () => {
  const found = serverErrorsOf({ issues: [{ path: "/code", reason: "OUT_OF_RANGE" }, { path: "/name/en", reason: "TOO_LONG" }, { path: "/name/en", reason: "UNTRIMMED" }, { path: "/waypoints/1/stay_minutes", reason: "OUT_OF_RANGE" }, { path: "/status", reason: "INVALID" }, "x"] });
  assert.deepEqual(found, {
    "/code": "线路代码要 3–60 个字符",
    "/name/en": "最多 100 个字",
    "/waypoints/1/stay_minutes": "请选停留时间",
    "/status": "这一项的写法不对，请检查",
  });
  assert.deepEqual(serverErrorsOf({}), {});
  assert.equal(issueText({ path: "/summary/ja", reason: "TOO_LONG" }), "最多 500 个字");
});
