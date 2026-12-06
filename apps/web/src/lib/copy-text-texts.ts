/**
 * 「复制」没复制成功时的提示（`use-copy-text.tsx`）的固定文案，按语言分（M11-04，ADR 0113）。
 * 客人订单页用的是页面语言；后台没有语言上下文，取到的是中文。`{名字}` 是占位。
 */
import type { GuestLang } from "./guest-lang.ts";
import { type LangTexts, langText } from "./lang-text.ts";

export type CopyTextTextKey = "copied" | "failedTitle" | "done" | "failedBody" | "boxLabel";

export const COPY_TEXT_TEXTS: LangTexts<CopyTextTextKey> = {
  zh: {
    copied: "已复制",
    failedTitle: "没有复制成功",
    done: "我已经复制好了",
    failedBody: "浏览器没有允许自动复制。内容在下面，已经全选好了，请按 Ctrl + C（Mac 上是 ⌘ + C）复制，再粘贴到别处存好。",
    boxLabel: "要复制的内容",
  },
  ja: {
    copied: "コピーしました",
    failedTitle: "コピーできませんでした",
    done: "コピーしました",
    failedBody: "ブラウザが自動コピーを許可していません。下の内容はすべて選択済みです。Ctrl + C（Mac は ⌘ + C）でコピーし、別の場所に貼り付けて保存してください。",
    boxLabel: "コピーする内容",
  },
  en: {
    copied: "Copied",
    failedTitle: "Couldn't copy",
    done: "I've copied it",
    failedBody: "Your browser didn't allow automatic copying. The text below is already selected: press Ctrl + C (⌘ + C on a Mac) to copy it, then paste it somewhere safe.",
    boxLabel: "Text to copy",
  },
};

export function copyTextCopy(key: CopyTextTextKey, lang: GuestLang, params: Readonly<Record<string, string | number>> = {}): string {
  return langText(COPY_TEXT_TEXTS, key, lang, params);
}
