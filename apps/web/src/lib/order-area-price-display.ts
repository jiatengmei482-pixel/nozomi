/**
 * 订单详情「行程」卡片里的区域价说明（M8-13，ADR 0073 第四部分；规范 platform-orders.md 3d）：用的价格（线路价 / 区域价）、公里数、区域加价。
 * 数都是下单时锁定在订单上的（接口给的），这里只拼字；句子主干来自 domain `included-km.ts`，和官网、邮件同一来源。
 * - 运营后台：结算价和对外价都写（「每公里 对外 330 JPY / 结算 300 JPY」，同「对外价 / 结算价」那一项的写法）；
 * - 供应商后台：只有结算价（规则 4），金额币种在前（「JPY 250」，04 第 1 节）；接口里本来就没有对外价。
 * 一口价仍然只有一个总价：这些是说明，不写成算式。没有这些数的订单返回 null（那一项不出现，页面其余照常）。
 */
import { type LocalizedText, type PricingBasis, consoleMoneyText, displayStopNumber, includedKmSummary, isCurrencyCode, parseMajor, routeMetersText, tenantIncludedKmSummary } from "@nozomi/domain";
import { charterAirportText } from "./charter-airport-copy.ts";
import { durationText, exactKmText } from "./charter-itinerary.ts";
import { itineraryCopy } from "./itinerary-texts.ts";
import { moneyText } from "./dispatch-display.ts";
import { displayName } from "./master-display.ts";
import { documentConsoleLang } from "./console-lang.ts";

/** 供应商后台选 English 时的文案（M13-14）；运营后台没有 English，照旧中文。 */
const en = (): boolean => documentConsoleLang() === "en";
const tx = (zh: string, english: string): string => (en() ? english : zh);
import { pricingBasisLines } from "./pricing-basis-display.ts";

type Money = { amount: string; currency: string };

/** 点对点用的价格（接口 `pricing_route`） */
export interface OrderPricingRoute {
  kind: "route" | "area";
  area: { id: string; name: LocalizedText | null } | null;
  to_area: { id: string; name: LocalizedText | null } | null;
}

/** 订单上锁定的含公里数（`over_km_per_km` 是结算价；运营另有 `over_km_per_km_sell`） */
export interface OrderDistanceView {
  included_km: number;
  route_meters: number;
  over_km: number;
  over_km_per_km: Money;
  over_km_per_km_sell?: Money | null;
}

/** 一端的区域加价（`area_id` 为 null = 在商品本身的区域里，不加价）；运营另有 `sell` */
export interface OrderAreaSurchargeEndView {
  area_id: string | null;
  area_name: LocalizedText | null;
  settlement: Money;
  sell?: Money | null;
  /** 机场套餐单独定价免掉的这一端（金额 0，M9P-21，ADR 0098） */
  included_in_package?: true;
}

/** 包车机场开始 / 机场结束（M9P-21，ADR 0098）：下单时匹配到的场景 */
export interface OrderCharterScenarioView {
  kind: "airport_start" | "airport_end";
  airport_id: string;
  airport_name: string;
  pricing: "own" | "inherit";
}

export interface OrderAreaSurchargeView {
  package_settlement: Money;
  pickup: OrderAreaSurchargeEndView;
  dropoff: OrderAreaSurchargeEndView;
  /** 途经加价（M9W-01，和后端约定）：每个收了途经加价的区域一项，`stop_seqs` 是第几个经停点（从 1 起）；没有经停点、旧接口没有这一项 */
  waypoints?: (OrderAreaSurchargeEndView & { stop_seqs: number[] })[];
  charter_scenario?: OrderCharterScenarioView;
}

/** 「机场套餐：成田机场接机（单独定价，已含上车加价）」「机场套餐：羽田机场送机（继承普通套餐价）」 */
export function charterScenarioLine(scenario: OrderCharterScenarioView | undefined): string | null {
  if (scenario === undefined) return null;
  const start = scenario.kind === "airport_start";
  const what = charterAirportText(start ? "order.charterScenario.airportStart" : "order.charterScenario.airportEnd", { airport: scenario.airport_name });
  const how = scenario.pricing === "own" ? charterAirportText("order.charterScenario.own", { end: charterAirportText(start ? "order.charterScenario.endPickup" : "order.charterScenario.endDropoff") }) : charterAirportText("order.charterScenario.inherit");
  return charterAirportText("order.charterScenario.line", { what, how });
}

