/**
 * 主站记住客人选的界面语言（M11-04，ADR 0113）：localStorage 里只有这一个键，值只会是 zh / ja / en。
 * 不放令牌、不放个人信息；浏览器不让用存储（隐私模式等）时当没有，不报错（只在当页生效）。
 * 安全检查（styles.edge.test.ts）核对这里只碰这一个键。
 */
import type { GuestLang } from "@nozomi/domain/guest-ui-language";

export const SITE_LANG_STORAGE_KEY = "nozomi.site.lang";

export function loadSiteLang(): string | null {
  try {
    return globalThis.localStorage?.getItem(SITE_LANG_STORAGE_KEY) ?? null;
  } catch {
    return null;
  }
}

export function saveSiteLang(lang: GuestLang): void {
  try {
    globalThis.localStorage?.setItem(SITE_LANG_STORAGE_KEY, lang);
  } catch {
    // 存不了就只在这一页生效
  }
}
