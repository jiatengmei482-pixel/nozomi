/**
 * 供应商账号的两步验证（M12-02，ADR 0111）：照平台员工的做法（services/platform-mfa.ts，ADR 0030），同一套算法、同一种存储。
 *
 * - 密钥：20 字节随机数，Base32 后用 SecretBox 加密（用途 `tenant-totp-secret`，附加数据是「租户编号:用户编号」）存在 `tenant_users.totp_secret`；
 *   原文只在开始绑定的那一次应答里出现。
 * - 绑定要确认、防重放、限速（单独一组计数 `tenant-mfa`）、恢复码（10 个、只显示一次、库里只存 SHA-256）都和平台相同。
 * - 和平台不同的地方：
 *   - 不是所有供应商都强制：已填收款账户（待审核或在用）的供应商强制，其余可选开启；可选的可以自己关掉（要输入一次动态码）。
 *   - 敏感操作（提交收款账户、改密码）要当场输入一次动态码（`consumeTenantStepUp`），不只看会话是否验证过。
 *   - 平台重置走双人复核（`TENANT_USER_MFA_RESET`），旧会话靠 `mfa_reset_at` 失效（平台角色碰不到租户会话表）。
 * 全部读写都在令牌所属租户的事务里（租户编号只来自令牌）；平台重置在平台事务里，条件带租户。每一步都写审计日志，失败的尝试也写。
 */
import { randomBytes, randomInt } from "node:crypto";
import {
  ENROLLMENT_TTL_MS,
  TOTP_SECRET_BYTES,
  base32Decode,
  base32Encode,
  checkTotp,
  newRecoveryCodes,
  normalizeRecoveryCode,
  otpauthUri,
  tenantStepUp,
} from "@nozomi/domain";
import type { AppContext } from "../context.ts";
import { type Db, withPlatformTx, withTenantTx } from "../db/context.ts";
import { AppError } from "../errors.ts";
import { SecretBox, SecretBoxError } from "../integrations/secret-box.ts";
import type { Approval } from "../repos/approvals.ts";
import { type AuditAction, type AuditOrigin, type AuditValues, insertAuditLog } from "../repos/audit-logs.ts";
import { tenantName } from "../repos/billing.ts";
import {
  type TenantMfaMethod,
  type TenantUser,
  type TenantUserSecrets,
  activateTenantPendingTotp,
  claimTenantTotpStep,
  clearTenantTotp,
  countTenantUnusedRecoveryCodes,
  deleteOtherTenantSessions,
  findTenantSessionUser,
  listTenantUsersForPlatform,
  lockTenantUser,
  markTenantSessionVerified,
  replaceTenantRecoveryCodes,
  setTenantPendingTotp,
  tenantMfaEnforced,
  useTenantRecoveryCode,
} from "../repos/tenant-users.ts";
import { type ApprovalKind, requestApproval } from "./approvals.ts";
import { consoleOrigin, platformActor, tenantActor } from "./audit.ts";
import {
  mfaAlreadyEnrolled,
  mfaAlreadyVerified,
  mfaCodeInvalid,
  mfaCodeRequired,
  mfaCodeReused,
  mfaEncryptionNotConfigured,
  mfaEnrollmentNotStarted,
  mfaNotEnrolled,
  mfaSecretUnavailable,
  notFound,
  unauthenticated,
} from "./errors.ts";
import { clearLoginReservation, reserveLogin } from "./login-guard.ts";
import { tenantMfaText } from "./tenant-mfa-texts.ts";
import type { PlatformPrincipal } from "./platform-auth.ts";
import { type FactorInput, hashRecoveryCode, hmacSha1 } from "./platform-mfa.ts";
import type { TenantPrincipal } from "./tenant-auth.ts";

/** 验证器 App 里显示的发行方 */
export const TENANT_TOTP_ISSUER = tenantMfaText("issuer");

const PURPOSE = "tenant-totp-secret";

function owner(tenantId: string, userId: string): string {
  return `${tenantId}:${userId}`;
}

