/**
 * 供应商后台的登录、设密码页选 English 时（M13-02，ADR 0120）：看得到的文字和读屏文字里没有汉字；
 * 语言切换在登录页右上角，切换后马上变、刷新后还记得；运营后台登录页没有语言切换。
 */
import { afterEach, test } from "node:test";
import assert from "node:assert/strict";
import { screen, waitFor } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { Outlet, Route } from "react-router";
import { CONSOLE_LANG_STORAGE_KEY } from "../lib/console-lang-store.ts";
import { TenantLangRoot } from "../lib/console-lang-context.tsx";
import { renderAt, resetBrowser } from "../testing/harness.tsx";
import { LoginPage } from "./LoginPage.tsx";
import { SetPasswordPage } from "./SetPasswordPage.tsx";

afterEach(resetBrowser);

const HAN = /[㐀-鿿]/u;

const ROUTES = (
  <>
    <Route
      element={
        <TenantLangRoot>
          <Outlet />
        </TenantLangRoot>
      }
    >
      <Route path="/login" element={<LoginPage key="tenant" portal="tenant" />} />
      <Route path="/accept-invite" element={<SetPasswordPage portal="tenant" kind="invite" />} />
      <Route path="/reset-password" element={<SetPasswordPage portal="tenant" kind="reset" />} />
    </Route>
    <Route path="/platform/login" element={<LoginPage key="platform" portal="platform" />} />
  </>
);

/** 页面上看得到的文字，加上读屏读的 aria-label、title、按钮名 */
function visibleAndSpokenText(): string {
  const labels = [...document.body.querySelectorAll("[aria-label], [title]")].map((element) => `${element.getAttribute("aria-label") ?? ""} ${element.getAttribute("title") ?? ""}`);
  return `${document.body.textContent ?? ""} ${labels.join(" ")} ${document.title}`;
}

test("选了 English：供应商后台登录页一个汉字都没有，<html lang> 是 en", async () => {
  localStorage.setItem(CONSOLE_LANG_STORAGE_KEY, "en");
  renderAt("/login", ROUTES);
  assert.equal(screen.getByRole("heading", { level: 1 }).textContent, "Supplier console");
  assert.ok(screen.getByLabelText("Email"));
  assert.ok(screen.getByLabelText("Password"));
  assert.ok(screen.getByRole("button", { name: "Sign in" }));
  await waitFor(() => assert.equal(document.documentElement.lang, "en"));
  assert.doesNotMatch(visibleAndSpokenText(), HAN);
});

test("选了 English：填错时的提示也是英文", async () => {
  localStorage.setItem(CONSOLE_LANG_STORAGE_KEY, "en");
  renderAt("/login", ROUTES);
  await userEvent.setup().click(screen.getByRole("button", { name: "Sign in" }));
  assert.ok(await screen.findByText("Enter your email"));
  assert.doesNotMatch(visibleAndSpokenText(), HAN);
});

test("登录页右上角切换语言：中文 → English 马上变，并记在浏览器里", async () => {
  renderAt("/login", ROUTES);
  assert.equal(screen.getByRole("heading", { level: 1 }).textContent, "供应商后台");
  const user = userEvent.setup();
  await user.click(screen.getByRole("button", { name: "界面语言" }));
  await user.click(screen.getByRole("menuitemradio", { name: "English" }));
  await waitFor(() => assert.equal(screen.getByRole("heading", { level: 1 }).textContent, "Supplier console"));
  assert.equal(localStorage.getItem(CONSOLE_LANG_STORAGE_KEY), "en");
});

test("运营后台登录页没有语言切换，即使浏览器里存着 English 也是中文", () => {
  localStorage.setItem(CONSOLE_LANG_STORAGE_KEY, "en");
  renderAt("/platform/login", ROUTES);
  assert.equal(screen.getByRole("heading", { level: 1 }).textContent, "运营后台");
  assert.equal(screen.queryByRole("button", { name: /界面语言|Language/ }), null);
});

test("选了 English：邀请链接、重置链接失效时的页面也没有汉字", () => {
  localStorage.setItem(CONSOLE_LANG_STORAGE_KEY, "en");
  for (const path of ["/accept-invite", "/reset-password"]) {
    const { unmount } = renderAt(path, ROUTES);
    assert.ok(screen.getByRole("link", { name: "Go to sign in" }), path);
    assert.doesNotMatch(visibleAndSpokenText(), HAN, path);
    unmount();
  }
});
