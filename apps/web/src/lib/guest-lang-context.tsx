/**
 * 客人页面的界面语言放在 React 上下文里（M11-04，ADR 0113）：文案表、日期格式、Stripe 表单都从 `useGuestLang()` 取。
 *
 * - 主站（`/book` 下）由 `SiteLangRoot` 按 `pickSiteLang` 定下语言，写到 `<html lang>`，离开主站时换回原来的值；
 *   地址带了 `?lang=` 就记下来，客人在站内点链接（地址里不再带 lang）也保持同一种语言。
 * - 没有外层提供语言的地方（后台、嵌入页里复用的四步）一律中文：嵌入页里面的三语是 M9E-18，到时由嵌入页包一层 `GuestLangProvider`。
 */
import { type ReactNode, createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { useLocation } from "react-router";
import { type GuestLang, HTML_LANG, SITE_LANG, SITE_LANG_STORAGE_KEY, isGuestLang, langFromSearch, pickSiteLang } from "./guest-lang.ts";

interface GuestLangValue {
  lang: GuestLang;
  /** 客人自己换语言（语言切换用）：记下来、立即生效 */
  choose(lang: GuestLang): void;
}

const GuestLangContext = createContext<GuestLangValue>({ lang: "zh", choose: () => undefined });

export function useGuestLang(): GuestLang {
  return useContext(GuestLangContext).lang;
}

export function useChooseGuestLang(): (lang: GuestLang) => void {
  return useContext(GuestLangContext).choose;
}

/** 固定一种语言（嵌入页、测试用）：不读地址、不存 */
export function GuestLangProvider({ lang, children }: { lang: GuestLang; children: ReactNode }) {
  const value = useMemo<GuestLangValue>(() => ({ lang, choose: () => undefined }), [lang]);
  return <GuestLangContext.Provider value={value}>{children}</GuestLangContext.Provider>;
}

/** 读写浏览器里记住的语言；浏览器不让用存储（隐私模式等）时当没有，不报错 */
export const SITE_LANG_STORAGE = {
  read(): string | null {
    try {
      return globalThis.localStorage?.getItem(SITE_LANG_STORAGE_KEY) ?? null;
    } catch {
      return null;
    }
  },
  write(lang: GuestLang): void {
    try {
      globalThis.localStorage?.setItem(SITE_LANG_STORAGE_KEY, lang);
    } catch {
      // 存不了就只在这一页生效
    }
  },
};

function browserLanguages(): readonly string[] {
  if (typeof navigator === "undefined") return [];
  return navigator.languages?.length ? navigator.languages : navigator.language ? [navigator.language] : [];
}

/** 主站路由的外层：定语言、写 `<html lang>` */
export function SiteLangRoot({ children }: { children: ReactNode }) {
  const { search } = useLocation();
  const fromUrl = langFromSearch(search);
  const [chosen, setChosen] = useState<string | null>(() => SITE_LANG_STORAGE.read());
  const lang = pickSiteLang({ url: fromUrl, stored: chosen, browser: browserLanguages(), open: SITE_LANG.open });

  useEffect(() => {
    if (isGuestLang(fromUrl) && fromUrl !== chosen) {
      SITE_LANG_STORAGE.write(fromUrl);
      setChosen(fromUrl);
    }
  }, [fromUrl, chosen]);

  useEffect(() => {
    const root = document.documentElement;
    const before = root.lang;
    root.lang = HTML_LANG[lang];
    return () => {
      root.lang = before;
    };
  }, [lang]);

  const choose = useCallback((next: GuestLang) => {
    SITE_LANG_STORAGE.write(next);
    setChosen(next);
  }, []);
  const value = useMemo<GuestLangValue>(() => ({ lang, choose }), [lang, choose]);
  return <GuestLangContext.Provider value={value}>{children}</GuestLangContext.Provider>;
}
