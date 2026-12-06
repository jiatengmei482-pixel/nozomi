/**
 * 第 4 步「核对并付款」和下单后进付款（业主验收意见 2026-11-16）新增的固定文案，按键取。
 * 按语言分（M11-04，ADR 0113）：中文必填，日文、英文已补齐；取不到时退回中文。
 * `{名字}` 是占位，由 `checkoutCopy` 按参数替换。
 * 只从 `guest-texts.ts` 取类型：那边登记时要引用这张表，运行时互相引用会在加载顺序上出错。
 */
import type { GuestLang } from "./guest-lang.ts";
import type { LangTexts } from "./guest-texts.ts";

export type CheckoutLang = GuestLang;

export type CheckoutTextKey =
  | "tripTitle"
  | "vehicle"
  | "passengerTitle"
  | "priceTitle"
  | "termsTitle"
  | "payDueNote"
  | "cardNote"
  | "payTitle"
  | "back";

const ZH: Readonly<Record<CheckoutTextKey, string>> = {
  tripTitle: "行程",
  vehicle: "车型",
  passengerTitle: "乘客信息",
  priceTitle: "价格和总价",
  termsTitle: "取消政策和注意事项",
  payDueNote: "点「去付款」后订单即提交，请在 30 分钟内完成付款，超时订单会自动取消。",
  cardNote: "付款信息由 Stripe 处理，本站不保存卡号。",
  payTitle: "付款",
  back: "上一步",
};

export const CHECKOUT_TEXTS: LangTexts<CheckoutTextKey> = {
  zh: ZH,
  ja: {
    tripTitle: "行程",
    vehicle: "車種",
    passengerTitle: "ご乗車の方の情報",
    priceTitle: "料金と合計",
    termsTitle: "キャンセルポリシーと注意事項",
    payDueNote: "「お支払いへ」を押すとご注文が送信されます。30 分以内にお支払いを完了してください。時間を過ぎたご注文は自動でキャンセルされます。",
    cardNote: "お支払い情報は Stripe が処理します。当サイトはカード番号を保存しません。",
    payTitle: "お支払い",
    back: "戻る",
  },
  en: {
    tripTitle: "Trip",
    vehicle: "Vehicle",
    passengerTitle: "Passenger details",
    priceTitle: "Price and total",
    termsTitle: "Cancellation policy and notes",
    payDueNote: "Your order is placed when you tap “Go to payment”. Please complete payment within 30 minutes, or the order will be cancelled automatically.",
    cardNote: "Payment details are handled by Stripe. We don't store your card number.",
    payTitle: "Payment",
    back: "Back",
  },
};

export function checkoutCopy(key: CheckoutTextKey, params: Readonly<Record<string, string | number>> = {}, lang: CheckoutLang = "zh"): string {
  const template = CHECKOUT_TEXTS[lang][key] || ZH[key];
  return template.replace(/\{(\w+)\}/g, (whole, name: string) => (name in params ? String(params[name]) : whole));
}
