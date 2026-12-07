import assert from "node:assert/strict";
import { test } from "node:test";
import { tableIssues } from "../../lib/guest-texts.ts";
import { LEGAL_PAGE_TEXTS, legalPageCopy } from "./legal-page-texts.ts";

test("法律文案页面外框的文案表：日文、英文齐全，占位和中文一致", () => {
  assert.deepEqual(tableIssues({ name: "legalPage", file: "apps/web/src/pages/legal/legal-page-texts.ts", texts: LEGAL_PAGE_TEXTS, complete: true }), []);
});

test("外框按页面语言：中文页面写中文（正文仍只有日文稿），日文、英文页面各自的语言", () => {
  assert.equal(legalPageCopy("reload", "zh"), "重新加载");
  assert.equal(legalPageCopy("reload", "ja"), "再読み込み");
  assert.equal(legalPageCopy("reload", "en"), "Reload");
});
