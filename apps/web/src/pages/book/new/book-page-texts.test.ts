import assert from "node:assert/strict";
import { test } from "node:test";
import { tableIssues } from "../../../lib/guest-texts.ts";
import { BOOK_PAGE_TEXTS, bookPageCopy } from "./book-page-texts.ts";

test("预订页四步的文案表：日文、英文齐全，占位和中文一致", () => {
  assert.deepEqual(tableIssues({ name: "bookPage", file: "apps/web/src/pages/book/new/book-page-texts.ts", texts: BOOK_PAGE_TEXTS, complete: true }), []);
});

test("按语言取文案并替换占位", () => {
  assert.equal(bookPageCopy("hoursOption", "zh", { hours: 4 }), "4 小时");
  assert.equal(bookPageCopy("hoursOption", "ja", { hours: 4 }), "4 時間");
  assert.equal(bookPageCopy("hoursOption", "en", { hours: 4 }), "4 hours");
});
