/**
 * `pnpm masterdata:import-cancellation-policy [--dry-run]`
 * 按业主 2026-12-07 的决定写入平台取消政策（M11-12，ADR 0114）：全部品类、全部车型级别「用车前 12 小时以上免费、12 小时内取消 100%」。
 *
 * - 还在用默认政策（后台没人改过）或当前一版已经一样：什么都不写，可以反复运行；
 * - 否则追加新的一版（不经后台复核，来源记为业主决定并写明依据），写审计日志（操作者「系统」，入口「命令行」）；
 * - 只对之后下的单生效，已经下了的单按下单时的阶梯。不分国家，不用 --country。`--dry-run` 只显示将要做什么，不写数据库。
 */
import { parseArgs } from "node:util";
import { loadConfig } from "@nozomi/config";
import { type CancellationRule, type CancellationTier, DEFAULT_CANCELLATION_TIERS, VEHICLE_LEVEL_NAMES } from "@nozomi/domain";
import { createPool } from "../db/pool.ts";
import { type OwnerPolicyImportResult, importOwnerCancellationPolicy } from "../services/cancellation-policy-import.ts";
import { UsageError, failureMessage } from "./import-common.ts";

const CATEGORY_NAMES: Readonly<Record<CancellationRule["category"], string>> = { airport_transfer: "接送机", point_to_point: "点对点", charter: "包车" };

const USAGE = [
  "用法：pnpm masterdata:import-cancellation-policy [--dry-run]",
  "按业主 2026-12-07 的决定写入平台取消政策：用车前 12 小时以上免费、12 小时内取消 100%。",
].join("\n");

function readOptions(argv: readonly string[]): { dryRun: boolean } {
  try {
    const { values } = parseArgs({ args: [...argv], options: { "dry-run": { type: "boolean" } }, strict: true, allowPositionals: false });
    return { dryRun: values["dry-run"] === true };
  } catch {
    throw new UsageError("参数不正确。");
  }
}

/** 基点 → 百分比文字，整数运算（5000 → 50%，1234 → 12.34%） */
function percentText(feeBp: number): string {
  const rest = feeBp % 100;
  return `${Math.trunc(feeBp / 100)}${rest === 0 ? "" : `.${String(rest).padStart(2, "0")}`}%`;
}

/** 「用车前 ≥ 12 小时 0%，≥ 0 小时 100%」 */
function tiersText(tiers: readonly CancellationTier[]): string {
  return `用车前 ${tiers.map((tier) => `≥ ${tier.minHoursBefore} 小时 ${percentText(tier.feeBp)}`).join("，")}`;
}

function rulesText(rules: readonly CancellationRule[]): string[] {
  return rules.map((rule) => `  - ${CATEGORY_NAMES[rule.category]} · ${VEHICLE_LEVEL_NAMES[rule.level]}：${tiersText(rule.tiers)}`);
}

function report(dryRun: boolean, result: OwnerPolicyImportResult): string {
  const head = dryRun ? "试运行：下面是将要做的改动，数据库没有任何变化。" : "运行完成。";
  if (result.action === "default") return [head, "后台还没有人改过取消政策（版本 0），现在用的就是新的默认政策（12 小时以上免费、12 小时内 100%），不用写入。"].join("\n");
  if (result.action === "same") return [head, `当前的第 ${result.currentVersion} 版已经是新政策（12 小时以上免费、12 小时内 100%），不用写入。`].join("\n");
  return [
    head,
    `当前第 ${result.currentVersion} 版：`,
    ...rulesText(result.currentRules),
    `${dryRun ? "将写入" : "已写入"}第 ${result.newVersion} 版（全部 ${result.targetRules.length} 条）：`,
    `  - 全部品类 · 全部车型：${tiersText(DEFAULT_CANCELLATION_TIERS)}`,
    "只对之后下的单生效；已经下了的单按下单时的阶梯。",
  ].join("\n");
}

async function main(): Promise<void> {
  const options = readOptions(process.argv.slice(2));
  const config = loadConfig();
  const pool = createPool(config.databaseUrl, { max: 1 });
  try {
    const result = await importOwnerCancellationPolicy(pool, new Date(), options);
    console.log(report(options.dryRun, result));
  } finally {
    await pool.end();
  }
}

try {
  await main();
} catch (err) {
  console.error(failureMessage(err, USAGE));
  process.exit(1);
}