const includedInPackage = (): string => charterAirportText("order.charterScenario.included");

export const DELETED_AREA = "（已删除的区域）";

const deletedArea = (): string => tx(DELETED_AREA, "(deleted area)");
const areaName = (area: { name: LocalizedText | null }): string => (area.name === null ? deletedArea() : displayName(area.name).text);

/** 「线路价 · 东京 23 区 → 成田周边」/「区域价 · 东京 23 区」；不知道上车区域（救援、改期后对不上）时只写知道的部分。 */
export function pricingRouteText(route: OrderPricingRoute | null | undefined): string | null {
  if (route === null || route === undefined) return null;
  if (route.kind === "area") return route.area === null ? tx("区域价", "Area price") : tx(`区域价 · ${areaName(route.area)}`, `Area price · ${areaName(route.area)}`);
  const to = route.to_area === null ? null : areaName(route.to_area);
  if (route.area === null) return to === null ? tx("线路价", "Route price") : tx(`线路价 · 下车区域 ${to}`, `Route price · drop-off area ${to}`);
  return tx(`线路价 · ${areaName(route.area)} → ${to ?? DELETED_AREA}`, `Route price · ${areaName(route.area)} → ${to ?? deletedArea()}`);
}

/** 金额 → 最小单位（币种不认识、写法不对时 null，不猜） */
function minorOf(money: Money): number | null {
  if (!isCurrencyCode(money.currency)) return null;
  try {
    return parseMajor(money.amount, money.currency);
  } catch {
    return null;
  }
}

/** 运营后台「公里数」：第一行概况、第二行每公里对外 / 结算、第三行核对用的米数。 */
export function platformDistanceLines(distance: OrderDistanceView | null | undefined): { summary: string; perKm: string; meters: string } | null {
  if (distance === null || distance === undefined) return null;
  const facts = { includedKm: distance.included_km, routeMeters: distance.route_meters, overKm: distance.over_km };
  const sell = distance.over_km_per_km_sell ?? null;
  return { summary: includedKmSummary(facts), perKm: `每公里 对外 ${sell === null ? "—" : moneyText(sell)} / 结算 ${moneyText(distance.over_km_per_km)}`, meters: routeMetersText(distance.route_meters) };
}

/** 供应商后台「公里数」：「含 30 公里 · 路线约 34.2 公里（报价时）· 超出 5 公里 × JPY 250」+ 核对用的米数。只有结算价。 */
export function tenantDistanceLines(distance: OrderDistanceView | null | undefined): { summary: string; meters: string } | null {
  if (distance === null || distance === undefined) return null;
  const perKm = minorOf(distance.over_km_per_km);
  const currency = distance.over_km_per_km.currency;
  const facts = { includedKm: distance.included_km, routeMeters: distance.route_meters, overKm: distance.over_km };
  if (en()) {
    const head = `${facts.includedKm.toLocaleString("en-US")} km included · route about ${(Math.max(0, facts.routeMeters) / 1000).toFixed(1)} km (at quote) · `;
    const over = facts.overKm <= 0 ? `${head}within the included km` : `${head}${facts.overKm.toLocaleString("en-US")} km over`;
    const tail = facts.overKm <= 0 || perKm === null || !isCurrencyCode(currency) ? "" : perKm === 0 ? ", no extra charge" : ` × ${consoleMoneyText(perKm, currency)}`;
    return { summary: `${over}${tail}`, meters: `Route ${Math.max(0, Math.trunc(distance.route_meters)).toLocaleString("en-US")} m` };
  }
  const summary = perKm === null || !isCurrencyCode(currency) ? includedKmSummary(facts) : tenantIncludedKmSummary({ ...facts, overKmPerKmMinor: perKm, currency });
  return { summary, meters: routeMetersText(distance.route_meters) };
}

