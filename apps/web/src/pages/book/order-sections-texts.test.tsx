import assert from "node:assert/strict";
import { test } from "node:test";
import { tableIssues } from "../../lib/guest-texts.ts";
import { guestChangeIssueText } from "./OrderSections.tsx";
import { ORDER_SECTIONS_TEXTS } from "./order-sections-texts.ts";

test("订单页各区块的文案表：日文、英文齐全，占位和中文一致", () => {
  assert.deepEqual(tableIssues({ name: "orderSections", file: "apps/web/src/pages/book/order-sections-texts.ts", texts: ORDER_SECTIONS_TEXTS, complete: true }), []);
});

test("日文不用简体字，英文没有汉字", () => {
  for (const [key, text] of Object.entries(ORDER_SECTIONS_TEXTS.ja)) assert.doesNotMatch(text ?? "", /[车订们这说请时钟经计约价费预选择长个为务门览没达乘线机场换题统]/, `ja.${key}`);
  for (const [key, text] of Object.entries(ORDER_SECTIONS_TEXTS.en)) assert.doesNotMatch(text ?? "", /[一-鿿]/, `en.${key}`);
});

test("改单的后端字段错误：中文照用后端的完整说法；日文、英文不显示后端的中文，按 reason 说", () => {
  const issue = { reason: "INVALID_FORMAT", message: "电话号码的写法不对，请以 + 开头" };
  assert.equal(guestChangeIssueText("phone", issue), "电话号码的写法不对，请以 + 开头");
  assert.equal(guestChangeIssueText("phone", issue, "en"), "Enter a mobile number with country code, e.g. +81 90-1234-5678, +86 138 0000 0000");
  assert.equal(guestChangeIssueText("flightKind", { reason: "SOMETHING", message: "必填" }), "航班类型没有通过检查，请检查后再提交");
  assert.equal(guestChangeIssueText("flightKind", { reason: "SOMETHING", message: "必填" }, "en"), "Flight type didn't pass our check. Please check it and submit again");
  assert.doesNotMatch(guestChangeIssueText("notes", { reason: "TOO_LONG" }, "ja"), /[请这]/);
});
