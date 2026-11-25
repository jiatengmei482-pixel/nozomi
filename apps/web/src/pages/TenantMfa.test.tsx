/** 供应商账号的两步验证（M12-02，ADR 0111）的组件测试：登录第二步、「账号安全」、提交收款账户和改密码要动态码、运营后台的账号状态和重置。接口用测试替身。 */
import { afterEach, test } from "node:test";
import assert from "node:assert/strict";
import { screen, waitFor, within } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { Outlet, Route } from "react-router";
import { PortalSession } from "../auth/PortalSession.tsx";
import { FAR_FUTURE, apiError, assertAbsent, json, renderAt, resetBrowser, signIn, stubApi } from "../testing/harness.tsx";
import { ChangePasswordPage } from "./ChangePasswordPage.tsx";
import { LoginPage } from "./LoginPage.tsx";
import { TenantAccountSecurityPage } from "./TenantAccountSecurityPage.tsx";
import { TenantPayoutAccountsPage } from "./statements/TenantPayoutAccountsPage.tsx";
import { TenantAccountsMfaSection } from "./platform/TenantAccountsMfaSection.tsx";

afterEach(resetBrowser);

const ROUTES = (
  <>
    <Route path="/login" element={<LoginPage portal="tenant" />} />
    <Route
      element={
        <PortalSession portal="tenant">
          <Outlet />
        </PortalSession>
      }
    >
      <Route path="/target" element={<p>要去的页面</p>} />
      <Route path="/account/password" element={<ChangePasswordPage />} />
      <Route path="/account/security" element={<TenantAccountSecurityPage />} />
      <Route path="/statements/payout-accounts" element={<TenantPayoutAccountsPage />} />
    </Route>
  </>
);

const stamps = { created_at: "2026-01-01T00:00:00.000Z", updated_at: "2026-01-01T00:00:00.000Z" };
const user = { id: "u1", email: "admin@fleet.example", name: "车队管理员", role: "admin", status: "active", ...stamps };
const tenant = { id: "t1", name: "测试车队", status: "active", suspended_from: null, suspension_reasons: [], suspended_at: null, observation_reasons: [], observation_since: null, signed_at: null, trial_started_at: null, activated_at: null, terminated_at: null, score: null, is_test_tenant: false, version: 1, ...stamps };
const PERMISSIONS = ["company.read", "company.manage", "user.read", "user.manage"];
const factorOf = (status: string, enrolled: boolean, required: boolean) => ({ status, enrolled, enabled_at: enrolled ? "2026-11-01T00:00:00.000Z" : null, required, recovery_codes_remaining: enrolled && (status === "verified" || status === "not_enrolled") ? 10 : null });
const me = (status: string, enrolled: boolean, required: boolean) => () => json(200, { user, tenant, permissions: PERMISSIONS, must_change_password: false, second_factor: factorOf(status, enrolled, required) });
const CODES = Array.from({ length: 10 }, (_, i) => `abcd-efgh-jkmn-pq${String.fromCharCode(97 + i)}${String.fromCharCode(98 + i)}`);

test("已填收款账户的供应商：密码对了先绑定（文案说明为什么），绑定、保存恢复码后才进要去的页面", async () => {
  let enrolled = false;
  stubApi({
    "POST /tenant/v1/auth/login": () => json(200, { access_token: "pending", token_type: "Bearer", expires_at: FAR_FUTURE, user, tenant, must_change_password: false, second_factor: { status: "enrollment_required" } }),
    "GET /tenant/v1/auth/me": () => (enrolled ? me("verified", true, true)() : me("enrollment_required", false, true)()),
    "POST /tenant/v1/auth/mfa/enrollment": () => json(200, { secret: "JBSWY3DPEHPK3PXPJBSWY3DPEHPK3PXP", otpauth_uri: "otpauth://totp/NOZOMI:admin@fleet.example?secret=JBSWY3DPEHPK3PXPJBSWY3DPEHPK3PXP", expires_at: FAR_FUTURE }),
    "POST /tenant/v1/auth/mfa/enrollment/confirm": () => {
      enrolled = true;
      return json(200, { user, must_change_password: false, second_factor: { status: "verified", method: "enrollment", recovery_codes_remaining: 10 }, recovery_codes: CODES });
    },
  });
  renderAt({ pathname: "/login", state: { from: "/target" } }, ROUTES);
  const actor = userEvent.setup();
  await actor.type(screen.getByLabelText("邮箱"), "admin@fleet.example");
  await actor.type(screen.getByLabelText("密码"), "Quiet-Harbor-2026");
  await actor.click(screen.getByRole("button", { name: "登录" }));
  assert.ok(await screen.findByRole("heading", { level: 1, name: "绑定两步验证" }));
  assert.ok(await screen.findByText(/你们已经在平台填了收款账户/));
  assert.ok(screen.getByText(/NOZOMI 供应商后台/));
  assertAbsent(screen.queryByText("要去的页面"));
  await actor.type(screen.getByLabelText("动态码"), "123456");
  await actor.click(screen.getByRole("button", { name: "完成绑定" }));
  assert.ok(await screen.findByRole("list", { name: "恢复码" }));
  await actor.click(screen.getByLabelText("我已经把恢复码存好了"));
  await actor.click(screen.getByRole("button", { name: "继续" }));
  assert.ok(await screen.findByText("要去的页面"));
});

