/**
 * 官网顶栏右上角的语言切换（M11-04 第 7 个 PR，ADR 0113；监工 2026-12-06：右上角，写「中文 / 日本語 / English」）。
 * 按钮上写当前语言的名字，点开选三种之一。选了以后：记住选择（`useChooseGuestLang`），
 * 并把地址里的 `?lang=` 换成新语言（地址里的 lang 比记住的选择优先，不换的话切了也不生效）；路径、其余参数和 `#` 后面的订单令牌不动。
 * 语言名用各自的写法，每一项按那种语言标 `lang`，读屏按对应的语言念。
 */
import { useLocation, useNavigate } from "react-router";
import { Dropdown } from "../../components/Dropdown.tsx";
import { Icon } from "../../components/Icon.tsx";
import { GUEST_LANGS, type GuestLang, HTML_LANG, withSiteLang } from "../../lib/guest-lang.ts";
import { useChooseGuestLang, useGuestLang } from "../../lib/guest-lang-context.tsx";
import { type GuestUiTextKey, guestUiCopy } from "../../lib/guest-ui-texts.ts";

const NAME_KEYS: Readonly<Record<GuestLang, GuestUiTextKey>> = { zh: "langZh", ja: "langJa", en: "langEn" };

export function LanguageSwitcher() {
  const lang = useGuestLang();
  const choose = useChooseGuestLang();
  const navigate = useNavigate();
  const { pathname, search, hash } = useLocation();
  const name = guestUiCopy(NAME_KEYS[lang], lang);

  const pick = (next: GuestLang): void => {
    choose(next);
    navigate(withSiteLang(`${pathname}${search}${hash}`, next), { replace: true });
  };

  return (
    <Dropdown buttonClassName="site__lang-button" buttonContent={<span lang={HTML_LANG[lang]}>{name}</span>} label={guestUiCopy("langLabel", lang, { name })} align="end">
      {GUEST_LANGS.map((option) => (
        <button key={option} type="button" role="menuitemradio" aria-checked={option === lang} className="menu-item" lang={HTML_LANG[option]} onClick={() => pick(option)}>
          <span className="menu-item__text">{guestUiCopy(NAME_KEYS[option], option)}</span>
          {option === lang && <Icon name="check" className="menu-item__check" />}
        </button>
      ))}
    </Dropdown>
  );
}
