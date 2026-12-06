/**
 * 官网的三份法律文案页面（M9E-24，ADR 0107）的地址和名称。名称原来只有日文（中文页面上也写日文），英文页面写英文（M11-04，ADR 0113），
 * 文字在 `guest-ui-texts.ts`。主站页脚、预订第 4 步「核对订单」、嵌入页顶部都用这一份；法律文案的正文是运营后台填的，不在这里。
 */
import type { GuestLang } from "./guest-lang.ts";
import { type GuestUiTextKey, guestUiCopy } from "./guest-ui-texts.ts";

export const LEGAL_TOKUSHOHO_PATH = "/legal/tokushoho";
export const LEGAL_CANCELLATION_PATH = "/legal/cancellation";
export const LEGAL_PRIVACY_PATH = "/legal/privacy";

export interface LegalPageLink {
  path: string;
  /** 页面标题，也是链接文字（日文） */
  title: string;
}

const LEGAL_TITLE_KEYS: readonly { path: string; key: GuestUiTextKey }[] = [
  { path: LEGAL_TOKUSHOHO_PATH, key: "legalTokushoho" },
  { path: LEGAL_CANCELLATION_PATH, key: "legalCancellation" },
  { path: LEGAL_PRIVACY_PATH, key: "legalPrivacy" },
];

/** 三份法律文案的链接，链接文字按界面语言（不传是日文，同 M9E-24） */
export function legalPageLinks(lang: GuestLang = "zh"): LegalPageLink[] {
  return LEGAL_TITLE_KEYS.map(({ path, key }) => ({ path, title: guestUiCopy(key, lang) }));
}

/** 链接文字是哪种语言（写在列表的 `lang` 上）：英文页面是英文，其余是日文 */
export function legalLinksLang(lang: GuestLang): "ja" | "en" {
  return lang === "en" ? "en" : "ja";
}

export const LEGAL_PAGE_LINKS: readonly LegalPageLink[] = legalPageLinks();
