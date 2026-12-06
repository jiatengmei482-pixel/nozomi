/**
 * 官网（M3-05，ADR 0032）页面上的说法和小规则：客人看到的订单状态、报不出价的原因、「我已落地」什么时候能点、
 * 订单页地址里的令牌、城市当地的日期时间。文案用客人的说法（「付款」「用车时间」），不出现「供应商」「结算价」。
 * 预订页、订单页用到的说法按界面语言取（M11-04，ADR 0113，文字在 `book-display-texts.ts`、`order-display-texts.ts`）；`lang` 不传是中文，中文常量照旧导出。
 */
import type { FreeWaitBasis } from "../api/dispatch.ts";
import { BOOK_DISPLAY_TEXTS, type BookDisplayTextKey, bookDisplayCopy } from "./book-display-texts.ts";
import { dispatchedFreeWaitNote } from "./free-wait-display.ts";
import { type OrderDisplayTextKey, orderDisplayCopy } from "./order-display-texts.ts";
import { AREA_SURCHARGE_NOTE as DOMAIN_AREA_SURCHARGE_NOTE, CHARTER_ITINERARY_OVERAGE_TEXTS, areaSurchargeNote, CHARTER_OVERAGE_TEXTS, type ExtraChargeStatus, LANDING_RULES, type OrderChangeStatus, type OrderStatus, type PricingBasis, addDays, charterAllInclusiveFor, fixedPriceFeeNote, includedKmNote, isCurrencyCode, parseMajor, pricingBasisFeeNote, pricingBasisNote } from "@nozomi/domain";
import type { CancelTier } from "../api/order-money.ts";
import type { SiteCategory, SiteDirection, SiteOrder, SiteQuote, SiteUnavailableReason } from "../api/site.ts";
import type { BadgeSpec } from "../components/StatusBadge.tsx";
import type { GuestLang } from "./guest-lang.ts";

/** 预订页（M8-05 起是 M8-03 的四步新流程，ADR 0069 A5） */
export const SITE_HOME_PATH = "/book";
/**
 * 以前的预订地址（M8-05，ADR 0069 A5）：M8-03 起的新预订页 `/book/new`（以前的嵌入组件脚本、后端建预订草稿时给的链接、客人收藏的链接里还有）、旧下单页 `/book/checkout`。
 * 打开时转到 `SITE_HOME_PATH`，查询串、`#` 后面和路由 state 原样带过去（链接参数、`?draft=`、`?step=`、行程报价页带来的报价都照常）。
 */
export const SITE_LEGACY_BOOKING_PATHS = ["/book/new", "/book/checkout"] as const;
export const SITE_ORDER_PATH = "/book/order";
/** 多日行程报价页（M9T-09，ADR 0101 第十三节）：验收通过前不在任何导航里放入口，只能直接打开地址 */
export const SITE_TRIP_PATH = "/book/trip";

/**
 * 包车超出套餐的部分怎么收（M8-09：包车一口价全含之后，只有超出套餐的时长和公里另收）。
 * 按行程计价（`itinerary`，M9W-05，ADR 0089；M9P-04 改）：超公里已按预计行程算进价格，用时超出套餐或当天超出预计的部分另收。
 */
export function charterOverageNote(itinerary: boolean, lang: GuestLang = "zh"): string {
  return bookDisplayCopy("overageNote", lang, { overage: (itinerary ? CHARTER_ITINERARY_OVERAGE_TEXTS : CHARTER_OVERAGE_TEXTS)[lang] });
}

export const CHARTER_OVERAGE_NOTE = charterOverageNote(false);

/** 包车按行程计价的那一句（中文）。不按行程计价的包车照旧用 `CHARTER_OVERAGE_NOTE` */
export const CHARTER_ITINERARY_OVERAGE_NOTE = charterOverageNote(true);

/**
 * 订单页的「费用说明」（ADR 0070）：接送机、点对点写含所有费用；按里程计价（`pricing_basis = distance_only`）的不是一口价，
 * 换成 domain `pricingBasisFeeNote` 的说法（M6-08）；包车按下单时间——分界后下的写含所有费用、超出套餐另收，
 * 分界前下的是按「高速、停车另收」报的价，不写（返回 null）。按行程计价的包车写超公里已算进价格、用时超出套餐或当天超出预计的部分另收（M9W-05，M9P-04 改）。
 */
