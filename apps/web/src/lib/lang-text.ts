/**
 * 按语言分的文案表的类型和取值（M11-04，ADR 0113）。不 import 任何东西：各文案表在运行时只引这里，
 * 不引 `guest-texts.ts`（那里要反过来 import 各表来登记，互相引用会在加载顺序不巧时读到还没初始化的表）。
 */
export type TextLang = "zh" | "ja" | "en";

/** 一张按语言分的文案表：中文全有，日文、英文可以先缺 */
export interface LangTexts<K extends string> {
  zh: Readonly<Record<K, string>>;
  ja: Readonly<Partial<Record<K, string>>>;
  en: Readonly<Partial<Record<K, string>>>;
}

/** 按语言取一条文案，替换 `{名字}` 占位；这种语言没有这一条时用中文 */
export function langText<K extends string>(texts: LangTexts<K>, key: K, lang: TextLang, params: Readonly<Record<string, string | number>> = {}): string {
  const template = texts[lang][key] || texts.zh[key];
  return template.replace(/\{(\w+)\}/g, (whole, name: string) => (name in params ? String(params[name]) : whole));
}
