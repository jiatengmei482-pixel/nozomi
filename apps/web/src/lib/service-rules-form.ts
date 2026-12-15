/**
 * ② 服务规则的表单模型（docs/design/pages/tenant-products.md 第 5 节）：页面上是用户敲的字，接口要的是整理好的值。
 * 这里把一份表单读成「接口的请求体 + @nozomi/domain 的规则对象 + 写错了的地方」。
 * 范围、上限、缺什么都问 @nozomi/domain（serviceRuleIssues / serviceRuleMissing）；这里只多管「字敲得不成样子」和「填了一半」。
 */
import { documentConsoleLang } from "./console-lang.ts";
import { DEFAULT_CHARTER_ITINERARY, DRIVER_LANGUAGES, type FreeWaitItem, type NightChargeUnit, PRICE_LIMITS, PRODUCT_LIMITS, type RuleIssue, type ServiceCategory, type ServiceRuleContext, type ServiceRules, fixedFreeWaitIssues, fixedFreeWaitMinutes, freeWaitItems, normalizeDailyWindow, serviceRuleIssues } from "@nozomi/domain";
import type { CharterItineraryBody, DailyWindowBody, FreeWaitBody, ServiceRulesBody } from "../api/products.ts";
import { LANGUAGE_NAMES, amountText, readAmount } from "./product-display.ts";
import { tidyDate, tidyTime } from "./time-input.ts";

/** 供应商后台选 English 时的文案（M13-10）。 */
const tx = (zh: string, en: string): string => (documentConsoleLang() === "en" ? en : zh);

export interface TierRow {
  hours: string;
  amount: string;
}
export interface WaitField {
  mode: "limited" | "unlimited";
  minutes: string;
}
export interface AddonField {
  enabled: boolean;
  price: string;
  firstFree: boolean;
}
export interface LanguageRow {
  language: string;
  price: string;
}

/**
 * 包车按行程计价的配置（M9P-04，ADR 0091 第二节、0093 第二节第 4 小节）：经停点默认占用、整单缓冲（分钟，空着 = 0）、
 * 最低套餐（小时，空着 = 不限）、下车点行程加价开关；超限提醒线（M9P-10：预计用时分钟、全程公里，空着 = 默认 720 / 360）。在线下单上限页面上不改（不提交，保留原值）。
 */
export interface ItineraryField {
  dropoffSurcharge: boolean;
  /** 经停顺序建议（M9P-20 P2，ADR 0096 第六节）：默认开 */
  suggestStopOrder: boolean;
  stopOccupancy: string;
  buffer: string;
  minPackage: string;
  warnMinutes: string;
  warnKm: string;
}

export interface RulesForm {
  saleMode: "any" | "range";
  saleFrom: string;
  saleTo: string;
  allDay: boolean;
  serviceStart: string;
  serviceEnd: string;
  leadTime: string;
  note: string;
  urgent: boolean;
  quota: string;
  tiers: TierRow[];
  night: boolean;
  nightStart: string;
  nightEnd: string;
  nightUnit: NightChargeUnit | null;
  nightAmount: string;
  wait: Record<FreeWaitItem, WaitField>;
  addons: Record<string, AddonField>;
  languages: LanguageRow[];
  /** 只有包车有；别的品类为 null（不提交这一项） */
  itinerary: ItineraryField | null;
}

export interface RulesFormContext extends ServiceRuleContext {
  currency: string | null;
  minimums: Record<FreeWaitItem, number | null>;
  /** 平台目录里现在能勾的附加服务（编号 → 名称）；只用来写出错文字 */
  addonNames: Readonly<Record<string, string>>;
  /** 哪些附加服务可以设「第一个免费」（只有按个计费的）；目录里没有的不在这里，原样保留它的值，由保存去报 */
  firstFreeAllowed?: Readonly<Record<string, boolean>>;
}

export interface RulesProblem {
  text: string;
  /** 页面上元素的 id */
  target: string;
}

