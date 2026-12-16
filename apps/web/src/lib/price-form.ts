/**
 * 「价格规则」页签的表格模型（docs/design/pages/tenant-prices.md 第 3、4 节）：每一行是一条价格，或一个还没有价格的组合（空行）。
 * 这里只管三件事：把用户敲的字读成数（金额、公里、分钟、日期）、把接口的数据和页面上的行互相转换、把一行读成一句人话。
 * 「写得对不对」、日期重叠、缺价的组合、基础价的例子全部问 @nozomi/domain（和后端同一份），不另写规则，不用浮点数算钱。
 */
import { documentConsoleLang } from "./console-lang.ts";
import {
  CURRENCIES,
  PRICE_LIMITS,
  type PriceCoverage,
  type PriceDirection,
  type PriceRule,
  type Pricing,
  type PricingModel,
  type ServiceCategory,
  type TripDirection,
  addDays,
  basePrice,
  findPriceRuleOverlaps,
  fixedPriceWithKm,
  formatExact,
  hasIncludedKm,
  overKm,
  isCurrencyCode,
  isAirportPackageModel,
  isSurchargeModel,
  priceCoverage,
  type PlaceType,
  PRICING_MODEL_NAMES,
  priceDirectionNames,
  priceRuleIsActive,
  priceRuleIssues,
  scaledInteger,
} from "@nozomi/domain";
import { type PriceRuleBatch, type PriceRuleBody, type PriceRuleInput, ruleAreaId } from "../api/prices.ts";
import { groupingProblem, otherCurrencyProblem, plainDigits, tidyAmountText } from "./amount-input.ts";
import { kmText } from "./distance.ts";
import { CURRENCY_NAMES, amountText, moneyText, readAmount } from "./product-display.ts";
import { tidyDate } from "./time-input.ts";

/** 供应商后台选 English 时的文案（M13-12）。 */
const tx = (zh: string, en: string): string => (documentConsoleLang() === "en" ? en : zh);

/** 一行里的各个数（都是用户敲的字）。 */
export const PRICE_FIELDS = ["base", "startKm", "startMin", "perKm", "perMin", "min", "pkgKm", "pkgPrice", "overHour", "overKm", "inclKm", "kmPrice"] as const;
export type PriceField = (typeof PRICE_FIELDS)[number];
export type RowField = PriceField | "from" | "to";

export interface PriceRow {
  /** 已保存的是价格的编号；没保存的是页面起的记号（提交时当 ref 用） */
  key: string;
  id: string | null;
  areaId: string;
  /** 点对点线路价的下车区域（M8-12，ADR 0073）：null = 区域价 */
  toAreaId: string | null;
  vehicleGroupId: string;
  direction: PriceDirection | null;
  packageHours: number | null;
  model: PricingModel;
  /** `base` 是这一行的主价格：一口价的基础价、里程 + 时长的起步价；包车的套餐价在 `pkgPrice` */
  values: Record<PriceField, string>;
  from: string;
  to: string;
  enabled: boolean;
  /** 已保存的行标了「将删除」 */
  deleted: boolean;
  /** 打开（或上次保存）时的样子；没保存过的是 null */
  origin: PriceRuleBody | null;
}

export interface PriceContext {
  category: ServiceCategory;
  currency: string;
  /** 城市当地的今天（来自接口，不用浏览器的日期） */
  today: string;
  /** 接送点是车站：方向叫接站、送站 */
  station: boolean;
}

export const FIELD_NAMES: Readonly<Record<PriceField, string>> = { base: "基础价", startKm: "起步里程", startMin: "起步时长", perKm: "超出每公里", perMin: "超出每分钟", min: "最低消费", pkgKm: "套餐公里", pkgPrice: "套餐价", overHour: "超时每小时", overKm: "超公里每公里", inclKm: "含公里数", kmPrice: "超出每公里" };
/** 每种计价方式用到哪几格（按表格里从左到右）。 */
export const FIELD_NAMES_EN: Readonly<Record<PriceField, string>> = { base: "Base price", startKm: "Starting distance", startMin: "Starting time", perKm: "Per extra km", perMin: "Per extra minute", min: "Minimum fare", pkgKm: "Package km", pkgPrice: "Package price", overHour: "Overtime per hour", overKm: "Extra per km", inclKm: "Included km", kmPrice: "Per extra km" };
/** 每种计价方式用到哪几格（按表格里从左到右）。 */
export const MODEL_FIELDS: Readonly<Record<PricingModel, readonly PriceField[]>> = { fixed: ["base"], mileage_time: ["base", "startKm", "startMin", "perKm", "perMin", "min"], charter_package: ["pkgKm", "pkgPrice", "overHour", "overKm"], charter_area_surcharge: [], charter_itinerary_surcharge: [], charter_airport_package: [] };
const MONEY_FIELDS: readonly PriceField[] = ["base", "perKm", "perMin", "min", "pkgPrice", "overHour", "overKm"];
/**
 * 点对点一口价可选的「含公里数」两格（ADR 0073 第二部分第 4 节）：要么都填、要么都不填，不在 MODEL_FIELDS 里（不是必填）。
 * 「超出每公里」的超出部分不足 1 公里按 1 公里算——和「里程 + 时长」的按比例不同（tenant-prices.md 17.4）。
 */
export const KM_FIELDS = ["inclKm", "kmPrice"] as const satisfies readonly PriceField[];
export const KM_PAIR_PROBLEM = "含公里数和超出每公里要一起填，或者都不填";
export const kmPairProblem = (): string => tx(KM_PAIR_PROBLEM, "Fill in both included km and per extra km, or neither");
export const INCLUDED_KM_PROBLEM = `含公里数请填 1 到 ${PRICE_LIMITS.maxIncludedKm.toLocaleString("en-US")} 之间的整数`;
export const includedKmProblem = (): string => tx(INCLUDED_KM_PROBLEM, `Included km must be a whole number from 1 to ${PRICE_LIMITS.maxIncludedKm.toLocaleString("en-US")}`);

