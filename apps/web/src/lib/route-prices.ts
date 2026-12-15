/**
 * 点对点「线路价」（docs/design/pages/tenant-prices.md 17.3、17.4，ADR 0073 第二部分，M8-12）：
 * 新增线路价的对话框（含返程价格）怎么展开成表里的行、复制线路怎么算、保存被拒时的说法。
 * 线路价和区域价是同一种价格规则（多一个下车区域），所以行的模型、读法、批量保存都沿用 price-form.ts；这里只管线路特有的部分。
 * 不依赖浏览器，用 node:test 直接测。金额都是结算价（规则 4）。
 */
import { documentConsoleLang } from "./console-lang.ts";
import { PRICE_LIMITS, type PricingModel, applyBasisPoints, findPriceRuleOverlaps, priceRuleIsActive } from "@nozomi/domain";
import { percentTextToBasisPoints } from "./adjust-form.ts";
import { includedKmProblem, kmPairProblem, MODEL_FIELDS, type PriceContext, type PriceField, type PriceRow, type RowProblem, blankRow, liveRules, readRow, rowFields } from "./price-form.ts";
import { moneyText, readAmount } from "./product-display.ts";
import { tidyDate } from "./time-input.ts";

/** 供应商后台选 English 时的文案（M13-12）。 */
const tx = (zh: string, en: string): string => (documentConsoleLang() === "en" ? en : zh);

/** 一条线路（单向）：上车区域 → 下车区域。 */
export interface Route {
  from: string;
  to: string;
}

export const routeKey = (route: Route): string => `${route.from}>${route.to}`;
export const isRouteRow = (row: Pick<PriceRow, "toAreaId">): boolean => row.toAreaId !== null;
export const reverseOf = (route: Route): Route => ({ from: route.to, to: route.from });
export const routeOf = (row: PriceRow): Route => ({ from: row.areaId, to: row.toAreaId ?? "" });

export const ROUTE_LEAD = "给「从哪个区域上车、到哪个区域下车」单独定价，只管这一个方向。";
export const ROUTE_LEAD_2 = "有线路价的线路就用线路价，不再和区域价比谁低；没有线路价的线路照常用上面的区域价。";
export const RETURN_HELP = "填了会同时建反方向的线路价，车型组、含公里数、生效日期、启用都和去程一样。建好以后是两条独立的价格，各自改、停用、删除。";
export const INCLUDED_KM_HELP = "一口价里含多少公里。报价时按客人这一单的路线距离算，超出的部分加进一口价。";
export const KM_PRICE_HELP = "超过含的公里数以后每公里加多少。不足 1 公里按 1 公里算（和「里程 + 时长」的按比例不同）。";
export const ROUTE_LEAD_EN = "Set a separate price for “pickup in one area, drop-off in another”, for that one direction only.";
export const ROUTE_LEAD_2_EN = "Routes with a route price use it instead of comparing with area prices; routes without one use the area prices above as usual.";
export const KM_PRICE_HELP_EN = "How much is added per km beyond the included km. Part of a km counts as 1 km (unlike the prorated “mileage + time”).";
export const NO_ROUTE_DISTANCE_NOTE_EN = "When the route distance can’t be obtained (map service temporarily unavailable), this price doesn’t quote—better no quote than undercharging.";
export const NO_ROUTE_DISTANCE_NOTE = "拿不到路线距离时（地图服务暂时不可用），这条价格不报价——宁可报不出，也不少收。";

/** 线路在页面上的排列：按商品区域的先后（上车区域，再下车区域）；不在商品里的放最后。 */
export function routeOrder(areaIds: readonly string[]): (route: Route) => string {
  const at = (id: string): string => String(areaIds.indexOf(id) < 0 ? 9999 : areaIds.indexOf(id)).padStart(4, "0");
  return (route) => `${at(route.from)}|${at(route.to)}`;
}

/** 表里出现的线路（含刚添加、还没保存的；不含已经全删的没保存行）。 */
export function routesIn(rows: readonly PriceRow[], areaIds: readonly string[]): Route[] {
  const seen = new Map<string, Route>();
  for (const row of rows) if (isRouteRow(row)) seen.set(routeKey(routeOf(row)), routeOf(row));
  const order = routeOrder(areaIds);
  return [...seen.values()].sort((x, y) => order(x).localeCompare(order(y)));
}