function requireBox(ctx: { secretBox: SecretBox | null }): SecretBox {
  if (ctx.secretBox === null) throw mfaEncryptionNotConfigured();
  return ctx.secretBox;
}

function openSecret(box: SecretBox, tenantId: string, userId: string, sealed: string): Uint8Array {
  try {
    const key = base32Decode(box.open(PURPOSE, owner(tenantId, userId), sealed));
    if (key === null) throw new SecretBoxError();
    return key;
  } catch (err) {
    if (err instanceof SecretBoxError) throw mfaSecretUnavailable();
    throw err;
  }
}

type FactorFailure = "INVALID" | "REUSED";

/** 核对一个因素（动态码或恢复码）并把它「用掉」，在调用方的事务里。`secrets` 是刚锁住读到的账号。 */
async function consumeFactor(db: Db, box: SecretBox, secrets: TenantUserSecrets, input: FactorInput, now: Date): Promise<{ ok: true; method: "totp" | "recovery_code" } | { ok: false; reason: FactorFailure }> {
  const { tenantId, id: userId } = secrets.user;
  if (input.recoveryCode !== undefined) {
    const normalized = normalizeRecoveryCode(input.recoveryCode);
    if (normalized === null) return { ok: false, reason: "INVALID" };
    return (await useTenantRecoveryCode(db, tenantId, userId, hashRecoveryCode(normalized), now)) ? { ok: true, method: "recovery_code" } : { ok: false, reason: "INVALID" };
  }
  if (secrets.totpSecret === null || input.code === undefined) return { ok: false, reason: "INVALID" };
  const checked = checkTotp(hmacSha1, openSecret(box, tenantId, userId, secrets.totpSecret), input.code, now.getTime(), secrets.totpLastStep);
  if (!checked.ok) return checked;
  if (!(await claimTenantTotpStep(db, tenantId, userId, secrets.totpSecret, checked.step))) return { ok: false, reason: "REUSED" };
  return { ok: true, method: "totp" };
}

function factorError(reason: FactorFailure): AppError {
  return reason === "REUSED" ? mfaCodeReused() : mfaCodeInvalid();
}

function hashCodes(codes: readonly string[]): string[] {
  return codes.map((code) => hashRecoveryCode(normalizeRecoveryCode(code) as string));
}

async function auditMfa(db: Db, origin: AuditOrigin, user: TenantUser, action: AuditAction, after: AuditValues | null): Promise<void> {
  await insertAuditLog(db, origin, { tenantId: user.tenantId, resource: "tenant_user", resourceId: user.id, action, before: null, after });
}

/** 失败的尝试单独写一条审计（自己的事务：核对失败时业务事务要回滚，审计不能跟着没了）。 */
async function auditFailure(ctx: AppContext, principal: TenantPrincipal, ip: string, step: string, reason: FactorFailure): Promise<void> {
  await withTenantTx(ctx.pool, principal.tenantId, (db) => auditMfa(db, consoleOrigin(tenantActor(principal.user), ip, ctx.now()), principal.user, "mfa_failed", { step, reason }));
}

async function lockActive(db: Db, principal: TenantPrincipal): Promise<TenantUserSecrets> {
  const locked = await lockTenantUser(db, principal.tenantId, principal.user.id);
  if (!locked || locked.user.status !== "active") throw unauthenticated();
  return locked;
}