export interface RulesReading {
  body: ServiceRulesBody;
  rules: ServiceRules;
  problems: RulesProblem[];
}

const DEFAULT_NIGHT_UNIT: Readonly<Record<ServiceCategory, NightChargeUnit>> = { airport_transfer: "per_order", point_to_point: "per_order", charter: "per_hour" };

export function defaultNightUnit(category: ServiceCategory): NightChargeUnit {
  return DEFAULT_NIGHT_UNIT[category];
}

/** 接口读到的规则 → 表单。从没保存过的免费等待预先填成「等 平台规定的最少分钟数」（保存这一步时才真的存下来）。 */
export function formFromRules(body: ServiceRulesBody, context: Pick<RulesFormContext, "currency" | "category" | "minimums" | "firstFreeAllowed"> & { pickupPlace?: RulesFormContext["pickupPlace"] | undefined }): RulesForm {
  const { booking, urgent, night } = body;
  const allDay = booking.service_time?.start === "00:00" && booking.service_time.end === "24:00";
  const fixed = fixedFreeWaitMinutes(context.category);
  const wait = (item: FreeWaitItem): WaitField => {
    // 平台固定的（包车 0）：不管以前存的是什么，表单里都是固定值，保存时就改成它
    if (fixed !== null) return { mode: "limited", minutes: String(fixed) };
    const saved = body.free_wait[item];
    // 机场接机由平台按航班统一定（M9E-31）、页面只读：以前存的不到平台最少值的，表单里补到最少值，免得保存被一个看不到的输入框挡住
    const minimum = context.minimums[item];
    const airportPickup = item === "pickup" && context.category === "airport_transfer" && context.pickupPlace?.type !== "station";
    if (airportPickup && saved !== null && saved.mode === "limited" && minimum !== null && saved.minutes < minimum) return { mode: "limited", minutes: String(minimum) };
    if (saved === null) return { mode: "limited", minutes: context.minimums[item] === null ? "" : String(context.minimums[item]) };
    return saved.mode === "unlimited" ? { mode: "unlimited", minutes: context.minimums[item] === null ? "" : String(context.minimums[item]) } : { mode: "limited", minutes: String(saved.minutes) };
  };
  return {
    saleMode: booking.sale_from !== null || booking.sale_to !== null ? "range" : "any",
    saleFrom: booking.sale_from ?? "",
    saleTo: booking.sale_to ?? "",
    allDay,
    serviceStart: allDay ? "" : (booking.service_time?.start ?? ""),
    serviceEnd: allDay ? "" : (booking.service_time?.end ?? ""),
    leadTime: booking.lead_time_hours === null ? "" : String(booking.lead_time_hours),
    note: booking.note ?? "",
    urgent: urgent.enabled,
    quota: urgent.daily_quota === null ? "" : String(urgent.daily_quota),
    tiers: urgent.tiers.map((tier) => ({ hours: String(tier.within_hours), amount: amountText(tier.surcharge, context.currency) })),
    night: night.enabled,
    nightStart: night.window?.start ?? "",
    nightEnd: night.window?.end ?? "",
    nightUnit: night.charge_unit ?? (night.enabled ? null : defaultNightUnit(context.category)),
    nightAmount: night.amount === null ? "" : amountText(night.amount, context.currency),
    wait: { pickup: wait("pickup"), dropoff: wait("dropoff"), general: wait("general") },
    addons: Object.fromEntries(body.addons.filter((addon) => addon.enabled).map((addon) => [addon.addon_id, { enabled: true, price: amountText(addon.unit_price, context.currency), firstFree: addon.first_free && context.firstFreeAllowed?.[addon.addon_id] !== false }])),
    languages: body.driver_languages.map((entry) => ({ language: entry.language, price: amountText(entry.unit_price, context.currency) })),
    itinerary: context.category === "charter" ? itineraryField(body.charter_itinerary) : null,
  };
}