export function orderFeeNote(order: Pick<SiteOrder, "category" | "created_at"> & { pricing_basis?: PricingBasis | undefined; itinerary?: SiteOrder["itinerary"] | undefined }, lang: GuestLang = "zh"): string | null {
  if (order.category !== "charter") return pricingBasisFeeNote(order.pricing_basis, lang) ?? fixedPriceFeeNote("transfer", lang);
  // 按行程计价的包车（订单上有锁定的 itinerary，M9W-05）：超公里已算进价格，用时超出套餐或当天超出预计的部分另收（M9P-04 改）
  return charterAllInclusiveFor(new Date(order.created_at)) ? fixedPriceFeeNote("charter", lang, { itinerary: order.itinerary != null }) : null;
}

/** 一单要客人写哪几端的地址：接送机只写机场之外的那一端；点对点、包车两端（包车的下车点 M8-19 起必填，ADR 0073）。 */
export function addressEnds(category: SiteCategory, direction: SiteDirection | null): ("pickup" | "dropoff")[] {
  if (category === "point_to_point" || category === "charter") return ["pickup", "dropoff"];
  return direction === "pickup" ? ["dropoff"] : ["pickup"];
}

/** 已下的这一单有哪几端的地址：M8-19 之前下的包车单没有下车点，只有上车点（订单页、修改订单不显示下车地址）。 */
export function orderAddressEnds(order: Pick<SiteOrder, "category" | "direction" | "dropoff">): ("pickup" | "dropoff")[] {
  const ends = addressEnds(order.category, order.direction);
  return order.category === "charter" && order.dropoff === null ? ends.filter((end) => end !== "dropoff") : ends;
}

/** 报价含区域加价时的说明（ADR 0073 第四部分；规范 site-booking-v2.md 10.2）：只说已含，不写金额、不写是哪个区域。车型卡、车费、订单页「总价」下面和确认邮件同一来源（domain）。 */
export const AREA_SURCHARGE_NOTE = DOMAIN_AREA_SURCHARGE_NOTE;
export { areaSurchargeNote };

/**
 * 总价下面那一句计价说明（M8-30b，ADR 0080 第三部分）：包车含区域加价 →「含区域加价」；接送机、点对点按 `pricing_basis`
 * →「含里程费」/「按里程计价」（文字取 domain `pricingBasisNote`）；一口价、旧接口没有这一项 → null（不出现）。
 * 只说方式，不写计程的单价和金额（钱已含在总价里）。车型卡、右侧栏、核对页、订单页同一个函数。
 */
export function sitePriceBasisNote(price: { includes_area_surcharge?: boolean; pricing_basis?: PricingBasis }, lang: GuestLang = "zh"): string | null {
  if (price.includes_area_surcharge === true) return areaSurchargeNote(lang);
  return pricingBasisNote(price.pricing_basis, lang);
}

/** 报价、订单上的含公里数（对外价）：`over_km_per_km` 是 `{ amount, currency }` 的十进制写法 */
export interface SiteDistance {
  included_km: number;
  route_meters: number;
  over_km: number;
  over_km_per_km: { amount: string; currency: string };
}

/**
 * 含公里数那一句（M8-13，规范 site-booking-v2.md 10.3）：车型卡、右侧栏「车费」下面、订单页「公里数」都用这一句，和确认邮件同一个 domain 函数。
 * 没设含公里数（null / 旧接口没有这一项）返回 null；币种不认识、金额写法不对时也不写（不猜）。
 */
export function siteDistanceNote(distance: SiteDistance | null | undefined, lang: GuestLang = "zh"): string | null {
  if (distance === null || distance === undefined) return null;
  const { currency, amount } = distance.over_km_per_km;
  if (!isCurrencyCode(currency)) return null;
  let perKm: number;
  try {
    perKm = parseMajor(amount, currency);
  } catch {
    return null;
  }
  return includedKmNote({ includedKm: distance.included_km, routeMeters: distance.route_meters, overKm: distance.over_km, overKmPerKmMinor: perKm, currency }, lang);
}

/** 地址那一栏的名字：接送机、点对点都按上车 / 下车说。 */
export function addressLabel(end: "pickup" | "dropoff", lang: GuestLang = "zh"): string {
  return bookDisplayCopy(end === "pickup" ? "addressPickup" : "addressDropoff", lang);
}

