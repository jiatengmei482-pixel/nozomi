/**
 * 租户用户的登录、会话校验、退出、接受邀请。
 *
 * 登录和接受邀请是仅有的两个「还不知道租户」的入口：先在登录前事务里按邮箱 / 邀请令牌定位到
 * （租户编号，用户编号）——那个事务读不到 tenant_users，只能调用两个定位函数——
 * 之后的读写全部回到那个租户的事务里做，行级安全照常生效。
 */
import {
  PENDING_SESSION_TTL_MS,
  type PlatformSessionPurpose,
  type TenantAction,
  type TenantSecondFactorState,
  checkPasswordStrength,
  maskLoginEmail,
  tenantReadOnly,
  tenantRoleCan,
  tenantSecondFactorState,
  tenantSessionRefusal,
} from "@nozomi/domain";
import { AppError } from "../errors.ts";
import { hashInviteToken } from "../auth/invite-token.ts";
import { hashResetToken, tenantIdOfResetToken } from "../auth/reset-token.ts";
import { hashPassword, sameStoredPassword, verifyPassword, verifyPasswordAgainstNothing } from "../auth/password.ts";
import { issueSession } from "../auth/session.ts";
import { verifyAccessToken } from "../auth/token.ts";
import type { AppContext } from "../context.ts";
import { withPreAuthTx, withTenantTx } from "../db/context.ts";
import type { Page, SequenceCursor } from "../pagination.ts";
import { type AuditLog, type AuditValues, type TenantAuditLogFilter, insertAuditLog, listTenantAuditLogs } from "../repos/audit-logs.ts";
import {
  type TenantUser,
  type TenantUserSecrets,
  activateTenantUser,
  deleteOtherTenantSessions,
  deleteTenantSession,
  deleteTenantSessionsOfUser,
  findTenantSessionAuth,
  findTenantSessionUser,
  findTenantUserByResetToken,
  findTenantUserSecrets,
  insertTenantSession,
  lockTenantUser,
  resetTenantUserPassword,
  setTenantUserPassword,
  locateTenantUserByEmailAcrossTenants,
  locateTenantUserByInviteTokenAcrossTenants,
  tenantMfaEnforced,
} from "../repos/tenant-users.ts";
import { type Tenant, findOwnTenant } from "../repos/tenants.ts";
import { ANONYMOUS_ACTOR, consoleOrigin, tenantActor } from "./audit.ts";
import {
  accountDisabled,
  currentPasswordIncorrect,
  emailCodeInvalid,
  forbidden,
  invalidCredentials,
  inviteInvalid,
  mfaRequired,
  passwordChangeRequired,
  passwordUnchanged,
  resetTokenInvalid,
  unauthenticated,
  weakPassword,
} from "./errors.ts";
import { type EmailLoginLog, type VerifyEmailCodeInput, assertPasswordLoginOpen, settleEmailCodeLogin, verifyEmailCode } from "./email-login.ts";
import { clearLoginReservation, reserveLogin } from "./login-guard.ts";
import {
  type AcceptInviteInput,
  type ChangePasswordInput,
  type LoginInput,
  type ResetPasswordInput,
  inviteUsable,
  resetTokenUsable,
} from "./platform-auth.ts";
import type { FactorInput } from "./platform-mfa.ts";
import { consumeTenantStepUp } from "./tenant-mfa.ts";

export interface TenantLoginResult {
  accessToken: string;
  expiresAt: Date;
  user: TenantUser;
  tenant: Tenant;
  /** 这个会话接下来要做什么（ADR 0111）：输入动态码、先绑定，或者不用（`not_enrolled`：没绑定、供应商也不强制） */
  secondFactor: Exclude<TenantSecondFactorState, "verified">;
}

type LoginFailure = "unknown_email" | "not_activated" | "wrong_password" | "account_disabled";

interface Located {
  secrets: TenantUserSecrets;
  tenant: Tenant;
}