/** 登录的第二步：账号绑定过、这个会话还没验证，输入动态码或恢复码。通过后会话延长到令牌的过期时间。 */
export async function verifyTenantSecondFactor(ctx: AppContext, principal: TenantPrincipal, input: FactorInput, ip: string): Promise<{ user: TenantUser; method: TenantMfaMethod; recoveryCodesRemaining: number }> {
  if (principal.secondFactor === "verified") throw mfaAlreadyVerified();
  if (principal.secondFactor !== "verify_required") throw mfaNotEnrolled();
  const box = requireBox(ctx);
  const now = ctx.now();
  const { tenantId } = principal;
  const reservation = await reserveLogin(ctx, "tenant-mfa", principal.user.email, ip, now);
  const result = await withTenantTx(ctx.pool, tenantId, async (db) => {
    const locked = await lockActive(db, principal);
    if (locked.totpSecret === null) throw mfaNotEnrolled();
    const consumed = await consumeFactor(db, box, locked, input, now);
    if (!consumed.ok) return consumed;
    if (!(await markTenantSessionVerified(db, tenantId, principal.sessionId, consumed.method, principal.tokenExpiresAt, now))) {
      throw (await findTenantSessionUser(db, tenantId, principal.sessionId, locked.user.id, now)) ? mfaAlreadyVerified() : unauthenticated();
    }
    const remaining = await countTenantUnusedRecoveryCodes(db, tenantId, locked.user.id);
    await auditMfa(db, consoleOrigin(tenantActor(locked.user), ip, now), locked.user, "mfa_verify", { method: consumed.method, ...(consumed.method === "recovery_code" ? { recovery_codes_remaining: remaining } : {}) });
    return { ok: true as const, user: locked.user, method: consumed.method, remaining };
  });
  if (!result.ok) {
    await auditFailure(ctx, principal, ip, "verify", result.reason);
    throw factorError(result.reason);
  }
  await clearLoginReservation(ctx, reservation);
  return { user: result.user, method: result.method, recoveryCodesRemaining: result.remaining };
}

export interface TenantEnrollmentStart {
  /** Base32 的密钥原文：只在这一次应答里出现 */
  secret: string;
  otpauthUri: string;
  expiresAt: Date;
}

/**
 * 开始绑定：生成一个新密钥，等本人输入一次它算出的动态码确认。
 * - 账号没绑定（会话待绑定，或可选的供应商里自己开启）：直接开始；
 * - 换手机（账号绑定过、会话已验证）：先输入现在的动态码或一个恢复码；
 * - 账号绑定过、会话还没验证：不行（先输入动态码登录，只知道密码的人不能借重新绑定绕过）。
 */
export async function startTenantEnrollment(ctx: AppContext, principal: TenantPrincipal, input: FactorInput, ip: string): Promise<TenantEnrollmentStart> {
  if (principal.secondFactor === "verify_required") throw mfaAlreadyEnrolled();
  const box = requireBox(ctx);
  const now = ctx.now();
  const { tenantId } = principal;
  const secret = base32Encode(randomBytes(TOTP_SECRET_BYTES));
  const sealed = box.seal(PURPOSE, owner(tenantId, principal.user.id), secret);
  const expiresAt = new Date(now.getTime() + ENROLLMENT_TTL_MS);
  const rebind = principal.user.totpEnabledAt !== null;
  if (rebind && principal.secondFactor !== "verified") throw mfaAlreadyEnrolled();
  if (rebind && input.code === undefined && input.recoveryCode === undefined) throw mfaCodeRequired();
  const reservation = rebind ? await reserveLogin(ctx, "tenant-mfa", principal.user.email, ip, now) : null;
  const failure = await withTenantTx(ctx.pool, tenantId, async (db) => {
    const locked = await lockActive(db, principal);
    if (!rebind && locked.totpSecret !== null) throw mfaAlreadyEnrolled();
    if (rebind) {
      if (locked.totpSecret === null) throw mfaNotEnrolled();
      const consumed = await consumeFactor(db, box, locked, input, now);
      if (!consumed.ok) return consumed.reason;
    }
    await setTenantPendingTotp(db, tenantId, locked.user.id, sealed, expiresAt);
    await auditMfa(db, consoleOrigin(tenantActor(locked.user), ip, now), locked.user, "mfa_enroll_start", { rebind });
    return null;
  });
  if (failure !== null) {
    await auditFailure(ctx, principal, ip, "enroll_start", failure);
    throw factorError(failure);
  }
  if (reservation) await clearLoginReservation(ctx, reservation);
  return { secret, otpauthUri: otpauthUri({ issuer: TENANT_TOTP_ISSUER, account: principal.user.email, secretBase32: secret }), expiresAt };
}

