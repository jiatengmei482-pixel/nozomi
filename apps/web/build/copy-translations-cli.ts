/**
 * `pnpm copy:translations`：导出客人文案的三语对照到 docs/copy/translations.csv（M11-04，ADR 0113）。
 *
 *   pnpm copy:translations                     重新生成
 *   pnpm copy:translations --check             只检查是不是最新的，不是就以 1 退出
 *   pnpm copy:translations --new-ja <git 版本>  列出和那个版本比新增或改过的日文（Markdown，贴进 PR 描述给监工审）
 */
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { TRANSLATIONS_FILE, newJapanese, renderJapaneseReview, renderTranslationsCsv, rowsFromCsv, translationRows } from "./copy-translations.ts";
import { GUEST_TEXT_TABLES } from "../src/lib/guest-texts.ts";

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../..");
const target = path.join(repoRoot, TRANSLATIONS_FILE);
const rows = translationRows(GUEST_TEXT_TABLES);
const csv = renderTranslationsCsv(rows);
const [flag, ref] = process.argv.slice(2);

if (flag === "--check") {
  if (!existsSync(target) || readFileSync(target, "utf8") !== csv) {
    process.stderr.write(`${TRANSLATIONS_FILE} 不是最新的，请运行 pnpm copy:translations 后提交。\n`);
    process.exit(1);
  }
  process.stdout.write("三语对照是最新的。\n");
} else if (flag === "--new-ja" && ref !== undefined) {
  let baseCsv = "";
  try {
    baseCsv = execFileSync("git", ["show", `${ref}:${TRANSLATIONS_FILE}`], { cwd: repoRoot, encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] });
  } catch {
    baseCsv = "";
  }
  process.stdout.write(renderJapaneseReview(newJapanese(rowsFromCsv(baseCsv), rows)));
} else if (flag === undefined) {
  writeFileSync(target, csv);
  const done = (lang: "ja" | "en"): number => rows.filter((row) => row[lang] !== "").length;
  process.stdout.write(`已导出 ${TRANSLATIONS_FILE}：共 ${rows.length} 条，日文 ${done("ja")} 条，英文 ${done("en")} 条。\n`);
} else {
  process.stderr.write("用法：pnpm copy:translations [--check | --new-ja <git 版本>]\n");
  process.exit(2);
}
