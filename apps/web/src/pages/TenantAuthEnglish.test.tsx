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
import type { ReactNode } from "react";
import { PortalSession } from "../auth/PortalSession.tsx";
import { apiError, json, renderAt, resetBrowser, signIn, stubApiWith } from "../testing/harness.tsx";
import { openApp } from "../testing/order-center-fixtures.tsx";
import { HomePage } from "./HomePage.tsx";
import { OrderListPage } from "./orders/OrderPages.tsx";
import { DriverListPage, VehicleListPage } from "./fleet/FleetPages.tsx";
import { WebhookSettingsPage } from "./webhooks/WebhookPages.tsx";
import { AreaListPage } from "./areas/AreaListPage.tsx";
import { ProductListPage } from "./products/ProductListPage.tsx";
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

/* ───────────── 后台外壳和首页（M13-01、M13-03） ───────────── */

const stamps = { created_at: "2026-01-01T00:00:00.000Z", updated_at: "2026-01-01T00:00:00.000Z" };

function tenantShell(page: ReactNode) {
  return (
    <Route
      element={
        <TenantLangRoot>
          <PortalSession portal="tenant">
            <Outlet />
          </PortalSession>
        </TenantLangRoot>
      }
    >
      <Route path="/" element={page} />
    </Route>
  );
}

test("选了 English：首页（接口都失败时）、侧边栏菜单、顶栏一个汉字都没有；供应商自己的名称原样显示", async () => {
  localStorage.setItem(CONSOLE_LANG_STORAGE_KEY, "en");
  signIn("tenant");
  stubApiWith(({ method, url }) => {
    if (method === "GET" && url.pathname === "/tenant/v1/auth/me") {
      return json(200, { user: { id: "u1", email: "admin@supplier.example", name: "Taro Admin", role: "admin", status: "active", ...stamps }, tenant: { id: "t1", name: "Acme Cars", status: "suspended", suspension_reasons: ["document_expired"], observation_reasons: [], ...stamps }, permissions: [] });
    }
    return apiError(500, "INTERNAL", "服务器出错");
  });
  renderAt("/", tenantShell(<HomePage />));
  assert.ok(await screen.findByRole("heading", { level: 1, name: "Home" }));
  await screen.findByText("Acme Cars");
  await waitFor(() => assert.ok(screen.getAllByText("Counts could not be loaded").length > 0));
  assert.ok(screen.getByText(/Suspended\./));
  assert.doesNotMatch(visibleAndSpokenText(), HAN);
});

test("选了 English：订单列表（没有订单时）一个汉字都没有（M13-04）", async () => {
  localStorage.setItem(CONSOLE_LANG_STORAGE_KEY, "en");
  signIn("tenant");
  stubApiWith(({ method, url }) => {
    if (method === "GET" && url.pathname === "/tenant/v1/auth/me") {
      return json(200, { user: { id: "u1", email: "admin@supplier.example", name: "Taro Admin", role: "admin", status: "active", ...stamps }, tenant: { id: "t1", name: "Acme Cars", status: "active", ...stamps }, permissions: [] });
    }
    if (method === "GET" && url.pathname === "/tenant/v1/orders") return json(200, { items: [], next_cursor: null });
    return apiError(500, "INTERNAL", "服务器出错");
  });
  renderAt("/", tenantShell(<OrderListPage />));
  assert.ok(await screen.findByText("No matching orders"));
  assert.ok(screen.getByRole("heading", { level: 1, name: "Orders" }));
  assert.doesNotMatch(visibleAndSpokenText(), HAN);
});

test("选了 English：司机、车辆列表（还没有登记时）一个汉字都没有（M13-05）", async () => {
  for (const [page, path, heading, empty] of [[<DriverListPage />, "/tenant/v1/drivers", "Drivers", "No drivers yet"], [<VehicleListPage />, "/tenant/v1/vehicles", "Vehicles", "No vehicles yet"]] as const) {
    localStorage.setItem(CONSOLE_LANG_STORAGE_KEY, "en");
    signIn("tenant");
    stubApiWith(({ method, url }) => {
      if (method === "GET" && url.pathname === "/tenant/v1/auth/me") {
        return json(200, { user: { id: "u1", email: "admin@supplier.example", name: "Taro Admin", role: "admin", status: "active", ...stamps }, tenant: { id: "t1", name: "Acme Cars", status: "active", ...stamps }, permissions: [] });
      }
      if (method === "GET" && url.pathname === path) return json(200, { items: [], next_cursor: null });
      if (method === "GET" && url.pathname.endsWith("/vehicle-groups")) return json(200, []);
      return apiError(500, "INTERNAL", "服务器出错");
    });
    const { unmount } = renderAt("/", tenantShell(page));
    assert.ok(await screen.findByText(empty), heading);
    assert.ok(screen.getByRole("heading", { level: 1, name: heading }));
    assert.doesNotMatch(visibleAndSpokenText(), HAN, heading);
    unmount();
    resetBrowser();
  }
});

