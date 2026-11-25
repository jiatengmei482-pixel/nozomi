/**
 * /tenant/v1：租户用户的接口。这里只做鉴权、校验、调用、返回；流程在 services/。
 *
 * 租户编号只来自令牌（`principal.tenantId`）：这个文件里没有任何地方从请求参数或请求体读 tenant_id，
 * 校验结构里也没有这个字段，请求里带了会被丢掉。
 * 规则 4：这里的任何返回都不能包含对外价和加价比例。
 */
import type { FastifyInstance, FastifyRequest } from "fastify";
import { z } from "zod";
import { TENANT_ROLES, type TenantAction, type TenantRole, tenantPermissions } from "@nozomi/domain";
import { bearerToken } from "../auth/token.ts";
import type { AppContext } from "../context.ts";
import { decodeSequenceCursor, decodeTimeCursor } from "../pagination.ts";
import {
  type TenantPrincipal,
  acceptTenantInvite,
  authenticateTenant,
  changeTenantPassword,
  checkTenantInvite,
  checkTenantResetToken,
  listOwnAuditLogs,
  resetTenantPassword,
  tenantEmailCodeLogin,
  tenantLogin,
  tenantLogout,
} from "../services/tenant-auth.ts";
import {
  confirmTenantEnrollment,
  disableTenantMfa,
  regenerateTenantRecoveryCodes,
  startTenantEnrollment,
  tenantRecoveryCodesRemaining,
  verifyTenantSecondFactor,
} from "../services/tenant-mfa.ts";
import { codeSchema, confirmSchema, factorInput, factorSchema, recoveryCodeSchema } from "./platform-security.ts";
import { currentLoginMethods, requestEmailCode } from "../services/email-login.ts";
import { disableUser, inviteUser, issueUserPasswordReset, listUsers, updateUser } from "../services/tenant-users.ts";
import {
  acceptInviteSchema,
  auditFilterSchema,
  changePasswordSchema,
  emailCodeRequestSchema,
  emailCodeVerifySchema,
  emailSchema,
  loginSchema,
  pageQuerySchema,
  parseInput,
  personNameSchema,
  resetPasswordSchema,
  resourceId,
  tokenCheckSchema,
} from "../validation.ts";
import { emailCodeSentJson, inviteJson, loginMethodsJson, pageJson, tenantAuditLogJson, tenantJson, tenantUserJson } from "./serialize.ts";

const TENANT_ROLE_KEYS = TENANT_ROLES.map((role) => role.key) as [TenantRole, ...TenantRole[]];

const inviteUserSchema = z.object({
  email: emailSchema,
  name: personNameSchema,
  role: z.enum(TENANT_ROLE_KEYS),
});

/** 改密码：账号绑定过两步验证时还要一个动态码或恢复码（ADR 0111） */
const tenantChangePasswordSchema = changePasswordSchema.extend({ code: codeSchema.optional(), recovery_code: recoveryCodeSchema.optional() });

const updateUserSchema = z.object({
  name: personNameSchema,
  role: z.enum(TENANT_ROLE_KEYS),
  status: z.enum(["invited", "active", "disabled"]),
});

