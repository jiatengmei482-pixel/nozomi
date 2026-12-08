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

test("法律文案的链接名按页面语言（中文页面写中文：监工 2026-12-07），列表的 lang 就是页面语言；后台用的不带语言那份是中文", () => {
  assert.deepEqual(LEGAL_PAGE_LINKS, legalPageLinks("zh"));
  assert.deepEqual(legalPageLinks("zh").map((page) => page.title), ["特定商交易法标示", "取消政策", "隐私政策", "个人信息处理说明", "服务条款"]);
  assert.deepEqual(legalPageLinks("ja").map((page) => page.title), ["特定商取引法に基づく表示", "キャンセル・返金規定", "プライバシーポリシー", "お客様の個人情報の取扱いについて", "サービス利用規約"]);
  assert.deepEqual(legalPageLinks("en").slice(2).map((page) => page.title), ["Privacy policy", "Handling of Personal Information", "Terms of Service"]);
  assert.deepEqual([legalLinksLang("zh"), legalLinksLang("ja"), legalLinksLang("en")], ["zh-Hans", "ja", "en"]);
});

test("署名的句子按占位切开，机构名的位置各语言不同", () => {
  assert.deepEqual(splitTemplate("机场数据来自 {ourairports}（ourairports.com），公有领域"), [{ text: "机场数据来自 " }, { slot: "ourairports" }, { text: "（ourairports.com），公有领域" }]);
  for (const lang of ["zh", "ja", "en"] as const) {
    const slots = splitTemplate(guestUiCopy("attributionGeonames", lang)).flatMap((part) => ("slot" in part ? [part.slot] : []));
    assert.deepEqual(slots, ["geonames", "license"], lang);
  }
});