/** 这条线路有没有算数的价格（不含将删除的、已过期的）：「返程：有 / 没有」用。 */
export function routeHasPrices(rows: readonly PriceRow[], route: Route, context: PriceContext): boolean {
  return liveRules(rows, context).some((entry) => entry.row.areaId === route.from && entry.row.toAreaId === route.to && priceRuleIsActive(entry.rule, context.today));
}

/** 这条线路上已经有（没过期的）线路价的车型组：新增对话框里默认不勾。 */
export function pricedGroups(rows: readonly PriceRow[], route: Route, context: PriceContext): Set<string> {
  return new Set(liveRules(rows, context).filter((entry) => entry.row.areaId === route.from && entry.row.toAreaId === route.to && priceRuleIsActive(entry.rule, context.today)).map((entry) => entry.row.vehicleGroupId));
}

// ───── 新增线路价（17.3.2）─────

export interface RouteDraft {
  route: Route;
  groups: string[];
  model: PricingModel;
  /** 主价格和（里程 + 时长的）其余几格、含公里数两格；格子的名字同价格表 */
  values: Record<PriceField, string>;
  /** 返程价格（只有一口价有）：空 = 不建返程 */
  returnPrice: string;
  from: string;
  to: string;
  enabled: boolean;
  attempted: boolean;
}

export type RouteDraftField = PriceField | "returnPrice" | "groups" | "from" | "to";

export function emptyRouteDraft(route: Route, groups: readonly string[], model: PricingModel, today: string): RouteDraft {
  const empty = blankRow({ areaId: route.from, toAreaId: route.to, vehicleGroupId: "", direction: null, packageHours: null }, model, today).values;
  return { route, groups: [...groups], model, values: empty, returnPrice: "", from: today, to: "", enabled: true, attempted: false };
}

/** 对话框里的话：用价格表的同一个读法（readRow）读一行样子，出错文字和表里一样。 */
export function routeDraftIssues(draft: RouteDraft, context: PriceContext): Partial<Record<RouteDraftField, string>> {
  const issues: Partial<Record<RouteDraftField, string>> = {};
  if (draft.groups.length === 0) issues.groups = tx("至少选一个车型组", "Choose at least one vehicle group");
  const probe = probeRow(draft, draft.route, draft.values);
  const reading = readRow(probe, context);
  if (reading.blank) issues.base = draft.model === "mileage_time" ? tx("请填起步价", "Enter the starting price") : tx("请填价格", "Enter the price");
  for (const problem of reading.problems) if (issues[problem.field] === undefined) issues[problem.field] = draft.model === "fixed" ? problem.text.replace(/基础价/, "价格").replace(/^Base price/, "Price") : problem.text;
  if (draft.model === "fixed" && draft.returnPrice.trim() !== "") {
    const back = readRow(probeRow(draft, reverseOf(draft.route), { ...draft.values, base: draft.returnPrice }), context);
    const problem = back.problems.find((entry) => entry.field === "base");
    if (problem) issues.returnPrice = problem.text.replace(/^基础价/, "返程价格").replace(/^Base price/, "Return price");
  }
  return issues;
}

function probeRow(draft: RouteDraft, route: Route, values: Record<PriceField, string>): PriceRow {
  // 只留这种计价方式用到的格子：切换计价方式时别的格子里剩下的字不算
  const fields = new Set<PriceField>([...MODEL_FIELDS[draft.model], ...(draft.model === "fixed" ? (["inclKm", "kmPrice"] as const) : [])]);
  const kept = Object.fromEntries(Object.entries(values).map(([field, value]) => [field, fields.has(field as PriceField) ? value : ""])) as Record<PriceField, string>;
  const row = blankRow({ areaId: route.from, toAreaId: route.to, vehicleGroupId: draft.groups[0] ?? "probe", direction: null, packageHours: null }, draft.model, draft.from, kept);
  return { ...row, from: draft.from, to: draft.to, enabled: draft.enabled };
}

export interface RoutePlan {
  outbound: PriceRow[];
  inbound: PriceRow[];
  /** 加进表里以后会和别的价格日期重叠的：去程几条、返程几条 */
  overlapOut: number;
  overlapBack: number;
}

