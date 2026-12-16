/**
 * 商品在界面上怎么写：显示名、状态徽标、币种、金额的输入和显示、「人数 / 行李数」、上架检查每条原因的定稿文字。
 * 规则本身（校验、缺项、上架检查）全在 @nozomi/domain，这里只管文字。
 */
import { type ConsoleLang, documentConsoleLang } from "./console-lang.ts";
import { GROUPING_PROBLEM, otherCurrencyProblem, tidyAmountText } from "./amount-input.ts";
import { CURRENCIES, type CurrencyCode, type LocalizedText, MASTER_DATA_LANGUAGES, PRODUCT_CATEGORY_NAMES, PRODUCT_LIMITS, PRODUCT_STATUS_NAMES, PUBLISH_CHECK_NAMES, type ProductStatus, type PublishCheckKey, type ServiceCategory, formatMajor, isCurrencyCode, scaledInteger } from "@nozomi/domain";
import type { PublishCheckIssue, PublishCheckItemBody, PublishCheckResult } from "../api/products.ts";
import type { BadgeSpec } from "../components/StatusBadge.tsx";
import { overlapAreaText } from "./area-overview.ts";
import { type DisplayText, displayName } from "./master-display.ts";
import type { ProductStepSlug } from "./product-paths.ts";

export const PRODUCT_STATUS_BADGES: Readonly<Record<ProductStatus, BadgeSpec>> = {
  draft: { tone: "neutral", label: PRODUCT_STATUS_NAMES.draft },
  published: { tone: "success", label: PRODUCT_STATUS_NAMES.published },
  unpublished: { tone: "neutral", label: PRODUCT_STATUS_NAMES.unpublished },
  // 只有测试环境的 QA 测试供应商会有（M8-26，ADR 0078）
  qa_listed: { tone: "info", label: PRODUCT_STATUS_NAMES.qa_listed },
};

const PRODUCT_STATUS_EN: Readonly<Record<ProductStatus, string>> = { draft: "Draft", published: "Listed", unpublished: "Unlisted", qa_listed: "QA listed" };

/** 商品状态（供应商后台选 English 时英文，M13-09）。 */
export function productStatusBadge(status: ProductStatus, lang: ConsoleLang = documentConsoleLang()): BadgeSpec {
  return lang === "en" ? { tone: PRODUCT_STATUS_BADGES[status].tone, label: PRODUCT_STATUS_EN[status] } : PRODUCT_STATUS_BADGES[status];
}

/** 商品的显示名：详情里的标题；还没填时是「未命名的{品类}商品」。 */
export function productName(product: { title: LocalizedText; category: ServiceCategory }): DisplayText & { unnamed: boolean } {
  const shown = displayName(product.title);
  if (Object.values(product.title).some((value) => (value ?? "").trim() !== "")) return { ...shown, unnamed: false };
  if (documentConsoleLang() === "en") return { text: `Untitled ${PRODUCT_CATEGORY_NAMES_EN[product.category].toLowerCase()} product`, lang: "en", unnamed: true };
  return { text: `未命名的${PRODUCT_CATEGORY_NAMES[product.category]}商品`, lang: "zh-Hans", unnamed: true };
}

/** 品类、币种、语言的英文叫法（供应商后台选 English 时，M13-10）。 */
export const PRODUCT_CATEGORY_NAMES_EN: Readonly<Record<ServiceCategory, string>> = { airport_transfer: "Airport transfer", point_to_point: "Point to point", charter: "Charter" };
export function categoryName(category: ServiceCategory, lang: ConsoleLang = documentConsoleLang()): string {
  return (lang === "en" ? PRODUCT_CATEGORY_NAMES_EN : PRODUCT_CATEGORY_NAMES)[category];
}
const CURRENCY_NAMES_EN: Readonly<Record<string, string>> = { JPY: "Japanese yen", KRW: "Korean won", CNY: "Chinese yuan", USD: "US dollar", HKD: "Hong Kong dollar", TWD: "New Taiwan dollar", THB: "Thai baht", SGD: "Singapore dollar" };
export function currencyOptions(lang: ConsoleLang = documentConsoleLang()): { value: string; label: string }[] {
  return Object.keys(CURRENCIES).map((code) => ({ value: code, label: `${code} ${(lang === "en" ? CURRENCY_NAMES_EN : CURRENCY_NAMES)[code] ?? ""}`.trim() }));
}
const LANGUAGE_NAMES_EN: Readonly<Record<(typeof MASTER_DATA_LANGUAGES)[number], string>> = { zh: "Chinese", ja: "Japanese", en: "English", ko: "Korean" };
export function languageName(language: (typeof MASTER_DATA_LANGUAGES)[number], lang: ConsoleLang = documentConsoleLang()): string {
  return (lang === "en" ? LANGUAGE_NAMES_EN : LANGUAGE_NAMES)[language];
}