export async function tenantLogin(ctx: AppContext, input: LoginInput, ip: string): Promise<TenantLoginResult> {
  await assertPasswordLoginOpen(ctx);
  const now = ctx.now();
  const reservation = await reserveLogin(ctx, "tenant", input.email, ip, now);
  const locator = await withPreAuthTx(ctx.pool, (db) => locateTenantUserByEmailAcrossTenants(db, input.email));
  const found: Located | null = locator
    ? await withTenantTx(ctx.pool, locator.tenantId, async (db) => {
        const secrets = await findTenantUserSecrets(db, locator.tenantId, locator.userId);
        const tenant = await findOwnTenant(db, locator.tenantId);
        return secrets && tenant ? { secrets, tenant } : null;
      })
    : null;
  const passwordHash = found?.secrets.passwordHash ?? null;
  const passwordMatches =
    passwordHash !== null
      ? await verifyPassword(input.password, passwordHash)
      : await verifyPasswordAgainstNothing(input.password);

  const failure: LoginFailure | null = !found
    ? "unknown_email"
    : passwordHash === null || found.secrets.user.status === "invited"
      ? "not_activated"
      : !passwordMatches
        ? "wrong_password"
        : found.secrets.user.status === "disabled"
          ? "account_disabled"
          : null;

  const reject = async (reason: LoginFailure): Promise<never> => {
    const origin = consoleOrigin(ANONYMOUS_ACTOR, ip, now);
    const after = { email: input.email, reason };
    if (found) {
      const { tenantId, id } = found.secrets.user;
      await withTenantTx(ctx.pool, tenantId, (db) =>
        insertAuditLog(db, origin, {
          tenantId,
          resource: "tenant_user",
          resourceId: id,
          action: "login_failed",
          before: null,
          after,
        }),
      );
    } else {
      await withPreAuthTx(ctx.pool, (db) =>
        insertAuditLog(db, origin, {
          tenantId: null,
          resource: "tenant_user",
          resourceId: null,
          action: "login_failed",
          before: null,
          after,
        }),
      );
    }
    throw reason === "account_disabled" ? accountDisabled() : invalidCredentials();
  };
  if (failure !== null || !found) return reject(failure ?? "unknown_email");

  // 密码是在事务外验证的（慢计算不持锁）。建会话前锁住用户再核对一次：这期间密码被改过或用户被停用，
  // 刚才的验证就不算数——否则「改密 / 重设让全部会话失效」之后，还会冒出一个用旧密码建的新会话。
  const verified = found.secrets;
  const opened = await openTenantSession(ctx, verified.user, found.tenant, ip, now, null, (locked) => sameStoredPassword(verified.passwordHash, locked.passwordHash));
  if (!opened) return reject("wrong_password");
  await clearLoginReservation(ctx, reservation);
  return opened;
}

/** 凭证（密码或邮箱验证码）核对通过之后建会话：两种登录方式走这同一段。账号不在用、`stillValid` 不成立时返回 null。 */
async function openTenantSession(
  ctx: AppContext,
  account: TenantUser,
  tenant: Tenant,
  ip: string,
  now: Date,
  auditAfter: AuditValues | null,
  stillValid: (locked: TenantUserSecrets) => boolean,
): Promise<TenantLoginResult | null> {
  const tenantId = account.tenantId;
  const session = issueSession(ctx.config.authJwtSecret, { audience: "tenant", userId: account.id, tenantId, role: account.role }, now);
  const opened = await withTenantTx(ctx.pool, tenantId, async (db) => {
    const locked = await lockTenantUser(db, tenantId, account.id);
    if (!locked || locked.user.status !== "active" || !stillValid(locked)) return null;
    // 要做两步验证的会话（账号绑定过，或供应商强制）先是「待验证」的：15 分钟内完成才延长到令牌的 8 小时（ADR 0111，同平台 ADR 0030）
    const secondFactor = tenantSecondFactorState(false, locked.totpSecret !== null, await tenantMfaEnforced(db, tenantId));
    if (secondFactor === "verified") return null;
    await insertTenantSession(db, tenantId, {
      id: session.sessionId,
      tenantId,
      userId: locked.user.id,
      createdAt: session.createdAt,
      expiresAt: secondFactor === "not_enrolled" ? session.expiresAt : new Date(Math.min(session.expiresAt.getTime(), now.getTime() + PENDING_SESSION_TTL_MS)),
    });
    await insertAuditLog(db, consoleOrigin(tenantActor(locked.user), ip, now), {
      tenantId,
      resource: "tenant_user",
      resourceId: locked.user.id,
      action: "login",
      before: null,
      after: auditAfter,
    });
    return { user: locked.user, secondFactor };
  });
  return opened ? { accessToken: session.accessToken, expiresAt: session.expiresAt, user: opened.user, tenant, secondFactor: opened.secondFactor } : null;
}

/**
 * 邮箱验证码登录（ADR 0050）：验证码只代替密码这一步。账号定位、租户编号都来自邮箱对应的账号，不来自请求；
 * 租户暂停、清退的处理和密码登录一样（暂停能登录，清退只读，在鉴权函数里判断）。
 */