export function registerTenantRoutes(app: FastifyInstance, ctx: AppContext): void {
  /** 普通接口的鉴权：账号必须先修改密码时一律被拦（ADR 0013）。新接口都用这个。 */
  const authenticate = (request: FastifyRequest, action?: TenantAction): Promise<TenantPrincipal> =>
    authenticateTenant(ctx, bearerToken(request.headers.authorization), action === undefined ? {} : { action });
  /** 只给「查看自己、退出」两个接口用：两步验证没完成、账号必须先修改密码时也放行。 */
  const authenticateSelfService = (request: FastifyRequest): Promise<TenantPrincipal> =>
    authenticateTenant(ctx, bearerToken(request.headers.authorization), { purpose: "self_service" });
  /** 两步验证本身（输入动态码、绑定）：会话待验证时放行（ADR 0111） */
  const authenticateSecondFactor = (request: FastifyRequest): Promise<TenantPrincipal> =>
    authenticateTenant(ctx, bearerToken(request.headers.authorization), { purpose: "second_factor" });

  const loginJson = (result: Awaited<ReturnType<typeof tenantLogin>>): Record<string, unknown> => ({
    access_token: result.accessToken,
    token_type: "Bearer",
    expires_at: result.expiresAt.toISOString(),
    user: tenantUserJson(result.user),
    tenant: tenantJson(result.tenant),
    must_change_password: result.user.mustChangePassword,
    second_factor: { status: result.secondFactor },
  });

  app.post("/tenant/v1/auth/login", async (request) => {
    const input = parseInput(loginSchema, request.body, "body");
    return loginJson(await tenantLogin(ctx, input, request.ip));
  });

  app.get("/tenant/v1/auth/login-methods", async () => loginMethodsJson(await currentLoginMethods(ctx)));

  app.post("/tenant/v1/auth/email-code/request", async (request, reply) => {
    const input = parseInput(emailCodeRequestSchema, request.body, "body");
    await requestEmailCode(ctx, request.log, "tenant", input.email, request.ip);
    return reply.code(202).send(emailCodeSentJson());
  });

  app.post("/tenant/v1/auth/email-code/verify", async (request) => {
    const input = parseInput(emailCodeVerifySchema, request.body, "body");
    return loginJson(await tenantEmailCodeLogin(ctx, request.log, input, request.ip));
  });

  app.post("/tenant/v1/auth/logout", async (request, reply) => {
    const principal = await authenticateSelfService(request);
    await tenantLogout(ctx, principal, request.ip);
    return reply.code(204).send();
  });

  app.get("/tenant/v1/auth/me", async (request) => {
    const principal = await authenticateSelfService(request);
    const enrolled = principal.user.totpEnabledAt !== null;
    const verified = principal.secondFactor === "verified" || principal.secondFactor === "not_enrolled";
    return {
      user: tenantUserJson(principal.user),
      tenant: tenantJson(principal.tenant),
      permissions: tenantPermissions(principal.user.role),
      must_change_password: principal.user.mustChangePassword,
      second_factor: {
        status: principal.secondFactor,
        enrolled,
        enabled_at: principal.user.totpEnabledAt?.toISOString() ?? null,
        required: principal.mfaRequired,
        // 剩几个恢复码：只在完成了两步验证的会话里给
        recovery_codes_remaining: enrolled && verified ? await tenantRecoveryCodesRemaining(ctx, principal) : null,
      },
    };
  });

  // ---- 两步验证（M12-02，ADR 0111） ----

  app.post("/tenant/v1/auth/mfa/verify", async (request) => {
    const principal = await authenticateSecondFactor(request);
    const input = factorInput(parseInput(factorSchema, request.body, "body"), true);
    const result = await verifyTenantSecondFactor(ctx, principal, input, request.ip);
    return {
      user: tenantUserJson(result.user),
      must_change_password: result.user.mustChangePassword,
      second_factor: { status: "verified", method: result.method, recovery_codes_remaining: result.recoveryCodesRemaining },
    };
  });

  app.post("/tenant/v1/auth/mfa/enrollment", async (request) => {
    const principal = await authenticateSecondFactor(request);
    const input = factorInput(parseInput(factorSchema, request.body ?? {}, "body"), false);
    const started = await startTenantEnrollment(ctx, principal, input, request.ip);
    return { secret: started.secret, otpauth_uri: started.otpauthUri, expires_at: started.expiresAt.toISOString() };
  });

  app.post("/tenant/v1/auth/mfa/enrollment/confirm", async (request) => {
    const principal = await authenticateSecondFactor(request);
    const input = parseInput(confirmSchema, request.body, "body");
    const result = await confirmTenantEnrollment(ctx, principal, input.code, request.ip);
    return {
      user: tenantUserJson(result.user),
      must_change_password: result.user.mustChangePassword,
      second_factor: { status: "verified", method: "enrollment", recovery_codes_remaining: result.recoveryCodes.length },
      recovery_codes: result.recoveryCodes,
    };
  });

  app.post("/tenant/v1/auth/mfa/recovery-codes", async (request) => {
    const principal = await authenticate(request);
    const input = factorInput(parseInput(factorSchema, request.body, "body"), true);
    return { recovery_codes: await regenerateTenantRecoveryCodes(ctx, principal, input, request.ip) };
  });

  app.post("/tenant/v1/auth/mfa/disable", async (request, reply) => {
    const principal = await authenticate(request);
    const input = factorInput(parseInput(factorSchema, request.body, "body"), true);
    await disableTenantMfa(ctx, principal, input, request.ip);
    return reply.code(204).send();
  });

  app.post("/tenant/v1/auth/accept-invite", async (request) => {
    const input = parseInput(acceptInviteSchema, request.body, "body");
    return { user: tenantUserJson(await acceptTenantInvite(ctx, input, request.ip)) };
  });

  app.post("/tenant/v1/auth/check-invite", async (request, reply) => {
    const input = parseInput(tokenCheckSchema, request.body, "body");
    await checkTenantInvite(ctx, input.token);
    return reply.code(204).send();
  });

  app.post("/tenant/v1/auth/check-reset-token", async (request, reply) => {
    const input = parseInput(tokenCheckSchema, request.body, "body");
    await checkTenantResetToken(ctx, input.token);
    return reply.code(204).send();
  });

  app.post("/tenant/v1/auth/change-password", async (request, reply) => {
    // 先完成两步验证（会话待验证时被拦）；必须先修改密码时放行（ADR 0013、0111，同平台）
    const principal = await authenticateTenant(ctx, bearerToken(request.headers.authorization), { purpose: "password_change" });
    const input = parseInput(tenantChangePasswordSchema, request.body, "body");
    await changeTenantPassword(
      ctx,
      principal,
      { currentPassword: input.current_password, newPassword: input.new_password, factor: factorInput({ code: input.code, recovery_code: input.recovery_code }, false) },
      request.ip,
    );
    return reply.code(204).send();
  });

  app.post("/tenant/v1/auth/reset-password", async (request) => {
    const input = parseInput(resetPasswordSchema, request.body, "body");
    return { user: tenantUserJson(await resetTenantPassword(ctx, input, request.ip)) };
  });

  app.get("/tenant/v1/users", async (request) => {
    const principal = await authenticate(request, "user.read");
    const query = parseInput(pageQuerySchema, request.query, "querystring");
    const page = await listUsers(ctx, principal.tenantId, query.limit, decodeTimeCursor(query.cursor ?? null));
    return pageJson(page, tenantUserJson);
  });

  app.post("/tenant/v1/users", async (request, reply) => {
    const principal = await authenticate(request, "user.manage");
    const input = parseInput(inviteUserSchema, request.body, "body");
    const invited = await inviteUser(ctx, principal, input, request.ip);
    return reply.code(201).send({ user: tenantUserJson(invited.user), invite: inviteJson(invited.invite) });
  });

  app.put("/tenant/v1/users/:id", async (request) => {
    const principal = await authenticate(request, "user.manage");
    const id = resourceId(request.params, "账号");
    const input = parseInput(updateUserSchema, request.body, "body");
    return tenantUserJson(await updateUser(ctx, principal, id, input, request.ip));
  });

  app.delete("/tenant/v1/users/:id", async (request, reply) => {
    const principal = await authenticate(request, "user.manage");
    const id = resourceId(request.params, "账号");
    await disableUser(ctx, principal, id, request.ip);
    return reply.code(204).send();
  });

  app.post("/tenant/v1/users/:id/password-reset", async (request, reply) => {
    const principal = await authenticate(request, "user.manage");
    const id = resourceId(request.params, "账号");
    const issued = await issueUserPasswordReset(ctx, principal, id, request.ip);
    return reply.code(201).send({ user: tenantUserJson(issued.user), reset: inviteJson(issued.reset) });
  });

  app.get("/tenant/v1/audit-logs", async (request) => {
    const principal = await authenticate(request, "audit_log.read");
    const query = parseInput(auditFilterSchema, request.query, "querystring");
    const page = await listOwnAuditLogs(
      ctx,
      principal.tenantId,
      {
        actorId: query.actor_id,
        resource: query.resource,
        resourceId: query.resource_id,
        action: query.action,
        from: query.from,
        to: query.to,
      },
      query.limit,
      decodeSequenceCursor(query.cursor ?? null),
    );
    return pageJson(page, tenantAuditLogJson);
  });
}
