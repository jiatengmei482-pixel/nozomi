/**
 * 客人看到的文案表的总登记（M11-04，ADR 0113）：每张表中文必填，日文、英文按 key 补；取不到时退回中文。
 *
 * - 新写的客人文案表照 `checkout-texts.ts` 的写法（`{ zh, ja, en }`，`{名字}` 占位），并登记到 `GUEST_TEXT_TABLES`；
 * - `guest-texts.test.ts` 检查每张表：日文、英文没有中文表里没有的 key，占位和中文一致，不是空字符串；
 *   标了 `complete` 的表（译文已补完）日文、英文一个 key 都不能少；
 * - `pnpm copy:translations` 按这里导出三语对照（`docs/copy/translations.csv`，`apps/web/build/copy-translations.ts`），给业主、监工过目译文。
 *
 * 加一种语言：`GuestLang` 加一项、各表加一列，页面代码不改。
 */
import { GUEST_MAIL_NOTE_TEXTS, GUEST_MAIL_TEXTS, MANUAL_QUOTE_TEXTS, MEETING_GUIDE_TEXTS, PRICE_NOTE_TEXTS } from "@nozomi/domain";
import { BOOK_FORM_TEXTS } from "../pages/book/book-form-texts.ts";
import { FEEDBACK_TEXTS } from "../pages/book/feedback-texts.ts";
import { ROUTE_TEMPLATE_BOOK_TEXTS } from "./route-template-book-texts.ts";
import { ORDER_PAGE_TEXTS } from "../pages/book/order-page-texts.ts";
import { ORDER_SECTIONS_TEXTS } from "../pages/book/order-sections-texts.ts";
import { LEGAL_PAGE_TEXTS } from "../pages/legal/legal-page-texts.ts";
import { BOOK_PAGE_TEXTS } from "../pages/book/new/book-page-texts.ts";
import { BOOK_PARTS_TEXTS } from "../pages/book/new/book-parts-texts.ts";
import { PLACE_FIELD_TEXTS } from "../pages/book/new/place-field-texts.ts";
import { EMBED_TEXTS } from "../pages/embed/embed-texts.ts";
import { BOOK_DISPLAY_TEXTS } from "./book-display-texts.ts";
import { CHARTER_AIRPORT_TEXTS } from "./charter-airport-copy.ts";
import { CHECKOUT_TEXTS } from "./checkout-texts.ts";
import { COPY_TEXT_TEXTS } from "./copy-text-texts.ts";
import { GUEST_UI_TEXTS } from "./guest-ui-texts.ts";
import { ITINERARY_DISPLAY_TEXTS } from "./itinerary-display-texts.ts";
import { ITINERARY_TEXTS } from "./itinerary-texts.ts";
import type { LangTexts } from "./lang-text.ts";
import { ORDER_DISPLAY_TEXTS } from "./order-display-texts.ts";
import { ORDER_FORM_TEXTS } from "./order-form-texts.ts";
import { PAYMENT_ERROR_TEXTS } from "./payment-error-texts.ts";
import { SITE_LAYOUT_TEXTS } from "./site-layout-texts.ts";
import { STEP_BAR_TEXTS } from "./step-bar-texts.ts";
import { TRIP_TEXTS } from "./trip-texts.ts";

export { type LangTexts, langText } from "./lang-text.ts";

export interface GuestTextTable {
  /** 导出、报错时用的名字（一般是 key 的前缀） */
  name: string;
  /** 表在仓库里的位置 */
  file: string;
  texts: LangTexts<string>;
  /** 日文、英文已经补完：少一条就报错 */
  complete: boolean;
}

/** `{名字}` 占位，排好序，用来比较译文和中文的占位是不是一致 */
export function placeholdersOf(text: string): string[] {
  return [...text.matchAll(/\{(\w+)\}/g)].map((match) => match[1] as string).sort();
}

/** 一张表的问题（空数组表示没问题）；只给开发看（测试报错），用英文写，不算客人文案 */
export function tableIssues(table: GuestTextTable): string[] {
  const issues: string[] = [];
  const zhKeys = Object.keys(table.texts.zh);
  for (const lang of ["ja", "en"] as const) {
    const translated = table.texts[lang] as Readonly<Record<string, string | undefined>>;
    for (const [key, text] of Object.entries(translated)) {
      const zh = (table.texts.zh as Readonly<Record<string, string>>)[key];
      if (zh === undefined) {
        issues.push(`${table.name}.${key}: ${lang} has a key that zh does not`);
        continue;
      }
      if (text === undefined || text.trim() === "") {
        issues.push(`${table.name}.${key}: ${lang} is blank`);
        continue;
      }
      if (placeholdersOf(text).join(",") !== placeholdersOf(zh).join(",")) issues.push(`${table.name}.${key}: ${lang} placeholders differ from zh`);
    }
    if (table.complete) {
      for (const key of zhKeys) if (!translated[key]) issues.push(`${table.name}.${key}: missing ${lang}`);
    }
  }
  return issues;
}