/**
 * 读回来的包车行程配置 → 表单。分钟数是 0（没设过，或设成了 0）时输入框空着，灰字占位写建议值——不预填建议值（ADR 0091 第二节第 1 小节）；
 * 最低套餐不限时空着；开关没设过是开。
 */
function itineraryField(body: CharterItineraryBody | undefined): ItineraryField {
  const minutes = (value: number | undefined): string => (value === undefined || value === 0 ? "" : String(value));
  return {
    dropoffSurcharge: body?.dropoff_itinerary_surcharge ?? true,
    suggestStopOrder: body?.suggest_stop_order ?? true,
    stopOccupancy: minutes(body?.stop_occupancy_minutes),
    buffer: minutes(body?.buffer_minutes),
    minPackage: body?.min_package_hours === null || body?.min_package_hours === undefined ? "" : String(body.min_package_hours),
    warnMinutes: String(body?.warn_minutes ?? DEFAULT_CHARTER_ITINERARY.warnMinutes),
    warnKm: String(body?.warn_km ?? DEFAULT_CHARTER_ITINERARY.warnKm),
  };
}

const INTEGER = /^\d+$/;
/** 数字输入框里的字整理成半角、去掉千分位：读回来的话和提交用的是同一个值。 */
export const tidyNumber = (text: string): string => text.trim().replace(/[０-９]/g, (char) => String.fromCharCode(char.charCodeAt(0) - 0xfee0)).replace(/,/g, "");

/** 一个时段的两格 → 值；填了一半、认不出来、开始结束相同都算写错。两格都空 = 没填。 */
function readWindow(start: string, end: string, ids: [string, string], label: string, example: string, sameText: string, problems: RulesProblem[]): DailyWindowBody | null {
  if (start.trim() === "" && end.trim() === "") return null;
  const from = tidyTime(start);
  const to = tidyTime(end);
  if (from === null) problems.push({ text: tx(`${label}：${start.trim() === "" ? `请填时间，例如 ${example}` : "请填 00:00 到 23:59 之间的时间"}`, `${label}: ${start.trim() === "" ? \`enter a time, e.g. ${example}\` : "enter a time from 00:00 to 23:59"}`), target: ids[0] });
  if (to === null) problems.push({ text: tx(`${label}：${end.trim() === "" ? `请填时间，例如 ${example}` : "请填 00:00 到 23:59 之间的时间"}`, `${label}: ${end.trim() === "" ? \`enter a time, e.g. ${example}\` : "enter a time from 00:00 to 23:59"}`), target: ids[1] });
  if (from === null || to === null) return null;
  if (from === to) {
    problems.push({ text: `${label}：${sameText}`, target: ids[1] });
    return null;
  }
  // 结束在午夜只留一种写法（和后端存的一样）：08:00–24:00 写成 08:00–00:00
  return normalizeDailyWindow({ start: from, end: to });
}

const camelWindow = (window: DailyWindowBody | null): { start: string; end: string } | null => (window === null ? null : { start: window.start, end: window.end });

