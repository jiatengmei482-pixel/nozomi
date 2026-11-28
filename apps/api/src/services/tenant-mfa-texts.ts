/**
 * 供应商账号两步验证（M12-02，ADR 0111）后端的固定文案：验证器里显示的发行方、错误说明、复核摘要。
 * 写法同前端的文案表（docs/workflow.md「固定文案走 key」）；`{名字}` 是占位，由 `tenantMfaText` 替换。
 */
const TENANT_MFA_TEXTS = {
  issuer: "NOZOMI 供应商后台",
  requiredByTenant: "这家供应商已经填了收款账户，所有账号都必须开启两步验证，不能关闭。换手机请用「更换验证器」",
  enrollmentRequired: "这个操作要先开启两步验证：请先在「账号安全」里绑定验证器，再回来操作",
  tenant: "供应商",
  account: "账号",
  resetSummary: "重置供应商「{tenant}」的账号 {email} 的两步验证",
} as const;

export type TenantMfaTextKey = keyof typeof TENANT_MFA_TEXTS;

export function tenantMfaText(key: TenantMfaTextKey, params: Readonly<Record<string, string>> = {}): string {
  return TENANT_MFA_TEXTS[key].replace(/\{(\w+)\}/g, (whole, name: string) => params[name] ?? whole);
}
