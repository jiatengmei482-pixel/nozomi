/**
 * 官网的五个法律页（M9E-24，ADR 0107；M11-11 加了个人信息、利用規約两页）的地址和名称。名称按页面语言写（中文页面写中文：监工 2026-12-07；日文、英文见 M11-04，ADR 0113），
 * 文字在 `guest-ui-texts.ts`。主站页脚、预订第 4 步「核对订单」、嵌入页顶部、运营后台的预览链接都用这一份；正文照搬 moveglobal.io 原站，在 pages/legal/legal-moveglobal-texts.ts。
 */
import { type GuestLang, HTML_LANG } from "./guest-lang.ts";
import { type GuestUiTextKey, guestUiCopy } from "./guest-ui-texts.ts";

export const LEGAL_TOKUSHOHO_PATH = "/legal/tokushoho";
export const LEGAL_CANCELLATION_PATH = "/legal/cancellation";
export const LEGAL_PRIVACY_PATH = "/legal/privacy";
export const LEGAL_PERSONAL_INFO_PATH = "/legal/personal-info";
export const LEGAL_TERMS_PATH = "/legal/terms";

export interface LegalPageLink {
  path: string;
  /** 页面标题，也是链接文字 */
  title: string;
}

const LEGAL_TITLE_KEYS: readonly { path: string; key: GuestUiTextKey }[] = [
  { path: LEGAL_TOKUSHOHO_PATH, key: "legalTokushoho" },
  { path: LEGAL_CANCELLATION_PATH, key: "legalCancellation" },
  { path: LEGAL_PRIVACY_PATH, key: "legalPrivacy" },
  { path: LEGAL_PERSONAL_INFO_PATH, key: "legalPersonalInfo" },
  { path: LEGAL_TERMS_PATH, key: "legalTerms" },
];

/** 五个法律页的链接，链接文字按界面语言（不传是中文：运营后台用） */
export function legalPageLinks(lang: GuestLang = "zh"): LegalPageLink[] {
  return LEGAL_TITLE_KEYS.map(({ path, key }) => ({ path, title: guestUiCopy(key, lang) }));
}

/** 链接文字是哪种语言（写在列表的 `lang` 上）：就是页面语言 */
export function legalLinksLang(lang: GuestLang): string {
  return HTML_LANG[lang];
}

export const LEGAL_PAGE_LINKS: readonly LegalPageLink[] = legalPageLinks();
