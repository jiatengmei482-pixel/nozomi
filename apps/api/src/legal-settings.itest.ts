/**
 * 法律页的公开数据（M9E-24，ADR 0107；ADR 0118 收窄）。经真实接口、真实 PostgreSQL。
 *
 * 覆盖：官网公开读（以前存的待补项原样带上、实时的取消政策）；待补项不再管开不开放预订（正式环境没填也开放）；
 * /health 不再报 legal；运营后台改待补项的接口已去掉；租户碰不到（接口和数据库两层）。
 * 测试数据全在本文件里构造，随测试 schema 一起删除。
 */
import { after, before, test } from "node:test";
import assert from "node:assert/strict";
import { DEFAULT_CANCELLATION_POLICY, LEGAL_FIELD_KEYS } from "@nozomi/domain";
import { withTenantTx } from "./db/context.ts";
import { deniedByDatabase } from "./testing/db.ts";
import { type TestApi, createTestApi } from "./testing/api.ts";
import { type Market, addStaff, buildMarket, newChannel, ok, salesCredentials } from "./testing/market.ts";
import { assertMatchesOpenApi } from "./testing/openapi.ts";
import { FakePaymentProvider } from "./testing/payments.ts";
import { type SiteApi, siteApi } from "./testing/site.ts";

let api: TestApi;
let m: Market;
let clientId: string;
let staging: SiteApi;
let production: SiteApi;

let ipSeq = 0;
const nextIp = (): string => `10.83.${Math.floor(++ipSeq / 200)}.${ipSeq % 200}`;

const EMPTY = Object.fromEntries(LEGAL_FIELD_KEYS.map((key) => [key, null]));

/** 测试站、正式环境不许改的接口地址（只给本机和 CI 的测试用）清空 */
const DEPLOYED = { GOOGLE_MAPS_ROUTES_URL: "", GOOGLE_PLACES_SEARCH_URL: "", GOOGLE_PLACES_AUTOCOMPLETE_URL: "", GOOGLE_PLACE_DETAILS_URL: "", GOOGLE_GEOCODE_URL: "", GOOGLE_STATIC_MAPS_URL: "", STRIPE_API_URL: "", FX_SOURCE_URL: "https://fx.example.com/v6/latest/USD" };

const PRODUCTION_ENV = {
  ...DEPLOYED,
  APP_ENV: "production",
  AUTH_JWT_SECRET: "p".repeat(64),
  STRIPE_SECRET_KEY: "",
  STRIPE_PUBLISHABLE_KEY: "",
  STRIPE_WEBHOOK_SECRET: "",
};

before(async () => {
  api = await createTestApi();
  m = await buildMarket(api);
  const channel = await newChannel(api, m.staff.cm1.token, { name: "NOZOMI 官网" });
  clientId = (await salesCredentials(api, m, channel.id)).clientId;
  staging = await siteApi(api, clientId, new FakePaymentProvider(), { ...DEPLOYED, APP_ENV: "staging" });
  production = await siteApi(api, clientId, new FakePaymentProvider(), PRODUCTION_ENV);
});
after(async () => {
  await staging.close();
  await production.close();
  await api.close();
});

test("没存过待补项：官网公开读到全是 null、未填齐、默认取消政策；测试站、正式环境都照常开放预订（ADR 0118）", async () => {
  const pub = await staging.call("GET", "/site/v1/legal", { ip: nextIp() });
  assert.equal(pub.status, 200, pub.text);
  assertMatchesOpenApi("GET", "/site/v1/legal", pub);
  assert.deepEqual(pub.body.fields, EMPTY);
  assert.equal(pub.body.complete, false);
  assert.equal(pub.body.cancellation_policy.version, 0);
  assert.deepEqual(
    pub.body.cancellation_policy.rules,
    DEFAULT_CANCELLATION_POLICY.map((rule) => ({ category: rule.category, level: rule.level, tiers: rule.tiers.map((tier) => ({ min_hours_before: tier.minHoursBefore, fee_bp: tier.feeBp })) })),
  );

  assert.equal((await staging.call("GET", "/site/v1/config", { ip: nextIp() })).body.open, true);
  assert.equal((await production.call("GET", "/site/v1/config", { ip: nextIp() })).body.open, true, "正式环境不再因为待补项没填而不开放");
  assert.equal((await production.call("GET", "/site/v1/cities", { ip: nextIp() })).status, 200);
  assert.equal((await production.call("GET", "/site/v1/legal", { ip: nextIp() })).status, 200);
});

