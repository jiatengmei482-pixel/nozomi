/**
 * Stripe 的付款错误 → 给客人看的话（M3-08，ADR 0046；M11-04 起按界面语言，文字在 `payment-error-texts.ts`）。
 *
 * 不用 Stripe 的 `message`：确认付款时它按 locale 翻译，但之后再查付款（刷新、再打开）给的是英文，3D 验证失败时还是写给开发者的话。
 * 所以只看 `decline_code` 和 `code`（代码表见 Stripe 文档 error-codes、declines/codes），每句都写清原因和客人能做什么，页面不再另外加建议。
 *
 * 疑似盗刷、挂失、风控拦截（fraudulent、lost_card、stolen_card、merchant_blacklist 等）故意不进表：Stripe 要求不告诉客人真实原因，一律说被拒绝。
 */

import type { GuestLang } from "./guest-lang.ts";
import { type PaymentErrorTextKey, paymentErrorCopy } from "./payment-error-texts.ts";

export interface StripeFailure {
  type?: string | undefined;
  code?: string | undefined;
  decline_code?: string | undefined;
}

const CODES: ReadonlyMap<string, PaymentErrorTextKey> = new Map([
  ["card_declined", "declined"],
  ["generic_decline", "declined"],
  ["insufficient_funds", "insufficientFunds"],
  ["card_velocity_exceeded", "overLimit"],
  ["withdrawal_count_limit_exceeded", "overLimit"],
  ["expired_card", "expired"],
  ["card_not_supported", "notSupported"],
  ["currency_not_supported", "notSupported"],
  ["duplicate_transaction", "duplicate"],
  ["processing_error", "bankBusy"],
  ["issuer_not_available", "bankBusy"],
  ["try_again_later", "bankBusy"],
  ["reenter_transaction", "bankBusy"],
  ["payment_intent_authentication_failure", "authenticationFailed"],
  ["authentication_required", "authenticationRequired"],
  ["incorrect_number", "numberWrong"],
  ["invalid_number", "numberWrong"],
  ["incomplete_number", "numberIncomplete"],
  ["incorrect_cvc", "cvcWrong"],
  ["invalid_cvc", "cvcWrong"],
  ["incomplete_cvc", "cvcIncomplete"],
  ["invalid_expiry_month", "expiryWrong"],
  ["invalid_expiry_year", "expiryWrong"],
  ["incomplete_expiry", "expiryIncomplete"],
  ["invalid_expiry_month_past", "expired"],
  ["invalid_expiry_year_past", "expired"],
  ["incorrect_zip", "zipWrong"],
  ["incomplete_zip", "zipIncomplete"],
]);

/** 表里所有的话（中文；单元测试逐句核对：只有中文、建议不说两遍）。 */
export const PAYMENT_FAILURE_TEXTS: readonly string[] = [...new Set([...CODES.values(), "checkCard" as const])].map((key) => paymentErrorCopy(key));

/** 一句完整的话：原因 + 客人能做什么。`decline_code` 比 `code` 具体，优先看。按界面语言（`lang`，M11-04），不传是中文。 */
export function paymentFailureText(failure: StripeFailure, lang: GuestLang = "zh"): string {
  const known = (failure.decline_code === undefined ? undefined : CODES.get(failure.decline_code)) ?? (failure.code === undefined ? undefined : CODES.get(failure.code));
  if (known !== undefined) return paymentErrorCopy(known, lang);
  if (failure.decline_code !== undefined) return paymentErrorCopy("declined", lang);
  return paymentErrorCopy(failure.type === "validation_error" ? "checkCard" : "unknown", lang);
}