/** 这一行能填哪几格：计价方式要的，加上点对点一口价可选的含公里数两格。 */
export function rowFields(model: PricingModel, category: ServiceCategory): readonly PriceField[] {
  return model === "fixed" && category === "point_to_point" ? [...MODEL_FIELDS.fixed, ...KM_FIELDS] : MODEL_FIELDS[model];
}

/** 可以填 0 的（0 = 不另收）。 */
const ZERO_OK: readonly PriceField[] = ["perKm", "perMin", "overHour", "overKm", "startKm", "startMin"];

export function fieldName(field: PriceField, model: PricingModel): string {
  return field === "base" && model === "mileage_time" ? tx("起步价", "Starting price") : documentConsoleLang() === "en" ? FIELD_NAMES_EN[field] : FIELD_NAMES[field];
}

const DIRECTION_NAMES_EN: Readonly<Record<PriceDirection, string>> = { pickup: "Pickup", dropoff: "Drop-off", both: "Pickup & drop-off" };
const STATION_DIRECTION_NAMES_EN: Readonly<Record<PriceDirection, string>> = { pickup: "Station pickup", dropoff: "Station drop-off", both: "Station pickup & drop-off" };

export function directionName(direction: PriceDirection | TripDirection, station: boolean): string {
  if (documentConsoleLang() === "en") return (station ? STATION_DIRECTION_NAMES_EN : DIRECTION_NAMES_EN)[direction];
  return priceDirectionNames(station ? "station" : null)[direction];
}

/** 包车价格要含高速费、停车费（@nozomi/domain 的 CHARTER_SUPPLIER_PRICE_NOTE）的英文（M13-13）。 */
export const CHARTER_SUPPLIER_PRICE_NOTE_EN = "Charter prices must include highway tolls and parking: the customer pays one all-inclusive price, and tolls or parking can’t be charged after service. Time and distance beyond the package are still charged by the product rules.";

const PRICING_MODEL_NAMES_EN: Readonly<Record<PricingModel, string>> = { fixed: "Fixed price", mileage_time: "Mileage + time", charter_package: "Charter package", charter_area_surcharge: "Pickup/drop-off surcharge", charter_itinerary_surcharge: "Itinerary surcharge", charter_airport_package: "Airport package price" };

/** 计价方式的名字；供应商后台选 English 时英文（M13-13）。 */
export function pricingModelName(model: PricingModel): string {
  return documentConsoleLang() === "en" ? PRICING_MODEL_NAMES_EN[model] : PRICING_MODEL_NAMES[model];
}

/** 接送点是不是按「接站 / 送站」叫的那一类（以 @nozomi/domain 的 priceDirectionNames 为准）。 */
export function isStationPlace(type: PlaceType | null | undefined): boolean {
  return priceDirectionNames(type ?? null).pickup !== priceDirectionNames(null).pickup;
}

const EMPTY_VALUES: Record<PriceField, string> = { base: "", startKm: "", startMin: "", perKm: "", perMin: "", min: "", pkgKm: "", pkgPrice: "", overHour: "", overKm: "", inclKm: "", kmPrice: "" };
const halfWidth = (text: string): string => text.replace(/[０-９．，]/g, (char) => String.fromCharCode(char.charCodeAt(0) - 0xfee0));

/** 整数米 → 填进输入框的公里写法（最多 1 位小数），用字符串换算。只用来回填表单；显示用 distance.ts 的 `kmText`（四舍五入、千分位）。 */
export function metersToKmText(meters: number): string {
  const tenths = Math.trunc(meters / 100);
  return tenths % 10 === 0 ? String(tenths / 10) : `${Math.trunc(tenths / 10)}.${tenths % 10}`;
}

/** 公里的写法（最多 1 位小数）→ 整数米；认不出来返回 null。 */
export function kmTextToMeters(text: string): number | null {
  const digits = plainDigits(halfWidth(text).replace(/\s/g, ""));
  if (digits === null) return null;
  // 公里 → 百米用 @nozomi/domain 的 scaledInteger（和导入 Excel 同一个函数），再换成米
  const tenths = scaledInteger(digits, 1, { min: 0, max: Number.MAX_SAFE_INTEGER / 1000 });
  return "value" in tenths ? tenths.value * 100 : null;
}

export function rowFromRule(rule: PriceRuleBody, currency: string): PriceRow {
  // 没在输入的金额带千分位（和失去焦点时整理成的样子一样）
  const money = (value: number | null): string => (value === null ? "" : moneyText(value, currency).slice(currency.length).trim());
  return {
    key: rule.id,
    id: rule.id,
    areaId: ruleAreaId(rule),
    toAreaId: rule.to_area_id ?? null,
    vehicleGroupId: rule.vehicle_group_id,
    direction: rule.direction,
    packageHours: rule.package_hours,
    model: rule.pricing_model,
    values: {
      base: money(rule.pricing_model === "mileage_time" ? rule.start_price : rule.base_price),
      startKm: rule.start_meters === null ? "" : metersToKmText(rule.start_meters),
      startMin: rule.start_minutes === null ? "" : String(rule.start_minutes),
      perKm: money(rule.per_km),
      perMin: money(rule.per_minute),
      min: money(rule.min_price),
      pkgKm: rule.package_km === null ? "" : String(rule.package_km),
      pkgPrice: money(rule.package_price),
      overHour: money(rule.overtime_per_hour),
      overKm: rule.pricing_model === "fixed" ? "" : money(rule.over_km_per_km),
      inclKm: rule.pricing_model === "fixed" && rule.included_km !== undefined && rule.included_km !== null ? String(rule.included_km) : "",
      kmPrice: rule.pricing_model === "fixed" && rule.included_km !== undefined && rule.included_km !== null ? money(rule.over_km_per_km) : "",
    },
    from: rule.valid_from,
    to: rule.valid_to ?? "",
    enabled: rule.status === "enabled",
    deleted: false,
    origin: rule,
  };
}