export const ADDRESS_LABELS: Readonly<Record<"pickup" | "dropoff", string>> = { pickup: addressLabel("pickup"), dropoff: addressLabel("dropoff") };

/** 用车时间那两栏的名字：接机填的是航班的计划到达时间。 */
export function serviceTimeLabels(category: SiteCategory, direction: SiteDirection | null, lang: GuestLang = "zh"): { date: string; time: string; fact: string } {
  return category === "airport_transfer" && direction === "pickup"
    ? { date: bookDisplayCopy("timeArrivalDate", lang), time: bookDisplayCopy("timeArrivalTime", lang), fact: bookDisplayCopy("timeArrivalFact", lang) }
    : { date: bookDisplayCopy("timeDate", lang), time: bookDisplayCopy("timeTime", lang), fact: bookDisplayCopy("timeFact", lang) };
}

/**
 * 订单上的免费等待（订单页、供应商、司机）：最终锁定的分钟数；按航班锁定的接机后面注明按哪种航班（M9E-28）——
 * 航班类型未确认时注明「航班类型未确认，按国内线」。
 */
export function orderFreeWaitNote(basis: { flight_kind: "international" | "domestic" | null } | null | undefined, lang: GuestLang = "zh"): string | null {
  if (basis === null || basis === undefined) return null;
  return orderDisplayCopy(`freeWaitBasis.${basis.flight_kind ?? "unconfirmed"}`, lang);
}

/**
 * 订单页的免费等待一项：分钟数和起算点，按航班锁定的接机再注明航班类型（M9E-28）；派了司机以后写「按派单时的 X 航班锁定 N 分钟」
 * （2026-11-15 按推荐，审查建议 6：派单后客人改了航班类型，免费等待不变，不能让客人以为按新选的算）。
 */
export function orderFreeWaitText(order: { status: string; free_wait_minutes: number | null; category: SiteCategory; direction: SiteDirection | null; driver?: unknown; free_wait_basis?: FreeWaitBasis | null }, lang: GuestLang = "zh"): string {
  const text = freeWaitText(order.free_wait_minutes, order.category, order.direction, lang);
  const dispatched = !(order.status === "pending_payment" || order.status === "confirmed") || (order.driver ?? null) !== null;
  const note = dispatchedFreeWaitNote({ ...order, dispatched }, lang) ?? orderFreeWaitNote(order.free_wait_basis, lang);
  return note === null ? text : orderDisplayCopy("freeWaitWithNote", lang, { text, note });
}

/** 免费等待从什么时候算：只有接机从航班落地算。 */
export function freeWaitText(minutes: number | null, category: SiteCategory, direction: SiteDirection | null, lang: GuestLang = "zh"): string {
  if (minutes === null) return bookDisplayCopy("freeWaitUnlimited", lang);
  // 包车的免费等待是 0：从约定的开始时间起就计入包车时长（需求「免费等待与 no-show」表）
  if (category === "charter" && minutes === 0) return bookDisplayCopy("freeWaitCharter", lang);
  return bookDisplayCopy(category === "airport_transfer" && direction === "pickup" ? "freeWaitFromLanding" : "freeWaitFromPickup", lang, { minutes });
}

/** 包车套餐的说法：`8 小时，含 150 公里`；公里数不知道时只说时长。 */
export function packageText(hours: number, km: number | null, lang: GuestLang = "zh"): string {
  return km === null ? bookDisplayCopy("packageHours", lang, { hours }) : bookDisplayCopy("packageHoursKm", lang, { hours, km: countText(km) });
}

/** 订单页的地址：令牌在 `#` 后面，不会发给服务器、不进访问日志。 */
export function siteOrderUrl(token: string): string {
  return `${SITE_ORDER_PATH}#${token}`;
}

