/**
 * 供应商账号的两步验证（M12-02，ADR 0111），真实 PostgreSQL。
 *
 * 一步一步直接调接口（不用 `api.tenantLogin` 的自动第二步）：可选开启、绑定后登录要第二步、恢复码、关闭；
 * 已填收款账户的供应商强制（没绑定的被拦着先绑定）；敏感操作要当场输动态码；租户隔离；运营后台看状态、双人复核重置、审计；
 * 密钥加密存储、不进应答和日志；会话表的触发器。数据都在本文件里构造，结束时连同 schema 一起删除。
 */
import { after, before, test } from "node:test";
import assert from "node:assert/strict";
import { withTenantTx } from "./db/context.ts";
import { type ApiResponse, TEST_PASSWORD, type TenantFixture, type TestApi, addTenantUser, approverToken, createTestApi } from "./testing/api.ts";
import { ok } from "./testing/market.ts";
import { assertMatchesOpenApi } from "./testing/openapi.ts";
import { totpAt } from "./testing/totp.ts";

let api: TestApi;
let rootToken: string;
let seq = 0;
let ipCounter = 0;
const freshIp = (): string => `10.61.${Math.floor(ipCounter / 250)}.${(ipCounter++ % 250) + 1}`;

before(async () => {
  api = await createTestApi();
  rootToken = await api.superAdminToken("root@platform.test");
});
after(() => api.close());

/** 换到下一个时间窗（测试时钟是停住的；同一个窗的码只能用一次）。 */
const nextWindow = (): void => api.clock.advance(30_000);

async function newTenant(): Promise<TenantFixture> {
  seq += 1;
  return api.tenantWithAdmin(rootToken, `两步验证车队${seq}`, `admin${seq}@mfa-tenant.test`);
}

const passwordLogin = (email: string, ip = freshIp()): Promise<ApiResponse> => api.call("POST", "/tenant/v1/auth/login", { ip, body: { email, password: TEST_PASSWORD } });

/** 用这个令牌（会话）绑定验证器，返回密钥和恢复码。 */
async function enroll(token: string): Promise<{ secret: string; recoveryCodes: string[] }> {
  const started = await api.call("POST", "/tenant/v1/auth/mfa/enrollment", { token, body: {} });
  assert.equal(started.status, 200, started.text);
  assertMatchesOpenApi("POST", "/tenant/v1/auth/mfa/enrollment", started);
  const confirmed = await api.call("POST", "/tenant/v1/auth/mfa/enrollment/confirm", { token, body: { code: totpAt(started.body.secret, api.clock.now()) } });
  assert.equal(confirmed.status, 200, confirmed.text);
  assertMatchesOpenApi("POST", "/tenant/v1/auth/mfa/enrollment/confirm", confirmed);
  return { secret: started.body.secret as string, recoveryCodes: confirmed.body.recovery_codes as string[] };
}

/** 密码登录 + 输入动态码，返回完成两步验证的令牌。 */
async function loginWithCode(email: string, secret: string): Promise<string> {
  nextWindow();
  const login = await passwordLogin(email);
  assert.equal(login.status, 200, login.text);
  assert.deepEqual(login.body.second_factor, { status: "verify_required" });
  const token = login.body.access_token as string;
  await ok(api.call("POST", "/tenant/v1/auth/mfa/verify", { token, body: { code: totpAt(secret, api.clock.now()) } }));
  return token;
}

const me = async (token: string): Promise<any> => ok(api.call("GET", "/tenant/v1/auth/me", { token }));

function payoutBody(over: Record<string, unknown> = {}): Record<string, unknown> {
  return { currency: "JPY", beneficiary_name: "Fictional Transport KK", beneficiary_address: "1-1 Example Dori, Testville", bank_name: "Fictional Bank", bank_address: "2 Sample Street, Testville", swift_bic: "FAKEJPJT", account_kind: "account", account_number: `00${100000 + seq}99`, ...over };
}

