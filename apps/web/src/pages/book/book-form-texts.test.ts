/** 地图选点和人工报价的文案表（M11-04）：日文、英文齐全，占位和中文一致。 */
import assert from "node:assert/strict";
import { test } from "node:test";
import { tableIssues } from "../../lib/guest-texts.ts";
import { BOOK_FORM_TEXTS, bookFormCopy } from "./book-form-texts.ts";

test("地图选点、人工报价的文案：日文、英文齐全，占位和中文一致", () => {
  assert.deepEqual(tableIssues({ name: "bookForm", file: "apps/web/src/pages/book/book-form-texts.ts", texts: BOOK_FORM_TEXTS, complete: true }), []);
  assert.equal(bookFormCopy("missing", "zh", { parts: ["出发地", "目的地"].join(bookFormCopy("listSeparator", "zh")) }), "请先在上面选好出发地、目的地，再提交。");
  assert.equal(bookFormCopy("failureWhatsapp", "en", { failure: "Couldn't submit." }), "Couldn't submit. You can also tap “Contact us on WhatsApp” below.");
});