/** 至少一端在加价区域里才写「区域加价」这一项（两端都在服务区域里 = 没有加价，不出现）。 */
export function hasAreaSurcharge(surcharge: OrderAreaSurchargeView | null | undefined): surcharge is OrderAreaSurchargeView {
  return surcharge !== null && surcharge !== undefined && (surcharge.pickup.area_id !== null || surcharge.dropoff.area_id !== null || (surcharge.waypoints?.length ?? 0) > 0 || surcharge.charter_scenario !== undefined);
}

const END_LABELS = { pickup: "上车", dropoff: "下车" } as const;
const IN_SERVICE_AREA = "在服务区域里，不加价";
const END_LABELS_EN = { pickup: "Pickup", dropoff: "Drop-off" } as const;

/** 途经加价那几行的开头：「经停（2、4 号点）」——编号同行程列表（上车 = 1，M9P-20），= stopSeq + 1 */
const waypointLabel = (seqs: readonly number[]): string => {
  const numbers = seqs.filter((seq) => Number.isInteger(seq) && seq >= 1).map(displayStopNumber);
  if (en()) return numbers.length === 0 ? "Stops" : itineraryCopy("areaStops", { numbers: numbers.join(", ") }, "en");
  return numbers.length === 0 ? "经停" : itineraryCopy("areaStops", { numbers: numbers.join("、") });
};

/** 运营后台「区域加价」：「上车：富士山 · 对外 1,100 JPY / 结算 1,000 JPY」「下车：在服务区域里，不加价」。 */
export function platformSurchargeLines(surcharge: OrderAreaSurchargeView | null | undefined): string[] | null {
  if (!hasAreaSurcharge(surcharge)) return null;
  return (["pickup", "dropoff"] as const).map((end) => {
    const entry = surcharge[end];
    if (entry.area_id === null) return `${END_LABELS[end]}：${IN_SERVICE_AREA}`;
    if (entry.included_in_package === true) return `${END_LABELS[end]}：${includedInPackage()}`;
    const sell = entry.sell ?? null;
    return `${END_LABELS[end]}：${areaName({ name: entry.area_name })} · 对外 ${sell === null ? "—" : moneyText(sell)} / 结算 ${moneyText(entry.settlement)}`;
  }).concat((surcharge.waypoints ?? []).map((entry) => (entry.included_in_package === true ? `${waypointLabel(entry.stop_seqs)}：${includedInPackage()}` : `${waypointLabel(entry.stop_seqs)}：${areaName({ name: entry.area_name })} · 对外 ${entry.sell == null ? "—" : moneyText(entry.sell)} / 结算 ${moneyText(entry.settlement)}`)), scenarioLines(surcharge));
}

/** 供应商后台「区域加价」：「上车：富士山 · 加 JPY 1,000」「下车：在服务区域里，不加价」。只有结算价。 */
export function tenantSurchargeLines(surcharge: OrderAreaSurchargeView | null | undefined): string[] | null {
  if (!hasAreaSurcharge(surcharge)) return null;
  if (en()) {
    return (["pickup", "dropoff"] as const).map((end) => {
      const entry = surcharge[end];
      if (entry.area_id === null) return `${END_LABELS_EN[end]}: in the service area, no surcharge`;
      if (entry.included_in_package === true) return `${END_LABELS_EN[end]}: ${includedInPackage()}`;
      return `${END_LABELS_EN[end]}: ${areaName({ name: entry.area_name })} · +${settlementText(entry.settlement)}`;
    }).concat((surcharge.waypoints ?? []).map((entry) => (entry.included_in_package === true ? `${waypointLabel(entry.stop_seqs)}: ${includedInPackage()}` : `${waypointLabel(entry.stop_seqs)}: ${areaName({ name: entry.area_name })} · +${settlementText(entry.settlement)}`)), scenarioLines(surcharge));
  }
  return (["pickup", "dropoff"] as const).map((end) => {
    const entry = surcharge[end];
    if (entry.area_id === null) return `${END_LABELS[end]}：${IN_SERVICE_AREA}`;
    if (entry.included_in_package === true) return `${END_LABELS[end]}：${includedInPackage()}`;
    return `${END_LABELS[end]}：${areaName({ name: entry.area_name })} · 加 ${settlementText(entry.settlement)}`;
  }).concat((surcharge.waypoints ?? []).map((entry) => (entry.included_in_package === true ? `${waypointLabel(entry.stop_seqs)}：${includedInPackage()}` : `${waypointLabel(entry.stop_seqs)}：${areaName({ name: entry.area_name })} · 加 ${settlementText(entry.settlement)}`)), scenarioLines(surcharge));
}

