/**
 * 官网订单页外层（`OrderPage.tsx`：查订单、读取中、出错、订单号和状态、刚下单的提示、复制链接）的固定文案，中 / 日 / 英（M11-04，ADR 0113）。
 * 中文是业主冻结的原文，逐字不改；日文、英文按 `docs/copy/glossary.md`。`{名字}` 是占位，由 `orderPageCopy` 按参数替换。
 */
import { type LangTexts, langText } from "../../lib/lang-text.ts";
import type { GuestLang } from "../../lib/guest-lang.ts";

export type OrderPageTextKey =
  | "throttled"
  | "throttledSeconds"
  | "throttledMinutes"
  | "throttledHours"
  | "returnLost"
  | "returnFailedLost"
  | "lookupSent"
  | "expiredHint"
  | "expiredLink"
  | "mailUnavailable"
  | "actionSendLink"
  | "errOrderNo"
  | "errEmailPhoneOnly"
  | "errEmail"
  | "orderNoLabel"
  | "orderNoHint"
  | "emailLabel"
  | "sending"
  | "sendLink"
  | "helpTitle"
  | "helpBody"
  | "callSupport"
  | "helpNote"
  | "copyLink"
  | "hiddenLinkNote"
  | "copyOrderLink"
  | "titleLookup"
  | "titleOrder"
  | "orderHeading"
  | "loadingOrder"
  | "lookupHeading"
  | "lookupIntro"
  | "actionReadOrder"
  | "loadFailedTitle"
  | "retry"
  | "orderNoHeading"
  | "justPaid"
  | "placedCopyLink"
  | "placedBookmark"
  | "backToSite";

