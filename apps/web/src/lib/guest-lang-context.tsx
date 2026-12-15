/**
 * 客人页面的界面语言放在 React 上下文里（M11-04，ADR 0113）：文案表、日期格式、Stripe 表单都从 `useGuestLang()` 取。
 *
 * - 主站（`/book` 下）由 `SiteLangRoot` 按 `pickSiteLang` 定下语言，写到 `<html lang>`，离开主站时换回原来的值；
 *   地址带了 `?lang=` 就记下来，客人在站内点链接（地址里不再带 lang）也保持同一种语言。
 * - 嵌入页（M9E-18）由 `EmbedFrame` 包一层 `GuestLangProvider`，语言是嵌入页的语言；没有外层提供语言的地方（后台）一律中文。
 */
import { type ReactNode, createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { useLocation } from "react-router";
import { type GuestLang, HTML_LANG, SITE_LANG, isGuestLang, langFromSearch, pickSiteLang } from "./guest-lang.ts";
import { loadSiteLang, saveSiteLang } from "./site-lang-store.ts";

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

/**
 * 固定一种语言（嵌入页、测试用）：不读地址、不存。
 * 供应商后台（M13-01）也用它把选好的语言交给共用组件（主题切换、日期格式等），`choose` 由后台自己存。
 */
export function GuestLangProvider({ lang, choose, children }: { lang: GuestLang; choose?: (lang: GuestLang) => void; children: ReactNode }) {
  const value = useMemo<GuestLangValue>(() => ({ lang, choose: choose ?? (() => undefined) }), [lang, choose]);
  return <GuestLangContext.Provider value={value}>{children}</GuestLangContext.Provider>;
}

function browserLanguages(): readonly string[] {
  if (typeof navigator === "undefined") return [];
  return navigator.languages?.length ? navigator.languages : navigator.language ? [navigator.language] : [];
}

/** 主站路由的外层：定语言、写 `<html lang>` */
export function SiteLangRoot({ children }: { children: ReactNode }) {
  const { search } = useLocation();
  const fromUrl = langFromSearch(search);
  const [chosen, setChosen] = useState<string | null>(() => loadSiteLang());
  const lang = pickSiteLang({ url: fromUrl, stored: chosen, browser: browserLanguages(), open: SITE_LANG.open });

  useEffect(() => {
    if (isGuestLang(fromUrl) && fromUrl !== chosen) {
      saveSiteLang(fromUrl);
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
    saveSiteLang(next);
    setChosen(next);
  }, []);
  const value = useMemo<GuestLangValue>(() => ({ lang, choose }), [lang, choose]);
  return <GuestLangContext.Provider value={value}>{children}</GuestLangContext.Provider>;
}