/** 一张带返程的表单 → 表里的新行：每个车型组一行去程；填了返程价格的再一行返程（ADR 0073 第二部分第 3 节：前端展开成两条，一次批量保存）。 */
export function planRoute(rows: readonly PriceRow[], draft: RouteDraft, context: PriceContext): RoutePlan {
  const make = (route: Route, values: Record<PriceField, string>): PriceRow[] =>
    draft.groups.map((vehicleGroupId) => {
      const fields = rowFields(draft.model, context.category);
      const kept = Object.fromEntries(Object.entries(values).map(([field, value]) => [field, fields.includes(field as PriceField) ? value : ""])) as Partial<Record<PriceField, string>>;
      const row = blankRow({ areaId: route.from, toAreaId: route.to, vehicleGroupId, direction: null, packageHours: null }, draft.model, draft.from, kept);
      return { ...row, from: tidyDate(draft.from) ?? draft.from, to: draft.to.trim() === "" ? "" : (tidyDate(draft.to) ?? draft.to), enabled: draft.enabled };
    });
  const outbound = make(draft.route, draft.values);
  const inbound = draft.model === "fixed" && draft.returnPrice.trim() !== "" ? make(reverseOf(draft.route), { ...draft.values, base: draft.returnPrice }) : [];
  const counted = overlapsAmong(rows, [...outbound, ...inbound], context);
  return { outbound, inbound, overlapOut: outbound.filter((row) => counted.has(row.key)).length, overlapBack: inbound.filter((row) => counted.has(row.key)).length };
}

/** 新加的这些行里，有哪些会和表里（或彼此）日期重叠。判断用 @nozomi/domain 的 findPriceRuleOverlaps（和保存时同一个规则）。 */
function overlapsAmong(rows: readonly PriceRow[], added: readonly PriceRow[], context: PriceContext): Set<string> {
  const live = liveRules([...rows, ...added], context);
  const addedKeys = new Set(added.map((row) => row.key));
  const result = new Set<string>();
  for (const [a, b] of findPriceRuleOverlaps(live.map((entry) => entry.rule))) {
    for (const key of [live[a]?.row.key, live[b]?.row.key]) if (key !== undefined && addedKeys.has(key)) result.add(key);
  }
  return result;
}

export function routePlanText(plan: Pick<RoutePlan, "outbound" | "inbound">): string {
  if (plan.inbound.length === 0) return tx(`会建 ${plan.outbound.length} 条线路价。`, `Creates ${plan.outbound.length} route prices.`);
  return tx(`会建 ${plan.outbound.length} 条线路价，返程 ${plan.inbound.length} 条，共 ${plan.outbound.length + plan.inbound.length} 条。`, `Creates ${plan.outbound.length} route prices and ${plan.inbound.length} return prices, ${plan.outbound.length + plan.inbound.length} in all.`);
}

// ───── 复制线路（17.3.3）─────

export interface CopyDraft {
  source: Route;
  target: Route;
  groups: string[];
  adjust: "none" | "up" | "down";
  by: "percent" | "amount";
  amount: string;
  existing: "skip" | "replace";
  /** 从行的「更多」进来时只复制这一行（null = 这条线路的全部） */
  onlyRow: string | null;
  attempted: boolean;
}

export function copyDraftFor(rows: readonly PriceRow[], source: Route, context: PriceContext, onlyRow: string | null = null, target: Route = reverseOf(source), groupOrder: readonly string[] = []): CopyDraft {
  const groups = onlyRow !== null ? [rows.find((row) => row.key === onlyRow)?.vehicleGroupId ?? ""].filter((id) => id !== "") : copyGroupOptions(rows, source, context, groupOrder);
  return { source, target, groups, adjust: "none", by: "percent", amount: "", existing: "skip", onlyRow, attempted: false };
}

/** 原线路里可以复制的行：算数的（读得出来、没标将删除、没过期）。 */
function sourceRows(rows: readonly PriceRow[], source: Route, context: PriceContext, onlyRow: string | null): PriceRow[] {
  return liveRules(rows, context)
    .filter((entry) => entry.row.areaId === source.from && entry.row.toAreaId === source.to && priceRuleIsActive(entry.rule, context.today) && (onlyRow === null || entry.row.key === onlyRow))
    .map((entry) => entry.row);
}

/**
 * 复制线路的车型组选项：原线路里有价格的那些，按 `groupOrder`（页面上车型组的顺序）排，不随哪一行先改过而变（M8-12 验收观察 3）；
 * 不在 `groupOrder` 里的（已经从商品去掉的车型组）排在最后，彼此按编号。
 */