/** 域里的问题落在页面的哪个元素上。 */
export function rulePathTarget(path: string): string {
  const index = /\/(\d+)/.exec(path)?.[1] ?? "0";
  if (path.startsWith("/booking/sale_from")) return "sale-from";
  if (path.startsWith("/booking/sale_to")) return "sale-to";
  if (path.startsWith("/booking/service_time")) return "service-time-start";
  if (path.startsWith("/booking/lead_time_hours")) return "lead-time-input";
  if (path.startsWith("/booking/note")) return "note";
  if (path.startsWith("/urgent/daily_quota")) return "urgent-quota";
  if (path.startsWith("/urgent/tiers/")) return path.endsWith("surcharge") ? `tier-${index}-amount` : `tier-${index}-hours`;
  if (path.startsWith("/urgent")) return "urgent-toggle";
  if (path.startsWith("/night/window")) return "night-start";
  if (path.startsWith("/night/amount")) return "night-amount";
  if (path.startsWith("/night")) return "night-toggle";
  const wait = /^\/free_wait\/(pickup|dropoff|general)/.exec(path);
  if (wait) return `wait-${wait[1]}-minutes`;
  if (path.startsWith("/addons")) return "addons";
  if (path.startsWith("/driver_languages/")) return path.endsWith("unit_price") ? `language-${index}-price` : `language-${index}-select`;
  if (path.startsWith("/charter_itinerary/stop_occupancy_minutes")) return "itinerary-stop-occupancy";
  if (path.startsWith("/charter_itinerary/buffer_minutes")) return "itinerary-buffer";
  if (path.startsWith("/charter_itinerary/min_package_hours")) return "itinerary-min-package";
  if (path.startsWith("/charter_itinerary/warn_minutes")) return "itinerary-warn-minutes";
  if (path.startsWith("/charter_itinerary/warn_km")) return "itinerary-warn-km";
  if (path.startsWith("/charter_itinerary")) return "itinerary-dropoff";
  return "service-time-start";
}