export async function tenantEmailCodeLogin(ctx: AppContext, log: EmailLoginLog, input: VerifyEmailCodeInput, ip: string): Promise<TenantLoginResult> {
  const now = ctx.now();
  const passed = await verifyEmailCode(ctx, log, "tenant", input, ip, now);
  const locator = await withPreAuthTx(ctx.pool, (db) => locateTenantUserByEmailAcrossTenants(db, input.email));
  const found: Located | null = locator
    ? await withTenantTx(ctx.pool, locator.tenantId, async (db) => {
        const secrets = await findTenantUserSecrets(db, locator.tenantId, locator.userId);
        const tenant = await findOwnTenant(db, locator.tenantId);
        return secrets && tenant ? { secrets, tenant } : null;
      })
    : null;
  const reject = async (reason: "unknown_email" | "not_activated" | "account_disabled"): Promise<never> => {
    const origin = consoleOrigin(ANONYMOUS_ACTOR, ip, now);
    const entry = { resource: "tenant_user" as const, action: "login_failed" as const, before: null, after: { email: maskLoginEmail(input.email), reason, method: "email_code" } };
    if (found) {
      const { tenantId, id } = found.secrets.user;
      await withTenantTx(ctx.pool, tenantId, (db) => insertAuditLog(db, origin, { ...entry, tenantId, resourceId: id }));
    } else {
      await withPreAuthTx(ctx.pool, (db) => insertAuditLog(db, origin, { ...entry, tenantId: null, resourceId: null }));
    }
    throw reason === "account_disabled" ? accountDisabled() : emailCodeInvalid();
  };
  if (!found) return reject("unknown_email");
  if (found.secrets.user.status === "invited") return reject("not_activated");
  if (found.secrets.user.status === "disabled") return reject("account_disabled");
  const opened = await openTenantSession(ctx, found.secrets.user, found.tenant, ip, now, { method: "email_code" }, () => true);
  if (!opened) return reject("account_disabled");
  await settleEmailCodeLogin(ctx, "tenant", input.email, passed);
  return opened;
}

export interface TenantPrincipal {
  sessionId: string;
  /** 当前租户：只来自令牌，接口层不从请求参数或请求体里取 */
  tenantId: string;
  user: TenantUser;
  tenant: Tenant;
  /** 这个会话的两步验证状态（ADR 0111） */
  secondFactor: TenantSecondFactorState;
  /** 这家供应商是否强制两步验证（已填收款账户） */
  mfaRequired: boolean;
  /** 令牌的过期时间：完成两步验证时会话延长到这里 */
  tokenExpiresAt: Date;
}

/** 一次已登录的租户请求要做什么：需要哪个操作的权限；是不是「查看自己 / 改密码 / 退出」。 */
export interface TenantAccess {
  action?: TenantAction;
  /**
   * 不写就是 `general`：两步验证没完成、账号必须先修改密码时都会被拦下。
   * 查看自己、退出写 `self_service`；两步验证本身写 `second_factor`；修改密码写 `password_change`（同平台，ADR 0030、0111）。
   */
  purpose?: PlatformSessionPurpose;
}

/**
 * 校验租户访问令牌并核对数据库里的会话和用户：令牌无效、过期、会话已删除、用户不在用，都是 401。
 * 核对本身就在令牌所属租户的事务里做。租户被暂停不影响登录和会话（暂停的租户还要继续履约已有订单）；
 * 租户的当前状态随 `tenant` 一起返回，由前端提示。
 * 两步验证（ADR 0111）：账号绑定过、或这家供应商强制（已填收款账户）而会话还没完成时，除 `self_service`、`second_factor` 外一律
 * 403 `MFA_REQUIRED`（`details.status` 告诉前端去绑定还是去输入动态码）；之后，用户被标记为「必须先修改密码」时，
 * 除 `self_service`、`password_change` 外一律 403 `PASSWORD_CHANGE_REQUIRED`——和平台一侧同一套规则，在这里统一判断；新接口不声明用途就默认被拦。
 * 传了 `action` 时再检查当前角色（以数据库为准）有没有这个操作的权限，没有则 403。
 */
