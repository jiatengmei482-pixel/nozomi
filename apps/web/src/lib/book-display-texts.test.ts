/** 预订页小规则的文案（M11-04：日文、英文已补齐）。 */
import assert from "node:assert/strict";
import { test } from "node:test";
import { BOOK_DISPLAY_TEXTS, bookDisplayCopy } from "./book-display-texts.ts";
import { BOOK_STEPS, BOOK_TAB_I18N, arrivalHintText, bookStepNames, bookTabName, rejectionTexts, travellersText } from "./book-new.ts";
import { tableIssues } from "./guest-texts.ts";
import { UNAVAILABLE_REASON_TEXT, charterOverageNote, freeWaitText, packageText, serviceTimeLabels, unavailableReasonText } from "./site-display.ts";

test("中文每个键都有；日文、英文已补齐，占位和中文一致", () => {
  assert.deepEqual(tableIssues({ name: "bookDisplay", file: "apps/web/src/lib/book-display-texts.ts", texts: BOOK_DISPLAY_TEXTS, complete: true }), []);
});

test("不传语言照旧中文", () => {
  assert.deepEqual(BOOK_STEPS, ["行程", "车型和价格", "乘客信息", "核对并付款"]);
  assert.equal(travellersText(2, 3), "2 人 · 3 件");
  assert.equal(packageText(8, 1500), "8 小时，含 1,500 公里");
  assert.equal(freeWaitText(60, "airport_transfer", "pickup"), "60 分钟（从航班落地起算）");
  assert.equal(UNAVAILABLE_REASON_TEXT.SOLD_OUT, "这一天已经订满了，请换一天。");
  assert.equal(Object.keys(UNAVAILABLE_REASON_TEXT).length, 16);
  assert.equal(charterOverageNote(false), "超出套餐的时长和公里服务后按实际收取：先通知您，48 小时内可以在订单页提异议。");
});

test("标签按词表：区间＝地点間送迎 / Point-to-point，包车＝貸切 / Charter", () => {
  assert.deepEqual(BOOK_TAB_I18N.transfer, { zh: "区间", ja: "地点間送迎", en: "Point-to-point" });
  assert.equal(bookTabName("charter", "ja"), "貸切");
  assert.equal(bookStepNames("en")[3], "Review & pay");
});

test("日文、英文：数字照填", () => {
  assert.equal(travellersText(2, 3, "en"), "Passengers 2 · Bags 3");
  assert.equal(packageText(8, 1500, "ja"), "8 時間・1,500 km 込み");
  assert.match(arrivalHintText({ kind: "range", international: 90, domestic: 60 }, "en"), /up to 90 minutes.*up to 60 minutes/);
  assert.equal(serviceTimeLabels("airport_transfer", "pickup", "ja").fact, "便の到着予定");
  assert.equal(unavailableReasonText("NO_ROUTE", "en"), bookDisplayCopy("reason.NO_ROUTE", "en"));
  assert.match(charterOverageNote(true, "en"), /within 48 hours\.$/);
});

test("报不出价：说法按语言，要不要给客服电话各语言一样", () => {
  const zh = rejectionTexts(["NO_PRODUCT", "OUT_OF_SERVICE_AREA", "SOLD_OUT"]);
  const en = rejectionTexts(["NO_PRODUCT", "OUT_OF_SERVICE_AREA", "SOLD_OUT"], "en");
  assert.equal(zh.texts.length, 2);
  assert.deepEqual(en.texts, [bookDisplayCopy("newNoOnline", "en"), bookDisplayCopy("reason.SOLD_OUT", "en")]);
  assert.equal(en.support, true);
  assert.equal(rejectionTexts(["SOLD_OUT"], "ja").support, false);
});
