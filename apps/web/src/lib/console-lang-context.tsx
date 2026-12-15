/**
 * 供应商后台的界面语言放在 React 上下文里（M13-01，ADR 0120）。
 *
 * - `TenantLangRoot` 包住供应商后台的全部路由（登录、设密码、后台各页），读存着的语言、写 `<html lang>`，离开时换回原来的值。
 * - 语言通过客人页面那套上下文（`GuestLangProvider`）交下去：主题切换、日期格式这些共用组件已经按它出文字，不用再改。
 * - 运营后台不包它，一律中文。
 */
import { type ReactNode, useCallback, useEffect, useState } from "react";
import { Dropdown } from "../components/Dropdown.tsx";
import { Icon } from "../components/Icon.tsx";
import { CONSOLE_HTML_LANG, CONSOLE_LANGS, CONSOLE_LANG_NAMES, type ConsoleLang, isConsoleLang, pickConsoleLang, zhEn } from "./console-lang.ts";
import { loadConsoleLang, saveConsoleLang } from "./console-lang-store.ts";
import { GuestLangProvider, useChooseGuestLang, useGuestLang } from "./guest-lang-context.tsx";
import { tenantConsoleCopy } from "./tenant-console-texts.ts";

export function TenantLangRoot({ children }: { children: ReactNode }) {
  // `<html lang>` 在渲染前就换好：区域、商品那些说明文字函数按它取语言（documentConsoleLang），
  // 放到 effect 里换的话，切换语言后的第一次渲染还是旧语言（M13-12）。
  const [original] = useState(() => document.documentElement.lang);
  const [lang, setLang] = useState<ConsoleLang>(() => {
    const picked = pickConsoleLang(loadConsoleLang());
    document.documentElement.lang = CONSOLE_HTML_LANG[picked];
    return picked;
  });

  useEffect(() => {
    document.documentElement.lang = CONSOLE_HTML_LANG[lang];
  }, [lang]);

  useEffect(() => {
    const root = document.documentElement;
    return () => {
      root.lang = original;
    };
  }, [original]);

  const choose = useCallback((next: string) => {
    if (!isConsoleLang(next)) return;
    saveConsoleLang(next);
    document.documentElement.lang = CONSOLE_HTML_LANG[next];
    setLang(next);
  }, []);

  return (
    <GuestLangProvider lang={lang} choose={choose}>
      {children}
    </GuestLangProvider>
  );
}

/** 供应商后台当前的界面语言；运营后台、没有包 `TenantLangRoot` 的地方是中文 */
export function useConsoleLang(): ConsoleLang {
  return useGuestLang() === "en" ? "en" : "zh";
}

/** 顶栏、登录页右上角的语言切换：一个图标按钮，点开是「中文 / English」 */
export function ConsoleLangSwitcher() {
  const lang = useConsoleLang();
  const choose = useChooseGuestLang();
  return (
    <Dropdown buttonClassName="icon-button" buttonContent={<Icon name="globe" />} label={tenantConsoleCopy("langLabel", lang)} align="end">
      {CONSOLE_LANGS.map((option) => (
        <button
          key={option}
          type="button"
          role="menuitemradio"
          aria-checked={option === lang}
          lang={CONSOLE_HTML_LANG[option]}
          className="menu-item"
          onClick={() => choose(option)}
        >
          <span className="menu-item__text">{CONSOLE_LANG_NAMES[option]}</span>
          {option === lang && <Icon name="check" className="menu-item__check" />}
        </button>
      ))}
    </Dropdown>
  );
}

/** 组件里取「中文、英文二选一」的函数：`const t = useZhEn(); t("登录", "Sign in")` */
export function useZhEn(): (zh: string, en: string) => string {
  const lang = useConsoleLang();
  return useCallback((zh: string, en: string) => zhEn(lang, zh, en), [lang]);
}