export function copyGroupOptions(rows: readonly PriceRow[], source: Route, context: PriceContext, groupOrder: readonly string[] = []): string[] {
  const rank = (id: string): number => (groupOrder.includes(id) ? groupOrder.indexOf(id) : groupOrder.length);
  return [...new Set(sourceRows(rows, source, context, null).map((row) => row.vehicleGroupId))].sort((x, y) => rank(x) - rank(y) || x.localeCompare(y));
}

export function copyDraftIssues(draft: CopyDraft, currency: string): Partial<Record<"target" | "groups" | "amount", string>> {
  const issues: Partial<Record<"target" | "groups" | "amount", string>> = {};
  if (draft.target.from === "" || draft.target.to === "") issues.target = tx("请选上车区域和下车区域", "Choose the pickup and drop-off areas");
  else if (draft.target.from === draft.target.to) issues.target = tx("上车区域和下车区域不能相同", "Pickup and drop-off areas can't be the same");
  else if (draft.target.from === draft.source.from && draft.target.to === draft.source.to) issues.target = tx("要复制到另一条线路", "Copy to another route");
  if (draft.groups.length === 0) issues.groups = tx("至少勾一个车型组", "Check at least one vehicle group");
  if (draft.adjust !== "none" && adjustOf(draft, currency) === null) issues.amount = draft.by === "percent" ? tx("请填 0.01 到 100 之间的百分比，最多 2 位小数", "Enter a percentage from 0.01 to 100 with up to 2 decimals") : tx(`请填大于 0 的金额（${currency}）`, `Enter an amount greater than 0 (${currency})`);
  return issues;
}

function adjustOf(draft: CopyDraft, currency: string): ((minor: number) => number) | null {
  if (draft.adjust === "none") return (minor) => minor;
  const sign = draft.adjust === "up" ? 1 : -1;
  if (draft.by === "percent") {
    const bp = percentTextToBasisPoints(draft.amount);
    if (bp === null || bp <= 0 || bp > 10_000) return null;
    return (minor) => applyBasisPoints(minor, sign * bp);
  }
  const read = readAmount(draft.amount, currency);
  if (!read.ok || read.minor <= 0) return null;
  return (minor) => minor + sign * read.minor;
}

export interface CopyPlan {
  /** 填进表里的新行（目标线路） */
  added: PriceRow[];
  /** 「换成复制过去的」：目标线路里日期重叠、要标成将删除的已保存行，和要去掉的没保存行 */
  replaced: string[];
  /** 目标已经有价格、按「跳过」没填的 */
  skipped: number;
  /** 调完不大于 0、没填的 */
  notPositive: number;
}

/** 复制线路：主价格（价格 / 起步价）按选择上调或下调，含公里数、超出每公里和别的数原样；车型组、生效日期、启用原样。 */
export function planCopy(rows: readonly PriceRow[], draft: CopyDraft, context: PriceContext): CopyPlan {
  const plan: CopyPlan = { added: [], replaced: [], skipped: 0, notPositive: 0 };
  const adjust = adjustOf(draft, context.currency);
  if (adjust === null || Object.keys(copyDraftIssues(draft, context.currency)).some((key) => key !== "amount")) return plan;
  const targetRows = (groupId: string): PriceRow[] => rows.filter((row) => !row.deleted && row.areaId === draft.target.from && row.toAreaId === draft.target.to && row.vehicleGroupId === groupId);
  for (const source of sourceRows(rows, draft.source, context, draft.onlyRow)) {
    if (!draft.groups.includes(source.vehicleGroupId)) continue;
    const existing = targetRows(source.vehicleGroupId).filter((row) => readRow(row, context).rule !== null);
    if (existing.length > 0 && draft.existing === "skip") {
      plan.skipped += 1;
      continue;
    }
    const sourceRule = readRow(source, context).rule;
    if (sourceRule === null) continue;
    const mainMinor = sourceRule.pricing.model === "fixed" ? sourceRule.pricing.basePriceMinor : sourceRule.pricing.model === "mileage_time" ? sourceRule.pricing.startPriceMinor : null;
    if (mainMinor === null) continue;
    const next = adjust(mainMinor);
    const floor = sourceRule.pricing.model === "mileage_time" ? 0 : 1;
    if (next < floor || next > PRICE_LIMITS.maxAmountMinor) {
      plan.notPositive += 1;
      continue;
    }
    for (const row of existing) {
      const rule = readRow(row, context).rule;
      if (rule && rule.validFrom <= (sourceRule.validTo ?? "9999-12-31") && sourceRule.validFrom <= (rule.validTo ?? "9999-12-31")) plan.replaced.push(row.key);
    }
    const added = blankRow({ areaId: draft.target.from, toAreaId: draft.target.to, vehicleGroupId: source.vehicleGroupId, direction: null, packageHours: null }, source.model, source.from, { ...source.values, base: moneyText(next, context.currency).slice(context.currency.length).trim() });
    plan.added.push({ ...added, from: source.from, to: source.to, enabled: source.enabled });
  }
  return plan;
}

