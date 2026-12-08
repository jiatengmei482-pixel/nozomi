/**
 * 法律页的公开数据（M9E-24，ADR 0107；ADR 0118 收窄）：
 * - `GET /site/v1/legal`（公开）：已存的待补项、填没填齐、平台当前的取消政策。官网没开放时也能读。
 * - 运营后台改待补项的 `/platform/v1/legal-settings` 已去掉（ADR 0118：法律页照搬原站，不再用待补项）。
 */
import type { FastifyInstance } from "fastify";
import { LEGAL_FIELD_KEYS, type LegalFieldKey, type LegalFields, legalFieldsComplete } from "@nozomi/domain";
import type { AppContext } from "../context.ts";
import { sitePublicLegal } from "../services/legal-settings.ts";
import { takeSiteSlot } from "../services/site.ts";
import { cancellationPolicyJson } from "./order-actions.ts";

function fieldsJson(fields: LegalFields): Record<LegalFieldKey, string | null> {
  return Object.fromEntries(LEGAL_FIELD_KEYS.map((key) => [key, fields[key]])) as Record<LegalFieldKey, string | null>;
}

export function registerLegalSettingsRoutes(app: FastifyInstance, ctx: AppContext): void {
  app.get("/site/v1/legal", async (request) => {
    await takeSiteSlot(ctx, "site_read", { ip: request.ip });
    const { fields, policy } = await sitePublicLegal(ctx);
    return { fields: fieldsJson(fields), complete: legalFieldsComplete(fields), cancellation_policy: cancellationPolicyJson(policy) };
  });
}
