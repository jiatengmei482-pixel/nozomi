/**
 * 三份法律文案页面（`LegalPages.tsx`）外框的固定文案，按语言分（M11-04，ADR 0113）：读取中、读失败、重新读取。
 * 法律正文是业主确认的日文稿，不翻；外框（标题、读取中、读失败）按页面语言写（中文页面写中文：监工 2026-12-07 要求链接标题按页面语言，外框跟着标题）。
 */
import type { GuestLang } from "../../lib/guest-lang.ts";
import { type LangTexts, langText } from "../../lib/lang-text.ts";

export type LegalPageTextKey = "loading" | "failedTitle" | "failedBody" | "reload";

export const LEGAL_PAGE_TEXTS: LangTexts<LegalPageTextKey> = {
  zh: {
    loading: "正在加载",
    failedTitle: "内容加载失败",
    failedBody: "请检查网络后点「重新加载」。",
    reload: "重新加载",
  },
  ja: {
    loading: "読み込み中",
    failedTitle: "内容を読み込めませんでした",
    failedBody: "通信環境をご確認のうえ、「再読み込み」を押してください。",
    reload: "再読み込み",
  },
  en: {
    loading: "Loading",
    failedTitle: "Couldn't load this page",
    failedBody: "Check your connection, then tap “Reload”.",
    reload: "Reload",
  },
};

export function legalPageCopy(key: LegalPageTextKey, lang: GuestLang, params: Readonly<Record<string, string | number>> = {}): string {
  return langText(LEGAL_PAGE_TEXTS, key, lang, params);
}