let blankCounter = 0;
/** 一个还没有价格的组合的空行。 */
export function blankRow(combo: { areaId: string; toAreaId?: string | null; vehicleGroupId: string; direction: PriceDirection | null; packageHours: number | null }, model: PricingModel, today: string, values: Partial<Record<PriceField, string>> = {}): PriceRow {
  blankCounter += 1;
  return { key: `new-${blankCounter}`, id: null, ...combo, toAreaId: combo.toAreaId ?? null, model, values: { ...EMPTY_VALUES, ...values }, from: today, to: "", enabled: true, deleted: false, origin: null };
}

/** 这一行还没填任何价格（空行不提交；包车新套餐预先填好的套餐公里不算）。 */
export function isBlank(row: PriceRow): boolean {
  const fields = row.model === "fixed" ? [...MODEL_FIELDS.fixed, ...KM_FIELDS] : MODEL_FIELDS[row.model];
  return row.id === null && fields.every((field) => (field === "pkgKm" ? true : row.values[field].trim() === ""));
}

export interface RowProblem {
  field: RowField;
  text: string;
}

export interface RowReading {
  blank: boolean;
  /** 读得出来的规则；有读不出来的格时是 null */
  rule: PriceRule | null;
  input: PriceRuleInput | null;
  problems: RowProblem[];
  /** 值得提醒、但不拦保存的 */
  notes: string[];
}

function decimalsText(currency: string): string {
  const digits = isCurrencyCode(currency) ? CURRENCIES[currency].minorDigits : 0;
  return digits === 0 ? tx(`${CURRENCY_NAMES[currency] ?? `${currency} `}金额不能有小数`, `${currency} amounts can't have decimals`) : tx(`${currency} 最多 ${digits} 位小数`, `${currency} allows at most ${digits} decimal places`);
}

/** 读含公里数两格（点对点一口价）：都空 = 不设（null）；只填一个、写错了的记进 problems。 */
function readKmPair(row: PriceRow, currency: string, problems: RowProblem[]): { includedKm: number; overKmPerKmMinor: number } | null {
  const kmText = halfWidth(row.values.inclKm).replace(/[,\s]/g, "");
  const price = tidyAmountText(row.values.kmPrice, currency);
  const priceEmpty = !price.ok && price.reason === "empty";
  if (kmText === "" && priceEmpty) return null;
  let includedKm: number | null = null;
  let perKm: number | null = null;
  if (kmText === "") problems.push({ field: "inclKm", text: kmPairProblem() });
  else if (!/^\d+$/.test(kmText) || Number(kmText) < 1 || Number(kmText) > PRICE_LIMITS.maxIncludedKm) problems.push({ field: "inclKm", text: includedKmProblem() });
  else includedKm = Number(kmText);
  if (priceEmpty) problems.push({ field: "kmPrice", text: kmPairProblem() });
  else if (!price.ok) problems.push({ field: "kmPrice", text: price.reason === "negative" ? tx("超出每公里不能是负数", "Per extra km can't be negative") : price.reason === "grouping" ? groupingProblem() : price.reason === "other-currency" ? otherCurrencyProblem(currency) : tx("请填数字", "Enter a number") });
  else {
    const amount = readAmount(price.text, currency);
    if (!amount.ok) problems.push({ field: "kmPrice", text: /小数/.test(amount.message) ? decimalsText(currency) : tx(`超出每公里最多 ${moneyText(PRICE_LIMITS.maxAmountMinor, currency)}`, `Per extra km can be at most ${moneyText(PRICE_LIMITS.maxAmountMinor, currency)}`) });
    else perKm = amount.minor;
  }
  return includedKm === null || perKm === null ? null : { includedKm, overKmPerKmMinor: perKm };
}