/**
 * 客人文案表：嵌入页外层（M9E-16）、主站预订四步（M11-04 第 3 个 PR）、订单页 / 付款 / 法律页外框 / 行程报价页（第 4 个 PR）、集合指引、客人邮件（第 6 个 PR）。
 * `charterAirport` 只有客人看到的 `charter.*`、`book.*` 补了日英，后台用的 key 照旧只有中文，所以不算补完。
 */
export const GUEST_TEXT_TABLES: readonly GuestTextTable[] = [
  { name: "embed", file: "apps/web/src/pages/embed/embed-texts.ts", texts: EMBED_TEXTS, complete: true },
  { name: "siteLayout", file: "apps/web/src/lib/site-layout-texts.ts", texts: SITE_LAYOUT_TEXTS, complete: true },
  { name: "guestUi", file: "apps/web/src/lib/guest-ui-texts.ts", texts: GUEST_UI_TEXTS, complete: true },
  { name: "bookPage", file: "apps/web/src/pages/book/new/book-page-texts.ts", texts: BOOK_PAGE_TEXTS, complete: true },
  { name: "bookParts", file: "apps/web/src/pages/book/new/book-parts-texts.ts", texts: BOOK_PARTS_TEXTS, complete: true },
  { name: "placeField", file: "apps/web/src/pages/book/new/place-field-texts.ts", texts: PLACE_FIELD_TEXTS, complete: true },
  { name: "bookForm", file: "apps/web/src/pages/book/book-form-texts.ts", texts: BOOK_FORM_TEXTS, complete: true },
  { name: "bookDisplay", file: "apps/web/src/lib/book-display-texts.ts", texts: BOOK_DISPLAY_TEXTS, complete: true },
  { name: "orderForm", file: "apps/web/src/lib/order-form-texts.ts", texts: ORDER_FORM_TEXTS, complete: true },
  { name: "checkout", file: "apps/web/src/lib/checkout-texts.ts", texts: CHECKOUT_TEXTS, complete: true },
  { name: "stepBar", file: "apps/web/src/lib/step-bar-texts.ts", texts: STEP_BAR_TEXTS, complete: true },
  { name: "itinerary", file: "apps/web/src/lib/itinerary-texts.ts", texts: ITINERARY_TEXTS, complete: true },
  { name: "itineraryDisplay", file: "apps/web/src/lib/itinerary-display-texts.ts", texts: ITINERARY_DISPLAY_TEXTS, complete: true },
  { name: "routeTemplateBook", file: "apps/web/src/lib/route-template-book-texts.ts", texts: ROUTE_TEMPLATE_BOOK_TEXTS, complete: true },
  { name: "charterAirport", file: "apps/web/src/lib/charter-airport-copy.ts", texts: CHARTER_AIRPORT_TEXTS, complete: false },
  { name: "priceNote", file: "packages/domain/src/price-note-texts.ts", texts: PRICE_NOTE_TEXTS as LangTexts<string>, complete: true },
  { name: "manualQuote", file: "packages/domain/src/manual-quote-texts.ts", texts: MANUAL_QUOTE_TEXTS as LangTexts<string>, complete: true },
  { name: "orderPage", file: "apps/web/src/pages/book/order-page-texts.ts", texts: ORDER_PAGE_TEXTS, complete: true },
  { name: "orderSections", file: "apps/web/src/pages/book/order-sections-texts.ts", texts: ORDER_SECTIONS_TEXTS, complete: true },
  { name: "orderDisplay", file: "apps/web/src/lib/order-display-texts.ts", texts: ORDER_DISPLAY_TEXTS, complete: true },
  { name: "paymentError", file: "apps/web/src/lib/payment-error-texts.ts", texts: PAYMENT_ERROR_TEXTS, complete: true },
  { name: "feedback", file: "apps/web/src/pages/book/feedback-texts.ts", texts: FEEDBACK_TEXTS, complete: true },
  { name: "legalPage", file: "apps/web/src/pages/legal/legal-page-texts.ts", texts: LEGAL_PAGE_TEXTS, complete: true },
  { name: "copyText", file: "apps/web/src/lib/copy-text-texts.ts", texts: COPY_TEXT_TEXTS, complete: true },
  { name: "trip", file: "apps/web/src/lib/trip-texts.ts", texts: TRIP_TEXTS, complete: true },
  { name: "meetingGuide", file: "packages/domain/src/meeting-guide-texts.ts", texts: MEETING_GUIDE_TEXTS as LangTexts<string>, complete: true },
  // 客人邮件（M11-04 第 6 个 PR）：10 个模板的主题、正文（`{{变量}}` 是模板变量）和按语言写的变量值
  { name: "guestMail", file: "packages/domain/src/guest-mail-texts.ts", texts: GUEST_MAIL_TEXTS as LangTexts<string>, complete: true },
  { name: "guestMailNote", file: "packages/domain/src/guest-mail-texts.ts", texts: GUEST_MAIL_NOTE_TEXTS as LangTexts<string>, complete: true },
];
