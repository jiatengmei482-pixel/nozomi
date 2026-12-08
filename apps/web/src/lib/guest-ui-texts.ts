/**
 * 客人在 `/book` 看到的共用小组件的固定文案（M11-04，ADR 0113）：新标签页打开的读屏说明（`NewTabLink`、`WhatsappLink`、`ExternalLink`）、
 * 全屏选择页的「取消」（`FullScreenSheet`）、顶栏的主题切换（`ThemeSwitcher`）、包车行程列表（`TripStops`）、数据来源署名（`Attribution`，机构名不翻）、五个法律页的链接名（`legal-display.ts`）。
 * 这些组件后台也用：后台没有语言上下文，`useGuestLang()` 是中文，和以前一样。
 * 写法同 `checkout-texts.ts`（类型从 `lang-text.ts` 取，不引 `guest-texts.ts`：那里登记各表，互相引用会循环）：`{ zh, ja, en }`，`{名字}` 占位，由 `guestUiCopy` 替换。中文逐字同原来写在组件里的。
 * 顶栏的语言切换（`LanguageSwitcher`，M11-04）：语言名用各自的写法（中文 / 日本語 / English），三种界面都一样。
 * 法律文案的链接名：M9E-24 起只有日文；中文页面改写中文（监工 2026-12-07），正文仍只有日文。
 */
import type { GuestLang } from "./guest-lang.ts";
import type { LangTexts } from "./lang-text.ts";

export type GuestUiTextKey =
  | "newTab"
  | "cancel"
  | "tripLabel"
  | "stay"
  | "attributionGeonames"
  | "attributionOurairports"
  | "legalTokushoho"
  | "legalCancellation"
  | "legalPrivacy"
  | "legalPersonalInfo"
  | "legalTerms"
  | "themeLabel"
  | "themeSystem"
  | "themeLight"
  | "themeDark"
  | "langLabel"
  | "langZh"
  | "langJa"
  | "langEn";

export const GUEST_UI_TEXTS: LangTexts<GuestUiTextKey> = {
  zh: {
    newTab: "（在新标签页打开）",
    cancel: "取消",
    tripLabel: "行程",
    stay: "停留 {duration}",
    attributionGeonames: "城市数据和机场的中文、日文名称来自 {geonames}（geonames.org），{license}",
    attributionOurairports: "机场数据来自 {ourairports}（ourairports.com），公有领域",
    legalTokushoho: "特定商交易法标示",
    legalCancellation: "取消政策",
    legalPrivacy: "隐私政策",
    legalPersonalInfo: "个人信息处理说明",
    legalTerms: "服务条款",
    themeLabel: "切换主题",
    themeSystem: "跟随系统",
    themeLight: "亮色",
    themeDark: "暗色",
    langLabel: "语言：{name}",
    langZh: "中文",
    langJa: "日本語",
    langEn: "English",
  },
  ja: {
    newTab: "（新しいタブで開きます）",
    cancel: "キャンセル",
    tripLabel: "行程",
    stay: "滞在 {duration}",
    attributionGeonames: "都市データと空港の中国語・日本語名称の出典：{geonames}（geonames.org）、{license}",
    attributionOurairports: "空港データの出典：{ourairports}（ourairports.com）、パブリックドメイン",
    legalTokushoho: "特定商取引法に基づく表示",
    legalCancellation: "キャンセル・返金規定",
    legalPrivacy: "プライバシーポリシー",
    legalPersonalInfo: "お客様の個人情報の取扱いについて",
    legalTerms: "サービス利用規約",
    themeLabel: "表示テーマを切り替える",
    themeSystem: "システム設定に合わせる",
    themeLight: "ライト",
    themeDark: "ダーク",
    langLabel: "言語：{name}",
    langZh: "中文",
    langJa: "日本語",
    langEn: "English",
  },
  en: {
    newTab: " (opens in a new tab)",
    cancel: "Cancel",
    tripLabel: "Itinerary",
    stay: "Stay {duration}",
    attributionGeonames: "City data and Chinese / Japanese airport names from {geonames} (geonames.org), {license}",
    attributionOurairports: "Airport data from {ourairports} (ourairports.com), public domain",
    legalTokushoho: "Legal notice (Specified Commercial Transactions Act)",
    legalCancellation: "Cancellation policy",
    legalPrivacy: "Privacy policy",
    legalPersonalInfo: "Handling of Personal Information",
    legalTerms: "Terms of Service",
    themeLabel: "Change theme",
    themeSystem: "Match system",
    themeLight: "Light",
    themeDark: "Dark",
    langLabel: "Language: {name}",
    langZh: "中文",
    langJa: "日本語",
    langEn: "English",
  },
};

export function guestUiCopy(key: GuestUiTextKey, lang: GuestLang, params: Readonly<Record<string, string | number>> = {}): string {
  const template = GUEST_UI_TEXTS[lang][key] || GUEST_UI_TEXTS.zh[key];
  return template.replace(/\{(\w+)\}/g, (whole, name: string) => (name in params ? String(params[name]) : whole));
}

/** 带链接的句子按占位切开：`{名字}` 处换成调用方给的元素，其余是文字（`Attribution` 用，句中链接的位置各语言不同） */
export function splitTemplate(template: string): ({ text: string } | { slot: string })[] {
  return template.split(/(\{\w+\})/).filter((part) => part !== "").map((part) => (/^\{\w+\}$/.test(part) ? { slot: part.slice(1, -1) } : { text: part }));
}