export async function authenticateTenant(
  ctx: AppContext,
  token: string | null,
  access: TenantAccess = {},
): Promise<TenantPrincipal> {
  const { action, purpose = "general" } = access;
  const now = ctx.now();
  const claims = token === null ? null : verifyAccessToken(ctx.config.authJwtSecret, "tenant", token, now);
  if (!claims || claims.tid === null) throw unauthenticated();
  const tenantId = claims.tid;
  const found = await withTenantTx(ctx.pool, tenantId, async (db) => {
    const auth = await findTenantSessionAuth(db, tenantId, claims.sid, claims.sub, now);
    const tenant = await findOwnTenant(db, tenantId);
    return auth && tenant ? { ...auth, tenant } : null;
  });
  if (!found || found.user.status !== "active") throw unauthenticated();
  const secondFactor = tenantSecondFactorState(found.sessionVerified, found.enrolled, found.mfaRequired);
  const refusal = tenantSessionRefusal(secondFactor, found.user.mustChangePassword, purpose);
  if (refusal === "MFA_REQUIRED") throw mfaRequired(secondFactor === "enrollment_required" ? "enrollment_required" : "verify_required");
  if (refusal === "PASSWORD_CHANGE_REQUIRED") throw passwordChangeRequired();
  if (action !== undefined && !tenantRoleCan(found.user.role, action)) throw forbidden(action);
  // 已清退：「只能查看历史和账单」，所有修改都拒绝（ADR 0028）
  if (action !== undefined && action.endsWith(".manage") && tenantReadOnly(found.tenant.status)) throw new AppError(409, "TENANT_TERMINATED", "这家供应商已清退，后台只能查看历史，不能再修改");
  return { sessionId: claims.sid, tenantId, user: found.user, tenant: found.tenant, secondFactor, mfaRequired: found.mfaRequired, tokenExpiresAt: new Date(claims.exp * 1000) };
}

export async function tenantLogout(ctx: AppContext, principal: TenantPrincipal, ip: string): Promise<void> {
  const now = ctx.now();
  const tenantId = principal.tenantId;
  await withTenantTx(ctx.pool, tenantId, async (db) => {
    await deleteTenantSession(db, tenantId, principal.sessionId);
    await insertAuditLog(db, consoleOrigin(tenantActor(principal.user), ip, now), {
      tenantId,
      resource: "tenant_user",
      resourceId: principal.user.id,
      action: "logout",
      before: null,
      after: null,
    });
  });
}

/**
 * 只核对邀请令牌还能不能用：不设置密码、不消费令牌、不写审计（见 `checkPlatformInvite`）。
 * 能用时什么也不返回，不透露账号和租户。
 */
export async function checkTenantInvite(ctx: AppContext, token: string): Promise<void> {
  const now = ctx.now();
  const locator = await withPreAuthTx(ctx.pool, (db) => locateTenantUserByInviteTokenAcrossTenants(db, hashInviteToken(token)));
  if (!locator) throw inviteInvalid();
  const invited = await withTenantTx(ctx.pool, locator.tenantId, (db) => findTenantUserSecrets(db, locator.tenantId, locator.userId));
  if (!invited || !inviteUsable(invited, now)) throw inviteInvalid();
}

/** 只核对重置令牌还能不能用，规则同 `checkTenantInvite`。 */
export async function checkTenantResetToken(ctx: AppContext, token: string): Promise<void> {
  const now = ctx.now();
  const tenantId = tenantIdOfResetToken(token);
  if (tenantId === null) throw resetTokenInvalid();
  const tokenHash = hashResetToken(token);
  const found = await withTenantTx(ctx.pool, tenantId, (db) => findTenantUserByResetToken(db, tenantId, tokenHash));
  if (!found || !resetTokenUsable(found, now)) throw resetTokenInvalid();
}

export async function acceptTenantInvite(ctx: AppContext, input: AcceptInviteInput, ip: string): Promise<TenantUser> {
  const now = ctx.now();
  const tokenHash = hashInviteToken(input.token);
  const locator = await withPreAuthTx(ctx.pool, (db) => locateTenantUserByInviteTokenAcrossTenants(db, tokenHash));
  if (!locator) throw inviteInvalid();
  const tenantId = locator.tenantId;
  const invited = await withTenantTx(ctx.pool, tenantId, (db) => findTenantUserSecrets(db, tenantId, locator.userId));
  if (!invited || !inviteUsable(invited, now)) throw inviteInvalid();
  const issues = checkPasswordStrength(input.password, invited.user.email);
  if (issues.length > 0) throw weakPassword(issues);
  const passwordHash = await hashPassword(input.password);
  return withTenantTx(ctx.pool, tenantId, async (db) => {
    const user = await activateTenantUser(db, tenantId, tokenHash, passwordHash, now);
    if (!user) throw inviteInvalid();
    await insertAuditLog(db, consoleOrigin(tenantActor(user), ip, now), {
      tenantId,
      resource: "tenant_user",
      resourceId: user.id,
      action: "accept_invite",
      before: { status: "invited" },
      after: { status: user.status },
    });
    return user;
  });
}

