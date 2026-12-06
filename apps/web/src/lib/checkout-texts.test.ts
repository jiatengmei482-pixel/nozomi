/** 第 4 步「核对并付款」的文案（M11-04：日文、英文已补齐）。 */
import assert from "node:assert/strict";
import { test } from "node:test";
import { CHECKOUT_TEXTS, checkoutCopy } from "./checkout-texts.ts";
import { tableIssues } from "./guest-texts.ts";

test("中文每个键都有；日文、英文已补齐，占位和中文一致", () => {
  assert.deepEqual(tableIssues({ name: "checkout", file: "apps/web/src/lib/checkout-texts.ts", texts: CHECKOUT_TEXTS, complete: true }), []);
  assert.equal(checkoutCopy("payTitle"), "付款");
  assert.equal(checkoutCopy("payTitle", {}, "ja"), "お支払い");
  assert.equal(checkoutCopy("payTitle", {}, "en"), "Payment");
});