/** 后台页面的接口：auth/me 是管理员，`path` 回空列表，别的都失败（和订单、司机那几条一样） */
/** 还在加载的元素（没有就是空字符串）。断言里只放文字：把页面元素交给断言，失败时测试框架会去序列化整个页面，占满内存 */
const busyHtml = (): string => document.querySelector('[aria-busy="true"]')?.outerHTML.slice(0, 300) ?? "";

/** 页面上所有 h1 的文字 */
const h1Texts = (): string[] => [...document.querySelectorAll("h1")].map((node) => node.textContent ?? "");

/**
 * 在整个应用里打开 `path`（和中文的页面测试一样用 openApp：真实的路由和外壳），`api` 回空列表，别的接口都失败；
 * 等 h1 出来、加载结束后看页面上有没有汉字。
 */
async function expectEnglishPage(path: string, api: string, heading: string, body: Record<string, unknown> = { items: [], next_cursor: null }): Promise<void> {
  localStorage.setItem(CONSOLE_LANG_STORAGE_KEY, "en");
  openApp(path, "tenant", "admin", ({ method, url }) => {
    if (method === "GET" && url.pathname === "/tenant/v1/auth/me") {
      return json(200, { user: { id: "u1", email: "admin@supplier.example", name: "Taro Admin", role: "admin", status: "active", ...stamps }, tenant: { id: "t1", name: "Acme Cars", status: "active", ...stamps }, permissions: [], must_change_password: false, second_factor: { status: "verified", enrolled: true, enabled_at: stamps.created_at, required: true, recovery_codes_remaining: 10 } });
    }
    if (method === "GET" && url.pathname === api) return json(200, body);
    return apiError(500, "INTERNAL", "服务器出错");
  });
  // 只看 h1 的文字：按角色找（findByRole）找不到时要把整页的角色都列出来，页面大时又慢又占内存
  await waitFor(() => assert.ok(h1Texts().includes(heading), `${heading}: ${h1Texts().join(" / ")}`));
  await waitFor(() => assert.equal(busyHtml(), "", heading));
  assert.doesNotMatch(visibleAndSpokenText(), HAN, heading);
}

test("选了 English：工单列表（还没有工单时）一个汉字都没有（M13-06）", async () => {
  await expectEnglishPage("/tickets", "/tenant/v1/tickets", "Tickets");
});

test("选了 English：救援单（还没有时）一个汉字都没有（M13-06）", async () => {
  await expectEnglishPage("/rescue-offers", "/tenant/v1/rescue-offers", "Rescue offers");
});

test("选了 English：违约金与扣款（还没有时）一个汉字都没有（M13-06）", async () => {
  await expectEnglishPage("/deductions", "/tenant/v1/deductions", "Penalties and deductions");
});

test("选了 English：账单（还没有时）一个汉字都没有（M13-07）", async () => {
  await expectEnglishPage("/statements", "/tenant/v1/statements", "Statements");
});

test("选了 English：收款账户（还没有时）一个汉字都没有（M13-07）", async () => {
  await expectEnglishPage("/statements/payout-accounts", "/tenant/v1/payout-accounts", "Payout accounts", { items: [], truncated: false });
});

