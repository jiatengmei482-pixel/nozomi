/**
 * 预订页（`/book`，M8-03 起的新流程，M8-05 换下旧页；ADR 0069 A3 和「修正版 v2」；规范 docs/design/pages/site-booking-v2.md）的小规则：
 * 链接参数、报不出价的说法、车型列表默认显示几个、乘客 / 行李栏的写法、车内俯视示意图的排布。
 * 价格、报价、下单逻辑都不在这里：报价走 `POST /site/v1/quotes/by-points`（包车走 `POST /site/v1/quotes`），只负责显示。
 * 客人看到的说法在 `book-display-texts.ts`，按界面语言取（M11-04，ADR 0113）；`lang` 不传是中文，中文常量照旧导出。
 */
import { type CityCandidate, type CurrencyCode, type FlightKind, type FreeWait, type LatLng, arrivalFreeWaitRange, formatMajor, lockArrivalFreeWait, isCurrencyCode, minorDigits, parseMajor, rateToFraction, roundFractionHalfAwayFromZero, routeKmText, serviceCityOf } from "@nozomi/domain";
import { SITE_ROUTE_MAP_LIMITS, type SiteCity, type SitePlaceKind, type SiteUnavailableReason } from "../api/site.ts";
import { type BookDisplayTextKey, bookDisplayCopy } from "./book-display-texts.ts";
import type { GuestLang } from "./guest-lang.ts";
import { unavailableReasonText } from "./site-display.ts";

/** 乘客、行李的上下限（和询价接口一致）。 */
export const TRAVELLER_LIMITS = { passengers: { min: 1, max: 60 }, luggage: { min: 0, max: 60 } } as const;

/** 车型列表默认显示几个：电脑（≥ 1024px）4 个，手机 3 个，其余点「显示全部」。 */
export const VISIBLE_VEHICLES = { wide: 4, narrow: 3 } as const;

/** 「乘客 / 行李」合并栏里的写法：`2 人 · 2 件`。 */
export function travellersText(passengers: number, luggage: number, lang: GuestLang = "zh"): string {
  return bookDisplayCopy("travellers", lang, { passengers, luggage });
}

// ---- 链接参数（ADR 0069 A3）：from / to / date / time / pax / bags，打开即报价；不合法的只是不预填 ----

/** 链接里的一端：平台地点的编码，或「纬度,经度」（可带名称）。 */
export type LinkEnd = { kind: "code"; code: string } | { kind: "point"; lat: number; lng: number; name: string | null };

export interface BookingLink {
  from: LinkEnd | null;
  to: LinkEnd | null;
  date: string | null;
  time: string | null;
  passengers: number | null;
  luggage: number | null;
  /**
   * 打开时选哪个标签：`mode=charter` 包车（M8-15 起旧询价页的包车跳过来时带的）；`mode=transfer`，以及 M8-27 的旧值 `airport`、`p2p`，
   * 都落到「区间」（M8-33）。参数名 `type` 同样认（旧链接）；`mode` 优先。别的值、没给为 null（默认区间）
   */
  mode: BookTab | null;
  /** 嵌入组件建的预订草稿编号（`?draft=`，M9E-01，ADR 0090）：43 个 base64url 字符；带了它时其余参数一律不看 */
  draft: string | null;
  /** 带了 `?draft=` 但写法不对（不是 43 个 base64url 字符）：页面说一句链接已失效，其余参数照旧（M8-47） */
  badDraft: boolean;
}

const CODE = /^[A-Za-z0-9][A-Za-z0-9_-]{1,39}$/;
const POINT = /^\s*(-?\d{1,3}(?:\.\d+)?)\s*,\s*(-?\d{1,3}(?:\.\d+)?)\s*$/;

function cleanName(value: string | null): string | null {
  if (value === null) return null;
  const text = value.replace(/[\p{Cc}\p{Cf}]/gu, " ").replace(/\s+/gu, " ").trim();
  return text === "" ? null : [...text].slice(0, 120).join("");
}

function linkEnd(value: string | null, name: string | null): LinkEnd | null {
  if (value === null) return null;
  const point = POINT.exec(value);
  if (point !== null) {
    const lat = Number(point[1]);
    const lng = Number(point[2]);
    if (Math.abs(lat) > 90 || Math.abs(lng) > 180) return null;
    return { kind: "point", lat, lng, name: cleanName(name) };
  }
  const code = value.trim();
  return CODE.test(code) ? { kind: "code", code } : null;
}

