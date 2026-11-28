/**
 * 接口集成测试的公共搭建：独立 schema 的真实数据库 + 仓库里的真实迁移 + 可拨动的时钟 + 常用的请求辅助。
 * 测试数据只在这里和各测试里构造，`close()` 时连同 schema 一起删除（规则 1）。
 */
import type { ClaudeJsonCaller } from "../integrations/anthropic.ts";
import { NO_ORDER_OPTIMIZER } from "../services/order-optimizer.ts";
import assert from "node:assert/strict";
import type { FastifyInstance } from "fastify";
import { buildApp } from "../app.ts";
import type { AppContext } from "../context.ts";
import type { Pool } from "../db/pool.ts";
import { FxCenter } from "../services/fx-center.ts";
import { NO_ROUTES, type QuoteDeps, defaultQuoteDeps } from "../services/quote-deps.ts";
import type { PaymentProvider } from "../integrations/payments.ts";
import { attachPassengerCrypto } from "../db/context.ts";
import { PassengerCrypto } from "../integrations/passenger-crypto.ts";
import { secretBoxFromConfig } from "../integrations/secret-box.ts";
import type { Mailer } from "../integrations/smtp.ts";
import { GooglePlaceSearch } from "../services/place-search.ts";
import { NO_ROUTE_PREVIEW } from "../services/route-estimates.ts";
import { NO_ROUTE_MAP } from "../services/static-maps.ts";
import { IntegrationSecretCache } from "../services/integration-secrets.ts";
import { HttpsWebhookSender, type WebhookSender } from "../integrations/webhook-sender.ts";
import type { AppConfig } from "@nozomi/config";
import { loadMigrationFiles } from "../db/migrate.ts";
import { createSuperAdmin } from "../services/platform-staff.ts";
import { type TestDatabase, createMigratedTestDatabase } from "./db.ts";
import { loadConfig } from "@nozomi/config";
import { UNREACHABLE_INTEGRATIONS, testEnv } from "./fixtures.ts";
import { totpAt } from "./totp.ts";

/** 测试里的 Webhook 接收地址用的主机名：经接口保存时它是合格的 https 地址；测试的发送器把它换成本机的假接收方。 */
export const LOCAL_WEBHOOK_HOST = "hooks.nozomi.test";

/**
 * 测试用的发送器：把 `https://hooks.nozomi.test:<端口>` 换成 `http://127.0.0.1:<端口>`（本机的假接收方没有证书），交给真实的发送器
 * （打开 `allowLocalTargets` 只放行 http 和回环地址，其余防 SSRF 的检查照旧；那些检查本身在 webhook-sender.test.ts 里测）。
 */
export function localWebhookSender(options: { timeoutMs?: number } = {}): WebhookSender {
  const real = new HttpsWebhookSender({ allowLocalTargets: true, ...options });
  const prefix = `https://${LOCAL_WEBHOOK_HOST}:`;
  return {
    send: async (request) => {
      const result = await real.send({ ...request, url: request.url.startsWith(prefix) ? `http://127.0.0.1:${request.url.slice(prefix.length)}` : request.url });
      return request.url.startsWith(prefix) ? { ...result, targetHost: new URL(request.url).host } : result;
    },
  };
}

/** 测试里统一使用的密码：满足强度规则，且不含任何测试邮箱的邮箱名。 */
export const TEST_PASSWORD = "Quiet-Harbor-2026";

export interface ApiResponse {
  status: number;
  headers: Record<string, unknown>;
  text: string;
  body: any;
}

export type HttpMethod = "GET" | "POST" | "PUT" | "PATCH" | "DELETE";

export interface CallOptions {
  token?: string;
  body?: unknown;
  /** 模拟不同的来源地址 */
  ip?: string;
  /** 额外的请求头（如修改主数据时的 If-Match） */
  headers?: Record<string, string>;
}

export interface TestClock {
  now: () => Date;
  advance(ms: number): void;
}

