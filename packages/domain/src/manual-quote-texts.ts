/**
 * 「通过 WhatsApp 联系我们」预先写好的那一句（`manualQuoteWhatsappText`，M11-04，ADR 0113）：官网页面按界面语言取；
 * 不传语言是中文（以前的写法）。写法同 `price-note-texts.ts`：中文必填，日文、英文按 key 补，取不到时退回中文；`{名字}` 是占位。
 * 地点名称、时间、人数由调用方填进占位，三种语言一样。
 */
import type { GuestLang } from "./guest-ui-language.ts";

export type ManualQuoteTextKey = "whatsapp" | "whatsappHours" | "categoryAirport" | "categoryP2p" | "categoryCharter";

const ZH: Readonly<Record<ManualQuoteTextKey, string>> = {
  whatsapp: "您好，我想咨询用车报价：{category}，{route}，{when}，{passengers} 人。",
  whatsappHours: "您好，我想咨询用车报价：{category} {hours} 小时，{route}，{when}，{passengers} 人。",
  categoryAirport: "接送机",
  categoryP2p: "点对点",
  categoryCharter: "包车",
};

export const MANUAL_QUOTE_TEXTS: {
  zh: Readonly<Record<ManualQuoteTextKey, string>>;
  ja: Readonly<Partial<Record<ManualQuoteTextKey, string>>>;
  en: Readonly<Partial<Record<ManualQuoteTextKey, string>>>;
} = {
  zh: ZH,
  ja: {
    whatsapp: "こんにちは。配車の見積もりをお願いします：{category}、{route}、{when}、{passengers} 名。",
    whatsappHours: "こんにちは。配車の見積もりをお願いします：{category} {hours} 時間、{route}、{when}、{passengers} 名。",
    categoryAirport: "空港送迎",
    categoryP2p: "地点間送迎",
    categoryCharter: "貸切",
  },
  en: {
    whatsapp: "Hello, I'd like a quote for a ride: {category}, {route}, {when}, passengers: {passengers}.",
    whatsappHours: "Hello, I'd like a quote for a ride: {category} {hours} h, {route}, {when}, passengers: {passengers}.",
    categoryAirport: "Airport transfer",
    categoryP2p: "Point-to-point",
    categoryCharter: "Charter",
  },
};

export function manualQuoteCopy(key: ManualQuoteTextKey, lang: GuestLang = "zh", params: Readonly<Record<string, string | number>> = {}): string {
  const template = MANUAL_QUOTE_TEXTS[lang][key] || ZH[key];
  return template.replace(/\{(\w+)\}/g, (whole, name: string) => (name in params ? String(params[name]) : whole));
}