/** 读一行。空行没有问题也没有规则；填了任何一格价格，这一行的必填格就都要填齐。 */
export function readRow(row: PriceRow, context: PriceContext): RowReading {
  if (isBlank(row)) return { blank: true, rule: null, input: null, problems: [], notes: [] };
  const problems: RowProblem[] = [];
  const numbers: Partial<Record<PriceField, number | null>> = {};
  for (const field of MODEL_FIELDS[row.model]) {
    const name = fieldName(field, row.model);
    const money = MONEY_FIELDS.includes(field);
    const read = money ? tidyAmountText(row.values[field], context.currency) : null;
    // 不是金额的格子（公里、分钟）：只去掉空格和千分位
    const text = read !== null ? (read.ok ? read.text : read.reason === "empty" ? "" : read.reason === "negative" ? "-" : "?") : halfWidth(row.values[field]).replace(/[,\s]/g, "");
    if (text === "") {
      if (field === "min") numbers[field] = null;
      else problems.push({ field, text: tx(`请填${name}${ZERO_OK.includes(field) && field !== "startKm" && field !== "startMin" ? "，不另收请填 0" : ""}`, `Enter ${name}${ZERO_OK.includes(field) && field !== "startKm" && field !== "startMin" ? "; enter 0 for no charge" : ""}`) });
      continue;
    }
    if (text.startsWith("-")) {
      problems.push({ field, text: tx(`${name}不能是负数`, `${name} can't be negative`) });
      continue;
    }
    if (money) {
      if (read !== null && !read.ok) problems.push({ field, text: read.reason === "grouping" ? groupingProblem() : read.reason === "other-currency" ? otherCurrencyProblem(context.currency) : tx("请填数字", "Enter a number") });
      else {
        const amount = readAmount(text, context.currency);
        if (!amount.ok) problems.push({ field, text: /小数/.test(amount.message) ? decimalsText(context.currency) : tx(`${name}最多 ${moneyText(PRICE_LIMITS.maxAmountMinor, context.currency)}`, `${name} can be at most ${moneyText(PRICE_LIMITS.maxAmountMinor, context.currency)}`) });
        else if (amount.minor === 0 && !ZERO_OK.includes(field) && !(field === "base" && row.model === "mileage_time")) problems.push({ field, text: tx(`${name}要大于 0`, `${name} must be greater than 0`) });
        else numbers[field] = amount.minor;
      }
    } else if (field === "startKm") {
      const meters = kmTextToMeters(text);
      if (meters === null || meters > PRICE_LIMITS.maxStartMeters) problems.push({ field, text: /^\d+(\.\d+)?$/.test(text) ? tx(`请填 0 到 ${PRICE_LIMITS.maxStartMeters / 1000} 之间的数，最多 1 位小数`, `Enter a number from 0 to ${PRICE_LIMITS.maxStartMeters / 1000} with up to 1 decimal`) : tx("请填数字", "Enter a number") });
      else numbers[field] = meters;
    } else {
      const [min, max] = field === "startMin" ? [0, PRICE_LIMITS.maxStartMinutes] : [1, PRICE_LIMITS.maxPackageKm];
      if (!/^\d+$/.test(text) || Number(text) < min || Number(text) > max) problems.push({ field, text: /^\d+(\.\d+)?$/.test(text) ? tx(`请填 ${min} 到 ${max} 之间的整数`, `Enter a whole number from ${min} to ${max}`) : tx("请填数字", "Enter a number") });
      else numbers[field] = Number(text);
    }
  }
  let from: string | null = null;
  let to: string | null = null;
  if (row.from.trim() === "") problems.push({ field: "from", text: tx("请填开始日期", "Enter a start date") });
  else if ((from = tidyDate(row.from)) === null) problems.push({ field: "from", text: tx("这不是一个日期，请按 2026-10-08 的格式填写", "Not a date; use the format 2026-10-08") });
  if (row.to.trim() !== "" && (to = tidyDate(row.to)) === null) problems.push({ field: "to", text: tx("这不是一个日期，请按 2026-10-08 的格式填写", "Not a date; use the format 2026-10-08") });
  if (from !== null && to !== null && to < from) problems.push({ field: "to", text: tx("结束日期不能早于开始日期", "The end date can't be earlier than the start date") });
  const km = context.category === "point_to_point" && row.model === "fixed" ? readKmPair(row, context.currency, problems) : null;
  if (row.model === "mileage_time" && numbers.base === 0 && numbers.min === null && !problems.some((problem) => problem.field === "min")) problems.push({ field: "min", text: tx("起步价是 0 时，请填最低消费", "When the starting price is 0, enter a minimum fare") });
  if (problems.length > 0 || from === null) return { blank: false, rule: null, input: null, problems, notes: [] };

  const n = (field: PriceField): number => numbers[field] as number;
  const pricing: Pricing =
    row.model === "fixed"
      ? { model: "fixed", basePriceMinor: n("base"), ...(km === null ? {} : { includedKm: km.includedKm, overKmPerKmMinor: km.overKmPerKmMinor }) }
      : row.model === "mileage_time"
        ? { model: "mileage_time", startPriceMinor: n("base"), startMeters: n("startKm"), startMinutes: n("startMin"), perKmMinor: n("perKm"), perMinuteMinor: n("perMin"), minPriceMinor: numbers.min ?? null }
        : { model: "charter_package", packageKm: n("pkgKm"), packagePriceMinor: n("pkgPrice"), overtimePerHourMinor: n("overHour"), overKmPerKmMinor: n("overKm") };
  const status = row.enabled ? "enabled" : "disabled";
  const rule: PriceRule = { areaId: row.areaId, ...(row.toAreaId === null ? {} : { toAreaId: row.toAreaId }), vehicleGroupId: row.vehicleGroupId, direction: row.direction, packageHours: row.packageHours, pricing, validFrom: from, validTo: to, status };
  // 兜底：域里的规则还认为不对、而上面没有报过的（正常不会有）
  for (const issue of priceRuleIssues(rule, { category: context.category })) problems.push({ field: "base", text: tx(`这一行不符合要求（${issue.path.slice(1)}）`, `This row doesn't meet the requirements (${issue.path.slice(1)})`) });
  const input: PriceRuleInput = {
    area_id: row.areaId,
    // 点对点总带上下车区域和含公里数：修改时不带会被当成「不填」（区域价、不含公里数）
    ...(context.category === "point_to_point" ? { to_area_id: row.toAreaId } : {}),
    vehicle_group_id: row.vehicleGroupId,
    direction: row.direction,
    package_hours: row.packageHours,
    pricing_model: row.model,
    base_price: pricing.model === "fixed" ? pricing.basePriceMinor : null,
    ...(context.category === "point_to_point" ? { included_km: pricing.model === "fixed" ? (pricing.includedKm ?? null) : null } : {}),
    start_price: pricing.model === "mileage_time" ? pricing.startPriceMinor : null,
    start_meters: pricing.model === "mileage_time" ? pricing.startMeters : null,
    start_minutes: pricing.model === "mileage_time" ? pricing.startMinutes : null,
    per_km: pricing.model === "mileage_time" ? pricing.perKmMinor : null,
    per_minute: pricing.model === "mileage_time" ? pricing.perMinuteMinor : null,
    min_price: pricing.model === "mileage_time" ? pricing.minPriceMinor : null,
    package_km: pricing.model === "charter_package" ? pricing.packageKm : null,
    package_price: pricing.model === "charter_package" ? pricing.packagePriceMinor : null,
    overtime_per_hour: pricing.model === "charter_package" ? pricing.overtimePerHourMinor : null,
    over_km_per_km: pricing.model === "charter_package" ? pricing.overKmPerKmMinor : pricing.model === "fixed" ? (pricing.overKmPerKmMinor ?? null) : null,
    valid_from: from,
    valid_to: to,
    status,
  };
  const notes = pricing.model === "mileage_time" && pricing.minPriceMinor !== null && pricing.minPriceMinor < pricing.startPriceMinor ? [tx("最低消费比起步价低，不会起作用。", "The minimum fare is lower than the starting price and has no effect.")] : [];
  return { blank: false, rule: problems.length > 0 ? null : rule, input: problems.length > 0 ? null : input, problems, notes };
}