test("账号安全：不强制时可以开启、开启后可以关闭（要输动态码）；强制时没有「关闭」", async () => {
  let enrolled = false;
  const calls = stubApi({
    "GET /tenant/v1/auth/me": () => (enrolled ? me("verified", true, false)() : me("not_enrolled", false, false)()),
    "POST /tenant/v1/auth/mfa/enrollment": () => json(200, { secret: "JBSWY3DPEHPK3PXPJBSWY3DPEHPK3PXP", otpauth_uri: "otpauth://totp/x", expires_at: FAR_FUTURE }),
    "POST /tenant/v1/auth/mfa/enrollment/confirm": () => {
      enrolled = true;
      return json(200, { user, must_change_password: false, second_factor: { status: "verified", method: "enrollment", recovery_codes_remaining: 10 }, recovery_codes: CODES });
    },
    "POST /tenant/v1/auth/mfa/disable": () => {
      enrolled = false;
      return new Response(null, { status: 204 });
    },
  });
  signIn("tenant");
  renderAt("/account/security", ROUTES);
  const actor = userEvent.setup();
  assert.ok(await screen.findByText("未开启"));
  await actor.click(screen.getByRole("button", { name: "开启两步验证" }));
  const enroll = await screen.findByRole("dialog", { name: "绑定验证器" });
  await actor.type(within(enroll).getByLabelText("动态码"), "123456");
  await actor.click(within(enroll).getByRole("button", { name: "完成绑定" }));
  const codes = await screen.findByRole("dialog", { name: "恢复码" });
  await actor.click(within(codes).getByLabelText("我已经把恢复码存好了"));
  await actor.click(within(codes).getByRole("button", { name: "完成" }));
  assert.ok(await screen.findByText("已开启"));

  await actor.click(screen.getByRole("button", { name: "关闭两步验证" }));
  const confirm = await screen.findByRole("dialog", { name: "关闭两步验证：先确认是你本人" });
  await actor.type(within(confirm).getByLabelText("动态码"), "654321");
  await actor.click(within(confirm).getByRole("button", { name: "确认" }));
  assert.ok(await screen.findByText("未开启"));
  const disable = calls.find((call) => call.method === "POST" && call.path === "/tenant/v1/auth/mfa/disable");
  assert.deepEqual(disable?.body, { code: "654321" });
});

test("账号安全：强制的供应商只有换手机、重新生成恢复码，没有关闭", async () => {
  stubApi({ "GET /tenant/v1/auth/me": me("verified", true, true) });
  signIn("tenant");
  renderAt("/account/security", ROUTES);
  assert.ok(await screen.findByText(/不能关闭/));
  assert.ok(screen.getByRole("button", { name: "换手机（重新绑定验证器）" }));
  assertAbsent(screen.queryByRole("button", { name: "关闭两步验证" }));
});

test("提交收款账户：没开启两步验证的先去开启（不显示动态码，按钮去账号安全）；开启了的要输入动态码，不再要密码", async () => {
  stubApi({
    "GET /tenant/v1/auth/me": me("not_enrolled", false, false),
    "GET /tenant/v1/payout-accounts": () => json(200, { items: [], truncated: false }),
  });
  signIn("tenant");
  renderAt("/statements/payout-accounts", ROUTES);
  const actor = userEvent.setup();
  await actor.click(await screen.findByRole("button", { name: "提交收款账户" }));
  const dialog = await screen.findByRole("dialog", { name: "提交收款账户" });
  assert.ok(await within(dialog).findByText("提交收款账户之前，要先开启两步验证。"));
  assert.equal(within(dialog).getByRole("link", { name: "去开启两步验证" }).getAttribute("href"), "/account/security");
  assertAbsent(within(dialog).queryByLabelText(/两步验证动态码/));
  assertAbsent(within(dialog).queryByLabelText(/当前登录密码/));
});

