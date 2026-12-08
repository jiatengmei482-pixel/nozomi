/**
 * 配色（M12-11，ADR 0119）：中性（默认，黑白灰 + 品牌蓝）/ 暖橙。和明暗主题（theme.ts）互不影响。
 * 机制见 docs/design/tokens.css：<html> 不带 data-palette = 中性；data-palette="warm" = 暖橙。
 * 只在后台用：官网、法律页、司机页、嵌入页固定中性（方案第 6 节），这些路径上一律不设 data-palette。
 * 选择存在 localStorage；index.html 里的内联脚本在首次绘制前用同一个键、同一组路径读取它，避免闪一下。
 */
import { paletteCopy } from "./palette-texts.ts";

export type PaletteChoice = "neutral" | "warm";

export const PALETTE_STORAGE_KEY = "nozomi.palette";

export const PALETTE_OPTIONS: readonly { value: PaletteChoice; label: string }[] = [
  { value: "neutral", label: paletteCopy("neutral") },
  { value: "warm", label: paletteCopy("warm") },
];

/** 客人、司机看的页面：固定中性。index.html 的内联脚本里有同样一组（palette.test.ts 核对两边一致）。 */
export const GUEST_PATH_PREFIXES = ["/book", "/legal", "/driver", "/embed"] as const;

export function isGuestPath(pathname: string): boolean {
  return GUEST_PATH_PREFIXES.some((prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`));
}

type PaletteStorage = Pick<Storage, "getItem" | "setItem" | "removeItem">;

export function readPaletteChoice(storage: PaletteStorage | null): PaletteChoice {
  try {
    return storage?.getItem(PALETTE_STORAGE_KEY) === "warm" ? "warm" : "neutral";
  } catch {
    return "neutral";
  }
}

export function savePaletteChoice(storage: PaletteStorage | null, choice: PaletteChoice): void {
  try {
    if (choice === "neutral") storage?.removeItem(PALETTE_STORAGE_KEY);
    else storage?.setItem(PALETTE_STORAGE_KEY, choice);
  } catch {
    // 存储不可用时选择只在本次打开期间有效
  }
}

export function applyPaletteChoice(root: { dataset: DOMStringMap }, choice: PaletteChoice, pathname: string): void {
  if (choice === "neutral" || isGuestPath(pathname)) delete root.dataset["palette"];
  else root.dataset["palette"] = choice;
}