/**
 * 确认绑定：输入新密钥算出的动态码。通过后新密钥生效（换手机时旧的同时作废），生成一组新的恢复码（原文只在这一次应答里）；
 * 这个会话算完成了两步验证；这个账号的其他会话全部失效。
 */
export async function confirmTenantEnrollment(ctx: AppContext, principal: TenantPrincipal, code: string, ip: string): Promise<{ user: TenantUser; recoveryCodes: string[] }> {
  if (principal.secondFactor === "verify_required") throw mfaAlreadyEnrolled();
  const box = requireBox(ctx);
  const now = ctx.now();
  const { tenantId } = principal;
  const reservation = await reserveLogin(ctx, "tenant-mfa", principal.user.email, ip, now);
  const recoveryCodes = newRecoveryCodes(randomInt);
  const result = await withTenantTx(ctx.pool, tenantId, async (db) => {
    const locked = await lockActive(db, principal);
    const rebind = locked.totpSecret !== null;
    if (rebind && principal.secondFactor !== "verified") throw mfaAlreadyEnrolled();
    if (locked.totpPendingSecret === null || locked.totpPendingExpiresAt === null || locked.totpPendingExpiresAt.getTime() <= now.getTime()) throw mfaEnrollmentNotStarted();
    const checked = checkTotp(hmacSha1, openSecret(box, tenantId, locked.user.id, locked.totpPendingSecret), code, now.getTime(), null);
    if (!checked.ok) return { ok: false as const, reason: checked.reason };
    await activateTenantPendingTotp(db, tenantId, locked.user.id, locked.totpPendingSecret, checked.step, now);
    await replaceTenantRecoveryCodes(db, tenantId, locked.user.id, hashCodes(recoveryCodes), now);
    if (principal.secondFactor !== "verified") {
      if (!(await markTenantSessionVerified(db, tenantId, principal.sessionId, "enrollment", principal.tokenExpiresAt, now))) throw unauthenticated();
    } else if (!(await findTenantSessionUser(db, tenantId, principal.sessionId, locked.user.id, now))) {
      throw unauthenticated();
    }
    await deleteOtherTenantSessions(db, tenantId, locked.user.id, principal.sessionId);
    await auditMfa(db, consoleOrigin(tenantActor(locked.user), ip, now), locked.user, "mfa_enroll", { rebind, recovery_codes: recoveryCodes.length });
    return { ok: true as const, user: (await lockTenantUser(db, tenantId, locked.user.id))?.user ?? locked.user };
  });
  if (!result.ok) {
    await auditFailure(ctx, principal, ip, "enroll_confirm", result.reason);
    throw factorError(result.reason);
  }
  await clearLoginReservation(ctx, reservation);
  return { user: result.user, recoveryCodes };
}

/** 重新生成恢复码：要输入现在的动态码（或一个恢复码）；旧的整组作废，新的只显示这一次。 */
export async function regenerateTenantRecoveryCodes(ctx: AppContext, principal: TenantPrincipal, input: FactorInput, ip: string): Promise<string[]> {
  if (input.code === undefined && input.recoveryCode === undefined) throw mfaCodeRequired();
  const box = requireBox(ctx);
  const now = ctx.now();
  const { tenantId } = principal;
  const reservation = await reserveLogin(ctx, "tenant-mfa", principal.user.email, ip, now);
  const recoveryCodes = newRecoveryCodes(randomInt);
  const failure = await withTenantTx(ctx.pool, tenantId, async (db) => {
    const locked = await lockActive(db, principal);
    if (locked.totpSecret === null) throw mfaNotEnrolled();
    const consumed = await consumeFactor(db, box, locked, input, now);
    if (!consumed.ok) return consumed.reason;
    await replaceTenantRecoveryCodes(db, tenantId, locked.user.id, hashCodes(recoveryCodes), now);
    await auditMfa(db, consoleOrigin(tenantActor(locked.user), ip, now), locked.user, "mfa_recovery_codes", { count: recoveryCodes.length });
    return null;
  });
  if (failure !== null) {
    await auditFailure(ctx, principal, ip, "recovery_codes", failure);
    throw factorError(failure);
  }
  await clearLoginReservation(ctx, reservation);
  return recoveryCodes;
}

