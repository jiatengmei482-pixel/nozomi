import assert from "node:assert/strict";
import { test } from "node:test";
import { tableIssues } from "./guest-texts.ts";
import { PAYMENT_ERROR_TEXTS } from "./payment-error-texts.ts";
import { paymentFailureText } from "./payment-errors.ts";

test("付款出错的文案表：日文、英文齐全，占位和中文一致", () => {
  assert.deepEqual(tableIssues({ name: "paymentError", file: "apps/web/src/lib/payment-error-texts.ts", texts: PAYMENT_ERROR_TEXTS, complete: true }), []);
});

test("按界面语言说付款出错的原因；日文不用简体字，英文没有汉字、以句号结尾", () => {
  assert.equal(paymentFailureText({ type: "card_error", code: "card_declined", decline_code: "insufficient_funds" }, "en"), "Your card has insufficient funds. Please use another card.");
  assert.equal(paymentFailureText({ type: "validation_error", code: "some_future_validation" }, "ja"), "カード情報をご確認のうえ、もう一度お支払いください。");
  for (const [key, text] of Object.entries(PAYMENT_ERROR_TEXTS.ja)) {
    assert.doesNotMatch(text ?? "", /[车订们这说请时钟经计约价费预选择长个为务门览没达乘线机场换题统银卡码]/, `ja.${key}`);
    assert.match(text ?? "", /。$/, `ja.${key}`);
  }
  for (const [key, text] of Object.entries(PAYMENT_ERROR_TEXTS.en)) {
    assert.doesNotMatch(text ?? "", /[一-鿿]/, `en.${key}`);
    assert.match(text ?? "", /\.$/, `en.${key}`);
  }
});
