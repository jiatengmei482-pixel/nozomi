/**
 * 客人看到的计价说明（M11-04，ADR 0113）：含公里数那一句（`includedKmNote`）、计价方式的标注（`pricingBasisNote`）、
 * 「含区域加价」（`areaSurchargeNote`）。官网页面按界面语言取；确认邮件照旧用中文（服务端调用不传语言）。
 * 写法同 `meeting-guide-texts.ts`：中文必填，日文、英文按 key 补，取不到时退回中文；`{名字}` 是占位。
 * 金额（`300 JPY`）、公里数由调用方算好填进占位，三种语言一样。
 */
import type { GuestLang } from "./guest-ui-language.ts";

export type PriceNoteTextKey = "kmWithin" | "kmFree" | "kmOver" | "basisOutsideKm" | "basisDistanceOnly" | "areaSurcharge";

const ZH: Readonly<Record<PriceNoteTextKey, string>> = {
  kmWithin: "含 {included} 公里，本次路线约 {route} 公里，在含的公里数以内",
  kmFree: "含 {included} 公里，本次路线约 {route} 公里，超出的公里不另收",
  kmOver: "含 {included} 公里，本次路线约 {route} 公里，超出 {over} 公里 × {perKm}（已含在一口价里）",
  basisOutsideKm: "含里程费",
  basisDistanceOnly: "按里程计价",
  areaSurcharge: "含区域加价，已算在这个价格里",
};

export const PRICE_NOTE_TEXTS: {
  zh: Readonly<Record<PriceNoteTextKey, string>>;
  ja: Readonly<Partial<Record<PriceNoteTextKey, string>>>;
  en: Readonly<Partial<Record<PriceNoteTextKey, string>>>;
} = {
  zh: ZH,
  ja: {
    kmWithin: "{included} km 込み。今回のルートは約 {route} km で、含まれる距離の範囲内です",
    kmFree: "{included} km 込み。今回のルートは約 {route} km です。超過した距離の追加料金はありません",
    kmOver: "{included} km 込み。今回のルートは約 {route} km、超過 {over} km × {perKm}（定額料金に含まれています）",
    basisOutsideKm: "距離料金込み",
    basisDistanceOnly: "距離制運賃",
    areaSurcharge: "エリア加算料金込み（この料金に含まれています）",
  },
  en: {
    kmWithin: "Includes {included} km. This route is about {route} km, within the included distance",
    kmFree: "Includes {included} km. This route is about {route} km; extra distance is not charged",
    kmOver: "Includes {included} km. This route is about {route} km; {over} km over × {perKm} (already included in the fixed price)",
    basisOutsideKm: "Includes distance charge",
    basisDistanceOnly: "Distance-based fare",
    areaSurcharge: "Includes an area surcharge, already in this price",
  },
};

export function priceNoteCopy(key: PriceNoteTextKey, lang: GuestLang = "zh", params: Readonly<Record<string, string | number>> = {}): string {
  const template = PRICE_NOTE_TEXTS[lang][key] || ZH[key];
  return template.replace(/\{(\w+)\}/g, (whole, name: string) => (name in params ? String(params[name]) : whole));
}