const INPUT_KEYS = ["area_id", "vehicle_group_id", "direction", "package_hours", "pricing_model", "base_price", "start_price", "start_meters", "start_minutes", "per_km", "per_minute", "min_price", "package_km", "package_price", "overtime_per_hour", "over_km_per_km", "valid_from", "valid_to", "status"] as const;
const sameInput = (input: PriceRuleInput, origin: PriceRuleBody): boolean => INPUT_KEYS.every((key) => input[key] === origin[key]) && (input.to_area_id ?? null) === (origin.to_area_id ?? null) && (input.included_km ?? null) === (origin.included_km ?? null);

export type RowChange = "none" | "blank" | "new" | "changed" | "deleted";

/** 这一行相对上次保存有没有变。读不出来的已保存行算「改过」（它肯定和原来不一样了）。 */
export function rowChange(row: PriceRow, reading: RowReading): RowChange {
  if (row.deleted) return "deleted";
  if (reading.blank) return "blank";
  if (row.origin === null) return "new";
  return reading.input !== null && sameInput(reading.input, row.origin) ? "none" : "changed";
}

/** 页面上现在的全部内容 → 批量保存的请求体。只在没有任何「写错了的」时调用。 */
export function buildBatch(rows: readonly PriceRow[], context: PriceContext): PriceRuleBatch {
  const batch: PriceRuleBatch = { create: [], update: [], delete: [] };
  for (const row of rows) {
    const reading = readRow(row, context);
    const change = rowChange(row, reading);
    if (change === "deleted" && row.id !== null) batch.delete.push(row.id);
    else if (change === "new" && reading.input) batch.create.push({ ...reading.input, ref: row.key });
    else if (change === "changed" && reading.input && row.id !== null) batch.update.push({ ...reading.input, id: row.id });
  }
  return batch;
}

/** 页面上现在算数的规则（不含将删除的、空行、读不出来的），连同它来自哪一行。 */
export function liveRules(rows: readonly PriceRow[], context: PriceContext): { row: PriceRow; rule: PriceRule }[] {
  return rows.flatMap((row) => {
    if (row.deleted) return [];
    const rule = readRow(row, context).rule;
    return rule ? [{ row, rule }] : [];
  });
}

/** 日期重叠的行：行的 key → 和它重叠的那些行的 key。判断用 @nozomi/domain 的 findPriceRuleOverlaps。 */
export function rowOverlaps(rows: readonly PriceRow[], context: PriceContext): Map<string, string[]> {
  const live = liveRules(rows, context);
  const result = new Map<string, string[]>();
  for (const [a, b] of findPriceRuleOverlaps(live.map((entry) => entry.rule))) {
    const [x, y] = [live[a]?.row.key, live[b]?.row.key];
    if (x === undefined || y === undefined) continue;
    result.set(x, [...(result.get(x) ?? []), y]);
    result.set(y, [...(result.get(y) ?? []), x]);
  }
  return result;
}

export interface Coverage {
  total: number;
  priced: number;
  missing: number;
  /** 包车：全部套餐时长（含刚新增、还没填价的） */
  packages: number[];
  combos: (PriceCoverage["combos"][number] & { row: PriceRow | null })[];
}

/** 按页面上现在的内容算「该有价格的组合」。包车：只有空行的新套餐也算进去（接口不知道它们）。 */
/** `extraPackages`：另外要列出来的套餐时长（迁移过三层的包车：只在旧的按区域套餐价里有的档，M9P-07F），没有价格的格子算缺 */
export function tableCoverage(rows: readonly PriceRow[], context: PriceContext, areaIds: readonly string[], vehicleGroupIds: readonly string[], extraPackages: readonly number[] = []): Coverage {
  const live = liveRules(rows, context).filter((entry) => entry.rule.areaId !== null && areaIds.includes(entry.rule.areaId) && vehicleGroupIds.includes(entry.rule.vehicleGroupId));
  const coverage = priceCoverage({ category: context.category, areaIds, vehicleGroupIds, rules: live.map((entry) => entry.rule), today: context.today });
  const combos: Coverage["combos"] = coverage.combos.map((combo) => ({ ...combo, row: combo.ruleIndex === null ? null : (live[combo.ruleIndex]?.row ?? null) }));
  const packages = context.category === "charter" ? [...new Set([...coverage.packages, ...rows.filter((row) => !row.deleted && row.packageHours !== null).map((row) => row.packageHours as number), ...extraPackages])].sort((x, y) => x - y) : [];
  for (const hours of packages) {
    if (coverage.packages.includes(hours)) continue;
    for (const areaId of areaIds) for (const vehicleGroupId of vehicleGroupIds) combos.push({ areaId, vehicleGroupId, direction: null, packageHours: hours, state: "missing", ruleIndex: null, viaBoth: false, from: null, row: null });
  }
  const priced = combos.filter((combo) => combo.state !== "missing").length;
  return { total: combos.length, priced, missing: combos.length - priced, packages, combos };
}

/**
 * 给每个还没有价格的组合补一个空行（已经有空行的不重复补）。
 * 接送机：两个方向都没有价格 → 一行「接送通用」；只缺一个方向 → 一行那个方向。
 */
