/** 客人文案表的总登记（M11-04，ADR 0113）：每张表的日文、英文和中文对得上。 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { GUEST_TEXT_TABLES, type GuestTextTable, type LangTexts, langText, placeholdersOf, tableIssues } from "./guest-texts.ts";

test("登记的每张客人文案表：没有多出来的 key、占位和中文一致、不是空的；补完的表一条不缺", () => {
  for (const table of GUEST_TEXT_TABLES) assert.deepEqual(tableIssues(table), [], table.name);
});

test("表名不重复", () => {
  const names = GUEST_TEXT_TABLES.map((table) => table.name);
  assert.equal(new Set(names).size, names.length);
});

test("检查本身：能发现多出来的 key、占位不一致、空译文、补完的表缺译文", () => {
  const table: GuestTextTable = {
    name: "t",
    file: "x.ts",
    texts: { zh: { a: "第 {n} 天", b: "好" }, ja: { a: "{n}日目", c: "余分", b: " " }, en: { a: "Day {m}" } },
    complete: true,
  };
  assert.deepEqual(tableIssues(table), ["t.c: ja has a key that zh does not", "t.b: ja is blank", "t.a: en placeholders differ from zh", "t.b: missing en"]);
});

test("取文案：替换占位；这种语言没有时用中文；没给的占位原样留着", () => {
  const texts: LangTexts<"day" | "hi"> = { zh: { day: "第 {n} 天", hi: "你好" }, ja: { day: "{n}日目" }, en: {} };
  assert.equal(langText(texts, "day", "ja", { n: 2 }), "2日目");
  assert.equal(langText(texts, "hi", "ja"), "你好");
  assert.equal(langText(texts, "day", "en"), "第 {n} 天");
  assert.deepEqual(placeholdersOf("{b} 和 {a}"), ["a", "b"]);
});