export interface TestApi {
  db: TestDatabase;
  app: FastifyInstance;
  clock: TestClock;
  /** 截到的全部日志行 */
  logs: () => string;
  call(method: HttpMethod, url: string, options?: CallOptions): Promise<ApiResponse>;
  /** 用命令行同样的流程建一个超级管理员并登录（含两步验证），返回令牌 */
  superAdminToken(email?: string): Promise<string>;
  /**
   * 平台员工登录并完成两步验证（ADR 0030）：参数和 `call("POST", "/platform/v1/auth/login", …)` 一样。
   * 密码登录不是 200 时原样返回（测登录失败、限速的用例照旧）；是 200 时接着做第二步——
   * 没绑定过就绑定（记下密钥，同一个测试库里以后都用它），绑定过就输入当前时间窗的动态码。返回的令牌已经完成两步验证。
   * 测试的时钟是停住的，同一个人在同一个时间窗里会登录好几次：这里（只在测试代码里）先把「上次用过的时间窗」清掉再输入，
   * 生产逻辑的防重放不放宽（有专门的测试）。
   */
  platformLogin(options: CallOptions): Promise<ApiResponse>;
  /** 这个员工在本测试库里绑定的两步验证密钥（Base32）；没经 `platformLogin` 绑定过为 undefined */
  totpSecret(email: string): string | undefined;
  /**
   * 供应商账号登录，需要时接着完成两步验证（ADR 0111）：参数和 `call("POST", "/tenant/v1/auth/login", …)` 一样。
   * 不是 200 时原样返回；要绑定就绑定（记下密钥），绑定过就输入当前时间窗的动态码；没绑定、供应商不强制时什么也不做。
   * 和 `platformLogin` 一样，只在测试代码里先清掉「上次用过的时间窗」再输入（测试时钟是停住的）。
   */
  tenantLogin(options: CallOptions): Promise<ApiResponse>;
  /**
   * 敏感操作（提交收款账户、改密码）要带的动态码：账号还没绑定时先用 `token` 绑定（同一个会话），
   * 再清掉「上次用过的时间窗」，返回当前时间窗的码。注意绑定会让这个账号的其他会话失效。
   */
  tenantStepUpCode(email: string, token: string): Promise<string>;
  /** 这个供应商账号在本测试库里绑定的两步验证密钥（Base32） */
  tenantTotpSecret(email: string): string | undefined;
  /**
   * 平台创建租户 → 管理员接受邀请 → 登录，返回租户信息和管理员令牌。
   * 新建的供应商从「申请中」开始（ADR 0028）；不测入驻流程的测试要的是一家能上架、能参与比价的供应商，
   * 所以默认直接在库里把它摆成「正式」（`onboarding: "active"`）。测入驻的测试给 `"applying"`，走真实的审核流程。
   */
  tenantWithAdmin(platformToken: string, name: string, adminEmail: string, options?: { onboarding?: "applying" | "active" }): Promise<TenantFixture>;
  close(): Promise<void>;
}

export interface TenantFixture {
  tenantId: string;
  adminId: string;
  adminEmail: string;
  adminToken: string;
}

export interface TestApiOptions {
  /** 在测试配置之上追加或覆盖的环境变量（如地图底图的配置） */
  env?: Record<string, string>;
  /** 报价引擎的外部依赖的替身（路线预估、汇率、加价规则、评分） */
  quote?: Partial<QuoteDeps>;
  /** 收款服务的替身（testing/payments.ts）；null = 没配置 Stripe。不给时：测试配置里的 Stripe 密钥是假的，下单会去连 Stripe，所以下单的测试都要给 */
  payments?: PaymentProvider | null;
  /** 推送给供应商的发送器；不给时用 `localWebhookSender`（推到本机的假接收方） */
  webhookSender?: WebhookSender;
  /** 运营后台填写的第三方密钥的缓存多久重读一次（ADR 0041）；0 = 每个请求都重读（测试直接改库后马上看到） */
  integrationSecretsTtlMs?: number;
  /** 发邮件的替身（本机假 SMTP 的证书、缩短的时限）；不给时用真的（testEnv 的主机不解析） */
  mailer?: Mailer;
  /** 只读核对回放的时限（毫秒，ADR 0086）；不给用默认的 45 秒 */
  rolePreviewBudgetMs?: number;
  /** 调 Claude 的替身（AI 一句话行程，M9T-32）；不给时连测试配置里的地址（不可达，等同出错） */
  claude?: ClaudeJsonCaller;
}

