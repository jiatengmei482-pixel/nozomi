/**
 * 平台员工登录的先后顺序（M4-05，ADR 0030）：密码 → 两步验证（第一次是绑定，之后每次输入动态码）→ 必须修改密码时先改密码 → 正常使用。
 *
 * 密码正确就建会话、发令牌（和 ADR 0013 一样，令牌只是会话的凭证），但这个会话在完成两步验证之前是「待验证」的：
 * 只能查看自己、退出、做两步验证；完成之后同一个令牌恢复正常，不用重新登录。判断在鉴权函数里统一做，新接口默认被拦。
 */
import type { SessionPurpose } from "./temporary-password.ts";

/** 会话的两步验证状态 */
export type SecondFactorState =
  /** 这个会话已经通过两步验证 */
  | "verified"
  /** 账号绑定过验证器，这个会话还没输入动态码（或恢复码） */
  | "verify_required"
  /** 账号还没绑定验证器（新员工、上线前就有的账号、被重置过的账号）：先绑定 */
  | "enrollment_required";

export function secondFactorState(sessionVerified: boolean, enrolled: boolean): SecondFactorState {
  if (sessionVerified) return "verified";
  return enrolled ? "verify_required" : "enrollment_required";
}

/**
 * 平台接口声明的用途：
 * - `self_service`：查看自己、退出——任何状态都放行；
 * - `second_factor`：两步验证本身（输入动态码、绑定）——待验证时放行；验证过之后按普通接口对待（必须改密码时被拦）；
 * - `password_change`：修改自己的密码——要先完成两步验证（否则只知道密码的人能把本人锁在门外）；必须改密码时放行；
 * - `general`：其余一切。
 */
export type PlatformSessionPurpose = SessionPurpose | "second_factor" | "password_change";

export type PlatformSessionRefusal = "MFA_REQUIRED" | "PASSWORD_CHANGE_REQUIRED";

/** 这个请求能不能放行；不能时给出原因。两步验证在前，改密码在后。 */
export function platformSessionRefusal(state: SecondFactorState, mustChangePassword: boolean, purpose: PlatformSessionPurpose): PlatformSessionRefusal | null {
  if (purpose === "self_service") return null;
  if (state !== "verified") return purpose === "second_factor" ? null : "MFA_REQUIRED";
  if (mustChangePassword && purpose !== "password_change") return "PASSWORD_CHANGE_REQUIRED";
  return null;
}

/** 密码正确、还没做两步验证的会话多久过期：15 分钟（够装好验证器 App 并绑定；过了就重新输密码） */
export const PENDING_SESSION_TTL_MS = 15 * 60 * 1000;
/** 开始绑定后，生成的密钥多久内必须确认（输入一次动态码） */
export const ENROLLMENT_TTL_MS = 15 * 60 * 1000;

// ---- 供应商账号（M12-02，ADR 0111） ----

/**
 * 供应商账号这一次会话的两步验证状态。比平台多一种 `not_enrolled`：账号没绑定、供应商也不强制——照常可用（可选开启）。
 * - 绑定过的账号：每次登录都要输入动态码（不管供应商强不强制）；
 * - 没绑定、供应商强制（已填收款账户）：先绑定；
 * - 没绑定、供应商不强制：`not_enrolled`。
 */
export type TenantSecondFactorState = SecondFactorState | "not_enrolled";

export function tenantSecondFactorState(sessionVerified: boolean, enrolled: boolean, required: boolean): TenantSecondFactorState {
  return sessionVerified ? "verified" : tenantLoginSecondFactor(enrolled, required);
}

/** 刚登录（会话还没验证）时的状态：绑定过的输动态码；没绑定的看供应商强不强制。 */
export function tenantLoginSecondFactor(enrolled: boolean, required: boolean): Exclude<TenantSecondFactorState, "verified"> {
  if (enrolled) return "verify_required";
  return required ? "enrollment_required" : "not_enrolled";
}

/** 供应商账号的请求能不能放行：`not_enrolled` 等同已通过；其余和平台同一规则（两步验证在前，必须先改密码在后）。 */
export function tenantSessionRefusal(state: TenantSecondFactorState, mustChangePassword: boolean, purpose: PlatformSessionPurpose): PlatformSessionRefusal | null {
  return platformSessionRefusal(state === "not_enrolled" ? "verified" : state, mustChangePassword, purpose);
}

/**
 * 收款账户处于这些状态时，这家供应商算「已填收款账户」，所有能登录的账号必须开启两步验证（业主 2026-11-25）。
 * 待审核也算：提交了就进入强制，不等平台批准；撤回、被驳回的不算（等于没填）；被替换的旧账户总伴着一个在用的新账户。
 */
export const MFA_ENFORCING_PAYOUT_STATUSES = ["pending", "active"] as const;

export function tenantMfaRequired(payoutStatuses: readonly string[]): boolean {
  return payoutStatuses.some((status) => (MFA_ENFORCING_PAYOUT_STATUSES as readonly string[]).includes(status));
}

/**
 * 敏感操作（提交收款账户、改密码）要不要当场输入一次动态码，账号没绑定时怎么办：
 * - `code`：已绑定——输入一次动态码或恢复码；
 * - `enroll_first`：没绑定——先绑定（提交收款账户一律如此；改密码只在供应商强制时，这时会话本来就被拦着先绑定）；
 * - `none`：不用（没绑定、供应商不强制时改密码，仍只核对当前密码：否则「可选开启」的供应商改个密码也被逼着绑定）。
 */
export type TenantStepUp = "code" | "enroll_first" | "none";

export function tenantStepUp(operation: "payout_account" | "password_change", enrolled: boolean, required: boolean): TenantStepUp {
  if (enrolled) return "code";
  if (operation === "payout_account" || required) return "enroll_first";
  return "none";
}