test("可选开启：没填收款账户的供应商登录不用第二步；自己绑定后每次登录都要动态码，待验证的会话只能查看自己、退出、输动态码", async () => {
  const t = await newTenant();
  const login = await passwordLogin(t.adminEmail);
  assert.equal(login.status, 200, login.text);
  assertMatchesOpenApi("POST", "/tenant/v1/auth/login", login);
  assert.deepEqual(login.body.second_factor, { status: "not_enrolled" });
  const token = login.body.access_token as string;
  const before = await api.call("GET", "/tenant/v1/auth/me", { token });
  assertMatchesOpenApi("GET", "/tenant/v1/auth/me", before);
  assert.deepEqual(before.body.second_factor, { status: "not_enrolled", enrolled: false, enabled_at: null, required: false, recovery_codes_remaining: null });
  await ok(api.call("GET", "/tenant/v1/users", { token }));

  const { secret, recoveryCodes } = await enroll(token);
  assert.equal(recoveryCodes.length, 10);
  const after = await me(token);
  assert.equal(after.second_factor.status, "verified");
  assert.equal(after.second_factor.recovery_codes_remaining, 10);
  await ok(api.call("GET", "/tenant/v1/users", { token }), 200);

  nextWindow();
  const second = await passwordLogin(t.adminEmail);
  assert.deepEqual(second.body.second_factor, { status: "verify_required" });
  const pending = second.body.access_token as string;
  const blocked = await api.call("GET", "/tenant/v1/users", { token: pending });
  assert.deepEqual([blocked.status, blocked.body.error.code, blocked.body.error.details.status], [403, "MFA_REQUIRED", "verify_required"]);
  const changePassword = await api.call("POST", "/tenant/v1/auth/change-password", { token: pending, body: { current_password: TEST_PASSWORD, new_password: "Brand-New-Harbor-2027" } });
  assert.deepEqual([changePassword.status, changePassword.body.error.code], [403, "MFA_REQUIRED"], "修改密码也要先完成两步验证");
  const rebind = await api.call("POST", "/tenant/v1/auth/mfa/enrollment", { token: pending, body: {} });
  assert.deepEqual([rebind.status, rebind.body.error.code], [409, "MFA_ALREADY_ENROLLED"], "只知道密码的人不能借重新绑定绕过");
  assert.equal((await me(pending)).second_factor.status, "verify_required");

  const wrong = await api.call("POST", "/tenant/v1/auth/mfa/verify", { token: pending, body: { code: totpAt(secret, api.clock.now(), 10) } });
  assert.deepEqual([wrong.status, wrong.body.error.code], [400, "MFA_CODE_INVALID"]);
  const verified = await api.call("POST", "/tenant/v1/auth/mfa/verify", { token: pending, body: { code: totpAt(secret, api.clock.now()) } });
  assert.equal(verified.status, 200, verified.text);
  assertMatchesOpenApi("POST", "/tenant/v1/auth/mfa/verify", verified);
  await ok(api.call("GET", "/tenant/v1/users", { token: pending }));

  // 同一时间窗的码不能再用；恢复码只能用一次
  const replay = await passwordLogin(t.adminEmail);
  const replayed = await api.call("POST", "/tenant/v1/auth/mfa/verify", { token: replay.body.access_token, body: { code: totpAt(secret, api.clock.now()) } });
  assert.deepEqual([replayed.status, replayed.body.error.code], [400, "MFA_CODE_REUSED"]);
  const byRecovery = await api.call("POST", "/tenant/v1/auth/mfa/verify", { token: replay.body.access_token, body: { recovery_code: recoveryCodes[0] } });
  assert.equal(byRecovery.status, 200, byRecovery.text);
  assert.deepEqual(byRecovery.body.second_factor, { status: "verified", method: "recovery_code", recovery_codes_remaining: 9 });
  const again = await passwordLogin(t.adminEmail);
  const usedTwice = await api.call("POST", "/tenant/v1/auth/mfa/verify", { token: again.body.access_token, body: { recovery_code: recoveryCodes[0] } });
  assert.deepEqual([usedTwice.status, usedTwice.body.error.code], [400, "MFA_CODE_INVALID"]);

  // 密钥加密存放；原文不进审计、日志
  const stored = (await api.db.owner.query("select totp_secret from tenant_users where id = $1", [t.adminId])).rows[0].totp_secret as string;
  assert.match(stored, /^v1\./);
  assert.ok(!stored.includes(secret));
  const audits = (await api.db.owner.query("select action, after::text as after from audit_logs where resource = 'tenant_user' and resource_id = $1", [t.adminId])).rows;
  for (const action of ["mfa_enroll_start", "mfa_enroll", "mfa_verify", "mfa_failed"]) assert.ok(audits.some((row) => row.action === action), action);
  for (const row of audits) assert.ok(!String(row.after).includes(secret) && !recoveryCodes.some((code) => String(row.after).includes(code)));
  assert.ok(!api.logs().includes(secret), "日志里没有密钥原文");
  assert.ok(!recoveryCodes.some((code) => api.logs().includes(code)), "日志里没有恢复码");
});