/** 读一遍表单。`problems` 是「写错了的」（含填了一半的）；没填的不在里面。 */
export function readRulesForm(form: RulesForm, context: RulesFormContext): RulesReading {
  const problems: RulesProblem[] = [];
  const amount = (text: string, target: string, label: string): number | null => {
    const result = readAmount(text, context.currency);
    if (result.ok) return result.minor;
    problems.push({ text: `${label}：${result.message}`, target });
    return null;
  };

  // 预订规则
  let saleFrom: string | null = null;
  let saleTo: string | null = null;
  if (form.saleMode === "range") {
    for (const [text, target, assign] of [
      [form.saleFrom, "sale-from", (value: string) => (saleFrom = value)],
      [form.saleTo, "sale-to", (value: string) => (saleTo = value)],
    ] as const) {
      if (text.trim() === "") continue;
      const date = tidyDate(text);
      if (date === null) problems.push({ text: tx("下单有效期：这不是一个日期，请按 2026-10-08 的格式填写", "Booking period: not a date; use the format 2026-10-08"), target });
      else assign(date);
    }
    if (saleFrom !== null && saleTo !== null && saleFrom > saleTo) {
      problems.push({ text: tx("下单有效期：结束日期不能早于开始日期", "Booking period: the end date can't be earlier than the start date"), target: "sale-to" });
      saleTo = null;
    }
  }
  const serviceTime = form.allDay ? { start: "00:00", end: "24:00" } : readWindow(form.serviceStart, form.serviceEnd, ["service-time-start", "service-time-end"], tx("服务时间", "Service hours"), "08:00", tx("开始和结束不能相同。全天都接单请勾「全天 24 小时」", "Start and end can't be the same. To accept orders all day, check “24 hours”"), problems);
  let leadTime: number | null = null;
  const leadText = tidyNumber(form.leadTime);
  if (leadText !== "") {
    if (INTEGER.test(leadText) && Number(leadText) <= PRODUCT_LIMITS.maxLeadTimeHours) leadTime = Number(leadText);
    else problems.push({ text: tx(`提前预订时长：请填 0 到 ${PRODUCT_LIMITS.maxLeadTimeHours} 之间的整数`, `Booking lead time: enter a whole number from 0 to ${PRODUCT_LIMITS.maxLeadTimeHours}`), target: "lead-time-input" });
  }
  const note = form.note.trim() === "" ? null : form.note.trim();
  if (note !== null && note.length > PRODUCT_LIMITS.maxNoteLength) problems.push({ text: tx(`备注最多 ${PRODUCT_LIMITS.maxNoteLength} 个字`, `Notes can have at most ${PRODUCT_LIMITS.maxNoteLength} characters`), target: "note" });

  // 加急预订：没勾就整块清掉
  let quota: number | null = null;
  const tiers: { within_hours: number; surcharge: number }[] = [];
  if (form.urgent) {
    const quotaText = tidyNumber(form.quota);
    if (quotaText === "0") problems.push({ text: tx("每日加急库存：要停掉加急，请取消勾选「允许加急预订」", "Daily urgent quota: to stop urgent bookings, uncheck “Allow urgent bookings”"), target: "urgent-quota" });
    else if (quotaText !== "") {
      if (INTEGER.test(quotaText) && Number(quotaText) <= PRODUCT_LIMITS.maxUrgentDailyQuota) quota = Number(quotaText);
      else problems.push({ text: tx(`每日加急库存：请填 1 到 ${PRODUCT_LIMITS.maxUrgentDailyQuota.toLocaleString("en-US")} 之间的整数，或留空表示不限`, `Daily urgent quota: enter a whole number from 1 to ${PRODUCT_LIMITS.maxUrgentDailyQuota.toLocaleString("en-US")}, or leave empty for unlimited`), target: "urgent-quota" });
    }
    const limit = leadTime ?? PRODUCT_LIMITS.maxLeadTimeHours;
    const seen = new Map<number, number>();
    form.tiers.forEach((row, index) => {
      const label = tx(`加急阶梯第 ${index + 1} 档`, `Urgent tier ${index + 1}`);
      const hoursText = tidyNumber(row.hours);
      if (hoursText === "" && row.amount.trim() === "") return;
      let hours: number | null = null;
      if (hoursText === "") problems.push({ text: tx(`${label}：请填写小时数`, `${label}: enter the hours`), target: `tier-${index}-hours` });
      else if (!INTEGER.test(hoursText) || Number(hoursText) < 1 || Number(hoursText) > limit) problems.push({ text: limit < 1 ? tx(`${label}：提前预订时长是 0 小时时没有「来不及」的单。请关掉加急，或把提前预订时长改成至少 1 小时`, `${label}: with a booking lead time of 0 hours there are no “too late” orders. Turn urgent off, or set the lead time to at least 1 hour`) : leadTime === null ? tx(`${label}：请填 1 到 ${limit} 之间的整数`, `${label}: enter a whole number from 1 to ${limit}`) : tx(`${label}：提前不足的小时数不能超过提前预订时长（现在是 ${limit} 小时），请填 1 到 ${limit}；要把更早下的单也算加急，先把提前预订时长改大`, `${label}: the hours can't exceed the booking lead time (now ${limit} hours); enter 1 to ${limit}. To count earlier orders as urgent too, increase the lead time first`), target: `tier-${index}-hours` });
      else if (seen.has(Number(hoursText))) problems.push({ text: tx(`第 ${(seen.get(Number(hoursText)) ?? 0) + 1} 档和第 ${index + 1} 档的小时数相同`, `Tiers ${(seen.get(Number(hoursText)) ?? 0) + 1} and ${index + 1} have the same hours`), target: `tier-${index}-hours` });
      else {
        hours = Number(hoursText);
        seen.set(hours, index);
      }
      const surcharge = row.amount.trim() === "" ? null : amount(row.amount, `tier-${index}-amount`, label);
      if (row.amount.trim() === "") problems.push({ text: tx(`${label}：请填写加收的金额，不加收请填 0`, `${label}: enter the surcharge amount; enter 0 for none`), target: `tier-${index}-amount` });
      if (hours !== null && surcharge !== null) tiers.push({ within_hours: hours, surcharge });
    });
    tiers.sort((x, y) => y.within_hours - x.within_hours);
  }

  // 夜间加价
  let nightWindow: DailyWindowBody | null = null;
  let nightAmount: number | null = null;
  if (form.night) {
    nightWindow = readWindow(form.nightStart, form.nightEnd, ["night-start", "night-end"], tx("夜间时段", "Night window"), "22:00", tx("开始和结束不能相同", "Start and end can't be the same"), problems);
    if (form.nightAmount.trim() !== "") nightAmount = amount(form.nightAmount, "night-amount", tx("夜间加价的金额", "Night surcharge amount"));
  }

  // 免费等待：只有这个品类该填的几项
  const items = freeWaitItems(context.category);
  const wait = (item: FreeWaitItem): FreeWaitBody | null => {
    if (!items.includes(item)) return null;
    const fixed = fixedFreeWaitMinutes(context.category);
    if (fixed !== null) return { mode: "limited", minutes: fixed };
    const field = form.wait[item];
    if (field.mode === "unlimited") return { mode: "unlimited" };
    const minimum = context.minimums[item] ?? 0;
    const text = tidyNumber(field.minutes);
    if (INTEGER.test(text) && Number(text) >= minimum && Number(text) <= PRODUCT_LIMITS.maxFreeWaitMinutes) return { mode: "limited", minutes: Number(text) };
    problems.push({ text: tx(`免费等待：${INTEGER.test(text) && Number(text) < minimum ? `不能少于平台规定的 ${minimum} 分钟` : `请填 ${minimum} 到 1,440 之间的整数`}`, `Free waiting: ${INTEGER.test(text) && Number(text) < minimum ? \`can't be less than the platform minimum of ${minimum} minutes\` : \`enter a whole number from ${minimum} to 1,440\`}`), target: `wait-${item}-minutes` });
    return null;
  };
  const freeWait = { pickup: wait("pickup"), dropoff: wait("dropoff"), general: wait("general") };

  // 附加服务：只带勾选了的；勾了就必须有单价
  const addons: ServiceRulesBody["addons"] = [];
  for (const [id, field] of Object.entries(form.addons)) {
    if (!field.enabled) continue;
    const label = tx(`附加服务「${context.addonNames[id] ?? ""}」`, `Extra “${context.addonNames[id] ?? ""}”`);
    if (field.price.trim() === "") {
      problems.push({ text: tx(`${label}：请填单价，免费提供请填 0`, `${label}: enter a price; enter 0 for free`), target: `addon-${id}-price` });
      continue;
    }
    const price = amount(field.price, `addon-${id}-price`, label);
    if (price !== null) addons.push({ addon_id: id, enabled: true, unit_price: price, first_free: field.firstFree && price > 0 && context.firstFreeAllowed?.[id] !== false });
  }

  // 司机语言
  const languages: ServiceRulesBody["driver_languages"] = [];
  const usedLanguages = new Map<string, number>();
  form.languages.forEach((row, index) => {
    if (row.language === "" && row.price.trim() === "") return;
    const name = (LANGUAGE_NAMES as Record<string, string>)[row.language] ?? row.language;
    if (row.language === "") problems.push({ text: tx(`司机语言第 ${index + 1} 行：请选择语言`, `Driver language row ${index + 1}: choose a language`), target: `language-${index}-select` });
    else if (usedLanguages.has(row.language)) problems.push({ text: tx(`司机语言：${name}已经在第 ${(usedLanguages.get(row.language) ?? 0) + 1} 行了`, `Driver languages: ${name} is already in row ${(usedLanguages.get(row.language) ?? 0) + 1}`), target: `language-${index}-select` });
    else usedLanguages.set(row.language, index);
    if (row.price.trim() === "") return void problems.push({ text: tx(`司机语言第 ${index + 1} 行：请填单价，免费提供请填 0`, `Driver language row ${index + 1}: enter a price; enter 0 for free`), target: `language-${index}-price` });
    const price = amount(row.price, `language-${index}-price`, tx(`司机语言第 ${index + 1} 行`, `Driver language row ${index + 1}`));
    if (price !== null && row.language !== "" && usedLanguages.get(row.language) === index) languages.push({ language: row.language, unit_price: price });
  });

  // 包车按行程计价的配置：分钟数空着 = 0，最低套餐空着 = 不限
  let itinerary: Required<Omit<CharterItineraryBody, "max_online_minutes">> | null = null;
  if (form.itinerary !== null) {
    const minutes = (text: string, max: number, target: string, label: string): number => {
      const tidy = tidyNumber(text);
      if (tidy === "") return 0;
      if (INTEGER.test(tidy) && Number(tidy) <= max) return Number(tidy);
      problems.push({ text: tx(`${label}：请填 0 到 ${max} 之间的整数（分钟）`, `${label}: enter a whole number from 0 to ${max} (minutes)`), target });
      return 0;
    };
    const stopOccupancy = minutes(form.itinerary.stopOccupancy, PRODUCT_LIMITS.maxStopOccupancyMinutes, "itinerary-stop-occupancy", tx("经停点默认占用", "Default time per stop"));
    const buffer = minutes(form.itinerary.buffer, PRODUCT_LIMITS.maxBufferMinutes, "itinerary-buffer", tx("整单缓冲", "Order buffer"));
    const minText = tidyNumber(form.itinerary.minPackage);
    let minPackage: number | null = null;
    if (minText !== "") {
      if (INTEGER.test(minText) && Number(minText) >= 1 && Number(minText) <= PRICE_LIMITS.maxPackageHours) minPackage = Number(minText);
      else problems.push({ text: tx(`最低套餐：请填 1 到 ${PRICE_LIMITS.maxPackageHours} 之间的整数（小时），不限请留空`, `Minimum package: enter a whole number from 1 to ${PRICE_LIMITS.maxPackageHours} (hours), or leave empty for no minimum`), target: "itinerary-min-package" });
    }
    // 超限提醒线（M9P-10）：空着 = 默认值；范围同服务端
    const ranged = (text: string, fallback: number, min: number, max: number, target: string, label: string, unit: string): number => {
      const tidy = tidyNumber(text);
      if (tidy === "") return fallback;
      if (INTEGER.test(tidy) && Number(tidy) >= min && Number(tidy) <= max) return Number(tidy);
      problems.push({ text: tx(`${label}：请填 ${min} 到 ${max} 之间的整数（${unit}）`, `${label}: enter a whole number from ${min} to ${max} (${unit})`), target });
      return fallback;
    };
    const warnMinutes = ranged(form.itinerary.warnMinutes, DEFAULT_CHARTER_ITINERARY.warnMinutes, PRODUCT_LIMITS.minWarnMinutes, PRODUCT_LIMITS.maxWarnMinutes, "itinerary-warn-minutes", tx("预计用时提醒线", "Estimated duration reminder"), tx("分钟", "minutes"));
    const warnKm = ranged(form.itinerary.warnKm, DEFAULT_CHARTER_ITINERARY.warnKm, PRODUCT_LIMITS.minWarnKm, PRODUCT_LIMITS.maxWarnKm, "itinerary-warn-km", tx("全程提醒线", "Total distance reminder"), tx("公里", "km"));
    itinerary = { dropoff_itinerary_surcharge: form.itinerary.dropoffSurcharge, stop_occupancy_minutes: stopOccupancy, buffer_minutes: buffer, min_package_hours: minPackage, warn_minutes: warnMinutes, warn_km: warnKm, suggest_stop_order: form.itinerary.suggestStopOrder };
  }

  const body: ServiceRulesBody = {
    booking: { sale_from: saleFrom, sale_to: saleTo, service_time: serviceTime, lead_time_hours: leadTime, note },
    urgent: { enabled: form.urgent, daily_quota: quota, tiers },
    night: { enabled: form.night, window: nightWindow, amount: nightAmount, charge_unit: form.night ? form.nightUnit : null },
    free_wait: freeWait,
    addons,
    driver_languages: languages,
    ...(itinerary === null ? {} : { charter_itinerary: itinerary }),
  };
  const rules: ServiceRules = {
    booking: { saleFrom, saleTo, serviceTime: camelWindow(serviceTime), leadTimeHours: leadTime, note },
    urgent: { enabled: form.urgent, dailyQuota: quota, tiers: tiers.map((tier) => ({ withinHours: tier.within_hours, surchargeMinor: tier.surcharge })) },
    night: { enabled: form.night, window: camelWindow(nightWindow), amountMinor: nightAmount, chargeUnit: body.night.charge_unit },
    freeWait,
    addons: addons.map((addon) => ({ addonId: addon.addon_id, enabled: true, unitPriceMinor: addon.unit_price, firstFree: addon.first_free })),
    driverLanguages: languages.map((entry) => ({ language: entry.language, unitPriceMinor: entry.unit_price })),
    ...(itinerary === null ? {} : { charterItinerary: { dropoffItinerarySurcharge: itinerary.dropoff_itinerary_surcharge, stopOccupancyMinutes: itinerary.stop_occupancy_minutes, bufferMinutes: itinerary.buffer_minutes, minPackageHours: itinerary.min_package_hours, warnMinutes: itinerary.warn_minutes, warnKm: itinerary.warn_km, suggestStopOrder: itinerary.suggest_stop_order } }),
  };
  // 兜底：域里的规则还认为不对、而上面没有报过的（正常不会有）
  const reported = new Set(problems.map((problem) => problem.target));
  for (const issue of [...serviceRuleIssues(rules, context), ...fixedFreeWaitIssues(rules, context.category)]) {
    const target = rulePathTarget(issue.path);
    if (!reported.has(target)) problems.push({ text: ruleIssueText(issue), target });
  }
  return { body, rules, problems };
}