export async function createTestApi(options: TestApiOptions = {}): Promise<TestApi> {
  const db = await createMigratedTestDatabase();
  const migrationFiles = await loadMigrationFiles();

  let current = new Date("2026-10-07T01:00:00.000Z").getTime();
  const clock: TestClock = {
    now: () => new Date(current),
    advance: (ms) => {
      current += ms;
    },
  };
  let logs = "";
  const totpSecrets = new Map<string, string>();
  const app = buildApp({
    config: loadConfig({ ...testEnv(db.url), ...UNREACHABLE_INTEGRATIONS, ...options.env }),
    pool: db.pool,
    migrationFiles,
    now: clock.now,
    ...(options.quote === undefined ? {} : { quote: options.quote }),
    ...(options.payments === undefined ? {} : { payments: options.payments }),
    webhookSender: options.webhookSender ?? localWebhookSender(),
    ...(options.integrationSecretsTtlMs === undefined ? {} : { integrationSecretsTtlMs: options.integrationSecretsTtlMs }),
    ...(options.mailer === undefined ? {} : { mailer: options.mailer }),
    ...(options.rolePreviewBudgetMs === undefined ? {} : { rolePreviewBudgetMs: options.rolePreviewBudgetMs }),
    ...(options.claude === undefined ? {} : { claude: options.claude }),
    logDestination: { write: (line) => void (logs += line) },
  });

  // 同一个员工的两步验证登录在这里排队：并发登录时「清掉上次用过的时间窗 → 输同一时间窗的码」会交错，
  // 第二次就被判为重用（测试时钟是固定的，两次拿到的是同一个码）
  const loginQueues = new Map<string, Promise<unknown>>();
  const platformLogin = (options: CallOptions): Promise<ApiResponse> => {
    const key = String((options.body as { email?: unknown } | undefined)?.email ?? "").trim().toLowerCase();
    const previous = loginQueues.get(key) ?? Promise.resolve();
    const next = previous.catch(() => undefined).then(() => platformLoginNow(options));
    loginQueues.set(key, next);
    return next;
  };
  const platformLoginNow = async (options: CallOptions): Promise<ApiResponse> => {
    const res = await call("POST", "/platform/v1/auth/login", options);
    if (res.status !== 200) return res;
    const email = String((options.body as { email?: unknown } | undefined)?.email ?? "").trim().toLowerCase();
    const token = res.body.access_token as string;
    const extra = { token, ...(options.ip === undefined ? {} : { ip: options.ip }), ...(options.headers === undefined ? {} : { headers: options.headers }) };
    if (res.body.second_factor?.status === "enrollment_required") {
      const started = await call("POST", "/platform/v1/auth/mfa/enrollment", { ...extra, body: {} });
      assert.equal(started.status, 200, started.text);
      const secret = started.body.secret as string;
      const confirmed = await call("POST", "/platform/v1/auth/mfa/enrollment/confirm", { ...extra, body: { code: totpAt(secret, clock.now()) } });
      assert.equal(confirmed.status, 200, confirmed.text);
      totpSecrets.set(email, secret);
      return res;
    }
    const secret = totpSecrets.get(email);
    assert.ok(secret, `${email} 绑定过两步验证，但不是经 platformLogin 绑定的，测试不知道它的密钥`);
    await db.owner.query("update platform_users set totp_last_step = null where email = $1", [email]);
    const verified = await call("POST", "/platform/v1/auth/mfa/verify", { ...extra, body: { code: totpAt(secret, clock.now()) } });
    assert.equal(verified.status, 200, verified.text);
    return res;
  };

  const tenantTotpSecrets = new Map<string, string>();
  const tenantLoginQueues = new Map<string, Promise<unknown>>();
  const enrollTenant = async (email: string, extra: CallOptions): Promise<void> => {
    const started = await call("POST", "/tenant/v1/auth/mfa/enrollment", { ...extra, body: {} });
    assert.equal(started.status, 200, started.text);
    const secret = started.body.secret as string;
    const confirmed = await call("POST", "/tenant/v1/auth/mfa/enrollment/confirm", { ...extra, body: { code: totpAt(secret, clock.now()) } });
    assert.equal(confirmed.status, 200, confirmed.text);
    tenantTotpSecrets.set(email, secret);
  };
  const freshTenantCode = async (email: string): Promise<string> => {
    const secret = tenantTotpSecrets.get(email);
    assert.ok(secret, `${email} 绑定过两步验证，但不是经测试辅助函数绑定的，测试不知道它的密钥`);
    await db.owner.query("update tenant_users set totp_last_step = null where email = $1", [email]);
    return totpAt(secret, clock.now());
  };
  const tenantLoginNow = async (options: CallOptions): Promise<ApiResponse> => {
    const res = await call("POST", "/tenant/v1/auth/login", options);
    if (res.status !== 200) return res;
    const email = String((options.body as { email?: unknown } | undefined)?.email ?? "").trim().toLowerCase();
    const extra = { token: res.body.access_token as string, ...(options.ip === undefined ? {} : { ip: options.ip }), ...(options.headers === undefined ? {} : { headers: options.headers }) };
    const status = res.body.second_factor?.status;
    if (status === "enrollment_required") await enrollTenant(email, extra);
    if (status === "verify_required") {
      const verified = await call("POST", "/tenant/v1/auth/mfa/verify", { ...extra, body: { code: await freshTenantCode(email) } });
      assert.equal(verified.status, 200, verified.text);
    }
    return res;
  };
  const tenantLogin = (options: CallOptions): Promise<ApiResponse> => {
    const key = String((options.body as { email?: unknown } | undefined)?.email ?? "").trim().toLowerCase();
    const next = (tenantLoginQueues.get(key) ?? Promise.resolve()).catch(() => undefined).then(() => tenantLoginNow(options));
    tenantLoginQueues.set(key, next);
    return next;
  };

  const call: TestApi["call"] = async (method, url, options = {}) => {
    const res = await app.inject({
      method,
      url,
      headers: { ...options.headers, ...(options.token === undefined ? {} : { authorization: `Bearer ${options.token}` }) },
      ...(options.body === undefined ? {} : { payload: options.body as object }),
      ...(options.ip === undefined ? {} : { remoteAddress: options.ip }),
    });
    let body: unknown = null;
    try {
      body = res.body === "" ? null : res.json();
    } catch {
      body = null;
    }
    return { status: res.statusCode, headers: res.headers, text: res.body, body };
  };

  const login = async (prefix: "platform" | "tenant", email: string): Promise<ApiResponse> => {
    const res = prefix === "platform" ? await platformLogin({ body: { email, password: TEST_PASSWORD } }) : await tenantLogin({ body: { email, password: TEST_PASSWORD } });
    assert.equal(res.status, 200, res.text);
    return res;
  };

  return {
    db,
    app,
    clock,
    logs: () => logs,
    call,
    platformLogin,
    totpSecret: (email) => totpSecrets.get(email.toLowerCase()),
    tenantLogin,
    tenantTotpSecret: (email) => tenantTotpSecrets.get(email.toLowerCase()),
    async tenantStepUpCode(email, token) {
      const key = email.trim().toLowerCase();
      if (!tenantTotpSecrets.has(key)) await enrollTenant(key, { token });
      return freshTenantCode(key);
    },
    async superAdminToken(email = "root@platform.test") {
      await createSuperAdmin(db.pool, { email, name: "平台超管", password: TEST_PASSWORD }, clock.now());
      return (await login("platform", email)).body.access_token as string;
    },
    async tenantWithAdmin(platformToken, name, adminEmail, options = {}) {
      const created = await call("POST", "/platform/v1/tenants", {
        token: platformToken,
        body: { name, admin: { email: adminEmail, name: `${name}管理员` } },
      });
      assert.equal(created.status, 201, created.text);
      const accepted = await call("POST", "/tenant/v1/auth/accept-invite", {
        body: { token: created.body.invite.token, password: TEST_PASSWORD },
      });
      assert.equal(accepted.status, 200, accepted.text);
      if ((options.onboarding ?? "active") === "active") {
        const now = clock.now();
        await db.owner.query("update tenants set status = 'active', signed_at = $2, trial_started_at = $2, activated_at = $2 where id = $1", [created.body.tenant.id, now]);
      }
      const loggedIn = await login("tenant", adminEmail);
      return {
        tenantId: created.body.tenant.id as string,
        adminId: created.body.admin_user.id as string,
        adminEmail,
        adminToken: loggedIn.body.access_token as string,
      };
    },
    async close() {
      await app.close();
      await db.drop();
    },
  };
}