export function withBlankRows(rows: readonly PriceRow[], context: PriceContext, areaIds: readonly string[], vehicleGroupIds: readonly string[], model: PricingModel, extraPackages: readonly number[] = []): PriceRow[] {
  const coverage = tableCoverage(rows, context, areaIds, vehicleGroupIds);
  const added: PriceRow[] = [];
  const hasBlank = (areaId: string, vehicleGroupId: string, packageHours: number | null): boolean => [...rows, ...added].some((row) => !row.deleted && row.toAreaId === null && row.areaId === areaId && row.vehicleGroupId === vehicleGroupId && row.packageHours === packageHours && isBlank(row));
  for (const areaId of areaIds) {
    for (const vehicleGroupId of vehicleGroupIds) {
      const missing = coverage.combos.filter((combo) => combo.areaId === areaId && combo.vehicleGroupId === vehicleGroupId && combo.state === "missing");
      if (context.category === "charter") {
        for (const hours of [...new Set([...coverage.packages, ...extraPackages])]) {
          const lacks = missing.some((combo) => combo.packageHours === hours) || !coverage.combos.some((combo) => combo.areaId === areaId && combo.vehicleGroupId === vehicleGroupId && combo.packageHours === hours);
          if (lacks && !hasBlank(areaId, vehicleGroupId, hours)) added.push(blankRow({ areaId, vehicleGroupId, direction: null, packageHours: hours }, "charter_package", context.today));
        }
      } else if (missing.length > 0 && !hasBlank(areaId, vehicleGroupId, null)) {
        const direction: PriceDirection | null = context.category === "airport_transfer" ? (missing.length === 2 ? "both" : (missing[0]?.direction ?? "both")) : null;
        added.push(blankRow({ areaId, vehicleGroupId, direction, packageHours: null }, model, context.today));
      }
    }
  }
  return [...rows, ...added];
}

/** 同一个组合（区域、车型组、方向、套餐都相同）的另一行。 */
function sameCombo(a: PriceRow, b: PriceRow): boolean {
  return a.areaId === b.areaId && a.toAreaId === b.toAreaId && a.vehicleGroupId === b.vehicleGroupId && a.direction === b.direction && a.packageHours === b.packageHours;
}

/**
 * 「再加一段日期」（tenant-prices.md 3.6）：新的一行接在这个组合最后一行的下面；开始日期预先填「上一段」结束的次日。
 * 「上一段」是这个组合里结束得最晚的那一条（不一定是点的那一行）。它没有结束日期（一直有效）时开始日期留空：
 * 猜一个日期一定和它重叠，不如让人自己填；填好后「这一行的意思」里有按钮把上一段的结束日期改成前一天。
 */
export function nextSegment(rows: readonly PriceRow[], source: PriceRow, context: PriceContext): { from: string; after: string; openEnded: PriceRow | null } {
  const siblings = rows.filter((row) => !row.deleted && sameCombo(row, source));
  const rules = siblings.flatMap((row) => {
    const rule = readRow(row, context).rule;
    return rule ? [{ row, rule }] : [];
  });
  const openEnded = rules.find((entry) => entry.rule.validTo === null)?.row ?? null;
  const latestEnd = rules.reduce<string | null>((latest, entry) => (entry.rule.validTo !== null && (latest === null || entry.rule.validTo > latest) ? entry.rule.validTo : latest), null);
  const after = siblings.at(-1)?.key ?? source.key;
  return { from: openEnded === null && latestEnd !== null ? addDays(latestEnd, 1) : "", after, openEnded };
}

/** 还没保存的一行，这个组合里另外还有行：可以整行删掉（不是「清空」——删了这个组合也不会缺一行）。 */
export function isExtraSegment(rows: readonly PriceRow[], row: PriceRow): boolean {
  return row.id === null && rows.some((other) => other.key !== row.key && !other.deleted && sameCombo(other, row));
}

export type RowState = "error" | "overlap" | "deleted" | "new" | "changed" | "blank" | "disabled" | "expired" | "upcoming" | "expiring" | "active";

/** 这一行现在怎么样（3.7）：从上往下取第一个符合的。 */
export function rowState(row: PriceRow, reading: RowReading, overlapping: boolean, context: PriceContext, rows: readonly PriceRow[]): { state: RowState; text: string } {
  const change = rowChange(row, reading);
  if (change === "deleted") return { state: "deleted", text: tx("将删除", "Will be deleted") };
  if (reading.problems.length > 0) return { state: "error", text: reading.problems[0]?.text ?? "" };
  if (overlapping) return { state: "overlap", text: tx("和别的价格日期重叠", "Dates overlap another price") };
  if (change === "new") return { state: "new", text: tx("新的，未保存", "New, unsaved") };
  if (change === "changed") return { state: "changed", text: tx("改过，未保存", "Changed, unsaved") };
  if (change === "blank") return { state: "blank", text: tx("没有价格", "No price") };
  const rule = reading.rule;
  if (!rule) return { state: "blank", text: tx("没有价格", "No price") };
  if (rule.status === "disabled") return { state: "disabled", text: tx("已停用", "Disabled") };
  if (!priceRuleIsActive(rule, context.today)) return { state: "expired", text: tx("已过期", "Expired") };
  if (rule.validFrom > context.today) return { state: "upcoming", text: tx(`${rule.validFrom} 起生效`, `Effective from ${rule.validFrom}`) };
  if (rule.validTo !== null && rule.validTo <= addDays(context.today, 30)) {
    const next = addDays(rule.validTo, 1);
    const continued = liveRules(rows, context).some((entry) => entry.row.key !== row.key && entry.rule.status === "enabled" && entry.rule.areaId === rule.areaId && (entry.rule.toAreaId ?? null) === (rule.toAreaId ?? null) && entry.rule.vehicleGroupId === rule.vehicleGroupId && entry.rule.direction === rule.direction && entry.rule.packageHours === rule.packageHours && entry.rule.validFrom <= next && (entry.rule.validTo === null || entry.rule.validTo >= next));
    if (!continued) return { state: "expiring", text: tx(`${rule.validTo} 到期，之后没有价格`, `Expires ${rule.validTo}; no price after that`) };
  }
  return { state: "active", text: tx("生效中", "Active") };
}

const MERGED_ROW_FIELDS = ["direction", "model", "from", "to", "enabled", "deleted"] as const;

