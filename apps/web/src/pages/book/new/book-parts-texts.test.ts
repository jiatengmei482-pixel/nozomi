/** 新预订页四步里各小块和地址框的文案表（M11-04）：日文、英文齐全，占位和中文一致。 */
import assert from "node:assert/strict";
import { test } from "node:test";
import { tableIssues } from "../../../lib/guest-texts.ts";
import { BOOK_PARTS_TEXTS, bookPartsCopy } from "./book-parts-texts.ts";
import { PLACE_FIELD_TEXTS, placeFieldCopy } from "./place-field-texts.ts";

test("四步各小块的文案：日文、英文齐全，占位和中文一致", () => {
  assert.deepEqual(tableIssues({ name: "bookParts", file: "apps/web/src/pages/book/new/book-parts-texts.ts", texts: BOOK_PARTS_TEXTS, complete: true }), []);
  assert.equal(bookPartsCopy("showAll", "zh", { count: 6 }), "显示全部 6 个车型 ▾");
  assert.equal(bookPartsCopy("showAll", "en", { count: 6 }), "Show all 6 vehicles ▾");
  assert.equal(bookPartsCopy("twoSentences", "zh", { first: "甲。", second: "乙。" }), "甲。乙。", "中文两句直接接");
  assert.equal(bookPartsCopy("twoSentences", "en", { first: "A.", second: "B." }), "A. B.");
});

test("地址框的文案：日文、英文齐全，占位和中文一致；「也可以在地图上选点」接在整句后面", () => {
  assert.deepEqual(tableIssues({ name: "placeField", file: "apps/web/src/pages/book/new/place-field-texts.ts", texts: PLACE_FIELD_TEXTS, complete: true }), []);
  assert.equal(placeFieldCopy("withMap", "zh", { text: placeFieldCopy("downPlatform", "zh") }), "地址提示暂时用不了，下面只有平台的机场和车站。也可以在地图上选点。");
  assert.equal(placeFieldCopy("results", "ja", { count: 3 }), "3 件の地点が見つかりました。↑↓ で選び、Enter で確定します。");
});