/** 地址里 `#` 后面的查看令牌；格式不对返回 null。 */
export function siteTokenFromHash(hash: string): string | null {
  const token = hash.replace(/^#/, "").trim();
  return /^nzo_[A-Za-z0-9_-]{43}$/.test(token) ? token : null;
}

const GUEST_STATUS_TONES: Readonly<Record<OrderStatus, BadgeSpec["tone"]>> = { pending_payment: "warning", confirmed: "success", assigned: "info", departed: "info", arrived: "info", in_service: "info", completed: "success", no_show_claimed: "warning", no_show: "neutral", cancelled: "neutral", rescue_pending: "warning", rescued: "info" };

/** 客人看到的订单状态：状态 = 颜色 + 文字；要客人去做事的（待付款）是提示色。按界面语言；原供应商那一行转给救援供应商后的状态（rescued）客人一般看不到，兜底写成已重新安排。 */
export function guestStatusBadge(status: OrderStatus, lang: GuestLang = "zh"): BadgeSpec {
  return { tone: GUEST_STATUS_TONES[status], label: orderDisplayCopy(`status.${status}`, lang) };
}

/** 中文的同一份（嵌入页、以前的写法） */
export const GUEST_STATUS_BADGES: Readonly<Record<OrderStatus, BadgeSpec>> = Object.fromEntries(Object.keys(GUEST_STATUS_TONES).map((status) => [status, guestStatusBadge(status as OrderStatus)])) as Record<OrderStatus, BadgeSpec>;

/** 时间线上每一步的说法（按界面语言）。 */
export function timelineName(status: OrderStatus, lang: GuestLang = "zh"): string {
  return orderDisplayCopy(`timeline.${status}`, lang);
}

export const TIMELINE_NAMES: Readonly<Record<OrderStatus, string>> = Object.fromEntries(Object.keys(GUEST_STATUS_TONES).map((status) => [status, timelineName(status as OrderStatus)])) as Record<OrderStatus, string>;

/** 客人看到的进度只有状态真的变了的那些行：改乘客信息等会写一条状态没变的流水（已确认 → 已确认），不能显示成又确认了一次。 */
export function visibleTimeline<T extends { from_status: string | null; to_status: string }>(timeline: readonly T[]): T[] {
  return timeline.filter((entry) => entry.from_status !== entry.to_status);
}

const GUEST_CANCEL_REASONS = ["PAYMENT_TIMEOUT", "PAYMENT_CANCELED", "GUEST_REQUEST", "CHANGE_NOT_CONFIRMED", "FLIGHT_CANCELLED", "FORCE_MAJEURE", "SUPPLIER_FAULT", "PLATFORM_FAULT"] as const;

/** 客人看到的取消原因（按界面语言）；不认识的原因为 null */
export function guestCancelReasonName(reason: string | null, lang: GuestLang = "zh"): string | null {
  return (GUEST_CANCEL_REASONS as readonly (string | null)[]).includes(reason) ? orderDisplayCopy(`cancelReason.${reason}` as OrderDisplayTextKey, lang) : null;
}

export const GUEST_CANCEL_REASON_NAMES: Readonly<Record<string, string>> = Object.fromEntries(GUEST_CANCEL_REASONS.map((reason) => [reason, orderDisplayCopy(`cancelReason.${reason}`)]));

/** 报不出价的原因：告诉客人可以怎么改（按界面语言）。行程超出单日工作时长那一条和超限提醒同一套文案（M9P-10，需求 charter-airport-packages-2026-11-14.md 第四节第 3 条）；
 * 其他原因（供应商没设价、停用、价格超限……）`NOT_AVAILABLE` 多半不是时间的问题，不让客人去换时间（M9W-10）。 */
export function unavailableReasonText(reason: SiteUnavailableReason, lang: GuestLang = "zh"): string {
  return bookDisplayCopy(`reason.${reason}` as BookDisplayTextKey, lang);
}

/** 中文的同一份（以前的写法） */
export const UNAVAILABLE_REASON_TEXT: Readonly<Record<SiteUnavailableReason, string>> = Object.fromEntries(
  Object.keys(BOOK_DISPLAY_TEXTS.zh)
    .filter((key) => key.startsWith("reason."))
    .map((key) => [key.slice("reason.".length), unavailableReasonText(key.slice("reason.".length) as SiteUnavailableReason)]),
) as Record<SiteUnavailableReason, string>;

const GUEST_LANDING_STATUSES: ReadonlySet<OrderStatus> = new Set(["confirmed", "assigned", "departed", "arrived"]);

export type LandingAvailability =
  | { kind: "not_applicable" }
  | { kind: "reported"; at: string }
  | { kind: "unpaid" }
  | { kind: "too_early"; opensAt: Date }
  | { kind: "closed" }
  | { kind: "open" };

/**
 * 「我已落地」现在能不能点（和后端同一条规则：接机单、付款后、接到客人之前；计划到达前 3 小时起）。
 * 后端是最终的判断，这里只决定按钮要不要出现、旁边写什么。
 */
export function landingAvailability(order: Pick<SiteOrder, "landing" | "status">, now: Date): LandingAvailability {
  const landing = order.landing;
  if (landing === null) return { kind: "not_applicable" };
  if (landing.guest_reported_at !== null) return { kind: "reported", at: landing.guest_reported_at };
  if (order.status === "pending_payment") return { kind: "unpaid" };
  if (!GUEST_LANDING_STATUSES.has(order.status)) return { kind: "closed" };
  const opensAt = new Date(new Date(landing.scheduled_at).getTime() - LANDING_RULES.earliestHoursBeforeScheduled * 3_600_000);
  return now.getTime() < opensAt.getTime() ? { kind: "too_early", opensAt } : { kind: "open" };
}

/** 某个时刻在城市当地的 `YYYY-MM-DDTHH:mm`。 */
export function localDateTimeIn(timeZone: string, at: Date): string {
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat("en-CA", { timeZone, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23" })
      .formatToParts(at)
      .map((part) => [part.type, part.value]),
  );
  return `${parts["year"]}-${parts["month"]}-${parts["day"]}T${parts["hour"]}:${parts["minute"]}`;
}

/** 询价表单默认的用车日期：城市当地的明天。 */
export function defaultServiceDate(timeZone: string, now: Date): string {
  return addDays(localDateTimeIn(timeZone, now).slice(0, 10), 1);
}

/** 千分位的整数：`2` → `2`，`12000` → `12,000`。 */
export function countText(value: number): string {
  return String(value).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
}

/** 新的幂等键：每次「提交」一个，网络失败重试用同一个。 */
export function newIdempotencyKey(): string {
  return crypto.randomUUID();
}

const GUEST_EXTRA_STATUS_TONES: Readonly<Record<ExtraChargeStatus, BadgeSpec["tone"]>> = { in_window: "warning", review: "info", disputed: "info", approved: "info", charging: "info", charged: "neutral", charge_failed: "danger", rejected: "success", withdrawn: "neutral" };

/** 客人看到的事后加收状态（按界面语言）。 */
export function guestExtraStatusBadge(status: ExtraChargeStatus, lang: GuestLang = "zh"): BadgeSpec {
  return { tone: GUEST_EXTRA_STATUS_TONES[status], label: orderDisplayCopy(`extraStatus.${status}`, lang) };
}

export const GUEST_EXTRA_STATUS_BADGES: Readonly<Record<ExtraChargeStatus, BadgeSpec>> = Object.fromEntries(Object.keys(GUEST_EXTRA_STATUS_TONES).map((status) => [status, guestExtraStatusBadge(status as ExtraChargeStatus)])) as Record<ExtraChargeStatus, BadgeSpec>;

const GUEST_CHANGE_STATUS_TONES: Readonly<Record<OrderChangeStatus, BadgeSpec["tone"]>> = { awaiting_payment: "info", pending_confirmation: "warning", adjusting: "info", applied: "success", rejected: "neutral", expired: "neutral", failed: "danger", cancelled: "neutral" };

/** 客人看到的改单状态（按界面语言）。 */
export function guestChangeStatusBadge(status: OrderChangeStatus, lang: GuestLang = "zh"): BadgeSpec {
  return { tone: GUEST_CHANGE_STATUS_TONES[status], label: orderDisplayCopy(`changeStatus.${status}`, lang) };
}

export const GUEST_CHANGE_STATUS_BADGES: Readonly<Record<OrderChangeStatus, BadgeSpec>> = Object.fromEntries(Object.keys(GUEST_CHANGE_STATUS_TONES).map((status) => [status, guestChangeStatusBadge(status as OrderChangeStatus)])) as Record<OrderChangeStatus, BadgeSpec>;

/** 基点写成百分数（只用于显示，整数运算）：`5000` → `50%`，`1250` → `12.5%`。 */
function percentOfBp(bp: number): string {
  const whole = Math.trunc(bp / 100);
  const rest = String(bp % 100).padStart(2, "0").replace(/0+$/, "");
  return `${whole}${rest === "" ? "" : `.${rest}`}%`;
}

/**
 * 客人看的取消政策（pages/site-booking.md 第 11 节 F7）：不用 ≥ < 符号、不说「扣 100%」。
 * 「用车前 48 小时以上取消免费；24–48 小时内取消收 50%；24 小时内取消收全额」。每档是「离用车不少于 N 小时」，后一档的上限是前一档的下限。
 * 按界面语言（`lang`，M11-04；说法在 `book-display-texts.ts`），不传是中文。
 */
export function guestCancelPolicyText(tiers: readonly CancelTier[], lang: GuestLang = "zh"): string {
  return tiers
    .map((tier, index) => {
      const upper = index === 0 ? null : (tiers[index - 1] as CancelTier).min_hours_before;
      const when =
        upper === null
          ? tier.min_hours_before === 0
            ? bookDisplayCopy("cancelAnyTime", lang)
            : bookDisplayCopy("cancelBefore", lang, { hours: tier.min_hours_before })
          : tier.min_hours_before === 0
            ? bookDisplayCopy("cancelWithin", lang, { hours: upper })
            : bookDisplayCopy("cancelBetween", lang, { from: tier.min_hours_before, to: upper });
      const fee = tier.fee_bp === 0 ? bookDisplayCopy("cancelFree", lang) : tier.fee_bp >= 10_000 ? bookDisplayCopy("cancelFull", lang) : bookDisplayCopy("cancelPercent", lang, { percent: percentOfBp(tier.fee_bp) });
      return bookDisplayCopy("cancelTier", lang, { when, fee });
    })
    .join(bookDisplayCopy("cancelSeparator", lang));
}

/**
 * 客人看的日期时间按界面语言写（M11-04，ADR 0113）。`{y}` 年、`{m}` 月（数字）、`{mon}` 月（英文缩写）、`{d}` 日、`{w}` 星期、`{t}` 时:分。
 * 中文「10月26日（周一）17:45」，日文「10月26日(月) 17:45」，英文「Mon, Oct 26, 17:45」；不在当地今年的带上年份。
 */
export const GUEST_DATE_TEXTS: Readonly<Record<GuestLang, { thisYear: string; otherYear: string; weekdays: readonly string[] }>> = {
  zh: { thisYear: "{m}月{d}日（{w}）{t}", otherYear: "{y}年{m}月{d}日（{w}）{t}", weekdays: ["周日", "周一", "周二", "周三", "周四", "周五", "周六"] },
  ja: { thisYear: "{m}月{d}日({w}) {t}", otherYear: "{y}年{m}月{d}日({w}) {t}", weekdays: ["日", "月", "火", "水", "木", "金", "土"] },
  en: { thisYear: "{w}, {mon} {d}, {t}", otherYear: "{w}, {mon} {d}, {y}, {t}", weekdays: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"] },
};
const EN_MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"] as const;

/** 客人看的日期时间（F8）：城市当地的 `YYYY-MM-DDTHH:mm` 按 `GUEST_DATE_TEXTS` 写。「当地时间」由调用处写在前面或后面。 */
export function guestLocalText(local: string, timeZone: string, now: Date, lang: GuestLang = "zh"): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}:\d{2})/.exec(local);
  if (match === null) return local;
  const [, year = "", month = "", day = "", time = ""] = match;
  const formats = GUEST_DATE_TEXTS[lang];
  const values: Readonly<Record<string, string>> = {
    y: year,
    m: String(Number(month)),
    mon: EN_MONTHS[Number(month) - 1] ?? month,
    d: String(Number(day)),
    w: formats.weekdays[new Date(Date.UTC(Number(year), Number(month) - 1, Number(day))).getUTCDay()] ?? "",
    t: time,
  };
  const template = year === localDateTimeIn(timeZone, now).slice(0, 4) ? formats.thisYear : formats.otherYear;
  return template.replace(/\{(\w+)\}/g, (whole, name: string) => values[name] ?? whole);
}