test("/health 不再报 legal；正式环境 status 照常是 ok", async () => {
  const local = await api.call("GET", "/health");
  assert.equal(local.status, 200, local.text);
  assertMatchesOpenApi("GET", "/health", local);
  assert.equal("legal" in local.body, false);
  const prod = await production.call("GET", "/health");
  assert.equal(prod.body.status, "ok");
  assert.equal("legal" in prod.body, false);
});

test("运营后台改待补项的接口已去掉：超级管理员读、改都是 404，不写库、不写审计", async () => {
  assert.equal((await api.call("GET", "/platform/v1/legal-settings", { token: m.root })).status, 404);
  assert.equal((await api.call("PUT", "/platform/v1/legal-settings", { token: m.root, body: { fields: EMPTY } })).status, 404);
  assert.ok(!api.app.registeredRoutes.some((route) => route.path === "/platform/v1/legal-settings"));
  assert.equal((await api.db.owner.query("select count(*)::int as n from site_legal_settings")).rows[0].n, 0);
  assert.equal((await api.db.owner.query("select count(*)::int as n from audit_logs where resource = 'site_legal_settings'")).rows[0].n, 0);
});

test("以前存过的待补项原样留着、官网照样读到；没填齐也不影响开放", async () => {
  const user = (await api.db.owner.query<{ id: string }>("select id from platform_users order by created_at limit 1")).rows[0];
  const stored = { ...EMPTY, seller_name: "テスト販売事業者", contact_email: "legal@example.test" };
  await api.db.owner.query("insert into site_legal_settings (id, fields, version, updated_at, updated_by) values (true, $1::jsonb, 1, now(), $2)", [JSON.stringify(stored), user?.id]);
  const pub = await ok(staging.call("GET", "/site/v1/legal", { ip: nextIp() }));
  assert.deepEqual(pub.fields, stored);
  assert.equal(pub.complete, false);
  assert.equal((await production.call("GET", "/site/v1/config", { ip: nextIp() })).body.open, true);
});

test("取消政策改了，官网读到的跟着变（不写死）", async () => {
  const ops2 = await addStaff(api, m.root, "ops2@legal.test", "operations");
  const rules = DEFAULT_CANCELLATION_POLICY.map((rule) => ({
    category: rule.category,
    level: rule.level,
    tiers:
      rule.category === "charter"
        ? [
            { min_hours_before: 72, fee_bp: 0 },
            { min_hours_before: 24, fee_bp: 3_000 },
            { min_hours_before: 0, fee_bp: 10_000 },
          ]
        : rule.tiers.map((tier) => ({ min_hours_before: tier.minHoursBefore, fee_bp: tier.feeBp })),
  }));
  const requested = await ok(api.call("POST", "/platform/v1/cancellation-policy/changes", { token: m.staff.operations.token, body: { rules } }), 202);
  await ok(api.call("POST", `/platform/v1/approvals/${requested.approval.id}/approve`, { token: ops2.token, body: {} }));
  const pub = await staging.call("GET", "/site/v1/legal", { ip: nextIp() });
  assert.equal(pub.body.cancellation_policy.version, 1);
  const charter = pub.body.cancellation_policy.rules.find((rule: { category: string; level: string }) => rule.category === "charter" && rule.level === "economy");
  assert.deepEqual(charter.tiers, rules.find((rule) => rule.category === "charter" && rule.level === "economy")?.tiers);
});

test("租户碰不到：租户的数据库角色读不到、写不了这张表；/tenant/v1 没有这类接口", async () => {
  await assert.rejects(withTenantTx(api.db.pool, m.a.tenantId, (db) => db.query("select * from site_legal_settings")), (err: unknown) => deniedByDatabase(err));
  await assert.rejects(withTenantTx(api.db.pool, m.b.tenantId, (db) => db.query("update site_legal_settings set version = version")), (err: unknown) => deniedByDatabase(err));
  assert.ok(!api.app.registeredRoutes.some((route) => route.path.startsWith("/tenant/v1") && /legal/.test(route.path)));
});