test("提交收款账户：开启了的输入动态码一起提交；动态码不对时标在动态码这一格", async () => {
  let attempts = 0;
  const calls = stubApi({
    "GET /tenant/v1/auth/me": me("verified", true, true),
    "GET /tenant/v1/payout-accounts": () => json(200, { items: [], truncated: false }),
    "POST /tenant/v1/payout-accounts": () => {
      attempts += 1;
      return attempts === 1 ? apiError(400, "MFA_CODE_INVALID", "动态码或恢复码不正确") : json(201, { account: { id: "a1" } });
    },
  });
  signIn("tenant");
  renderAt("/statements/payout-accounts", ROUTES);
  const actor = userEvent.setup();
  await actor.click(await screen.findByRole("button", { name: "提交收款账户" }));
  const dialog = await screen.findByRole("dialog", { name: "提交收款账户" });
  await actor.selectOptions(within(dialog).getByLabelText(/币种/), "JPY");
  await actor.type(within(dialog).getByLabelText(/收款人名称/), "Fictional Transport KK");
  await actor.type(within(dialog).getByLabelText(/收款人地址/), "1-1 Example Dori Testville");
  await actor.type(within(dialog).getByLabelText(/银行名称/), "Fictional Bank");
  await actor.type(within(dialog).getByLabelText(/银行地址/), "2 Sample Street Testville");
  await actor.type(within(dialog).getByLabelText(/SWIFT/), "FAKEJPJT");
  await actor.type(within(dialog).getByRole("textbox", { name: /^银行账号/ }), "00112233");
  await actor.type(await within(dialog).findByLabelText(/两步验证动态码/), "111111");
  await actor.click(within(dialog).getByRole("button", { name: "提交审核" }));
  assert.ok(await within(dialog).findByText(/动态码或恢复码不对/));
  await actor.type(within(dialog).getByLabelText(/两步验证动态码/), "222222");
  await actor.click(within(dialog).getByRole("button", { name: "提交审核" }));
  await waitFor(() => assertAbsent(screen.queryByRole("dialog", { name: "提交收款账户" })));
  const posts = calls.filter((call) => call.method === "POST" && call.path === "/tenant/v1/payout-accounts");
  assert.equal((posts[1]?.body as Record<string, unknown>)["code"], "222222");
  assert.ok(!("current_password" in (posts[1]?.body as Record<string, unknown>)));
});

test("改密码：开启了两步验证的供应商账号多一格动态码，一起提交", async () => {
  const calls = stubApi({
    "GET /tenant/v1/auth/me": me("verified", true, false),
    "POST /tenant/v1/auth/change-password": () => new Response(null, { status: 204 }),
  });
  signIn("tenant");
  renderAt("/account/password", ROUTES);
  const actor = userEvent.setup();
  const code = await screen.findByLabelText(/两步验证动态码/);
  await actor.type(screen.getByLabelText("当前密码"), "Quiet-Harbor-2026");
  await actor.type(screen.getByLabelText("新密码"), "Brand-New-Lantern-2027");
  await actor.type(screen.getByLabelText("再输入一次新密码"), "Brand-New-Lantern-2027");
  await actor.type(code, "123456");
  await actor.click(screen.getByRole("button", { name: "保存新密码" }));
  assert.ok(await screen.findByText(/密码已修改/));
  const change = calls.find((call) => call.method === "POST" && call.path === "/tenant/v1/auth/change-password");
  assert.deepEqual(change?.body, { current_password: "Quiet-Harbor-2026", new_password: "Brand-New-Lantern-2027", code: "123456" });
});

test("运营后台供应商详情：看得到每个账号是否开启两步验证；已开启的可以发起重置（提交审核）", async () => {
  const calls = stubApi({
    "GET /platform/v1/auth/me": () => json(200, { user: { id: "p1", email: "ops@platform.example", name: "运营", role: "super_admin", role_name: "超级管理员", status: "active", ...stamps }, permissions: ["tenant.read", "tenant.edit"], data_scope: { city_ids: null, channel_ids: null }, must_change_password: false, second_factor: { status: "verified", enabled_at: null, recovery_codes_remaining: 10 } }),
    "GET /platform/v1/tenants/t1/accounts": () =>
      json(200, {
        mfa_required: true,
        items: [
          { id: "u1", email: "admin@fleet.example", name: "车队管理员", role: "admin", status: "active", mfa_enabled: true, mfa_enabled_at: "2026-11-01T00:00:00.000Z", recovery_codes_remaining: 8 },
          { id: "u2", email: "dispatch@fleet.example", name: "调度员", role: "dispatch", status: "active", mfa_enabled: false, mfa_enabled_at: null, recovery_codes_remaining: null },
        ],
      }),
    "POST /platform/v1/tenants/t1/accounts/u1/mfa-reset": () => json(202, { approval: { id: "ap1" } }),
  });
  signIn("platform");
  renderAt(
    "/platform/tenants/t1",
    <Route
      element={
        <PortalSession portal="platform">
          <Outlet />
        </PortalSession>
      }
    >
      <Route path="/platform/tenants/t1" element={<TenantAccountsMfaSection tenant={tenant as never} />} />
    </Route>,
  );
  const actor = userEvent.setup();
  assert.ok(await screen.findByText(/所有账号都必须开启两步验证/));
  assert.ok((await screen.findAllByText("调度员")).length > 0);
  assert.ok(screen.getAllByText(/剩 8 个恢复码/).length > 0);
  const buttons = screen.getAllByRole("button", { name: "重置两步验证" });
  await actor.click(buttons[0] as HTMLElement);
  const dialog = await screen.findByRole("dialog", { name: "重置「车队管理员」的两步验证" });
  await actor.type(within(dialog).getByLabelText(/说明/), "电话核对过本人");
  await actor.click(within(dialog).getByRole("button", { name: "提交审核" }));
  await waitFor(() => assertAbsent(screen.queryByRole("dialog", { name: "重置「车队管理员」的两步验证" })));
  const reset = calls.find((call) => call.method === "POST" && call.path === "/platform/v1/tenants/t1/accounts/u1/mfa-reset");
  assert.deepEqual(reset?.body, { request_note: "电话核对过本人" });
});