/**
 * 「载入最新内容」（别人先保存了）时按格子合一行（同区域加价的 mergeSurchargeRow）：我改过的格子留我的，我没动的换成最新的；
 * 同一格我和别人都改了、改得不一样，标为冲突（留的是我的，请人核对）。
 */
export function mergePriceRow(mine: PriceRow, latest: PriceRow, currency: string): { row: PriceRow; conflict: boolean } {
  if (mine.origin === null) return { row: latest, conflict: false };
  const before = rowFromRule(mine.origin, currency);
  const norm = (field: PriceField, value: string): string => (MONEY_FIELDS.includes(field) || field === "kmPrice" ? tidyAmountDisplayText(value, currency) : halfWidth(value).replace(/[,\s]/g, ""));
  const row: PriceRow = { ...latest, values: { ...latest.values } };
  let conflict = false;
  for (const field of PRICE_FIELDS) {
    if (norm(field, mine.values[field]) === norm(field, before.values[field])) continue;
    if (norm(field, latest.values[field]) !== norm(field, before.values[field]) && norm(field, latest.values[field]) !== norm(field, mine.values[field])) conflict = true;
    row.values[field] = mine.values[field];
  }
  const plain = (field: (typeof MERGED_ROW_FIELDS)[number], value: PriceRow[(typeof MERGED_ROW_FIELDS)[number]]): string => (field === "from" || field === "to" ? (tidyDate(String(value)) ?? String(value).trim()) : String(value));
  for (const field of MERGED_ROW_FIELDS) {
    if (plain(field, mine[field]) === plain(field, before[field])) continue;
    if (plain(field, latest[field]) !== plain(field, before[field]) && plain(field, latest[field]) !== plain(field, mine[field])) conflict = true;
    (row as unknown as Record<string, unknown>)[field] = mine[field];
  }
  return { row, conflict };
}

function tidyAmountDisplayText(value: string, currency: string): string {
  const read = tidyAmountText(value, currency);
  return read.ok ? read.text.replace(/,/g, "") : value.trim();
}

/** 价格表（基础定价）的行：区域加价另在「区域加价」块里（M8-12a），不当普通行显示。 */
export function basePriceItems(items: readonly PriceRuleBody[]): PriceRuleBody[] {
  return items.filter((item) => !isSurchargeModel(item.pricing_model) && !isAirportPackageModel(item.pricing_model));
}

/** 精确值（最小货币单位的十进制字符串）四舍五入成带币种的金额：只用来写「例」。 */
function exactMoney(amount: ReturnType<typeof basePrice>, currency: string): string {
  const text = formatExact(amount);
  const [whole = "0", fraction = ""] = text.split(".");
  const rounded = BigInt(whole) + (fraction !== "" && Number(fraction[0]) >= 5 ? 1n : 0n);
  return moneyText(Number(rounded), currency);
}

/** 「这一行的意思」里价格那一段（3.10）。 */
export function pricingSentence(pricing: Pricing, packageHours: number | null, currency: string): string {
  const money = (minor: number): string => moneyText(minor, currency);
  if (pricing.model === "fixed") return hasIncludedKm(pricing) ? includedKmSentence(pricing, currency) : tx(`每单 ${money(pricing.basePriceMinor)}，不看里程和时长。`, `${money(pricing.basePriceMinor)} per order, regardless of distance and time.`);
  if (pricing.model === "mileage_time") {
    const included = [pricing.startMeters === 0 ? tx("起步价里不含里程", "No distance included in the starting price") : tx(`${kmText(pricing.startMeters)} 公里`, `${kmText(pricing.startMeters)} km`), pricing.startMinutes === 0 ? tx("起步价里不含时长", "No time included in the starting price") : tx(`${pricing.startMinutes} 分钟`, `${pricing.startMinutes} min`)];
    const within = pricing.startMeters === 0 && pricing.startMinutes === 0 ? tx(`起步价 ${money(pricing.startPriceMinor)}（不含里程和时长）`, `Starting price ${money(pricing.startPriceMinor)} (no distance or time included)`) : tx(`${included.join("、")}${pricing.startMeters > 0 || pricing.startMinutes > 0 ? "以内" : ""} ${money(pricing.startPriceMinor)}`, `${money(pricing.startPriceMinor)}${pricing.startMeters > 0 || pricing.startMinutes > 0 ? " up to " : " for "}${included.join(" and ")}`);
    const over = [pricing.perKmMinor === 0 ? tx("超出里程不另收", "No charge for extra distance") : tx(`每公里 ${money(pricing.perKmMinor)}（不足 1 公里按比例）`, `${money(pricing.perKmMinor)} per km (prorated below 1 km)`), pricing.perMinuteMinor === 0 ? tx("超出时长不另收", "No charge for extra time") : tx(`每分钟 ${money(pricing.perMinuteMinor)}`, `${money(pricing.perMinuteMinor)} per minute`)];
    const example = basePrice(pricing, { meters: pricing.startMeters + 10_000, minutes: pricing.startMinutes + 20 });
    return tx(`${within}；超出的部分${over.join("、")}${pricing.minPriceMinor !== null ? `；最少收 ${money(pricing.minPriceMinor)}` : ""}。按预估的里程和时长报价，不按实际跑的结算。例：预估 ${kmText(pricing.startMeters + 10_000)} 公里、${pricing.startMinutes + 20} 分钟 = ${exactMoney(example, currency)}。`, `${within}; beyond that ${over.join(" and ")}${pricing.minPriceMinor !== null ? `; minimum ${money(pricing.minPriceMinor)}` : ""}. Quoted on estimated distance and time, not settled on actual driving. e.g. estimated ${kmText(pricing.startMeters + 10_000)} km and ${pricing.startMinutes + 20} minutes = ${exactMoney(example, currency)}.`);
  }
  if (pricing.model === "charter_itinerary_surcharge") return tx(`经停点在这个区域加 ${money(pricing.surchargeMinor)}，同一区域一单只加一次（报价时加进一口价）。`, `Adds ${money(pricing.surchargeMinor)} when a stop is in this area, once per order per area (added to the fixed price when quoting).`);
  // 机场套餐价（M9P-21，ADR 0098）：价格页第四张表在 M9P-22 做；这里先给一句说明
  if (pricing.model === "charter_airport_package") return tx(`${packageHours ?? ""} 小时机场套餐 ${money(pricing.packagePriceMinor)}（已含这一端的机场加价；含公里、超时、超公里没填的同普通套餐）。`, `${packageHours ?? ""}-hour airport package ${money(pricing.packagePriceMinor)} (includes this end's airport surcharge; included km, overtime and extra km left empty follow the regular package).`);
  if (pricing.model === "charter_area_surcharge") return tx(`上车点在这个区域加 ${money(pricing.pickupSurchargeMinor)}，下车点在这个区域加 ${money(pricing.dropoffSurchargeMinor)}（报价时加进一口价）。`, `Adds ${money(pricing.pickupSurchargeMinor)} for pickups in this area and ${money(pricing.dropoffSurchargeMinor)} for drop-offs in this area (added to the fixed price when quoting).`);
  const over = [pricing.overtimePerHourMinor === 0 ? tx("超时不另收", "No overtime charge") : tx(`超时每小时 ${money(pricing.overtimePerHourMinor)}`, `Overtime ${money(pricing.overtimePerHourMinor)} per hour`), pricing.overKmPerKmMinor === 0 ? tx("超公里不另收", "No extra-km charge") : tx(`超公里每公里 ${money(pricing.overKmPerKmMinor)}`, `Extra ${money(pricing.overKmPerKmMinor)} per km`)];
  return tx(`${packageHours ?? ""} 小时、${pricing.packageKm} 公里以内 ${money(pricing.packagePriceMinor)}；${over.join("，")}（超出的部分服务结束后按实际结算，不足 1 小时、1 公里的按比例算）。`, `${money(pricing.packagePriceMinor)} for up to ${packageHours ?? ""} hours and ${pricing.packageKm} km; ${over.join(", ")} (excess is settled on actuals after service, prorated below 1 hour or 1 km).`);
}

