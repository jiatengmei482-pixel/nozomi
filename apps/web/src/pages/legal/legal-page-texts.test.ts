import assert from "node:assert/strict";
import { test } from "node:test";
import { tableIssues } from "../../lib/guest-texts.ts";
import { LEGAL_PAGE_TEXTS, legalPageCopy } from "./legal-page-texts.ts";

test("法律文案页面外框的文案表：日文、英文齐全，占位和中文一致", () => {
  assert.deepEqual(tableIssues({ name: "legalPage", file: "apps/web/src/pages/legal/legal-page-texts.ts", texts: LEGAL_PAGE_TEXTS, complete: true }), []);
});

test("中文页面的外框照旧是日文（法律文案只有日文稿），英文页面是英文", () => {
  assert.equal(legalPageCopy("reload", "zh"), "再読み込み");
  assert.equal(legalPageCopy("reload", "ja"), "再読み込み");
  assert.equal(legalPageCopy("reload", "en"), "Reload");
});
