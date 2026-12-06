/**
 * 官网的地图选点（`GoogleMapPicker`）和「请客服人工报价」（`ManualQuote`）的固定文案，中 / 日 / 英（M11-04，ADR 0113）。
 * 两块都在新预订页和行程报价页里复用。中文逐字同原来写在组件里的（M11-03 已冻结）；`{名字}` 是占位，由 `bookFormCopy` 按参数替换。
 * 人工报价的校验说法、同意说明、成功提示在 `lib/manual-quote-form.ts` 的 `MANUAL_QUOTE_TEXTS`，不在这里。
 * 只从 `guest-texts.ts` 取类型：那边登记时要引用这张表，运行时互相引用会在加载顺序上出错。
 */
import type { GuestLang } from "../../lib/guest-lang.ts";
import type { LangTexts } from "../../lib/guest-texts.ts";

export type BookFormTextKey =
  // 地图选点
  | "mapTitle"
  | "mapLoading"
  | "mapPickCenter"
  // 人工报价
  | "whatsapp"
  | "missing"
  | "listSeparator"
  | "failureWhatsapp"
  | "title"
  | "intro"
  | "email"
  | "trap"
  | "submitting"
  | "submit";

const ZH: Readonly<Record<BookFormTextKey, string>> = {
  mapTitle: "地图：点一下选{word}位置，或拖动标记；也可以用方向键移动地图，再按地图下面的「选地图中间这个位置」",
  mapLoading: "地图加载中…",
  mapPickCenter: "选地图中间这个位置",
  whatsapp: "通过 WhatsApp 联系我们",
  missing: "请先在上面选好{parts}，再提交。",
  listSeparator: "、",
  failureWhatsapp: "{failure}也可以点下面的「通过 WhatsApp 联系我们」。",
  title: "请客服人工报价",
  intro: "留下邮箱或 WhatsApp（至少一项），客服核对行程后联系您报价。行程会自动带上，不用再填。",
  email: "邮箱",
  trap: "网站（请留空）",
  submitting: "正在提交",
  submit: "提交",
};

export const BOOK_FORM_TEXTS: LangTexts<BookFormTextKey> = {
  zh: ZH,
  ja: {
    mapTitle: "地図：タップして{word}の位置を選ぶか、マーカーをドラッグしてください。方向キーで地図を動かし、地図の下の「地図の中心を選ぶ」を押すこともできます",
    mapLoading: "地図を読み込んでいます…",
    mapPickCenter: "地図の中心を選ぶ",
    whatsapp: "WhatsApp でお問い合わせ",
    missing: "先に上で{parts}を選んでから送信してください。",
    listSeparator: "、",
    failureWhatsapp: "{failure}下の「WhatsApp でお問い合わせ」からもご連絡いただけます。",
    title: "スタッフに見積もりを依頼",
    intro: "メールアドレスか WhatsApp（どちらか 1 つ以上）をご入力ください。スタッフが行程を確認し、見積もりをご連絡します。行程は自動で送られるので、入力し直す必要はありません。",
    email: "メールアドレス",
    trap: "ウェブサイト（空欄のままにしてください）",
    submitting: "送信しています",
    submit: "送信する",
  },
  en: {
    mapTitle: "Map: tap to choose the {word} location, or drag the marker. You can also move the map with the arrow keys and then press “Use the map centre” below the map",
    mapLoading: "Loading map…",
    mapPickCenter: "Use the map centre",
    whatsapp: "Contact us on WhatsApp",
    missing: "Please choose {parts} above before submitting.",
    listSeparator: ", ",
    failureWhatsapp: "{failure} You can also tap “Contact us on WhatsApp” below.",
    title: "Ask our team for a quote",
    intro: "Leave your email or WhatsApp (at least one). Our team will check your trip and contact you with a quote. Your trip details are sent automatically, so you don't need to enter them again.",
    email: "Email",
    trap: "Website (leave blank)",
    submitting: "Submitting",
    submit: "Submit",
  },
};

export function bookFormCopy(key: BookFormTextKey, lang: GuestLang, params: Readonly<Record<string, string | number>> = {}): string {
  const template = BOOK_FORM_TEXTS[lang][key] || ZH[key];
  return template.replace(/\{(\w+)\}/g, (whole, name: string) => (name in params ? String(params[name]) : whole));
}
