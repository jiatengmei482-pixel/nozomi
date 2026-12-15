/**
 * 供应商后台的界面语言（M13-01，ADR 0120）：中文、英文两种。纯函数，不碰 DOM。
 * 默认中文；供应商在顶栏选了英文就记在浏览器里（`console-lang-store.ts`），下次打开还是英文。
 * 不按浏览器语言自动切换（业主 2026-12-15 只要英文；日本供应商的浏览器多是日文，自动切到英文反而看不懂）。
 */
export const CONSOLE_LANGS = ["zh", "en"] as const;
export type ConsoleLang = (typeof CONSOLE_LANGS)[number];

/** `<html lang>` 的值 */
export const CONSOLE_HTML_LANG: Readonly<Record<ConsoleLang, string>> = { zh: "zh-Hans", en: "en" };

/** 语言切换里每种语言的名称：用它自己的文字写，看不懂当前语言的人也认得出 */
export const CONSOLE_LANG_NAMES: Readonly<Record<ConsoleLang, string>> = { zh: "中文", en: "English" };

export function isConsoleLang(value: unknown): value is ConsoleLang {
  return CONSOLE_LANGS.includes(value as ConsoleLang);
}

/** 存着的值 → 界面语言：没存、存了别的值都是中文 */
export function pickConsoleLang(stored: unknown): ConsoleLang {
  return isConsoleLang(stored) ? stored : "zh";
}

/**
 * 一处文字的中英文两种说法（M13 各页用）：中文照旧写在原处，英文紧跟在后面，选 English 时用英文。
 * 运营后台和没包 `TenantLangRoot` 的地方 lang 一律是 zh，所以共用组件加了英文也不影响运营后台。
 */
export function zhEn(lang: ConsoleLang, zh: string, en: string): string {
  return lang === "en" ? en : zh;
}

/**
 * 页面现在用的后台语言（供应商后台选 English 时 `<html lang="en">`，M13-09）：给区域、商品那些
 * 调用处很多的说明文字函数当默认值，不用每一层都把语言传下去。没有页面（node:test）时是中文。
 */
export function documentConsoleLang(): ConsoleLang {
  return typeof document !== "undefined" && document.documentElement.lang === CONSOLE_HTML_LANG.en ? "en" : "zh";
}
