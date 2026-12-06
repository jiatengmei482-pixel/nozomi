/** 行程报价页 `/book/trip` 的文案表（M11-04：日文、英文已补齐，ADR 0113）。 */
import assert from "node:assert/strict";
import { test } from "node:test";
import { ApiError, NetworkError } from "../api/client.ts";
import { tableIssues } from "./guest-texts.ts";
import { siteLayoutCopy } from "./site-layout-texts.ts";
import { tripAiFailureOf, tripAiFieldText } from "./trip-ai.ts";
import { initialTripDraft, tripFailureOf, validateTripDraft } from "./trip-form.ts";
import { tripLabelText } from "./trip-manual.ts";
import { TRIP_TEXTS, tripCopy, tripMonthDay, tripReasonKey } from "./trip-texts.ts";

test("中文每个键都有；日文、英文已补齐，占位和中文一致", () => {
  assert.deepEqual(tableIssues({ name: "trip", file: "apps/web/src/lib/trip-texts.ts", texts: TRIP_TEXTS, complete: true }), []);
});

test("日文、英文的说法：段型按词表，原因、日期按语言写", () => {
  assert.equal(tripCopy("segment.airport_pickup", {}, "ja"), "空港お迎え");
  assert.equal(tripCopy("segment.airport_dropoff", {}, "en"), "Airport drop-off");
  assert.equal(tripCopy("segment.charter", {}, "ja"), "貸切");
  assert.equal(tripCopy("unquoted", { reason: tripCopy(tripReasonKey("SOLD_OUT"), {}, "en") }, "en"), "This plan can't be quoted right now: fully booked");
  assert.equal(tripMonthDay("2030-11-25"), "11 月 25 日");
  assert.equal(tripMonthDay("2030-11-25", "ja"), "11月25日");
  assert.equal(tripMonthDay("2030-11-05", "en"), "Nov 5");
  assert.equal(tripMonthDay("not a date", "en"), "not a date");
});

test("lib 函数带语言：校验、出错、AI 失败、地名兜底；不传照旧中文", () => {
  assert.equal(validateTripDraft({ ...initialTripDraft(), date: "" }, "en").date, "Please choose a date");
  assert.equal(validateTripDraft({ ...initialTripDraft(), date: "" }).date, "请选择日期");
  assert.equal(tripFailureOf(new ApiError(429, "RATE_LIMITED", "x", {}, 30), "quote", "ja").text, "操作が多すぎます。30 秒後にもう一度お試しください。");
  // 日文、英文不显示接口返回的中文说明（ADR 0113 第四节）
  assert.equal(tripFailureOf(new ApiError(409, "SOMETHING", "接口的中文说明", {}, null), "quote", "en").text, siteLayoutCopy("requestRejected", "en"));
  assert.equal(tripFailureOf(new NetworkError(), "create", "ja").text, siteLayoutCopy("networkFailed", "ja"));
  assert.equal(tripFailureOf(new ApiError(500, "INTERNAL", "", {}, null), "quote").text, "系统暂时无法报价，请稍后再试。");
  assert.equal(tripAiFailureOf(new ApiError(422, "NOT_A_TRIP", "x", {}, null), "en").text, tripCopy("ai.notATrip", {}, "en"));
  assert.equal(tripAiFieldText("days[1].stops[0]", { passengers: 2, luggage: 2 }, "en"), "Stop 1 on day 2");
  assert.equal(tripLabelText("  ", "ja"), "地図上で選んだ位置");
  assert.equal(tripLabelText("  "), "地图上选的位置");
});
