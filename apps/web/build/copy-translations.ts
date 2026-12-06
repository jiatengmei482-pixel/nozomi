/**
 * 客人文案的三语对照（M11-04，ADR 0113）：按 `apps/web/src/lib/guest-texts.ts` 的登记，每条一行「表、key、中文、日文、English」。
 * 给业主、监工过目译文用；监工审日文时看 PR 里新增或改过的日文（`newJapanese`）。纯函数，读写文件在 `copy-translations-cli.ts`（`pnpm copy:translations`）。
 */
import { parseCsv } from "../../../scripts/copy-export/hardcoded-check.ts";
import { csvCell } from "../../../scripts/copy-export/render.ts";
import type { GuestTextTable } from "../src/lib/guest-texts.ts";

export const TRANSLATIONS_FILE = "docs/copy/translations.csv";
export const TRANSLATIONS_HEADER = ["表", "文件", "key", "中文", "日文", "English"] as const;

export interface TranslationRow {
  table: string;
  file: string;
  key: string;
  zh: string;
  ja: string;
  en: string;
}

export function translationRows(tables: readonly GuestTextTable[]): TranslationRow[] {
  const rows: TranslationRow[] = [];
  for (const table of tables) {
    const zh = table.texts.zh as Readonly<Record<string, string>>;
    const ja = table.texts.ja as Readonly<Record<string, string | undefined>>;
    const en = table.texts.en as Readonly<Record<string, string | undefined>>;
    for (const key of Object.keys(zh)) rows.push({ table: table.name, file: table.file, key, zh: zh[key] ?? "", ja: ja[key] ?? "", en: en[key] ?? "" });
  }
  return rows;
}

export function renderTranslationsCsv(rows: readonly TranslationRow[]): string {
  const lines = [TRANSLATIONS_HEADER.join(",")];
  for (const row of rows) lines.push([row.table, row.file, row.key, row.zh, row.ja, row.en].map(csvCell).join(","));
  return `﻿${lines.join("\n")}\n`;
}

export function rowsFromCsv(csv: string): TranslationRow[] {
  const [header, ...rows] = parseCsv(csv.replace(/^﻿/, ""));
  if (header === undefined) return [];
  const at = (name: string): number => header.indexOf(name);
  const uncell = (value: string | undefined): string => (value ?? "").replace(/^'(?=[=+\-@])/, "");
  return rows
    .filter((row) => row.length >= TRANSLATIONS_HEADER.length)
    .map((row) => ({ table: uncell(row[at("表")]), file: uncell(row[at("文件")]), key: uncell(row[at("key")]), zh: uncell(row[at("中文")]), ja: uncell(row[at("日文")]), en: uncell(row[at("English")]) }));
}

/** 和以前的版本比，新增或改过的日文（以前没有这一条，或日文不一样） */
export function newJapanese(base: readonly TranslationRow[], head: readonly TranslationRow[]): TranslationRow[] {
  const before = new Map(base.map((row) => [`${row.table}.${row.key}`, row.ja]));
  return head.filter((row) => row.ja !== "" && before.get(`${row.table}.${row.key}`) !== row.ja);
}

/** 给 PR 描述用的 Markdown 表：表.key | 中文 | 日文 */
export function renderJapaneseReview(rows: readonly TranslationRow[]): string {
  const cell = (text: string): string => text.replace(/\|/g, "\\|").replace(/\n/g, "<br>");
  if (rows.length === 0) return "没有新增或改动的日文。\n";
  return [`新增或改动的日文 ${rows.length} 条：`, "", "| key | 中文 | 日文 |", "| --- | --- | --- |", ...rows.map((row) => `| ${row.table}.${row.key} | ${cell(row.zh)} | ${cell(row.ja)} |`), ""].join("\n");
}
