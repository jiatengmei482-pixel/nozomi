/**
 * 嵌入预订页自己那一层（标题、卖方说明、读草稿 / 订单的各种状态、订单页的说明）的文案，中 / 日 / 英（M9E-16 起）。
 * 中间复用的 `/book` 四步和订单区块用主站的文案表（M11-04），按嵌入页语言显示（M9E-18：`EmbedFrame` 包一层 `GuestLangProvider`）。
 */
export type EmbedLang = "zh" | "ja" | "en";

type Keys =
  | "title"
  | "loading"
  | "seller"
  | "expired"
  | "failed"
  | "topLevel"
  | "goToSite"
  | "badAddress"
  | "orderPlaced"
  | "orderPending"
  | "payInNewWindow"
  | "payHint"
  | "payLoadFailed"
  | "openOrder"
  | "manageNote"
  | "paid"
  | "cancelled"
  | "orderMissing"
  | "lookup"
  | "orderFailed"
  | "retry"
  | "orderNo";

export type EmbedTexts = Readonly<Record<Keys, string>>;

export const EMBED_TEXTS: Readonly<Record<EmbedLang, EmbedTexts>> = {
  zh: {
    title: "MoveGlobal 用车预订",
    loading: "正在读取预订内容…",
    seller: "本预订由 MoveGlobal 提供并收款。",
    expired: "这次查询已过期，请在上方重新查询。",
    failed: "预订内容暂时无法加载，请稍后刷新，或到主站预订。",
    topLevel: "请在合作网站上预订，或到 MoveGlobal 主站预订。",
    goToSite: "到 MoveGlobal 主站预订",
    badAddress: "预订页的地址不完整，请回到合作网站重新打开。",
    orderPlaced: "订单已提交，还没有付款。",
    orderPending: "请在下面填写银行卡完成付款。30 分钟内没有付款，订单会自动取消。",
    payInNewWindow: "在新窗口打开订单页付款",
    payHint: "付款表单打不开时，可以",
    payLoadFailed: "付款组件加载失败，请检查网络后重试。",
    openOrder: "在新窗口打开订单页",
    manageNote: "取消、修改订单请在新窗口打开订单页操作。订单链接也会发到您的邮箱。",
    paid: "付款已提交。订单确认后会发邮件通知您，派车后可以在订单页看到司机和车辆。",
    cancelled: "这张订单已取消。",
    orderMissing: "这里找不到刚才的订单了。请用邮件里的链接，或到主站「查订单」找回。",
    lookup: "到主站查订单",
    orderFailed: "订单暂时无法加载，请稍后重试。",
    retry: "重试",
    orderNo: "订单号",
  },
  ja: {
    title: "MoveGlobal 配車予約",
    loading: "予約内容を読み込んでいます…",
    seller: "この予約は MoveGlobal が提供し、代金を受け取ります。",
    expired: "この検索の有効期限が切れました。上の「もう一度検索」からやり直してください。",
    failed: "予約内容を読み込めませんでした。しばらくしてから再読み込みするか、本サイトでご予約ください。",
    topLevel: "提携サイト、または MoveGlobal 本サイトでご予約ください。",
    goToSite: "MoveGlobal 本サイトで予約",
    badAddress: "予約ページのアドレスが不完全です。提携サイトからもう一度開いてください。",
    orderPlaced: "ご予約を受け付けました。お支払いはまだです。",
    orderPending: "下のフォームにカード情報を入力してお支払いください。30 分以内にお支払いがない場合、ご予約は自動でキャンセルされます。",
    payInNewWindow: "新しいウィンドウで予約ページを開いて支払う",
    payHint: "お支払いフォームが表示されない場合は：",
    payLoadFailed: "お支払いフォームを読み込めませんでした。通信状況をご確認のうえ、もう一度お試しください。",
    openOrder: "新しいウィンドウで予約ページを開く",
    manageNote: "キャンセル・変更は新しいウィンドウで予約ページを開いて行ってください。予約ページのリンクはメールでもお送りします。",
    paid: "お支払いを受け付けました。ご予約が確定するとメールでお知らせします。配車後は予約ページでドライバーと車両をご確認いただけます。",
    cancelled: "このご予約はキャンセルされました。",
    orderMissing: "先ほどのご予約をここで表示できません。メールのリンク、または本サイトの「予約の確認」からご確認ください。",
    lookup: "本サイトで予約を確認",
    orderFailed: "ご予約を読み込めませんでした。しばらくしてからもう一度お試しください。",
    retry: "再試行",
    orderNo: "予約番号",
  },
  en: {
    title: "MoveGlobal ride booking",
    loading: "Loading your booking…",
    seller: "This booking is provided and charged by MoveGlobal.",
    expired: "This search has expired. Please search again above.",
    failed: "We can't load your booking right now. Please refresh later or book on our site.",
    topLevel: "Please book on our partner's site or on the MoveGlobal site.",
    goToSite: "Book on the MoveGlobal site",
    badAddress: "This booking page address is incomplete. Please open it again from our partner's site.",
    orderPlaced: "Your order has been placed but not paid yet.",
    orderPending: "Please pay by card in the form below. Unpaid orders are cancelled after 30 minutes.",
    payInNewWindow: "Open the order page in a new window to pay",
    payHint: "If the payment form does not load:",
    payLoadFailed: "The payment form could not be loaded. Please check your connection and try again.",
    openOrder: "Open the order page in a new window",
    manageNote: "To cancel or change the order, open the order page in a new window. We also email you the link.",
    paid: "Your payment has been submitted. We'll email you once the order is confirmed; driver and vehicle details appear on the order page after dispatch.",
    cancelled: "This order has been cancelled.",
    orderMissing: "We can't show that order here any more. Please use the link in your email, or look it up on our site.",
    lookup: "Look up your order",
    orderFailed: "We can't load your order right now. Please try again later.",
    retry: "Retry",
    orderNo: "Order no.",
  },
};