test("关闭：不强制的供应商可以自己关（要输动态码）；关了以后登录不用第二步", async () => {
  const t = await newTenant();
  const token = (await passwordLogin(t.adminEmail)).body.access_token as string;
  const { secret } = await enroll(token);
  nextWindow();
  const noCode = await api.call("POST", "/tenant/v1/auth/mfa/disable", { token, body: {} });
  assert.equal(noCode.status, 400);
  const disabled = await api.call("POST", "/tenant/v1/auth/mfa/disable", { token, body: { code: totpAt(secret, api.clock.now()) } });
  assert.equal(disabled.status, 204, disabled.text);
  assert.equal((await me(token)).second_factor.enrolled, false);
  assert.deepEqual((await passwordLogin(t.adminEmail)).body.second_factor, { status: "not_enrolled" });
  const audit = await api.db.owner.query("select count(*)::int as n from audit_logs where resource_id = $1 and action = 'mfa_disable' and tenant_id = $2", [t.adminId, t.tenantId]);
  assert.equal(audit.rows[0].n, 1);
});

test("强制：提交收款账户要当场输动态码（没绑定的先绑定）；提交之后这家的其他账号已开着的会话下一个请求就被拦着先绑定；不能关；撤回后恢复可选", async () => {
  const t = await newTenant();
  const adminToken = (await passwordLogin(t.adminEmail)).body.access_token as string;
  const dispatcher = await addTenantUser(api, adminToken, `dispatch${seq}@mfa-tenant.test`, "dispatch");
  await ok(api.call("GET", "/tenant/v1/orders", { token: dispatcher.token }));

  const notEnrolled = await api.call("POST", "/tenant/v1/payout-accounts", { token: adminToken, body: payoutBody() });
  assert.deepEqual([notEnrolled.status, notEnrolled.body.error.code], [403, "MFA_ENROLLMENT_REQUIRED"]);
  assert.equal((await api.db.owner.query("select count(*)::int as n from payout_accounts where tenant_id = $1", [t.tenantId])).rows[0].n, 0);
  const { secret } = await enroll(adminToken);
  const missing = await api.call("POST", "/tenant/v1/payout-accounts", { token: adminToken, body: payoutBody() });
  assert.deepEqual([missing.status, missing.body.error.code], [400, "MFA_CODE_REQUIRED"]);
  const reused = await api.call("POST", "/tenant/v1/payout-accounts", { token: adminToken, body: payoutBody({ code: totpAt(secret, api.clock.now()) }) });
  assert.deepEqual([reused.status, reused.body.error.code], [400, "MFA_CODE_REUSED"], "绑定时用掉的那个码不能再用");
  assert.equal((await api.call("POST", "/tenant/v1/payout-accounts", { token: adminToken, body: payoutBody({ current_password: TEST_PASSWORD }) })).status, 400, "不再收密码");
  nextWindow();
  const submitted = await api.call("POST", "/tenant/v1/payout-accounts", { token: adminToken, body: payoutBody({ code: totpAt(secret, api.clock.now()) }) });
  assert.equal(submitted.status, 201, submitted.text);
  assertMatchesOpenApi("POST", "/tenant/v1/payout-accounts", submitted);
  assert.equal((await me(adminToken)).second_factor.required, true);

  // 调度员的会话是提交之前开的：下一个请求起被拦着先绑定；查看自己、退出照常
  const blocked = await api.call("GET", "/tenant/v1/orders", { token: dispatcher.token });
  assert.deepEqual([blocked.status, blocked.body.error.code, blocked.body.error.details.status], [403, "MFA_REQUIRED", "enrollment_required"]);
  assert.equal((await me(dispatcher.token)).second_factor.status, "enrollment_required");
  const fresh = await passwordLogin(`dispatch${seq}@mfa-tenant.test`);
  assert.deepEqual(fresh.body.second_factor, { status: "enrollment_required" });
  await enroll(dispatcher.token);
  await ok(api.call("GET", "/tenant/v1/orders", { token: dispatcher.token }));
  assert.equal((await api.call("GET", "/tenant/v1/orders", { token: fresh.body.access_token })).status, 401, "绑定后这个账号的其他会话失效");

  nextWindow();
  const refused = await api.call("POST", "/tenant/v1/auth/mfa/disable", { token: adminToken, body: { code: totpAt(secret, api.clock.now()) } });
  assert.deepEqual([refused.status, refused.body.error.code], [409, "MFA_REQUIRED_BY_TENANT"]);

  await ok(api.call("POST", `/tenant/v1/payout-accounts/${submitted.body.account.id}/withdraw`, { token: adminToken, body: {} }));
  assert.equal((await me(adminToken)).second_factor.required, false, "撤回后不算已填收款账户");
  nextWindow();
  assert.equal((await api.call("POST", "/tenant/v1/auth/mfa/disable", { token: adminToken, body: { code: totpAt(secret, api.clock.now()) } })).status, 204);
});