export function validitySentence(rule: Pick<PriceRule, "validFrom" | "validTo" | "status">): string {
  return tx(`${rule.validTo === null ? `${rule.validFrom} 起一直有效。` : `${rule.validFrom} 至 ${rule.validTo} 有效。`}${rule.status === "disabled" ? "现在是停用的，不会用来报价。" : ""}`, `${rule.validTo === null ? `Valid from ${rule.validFrom}, no end.` : `Valid ${rule.validFrom} to ${rule.validTo}.`}${rule.status === "disabled" ? " Currently disabled and not used for quotes." : ""}`);
}

/**
 * 设了含公里数的一口价那句话（tenant-prices.md 17.4）。例子取「含公里数 + 4.2 公里」，超出公里数和合计用 @nozomi/domain 的
 * `overKm`、`fixedPriceWithKm`（和报价同一个函数），页面不自己写公式。
 */
export function includedKmSentence(pricing: { basePriceMinor: number; includedKm: number; overKmPerKmMinor: number }, currency: string): string {
  const money = (minor: number): string => moneyText(minor, currency);
  if (pricing.overKmPerKmMinor === 0) return tx(`每单 ${money(pricing.basePriceMinor)}，含 ${pricing.includedKm} 公里，超出不另收。`, `${money(pricing.basePriceMinor)} per order, includes ${pricing.includedKm} km, no charge beyond.`);
  const meters = pricing.includedKm * 1000 + 4200;
  const over = overKm(meters, pricing.includedKm);
  const total = fixedPriceWithKm({ model: "fixed", ...pricing }, meters);
  return tx(`每单 ${money(pricing.basePriceMinor)}，含 ${pricing.includedKm} 公里，超出每公里 ${money(pricing.overKmPerKmMinor)}（不足 1 公里按 1 公里）。按报价时的路线距离算进一口价，客人付的就是这一个价，车开绕路不另收。例：路线 ${kmText(meters)} 公里 = ${money(pricing.basePriceMinor)} + ${over} 公里 × ${money(pricing.overKmPerKmMinor)} = ${money(total)}。`, `${money(pricing.basePriceMinor)} per order, includes ${pricing.includedKm} km, ${money(pricing.overKmPerKmMinor)} per extra km (part of a km counts as 1 km). Added to the fixed price by the route distance at quote time; the customer pays this one price and detours aren't charged. e.g. route ${kmText(meters)} km = ${money(pricing.basePriceMinor)} + ${over} km × ${money(pricing.overKmPerKmMinor)} = ${money(total)}.`);
}

/** 这条价格能报出的最低数的写法（覆盖表的格子、试算的选项）：里程 + 时长写「…起」。 */
export function lowestText(pricing: Pricing, currency: string, withCurrency = false): string {
  const full = exactMoney(basePrice(pricing), currency);
  const text = withCurrency ? full : full.slice(currency.length).trim();
  return pricing.model === "mileage_time" || hasIncludedKm(pricing) ? tx(`${text} 起`, `From ${text}`) : text;
}

/** 接口里的全部价格 → 启用且没过期的那些（域里的写法）：调价规则的试算、「调完不大于 0」「碰不碰得到」都只看这些。 */
export function activePriceRules(items: readonly PriceRuleBody[], context: PriceContext): { body: PriceRuleBody; rule: PriceRule }[] {
  // 区域加价（M8-15）不是基础定价，不在价格表里，这里也不算
  return items.filter((body) => !isSurchargeModel(body.pricing_model) && !isAirportPackageModel(body.pricing_model)).flatMap((body) => {
    const rule = readRow(rowFromRule(body, context.currency), context).rule;
    return rule && priceRuleIsActive(rule, context.today) ? [{ body, rule }] : [];
  });
}
