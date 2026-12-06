/** 共用小组件、署名、法律文案链接名的文案（M11-04：日文、英文已补齐）。 */
import assert from "node:assert/strict";
import { test } from "node:test";
import { tableIssues } from "./guest-texts.ts";
import { GUEST_UI_TEXTS, guestUiCopy, splitTemplate } from "./guest-ui-texts.ts";
import { LEGAL_PAGE_LINKS, legalLinksLang, legalPageLinks } from "./legal-display.ts";

test("中文每个键都有；日文、英文已补齐，占位和中文一致", () => {
  assert.deepEqual(tableIssues({ name: "guestUi", file: "apps/web/src/lib/guest-ui-texts.ts", texts: GUEST_UI_TEXTS, complete: true }), []);
  assert.equal(guestUiCopy("stay", "zh", { duration: "1 小时" }), "停留 1 小时");
  assert.equal(guestUiCopy("cancel", "ja"), "キャンセル");
});

test("法律文案的链接名：中文、日文页面照旧是日文，英文页面是英文", () => {
  assert.deepEqual(LEGAL_PAGE_LINKS, legalPageLinks("ja"));
  assert.deepEqual(legalPageLinks("zh").map((page) => page.title), ["特定商取引法に基づく表記", "キャンセルポリシー", "プライバシーポリシー"]);
  assert.equal(legalPageLinks("en")[2]?.title, "Privacy policy");
  assert.equal(legalLinksLang("zh"), "ja");
  assert.equal(legalLinksLang("en"), "en");
});

test("署名的句子按占位切开，机构名的位置各语言不同", () => {
  assert.deepEqual(splitTemplate("机场数据来自 {ourairports}（ourairports.com），公有领域"), [{ text: "机场数据来自 " }, { slot: "ourairports" }, { text: "（ourairports.com），公有领域" }]);
  for (const lang of ["zh", "ja", "en"] as const) {
    const slots = splitTemplate(guestUiCopy("attributionGeonames", lang)).flatMap((part) => ("slot" in part ? [part.slot] : []));
    assert.deepEqual(slots, ["geonames", "license"], lang);
  }
});
