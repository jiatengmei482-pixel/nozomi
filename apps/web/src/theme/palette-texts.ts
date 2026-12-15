/**
 * 配色切换（M12-11，ADR 0119）新增的固定文案，按键取。只在后台出现。
 * 写法同 `checkout-texts.ts`：中文必填；日文、英文暂时留空，取不到时退回中文。
 */
export type PaletteLang = "zh" | "ja" | "en";

const ZH = {
  label: "配色",
  neutral: "中性",
  warm: "暖橙",
} as const;

export type PaletteTextKey = keyof typeof ZH;

/** 英文：供应商后台选 English 时（M13-02） */
const EN: Partial<Record<PaletteTextKey, string>> = { label: "Color palette", neutral: "Neutral", warm: "Warm orange" };

export const PALETTE_TEXTS: Readonly<Record<PaletteLang, Partial<Record<PaletteTextKey, string>>>> = { zh: ZH, ja: {}, en: EN };

export function paletteCopy(key: PaletteTextKey, lang: PaletteLang = "zh"): string {
  return PALETTE_TEXTS[lang][key] ?? ZH[key];
}