function validDate(value: string | null): string | null {
  if (value === null || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
  const [year, month, day] = value.split("-").map(Number) as [number, number, number];
  const at = new Date(Date.UTC(year, month - 1, day));
  return at.getUTCFullYear() === year && at.getUTCMonth() === month - 1 && at.getUTCDate() === day ? value : null;
}

function validTime(value: string | null): string | null {
  if (value === null) return null;
  const match = /^(\d{2}):(\d{2})$/.exec(value);
  return match !== null && Number(match[1]) < 24 && Number(match[2]) < 60 ? value : null;
}

function count(value: string | null, limits: { min: number; max: number }): number | null {
  if (value === null || !/^\d{1,2}$/.test(value)) return null;
  const number = Number(value);
  return number >= limits.min && number <= limits.max ? number : null;
}

/** 读链接参数：每一项单独判断，不合法的那一项为 null（页面不预填，不报错）。 */
export function parseBookingLink(search: string): BookingLink {
  const params = new URLSearchParams(search);
  const draft = params.get("draft");
  const goodDraft = draft !== null && /^[A-Za-z0-9_-]{43}$/.test(draft);
  if (goodDraft) return { from: null, to: null, date: null, time: null, passengers: null, luggage: null, mode: null, draft, badDraft: false };
  return {
    from: linkEnd(params.get("from"), params.get("from_name")),
    to: linkEnd(params.get("to"), params.get("to_name")),
    date: validDate(params.get("date")),
    time: validTime(params.get("time")),
    passengers: count(params.get("pax"), TRAVELLER_LIMITS.passengers),
    luggage: count(params.get("bags"), TRAVELLER_LIMITS.luggage),
    mode: bookTabOf(params.get("mode")) ?? bookTabOf(params.get("type")),
    draft: null,
    badDraft: draft !== null,
  };
}

// ---- 四步（M8-27，ADR 0079）：标签、步骤 ----

/**
 * 第 1 步顶部的两个标签（M8-33，ADR 0081）：区间、包车。客人不再选「接送机还是点对点」：
 * 区间按两个坐标报价，系统按上下车点有没有机场自动判断（有机场按接送机处理：航班号、免费等待、举牌；没有按点对点）。
 * 说法按词表（docs/copy/glossary.md，监工 2026-12-06）：区间「地点間送迎 / Point-to-point」、包车「貸切 / Charter」，按界面语言取 `bookTabName`。
 */
export type BookTab = "transfer" | "charter";
export const BOOK_TABS: readonly BookTab[] = ["transfer", "charter"];
const BOOK_TAB_KEYS: Readonly<Record<BookTab, BookDisplayTextKey>> = { transfer: "tabTransfer", charter: "tabCharter" };

export function bookTabName(tab: BookTab, lang: GuestLang = "zh"): string {
  return bookDisplayCopy(BOOK_TAB_KEYS[tab], lang);
}

export const BOOK_TAB_NAMES: Readonly<Record<BookTab, string>> = { transfer: bookTabName("transfer"), charter: bookTabName("charter") };
export const BOOK_TAB_I18N: Readonly<Record<BookTab, { zh: string; ja: string; en: string }>> = {
  transfer: { zh: bookTabName("transfer", "zh"), ja: bookTabName("transfer", "ja"), en: bookTabName("transfer", "en") },
  charter: { zh: bookTabName("charter", "zh"), ja: bookTabName("charter", "ja"), en: bookTabName("charter", "en") },
};

/** 这个城市能订这个标签的服务：区间看接送机或点对点，包车看包车（和第 1 步顶部标签的判断一样）。 */
export function cityOffersTab(city: Pick<SiteCity, "categories">, tab: BookTab): boolean {
  return tab === "charter" ? city.categories.includes("charter") : city.categories.includes("airport_transfer") || city.categories.includes("point_to_point");
}

/**
 * 还没有任何地点可参照时，「在地图上选点」默认打开的城市（M8-43）。规则：
 * 能订当前标签（区间 / 包车）的城市里，官网能订的品类最多（服务最全）的那个；一样多时按城市列表的顺序（接口按城市编码排）取第一个。
 * 一个能订当前标签的都没有时退回列表第一项；列表空为 null。不写死任何城市、国家。
 * 以前直接取列表第一项：列表按编码排，第一项常是只开了接送机的城市（测试站是北京），点「选地图中间这个位置」会填进那个城市的地址。
 */
export function defaultMapCity<T extends Pick<SiteCity, "categories">>(cities: readonly T[], tab: BookTab): T | null {
  let best: T | null = null;
  for (const city of cities) {
    if (!cityOffersTab(city, tab)) continue;
    if (best === null || city.categories.length > best.categories.length) best = city;
  }
  return best ?? cities[0] ?? null;
}

/**
 * 默认日期（「当地的明天」）按哪个城市的时区算（M8-44）：上车点（出发地 / 包车的上车地点）落在某个城市的范围里就用它；
 * 还没选上车点、或上车点哪个城市都不在时，用地图默认打开的城市（`defaultMapCity`，列表空为 null）。
 * 以前按列表第一项算：第一项是北京、客人在东京下单时，东京 00:00–01:00 之间「北京的明天」就是「东京的今天」。
 */
export function defaultDateCity<T extends Pick<SiteCity, "categories"> & CityCandidate>(cities: readonly T[], tab: BookTab, pickup: LatLng | null): T | null {
  const found = pickup === null ? null : serviceCityOf(pickup, cities);
  return found ?? defaultMapCity(cities, tab);
}

/** 链接里的 `mode`：包车 → charter；区间和 M8-27 的旧值（接送机 airport、点对点 p2p）→ transfer；别的值、没给为 null。 */
export function bookTabOf(value: string | null): BookTab | null {
  if (value === "charter") return "charter";
  if (value === "transfer" || value === "airport" || value === "p2p") return "transfer";
  return null;
}

/** 四步的名称（步骤条、网址 `?step=N`），按界面语言。 */
export function bookStepNames(lang: GuestLang = "zh"): readonly [string, string, string, string] {
  return [bookDisplayCopy("step1", lang), bookDisplayCopy("step2", lang), bookDisplayCopy("step3", lang), bookDisplayCopy("step4", lang)];
}

export const BOOK_STEPS: readonly [string, string, string, string] = bookStepNames();
export type BookStep = 1 | 2 | 3 | 4;

/** 网址里的 `?step=N`：1–4 以外、没给都是第 1 步。 */
export function bookStepOf(search: string): BookStep {
  const value = new URLSearchParams(search).get("step");
  return value === "2" || value === "3" || value === "4" ? (Number(value) as BookStep) : 1;
}

/** 换到第 N 步的网址查询串：其余参数原样保留，第 1 步不写 `step`。 */
export function searchWithStep(search: string, step: BookStep): string {
  const params = new URLSearchParams(search);
  if (step === 1) params.delete("step");
  else params.set("step", String(step));
  const text = params.toString();
  return text === "" ? "" : `?${text}`;
}

/**
 * 接机的免费等待怎么给客人看（M9E-28，ADR 0097；2026-11-16 业主改为平台统一，M9E-31）：国际航班一律 90、国内航班一律 60，不看商品设的。
 * - 客人选了国际 / 国内航班：那一种的分钟数；
 * - 还没选（还没填到航班号那一步、或判断不出）：写「国际线最长 90 分钟、国内线最长 60 分钟」。
 * `quoted`（报价里商品自己设的 `free_wait_minutes`）只留作记录，不影响结果；类型里的 `unlimited` 已不会出现，留给调用方的兜底。
 */
export type ArrivalFreeWait = { kind: "minutes"; minutes: number } | { kind: "range"; international: number; domestic: number } | { kind: "unlimited" };

export function arrivalFreeWait(quoted: { free_wait_minutes: number | null } | null, flightKind: FlightKind | null): ArrivalFreeWait {
  const product: FreeWait | null = quoted === null ? null : quoted.free_wait_minutes === null ? { mode: "unlimited" } : { mode: "limited", minutes: quoted.free_wait_minutes };
  if (flightKind !== null) return { kind: "minutes", minutes: lockArrivalFreeWait(product, flightKind).minutes as number };
  return { kind: "range", ...arrivalFreeWaitRange() };
}

/** 接机提示（第 1 步）那一句。 */
export function arrivalHintText(wait: ArrivalFreeWait, lang: GuestLang = "zh"): string {
  if (wait.kind === "minutes") return bookDisplayCopy("arrivalMinutes", lang, { minutes: wait.minutes });
  if (wait.kind === "range") return bookDisplayCopy("arrivalRange", lang, { international: wait.international, domestic: wait.domestic });
  return bookDisplayCopy("arrivalUnlimited", lang);
}

export function flightKindName(kind: FlightKind, lang: GuestLang = "zh"): string {
  return bookDisplayCopy(kind === "international" ? "flightInternational" : "flightDomestic", lang);
}

export const FLIGHT_KIND_NAMES: Readonly<Record<FlightKind, string>> = { international: flightKindName("international"), domestic: flightKindName("domestic") };

/** 举牌姓名、乘车人姓名和电话的长度上限（M8-27 定，M8-32 起作为订单的正式字段单独提交，ADR 0082）。 */
export const SIGN_NAME_MAX = 60;
export const RIDER_NAME_MAX = 100;
export const RIDER_PHONE_MAX = 40;

/**
 * 给司机的备注（M8-33、M8-32）：举牌姓名、乘车人已经是订单的正式字段，不再写进备注；
 * 只有改用点对点商品报价的送机把航班号写在备注最前面；改用点对点商品报价的接机，航班号和航班类型从 M9E-28 起作为正式字段提交（按航班定免费等待，ADR 0097 Q5）。
 */
export function notesWithExtras(extras: { flightNo?: string }, notes: string): string {
  const flight = (extras.flightNo ?? "").trim().toUpperCase();
  const rest = notes.trim();
  return [...(flight === "" ? [] : [`航班号：${flight}`]), ...(rest === "" ? [] : [rest])].join("\n");
}

// ---- 一端（出发地、目的地、包车上车点） ----

/** 选好的一个地点：名称（给司机看的地址文字，也是按两个坐标报价的 `name`）、坐标、地址搜索给的类型（手填、地图选点、链接给的坐标为 null）。 */
export interface TripPoint {
  name: string;
  lat: number;
  lng: number;
  kind: SitePlaceKind | null;
  /**
   * 客人在地址联想里选中的那一项的名称（只有名称，不带地址；M8-20）：询价时带上，一个价都报不出时平台记进「未覆盖需求」。
   * 地图上选的、链接带来的、手打的都没有这一项（不收客人自己写的文字）。
   */
  suggestionName?: string;
}

/** 询价请求里的两个可选名称（ADR 0075 第四部分）：只有从地址联想里选的那一端才有，名称最多 200 字。 */
export function suggestionNames(from: TripPoint | null, to: TripPoint | null): { pickup_name?: string; dropoff_name?: string } {
  const clip = (text: string | undefined): string | undefined => {
    const value = text?.trim() ?? "";
    return value === "" ? undefined : value.slice(0, 200);
  };
  const pickup = clip(from?.suggestionName);
  const dropoff = clip(to?.suggestionName);
  return { ...(pickup !== undefined ? { pickup_name: pickup } : {}), ...(dropoff !== undefined ? { dropoff_name: dropoff } : {}) };
}

/** 地图上选的、链接里只有坐标的点没有名称时写什么。 */
export function pointName(lat: number, lng: number, lang: GuestLang = "zh"): string {
  return bookDisplayCopy("pointName", lang, { lat: lat.toFixed(5), lng: lng.toFixed(5) });
}

// ---- 报不出价（ADR 0069 A3）：按原因给说法，不显示内部代码 ----

/** 新预订页的说法：时间太近、人数太多、地址不在服务范围这三种按方案写；没有商品也当作「这个地址暂时没有在线报价」；其余沿用询价页的说法。 */
const NEW_REASON_KEYS: Partial<Record<SiteUnavailableReason, BookDisplayTextKey>> = {
  LEAD_TIME_TOO_SHORT: "newLeadTime",
  CAPACITY_EXCEEDED: "newCapacity",
  OUT_OF_SERVICE_AREA: "newNoOnline",
  NO_PRODUCT: "newNoOnline",
};

/** 一个原因在新预订页的说法 */
function newReasonText(reason: SiteUnavailableReason, lang: GuestLang): string {
  const key = NEW_REASON_KEYS[reason];
  return key === undefined ? unavailableReasonText(reason, lang) : bookDisplayCopy(key, lang);
}

/** 报不出价的说法（去重，按出现的先后）；有一条提到「联系客服」时 `support` 为 true（页面给出客服电话；按中文说法判断，各语言一样）。 */
export function rejectionTexts(reasons: readonly SiteUnavailableReason[], lang: GuestLang = "zh"): { texts: string[]; support: boolean } {
  const unique = [...new Map((reasons.length > 0 ? reasons : (["NOT_AVAILABLE"] as const)).map((reason) => [newReasonText(reason, "zh"), reason] as const)).values()];
  return { texts: unique.map((reason) => newReasonText(reason, lang)), support: unique.some((reason) => newReasonText(reason, "zh").includes("联系客服")) };
}

// ---- 车内俯视示意图（ADR 0069「车内俯视示意图」）：按最多乘客 N、最多行李 M 自动排 ----

export interface SeatBox {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface SeatPlan {
  width: number;
  height: number;
  /** 车身外框 */
  body: SeatBox;
  /** 前挡风玻璃那条线的 y */
  glassY: number;
  driver: SeatBox;
  /** 乘客座位，编号 1–N（前排副驾驶是 1，往后一排一排从左到右） */
  seats: (SeatBox & { number: number })[];
  /** 行李位，编号 1–M（在座位后面的行李区） */
  bags: (SeatBox & { number: number })[];
  /** 座位区和行李区之间的分隔线 y；没有行李为 null */
  trunkY: number | null;
}

export const SEAT_PLAN_SIZES = { seat: 40, bagHeight: 28, gap: 8, padding: 16, hood: 32, trunkGap: 16 } as const;

/** 后排每排几个座位：2 列或 3 列（人多的车 3 列；很大的车 4 列，示意图不至于太长）。 */
function backColumns(rest: number): number {
  if (rest <= 2) return 2;
  if (rest === 3) return 3;
  if (rest === 4) return 2;
  return rest <= 12 ? 3 : 4;
}

/**
 * 排座位：前排是司机（右侧）和 1 号座位，后面 N − 1 个座位按 2 / 3 列一排排往后；行李位在座位后面，和座位同样的列数。
 * 只是示意，不代表实际车型的座位布局（页面上注明「示意图」）。
 */
export function seatPlan(passengers: number, luggage: number): SeatPlan {
  const { seat, bagHeight, gap, padding, hood, trunkGap } = SEAT_PLAN_SIZES;
  const total = Math.max(1, Math.floor(passengers));
  const bagsCount = Math.max(0, Math.floor(luggage));
  const columns = backColumns(total - 1);
  const inner = columns * seat + (columns - 1) * gap;
  const left = padding * 2;
  const top = padding;
  const slotX = (column: number, inRow: number): number => left + (inner - (inRow * seat + (inRow - 1) * gap)) / 2 + column * (seat + gap);
  const glassY = top + hood;
  const frontY = glassY + gap;
  const driver = { x: left + inner - seat, y: frontY, width: seat, height: seat };
  const seats: SeatPlan["seats"] = [{ number: 1, x: left, y: frontY, width: seat, height: seat }];
  let y = frontY + seat + gap * 2;
  let next = 2;
  while (next <= total) {
    const inRow = Math.min(columns, total - next + 1);
    for (let column = 0; column < inRow; column += 1) seats.push({ number: next + column, x: slotX(column, inRow), y, width: seat, height: seat });
    next += inRow;
    y += seat + gap;
  }
  let trunkY: number | null = null;
  const bags: SeatPlan["bags"] = [];
  if (bagsCount > 0) {
    trunkY = y + trunkGap / 2 - gap / 2;
    y = trunkY + trunkGap / 2 + gap / 2;
    let placed = 1;
    while (placed <= bagsCount) {
      const inRow = Math.min(columns, bagsCount - placed + 1);
      for (let column = 0; column < inRow; column += 1) bags.push({ number: placed + column, x: slotX(column, inRow), y, width: seat, height: bagHeight });
      placed += inRow;
      y += bagHeight + gap * 1.5;
    }
  }
  const body = { x: padding, y: top, width: inner + padding * 2, height: y - gap + padding - top };
  return { width: body.width + padding * 2, height: body.y + body.height + padding, body, glassY, driver, seats, bags, trunkY };
}

// ---- 右侧栏（M8-04）：路线、附加服务差额、参考价 ----

/** 「约 52 分钟 · 63.4 公里」：分钟取整，公里保留一位小数（整数不带 .0）。 */
export function routeSummaryText(minutes: number, meters: number, lang: GuestLang = "zh"): string {
  const km = (Math.round(meters / 100) / 10).toFixed(1).replace(/\.0$/, "");
  return bookDisplayCopy("routeSummary", lang, { minutes: Math.max(1, Math.round(minutes)), km });
}

/**
 * 选了含公里数的车型时（M8-13，规范 site-booking-v2.md 10.3）：公里数用报价锁定的路线米数、和「公里数」那句同一个取整（domain `routeKmText`，向上取整到 0.1 公里），
 * 两处数字不会不一样。
 */
export function lockedRouteSummaryText(minutes: number, lockedMeters: number, lang: GuestLang = "zh"): string {
  return bookDisplayCopy("routeSummary", lang, { minutes: Math.max(1, Math.round(minutes)), km: routeKmText(lockedMeters) });
}

/**
 * 路线图向后端要多大的图（M8-10）：按地图框实际的宽高取整、收进接口允许的范围；
 * 倍率按屏幕像素比取 1 或 2（高清屏要 2 倍的图，显示尺寸不变）。
 */
export function routeMapSize(width: number, height: number, devicePixelRatio: number): { width: number; height: number; scale: 1 | 2 } {
  const clamp = (value: number, min: number, max: number): number => Math.min(max, Math.max(min, Number.isFinite(value) ? Math.round(value) : min));
  return {
    width: clamp(width, SITE_ROUTE_MAP_LIMITS.minWidth, SITE_ROUTE_MAP_LIMITS.maxWidth),
    height: clamp(height, SITE_ROUTE_MAP_LIMITS.minHeight, SITE_ROUTE_MAP_LIMITS.maxHeight),
    scale: devicePixelRatio > 1 ? 2 : 1,
  };
}

/** 附加服务的数量上下限（和询价接口一致；按单计的最多 1 个）。 */
export const ADDON_QUANTITY = { max: 20, perOrderMax: 1 } as const;

/** 两个同币种金额的差（`a − b`），整数运算；币种不认识或不一样时为 null。 */
export function moneyDifference(a: { amount: string; currency: string }, b: { amount: string; currency: string }): { amount: string; currency: string } | null {
  if (a.currency !== b.currency || !isCurrencyCode(a.currency)) return null;
  return { amount: formatMajor(parseMajor(a.amount, a.currency) - parseMajor(b.amount, a.currency), a.currency), currency: a.currency };
}

/**
 * 参考价（ADR 0069「B16 → A」）：订单币种的金额 × 参考汇率，四舍五入到客人币种的最小单位（整数和分数运算，不经浮点）。
 * 汇率不可用、币种不认识时为 null。只用于显示「≈」，实际按订单币种收款。
 */
export function referenceMoney(total: { amount: string; currency: string }, reference: { available: boolean; from: string; to: string; rate: string | null }): { amount: string; currency: string } | null {
  if (!reference.available || reference.rate === null || reference.from !== total.currency || !isCurrencyCode(total.currency) || !isCurrencyCode(reference.to)) return null;
  let rate;
  try {
    rate = rateToFraction(reference.rate);
  } catch {
    return null;
  }
  const from = BigInt(parseMajor(total.amount, total.currency));
  const scale = 10n ** BigInt(minorDigits(reference.to));
  const unscale = 10n ** BigInt(minorDigits(total.currency));
  const minor = roundFractionHalfAwayFromZero(from * rate.numerator * scale, rate.denominator * unscale);
  return { amount: formatMajor(Number(minor), reference.to), currency: reference.to };
}

/** 参考价下面的小字（ADR 0069 B16 中文原文），按界面语言 */
export function fxReferenceNote(lang: GuestLang = "zh"): string {
  return bookDisplayCopy("fxNote", lang);
}

export const FX_REFERENCE_NOTE = fxReferenceNote();

const REGION_CURRENCY: Readonly<Record<string, CurrencyCode>> = { CN: "CNY", HK: "HKD", MO: "HKD", TW: "TWD", KR: "KRW", JP: "JPY", US: "USD", TH: "THB", SG: "SGD" };
const LANGUAGE_CURRENCY: Readonly<Record<string, CurrencyCode>> = { zh: "CNY", ja: "JPY", ko: "KRW", th: "THB", en: "USD" };

/** 按浏览器的语言地区推断客人币种（只影响参考价）：先看地区（zh-HK → HKD），再看语言（ko → KRW），认不出来用美元。 */
export function guestCurrencyOf(languages: readonly string[]): CurrencyCode {
  for (const tag of languages) {
    const [language = "", ...rest] = tag.split("-");
    const region = rest.find((part) => /^[A-Za-z]{2}$/.test(part))?.toUpperCase();
    if (region !== undefined && REGION_CURRENCY[region] !== undefined) return REGION_CURRENCY[region];
    if (language.toLowerCase() === "zh" && rest.some((part) => part.toLowerCase() === "hant")) return "TWD";
    const byLanguage = LANGUAGE_CURRENCY[language.toLowerCase()];
    if (byLanguage !== undefined) return byLanguage;
  }
  return "USD";
}
