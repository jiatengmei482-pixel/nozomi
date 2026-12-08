/**
 * 法律页（M9E-24，ADR 0107；ADR 0118 收窄）读的公开接口 `GET /site/v1/legal`：不要登录，官网没开放时也能读；
 * 平台当前的取消政策（取消页的表按它生成），和以前存的待补项（ADR 0118 以后页面不用、运营后台也不再能改）。
 */
import type { CancellationPolicy, LegalFieldKey, ServiceCategory, VehicleLevel } from "@nozomi/domain";
import { apiRequest } from "./client.ts";
import type { CancelTier } from "./order-money.ts";
import { SITE_BASE } from "./site.ts";

export const SITE_LEGAL_PATH = `${SITE_BASE}/legal`;

export type LegalFieldValues = Record<LegalFieldKey, string | null>;

export interface SiteLegalPolicyRule {
  category: ServiceCategory;
  level: VehicleLevel;
  tiers: CancelTier[];
}

export interface SiteLegal {
  fields: LegalFieldValues;
  complete: boolean;
  cancellation_policy: { version: number; effective_at: string | null; rules: SiteLegalPolicyRule[] };
}

/** 与 openapi.yaml 对账的字段（legal.contract.test.ts） */
export const SITE_LEGAL_FIELDS: readonly (keyof SiteLegal)[] = ["fields", "complete", "cancellation_policy"];

export function getSiteLegal(): Promise<SiteLegal> {
  return apiRequest("GET", SITE_LEGAL_PATH);
}

/** 接口的取消政策（snake_case）→ domain 的写法，给 `cancellationTableRows` 用。 */
export function legalPolicyOf(rules: readonly SiteLegalPolicyRule[]): CancellationPolicy {
  return rules.map((rule) => ({ category: rule.category, level: rule.level, tiers: rule.tiers.map((tier) => ({ minHoursBefore: tier.min_hours_before, feeBp: tier.fee_bp })) }));
}