/** 机场套餐那一行放在最后（没有场景时没有） */
function scenarioLines(surcharge: OrderAreaSurchargeView): string[] {
  const line = charterScenarioLine(surcharge.charter_scenario);
  return line === null ? [] : [line];
}

function settlementText(money: Money): string {
  const minor = minorOf(money);
  return minor === null || !isCurrencyCode(money.currency) ? `${money.currency} ${money.amount}` : consoleMoneyText(minor, money.currency);
}

/**
 * 订单上锁定的计程部分（M8-30，ADR 0080；结算价，已含在基础价里）：一口价 + 区域外里程费、按计程价的订单才有。
 * 和后端约定的接口形状（订单详情的 `pricing_basis`、`mileage`，同 `distance` 的写法，金额是 `{ amount, currency }`）；旧接口、一口价的订单没有。
 */
export interface OrderMileageView {
  route_meters: number;
  included_km: number;
  km: number;
  start_price: Money;
  per_km: Money;
  fee: Money;
}

/** 金额写法：运营后台「1,500 JPY」，供应商后台「JPY 1,500」（04 第 1 节）；都是结算价 */
function auditMoney(audience: "platform" | "tenant", money: Money): string {
  if (audience === "platform") return moneyText(money);
  const minor = minorOf(money);
  return minor === null || !isCurrencyCode(money.currency) ? `${money.currency} ${money.amount}` : consoleMoneyText(minor, money.currency);
}

/** 订单详情「计价方式」那一项的几行；一口价、旧单返回 null（不出现）。 */
export function orderPricingBasisLines(audience: "platform" | "tenant", basis: PricingBasis | null | undefined, mileage: OrderMileageView | null | undefined): string[] | null {
  const facts = mileage === null || mileage === undefined ? null : { ...mileage, start_price: auditMoney(audience, mileage.start_price), per_km: auditMoney(audience, mileage.per_km), fee: auditMoney(audience, mileage.fee) };
  return pricingBasisLines(basis, facts);
}

/**
 * 包车按行程计价锁定在订单上的超公里、超时（M9W-04，ADR 0089 第 5 节；接口 `settlement.itinerary`，结算价）：量、单价和各自的钱，已含在结算价里。
 * 供应商、运营都只写结算价（规则 4）。没按行程计价的单、旧接口没有这一项。
 */
export interface OrderItineraryMoneyView {
  route_meters: number;
  route_minutes: number;
  package_km: number;
  package_minutes: number;
  over_meters: number;
  overtime_minutes: number;
  over_km_fee: Money;
  overtime_fee: Money;
  over_km_per_km: Money;
  overtime_per_hour: Money;
  /** 超时费下单时预收了没有（ADR 0091 第三节第 3 小节）：M9P-03 起的单 false；旧接口没有这一项，按 true（预收过） */
  overtime_at_booking?: boolean;
  /** 含经停点默认占用和整单缓冲的预计用时（分钟）：下单时这两项不为 0 才有 */
  estimated_minutes?: number;
}

/** 超出米数 × 每公里单价不是整的最小单位（65,722 米 × JPY 100 = 6,572.2）时，算式后面注明「按米计，四舍五入」；单价读不出来时不注。只用整数（BigInt）判断 */
function overKmRoundingNote(overMeters: number, perKm: Money): string {
  const minor = minorOf(perKm);
  if (minor === null) return "";
  return (BigInt(Math.max(0, Math.trunc(overMeters))) * BigInt(minor)) % 1_000n === 0n ? "" : itineraryCopy("overKmByMeter", {}, en() ? "en" : "zh");
}