export const CURRENCY_NAMES: Readonly<Record<string, string>> = { JPY: "日元", KRW: "韩元", CNY: "人民币", USD: "美元", HKD: "港元", TWD: "新台币", THB: "泰铢", SGD: "新加坡元" };
export const CURRENCY_OPTIONS = Object.keys(CURRENCIES).map((code) => ({ value: code, label: `${code} ${CURRENCY_NAMES[code] ?? ""}`.trim() }));

export const LANGUAGE_NAMES: Readonly<Record<(typeof MASTER_DATA_LANGUAGES)[number], string>> = { zh: "中文", ja: "日语", en: "英语", ko: "韩语" };
/** 界面上语言的固定顺序：中文、日语、英语、韩语。 */
export const CONTENT_LANGUAGES = ["zh", "ja", "en", "ko"] as const;
export type ContentLanguage = (typeof CONTENT_LANGUAGES)[number];
export const LANGUAGE_TAGS: Readonly<Record<ContentLanguage, string>> = { zh: "zh-Hans", ja: "ja", en: "en", ko: "ko" };

/**
 * 子品牌显示成「名称（币种）」。名称本身已经以「（JPY）」或「(JPY)」结尾时（有人起名就带上了币种）不再补一遍，
 * 不会出现「测试（JPY）（JPY）」（M1-18）。
 */
export function brandLabel(brand: { name: string; currency: string }): string {
  const name = brand.name.trim();
  const tail = new RegExp(`[（(]\\s*${brand.currency}\\s*[）)]$`, "i");
  return tail.test(name) ? name : documentConsoleLang() === "en" ? `${name} (${brand.currency})` : `${name}（${brand.currency}）`;
}

export function comboText(passengers: number, luggage: number): string {
  return documentConsoleLang() === "en" ? `${passengers} pax, ${luggage} bags` : `${passengers} 人 ${luggage} 件`;
}

function currencyOf(code: string | null): CurrencyCode | null {
  return code !== null && isCurrencyCode(code) ? code : null;
}

/** 最小货币单位整数 → 输入框里的写法（不带千分位）。 */
export function amountText(minor: number | null, currency: string | null): string {
  const code = currencyOf(currency);
  return minor === null || code === null ? (minor === null ? "" : String(minor)) : formatMajor(minor, code);
}

/** 带币种和千分位的金额，如「JPY 3,000」。 */
export function moneyText(minor: number, currency: string | null): string {
  const text = amountText(minor, currency);
  const [whole = "0", fraction] = text.split(".");
  return `${currency ?? ""} ${whole.replace(/\B(?=(\d{3})+(?!\d))/g, ",")}${fraction !== undefined ? `.${fraction}` : ""}`.trim();
}

/** 金额输入框失去焦点后整理成的样子：带千分位、不带币种（「¥18,500」「18500円」→「18,500」）。读不出来的原样留着，让人看到自己敲的。 */
export function tidyAmountDisplay(text: string, currency: string | null): string {
  if (text.trim() === "") return text;
  const amount = readAmount(text, currency);
  return amount.ok ? moneyText(amount.minor, currency).slice((currency ?? "").length).trim() : text;
}

