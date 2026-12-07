/**
 * `pnpm masterdata:import-vehicle-group-names [--dry-run]`
 * 按词表（docs/copy/glossary.md「车型组名」）给车型组补空着的日文、英文名（M11-05 补充，监工 2026-12-07）：
 * 经济 7 座 → エコノミー 7人乗り / Economy 7 Seater。
 *
 * - 只补中文名正是标准写法（等级、座位数和这个车型组一致）的；中文名自定的列出来，请运营在后台填。
 * - 已经有的日文、英文不改；不动代表车型。可以反复运行。车型组不分国家，不用 --country。
 * - `--dry-run` 只显示将要做什么，不写数据库。每个填了名称的车型组都写审计日志（操作者「系统」，入口「命令行」）。
 */
import { parseArgs } from "node:util";
import { loadConfig } from "@nozomi/config";
import type { VehicleGroupNamePlan } from "@nozomi/domain";
import { createPool } from "../db/pool.ts";
import { importVehicleGroupNames } from "../services/vehicle-group-names.ts";
import { LIST_LIMIT, UsageError, failureMessage } from "./import-common.ts";

const LANGUAGE_NAMES = { ja: "日文", en: "英文" } as const;

const USAGE = [
  "用法：pnpm masterdata:import-vehicle-group-names [--dry-run]",
  "按词表给车型组补空着的日文、英文名（经济 7 座 → エコノミー 7人乗り / Economy 7 Seater），已经有的不改。",
].join("\n");

function readOptions(argv: readonly string[]): { dryRun: boolean } {
  try {
    const { values } = parseArgs({ args: [...argv], options: { "dry-run": { type: "boolean" } }, strict: true, allowPositionals: false });
    return { dryRun: values["dry-run"] === true };
  } catch {
    throw new UsageError("参数不正确。");
  }
}

function report(dryRun: boolean, plan: VehicleGroupNamePlan): string {
  const lines = [
    dryRun ? "试运行：下面是将要做的改动，数据库没有任何变化。" : "写入完成。",
    `${dryRun ? "将给" : "给"} ${plan.fills.length} 个车型组${dryRun ? "填" : "填了"}名称；日文、英文都已经有的 ${plan.unchanged.length} 个`,
  ];
  for (const fill of plan.fills.slice(0, LIST_LIMIT * 5)) {
    lines.push(`  - ${fill.code}「${fill.before.zh ?? ""}」：${fill.languages.map((language) => `${LANGUAGE_NAMES[language]}「${fill.after[language] ?? ""}」`).join("；")}`);
  }
  if (plan.fills.length > LIST_LIMIT * 5) lines.push(`  - …… 其余 ${plan.fills.length - LIST_LIMIT * 5} 个略`);
  if (plan.keptFilled.length > 0) {
    lines.push(`已经有名称、和词表不一样，没有覆盖 ${plan.keptFilled.length} 处：`);
    for (const kept of plan.keptFilled.slice(0, LIST_LIMIT)) lines.push(`  - ${kept.code} ${LANGUAGE_NAMES[kept.language]}：库里是「${kept.current}」，词表是「${kept.incoming}」`);
    if (plan.keptFilled.length > LIST_LIMIT) lines.push(`  - …… 其余 ${plan.keptFilled.length - LIST_LIMIT} 处略`);
  }
  if (plan.manual.length > 0) {
    lines.push(`中文名不是「等级 + 座位数」的标准写法，没有填，请在运营后台「主数据 → 车型组」手工填日文、英文名 ${plan.manual.length} 个：`);
    for (const manual of plan.manual.slice(0, LIST_LIMIT)) lines.push(`  - ${manual.code}：${manual.zh === null ? "没有中文名" : `「${manual.zh}」`}`);
    if (plan.manual.length > LIST_LIMIT) lines.push(`  - …… 其余 ${plan.manual.length - LIST_LIMIT} 个略`);
  }
  if (plan.conflicts.length > 0) lines.push(`写入期间平台在后台改了这些车型组，没有填；需要的话请再运行一次：${plan.conflicts.join("、")}`);
  return lines.join("\n");
}

async function main(): Promise<void> {
  const options = readOptions(process.argv.slice(2));
  const config = loadConfig();
  const pool = createPool(config.databaseUrl, { max: 1 });
  try {
    const plan = await importVehicleGroupNames(pool, new Date(), options);
    console.log(report(options.dryRun, plan));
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
