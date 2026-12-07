/**
 * 测试用的三档取消政策（M11-12，ADR 0114）。默认政策 2026-12-07 起只有「12 小时以上免费 / 12 小时内 100%」一道线；
 * 运营在后台仍可配成多档。取消费按比例分账（客人退「对外价 − 取消费」、供应商得「结算价 × 比例」）、阶梯边界、改期后再取消这些测试
 * 要一个中间档，就用这里存成平台的一版：经济 / 舒适的接送机和点对点 ≥ 24 小时免费、6–24 小时 50%、< 6 小时 100%；其余 ≥ 48 / 24–48 / < 24。
 * 只在测试自己的 schema 里写（随测试数据库删除）。
 */
import { type CancellationRule, DEFAULT_CANCELLATION_POLICY } from "@nozomi/domain";
import type { TestApi } from "./api.ts";

const tiers = (free: number, half: number): CancellationRule["tiers"] => [
  { minHoursBefore: free, feeBp: 0 },
  { minHoursBefore: half, feeBp: 5_000 },
  { minHoursBefore: 0, feeBp: 10_000 },
];

export const TIERED_CANCELLATION_POLICY: CancellationRule[] = DEFAULT_CANCELLATION_POLICY.map((rule) => ({
  category: rule.category,
  level: rule.level,
  tiers: rule.category !== "charter" && (rule.level === "economy" || rule.level === "comfort") ? tiers(24, 6) : tiers(48, 24),
}));

/** 把三档政策存成平台的下一版（之后下的单按它） */
export async function useTieredCancellationPolicy(api: Pick<TestApi, "db">): Promise<void> {
  await api.db.owner.query(
    "insert into cancellation_policies (version, rules, source, decision_note, created_at) select coalesce(max(version), 0) + 1, $1::jsonb, 'owner_decision', '测试：三档取消政策', now() from cancellation_policies",
    [JSON.stringify(TIERED_CANCELLATION_POLICY)],
  );
}