/** 金额输入框聚焦时的样子：纯数字，方便直接重填。读不出来的原样留着。 */
export function plainAmountDisplay(text: string, currency: string | null): string {
  const read = tidyAmountText(text, currency);
  return read.ok ? read.text : text;
}

export type AmountResult = { ok: true; minor: number } | { ok: false; message: string };

/** 输入框里的金额 → 最小货币单位整数。写法怎么认见 amount-input.ts；空的由调用方先处理。 */
export function readAmount(text: string, currency: string | null): AmountResult {
  const code = currencyOf(currency);
  const read = tidyAmountText(text, currency);
  const en = documentConsoleLang() === "en";
  if (!read.ok) return { ok: false, message: read.reason === "grouping" ? (en ? "The comma is in the wrong place: thousands separators can’t follow a leading 0 and need exactly three digits after them (e.g. 12,500); use “.” for decimals" : GROUPING_PROBLEM) : read.reason === "other-currency" ? (en ? `This field is in ${currency ?? "the product’s currency"}; don’t include another currency’s symbol, just the number` : otherCurrencyProblem(currency)) : en ? "Enter an amount: numbers only, not negative" : "请填金额，只能是数字，不能是负数" };
  const tidy = read.text;
  const digits = code ? CURRENCIES[code].minorDigits : 0;
  // 主单位 → 最小货币单位：用 @nozomi/domain 的 scaledInteger（和导入 Excel 同一个函数），先查小数位、再查范围
  const scaled = scaledInteger(tidy, digits, { min: 0, max: PRODUCT_LIMITS.maxAmountMinor });
  if ("value" in scaled) return { ok: true, minor: scaled.value };
  if (en) return { ok: false, message: scaled.issue === "PRECISION" ? (digits === 0 ? `${currency ?? "This currency"} has no decimals; enter a whole number` : `${currency} allows at most ${digits} decimal places`) : "The amount is too large; check for extra zeros" };
  if (scaled.issue === "PRECISION") return { ok: false, message: digits === 0 ? `${currency === null ? "这种币种" : `${currency} `}没有小数，请填整数` : `${currency} 最多 ${digits} 位小数` };
  return { ok: false, message: "金额太大了，请检查是不是多打了几个零" };
}

// ───────────── 上架检查 ─────────────

/** 前端有页面的步骤：上架检查里的项 → 步骤。价格规则、库存上线时在这里接上。 */
export const CHECK_STEP: Readonly<Partial<Record<PublishCheckKey, ProductStepSlug>>> = { basic_info: "basic", service_rules: "service-rules", price_rules: "prices", adjust_rules: "prices", inventory: "inventory", content: "content", area_coverage: "basic", charter_min_package: "service-rules" };

const PUBLISH_CHECK_NAMES_EN: Readonly<Record<string, string>> = { basic_info: "Basics", service_rules: "Service rules", price_rules: "Price rules", content: "Product details", adjust_rules: "Price adjustments", inventory: "Inventory", area_coverage: "Operating areas", charter_min_package: "Minimum package", charter_coverage: "Popular landmark coverage", charter_empty_cells: "Empty cells in surcharge table", charter_layer_overlap: "Area layer overlaps" };

export function checkItemName(key: string): string {
  if (documentConsoleLang() === "en") return PUBLISH_CHECK_NAMES_EN[key] ?? "Other checks";
  return (PUBLISH_CHECK_NAMES as Record<string, string>)[key] ?? "其他检查";
}

export function isUnavailable(item: PublishCheckItemBody): boolean {
  return item.issues.some((issue) => issue.reason === "FEATURE_NOT_AVAILABLE");
}

export type CheckItemState = "passed" | "missing" | "unavailable" | "optional";

/** 一项检查在清单上的状态。先看「功能即将开放」：它在接口里也是没通过，但不能显示成「没满足」。 */
export function checkItemState(item: PublishCheckItemBody): CheckItemState {
  if (isUnavailable(item)) return "unavailable";
  if (!item.required) return "optional";
  return item.passed ? "passed" : "missing";
}

