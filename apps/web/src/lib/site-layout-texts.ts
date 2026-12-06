/**
 * 主站外框（`pages/book/SiteLayout.tsx`）的固定文案（M11-04，ADR 0113）：顶栏、页脚的读屏名字，崩溃兜底页，客人看到的出错说法（`siteFailureText`），行程报价页懒加载时的读屏说明（`App.tsx`）。
 * 写法同 `checkout-texts.ts`（类型从 `lang-text.ts` 取，不引 `guest-texts.ts`：那里登记各表，互相引用会循环）：`{ zh, ja, en }`，`{名字}` 占位，由 `siteLayoutCopy` 替换。中文逐字同原来写在组件里的。
 *
 * 出错说法：中文照旧走后台同一个 `failureText`（接口给的中文说明原样显示）；日文、英文不显示接口的中文原文（ADR 0113 第四节），
 * 按 `networkFailed`、`requestRejected`、`serverFailed` 三种说（这三条的中文只给译者对照，页面上中文仍是 `failureText` 的说法）。
 */
import type { GuestLang } from "./guest-lang.ts";
import type { LangTexts } from "./lang-text.ts";

export type SiteLayoutTextKey =
  | "brandService"
  | "navLabel"
  | "navBook"
  | "navOrder"
  | "legalLabel"
  | "crashTitle"
  | "crashDescription"
  | "crashReload"
  | "actionOpenPage"
  | "siteNotOpen"
  | "orderLinkInvalid"
  | "throttledSeconds"
  | "throttledMinutes"
  | "throttled"
  | "networkFailed"
  | "requestRejected"
  | "serverFailed"
  | "tripLoading";

export const SITE_LAYOUT_TEXTS: LangTexts<SiteLayoutTextKey> = {
  zh: {
    brandService: "用车",
    navLabel: "官网",
    navBook: "预订用车",
    navOrder: "查订单",
    legalLabel: "法律文案",
    crashTitle: "页面出了点问题",
    crashDescription: "请刷新重试。您的订单不受影响，可以随时在「查订单」里找到。",
    crashReload: "刷新页面",
    actionOpenPage: "打开页面",
    siteNotOpen: "官网暂未开放预订，请稍后再来。",
    orderLinkInvalid: "订单链接无效或已过期，请在「查订单」填订单号和下单邮箱，我们会把新链接发到您的邮箱。",
    throttledSeconds: "操作太频繁了，请 {seconds} 秒后再试。",
    throttledMinutes: "操作太频繁了，请 {minutes} 分钟后再试。",
    throttled: "操作太频繁了，请稍后再试。",
    networkFailed: "网络连接失败，请检查网络后重试。",
    requestRejected: "提交的内容不符合要求，请检查后重试。",
    serverFailed: "系统暂时无法处理，请稍后再试。",
    tripLoading: "正在打开行程报价页",
  },
  ja: {
    brandService: "配車",
    navLabel: "サイトメニュー",
    navBook: "配車を予約",
    navOrder: "予約の確認",
    legalLabel: "法的表示",
    crashTitle: "ページに問題が発生しました",
    crashDescription: "再読み込みしてもう一度お試しください。ご予約には影響ありません。「予約の確認」からいつでもご確認いただけます。",
    crashReload: "再読み込み",
    actionOpenPage: "ページを開く",
    siteNotOpen: "現在、本サイトでの予約受付を停止しています。しばらくしてからもう一度お越しください。",
    orderLinkInvalid: "予約ページのリンクが無効か、有効期限が切れています。「予約の確認」で予約番号とご予約時のメールアドレスを入力すると、新しいリンクをメールでお送りします。",
    throttledSeconds: "操作が多すぎます。{seconds} 秒後にもう一度お試しください。",
    throttledMinutes: "操作が多すぎます。{minutes} 分後にもう一度お試しください。",
    throttled: "操作が多すぎます。しばらくしてからもう一度お試しください。",
    networkFailed: "通信に失敗しました。通信状況をご確認のうえ、もう一度お試しください。",
    requestRejected: "入力内容を受け付けられませんでした。内容をご確認のうえ、もう一度お試しください。",
    serverFailed: "ただいまシステムで処理できません。しばらくしてからもう一度お試しください。",
    tripLoading: "行程見積もりページを開いています",
  },
  en: {
    brandService: "Rides",
    navLabel: "Site menu",
    navBook: "Book a ride",
    navOrder: "Look up your order",
    legalLabel: "Legal",
    crashTitle: "Something went wrong on this page",
    crashDescription: "Please refresh and try again. Your order is not affected; you can always find it under “Look up your order”.",
    crashReload: "Refresh page",
    actionOpenPage: "open the page",
    siteNotOpen: "Online booking is not open yet. Please come back later.",
    orderLinkInvalid: "This order link is invalid or has expired. Enter your order no. and booking email under “Look up your order” and we'll email you a new link.",
    throttledSeconds: "Too many attempts. Please try again in {seconds} seconds.",
    throttledMinutes: "Too many attempts. Please try again in {minutes} minutes.",
    throttled: "Too many attempts. Please try again later.",
    networkFailed: "Network connection failed. Please check your connection and try again.",
    requestRejected: "We couldn't accept what was submitted. Please check it and try again.",
    serverFailed: "The system can't handle this right now. Please try again later.",
    tripLoading: "Opening the trip quote page",
  },
};

export function siteLayoutCopy(key: SiteLayoutTextKey, lang: GuestLang, params: Readonly<Record<string, string | number>> = {}): string {
  const template = SITE_LAYOUT_TEXTS[lang][key] || SITE_LAYOUT_TEXTS.zh[key];
  return template.replace(/\{(\w+)\}/g, (whole, name: string) => (name in params ? String(params[name]) : whole));
}
