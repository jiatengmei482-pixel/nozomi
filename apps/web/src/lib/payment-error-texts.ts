/**
 * Stripe 付款出错时给客人看的话（`payment-errors.ts`），按界面语言（M11-04，ADR 0113）。每句写清原因和客人能做什么。
 * 写法同 `book-display-texts.ts`（运行时只从 `lang-text.ts` 取）。中文逐字同原来写在 `payment-errors.ts` 里的。
 */
import { type LangTexts, langText } from "./lang-text.ts";
import type { GuestLang } from "./guest-lang.ts";

export type PaymentErrorTextKey =
  | "declined"
  | "unknown"
  | "checkCard"
  | "numberWrong"
  | "cvcWrong"
  | "expiryWrong"
  | "expired"
  | "notSupported"
  | "overLimit"
  | "bankBusy"
  | "insufficientFunds"
  | "duplicate"
  | "authenticationFailed"
  | "authenticationRequired"
  | "numberIncomplete"
  | "cvcIncomplete"
  | "expiryIncomplete"
  | "zipWrong"
  | "zipIncomplete";

export const PAYMENT_ERROR_TEXTS: LangTexts<PaymentErrorTextKey> = {
  zh: {
    declined: "您的银行卡被拒绝了。请换一张卡，或联系发卡银行。",
    unknown: "银行没有接受这次付款。请换一张卡，或稍后再试；多次失败请联系客服。",
    checkCard: "请检查银行卡信息后再付。",
    numberWrong: "卡号不正确。请检查后再付。",
    cvcWrong: "安全码不正确。请检查后再付。",
    expiryWrong: "有效期不正确。请检查后再付。",
    expired: "这张卡已过期。请换一张卡。",
    notSupported: "这张卡不支持这笔付款。请换一张卡。",
    overLimit: "这张卡已超过可用额度或次数限制。请换一张卡，或联系发卡银行。",
    bankBusy: "银行暂时没能处理这笔付款。请稍后再试，或换一张卡。",
    insufficientFunds: "您的银行卡余额不足。请换一张卡。",
    duplicate: "银行刚处理过一笔相同的付款，这次没有受理。请等几分钟，刷新页面看订单状态，还是待付款再重新付款。",
    authenticationFailed: "银行验证没有通过。请重新付款并完成验证，或换一张卡。",
    authenticationRequired: "银行要求验证，但这次验证没有完成。请重新付款并完成验证，或换一张卡。",
    numberIncomplete: "卡号不完整。请检查后再付。",
    cvcIncomplete: "安全码不完整。请检查后再付。",
    expiryIncomplete: "有效期不完整。请检查后再付。",
    zipWrong: "邮编不正确。请检查后再付。",
    zipIncomplete: "邮编不完整。请检查后再付。",
  },
  ja: {
    declined: "カードが承認されませんでした。別のカードをお使いいただくか、カード発行会社にお問い合わせください。",
    unknown: "カード会社がこのお支払いを受け付けませんでした。別のカードをお使いいただくか、しばらくしてからもう一度お試しください。何度も失敗する場合はカスタマーサポートにお問い合わせください。",
    checkCard: "カード情報をご確認のうえ、もう一度お支払いください。",
    numberWrong: "カード番号が正しくありません。ご確認のうえ、もう一度お支払いください。",
    cvcWrong: "セキュリティコードが正しくありません。ご確認のうえ、もう一度お支払いください。",
    expiryWrong: "有効期限が正しくありません。ご確認のうえ、もう一度お支払いください。",
    expired: "このカードは有効期限が切れています。別のカードをお使いください。",
    notSupported: "このカードはこのお支払いに対応していません。別のカードをお使いください。",
    overLimit: "このカードは利用限度額または利用回数の上限を超えています。別のカードをお使いいただくか、カード発行会社にお問い合わせください。",
    bankBusy: "カード会社が一時的にこのお支払いを処理できませんでした。しばらくしてからもう一度お試しいただくか、別のカードをお使いください。",
    insufficientFunds: "カードの残高が不足しています。別のカードをお使いください。",
    duplicate: "同じ内容のお支払いが直前に処理されたため、今回は受け付けられませんでした。数分待ってからページを再読み込みしてご予約の状況をご確認ください。お支払い待ちのままであれば、もう一度お支払いください。",
    authenticationFailed: "カード会社の本人認証が完了しませんでした。もう一度お支払いのうえ認証を完了するか、別のカードをお使いください。",
    authenticationRequired: "カード会社から本人認証を求められましたが、認証が完了しませんでした。もう一度お支払いのうえ認証を完了するか、別のカードをお使いください。",
    numberIncomplete: "カード番号が途中までしか入力されていません。ご確認のうえ、もう一度お支払いください。",
    cvcIncomplete: "セキュリティコードが途中までしか入力されていません。ご確認のうえ、もう一度お支払いください。",
    expiryIncomplete: "有効期限が途中までしか入力されていません。ご確認のうえ、もう一度お支払いください。",
    zipWrong: "郵便番号が正しくありません。ご確認のうえ、もう一度お支払いください。",
    zipIncomplete: "郵便番号が途中までしか入力されていません。ご確認のうえ、もう一度お支払いください。",
  },
  en: {
    declined: "Your card was declined. Please use another card or contact your card issuer.",
    unknown: "Your bank did not accept this payment. Please use another card or try again later; if it keeps failing, contact customer support.",
    checkCard: "Please check your card details and pay again.",
    numberWrong: "The card number is incorrect. Please check it and pay again.",
    cvcWrong: "The security code is incorrect. Please check it and pay again.",
    expiryWrong: "The expiry date is incorrect. Please check it and pay again.",
    expired: "This card has expired. Please use another card.",
    notSupported: "This card can't be used for this payment. Please use another card.",
    overLimit: "This card has reached its spending or usage limit. Please use another card or contact your card issuer.",
    bankBusy: "Your bank couldn't process this payment just now. Please try again later or use another card.",
    insufficientFunds: "Your card has insufficient funds. Please use another card.",
    duplicate: "Your bank just processed an identical payment, so this one was not accepted. Wait a few minutes and refresh the page to check the order status; if it is still awaiting payment, pay again.",
    authenticationFailed: "Your bank's verification failed. Please pay again and complete the verification, or use another card.",
    authenticationRequired: "Your bank asked for verification, but it was not completed. Please pay again and complete the verification, or use another card.",
    numberIncomplete: "The card number is incomplete. Please check it and pay again.",
    cvcIncomplete: "The security code is incomplete. Please check it and pay again.",
    expiryIncomplete: "The expiry date is incomplete. Please check it and pay again.",
    zipWrong: "The postal code is incorrect. Please check it and pay again.",
    zipIncomplete: "The postal code is incomplete. Please check it and pay again.",
  },
};

export function paymentErrorCopy(key: PaymentErrorTextKey, lang: GuestLang = "zh"): string {
  return langText(PAYMENT_ERROR_TEXTS, key, lang);
}
