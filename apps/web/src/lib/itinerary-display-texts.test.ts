/** 包车行程在预订页上的说法（M11-04：日文、英文已补齐；不传语言照旧中文）。 */
import assert from "node:assert/strict";
import { test } from "node:test";
import { arriveByDeadlineText } from "./arrive-by-display.ts";
import { autoPackageChoice, breakdownLines, durationText, itineraryNote, itineraryRouteFailureText, itineraryText, minPackageHints, scheduleRows, waypointErrors, waypointUnavailableTexts } from "./charter-itinerary.ts";
import { tableIssues } from "./guest-texts.ts";
import { ITINERARY_DISPLAY_TEXTS } from "./itinerary-display-texts.ts";
import { itineraryWarningLines, waypointLimitText } from "./itinerary-warnings.ts";
import { guestCancelPolicyText } from "./site-display.ts";

const HAN = /[\u4e00-\u9fff]/;
/** 简体中文才用的字（日文不用）：日文的句子里有它们就是漏了没翻 */
const SIMPLIFIED_ONLY = /[车订们这说请时钟经计约价费预选择长个为务门览没达]/;
const route = { legs: [{ minutes: 50, meters: 40_000 }, { minutes: 70, meters: 60_000 }], drive_minutes: 120, stay_minutes: 90, total_minutes: 210, total_meters: 100_000 };

test("中文每个键都有；日文、英文已补齐，占位和中文一致", () => {
  assert.deepEqual(tableIssues({ name: "itineraryDisplay", file: "apps/web/src/lib/itinerary-display-texts.ts", texts: ITINERARY_DISPLAY_TEXTS, complete: true }), []);
});

test("不传语言照旧中文", () => {
  assert.equal(durationText(90), "1 小时 30 分");
  assert.equal(itineraryNote(), "价格按您填的经停点计算；当天临时去其他区域或超出预计可能会加收。");
  assert.equal(itineraryText(route as never, 8), "按行程预计 3 小时 30 分（行驶 2 小时 + 停留 1 小时 30 分），全程约 100 公里，套餐 8 小时");
  assert.equal(autoPackageChoice({ a: 4, b: 5 }, null, ["a", "b"])?.label, "自动（按车型 4–5 小时）");
  assert.equal(itineraryRouteFailureText(null, []), "有一段路线暂时算不出来，没有在线报价。请联系客服人工报价，或调整经停点再试。");
  assert.equal(minPackageHints([{ reasons: ["PACKAGE_TOO_SHORT"], min_package_hours: 5 }] as never, 4)[0]?.text, "有一个车型最短 5 小时，选 4 小时订不了。");
  assert.equal(waypointLimitText(), "最多 25 个经停点，更多请联系客服定制。");
  assert.equal(guestCancelPolicyText([{ min_hours_before: 48, fee_bp: 0 }, { min_hours_before: 24, fee_bp: 5000 }, { min_hours_before: 0, fee_bp: 10_000 }]), "用车前 48 小时以上取消免费；24–48 小时内取消收 50%；24 小时内取消收全额");
});

test("日文、英文：不出现中文", () => {
  const tiers = [{ min_hours_before: 48, fee_bp: 0 }, { min_hours_before: 24, fee_bp: 5000 }, { min_hours_before: 0, fee_bp: 10_000 }];
  const quote = { price: { total: { amount: "30000", currency: "JPY" } }, price_breakdown: [{ kind: "base", amount: { amount: "20000", currency: "JPY" }, area_name: null, stop_seqs: null }, { kind: "waypoint", amount: { amount: "10000", currency: "JPY" }, area_name: null, stop_seqs: [1, 2] }], estimated_minutes: 250, includes_buffer: true };
  for (const lang of ["ja", "en"] as const) {
    const texts = [
      durationText(90, lang),
      itineraryNote(lang),
      itineraryText(route as never, 8, lang) ?? "",
      autoPackageChoice({ a: 4, b: 5 }, null, ["a", "b"], lang)?.label ?? "",
      itineraryRouteFailureText(1, ["Shinjuku", "Hakone"], lang),
      itineraryRouteFailureText(null, [], lang),
      ...minPackageHints([{ reasons: ["PACKAGE_TOO_SHORT"], min_package_hours: 5 }, { reasons: ["PACKAGE_TOO_SHORT"], min_package_hours: 5 }] as never, null, lang).map((hint) => hint.text),
      ...waypointUnavailableTexts([{ reasons: ["WAYPOINT_NOT_PRICED"], waypoint_stop_seqs: [1] }] as never, [{ name: "Hakone" }], lang),
      ...Object.values(waypointErrors([{ key: "w", point: null, stay: "" }], lang).w ?? {}),
      ...scheduleRows("Shinjuku", "Tokyo", [{ name: "Hakone", stay_minutes: 60, arrive_by: { day_offset: 0, time: "14:00" } }], null, lang).map((row) => `${row.label} ${row.deadline ?? ""}`),
      arriveByDeadlineText({ day_offset: 1, time: "01:00" }, lang) ?? "",
      ...(breakdownLines(quote as never, 4, lang) ?? []).map((line) => `${line.label} ${line.note ?? ""}`),
      ...itineraryWarningLines({ itinerary_warnings: ["LONG_DURATION", "LONG_DISTANCE"], estimated_minutes: 800 }, route as never, ["Shinjuku", "Hakone", "Tokyo"], lang).flatMap((line) => [line.text, line.longest ?? ""]),
      waypointLimitText(lang),
      guestCancelPolicyText(tiers, lang),
    ];
    for (const text of texts) {
      assert.notEqual(text, "", lang);
      assert.doesNotMatch(text, lang === "en" ? HAN : SIMPLIFIED_ONLY, `${lang}: ${text}`);
    }
  }
});