test("选了 English：调度对接（Webhook）还没设置时一个汉字都没有（M13-08）", async () => {
  localStorage.setItem(CONSOLE_LANG_STORAGE_KEY, "en");
  signIn("tenant");
  stubApiWith(({ method, url }) => {
    if (method === "GET" && url.pathname === "/tenant/v1/auth/me") {
      return json(200, { user: { id: "u1", email: "admin@supplier.example", name: "Taro Admin", role: "admin", status: "active", ...stamps }, tenant: { id: "t1", name: "Acme Cars", status: "active", ...stamps }, permissions: [] });
    }
    if (method === "GET" && url.pathname.endsWith("/webhooks/deliveries")) return json(200, { items: [], next_cursor: null });
    if (method === "GET" && url.pathname.endsWith("/webhooks")) {
      return json(200, { webhook: null, encryption_configured: true, events: [{ event: "order.confirmed", name: "新订单（客人付款后自动确认）" }, { event: "payout.paid", name: "账单已付款（银行流水号已回填）" }], rules: { timeout_ms: 5000, max_attempts: 8, retry_delays_seconds: [60, 300, 1800, 7200], signature_tolerance_seconds: 300 } });
    }
    return apiError(500, "INTERNAL", "服务器出错");
  });
  renderAt("/", tenantShell(<WebhookSettingsPage />));
  await waitFor(() => assert.ok(h1Texts().includes("Dispatch integration (webhook)"), h1Texts().join(" / ")));
  assert.ok(await screen.findByText("Statement paid (bank reference filled in)"));
  await waitFor(() => assert.equal(busyHtml(), ""));
  assert.doesNotMatch(visibleAndSpokenText(), HAN);
});

test("选了 English：区域列表（还没有区域时）一个汉字都没有（M13-09）", async () => {
  localStorage.setItem(CONSOLE_LANG_STORAGE_KEY, "en");
  signIn("tenant");
  stubApiWith(({ method, url }) => {
    if (method === "GET" && url.pathname === "/tenant/v1/auth/me") {
      return json(200, { user: { id: "u1", email: "admin@supplier.example", name: "Taro Admin", role: "admin", status: "active", ...stamps }, tenant: { id: "t1", name: "Acme Cars", status: "active", ...stamps }, permissions: [] });
    }
    if (method === "GET" && url.pathname.endsWith("/master/cities")) return json(200, []);
    if (method === "GET") return json(200, { items: [], next_cursor: null, total: 0 });
    return apiError(500, "INTERNAL", "服务器出错");
  });
  renderAt("/", tenantShell(<AreaListPage />));
  await waitFor(() => assert.ok(h1Texts().includes("Areas"), h1Texts().join(" / ")));
  assert.ok(await screen.findByText("No areas yet"));
  assert.doesNotMatch(visibleAndSpokenText(), HAN);
});

test("选了 English：商品列表（还没有区域时）一个汉字都没有（M13-10）", async () => {
  localStorage.setItem(CONSOLE_LANG_STORAGE_KEY, "en");
  signIn("tenant");
  stubApiWith(({ method, url }) => {
    if (method === "GET" && url.pathname === "/tenant/v1/auth/me") {
      return json(200, { user: { id: "u1", email: "admin@supplier.example", name: "Taro Admin", role: "admin", status: "active", ...stamps }, tenant: { id: "t1", name: "Acme Cars", status: "active", ...stamps }, permissions: [] });
    }
    if (method === "GET" && (url.pathname.endsWith("/master/cities") || url.pathname.endsWith("/brands"))) return json(200, []);
    if (method === "GET" && url.pathname.endsWith("/dashboard/summary")) return json(200, { areas: { active: 0, disabled: 0 } });
    if (method === "GET") return json(200, { items: [], next_cursor: null, total: 0 });
    return apiError(500, "INTERNAL", "服务器出错");
  });
  renderAt("/", tenantShell(<ProductListPage />));
  await waitFor(() => assert.ok(h1Texts().includes("Products"), h1Texts().join(" / ")));
  assert.ok(await screen.findByText("Create an area before products"));
  assert.doesNotMatch(visibleAndSpokenText(), HAN);
});

test("选了 English：价格规则总览（有一个商品）一个汉字都没有，城市名取英文（M13-14）", async () => {
  const item = { product_id: "p1", code: "PRD-1", status: "published", category: "charter", title: { en: "Tokyo charter" }, city: { id: "c1", name: { zh: "东京", en: "Tokyo" } }, coverage: { total: 2, missing: 1 }, inventory_mode: "limited", no_inventory_ahead: true, price_rule_count: 3, has_active_price: true, active_price_rule_count: 2, enabled_adjust_rule_count: 1 };
  await expectEnglishPage("/price-rules", "/tenant/v1/price-overview", "Price rules", { products_with_price: 1, products_without_price: 0, published_without_price: 0, published_without_inventory: 1, items: [item] });
  assert.ok(screen.getByText("Tokyo"));
  assert.ok(screen.getByText("1 of 2 combinations have no price"));
});

test("选了 English：找不到的页面一个汉字都没有（M13-14）", async () => {
  await expectEnglishPage("/no-such-page", "/tenant/v1/none", "Page not found");
});