/** 某个时刻在城市当地的客人说法（见 guestLocalText）；没有时刻时写「—」。 */
export function guestInstantText(iso: string | null, timeZone: string, now: Date, lang: GuestLang = "zh"): string {
  if (iso === null) return "—";
  const at = new Date(iso);
  return Number.isNaN(at.getTime()) ? "—" : guestLocalText(localDateTimeIn(timeZone, at), timeZone, now, lang);
}

/** 十进制金额字符串按数值比较（不经浮点）：小数位补齐后当整数比。 */
function compareDecimal(a: string, b: string): number {
  const [aWhole = "0", aFraction = ""] = a.split(".");
  const [bWhole = "0", bFraction = ""] = b.split(".");
  const digits = Math.max(aFraction.length, bFraction.length);
  const diff = BigInt(`${aWhole}${aFraction.padEnd(digits, "0")}`) - BigInt(`${bWhole}${bFraction.padEnd(digits, "0")}`);
  return diff < 0n ? -1 : diff > 0n ? 1 : 0;
}

/** 报价按总价从低到高（F6）；同价保持接口的顺序。同一次询价的报价是同一个币种。 */
export function quotesByTotal(quotes: readonly SiteQuote[]): SiteQuote[] {
  return [...quotes].sort((a, b) => compareDecimal(a.price.total.amount, b.price.total.amount));
}

