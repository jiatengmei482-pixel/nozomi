/**
 * 客人看到的文案表的总登记（M11-04，ADR 0113）：每张表中文必填，日文、英文按 key 补；取不到时退回中文。
 *
 * - 新写的客人文案表照 `checkout-texts.ts` 的写法（`{ zh, ja, en }`，`{名字}` 占位），并登记到 `GUEST_TEXT_TABLES`；
 * - `guest-texts.test.ts` 检查每张表：日文、英文没有中文表里没有的 key，占位和中文一致，不是空字符串；
 *   标了 `complete` 的表（译文已补完）日文、英文一个 key 都不能少；
 * - `pnpm copy:translations` 按这里导出三语对照（`docs/copy/translations.csv`，`apps/web/build/copy-translations.ts`），给业主、监工过目译文。
 *
 * 加一种语言：`GuestLang` 加一项、各表加一列，页面代码不改。
 */
import { MEETING_GUIDE_TEXTS } from "@nozomi/domain";
import { EMBED_TEXTS } from "../pages/embed/embed-texts.ts";
import { CHARTER_AIRPORT_COPY } from "./charter-airport-copy.ts";
import { CHECKOUT_TEXTS } from "./checkout-texts.ts";
import type { GuestLang } from "./guest-lang.ts";
import { ITINERARY_TEXTS } from "./itinerary-texts.ts";
import { STEP_BAR_TEXTS } from "./step-bar-texts.ts";
import { TRIP_TEXTS } from "./trip-texts.ts";

/** 一张按语言分的文案表：中文全有，日文、英文可以先缺 */
export interface LangTexts<K extends string> {
  zh: Readonly<Record<K, string>>;
  ja: Readonly<Partial<Record<K, string>>>;
  en: Readonly<Partial<Record<K, string>>>;
}

/** 按语言取一条文案，替换 `{名字}` 占位；这种语言没有这一条时用中文 */
export function langText<K extends string>(texts: LangTexts<K>, key: K, lang: GuestLang, params: Readonly<Record<string, string | number>> = {}): string {
  const template = texts[lang][key] || texts.zh[key];
  return template.replace(/\{(\w+)\}/g, (whole, name: string) => (name in params ? String(params[name]) : whole));
}

export interface GuestTextTable {
  /** 导出、报错时用的名字（一般是 key 的前缀） */
  name: string;
  /** 表在仓库里的位置 */
  file: string;
  texts: LangTexts<string>;
  /** 日文、英文已经补完：少一条就报错 */
  complete: boolean;
}

/** `{名字}` 占位，排好序，用来比较译文和中文的占位是不是一致 */
export function placeholdersOf(text: string): string[] {
  return [...text.matchAll(/\{(\w+)\}/g)].map((match) => match[1] as string).sort();
}

/** 一张表的问题（空数组表示没问题）；只给开发看（测试报错），用英文写，不算客人文案 */
export function tableIssues(table: GuestTextTable): string[] {
  const issues: string[] = [];
  const zhKeys = Object.keys(table.texts.zh);
  for (const lang of ["ja", "en"] as const) {
    const translated = table.texts[lang] as Readonly<Record<string, string | undefined>>;
    for (const [key, text] of Object.entries(translated)) {
      const zh = (table.texts.zh as Readonly<Record<string, string>>)[key];
      if (zh === undefined) {
        issues.push(`${table.name}.${key}: ${lang} has a key that zh does not`);
        continue;
      }
      if (text === undefined || text.trim() === "") {
        issues.push(`${table.name}.${key}: ${lang} is blank`);
        continue;
      }
      if (placeholdersOf(text).join(",") !== placeholdersOf(zh).join(",")) issues.push(`${table.name}.${key}: ${lang} placeholders differ from zh`);
    }
    if (table.complete) {
      for (const key of zhKeys) if (!translated[key]) issues.push(`${table.name}.${key}: missing ${lang}`);
    }
  }
  return issues;
}

/** 包车机场套餐的表还是只有中文的平铺写法（M9P-22），先按「日文、英文都没有」登记，补译时改成按语言分 */
const CHARTER_AIRPORT_TEXTS: LangTexts<string> = { zh: CHARTER_AIRPORT_COPY, ja: {}, en: {} };

export const GUEST_TEXT_TABLES: readonly GuestTextTable[] = [
  { name: "embed", file: "apps/web/src/pages/embed/embed-texts.ts", texts: EMBED_TEXTS, complete: true },
  { name: "checkout", file: "apps/web/src/lib/checkout-texts.ts", texts: CHECKOUT_TEXTS as LangTexts<string>, complete: false },
  { name: "stepBar", file: "apps/web/src/lib/step-bar-texts.ts", texts: STEP_BAR_TEXTS as LangTexts<string>, complete: false },
  { name: "itinerary", file: "apps/web/src/lib/itinerary-texts.ts", texts: ITINERARY_TEXTS as LangTexts<string>, complete: false },
  { name: "charterAirport", file: "apps/web/src/lib/charter-airport-copy.ts", texts: CHARTER_AIRPORT_TEXTS, complete: false },
  { name: "trip", file: "apps/web/src/lib/trip-texts.ts", texts: TRIP_TEXTS as LangTexts<string>, complete: false },
  { name: "meetingGuide", file: "packages/domain/src/meeting-guide-texts.ts", texts: MEETING_GUIDE_TEXTS as LangTexts<string>, complete: false },
];