export function mfaRequiredByTenant(): AppError {
  return new AppError(409, "MFA_REQUIRED_BY_TENANT", tenantMfaText("requiredByTenant"));
}

/**
 * 自己关掉两步验证（只有不强制的供应商能关）：要输入一次动态码或恢复码。密钥、恢复码作废；这个会话照常可用。
 * 供应商强制时 409 `MFA_REQUIRED_BY_TENANT`（检查和清除在同一个事务里，和提交收款账户的并发由账号行锁排好先后——提交要先锁同一行核对动态码）。
 */
export async function disableTenantMfa(ctx: AppContext, principal: TenantPrincipal, input: FactorInput, ip: string): Promise<TenantUser> {
  if (input.code === undefined && input.recoveryCode === undefined) throw mfaCodeRequired();
  const box = requireBox(ctx);
  const now = ctx.now();
  const { tenantId } = principal;
  const reservation = await reserveLogin(ctx, "tenant-mfa", principal.user.email, ip, now);
  const result = await withTenantTx(ctx.pool, tenantId, async (db) => {
    const locked = await lockActive(db, principal);
    if (locked.totpSecret === null) throw mfaNotEnrolled();
    if (await tenantMfaEnforced(db, tenantId)) throw mfaRequiredByTenant();
    const consumed = await consumeFactor(db, box, locked, input, now);
    if (!consumed.ok) return consumed;
    await clearTenantTotp(db, tenantId, locked.user.id, now);
    await auditMfa(db, consoleOrigin(tenantActor(locked.user), ip, now), locked.user, "mfa_disable", { method: consumed.method });
    return { ok: true as const, user: (await lockTenantUser(db, tenantId, locked.user.id))?.user ?? locked.user };
  });
  if (!result.ok) {
    await auditFailure(ctx, principal, ip, "disable", result.reason);
    throw factorError(result.reason);
  }
  await clearLoginReservation(ctx, reservation);
  return result.user;
}

export function tenantRecoveryCodesRemaining(ctx: AppContext, principal: TenantPrincipal): Promise<number> {
  return withTenantTx(ctx.pool, principal.tenantId, (db) => countTenantUnusedRecoveryCodes(db, principal.tenantId, principal.user.id));
}

export function mfaStepUpEnrollFirst(): AppError {
  return new AppError(403, "MFA_ENROLLMENT_REQUIRED", tenantMfaText("enrollmentRequired"));
}

/**
 * 敏感操作（提交收款账户、改密码）的当场验证（ADR 0111）：已绑定的要输入一次动态码或恢复码；没绑定的先绑定（403 `MFA_ENROLLMENT_REQUIRED`）；
 * 改密码时账号没绑定、供应商又不强制，不用验证。核对和「用掉」在自己的事务里做：通过之后就算这次操作别的地方失败，动态码也不能再用。
 * 失败写审计（`mfa_failed`，`step` 是操作名）。
 */
export async function consumeTenantStepUp(ctx: AppContext, principal: TenantPrincipal, operation: "payout_account" | "password_change", input: FactorInput, ip: string): Promise<void> {
  const required = principal.mfaRequired;
  const enrolled = principal.user.totpEnabledAt !== null;
  const need = tenantStepUp(operation, enrolled, required);
  if (need === "none") return;
  if (need === "enroll_first") throw mfaStepUpEnrollFirst();
  if (input.code === undefined && input.recoveryCode === undefined) throw mfaCodeRequired();
  const box = requireBox(ctx);
  const now = ctx.now();
  const { tenantId } = principal;
  const reservation = await reserveLogin(ctx, "tenant-mfa", principal.user.email, ip, now);
  const failure = await withTenantTx(ctx.pool, tenantId, async (db) => {
    const locked = await lockActive(db, principal);
    if (locked.totpSecret === null) throw mfaStepUpEnrollFirst();
    const consumed = await consumeFactor(db, box, locked, input, now);
    return consumed.ok ? null : consumed.reason;
  });
  if (failure !== null) {
    await auditFailure(ctx, principal, ip, operation, failure);
    throw factorError(failure);
  }
  await clearLoginReservation(ctx, reservation);
}

