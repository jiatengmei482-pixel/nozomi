/**
 * 官网、嵌入页法律页要读的数据（M9E-24，ADR 0107；ADR 0118 收窄）。
 *
 * - 官网公开读：平台当前的取消政策（キャンセル・返金規定的表按它实时生成）。官网没开放时也能读。
 * - 待补项（`site_legal_settings`）：法律页照搬原站以后不再用（ADR 0118），运营后台不再能改，正式环境也不再因为它关闭预订。
 *   接口照旧带上已存的值（`fields`、`complete`），表和以前存的值保留不删。
 */
import type { LegalFields } from "@nozomi/domain";
import type { AppContext } from "../context.ts";
import { withPlatformTx } from "../db/context.ts";
import { readLegalFields } from "../repos/legal-settings.ts";
import { type StoredCancellationPolicy, currentCancellationPolicy } from "../repos/cancellation-policies.ts";

/** 官网公开读：已存的待补项和平台当前的取消政策（同一个快照）。 */
export async function sitePublicLegal(ctx: AppContext): Promise<{ fields: LegalFields; policy: StoredCancellationPolicy }> {
  return withPlatformTx(ctx.pool, async (db) => ({ fields: await readLegalFields(db), policy: await currentCancellationPolicy(db) }), { snapshot: true });
}
