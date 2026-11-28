/**
 * 两步验证的接口，两个后台共用（运营后台 ADR 0030、供应商后台 ADR 0111）：路径只差前缀。
 * 字段与 `apps/api/openapi.yaml` 对齐，由 mfa.contract.test.ts 保证。
 *
 * 密钥原文和恢复码只在各自那一次应答里出现：这里原样交给页面，不缓存、不打日志、不自动重试。
 */
import { PORTALS, type Portal } from "../lib/portal.ts";
import { apiRequest } from "./client.ts";
import type { EnrollmentStart, Factor } from "./platform-security.ts";

export type { EnrollmentStart, Factor } from "./platform-security.ts";

export function mfaPaths(portal: Portal): { verify: string; enrollment: string; confirm: string; recoveryCodes: string; disable: string } {
  const base = `${PORTALS[portal].apiBase}/auth/mfa`;
  return { verify: `${base}/verify`, enrollment: `${base}/enrollment`, confirm: `${base}/enrollment/confirm`, recoveryCodes: `${base}/recovery-codes`, disable: `${base}/disable` };
}

export interface FactorVerified {
  must_change_password: boolean;
  second_factor: { status: "verified"; method: "totp" | "recovery_code" | "enrollment"; recovery_codes_remaining: number };
}

export function verifyFactor(portal: Portal, token: string, factor: Factor): Promise<FactorVerified> {
  return apiRequest("POST", mfaPaths(portal).verify, { token, body: factor });
}

/** 第一次绑定时不用带因素；换手机时要带现在的动态码或恢复码。 */
export function startFactorEnrollment(portal: Portal, token: string, factor: Factor | null): Promise<EnrollmentStart> {
  return apiRequest("POST", mfaPaths(portal).enrollment, { token, body: factor ?? {} });
}

export function confirmFactorEnrollment(portal: Portal, token: string, code: string): Promise<FactorVerified & { recovery_codes: string[] }> {
  return apiRequest("POST", mfaPaths(portal).confirm, { token, body: { code } });
}

export function regenerateFactorRecoveryCodes(portal: Portal, token: string, factor: Factor): Promise<{ recovery_codes: string[] }> {
  return apiRequest("POST", mfaPaths(portal).recoveryCodes, { token, body: factor });
}

/** 只有供应商后台有：不强制的供应商自己关掉两步验证（ADR 0111） */
export function disableTenantMfa(token: string, factor: Factor): Promise<void> {
  return apiRequest("POST", mfaPaths("tenant").disable, { token, body: factor });
}
