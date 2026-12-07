import assert from "node:assert/strict";
import { test } from "node:test";
import { tableIssues } from "../../lib/guest-texts.ts";
import { lookupThrottledText } from "./OrderPage.tsx";
import { ORDER_PAGE_TEXTS, orderPageCopy } from "./order-page-texts.ts";

test("订单页外层的文案表：日文、英文齐全，占位和中文一致", () => {
  assert.deepEqual(tableIssues({ name: "orderPage", file: "apps/web/src/pages/book/order-page-texts.ts", texts: ORDER_PAGE_TEXTS, complete: true }), []);
});

test("按语言取文案并替换占位；查订单被限速的说法中文不变", () => {
  assert.equal(orderPageCopy("titleOrder", "en", { orderNo: "NZ1" }), "Order NZ1 · MoveGlobal");
  assert.equal(lookupThrottledText(30), "尝试次数过多，请 30 秒后再试，或联系客服。");
  assert.equal(lookupThrottledText(90), "尝试次数过多，请 2 分钟后再试，或联系客服。");
  assert.equal(lookupThrottledText(7200), "尝试次数过多，请 2 小时后再试，或联系客服。");
  assert.equal(lookupThrottledText(null), "尝试次数过多，请稍后再试，或联系客服。");
  assert.equal(lookupThrottledText(90, "en"), "Too many attempts. Please try again in 2 minutes or contact customer support.");
  assert.equal(lookupThrottledText(30, "ja"), "試行回数が多すぎます。30 秒後にもう一度お試しいただくか、カスタマーサポートにお問い合わせください。");
});