test("改密码：绑定过的要输动态码；没绑定、供应商不强制的照旧只核对当前密码", async () => {
  const t = await newTenant();
  const token = (await passwordLogin(t.adminEmail)).body.access_token as string;
  const member = await addTenantUser(api, token, `member${seq}@mfa-tenant.test`, "readonly");
  const plain = await api.call("POST", "/tenant/v1/auth/change-password", { token: member.token, body: { current_password: TEST_PASSWORD, new_password: "Brand-New-Harbor-2027" } });
  assert.equal(plain.status, 204, plain.text);

  const { secret } = await enroll(token);
  const missing = await api.call("POST", "/tenant/v1/auth/change-password", { token, body: { current_password: TEST_PASSWORD, new_password: "Brand-New-Harbor-2027" } });
  assert.deepEqual([missing.status, missing.body.error.code], [400, "MFA_CODE_REQUIRED"]);
  nextWindow();
  const wrong = await api.call("POST", "/tenant/v1/auth/change-password", { token, body: { current_password: TEST_PASSWORD, new_password: "Brand-New-Harbor-2027", code: totpAt(secret, api.clock.now(), 5) } });
  assert.deepEqual([wrong.status, wrong.body.error.code], [400, "MFA_CODE_INVALID"]);
  const changed = await api.call("POST", "/tenant/v1/auth/change-password", { token, body: { current_password: TEST_PASSWORD, new_password: "Brand-New-Harbor-2027", code: totpAt(secret, api.clock.now()) } });
  assert.equal(changed.status, 204, changed.text);
  const hash = (await api.db.owner.query("select password_hash from tenant_users where id = $1", [t.adminId])).rows[0].password_hash;
  assert.ok(hash !== null);
});

