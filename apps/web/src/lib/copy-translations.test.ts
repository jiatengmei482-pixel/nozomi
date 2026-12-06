/** 客人文案的三语对照（M11-04，ADR 0113）。 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { TRANSLATIONS_FILE, newJapanese, renderJapaneseReview, renderTranslationsCsv, rowsFromCsv, translationRows } from "../../build/copy-translations.ts";
import { GUEST_TEXT_TABLES } from "./guest-texts.ts";

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../../..");

test("docs/copy/translations.csv 是最新的（改了客人文案表要重新运行 pnpm copy:translations）", () => {
  assert.equal(readFileSync(path.join(repoRoot, TRANSLATIONS_FILE), "utf8"), renderTranslationsCsv(translationRows(GUEST_TEXT_TABLES)));
});

test("写出去再读回来一样（逗号、引号、换行、以 + 开头的文字）", () => {
  const rows = [{ table: "t", file: "a.ts", key: "k", zh: "+ 添加, \"引号\"\n第二行", ja: "追加", en: "" }];
  assert.deepEqual(rowsFromCsv(renderTranslationsCsv(rows)), rows);
});

test("新增或改过的日文：以前没有的、日文不一样的；没有日文的不算", () => {
  const base = [{ table: "t", file: "a.ts", key: "a", zh: "甲", ja: "甲です", en: "" }, { table: "t", file: "a.ts", key: "b", zh: "乙", ja: "乙", en: "" }];
  const head = [...base.slice(0, 1), { table: "t", file: "a.ts", key: "b", zh: "乙", ja: "乙です", en: "" }, { table: "t", file: "a.ts", key: "c", zh: "丙", ja: "丙です", en: "" }, { table: "t", file: "a.ts", key: "d", zh: "丁", ja: "", en: "" }];
  assert.deepEqual(newJapanese(base, head).map((row) => row.key), ["b", "c"]);
  assert.match(renderJapaneseReview(newJapanese(base, head)), /\| t\.c \| 丙 \| 丙です \|/);
  assert.equal(renderJapaneseReview([]), "没有新增或改动的日文。\n");
});
