import assert from "node:assert/strict";
import { test } from "node:test";
import { type PlatformSessionPurpose, tenantLoginSecondFactor, tenantMfaRequired, tenantSecondFactorState, tenantSessionRefusal, tenantStepUp } from "./second-factor.ts";

test("供应商账号会话的两步验证状态：绑定过的每次都要验证；没绑定时看供应商强不强制", () => {
  assert.equal(tenantSecondFactorState(true, true, true), "verified");
  assert.equal(tenantSecondFactorState(true, false, false), "verified");
  assert.equal(tenantSecondFactorState(false, true, false), "verify_required", "可选开启的供应商：自己绑定过，登录也要输动态码");
  assert.equal(tenantSecondFactorState(false, true, true), "verify_required");
  assert.equal(tenantSecondFactorState(false, false, true), "enrollment_required");
  assert.equal(tenantSecondFactorState(false, false, false), "not_enrolled");
  assert.equal(tenantLoginSecondFactor(true, false), "verify_required");
  assert.equal(tenantLoginSecondFactor(false, true), "enrollment_required");
  assert.equal(tenantLoginSecondFactor(false, false), "not_enrolled");
});

test("供应商账号的放行表：not_enrolled 等同已通过，待验证 / 待绑定只放行查看自己和两步验证本身", () => {
  const purposes: PlatformSessionPurpose[] = ["self_service", "second_factor", "password_change", "general"];
  const row = (state: Parameters<typeof tenantSessionRefusal>[0], mustChange: boolean): (string | null)[] => purposes.map((purpose) => tenantSessionRefusal(state, mustChange, purpose));
  assert.deepEqual(row("not_enrolled", false), [null, null, null, null]);
  assert.deepEqual(row("not_enrolled", true), [null, "PASSWORD_CHANGE_REQUIRED", null, "PASSWORD_CHANGE_REQUIRED"]);
  assert.deepEqual(row("verified", false), [null, null, null, null]);
  assert.deepEqual(row("enrollment_required", false), [null, null, "MFA_REQUIRED", "MFA_REQUIRED"]);
  assert.deepEqual(row("verify_required", true), [null, null, "MFA_REQUIRED", "MFA_REQUIRED"]);
});

test("已填收款账户：待审核、在用算；撤回、驳回、被替换不算", () => {
  assert.equal(tenantMfaRequired([]), false);
  assert.equal(tenantMfaRequired(["withdrawn", "rejected"]), false);
  assert.equal(tenantMfaRequired(["superseded"]), false);
  assert.equal(tenantMfaRequired(["rejected", "pending"]), true);
  assert.equal(tenantMfaRequired(["active"]), true);
});

test("敏感操作的验证：绑定过的输动态码；提交收款账户没绑定先绑定；改密码只在强制时先绑定", () => {
  assert.equal(tenantStepUp("payout_account", true, false), "code");
  assert.equal(tenantStepUp("payout_account", false, false), "enroll_first");
  assert.equal(tenantStepUp("payout_account", false, true), "enroll_first");
  assert.equal(tenantStepUp("password_change", true, false), "code");
  assert.equal(tenantStepUp("password_change", false, true), "enroll_first");
  assert.equal(tenantStepUp("password_change", false, false), "none");
});