/** 订单页上的区块（F1）：默认的先后顺序。 */
export const ORDER_SECTION_ORDER = ["trip", "timeline", "driver", "landing", "charges", "change", "cancel", "feedback", "help"] as const;
export type OrderSectionKey = "payment" | (typeof ORDER_SECTION_ORDER)[number];

/**
 * 客人进来要做的那件事（pages/site-booking.md 5.1）：待付款 → 付款；「我已落地」能点 → 航班落地；有还在异议期内的服务后费用 → 服务后的费用；其他 → 行程。
 */
export function primaryOrderSection(order: Pick<SiteOrder, "status" | "landing" | "extra_charges">, now: Date): OrderSectionKey {
  if (order.status === "pending_payment") return "payment";
  if (landingAvailability(order, now).kind === "open") return "landing";
  if (order.extra_charges.some((charge) => charge.dispute_open)) return "charges";
  return "trip";
}

/** 区块的先后：排第一的那块放最前，其余按默认顺序。付款区块只在待付款时有，总在第一。 */
export function orderSectionSequence(primary: OrderSectionKey): OrderSectionKey[] {
  return [primary, ...ORDER_SECTION_ORDER.filter((key) => key !== primary)];
}

// ---- 投诉和反馈（M4-03） ----

const GUEST_TICKET_TYPES = ["complaint", "order_change", "lost_and_found", "other"] as const;
const knownTicketType = (type: string): type is (typeof GUEST_TICKET_TYPES)[number] => (GUEST_TICKET_TYPES as readonly string[]).includes(type);