test("租户隔离：A 的令牌只动 A 自己；A 读不到、用不了 B 的恢复码；请求体带 tenant_id 被拒绝；行级安全挡住跨租户读恢复码", async () => {
  const a = await newTenant();
  const b = await newTenant();
  const aToken = (await passwordLogin(a.adminEmail)).body.access_token as string;
  const bToken = (await passwordLogin(b.adminEmail)).body.access_token as string;
  const aMfa = await enroll(aToken);
  const bMfa = await enroll(bToken);

  // B 已填收款账户（强制），A 没有：A 的 me 只反映 A 自己
  nextWindow();
  await ok(api.call("POST", "/tenant/v1/payout-accounts", { token: bToken, body: payoutBody({ code: totpAt(bMfa.secret, api.clock.now()) }) }), 201);
  assert.equal((await me(aToken)).second_factor.required, false);
  assert.equal((await me(bToken)).second_factor.required, true);

  // A 用 B 的恢复码：不认
  const aPending = (await passwordLogin(a.adminEmail)).body.access_token as string;
  const cross = await api.call("POST", "/tenant/v1/auth/mfa/verify", { token: aPending, body: { recovery_code: bMfa.recoveryCodes[0] } });
  assert.deepEqual([cross.status, cross.body.error.code], [400, "MFA_CODE_INVALID"]);
  const bLeft = await api.db.owner.query("select count(*)::int as n from tenant_recovery_codes where tenant_id = $1 and used_at is null", [b.tenantId]);
  assert.equal(bLeft.rows[0].n, 10, "B 的恢复码一个没少");

  // 夹带 tenant_id：校验拒绝
  const smuggled = await api.call("POST", "/tenant/v1/auth/mfa/disable", { token: aToken, body: { code: totpAt(aMfa.secret, api.clock.now()), tenant_id: b.tenantId } });
  assert.equal(smuggled.status, 400);
  const regen = await api.call("POST", "/tenant/v1/auth/mfa/recovery-codes", { token: aToken, body: { recovery_code: aMfa.recoveryCodes[1], tenant_id: b.tenantId } });
  assert.equal(regen.status, 400);
  assert.ok((await api.db.owner.query("select totp_secret from tenant_users where id = $1", [b.adminId])).rows[0].totp_secret !== null, "B 的两步验证还在");

  // A 关自己的：B 不受影响
  nextWindow();
  assert.equal((await api.call("POST", "/tenant/v1/auth/mfa/disable", { token: aToken, body: { code: totpAt(aMfa.secret, api.clock.now()) } })).status, 204);
  assert.ok((await api.db.owner.query("select totp_secret from tenant_users where id = $1", [b.adminId])).rows[0].totp_secret !== null);

  // 行级安全：A 的事务里显式写 B 的租户编号也读不到、删不了 B 的恢复码
  const read = await withTenantTx(api.db.pool, a.tenantId, (db) => db.query("select id from tenant_recovery_codes where tenant_id = $1", [b.tenantId]));
  assert.equal(read.rows.length, 0);
  await withTenantTx(api.db.pool, a.tenantId, (db) => db.query("delete from tenant_recovery_codes where tenant_id = $1", [b.tenantId]));
  assert.equal((await api.db.owner.query("select count(*)::int as n from tenant_recovery_codes where tenant_id = $1", [b.tenantId])).rows[0].n, 10);
});

