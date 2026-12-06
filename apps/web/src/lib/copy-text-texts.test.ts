import assert from "node:assert/strict";
import { test } from "node:test";
import { COPY_TEXT_TEXTS, copyTextCopy } from "./copy-text-texts.ts";
import { tableIssues } from "./guest-texts.ts";

test("「复制」没复制成功的提示的文案表：日文、英文齐全，占位和中文一致", () => {
  assert.deepEqual(tableIssues({ name: "copyText", file: "apps/web/src/lib/copy-text-texts.ts", texts: COPY_TEXT_TEXTS, complete: true }), []);
});

test("按语言取文案；中文和原来一样", () => {
  assert.equal(copyTextCopy("failedTitle", "zh"), "没有复制成功");
  assert.equal(copyTextCopy("failedTitle", "ja"), "コピーできませんでした");
  assert.equal(copyTextCopy("failedTitle", "en"), "Couldn't copy");
});