// ---- 运营后台 ----

export interface TenantAccountMfa {
  user: TenantUser;
  recoveryCodesRemaining: number;
}

/** 一家供应商的全部账号和两步验证状态，以及这家是否强制。 */
export async function listTenantAccountsMfa(ctx: AppContext, tenantId: string): Promise<{ mfaRequired: boolean; items: TenantAccountMfa[] }> {
  return withPlatformTx(
    ctx.pool,
    async (db) => {
      const exists = await db.query("select 1 from tenants where id = $1", [tenantId]);
      if (exists.rowCount === 0) throw notFound(tenantMfaText("tenant"));
      const users = await listTenantUsersForPlatform(db, tenantId);
      return { mfaRequired: await tenantMfaEnforced(db, tenantId), items: users.map(({ recoveryCodesRemaining, ...user }) => ({ user, recoveryCodesRemaining })) };
    },
    { snapshot: true },
  );
}

/**
 * 发起重置一个供应商账号的两步验证（双人复核 `tenant_user.mfa_reset`，ADR 0111）。
 * 和平台员工的重置同一理由要两个人：重置两步验证 + 给管理员发密码重置链接（单人就能发）= 接管这个账号，而这个账号能改收款账户。
 */
export async function requestTenantUserMfaReset(ctx: AppContext, principal: PlatformPrincipal, tenantId: string, userId: string, note: string | null, ip: string): Promise<Approval> {
  const now = ctx.now();
  return withPlatformTx(ctx.pool, async (db) => {
    const found = await lockTenantUser(db, tenantId, userId);
    if (found === null) throw notFound(tenantMfaText("account"));
    if (found.totpSecret === null) throw mfaNotEnrolled();
    const name = await tenantName(db, tenantId);
    return requestApproval(db, consoleOrigin(platformActor(principal.user), ip, now), principal, {
      kind: TENANT_USER_MFA_RESET,
      resourceId: userId,
      summary: tenantMfaText("resetSummary", { tenant: name, email: found.user.email }),
      payload: { tenant_id: tenantId, tenant_name: name, user_id: userId, email: found.user.email, name: found.user.name, role: found.user.role },
      before: { mfa_enabled: true },
      baseVersion: null,
      note,
    });
  });
}

export const TENANT_USER_MFA_RESET: ApprovalKind = {
  kind: "tenant_user.mfa_reset",
  resource: "tenant_user",
  readAction: "tenant.read",
  requestAction: "tenant.edit",
  reviewAction: "tenant.approve",
  async apply(db, approval, origin) {
    const tenantId = approval.payload["tenant_id"] as string;
    const userId = approval.payload["user_id"] as string;
    const found = await lockTenantUser(db, tenantId, userId);
    if (found === null) throw notFound(tenantMfaText("account"));
    // 发起之后对方已经自己关掉、或被重置过
    if (found.totpSecret === null) throw mfaNotEnrolled();
    const now = origin.occurredAt;
    await clearTenantTotp(db, tenantId, userId, now, now);
    await insertAuditLog(db, origin, {
      tenantId,
      resource: "tenant_user",
      resourceId: userId,
      action: "mfa_reset",
      before: { mfa_enabled: true },
      after: { mfa_enabled: false, approval_id: approval.id, requested_by: approval.requestedBy.id },
    });
  },
};

export const TENANT_MFA_APPROVAL_KINDS: readonly ApprovalKind[] = [TENANT_USER_MFA_RESET];