test("运营后台：看得到每个账号是否开启两步验证；重置要双人复核——发起人不能批准、批准后旧会话失效、写审计；对方下次登录重新绑定", async () => {
  const t = await newTenant();
  const token = (await passwordLogin(t.adminEmail)).body.access_token as string;
  const { secret } = await enroll(token);
  nextWindow();
  await ok(api.call("POST", "/tenant/v1/payout-accounts", { token, body: payoutBody({ code: totpAt(secret, api.clock.now()) }) }), 201);

  const listed = await api.call("GET", `/platform/v1/tenants/${t.tenantId}/accounts`, { token: rootToken });
  assert.equal(listed.status, 200, listed.text);
  assertMatchesOpenApi("GET", "/platform/v1/tenants/{id}/accounts", listed);
  assert.equal(listed.body.mfa_required, true);
  const row = listed.body.items.find((item: any) => item.id === t.adminId);
  assert.equal(row.mfa_enabled, true);
  assert.equal(row.recovery_codes_remaining, 10);
  assert.ok(!listed.text.includes("totp") && !listed.text.includes("v1."), "没有密钥");
  assert.equal((await api.call("GET", `/platform/v1/tenants/${t.tenantId}/accounts`, { token })).status, 401, "供应商令牌不能用");
  assert.equal((await api.call("GET", "/platform/v1/tenants/00000000-0000-4000-8000-000000000000/accounts", { token: rootToken })).status, 404);

  const requested = await api.call("POST", `/platform/v1/tenants/${t.tenantId}/accounts/${t.adminId}/mfa-reset`, { token: rootToken, body: { request_note: "换了手机，恢复码也丢了，电话核对过本人" } });
  assert.equal(requested.status, 202, requested.text);
  assertMatchesOpenApi("POST", "/platform/v1/tenants/{id}/accounts/{userId}/mfa-reset", requested);
  const approvalId = requested.body.approval.id as string;
  assert.equal(requested.body.approval.kind, "tenant_user.mfa_reset");
  const self = await api.call("POST", `/platform/v1/approvals/${approvalId}/approve`, { token: rootToken, body: {} });
  assert.deepEqual([self.status, self.body.error.code], [409, "APPROVAL_SELF_REVIEW"]);
  // 别家供应商的编号配这个账号：找不到
  const other = await newTenant();
  assert.equal((await api.call("POST", `/platform/v1/tenants/${other.tenantId}/accounts/${t.adminId}/mfa-reset`, { token: rootToken, body: {} })).status, 404);
  assert.equal((await api.call("GET", "/tenant/v1/users", { token })).status, 200, "批准之前照常");

  api.clock.advance(1000);
  await ok(api.call("POST", `/platform/v1/approvals/${approvalId}/approve`, { token: await approverToken(api, rootToken), body: {} }));
  assert.equal((await api.call("GET", "/tenant/v1/users", { token })).status, 401, "批准后旧会话失效");
  const cleared = (await api.db.owner.query("select totp_secret, totp_enabled_at from tenant_users where id = $1", [t.adminId])).rows[0];
  assert.deepEqual(cleared, { totp_secret: null, totp_enabled_at: null });
  assert.equal((await api.db.owner.query("select count(*)::int as n from tenant_recovery_codes where user_id = $1", [t.adminId])).rows[0].n, 0);
  const audit = (await api.db.owner.query("select tenant_id, actor_type, after from audit_logs where resource_id = $1 and action = 'mfa_reset'", [t.adminId])).rows;
  assert.equal(audit.length, 1);
  assert.equal(audit[0].tenant_id, t.tenantId);
  assert.equal(audit[0].after.approval_id, approvalId);

  api.clock.advance(1000);
  const relogin = await passwordLogin(t.adminEmail);
  assert.deepEqual(relogin.body.second_factor, { status: "enrollment_required" }, "强制的供应商：下次登录重新绑定");
  await enroll(relogin.body.access_token);
  const notEnrolled = await api.call("POST", `/platform/v1/tenants/${other.tenantId}/accounts/${other.adminId}/mfa-reset`, { token: rootToken, body: {} });
  assert.deepEqual([notEnrolled.status, notEnrolled.body.error.code], [409, "MFA_NOT_ENROLLED"]);
});

test("会话表的触发器：供应商角色只能把待验证的会话改成已验证一次，延长不过建会话起 8 小时", async () => {
  const t = await newTenant();
  const token = (await passwordLogin(t.adminEmail)).body.access_token as string;
  await enroll(token);
  const session = (await api.db.owner.query("select id, created_at from tenant_sessions where user_id = $1 and mfa_verified_at is not null", [t.adminId])).rows[0];
  await assert.rejects(withTenantTx(api.db.pool, t.tenantId, (db) => db.query("update tenant_sessions set expires_at = created_at + interval '7 hours' where id = $1", [session.id])), /只能从「待验证」/);
  nextWindow();
  await passwordLogin(t.adminEmail);
  const pending = (await api.db.owner.query("select id from tenant_sessions where user_id = $1 and mfa_verified_at is null", [t.adminId])).rows[0];
  await assert.rejects(
    withTenantTx(api.db.pool, t.tenantId, (db) => db.query("update tenant_sessions set mfa_verified_at = created_at, mfa_method = 'totp', expires_at = created_at + interval '9 hours' where id = $1", [pending.id])),
    /最长 8 小时/,
  );
});
