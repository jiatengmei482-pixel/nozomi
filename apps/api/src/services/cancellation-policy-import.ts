/**
 * 按业主决定写入平台取消政策（M11-12，ADR 0114）。命令行入口是 cli/masterdata-import-cancellation-policy.ts，经主数据导入工作流运行（试运行 + 写入）。
 *
 * 业主 2026-12-07：全部品类、全部车型级别统一为「用车前 12 小时以上免费、12 小时内取消 100%」，即 @nozomi/domain 的默认政策。
 * - 还没有人在后台改过（版本 0）：本来就按默认政策，什么都不写；
 * - 当前一版已经和默认政策一样：什么都不写，可以反复运行；
 * - 否则追加新的一版（来源 owner_decision，写明依据），写审计日志（操作者「系统」、入口「命令行」）。后台复核队列里基于旧版本的修改，批准时会是「已过时」。
 * 只对之后下的单生效：已经下了的单按下单时抄进订单的阶梯。
 */
import { type CancellationRule, DEFAULT_CANCELLATION_POLICY, sameCancellationPolicy } from "@nozomi/domain";
import { withPlatformTx } from "../db/context.ts";
import type { Pool } from "../db/pool.ts";
import { type AuditOrigin, insertAuditLog } from "../repos/audit-logs.ts";
import { currentCancellationPolicy, insertOwnerDecisionPolicy, lockCancellationPolicy } from "../repos/cancellation-policies.ts";
import { policyAuditValue } from "./cancellation-policy.ts";

export const CANCELLATION_POLICY_IMPORT_TEXTS = {
  decisionNote: "业主 2026-12-07 决定：全部品类、全部车型用车前 12 小时以上取消免费，12 小时内取消收 100%（ADR 0114，经主数据导入工作流写入）",
};

export interface OwnerPolicyImportResult {
  /** default：还在用默认政策（版本 0），不用写；same：当前一版已经一样；append：追加了（试运行时是「将追加」） */
  action: "default" | "same" | "append";
  currentVersion: number;
  currentRules: CancellationRule[];
  /** action 为 append 时的新版本号 */
  newVersion: number | null;
  targetRules: readonly CancellationRule[];
}

export function importOwnerCancellationPolicy(pool: Pool, now: Date, options: { dryRun: boolean }): Promise<OwnerPolicyImportResult> {
  const origin: AuditOrigin = { occurredAt: now, actor: { type: "system", id: null, email: null }, ip: null, source: "cli" };
  return withPlatformTx(pool, async (db) => {
    if (!options.dryRun) await lockCancellationPolicy(db);
    const current = await currentCancellationPolicy(db);
    const base = { currentVersion: current.version, currentRules: current.rules, targetRules: DEFAULT_CANCELLATION_POLICY };
    if (current.version === 0) return { ...base, action: "default", newVersion: null };
    if (sameCancellationPolicy(current.rules, DEFAULT_CANCELLATION_POLICY)) return { ...base, action: "same", newVersion: null };
    const version = current.version + 1;
    if (options.dryRun) return { ...base, action: "append", newVersion: version };
    const decisionNote = CANCELLATION_POLICY_IMPORT_TEXTS.decisionNote;
    await insertOwnerDecisionPolicy(db, { version, rules: DEFAULT_CANCELLATION_POLICY, decisionNote, now });
    await insertAuditLog(db, origin, {
      tenantId: null,
      resource: "cancellation_policy",
      resourceId: String(version),
      action: "update",
      before: { version: current.version, rules: policyAuditValue(current.rules) },
      after: { version, rules: policyAuditValue(DEFAULT_CANCELLATION_POLICY), source: "owner_decision", decision_note: decisionNote },
    });
    return { ...base, action: "append", newVersion: version };
  });
}
