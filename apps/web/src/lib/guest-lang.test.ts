/** 主站界面语言怎么定（M11-04，ADR 0113；业主 2026-12-06：中 / 日 / 英以外退回英文）。 */
import { afterEach, test } from "node:test";
import assert from "node:assert/strict";
import { GUEST_UI, GUEST_UI_LANGUAGES } from "@nozomi/domain/guest-ui-language";
import { HTML_LANG, STRIPE_LOCALE_OF, isGuestLang, langFromSearch, pickSiteLang, withSiteLang } from "./guest-lang.ts";

afterEach(() => {
  GUEST_UI.languages = GUEST_UI_LANGUAGES;
});

const open = (url: unknown, stored: unknown, browser: readonly unknown[]) => pickSiteLang({ url, stored, browser, open: true });

test("依次看：地址 lang → 上次选的 → 浏览器语言 → 英文", () => {
  assert.equal(open("ja", "en", ["zh-CN"]), "ja");
  assert.equal(open(null, "en", ["zh-CN"]), "en");
  assert.equal(open(null, null, ["ko-KR", "ja-JP", "en"]), "ja", "浏览器语言依次找第一个支持的");
  assert.equal(open(null, null, ["ko-KR", "th"]), "en", "中 / 日 / 英以外退回英文");
  assert.equal(open(null, null, []), "en");
});

test("zh-TW、zh-HK 归中文；写错的地址参数、存储值忽略", () => {
  assert.equal(open(null, null, ["zh-TW"]), "zh");
  assert.equal(open(null, null, ["zh_HK"]), "zh");
  assert.equal(open("JA", "fr", ["en-US"]), "en", "只认小写的 zh / ja / en");
  assert.equal(open("", 42, ["ja"]), "ja");
});

test("语言切换露出之前：只认地址和上次选的，其余一律中文（不看浏览器、不退英文）", () => {
  assert.equal(pickSiteLang({ url: null, stored: null, browser: ["ja-JP"], open: false }), "zh");
  assert.equal(pickSiteLang({ url: null, stored: null, browser: ["ko"], open: false }), "zh");
  assert.equal(pickSiteLang({ url: "en", stored: null, browser: [], open: false }), "en", "测试站可以用 ?lang= 预览");
  assert.equal(pickSiteLang({ url: null, stored: "ja", browser: [], open: false }), "ja");
});

test("客人界面语言的总开关收窄时退回中文", () => {
  GUEST_UI.languages = ["zh", "en"];
  assert.equal(open("ja", null, []), "zh");
  assert.equal(open(null, null, ["ja"]), "zh");
  assert.equal(open(null, null, ["ko"]), "en");
});

test("地址参数、html lang、Stripe locale", () => {
  assert.equal(langFromSearch("?lang=ja&step=2"), "ja");
  assert.equal(langFromSearch(""), null);
  assert.equal(isGuestLang("en"), true);
  assert.equal(isGuestLang("ko"), false);
  assert.deepEqual(HTML_LANG, { zh: "zh-Hans", ja: "ja", en: "en" });
  assert.deepEqual(STRIPE_LOCALE_OF, { zh: "zh", ja: "ja", en: "en" });
});

test("站内地址带上语言：已有的 lang 换掉，别的参数和 # 后面不动", () => {
  assert.equal(withSiteLang("/book/order#nzo_abc", "ja"), "/book/order?lang=ja#nzo_abc");
  assert.equal(withSiteLang("https://x.test/book?step=2", "en"), "https://x.test/book?step=2&lang=en");
  assert.equal(withSiteLang("/book?lang=zh&step=3#a", "ja"), "/book?lang=ja&step=3#a");
});
