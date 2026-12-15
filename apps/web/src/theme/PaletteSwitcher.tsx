/**
 * 配色切换（M12-11，ADR 0119）：后台顶栏的一个图标按钮，点开是「中性 / 暖橙」，和旁边的明暗切换同一种样子。
 * 只在后台出现；官网、司机页、嵌入页固定中性（palette.ts 的 GUEST_PATH_PREFIXES）。
 */
import { useEffect, useState } from "react";
import { useLocation } from "react-router";
import { Dropdown } from "../components/Dropdown.tsx";
import { Icon } from "../components/Icon.tsx";
import { paletteCopy } from "./palette-texts.ts";
import { useConsoleLang } from "../lib/console-lang-context.tsx";
import { PALETTE_OPTIONS, type PaletteChoice, applyPaletteChoice, readPaletteChoice, savePaletteChoice } from "./palette.ts";
import { browserThemeStorage } from "./theme.ts";

export function PaletteSwitcher() {
  const lang = useConsoleLang();
  const [choice, setChoice] = useState<PaletteChoice>(() => readPaletteChoice(browserThemeStorage()));

  const choose = (next: PaletteChoice): void => {
    setChoice(next);
    savePaletteChoice(browserThemeStorage(), next);
    applyPaletteChoice(document.documentElement, next, window.location.pathname);
  };

  return (
    <Dropdown buttonClassName="icon-button" buttonContent={<Icon name="palette" />} label={paletteCopy("label", lang)} align="end">
      {PALETTE_OPTIONS.map((option) => (
        <button key={option.value} type="button" role="menuitemradio" aria-checked={option.value === choice} className="menu-item" onClick={() => choose(option.value)}>
          <span className="menu-item__text">{paletteCopy(option.value, lang)}</span>
          {option.value === choice && <Icon name="check" className="menu-item__check" />}
        </button>
      ))}
    </Dropdown>
  );
}

/**
 * 站内换页时跟着路径重新套一次配色：从后台点到官网（同一个标签页里）要变回中性，从官网回到后台再套上。
 * 首次打开由 index.html 的内联脚本负责（不闪），这里只管之后的换页。
 */
export function PaletteSync() {
  const { pathname } = useLocation();
  useEffect(() => {
    applyPaletteChoice(document.documentElement, readPaletteChoice(browserThemeStorage()), pathname);
  }, [pathname]);
  return null;
}
