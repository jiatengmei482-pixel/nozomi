/**
 * 主题切换：一个图标按钮，点开是「跟随系统 / 亮色 / 暗色」。登录页右上角和后台顶栏用的是同一个组件。
 * 官网顶栏（`/book`）按界面语言写（M11-04，说法在 `guest-ui-texts.ts`）；后台没有语言上下文，是中文。
 */
import { useState } from "react";
import { Dropdown } from "../components/Dropdown.tsx";
import { Icon, type IconName } from "../components/Icon.tsx";
import { useGuestLang } from "../lib/guest-lang-context.tsx";
import { type GuestUiTextKey, guestUiCopy } from "../lib/guest-ui-texts.ts";
import { THEME_OPTIONS, type ThemeChoice, applyThemeChoice, browserThemeStorage, readThemeChoice, saveThemeChoice } from "./theme.ts";

const ICONS: Readonly<Record<ThemeChoice, IconName>> = { system: "monitor", light: "sun", dark: "moon" };
const LABEL_KEYS: Readonly<Record<ThemeChoice, GuestUiTextKey>> = { system: "themeSystem", light: "themeLight", dark: "themeDark" };

export function ThemeSwitcher() {
  const lang = useGuestLang();
  const [choice, setChoice] = useState<ThemeChoice>(() => readThemeChoice(browserThemeStorage()));

  const choose = (next: ThemeChoice): void => {
    setChoice(next);
    saveThemeChoice(browserThemeStorage(), next);
    applyThemeChoice(document.documentElement, next);
  };

  return (
    <Dropdown buttonClassName="icon-button" buttonContent={<Icon name={ICONS[choice]} />} label={guestUiCopy("themeLabel", lang)} align="end">
      {THEME_OPTIONS.map((option) => (
        <button
          key={option.value}
          type="button"
          role="menuitemradio"
          aria-checked={option.value === choice}
          className="menu-item"
          onClick={() => choose(option.value)}
        >
          <Icon name={ICONS[option.value]} />
          <span className="menu-item__text">{guestUiCopy(LABEL_KEYS[option.value], lang)}</span>
          {option.value === choice && <Icon name="check" className="menu-item__check" />}
        </button>
      ))}
    </Dropdown>
  );
}