export const ORDER_PAGE_TEXTS: LangTexts<OrderPageTextKey> = {
  zh: {
    throttled: "尝试次数过多，请稍后再试，或联系客服。",
    throttledSeconds: "尝试次数过多，请 {count} 秒后再试，或联系客服。",
    throttledMinutes: "尝试次数过多，请 {count} 分钟后再试，或联系客服。",
    throttledHours: "尝试次数过多，请 {count} 小时后再试，或联系客服。",
    returnLost: "付款结果已交给银行处理。这个页面没能自动打开您的订单：请在下面填订单号和下单邮箱，我们会把订单链接发到您的邮箱，打开后可以看到付款结果；请不要重复付款。",
    returnFailedLost: "银行返回的结果是这次付款没有成功。这个页面没能自动打开您的订单：请在下面填订单号和下单邮箱，我们会把订单链接发到您的邮箱。订单页会显示最新的付款状态，还是待付款的话可以在那里重新付款。找不到订单号请联系客服。",
    lookupSent: "如信息匹配，链接已发送到下单邮箱。请查收邮件（也看看垃圾邮件），打开邮件里的链接查看订单。",
    expiredHint: "已结束超过 180 天的订单，链接和联系方式可能已按隐私规则清除，收不到新链接，需要帮助请联系客服。",
    expiredLink: "订单链接无效或已过期。请填订单号和下单邮箱，我们会把新的订单链接发到您的邮箱。",
    mailUnavailable: "邮件暂时无法发送，请联系客服找回订单。",
    actionSendLink: "发送订单链接",
    errOrderNo: "订单号是 NZ 开头的 18 位，如 NZ20261026AB12CD34",
    errEmailPhoneOnly: "请填写下单时的邮箱。只留了手机号的，请联系客服",
    errEmail: "请填写下单时的邮箱",
    orderNoLabel: "订单号",
    orderNoHint: "NZ 开头的 18 位，在下单成功页和订单邮件里",
    emailLabel: "下单时的邮箱",
    sending: "正在发送",
    sendLink: "发送订单链接",
    helpTitle: "收不到邮件？",
    helpBody: "下单时只留了手机号、邮箱填错了，或者过了十几分钟还没收到邮件，请联系客服。客服核实是您本人后，会把订单链接发给您。",
    callSupport: "打电话给客服 {phone}",
    helpNote: "联系时请提供订单号，并准备好下单时的电话、用车时间等信息，方便核实。",
    copyLink: "复制链接",
    hiddenLinkNote: "为保护您的订单，付款时地址栏不显示订单链接。要保存或转发这张单，请用这个按钮。",
    copyOrderLink: "复制订单链接",
    titleLookup: "查订单 · MoveGlobal 用车",
    titleOrder: "订单 {orderNo} · MoveGlobal 用车",
    orderHeading: "订单",
    loadingOrder: "正在读取订单",
    lookupHeading: "查订单",
    lookupIntro: "输入订单号和下单时填的邮箱，我们会把订单链接发到这个邮箱。打开链接就能查看订单、付款、取消或修改。",
    actionReadOrder: "读取订单",
    loadFailedTitle: "订单加载失败，请刷新重试",
    retry: "重试",
    orderNoHeading: "订单 {orderNo}",
    justPaid: "付款成功，订单已确认。派车后这里会显示司机和车辆。",
    placedCopyLink: "订单已提交。请复制下面的链接保存，之后凭这个链接查看订单；链接丢了，可以在「查订单」填订单号和邮箱，我们会把链接发到您的邮箱。",
    placedBookmark: "订单已提交。请收藏这个页面，之后凭这个链接查看订单；链接丢了，可以在「查订单」填订单号和邮箱，我们会把链接发到您的邮箱。",
    backToSite: "返回原网站",
  },
  ja: {
    throttled: "試行回数が多すぎます。しばらくしてからもう一度お試しいただくか、カスタマーサポートにお問い合わせください。",
    throttledSeconds: "試行回数が多すぎます。{count} 秒後にもう一度お試しいただくか、カスタマーサポートにお問い合わせください。",
    throttledMinutes: "試行回数が多すぎます。{count} 分後にもう一度お試しいただくか、カスタマーサポートにお問い合わせください。",
    throttledHours: "試行回数が多すぎます。{count} 時間後にもう一度お試しいただくか、カスタマーサポートにお問い合わせください。",
    returnLost: "お支払いの結果はカード会社で処理されています。このページでご予約を自動で開けませんでした。下に予約番号とご予約時のメールアドレスを入力すると、予約ページのリンクをメールでお送りします。リンクを開くとお支払いの結果を確認できます。お支払いを繰り返さないでください。",
    returnFailedLost: "カード会社からは、今回のお支払いが完了しなかったという結果が返ってきました。このページでご予約を自動で開けませんでした。下に予約番号とご予約時のメールアドレスを入力すると、予約ページのリンクをメールでお送りします。予約ページに最新のお支払い状況が表示され、お支払い待ちのままであればそこから改めてお支払いいただけます。予約番号がわからない場合はカスタマーサポートにお問い合わせください。",
    lookupSent: "入力内容が一致した場合、ご予約時のメールアドレスにリンクをお送りしました。メール（迷惑メールフォルダも）をご確認のうえ、メール内のリンクからご予約をご確認ください。",
    expiredHint: "終了から 180 日を過ぎたご予約は、プライバシー規定によりリンクと連絡先が削除されている場合があり、新しいリンクをお送りできません。お困りの場合はカスタマーサポートにお問い合わせください。",
    expiredLink: "予約ページのリンクが無効か、有効期限が切れています。予約番号とご予約時のメールアドレスを入力すると、新しいリンクをメールでお送りします。",
    mailUnavailable: "現在メールを送信できません。ご予約の確認はカスタマーサポートにお問い合わせください。",
    actionSendLink: "予約ページのリンクを送信",
    errOrderNo: "予約番号は NZ で始まる 18 桁です（例：NZ20261026AB12CD34）",
    errEmailPhoneOnly: "ご予約時のメールアドレスを入力してください。電話番号のみご登録の場合は、カスタマーサポートにお問い合わせください",
    errEmail: "ご予約時のメールアドレスを入力してください",
    orderNoLabel: "予約番号",
    orderNoHint: "NZ で始まる 18 桁。ご予約完了ページと予約確認メールに記載されています",
    emailLabel: "ご予約時のメールアドレス",
    sending: "送信中",
    sendLink: "リンクを送信",
    helpTitle: "メールが届きませんか？",
    helpBody: "ご予約時に電話番号のみ登録した、メールアドレスを間違えた、または十数分たってもメールが届かない場合は、カスタマーサポートにお問い合わせください。ご本人確認のうえ、予約ページのリンクをお送りします。",
    callSupport: "カスタマーサポートに電話 {phone}",
    helpNote: "お問い合わせの際は予約番号をお伝えください。ご本人確認のため、ご予約時の電話番号やご利用日時などもご用意ください。",
    copyLink: "リンクをコピー",
    hiddenLinkNote: "ご予約を守るため、お支払い中はアドレスバーに予約ページのリンクを表示していません。このご予約を保存・共有するには、このボタンをお使いください。",
    copyOrderLink: "予約ページのリンクをコピー",
    titleLookup: "予約の確認 · MoveGlobal 配車",
    titleOrder: "ご予約 {orderNo} · MoveGlobal 配車",
    orderHeading: "ご予約",
    loadingOrder: "ご予約を読み込み中",
    lookupHeading: "予約の確認",
    lookupIntro: "予約番号とご予約時のメールアドレスを入力すると、そのメールアドレスに予約ページのリンクをお送りします。リンクからご予約内容の確認、お支払い、キャンセル、変更ができます。",
    actionReadOrder: "ご予約の読み込み",
    loadFailedTitle: "ご予約を読み込めませんでした。再読み込みしてください",
    retry: "再試行",
    orderNoHeading: "ご予約 {orderNo}",
    justPaid: "お支払いが完了し、ご予約が確定しました。配車後、ここにドライバーと車両が表示されます。",
    placedCopyLink: "ご予約を受け付けました。下のリンクをコピーして保存してください。今後はこのリンクからご予約を確認できます。リンクをなくした場合は、「予約の確認」で予約番号とメールアドレスを入力すると、リンクをメールでお送りします。",
    placedBookmark: "ご予約を受け付けました。このページをブックマークしてください。今後はこのリンクからご予約を確認できます。リンクをなくした場合は、「予約の確認」で予約番号とメールアドレスを入力すると、リンクをメールでお送りします。",
    backToSite: "元のサイトに戻る",
  },
  en: {
    throttled: "Too many attempts. Please try again later or contact customer support.",
    throttledSeconds: "Too many attempts. Please try again in {count} seconds or contact customer support.",
    throttledMinutes: "Too many attempts. Please try again in {count} minutes or contact customer support.",
    throttledHours: "Too many attempts. Please try again in {count} hours or contact customer support.",
    returnLost: "Your bank is processing the payment. This page couldn't open your order automatically: enter your order no. and booking email below and we'll email you the order link, where you can see the payment result. Please don't pay again.",
    returnFailedLost: "Your bank reported that this payment did not go through. This page couldn't open your order automatically: enter your order no. and booking email below and we'll email you the order link. The order page shows the latest payment status; if it is still awaiting payment, you can pay again there. If you can't find your order no., contact customer support.",
    lookupSent: "If the details match, we've sent the link to your booking email. Please check your inbox (and spam folder) and open the link in the email to view your order.",
    expiredHint: "For orders that ended more than 180 days ago, the link and contact details may have been deleted under our privacy rules, so a new link can't be sent. Contact customer support if you need help.",
    expiredLink: "This order link is invalid or has expired. Enter your order no. and booking email and we'll email you a new order link.",
    mailUnavailable: "We can't send emails right now. Please contact customer support to find your order.",
    actionSendLink: "send the order link",
    errOrderNo: "The order no. starts with NZ and has 18 characters, e.g. NZ20261026AB12CD34",
    errEmailPhoneOnly: "Enter the email you booked with. If you only gave a phone number, please contact customer support",
    errEmail: "Enter the email you booked with",
    orderNoLabel: "Order no.",
    orderNoHint: "18 characters starting with NZ, shown on the booking confirmation page and in order emails",
    emailLabel: "Booking email",
    sending: "Sending",
    sendLink: "Send order link",
    helpTitle: "Didn't get the email?",
    helpBody: "If you only gave a phone number, entered the wrong email, or still have no email after 10–20 minutes, please contact customer support. Once they confirm it's you, they'll send you the order link.",
    callSupport: "Call customer support {phone}",
    helpNote: "Please have your order no. ready, along with the phone number and pickup time you booked with, so we can verify it's you.",
    copyLink: "Copy link",
    hiddenLinkNote: "To protect your order, the order link is hidden from the address bar during payment. Use this button to save or share this order.",
    copyOrderLink: "Copy order link",
    titleLookup: "Look up your order · MoveGlobal",
    titleOrder: "Order {orderNo} · MoveGlobal",
    orderHeading: "Order",
    loadingOrder: "Loading your order",
    lookupHeading: "Look up your order",
    lookupIntro: "Enter your order no. and the email you booked with, and we'll send the order link to that email. Open the link to view, pay, cancel or change your order.",
    actionReadOrder: "load the order",
    loadFailedTitle: "Couldn't load your order. Please refresh and try again",
    retry: "Try again",
    orderNoHeading: "Order {orderNo}",
    justPaid: "Payment received and your order is confirmed. Driver and vehicle details will appear here after dispatch.",
    placedCopyLink: "Your order has been placed. Copy and save the link below; you'll use it to view your order. If you lose it, enter your order no. and email under “Look up your order” and we'll email you the link.",
    placedBookmark: "Your order has been placed. Bookmark this page; you'll use this link to view your order. If you lose it, enter your order no. and email under “Look up your order” and we'll email you the link.",
    backToSite: "Back to the original site",
  },
};

export function orderPageCopy(key: OrderPageTextKey, lang: GuestLang, params: Readonly<Record<string, string | number>> = {}): string {
  return langText(ORDER_PAGE_TEXTS, key, lang, params);
}