/** 邀请一个子账号、接受邀请并登录，返回它的编号和令牌。 */
export async function addTenantUser(
  api: TestApi,
  adminToken: string,
  email: string,
  role: string,
): Promise<{ id: string; token: string }> {
  const invited = await api.call("POST", "/tenant/v1/users", { token: adminToken, body: { email, name: email, role } });
  assert.equal(invited.status, 201, invited.text);
  const accepted = await api.call("POST", "/tenant/v1/auth/accept-invite", {
    body: { token: invited.body.invite.token, password: TEST_PASSWORD },
  });
  assert.equal(accepted.status, 200, accepted.text);
  const loggedIn = await api.tenantLogin({ body: { email, password: TEST_PASSWORD } });
  assert.equal(loggedIn.status, 200, loggedIn.text);
  return { id: invited.body.user.id as string, token: loggedIn.body.access_token as string };
}

/** 不经过 buildApp、直接调服务函数的测试用的上下文：真实的汇率中心（不启动定时任务、不记日志）和默认的报价依赖。 */
export function testContext(config: AppConfig, pool: Pool, now: () => Date, quote: Partial<QuoteDeps> = {}): AppContext {
  const silent = { info: () => undefined, warn: () => undefined, error: () => undefined };
  const fx = new FxCenter({ pool, now, config: config.fx, log: silent });
  const secretBox = secretBoxFromConfig(config);
  attachPassengerCrypto(pool, new PassengerCrypto(secretBox, config.passengerEncryption));
  const unreachable = { ok: false as const, code: "UNREACHABLE" as const, message: "测试上下文不连外部服务" };
  return {
    config,
    pool,
    now,
    fx,
    payments: null,
    integrations: new IntegrationSecretCache({ pool, config, secretBox, log: silent }),
    integrationChecks: { googleMaps: async () => unreachable, stripe: async () => unreachable, anthropic: async () => unreachable },
    claude: async () => ({ ok: false, failure: "error", usage: null, httpStatus: null }),
    mailer: { send: async () => unreachable },
    quote: { ...defaultQuoteDeps(config, fx.rates, NO_ROUTES, now), ...quote },
    secretBox,
    webhookSender: localWebhookSender(),
    places: new GooglePlaceSearch({
      pool,
      now,
      apiKey: () => null,
      dailyLimit: 0,
      search: async () => ({ ok: false, code: "UNREACHABLE" }),
      reverse: async () => ({ ok: false, code: "UNREACHABLE" }),
      autocomplete: async () => ({ ok: false, code: "UNREACHABLE" }),
      details: async () => ({ ok: false, code: "UNREACHABLE" }),
      log: silent,
    }),
    routePreview: NO_ROUTE_PREVIEW,
    routeMap: NO_ROUTE_MAP,
    orderOptimizer: NO_ORDER_OPTIMIZER,
  };
}

