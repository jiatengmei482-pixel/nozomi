/**
 * 主站（`/book` 下的客人页面）的界面语言（M11-04，ADR 0113）。纯函数，不碰 DOM：读地址、存储、浏览器语言由 `guest-lang-context.tsx` 做。
 *
 * 语言依次看（业主 2026-12-06，#288）：
 * ① 地址里的 `?lang=`（只认 zh / ja / en，写错的忽略）；② 客人上次选的（存在浏览器里）；
 * ③ 浏览器语言（`zh-TW`、`zh-HK` 也归中文，同 ADR 0109 的 `primaryLang`）；④ 都没有或都是别的语言（韩文、泰文……）→ 英文。
 *
 * 语言切换露出之前（`SITE_LANG.open` 为 false，M11-04（五）即 7 个 PR 的最后一个打开）：只认 ①②，其余一律中文——译文还没补完，
 * 不能让日文、英文浏览器的客人自动看到半中半外的页面；测试站可以用 `?lang=ja` 预览。
 */
import { GUEST_LANGS, type GuestLang, guestUiLanguage, primaryLang } from "@nozomi/domain/guest-ui-language";

export { GUEST_LANGS, type GuestLang };

/** 地址参数名：`/book?lang=ja`、邮件里的订单链接也用它 */
export const SITE_LANG_PARAM = "lang";

/** 浏览器里记住客人选的语言（localStorage 的键） */
export const SITE_LANG_STORAGE_KEY = "nozomi.site.lang";

/** 语言切换和浏览器语言识别的开关：业务代码只读；M11-04（五）打开，测试里可以临时换 */
export const SITE_LANG: { open: boolean } = { open: false };

/** 都判断不出时的语言（语言切换打开后）：中 / 日 / 英以外的客人读英文比读中文容易（业主 2026-12-06） */
export const SITE_FALLBACK_LANG: GuestLang = "en";

export function isGuestLang(value: unknown): value is GuestLang {
  return GUEST_LANGS.includes(value as GuestLang);
}

/** 主站的界面语言，规则见文件头；结果再过一遍客人界面语言的总开关（`guestUiLanguage`） */
export function pickSiteLang(input: { url: unknown; stored: unknown; browser: readonly unknown[]; open: boolean }): GuestLang {
  if (isGuestLang(input.url)) return guestUiLanguage(input.url);
  if (isGuestLang(input.stored)) return guestUiLanguage(input.stored);
  if (!input.open) return "zh";
  for (const tag of input.browser) {
    const found = primaryLang(tag);
    if (found !== null) return guestUiLanguage(found);
  }
  return guestUiLanguage(SITE_FALLBACK_LANG);
}

/** 地址查询串里的 `lang`（没有为 null；写错的原样返回，由 pickSiteLang 忽略） */
export function langFromSearch(search: string): string | null {
  return new URLSearchParams(search).get(SITE_LANG_PARAM);
}

/** 写在 `<html lang>` 上的值：中文沿用 index.html 原来的 `zh-Hans` */
export const HTML_LANG: Readonly<Record<GuestLang, string>> = { zh: "zh-Hans", ja: "ja", en: "en" };

/** Stripe 付款表单的 locale（Stripe 认 `zh`、`ja`、`en`） */
export const STRIPE_LOCALE_OF: Readonly<Record<GuestLang, string>> = { zh: "zh", ja: "ja", en: "en" };

/** 给站内地址带上语言：`/book/order#t` + ja → `/book/order?lang=ja#t`；已有的 lang 换掉，其余参数和 # 后面不动 */
export function withSiteLang(href: string, lang: GuestLang): string {
  const hashAt = href.indexOf("#");
  const beforeHash = hashAt === -1 ? href : href.slice(0, hashAt);
  const hash = hashAt === -1 ? "" : href.slice(hashAt);
  const queryAt = beforeHash.indexOf("?");
  const path = queryAt === -1 ? beforeHash : beforeHash.slice(0, queryAt);
  const params = new URLSearchParams(queryAt === -1 ? "" : beforeHash.slice(queryAt + 1));
  params.set(SITE_LANG_PARAM, lang);
  return `${path}?${params.toString()}${hash}`;
}