/** 把复制的结果放进表里：被换掉的已保存行标成将删除，没保存的直接去掉。 */
export function applyCopy(rows: readonly PriceRow[], plan: CopyPlan): PriceRow[] {
  const replaced = new Set(plan.replaced);
  const kept = rows.flatMap((row) => (!replaced.has(row.key) ? [row] : row.id === null ? [] : [{ ...row, deleted: true }]));
  return [...kept, ...plan.added];
}

export function copyPlanText(plan: CopyPlan): string {
  const parts = [tx(`会填 ${plan.added.length} 条`, `Fills ${plan.added.length}`)];
  if (plan.skipped > 0) parts.push(tx(`跳过 ${plan.skipped} 条已经有线路价的`, `skips ${plan.skipped} that already have route prices`));
  if (plan.notPositive > 0) parts.push(tx(`${plan.notPositive} 条调完不大于 0，不填`, `${plan.notPositive} would be 0 or below after adjusting and aren't filled`));
  return documentConsoleLang() === "en" ? `${parts.join(", ")}.` : `${parts.join("，")}。`;
}

// ───── 保存被拒（17.7）─────

/**
 * 接口在批量保存里对一条线路价 / 含公里数说「不行」的原因 → 页面上的话（和对应的格子）。认不出的返回 null（用接口的 message）。
 * `name` 是出错那一格指的区域的名字（下车区域的问题指下车区域）。
 */
export function routeIssue(reason: string, field: string, name: string, currency: string): RowProblem | null {
  if (field === "to_area_id" || field === "area_id") {
    if (reason === "SAME_AREA") return { field: "base", text: tx("上车区域和下车区域相同，同一个区域请用区域价。", "Pickup and drop-off are the same area; use the area price for the same area.") };
    if (reason === "AREA_NOT_IN_PRODUCT") return { field: "base", text: tx(`「${name}」已经不在这个商品里，这条线路价保存不了。`, `“${name}” is no longer in this product, so this route price can't be saved.`) };
    if (reason === "AREA_ROLE_NOT_PRICING") return { field: "base", text: tx(`「${name}」是运营区域，不能用来定价：运营区域只决定能不能接单，不带价格。请换一个报价区域（或到区域页面把它改成「运营 + 报价」）。`, `“${name}” is an operating area and can't be used for pricing: operating areas only decide whether orders can be accepted and carry no price. Choose a pricing area (or change it to “Operating + pricing” on the Areas page).`) };
    if (reason === "NOT_APPLICABLE") return { field: "base", text: tx("只有点对点能设线路价（下车区域）。", "Only point-to-point products can set route prices (drop-off area).") };
  }
  if (field === "included_km") {
    if (reason === "REQUIRED") return { field: "inclKm", text: kmPairProblem() };
    if (reason === "OUT_OF_RANGE" || reason === "INVALID") return { field: "inclKm", text: includedKmProblem() };
    if (reason === "NOT_APPLICABLE") return { field: "inclKm", text: tx("只有点对点的一口价能设含公里数。", "Only point-to-point fixed prices can set included km.") };
  }
  if (field === "over_km_per_km") {
    if (reason === "REQUIRED") return { field: "kmPrice", text: kmPairProblem() };
    if (reason === "OUT_OF_RANGE" || reason === "INVALID") return { field: "kmPrice", text: tx(`超出每公里最多 ${moneyText(PRICE_LIMITS.maxAmountMinor, currency)}`, `Per extra km can be at most ${moneyText(PRICE_LIMITS.maxAmountMinor, currency)}`) };
    if (reason === "NOT_APPLICABLE") return { field: "kmPrice", text: tx("只有点对点的一口价能设超出每公里。", "Only point-to-point fixed prices can set per extra km.") };
  }
  return null;
}