/**
 * 双人复核里的审核人：一位「运营」平台员工（有 `tenant.approve`），每个测试环境只建一次，由 `rootToken`（超级管理员）邀请。
 * 不用第二位超级管理员：那样会让「最后一位超级管理员不能停用」这类测试的前提变掉。
 */
const approvers = new WeakMap<TestApi, Promise<string>>();
export function approverToken(api: TestApi, rootToken: string): Promise<string> {
  let token = approvers.get(api);
  if (token === undefined) {
    token = (async () => {
      const email = "approver@platform.test";
      const invited = await api.call("POST", "/platform/v1/staff", { token: rootToken, body: { email, name: "审核人", role: "operations" } });
      assert.equal(invited.status, 201, invited.text);
      const accepted = await api.call("POST", "/platform/v1/auth/accept-invite", { body: { token: invited.body.invite.token, password: TEST_PASSWORD } });
      assert.equal(accepted.status, 200, accepted.text);
      const login = await api.platformLogin({ body: { email, password: TEST_PASSWORD } });
      assert.equal(login.status, 200, login.text);
      return login.body.access_token as string;
    })();
    approvers.set(api, token);
  }
  return token;
}

/**
 * 人工暂停一家供应商：发起（双人复核，ADR 0028）→ 审核人（`approverToken`）批准。返回批准后的供应商。
 * `token` 是发起人，要有 `tenant.change_status`，并且是超级管理员（顺便用它邀请审核人）。
 */
export async function suspendTenantApproved(api: TestApi, token: string, tenantId: string, reason = "测试暂停"): Promise<any> {
  const approver = await approverToken(api, token);
  const requested = await api.call("POST", `/platform/v1/tenants/${tenantId}/suspend`, { token, body: { reason } });
  assert.equal(requested.status, 202, requested.text);
  const approved = await api.call("POST", `/platform/v1/approvals/${requested.body.approval.id}/approve`, { token: approver, body: {} });
  assert.equal(approved.status, 200, approved.text);
  const tenant = await api.call("GET", `/platform/v1/tenants/${tenantId}`, { token });
  assert.equal(tenant.status, 200, tenant.text);
  return tenant.body;
}

/** 恢复一家人工暂停的供应商（直接生效）。 */
export async function resumeTenantNow(api: TestApi, token: string, tenantId: string): Promise<any> {
  const resumed = await api.call("POST", `/platform/v1/tenants/${tenantId}/resume`, { token, body: {} });
  assert.equal(resumed.status, 200, resumed.text);
  return resumed.body;
}

/** 按原始字节上传一个文件（资质、合同扫描件；ADR 0028）。`contentType` 是请求头里声明的类型。 */
export async function uploadBytes(api: TestApi, url: string, bytes: Buffer, token: string, contentType: string): Promise<ApiResponse> {
  const res = await api.app.inject({ method: "POST", url, payload: bytes, headers: { "content-type": contentType, authorization: `Bearer ${token}` } });
  let body: unknown = null;
  try {
    body = res.body === "" ? null : res.json();
  } catch {
    body = null;
  }
  return { status: res.statusCode, headers: res.headers, text: res.body, body };
}