export interface CheckReason {
  text: string;
  /** 「去填」去哪一步的哪个锚点；没有就是这件事不归用户自己补 */
  anchor: string | null;
  /** 不归用户补的原因后面跟的一句 */
  note?: string;
  /** 这一条牵涉到好几处时（几条调价规则叠加）：每一处各一个去处 */
  links?: { label: string; anchor: string }[];
  /** 「运营区域」一项：是哪个报价区域（供应商后台可以直接去改那个区域） */
  areaId?: string;
}

export interface CheckContext {
  category: ServiceCategory;
  brandName: string;
  cityName: string;
  placeName: string | null;
  /** 接送点是车站时「接机指引」叫「接站指引」 */
  station: boolean;
  /** 商品选的区域编号 → 名称（上架检查「运营区域」一项按编号指出是哪个区域，M8-20） */
  areaNames?: ReadonlyMap<string, string>;
  /** 地标编号 → 名称（上架检查「热门地标覆盖」一项按编号指出是哪个地标，M9P-07）；取不到时只写个数 */
  placeNames?: ReadonlyMap<string, string>;
}

/**
 * 运营后台只读查看时，「不归用户补」的那句换成运营人员该看的说法：
 * 写给供应商的「请联系你们的管理员 / 请联系平台运营」在运营后台说不通（M1-13）。
 */
const PLATFORM_NOTES: Readonly<Record<string, string>> = {
  "需要的话到区域页面把它画进基础价、行程加价或上下车加价区域": "供应商需要的话把它画进基础价、行程加价或上下车加价区域",
  请联系你们的管理员: "供应商的管理员可以在供应商后台重新启用",
  请联系平台运营: "需要平台在主数据里处理",
  "请联系平台运营，或在它现在的城市新建一个商品": "需要平台在主数据里处理，或由供应商在它现在的城市新建一个商品",
};

export function noteForPortal(note: string, portal: "tenant" | "platform"): string {
  return portal === "platform" ? (PLATFORM_NOTES[note] ?? note) : note;
}

/** 「热门地标覆盖」每条后面跟的一句（运营后台换成 PLATFORM_NOTES 里的说法） */
const CHARTER_COVERAGE_NOTE = "需要的话到区域页面把它画进基础价、行程加价或上下车加价区域";

function one(text: string, anchor: string | null, note?: string): CheckReason {
  return { text, anchor, ...(note ? { note } : {}) };
}