/**
 * 已登录的租户用户自己改密码：要提供当前密码（核对当前密码和登录一样限速）；账号绑定过两步验证时还要输入一次动态码或恢复码
 * （供应商强制而没绑定时会话本来就被拦着先绑定；ADR 0111）。动态码在核对当前密码之后才核对、才用掉。
 * 成功后这个用户的其他会话全部失效，当前会话保留；「必须先修改密码」的标记同时清掉。
 * 并发的处理和平台一侧相同（见 `changePlatformPassword`）：写入前锁住用户，确认本会话还在、
 * 库里的密码还是事务外验证过的那个；同一个当前密码只能被用来改一次。
 */
export async function changeTenantPassword(
  ctx: AppContext,
  principal: TenantPrincipal,
  input: ChangePasswordInput & { factor: FactorInput },
  ip: string,
): Promise<void> {
  const now = ctx.now();
  const { user, tenantId } = principal;
  const reservation = await reserveLogin(ctx, "tenant-change-password", user.email, ip, now);
  const current = await withTenantTx(ctx.pool, tenantId, (db) => findTenantUserSecrets(db, tenantId, user.id));
  const matches = current?.passwordHash
    ? await verifyPassword(input.currentPassword, current.passwordHash)
    : await verifyPasswordAgainstNothing(input.currentPassword);
  if (!matches) throw currentPasswordIncorrect();
  await clearLoginReservation(ctx, reservation);
  if (input.newPassword.normalize("NFKC") === input.currentPassword.normalize("NFKC")) throw passwordUnchanged();
  const issues = checkPasswordStrength(input.newPassword, user.email);
  if (issues.length > 0) throw weakPassword(issues);
  await consumeTenantStepUp(ctx, principal, "password_change", input.factor, ip);
  const passwordHash = await hashPassword(input.newPassword);
  await withTenantTx(ctx.pool, tenantId, async (db) => {
    const locked = await lockTenantUser(db, tenantId, user.id);
    if (!locked || locked.user.status !== "active") throw unauthenticated();
    if (!(await findTenantSessionUser(db, tenantId, principal.sessionId, user.id, now))) throw unauthenticated();
    if (!sameStoredPassword(current?.passwordHash ?? null, locked.passwordHash)) throw currentPasswordIncorrect();
    await setTenantUserPassword(db, tenantId, user.id, passwordHash, now);
    await deleteOtherTenantSessions(db, tenantId, user.id, principal.sessionId);
    await insertAuditLog(db, consoleOrigin(tenantActor(user), ip, now), {
      tenantId,
      resource: "tenant_user",
      resourceId: user.id,
      action: "change_password",
      before: null,
      after: null,
    });
  });
}

/**
 * 凭管理员发的一次性重置令牌设置新密码。成功后这个用户的全部会话失效。
 * 租户编号取自令牌本身（发令牌时写进去的），整个过程都在那个租户的事务里。
 */
export async function resetTenantPassword(ctx: AppContext, input: ResetPasswordInput, ip: string): Promise<TenantUser> {
  const now = ctx.now();
  const tenantId = tenantIdOfResetToken(input.token);
  if (tenantId === null) throw resetTokenInvalid();
  const tokenHash = hashResetToken(input.token);
  const found = await withTenantTx(ctx.pool, tenantId, (db) => findTenantUserByResetToken(db, tenantId, tokenHash));
  if (!found || !resetTokenUsable(found, now)) throw resetTokenInvalid();
  const issues = checkPasswordStrength(input.password, found.user.email);
  if (issues.length > 0) throw weakPassword(issues);
  const passwordHash = await hashPassword(input.password);
  return withTenantTx(ctx.pool, tenantId, async (db) => {
    const user = await resetTenantUserPassword(db, tenantId, tokenHash, passwordHash, now);
    if (!user) throw resetTokenInvalid();
    await deleteTenantSessionsOfUser(db, tenantId, user.id);
    await insertAuditLog(db, consoleOrigin(tenantActor(user), ip, now), {
      tenantId,
      resource: "tenant_user",
      resourceId: user.id,
      action: "reset_password",
      before: null,
      after: null,
    });
    return user;
  });
}

/** 租户管理员查本租户的操作日志。 */
export function listOwnAuditLogs(
  ctx: AppContext,
  tenantId: string,
  filter: TenantAuditLogFilter,
  limit: number,
  after: SequenceCursor | null,
): Promise<Page<AuditLog>> {
  return withTenantTx(ctx.pool, tenantId, (db) => listTenantAuditLogs(db, tenantId, filter, limit, after));
}