/** 域里的一条问题的一句话（兜底用；常见的情况上面都有专门的文字）。 */
export function ruleIssueText(issue: Pick<RuleIssue, "path" | "reason" | "detail">): string {
  const detail = issue.detail ?? {};
  switch (issue.reason) {
    case "TIER_NOT_WITHIN_LEAD_TIME":
      return typeof detail["lead_time_hours"] === "number" && detail["lead_time_hours"] < 1 ? tx("加急阶梯：提前预订时长是 0 小时时没有「来不及」的单。请关掉加急，或把提前预订时长改成至少 1 小时", "Urgent tiers: with a booking lead time of 0 hours there are no “too late” orders. Turn urgent off, or set the lead time to at least 1 hour") : tx(`加急阶梯：请填 1 到 ${detail["lead_time_hours"] ?? "提前预订时长"} 之间的整数`, `Urgent tiers: enter a whole number from 1 to ${detail["lead_time_hours"] ?? "the booking lead time"}`);
    case "BELOW_PLATFORM_MINIMUM":
      return tx(`免费等待：不能少于平台规定的 ${detail["min"] ?? ""} 分钟`, `Free waiting: can't be less than the platform minimum of ${detail["min"] ?? ""} minutes`);
    case "FIXED_BY_PLATFORM":
      return tx(`免费等待：包车由平台固定为 ${detail["minutes"] ?? 0} 分钟（从约定的开始时间起计入套餐时长），不能改`, `Free waiting: charters are fixed by the platform at ${detail["minutes"] ?? 0} minutes (counted in the package time from the agreed start) and can't be changed`);
    case "OUT_OF_RANGE":
      return tx(`请填 ${detail["min"] ?? 0} 到 ${detail["max"] ?? ""} 之间的数`, `Enter a number from ${detail["min"] ?? 0} to ${detail["max"] ?? ""}`);
    case "TOO_MANY":
      return tx(`最多 ${detail["max"] ?? ""} 条`, `At most ${detail["max"] ?? ""} items`);
    case "TOO_LONG":
      return tx(`最多 ${detail["max"] ?? ""} 个字`, `At most ${detail["max"] ?? ""} characters`);
    case "DUPLICATE":
      return tx("有重复的内容", "Duplicate content");
    default:
      return tx("这一项不符合要求，请检查后重试", "This item doesn't meet the requirements. Check it and try again");
  }
}

export const DRIVER_LANGUAGE_OPTIONS = (["zh", "ja", "en", "ko"] as const).filter((language) => DRIVER_LANGUAGES.includes(language)).map((language) => ({ value: language, label: LANGUAGE_NAMES[language] }));
