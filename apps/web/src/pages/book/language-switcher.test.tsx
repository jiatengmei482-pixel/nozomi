/**
 * 官网顶栏的语言切换（M11-04 第 7 个 PR，ADR 0113）：右上角写当前语言的名字，点开是「中文 / 日本語 / English」；
 * 选了以后页面换成那种语言、`<html lang>` 跟着换、记住选择、地址里的 `?lang=` 换成新语言，路径和 `#` 后面不动。
 * 没选过、地址里也没有时按浏览器语言（中 / 日 / 英以外的退回英文，zh-TW 归中文）。接口用测试替身。
 */
import { afterEach, test } from "node:test";
import assert from "node:assert/strict";
import { cleanup, render, screen, within } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { MemoryRouter, useLocation } from "react-router";
import { App } from "../../App.tsx";
import type { SiteCity, SiteConfig } from "../../api/site.ts";
import { SITE_LANG_STORAGE_KEY } from "../../lib/site-lang-store.ts";
import { json, resetBrowser, stubApiWith } from "../../testing/harness.tsx";

const SLOW = { timeout: 3000 };
const config: SiteConfig = { open: true, currency: "JPY", payments: null, support_phone: null, support_whatsapp: null, address_search: true, page_width: "standard", map_tiles: null };
const city: SiteCity = { id: "11111111-1111-4111-8111-111111111111", code: "CTY-JP-TYO", name: { zh: "东京", ja: "東京", en: "Tokyo" }, timezone: "Asia/Tokyo", country_code: "JP", center: { lat: 35.6895, lng: 139.6917 }, categories: ["airport_transfer", "point_to_point", "charter"] };

/** 测试里换浏览器语言，测完换回 */
let restoreLanguages: (() => void) | null = null;
function browserLanguages(languages: string[]): void {
  const before = Object.getOwnPropertyDescriptor(navigator, "languages");
  Object.defineProperty(navigator, "languages", { configurable: true, get: () => languages });
  restoreLanguages = () => {
    if (before === undefined) delete (navigator as { languages?: unknown }).languages;
    else Object.defineProperty(navigator, "languages", before);
  };
}

afterEach(() => {
  restoreLanguages?.();
  restoreLanguages = null;
  cleanup();
  resetBrowser();
});

/** 当前地址（路径 + 查询 + #），切换后核对 */
function Where() {
  const { pathname, search, hash } = useLocation();
  return <output data-testid="where">{`${pathname}${search}${hash}`}</output>;
}

function open(at: string): void {
  stubApiWith((call) => {
    const path = call.url.pathname;
    if (path === "/site/v1/config") return json(200, config);
    if (path === "/site/v1/cities") return json(200, { items: [city] });
    return null;
  });
  render(
    <MemoryRouter initialEntries={[at]}>
      <App />
      <Where />
    </MemoryRouter>,
  );
}

const where = (): string => screen.getByTestId("where").textContent ?? "";

test("右上角写当前语言；选日本語：页面换日文、<html lang> 是 ja、记住选择、地址带 ?lang=ja；再换 English 同样", async () => {
  browserLanguages(["zh-CN"]);
  open("/book");
  const actor = userEvent.setup();
  assert.ok(await screen.findByRole("heading", { level: 1, name: "预订用车" }, SLOW));
  const header = screen.getByRole("banner");
  const button = within(header).getByRole("button", { name: "语言：中文" });
  assert.deepEqual([button.querySelector("span[lang]")?.textContent, button.querySelector("span[lang]")?.getAttribute("lang")], ["中文", "zh-Hans"], "按钮上写当前语言的名字，按那种语言标 lang");

  await actor.click(button);
  const items = within(screen.getByRole("menu")).getAllByRole("menuitemradio");
  assert.deepEqual(items.map((item) => [item.textContent, item.getAttribute("lang"), item.getAttribute("aria-checked")]), [
    ["中文", "zh-Hans", "true"],
    ["日本語", "ja", "false"],
    ["English", "en", "false"],
  ]);
  await actor.click(screen.getByRole("menuitemradio", { name: "日本語" }));
  assert.ok(await screen.findByRole("heading", { level: 1, name: "配車を予約" }, SLOW));
  assert.equal(document.documentElement.lang, "ja");
  assert.equal(localStorage.getItem(SITE_LANG_STORAGE_KEY), "ja");
  assert.equal(where(), "/book?lang=ja");
  assert.ok(within(header).getByRole("button", { name: "言語：日本語" }));

  await actor.click(within(header).getByRole("button", { name: "言語：日本語" }));
  await actor.click(screen.getByRole("menuitemradio", { name: "English" }));
  assert.ok(await screen.findByRole("heading", { level: 1, name: "Book a ride" }, SLOW));
  assert.equal(document.documentElement.lang, "en");
  assert.equal(localStorage.getItem(SITE_LANG_STORAGE_KEY), "en");
  assert.equal(where(), "/book?lang=en");
});

test("地址里已有别的参数和 # 后面的内容（订单页的令牌）：切换只换 lang，其余原样", async () => {
  browserLanguages(["zh-CN"]);
  open("/book?lang=ja&tab=charter#keep-this");
  const actor = userEvent.setup();
  const button = await within(await screen.findByRole("banner", undefined, SLOW)).findByRole("button", { name: "言語：日本語" }, SLOW);
  await actor.click(button);
  await actor.click(screen.getByRole("menuitemradio", { name: "中文" }));
  assert.ok(await screen.findByRole("button", { name: "语言：中文" }, SLOW));
  assert.equal(where(), "/book?lang=zh&tab=charter#keep-this");
  assert.equal(document.documentElement.lang, "zh-Hans");
});

test("没选过、地址里也没有：按浏览器语言；中 / 日 / 英以外退回英文，zh-TW 归中文；记住的选择比浏览器语言优先", async (t) => {
  for (const [languages, button] of [
    [["ja-JP", "en"], "言語：日本語"],
    [["ko-KR", "th"], "Language: English"],
    [["zh-TW"], "语言：中文"],
    [["fr-FR", "ja"], "言語：日本語"],
  ] as const) {
    await t.test(languages.join(","), async () => {
      browserLanguages([...languages]);
      open("/book");
      assert.ok(await within(await screen.findByRole("banner", undefined, SLOW)).findByRole("button", { name: button }, SLOW));
      restoreLanguages?.();
      restoreLanguages = null;
      cleanup();
      resetBrowser();
    });
  }
  browserLanguages(["ja-JP"]);
  localStorage.setItem(SITE_LANG_STORAGE_KEY, "en");
  open("/book");
  assert.ok(await within(await screen.findByRole("banner", undefined, SLOW)).findByRole("button", { name: "Language: English" }, SLOW));
});