/** 客人能提的几类，用客人的说法（按界面语言）；不认识的类型为 null。 */
export function guestTicketTypeName(type: string, lang: GuestLang = "zh"): string | null {
  return knownTicketType(type) ? orderDisplayCopy(`ticketType.${type}`, lang) : null;
}

/** 每一类下面的说明（按界面语言）；不认识的类型为 null。 */
export function guestTicketTypeHint(type: string, lang: GuestLang = "zh"): string | null {
  return knownTicketType(type) ? orderDisplayCopy(`ticketHint.${type}`, lang) : null;
}

export const GUEST_TICKET_TYPE_NAMES: Readonly<Record<string, string>> = Object.fromEntries(GUEST_TICKET_TYPES.map((type) => [type, orderDisplayCopy(`ticketType.${type}`)]));
export const GUEST_TICKET_TYPE_HINTS: Readonly<Record<string, string>> = Object.fromEntries(GUEST_TICKET_TYPES.map((type) => [type, orderDisplayCopy(`ticketHint.${type}`)]));

/** 客人看到的处理状态：没有结论的都是「处理中」，有结论的「已有结果」，关闭的「已结束」。 */
export function guestTicketBadge(status: string, lang: GuestLang = "zh"): BadgeSpec {
  if (status === "decided") return { tone: "success", label: orderDisplayCopy("ticketDecided", lang) };
  if (status === "closed") return { tone: "neutral", label: orderDisplayCopy("ticketClosed", lang) };
  return { tone: "info", label: orderDisplayCopy("ticketOpen", lang) };
}

/** 结论的客人说法。 */
export function guestTicketOutcome(type: string, outcome: string | null, lang: GuestLang = "zh"): string | null {
  if (outcome === null) return null;
  if (type === "complaint") return outcome === "upheld" ? orderDisplayCopy("ticketUpheld", lang) : outcome === "rejected" ? orderDisplayCopy("ticketRejected", lang) : null;
  return outcome === "resolved" ? orderDisplayCopy("ticketResolved", lang) : null;
}