/**
 * 「超公里 / 超时」那一项的两行（结算价）：
 * 「超公里：全程 260 公里，套餐含 200 公里，超出 60 公里 × 每公里 JPY 300 = JPY 18,000」「超时：预计 9 小时（含停留），套餐 10 小时，超出 0 分钟 × 每小时 JPY 5,000 = JPY 0」；没有为 null。
 * M9P-03 起的单下单时不收超时费（`overtime_at_booking: false`，ADR 0091 第三节第 3 小节）：不写单价和金额，写「预计超出 Z，未预收，服务后按实际提交」
 * 或「未超出套餐时长」；有含缓冲的预计用时时在前面写「预计用时（含缓冲）X，」，让供应商和客人看到同一个预计用时。旧单照旧，一字不变。
 * 超公里那一行的全程、超出公里数按米精确（M9W-09：「超出 65.722 公里 × 每公里 JPY 100 = JPY 6,572（按米计，四舍五入）」），和按米算的金额对得上。
 */
export function itineraryOverageLines(audience: "platform" | "tenant", itinerary: OrderItineraryMoneyView | null | undefined): string[] | null {
  if (itinerary === null || itinerary === undefined) return null;
  const money = (value: Money): string => auditMoney(audience, value);
  if (audience === "tenant" && en()) {
    const d = (minutes: number): string => durationText(minutes, "en");
    return [
      itineraryCopy("overKmLine", { route: exactKmText(itinerary.route_meters), packageKm: itinerary.package_km, over: exactKmText(itinerary.over_meters), perKm: money(itinerary.over_km_per_km), fee: money(itinerary.over_km_fee), note: overKmRoundingNote(itinerary.over_meters, itinerary.over_km_per_km) }, "en"),
      itinerary.overtime_at_booking === false
        ? `Overtime: ${itinerary.estimated_minutes === undefined ? "" : `estimated time (with buffer) ${d(itinerary.estimated_minutes)}, `}estimated ${d(itinerary.route_minutes)} (with stops), package ${d(itinerary.package_minutes)}, ${itinerary.overtime_minutes > 0 ? `about ${d(itinerary.overtime_minutes)} over, not charged in advance; submit the actual time after service` : "within the package time"}`
        : `Overtime: estimated ${d(itinerary.route_minutes)} (with stops), package ${d(itinerary.package_minutes)}, ${d(itinerary.overtime_minutes)} over × ${money(itinerary.overtime_per_hour)} per hour = ${money(itinerary.overtime_fee)}`,
    ];
  }
  return [
    itineraryCopy("overKmLine", {
      route: exactKmText(itinerary.route_meters),
      packageKm: itinerary.package_km,
      over: exactKmText(itinerary.over_meters),
      perKm: money(itinerary.over_km_per_km),
      fee: money(itinerary.over_km_fee),
      note: overKmRoundingNote(itinerary.over_meters, itinerary.over_km_per_km),
    }),
    itinerary.overtime_at_booking === false
      ? `超时：${itinerary.estimated_minutes === undefined ? "" : `预计用时（含缓冲）${durationText(itinerary.estimated_minutes)}，`}预计 ${durationText(itinerary.route_minutes)}（含停留），套餐 ${durationText(itinerary.package_minutes)}，${itinerary.overtime_minutes > 0 ? `预计超出 ${durationText(itinerary.overtime_minutes)}，未预收，服务后按实际提交` : "未超出套餐时长"}`
      : `超时：预计 ${durationText(itinerary.route_minutes)}（含停留），套餐 ${durationText(itinerary.package_minutes)}，超出 ${durationText(itinerary.overtime_minutes)} × 每小时 ${money(itinerary.overtime_per_hour)} = ${money(itinerary.overtime_fee)}`,
  ];
}
