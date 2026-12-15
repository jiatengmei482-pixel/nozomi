/**
 * 供应商后台记住选的界面语言（M13-01，ADR 0120）：localStorage 里只有这一个键，值只会是 zh / en。
 * 不放令牌、不放个人信息；浏览器不让用存储（隐私模式等）时当没有，不报错（只在当页生效）。
 * 安全检查（styles.edge.test.ts）核对这里只碰这一个键。
 */
import type { ConsoleLang } from "./console-lang.ts";

export const CONSOLE_LANG_STORAGE_KEY = "nozomi.console.lang";

export function loadConsoleLang(): string | null {
  try {
    return globalThis.localStorage?.getItem(CONSOLE_LANG_STORAGE_KEY) ?? null;
  } catch {
    return null;
  }
}

export function saveConsoleLang(lang: ConsoleLang): void {
  try {
    globalThis.localStorage?.setItem(CONSOLE_LANG_STORAGE_KEY, lang);
  } catch {
    // 存不了就只在这一页生效
  }
}
