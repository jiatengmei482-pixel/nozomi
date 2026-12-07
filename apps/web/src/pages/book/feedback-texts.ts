/**
 * 订单页「投诉和反馈」区块（`FeedbackSection.tsx`）的固定文案，按语言分（M11-04，ADR 0113）。
 * 工单类型的名称、提示、处理状态、结论在 `site-display.ts`，不在这里。`{名字}` 是占位。
 */
import type { GuestLang } from "../../lib/guest-lang.ts";
import { type LangTexts, langText } from "../../lib/lang-text.ts";

export type FeedbackTextKey =
  | "title"
  | "intro"
  | "loading"
  | "loadFailed"
  | "retry"
  | "listLabel"
  | "itemName"
  | "typeFallback"
  | "itemMeta"
  | "compensation"
  | "compensationRefund"
  | "compensationPayoutPaid"
  | "compensationPayoutPending"
  | "compensationEnd"
  | "repliesLabel"
  | "replyMeta"
  | "typeLegend"
  | "typeRequired"
  | "subjectLabel"
  | "subjectHint"
  | "subjectRequired"
  | "descriptionLabel"
  | "descriptionHint"
  | "descriptionRequired"
  | "submit"
  | "submitting"
  | "cancel"
  | "open"
  | "submitted"
  | "windowClosed"
  | "limitReached"
  | "driverMissingTitle"
  | "driverMissingIntro"
  | "driverMissingButton"
  | "driverMissingSending"
  | "driverMissingDone"
  | "driverMissingAgain"
  | "followUpOpen"
  | "followUpLabel"
  | "followUpHint"
  | "followUpRequired"
  | "filesLabel"
  | "filesHint"
  | "fileTooLarge"
  | "fileNotImage"
  | "tooManyFiles"
  | "followUpSubmit"
  | "followUpSending"
  | "followUpSent"
  | "removeFile";