/** 一项检查里的原因 → 定稿文字（docs/design/pages/tenant-products.md 7.4）。文字相同的合并，带「{N} 个」的按条数。 */
export function checkReasons(item: PublishCheckItemBody, context: CheckContext): CheckReason[] {
  const count = (...reasons: string[]): number => item.issues.filter((issue) => reasons.includes(issue.reason)).length;
  const en = documentConsoleLang() === "en";
  const t = (zh: string, english: string): string => (en ? english : zh);
  const category = en ? PRODUCT_CATEGORY_NAMES_EN[context.category].toLowerCase() : PRODUCT_CATEGORY_NAMES[context.category];
  const guide = en ? (context.station ? "station pickup guide" : "airport pickup guide") : context.station ? "接站指引" : "接机指引";
  const ADMIN = t("请联系你们的管理员", "Contact your administrator");
  const PLATFORM = t("请联系平台运营", "Contact platform operations");
  const COVER = t(CHARTER_COVERAGE_NOTE, "If needed, draw it into a base price, itinerary or pickup/drop-off surcharge area on the Areas page");
  const out: CheckReason[] = [];
  const known = new Set<PublishCheckIssue>();
  const take = (predicate: (issue: PublishCheckIssue) => boolean): boolean => {
    const found = item.issues.filter(predicate);
    for (const issue of found) known.add(issue);
    return found.length > 0;
  };
  const reason = (...reasons: string[]) => (issue: PublishCheckIssue) => reasons.includes(issue.reason);
  const required = (path: RegExp) => (issue: PublishCheckIssue) => issue.reason === "REQUIRED" && path.test(issue.path);

  if (item.key === "basic_info") {
    if (take(reason("BRAND_DISABLED"))) out.push(one(t(`子品牌「${context.brandName}」已停用`, `Sub-brand “${context.brandName}” is disabled`), null, ADMIN));
    if (take(reason("CITY_DISABLED"))) out.push(one(t(`城市「${context.cityName}」已被平台停用`, `City “${context.cityName}” has been disabled by the platform`), null, PLATFORM));
    if (take(reason("PICKUP_PLACE_MISSING"))) out.push(one(t("这个商品没有接送点", "This product has no pickup point"), null, PLATFORM));
    if (take(reason("PICKUP_PLACE_DISABLED"))) out.push(one(t(`接送点「${context.placeName ?? ""}」已被平台停用`, `Pickup point “${context.placeName ?? ""}” has been disabled by the platform`), null, PLATFORM));
    // 接送点创建后不能改，所以这一条用户自己补不了
    if (take(reason("PICKUP_PLACE_OTHER_CITY"))) out.push(one(t(`接送点「${context.placeName ?? ""}」已被平台改到了别的城市，不在「${context.cityName}」了`, `Pickup point “${context.placeName ?? ""}” was moved by the platform to another city and is no longer in “${context.cityName}”`), null, t("请联系平台运营，或在它现在的城市新建一个商品", "Contact platform operations, or create a new product in its current city")));
    if (take(reason("NO_AREA"))) out.push(one(t("还没有选服务区域", "No service area selected yet"), "areas"));
    const disabled = new Set(item.issues.filter(reason("AREA_DISABLED", "AREA_CITY_DISABLED")).map((issue) => issue.path)).size;
    if (take(reason("AREA_DISABLED", "AREA_CITY_DISABLED"))) out.push(one(t(`选的服务区域里有 ${disabled} 个已停用，请重新启用或移除`, `${disabled} of the selected service areas are disabled; enable or remove them`), "areas"));
    if (take(reason("AREA_NOT_USABLE"))) out.push(one(t(`选的服务区域里有 ${count("AREA_NOT_USABLE")} 个的业务类型不再适用于${category}，请移除`, `${count("AREA_NOT_USABLE")} of the selected service areas have a business type no longer valid for ${category}; remove them`), "areas"));
    if (take(reason("NO_VEHICLE_GROUP"))) out.push(one(t("还没有选车型组", "No vehicle group selected yet"), "vehicle-groups"));
    if (take(reason("VEHICLE_GROUP_DISABLED"))) out.push(one(t(`选的车型组里有 ${count("VEHICLE_GROUP_DISABLED")} 个已被平台停用，请移除`, `${count("VEHICLE_GROUP_DISABLED")} of the selected vehicle groups were disabled by the platform; remove them`), "vehicle-groups"));
    if (take(reason("VEHICLE_COMBO_NOT_OFFERED"))) out.push(one(t(`有 ${count("VEHICLE_COMBO_NOT_OFFERED")} 个车型组选的「人数 / 行李数」平台已经取消，请重新选择`, `The platform withdrew the “passengers / bags” option chosen for ${count("VEHICLE_COMBO_NOT_OFFERED")} vehicle group(s); choose again`), "vehicle-groups"));
    if (take(reason("NO_DISPATCHER"))) out.push(one(t("还没有填调度人", "No dispatcher entered yet"), "dispatchers"));
  } else if (item.key === "service_rules") {
    if (take(required(/^\/booking\/service_time$/))) out.push(one(t("还没有填服务时间", "Service hours not entered yet"), "service-time"));
    if (take(required(/^\/booking\/lead_time_hours$/))) out.push(one(t("还没有填提前预订时长", "Booking lead time not entered yet"), "lead-time"));
    if (take(required(/^\/urgent\/tiers$/))) out.push(one(t("加急预订：还没有填加急阶梯", "Urgent booking: tiers not entered yet"), "urgent"));
    if (take(required(/^\/night\//))) out.push(one(t("夜间加价：时段、计费方式、金额还没有填齐", "Night surcharge: hours, charging method and amount are incomplete"), "night"));
    if (take(required(/^\/free_wait\//))) out.push(one(t("还没有保存过免费等待（打开服务规则，确认后保存即可）", "Free waiting has never been saved (open service rules, check and save)"), "free-wait"));
    if (take(reason("ADDON_DISABLED", "ADDON_NOT_APPLICABLE"))) out.push(one(t(`勾选的附加服务里有 ${count("ADDON_DISABLED", "ADDON_NOT_APPLICABLE")} 项平台已停用或不再适用，请取消勾选`, `${count("ADDON_DISABLED", "ADDON_NOT_APPLICABLE")} of the selected extras were disabled by the platform or no longer apply; unselect them`), "addons"));
    if (take(reason("BELOW_PLATFORM_MINIMUM"))) out.push(one(t("免费等待比平台规定的最少时间短（平台调整过标准），请改长", "Free waiting is shorter than the platform minimum (the platform changed the standard); make it longer"), "free-wait"));
  } else if (item.key === "content") {
    if (take(required(/^\/title$/))) out.push(one(t("还没有填标题（至少一种语言）", "No title yet (at least one language)"), "title"));
    for (const language of CONTENT_LANGUAGES) {
      if (take(required(new RegExp(`^/${language}/pickup_guide$`)))) out.push(one(t(`${LANGUAGE_NAMES[language]}还没有填${guide}`, `${LANGUAGE_NAMES_EN[language]} ${guide} not entered yet`), `pickup-guide-${language}`));
    }
  } else if (item.key === "price_rules") {
    if (take(reason("NO_ACTIVE_PRICE_RULE"))) out.push(one(t("还没有设价格（至少要有 1 条启用、没过期的价格）", "No prices yet (at least 1 active, unexpired price is needed)"), ""));
    if (take(reason("NO_PRICE_IN_SELECTION"))) out.push(one(t("现有的价格都是给已经不在这个商品里的区域或车型组设的。请给现在选着的区域和车型组设价格", "All existing prices are for areas or vehicle groups no longer in this product. Set prices for the currently selected areas and vehicle groups"), ""));
    if (take(reason("ALL_PRICE_RULES_DISABLED"))) out.push(one(t("价格都停用了，至少要启用 1 条", "All prices are disabled; enable at least 1"), ""));
    if (take(reason("ALL_PRICE_RULES_EXPIRED"))) out.push(one(t("价格都过期了，请把生效日期延长，或加一段新的", "All prices have expired; extend the dates or add a new period"), ""));
  } else if (item.key === "adjust_rules") {
    // 接口在 detail 里指明是哪一条（rule_id、name）：一条一句，直接去改那一条；没指明的合成一句，去调价规则页签
    const unnamed = item.issues.filter((issue) => {
      if (issue.reason !== "ADJUST_RESULT_NOT_POSITIVE") return false;
      known.add(issue);
      const id = issue.detail?.["rule_id"];
      const name = issue.detail?.["name"];
      if (typeof id !== "string" || typeof name !== "string") return true;
      out.push(one(t(`调价规则「${name}」会把价格调到不大于 0，这些价格报不出来`, `Adjustment “${name}” brings prices to 0 or below; those prices can’t be quoted`), `adjust/${id}`));
      return false;
    }).length;
    if (unnamed > 0) out.push(one(t(`有 ${unnamed} 条调价规则会把价格调到不大于 0，这些价格报不出来`, `${unnamed} adjustment(s) bring prices to 0 or below; those prices can’t be quoted`), "adjust"));
    // 几条规则同时生效时叠加、取整之后出的问题：写出是哪几条、最早哪一天
    for (const issue of item.issues) {
      if (issue.reason !== "ADJUST_STACK_NOT_POSITIVE" && issue.reason !== "ADJUST_STACK_OVER_LIMIT") continue;
      known.add(issue);
      const detail = issue.detail ?? {};
      const nameList = typeof detail["names"] === "string" && detail["names"] !== "" ? detail["names"].split(/[、,，]/).map((name) => name.trim()) : [];
      const ids = typeof detail["rule_ids"] === "string" ? detail["rule_ids"].split(",").map((id) => id.trim()).filter((id) => id !== "") : [];
      if (en) {
        const namesEn = nameList.length > 0 ? nameList.map((name) => `“${name}”`).join(", ") : "Several adjustments";
        const whenEn = typeof detail["date"] === "string" ? ` (earliest ${detail["date"]}${typeof detail["time"] === "string" ? ` ${detail["time"]}` : ""}${typeof detail["day_count"] === "number" && detail["day_count"] > 1 ? `; ${detail["day_count"]} days in the next year` : ""})` : "";
        const pricesEn = typeof detail["price_count"] === "number" ? `${detail["price_count"]} price(s)` : "some prices";
        const textEn = issue.reason === "ADJUST_STACK_NOT_POSITIVE" ? `When ${namesEn} apply together${whenEn}, ${pricesEn} end up at 0 or below and can’t be quoted` : `When ${namesEn} apply together${whenEn}, ${pricesEn} exceed the settlement price limit and can’t be quoted`;
        out.push({ text: textEn, anchor: ids.length > 0 ? null : "adjust", ...(ids.length > 0 ? { links: ids.map((id, index) => ({ label: nameList[index] ?? `Rule ${index + 1}`, anchor: `adjust/${id}` })) } : {}) });
        continue;
      }
      const names = nameList.length > 0 ? `「${nameList.join("、")}」` : "几条调价规则";
      const when = typeof detail["date"] === "string" ? `（最早是 ${detail["date"]}${typeof detail["time"] === "string" ? ` ${detail["time"]}` : ""}${typeof detail["day_count"] === "number" && detail["day_count"] > 1 ? `，今后一年里有 ${detail["day_count"]} 天` : ""}）` : "";
      const prices = typeof detail["price_count"] === "number" ? `有 ${detail["price_count"]} 条价格` : "有的价格";
      // 后端给的是完整的中文句子：直接用；没有中文时才用页面按 detail 拼的
      const namesEn = nameList.length > 0 ? `“${nameList.join("”, “")}”` : "Some adjustment rules";
      const whenEn = typeof detail["date"] === "string" ? ` (earliest ${detail["date"]}${typeof detail["time"] === "string" ? ` ${detail["time"]}` : ""}${typeof detail["day_count"] === "number" && detail["day_count"] > 1 ? `, ${detail["day_count"]} days in the next year` : ""})` : "";
      const pricesEn = typeof detail["price_count"] === "number" ? `${detail["price_count"]} prices` : "some prices";
      const text = en
        ? `When ${namesEn} apply together${whenEn}, ${pricesEn} ${issue.reason === "ADJUST_STACK_NOT_POSITIVE" ? "end up at 0 or less" : "exceed the settlement price limit"} and can’t be quoted`
        : /[一-鿿]/.test(issue.message) ? issue.message : issue.reason === "ADJUST_STACK_NOT_POSITIVE" ? `${names}同时生效时${when}，${prices}调完不大于 0，报不出来` : `${names}同时生效时${when}，${prices}调完超过了结算价的上限，报不出来`;
      out.push({ text, anchor: ids.length > 0 ? null : "adjust", ...(ids.length > 0 ? { links: ids.map((id, index) => ({ label: nameList[index] ?? (en ? `Rule ${index + 1}` : `第 ${index + 1} 条`), anchor: `adjust/${id}` })) } : {}) });
    }
  } else if (item.key === "inventory") {
    if (take(reason("NO_INVENTORY_AHEAD"))) out.push(one(t("库存是限量的，但从今天起没有一天有库存——上了架也卖不出去。", "Inventory is limited, but no day from today has stock, so it can’t sell even if listed."), ""));
  } else if (item.key === "charter_coverage") {
    // 城市热门地标清单里不在这个商品任何①②③区域里的地标（M9P-06 / M9P-07，只提醒、不拦上架）：知道名字的一个地标一句，不知道的合成一句
    const unnamed = item.issues.filter((issue) => {
      if (issue.reason !== "CHARTER_POI_NOT_COVERED") return false;
      known.add(issue);
      // 后端直接带地标名（detail.name，M9P-07F）；老的应答没有时再查页面给的对照表
      const detailName = typeof issue.detail?.["name"] === "string" ? issue.detail["name"] : undefined;
      const name = detailName ?? context.placeNames?.get(/^\/places\/([^/]+)$/.exec(issue.path)?.[1] ?? "");
      if (name === undefined) return true;
      out.push(one(t(`热门地标「${name}」不在这个商品的任何区域里（基础价、行程加价、上下车加价区域都没有盖住），客人在这里上下车或经停报不出价`, `Popular landmark “${name}” is not in any of this product’s areas (no base price, itinerary or pickup/drop-off surcharge area covers it), so pickups, drop-offs or stops there can’t be quoted`), null, COVER));
      return false;
    }).length;
    if (unnamed > 0) out.push(one(t(`有 ${unnamed} 个热门地标不在这个商品的任何区域里（基础价、行程加价、上下车加价区域都没有盖住），客人在那里上下车或经停报不出价`, `${unnamed} popular landmark(s) are not in any of this product’s areas (no base price, itinerary or pickup/drop-off surcharge area covers them), so pickups, drop-offs or stops there can’t be quoted`), null, COVER));
  } else if (item.key === "area_coverage") {
    // 勾选的报价区域有一部分不在任何运营区域里（M8-20，只提醒、不拦上架）：一个区域一句
    for (const issue of item.issues) {
      if (issue.reason !== "PRICING_AREA_OUTSIDE_OPERATING") continue;
      known.add(issue);
      const id = /^\/areas\/([^/]+)$/.exec(issue.path)?.[1] ?? "";
      const name = context.areaNames?.get(id);
      const m2 = typeof issue.detail?.["outside_m2"] === "number" ? issue.detail["outside_m2"] : 0;
      out.push({ text: en ? `${m2 > 0 ? overlapAreaText(m2, "en").replace(/^a/, "A") : "Part"} of pricing area${name === undefined ? "" : ` “${name}”`} is outside every operating area; that part won’t quote` : `报价区域${name === undefined ? "" : `「${name}」`}有${m2 > 0 ? overlapAreaText(m2) : "一部分"}不在任何运营区域里，那部分不会报价`, anchor: "areas", ...(id !== "" ? { areaId: id } : {}) });
    }
  }
  // 没列在上面的：用接口带的中文说明
  const seen = new Set<string>();
  for (const issue of item.issues) {
    if (known.has(issue) || issue.reason === "FEATURE_NOT_AVAILABLE") continue;
    const text = en ? (/[一-鿿]/.test(issue.message) ? "One item doesn’t meet the requirements" : issue.message || "One item doesn’t meet the requirements") : /[一-鿿]/.test(issue.message) ? issue.message : "有一项不符合要求";
    if (seen.has(text)) continue;
    seen.add(text);
    out.push(one(text, ""));
  }
  return out;
}

/** 一项检查「还差几项」：就是清单上列出来的原因条数。 */
export function checkItemGap(item: PublishCheckItemBody, context: CheckContext): number {
  return checkReasons(item, context).length;
}

export interface CheckOverview {
  canPublish: boolean;
  /** 没满足的、已开放的必须项 */
  failed: PublishCheckItemBody[];
  /** 因为功能没开放而没法满足的必须项的名字 */
  unavailable: string[];
}

export function checkOverview(result: PublishCheckResult): CheckOverview {
  const required = result.items.filter((item) => item.required && !item.passed);
  return { canPublish: result.can_publish, failed: required.filter((item) => !isUnavailable(item)), unavailable: required.filter(isUnavailable).map((item) => checkItemName(item.key)) };
}

/** 没开放的步骤名连成「价格规则」「库存」。 */
export function quoteNames(names: readonly string[]): string {
  if (documentConsoleLang() === "en") return names.map((name) => `“${name}”`).join(", ");
  return names.map((name) => `「${name}」`).join("、");
}