export const FEEDBACK_TEXTS: LangTexts<FeedbackTextKey> = {
  zh: {
    title: "投诉和反馈",
    intro: "对这次用车不满意、东西落在车上，或者有别的问题，可以在这里告诉平台。平台核实后会在这里答复；投诉成立的按统一的赔付标准补偿。",
    loading: "正在读取已提交的反馈",
    loadFailed: "已提交的反馈加载失败，请刷新重试。",
    retry: "重试",
    listLabel: "已提交的反馈",
    itemName: "{type}：{subject}",
    typeFallback: "反馈",
    itemMeta: "编号 {ticketNo} · 提交于 {time}",
    compensation: "补偿 {amount}",
    compensationRefund: "，其中 {amount} 原路退回您的银行卡",
    compensationPayoutPaid: "，{amount} 由平台另行支付（已支付）",
    compensationPayoutPending: "，{amount} 由平台另行支付（处理中）",
    compensationEnd: "。",
    repliesLabel: "平台对「{subject}」的回复",
    replyMeta: "平台的回复 · {time}",
    typeLegend: "是哪类问题",
    typeRequired: "请选择是哪类问题",
    subjectLabel: "一句话说明",
    subjectHint: "如「司机迟到了 30 分钟」",
    subjectRequired: "请用一句话写是什么问题",
    descriptionLabel: "经过",
    descriptionHint: "什么时间、在哪里、发生了什么。平台会联系司机和服务方核实。",
    descriptionRequired: "请写清楚经过，方便平台核实",
    submit: "提交",
    submitting: "正在提交",
    cancel: "取消",
    open: "提交投诉或反馈",
    submitted: "已提交。平台一般 2 小时内答复（用车当天的 15 分钟内），3 个工作日内处理完；答复会显示在这里，请稍后回到这个页面查看。（编号 {ticketNo}）",
    windowClosed: "已超过投诉时限：服务结束后 14 天内可以投诉。如果还有问题，请联系客服。",
    limitReached: "这张订单的反馈次数已达上限，请直接联系客服。",
    driverMissingTitle: "司机没有到？",
    driverMissingIntro: "到了用车时间还没见到司机，请点下面的按钮告诉我们，客服会马上联系司机和服务方。如果您只能自己另找交通，请保留收据，并在下面的反馈里上传：司机未到时全额退款，另找交通的费用由我们负担，另外补偿 US$70。",
    driverMissingButton: "司机没有到",
    driverMissingSending: "正在通知客服",
    driverMissingDone: "已通知客服，我们会马上联系司机。如果另找了交通，请在下面这条反馈里补充说明并上传收据。",
    driverMissingAgain: "已经通知过客服了，我们正在处理。",
    followUpOpen: "补充说明或上传收据",
    followUpLabel: "补充说明",
    followUpHint: "例如另找交通花了多少钱、从哪里到哪里。",
    followUpRequired: "请写补充说明",
    filesLabel: "收据照片（可选，最多 5 张）",
    filesHint: "JPEG、PNG、WebP 或 HEIC，每张不超过 5 MB。",
    fileTooLarge: "「{name}」超过 5 MB，请换一张。",
    fileNotImage: "「{name}」不是照片，请上传 JPEG、PNG、WebP 或 HEIC。",
    tooManyFiles: "最多上传 5 张照片。",
    followUpSubmit: "发送",
    followUpSending: "正在发送",
    followUpSent: "已发送，客服会在这里答复。",
    removeFile: "移除「{name}」",
  },
  ja: {
    title: "苦情・ご意見",
    intro: "今回のご利用にご不満があった場合、車内に忘れ物をした場合、そのほかお困りのことがある場合は、こちらからお知らせください。当社で確認のうえ、こちらで回答します。苦情が認められた場合は、所定の補償基準に従って補償します。",
    loading: "送信済みのお問い合わせを読み込み中",
    loadFailed: "送信済みのお問い合わせを読み込めませんでした。再読み込みしてください。",
    retry: "再試行",
    listLabel: "送信済みのお問い合わせ",
    itemName: "{type}：{subject}",
    typeFallback: "お問い合わせ",
    itemMeta: "受付番号 {ticketNo} · {time} 送信",
    compensation: "補償 {amount}",
    compensationRefund: "、うち {amount} はお支払いに使用されたカードへ返金",
    compensationPayoutPaid: "、{amount} は当社から別途お支払い（支払い済み）",
    compensationPayoutPending: "、{amount} は当社から別途お支払い（手続き中）",
    compensationEnd: "。",
    repliesLabel: "「{subject}」への当社からの回答",
    replyMeta: "当社からの回答 · {time}",
    typeLegend: "お問い合わせの種類",
    typeRequired: "お問い合わせの種類を選んでください",
    subjectLabel: "件名",
    subjectHint: "例：「ドライバーが 30 分遅れた」",
    subjectRequired: "何があったかをひとことで入力してください",
    descriptionLabel: "詳細",
    descriptionHint: "いつ、どこで、何があったかを入力してください。当社からドライバーと運行事業者に確認します。",
    descriptionRequired: "確認のため、詳細を入力してください",
    submit: "送信する",
    submitting: "送信中",
    cancel: "キャンセル",
    open: "苦情・ご意見を送る",
    submitted: "送信しました。通常 2 時間以内（ご利用当日は 15 分以内）に回答し、3 営業日以内に対応を完了します。回答はこちらに表示されますので、後ほどこのページをご確認ください。（受付番号 {ticketNo}）",
    windowClosed: "苦情の受付期限を過ぎています。苦情はサービス終了後 14 日以内に受け付けています。ほかにお困りのことがあれば、カスタマーサポートにご連絡ください。",
    limitReached: "このご予約のお問い合わせ回数が上限に達しました。カスタマーサポートに直接ご連絡ください。",
    driverMissingTitle: "ドライバーが来ない場合",
    driverMissingIntro: "ご利用時間になってもドライバーが見当たらない場合は、下のボタンでお知らせください。カスタマーサポートがすぐにドライバーと運行事業者に連絡します。ほかの交通手段をご利用になった場合は、領収書を保管し、下のお問い合わせからアップロードしてください。ドライバーが約定どおり到着しなかった場合は、全額を返金し、ほかの交通手段の費用を負担するとともに、別途 US$70 を補償します。",
    driverMissingButton: "ドライバーが来ない",
    driverMissingSending: "カスタマーサポートに連絡中",
    driverMissingDone: "カスタマーサポートに連絡しました。すぐにドライバーに確認します。ほかの交通手段をご利用になった場合は、下のお問い合わせで詳細を追記し、領収書をアップロードしてください。",
    driverMissingAgain: "すでにカスタマーサポートに連絡済みです。対応中です。",
    followUpOpen: "追記・領収書のアップロード",
    followUpLabel: "追記",
    followUpHint: "例：ほかの交通手段にかかった金額、どこからどこまで利用したか",
    followUpRequired: "追記する内容を入力してください",
    filesLabel: "領収書の写真（任意、5 枚まで）",
    filesHint: "JPEG、PNG、WebP、HEIC 形式、1 枚 5 MB まで",
    fileTooLarge: "「{name}」は 5 MB を超えています。別の写真を選んでください。",
    fileNotImage: "「{name}」は写真ではありません。JPEG、PNG、WebP、HEIC 形式の写真を選んでください。",
    tooManyFiles: "写真は 5 枚までアップロードできます。",
    followUpSubmit: "送信する",
    followUpSending: "送信中",
    followUpSent: "送信しました。回答はこちらに表示されます。",
    removeFile: "「{name}」を削除",
  },
  en: {
    title: "Complaints and feedback",
    intro: "If you weren't happy with your ride, left something in the car, or have another issue, let us know here. We'll look into it and reply here. If a complaint is upheld, we'll compensate you under our standard compensation policy.",
    loading: "Loading your submitted feedback",
    loadFailed: "Couldn't load your submitted feedback. Please refresh and try again.",
    retry: "Retry",
    listLabel: "Submitted feedback",
    itemName: "{type}: {subject}",
    typeFallback: "Feedback",
    itemMeta: "Ref. {ticketNo} · Submitted {time}",
    compensation: "Compensation: {amount}",
    compensationRefund: ", of which {amount} is refunded to your card",
    compensationPayoutPaid: ", and {amount} is paid separately by us (paid)",
    compensationPayoutPending: ", and {amount} is paid separately by us (processing)",
    compensationEnd: ".",
    repliesLabel: "Our replies to “{subject}”",
    replyMeta: "Our reply · {time}",
    typeLegend: "What is it about?",
    typeRequired: "Choose what it is about",
    subjectLabel: "Summary",
    subjectHint: "e.g. “The driver was 30 minutes late”",
    subjectRequired: "Describe the issue in one sentence",
    descriptionLabel: "Details",
    descriptionHint: "When, where and what happened. We'll check with the driver and the service provider.",
    descriptionRequired: "Describe what happened so we can look into it",
    submit: "Submit",
    submitting: "Submitting",
    cancel: "Cancel",
    open: "Send a complaint or feedback",
    submitted: "Submitted. We usually reply within 2 hours (within 15 minutes on the day of your ride) and resolve it within 3 business days. Our reply will appear here, so please check back on this page later. (Ref. {ticketNo})",
    windowClosed: "The complaint period has ended: complaints can be made within 14 days after the service. If you still need help, please contact customer support.",
    limitReached: "This order has reached its feedback limit. Please contact customer support directly.",
    driverMissingTitle: "Driver didn't show up?",
    driverMissingIntro: "If it's past your pickup time and you can't find your driver, tap the button below and our support team will contact the driver and the service provider right away. If you had to take other transport, keep the receipt and upload it in your feedback below: if the driver doesn't arrive as agreed, we'll refund you in full, cover your other transport and pay you an extra US$70 in compensation.",
    driverMissingButton: "My driver didn't show up",
    driverMissingSending: "Notifying support",
    driverMissingDone: "We've notified our support team and will contact the driver right away. If you took other transport, add the details and upload your receipt in the feedback below.",
    driverMissingAgain: "Our support team has already been notified and is working on it.",
    followUpOpen: "Add details or upload a receipt",
    followUpLabel: "Additional details",
    followUpHint: "For example, how much the other transport cost and where you went.",
    followUpRequired: "Enter the details",
    filesLabel: "Receipt photos (optional, up to 5)",
    filesHint: "JPEG, PNG, WebP or HEIC, up to 5 MB each.",
    fileTooLarge: "“{name}” is larger than 5 MB. Please choose another photo.",
    fileNotImage: "“{name}” isn't a photo. Please choose a JPEG, PNG, WebP or HEIC file.",
    tooManyFiles: "You can upload up to 5 photos.",
    followUpSubmit: "Send",
    followUpSending: "Sending",
    followUpSent: "Sent. Our reply will appear here.",
    removeFile: "Remove “{name}”",
  },
};

export function feedbackCopy(key: FeedbackTextKey, lang: GuestLang, params: Readonly<Record<string, string | number>> = {}): string {
  return langText(FEEDBACK_TEXTS, key, lang, params);
}
