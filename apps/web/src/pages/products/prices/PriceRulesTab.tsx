/**
 * 「价格规则」页签（docs/design/pages/tenant-prices.md 第 3、4 节）：覆盖表 + 可编辑的价格表。
 * 表里每一行是一条价格；每个还没有价格的组合也占一行，空着等填。改完一批，一次保存（全部成功或一条都不保存）。
 * 行怎么读、缺不缺价、日期重不重叠都在 lib/price-form.ts（规则来自 @nozomi/domain）。
 */
import { useConsoleLang } from "../../../lib/console-lang-context.tsx";
import { zhEn } from "../../../lib/console-lang.ts";
import { CHARTER_SUPPLIER_PRICE_NOTE, type LocalizedText, PRICE_DIRECTIONS, PRICE_LIMITS, type PriceDirection, type PriceRule, type PricingModel, VEHICLE_GRADES, addDays, applyAdjustRules, basePrice, selectPriceRule } from "@nozomi/domain";
import { Fragment, type KeyboardEvent, type ReactNode, useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router";
import { ApiError } from "../../../api/client.ts";
import { exportPrices } from "../../../api/inventory.ts";
import { type CharterMigrationDiff, type PriceRuleBatch, type PriceRuleBody, type PriceRules, savePriceRules } from "../../../api/prices.ts";
import { usePortalSession } from "../../../auth/PortalSession.tsx";
import { Alert } from "../../../components/Alert.tsx";
import { Button } from "../../../components/Button.tsx";
import { Dialog } from "../../../components/Dialog.tsx";
import { Dropdown } from "../../../components/Dropdown.tsx";
import { Icon, type IconName } from "../../../components/Icon.tsx";
import { StatusBadge } from "../../../components/StatusBadge.tsx";
import { displayName } from "../../../lib/master-display.ts";
import {
  MODEL_FIELDS,
  type PriceContext,
  type PriceField,
  type PriceRow,
  type RowField,
  type RowState,
  blankRow,
  buildBatch,
  directionName,
  fieldName,
  isBlank,
  lowestText,
  pricingSentence,
  readRow,
  rowChange,
  rowFromRule,
  rowOverlaps,
  rowState,
  tableCoverage,
  validitySentence,
  withBlankRows,
  isStationPlace,
  isExtraSegment,
  nextSegment,
  mergePriceRow,
  rowFields,
  KM_FIELDS,
} from "../../../lib/price-form.ts";
import { type CopyDraft, type Route, type RouteDraft, NO_ROUTE_DISTANCE_NOTE, ROUTE_LEAD, ROUTE_LEAD_2, applyCopy, copyDraftFor, emptyRouteDraft, isRouteRow, planCopy, planRoute, pricedGroups, reverseOf, routeHasPrices, routeIssue, routeKey, routeOf, routeOrder, routesIn } from "../../../lib/route-prices.ts";
import { distancePriceAllowed, hasIncludedKm } from "@nozomi/domain";
import { pricingCapable, roleOf } from "../../../lib/area-roles.ts";
import { AREA_NEW_PATH } from "../../../lib/area-paths.ts";
import { NewTabLink } from "../../../components/NewTabLink.tsx";
import { AreaMapButton } from "../../areas/AreaMapDialog.tsx";
import { AddRouteDialog, CopyRouteDialog, RouteSelects } from "./RouteDialogs.tsx";
import { comboText, moneyText, plainAmountDisplay, tidyAmountDisplay } from "../../../lib/product-display.ts";
import type { ServerIssue } from "../../../lib/product-failure.ts";
import { tidyDate } from "../../../lib/time-input.ts";
import { type StepController, StepShell } from "../StepShell.tsx";
import { type StepProblem, focusAnchor } from "../frame.ts";
import { useDownload } from "../inventory/useDownload.tsx";
import { importPath } from "../../../lib/product-paths.ts";
import type { PricesShared } from "./PricesStep.tsx";
import { AreaSurchargeBlock, surchargeCellId, useSurcharges } from "./AreaSurchargeBlock.tsx";
import { DistancePriceBlock } from "./DistancePriceBlock.tsx";
import { LayerTable, LegacyPackages, MigrationDiffBanner, layerCellId, useLayerRows } from "./LayerTables.tsx";
import { LAYER_TEXT, type LayerOverlapDetail, type LayerRow, WHOLE_PRODUCT_AREA, isLayeredCharter, layerOverlapDetails, layerOverlapSentence, legacyPackageItems, readLayerRow, layerOverlaps, wholePackageItems, withWholeProductArea } from "../../../lib/charter-layers.ts";
import { readSurchargeRow, surchargeOverlaps } from "../../../lib/area-surcharge.ts";
import { CHARTER_SUPPLIER_PRICE_NOTE_EN, basePriceItems, pricingModelName } from "../../../lib/price-form.ts";
import { useLoad } from "../../../lib/use-load.ts";
import { useTenantCan } from "../../../lib/use-master-access.ts";
import type { Area, AreaSummary as TenantArea } from "../../../api/areas.ts";
import type { CharterAirports } from "../../../api/charter-airports.ts";
import type { Place } from "../../../api/master.ts";
import { AIRPORT_TABLE_ID, AirportPricesTable, airportCellId, airportCellLabel, useAirportCells } from "./AirportPricesTable.tsx";
import { type AirportEndLocation, type AirportField, airportEndLocation, airportOverlaps, areaShapesOf, readAirportCell } from "../../../lib/charter-airport-prices.ts";
import { charterAirportText } from "../../../lib/charter-airport-copy.ts";

const STATE_LOOK: Readonly<Record<RowState, { icon: IconName; tone: string }>> = {
  error: { icon: "alert-circle", tone: "danger" },
  overlap: { icon: "alert-circle", tone: "danger" },
  deleted: { icon: "minus", tone: "muted" },
  new: { icon: "circle", tone: "info" },
  changed: { icon: "circle", tone: "info" },
  blank: { icon: "alert-triangle", tone: "warning" },
  disabled: { icon: "minus", tone: "muted" },
  expired: { icon: "minus", tone: "muted" },
  upcoming: { icon: "clock", tone: "info" },
  expiring: { icon: "alert-triangle", tone: "warning" },
  active: { icon: "check", tone: "success" },
};
const FIELD_UNITS: Readonly<Partial<Record<PriceField, string>>> = { startKm: "公里", startMin: "分钟", pkgKm: "公里", inclKm: "公里" };
const FIELD_PER: Readonly<Partial<Record<PriceField, string>>> = { perKm: " / 公里", perMin: " / 分钟", overHour: " / 小时", overKm: " / 公里", kmPrice: " / 公里" };
const FIELD_UNITS_EN: Readonly<Partial<Record<PriceField, string>>> = { startKm: "km", startMin: "min", pkgKm: "km", inclKm: "km" };
const FIELD_PER_EN: Readonly<Partial<Record<PriceField, string>>> = { perKm: " / km", perMin: " / min", overHour: " / h", overKm: " / km", kmPrice: " / km" };
const cellId = (key: string, field: RowField | "direction"): string => `price-${key}-${field}`;

interface Rejection {
  title: string;
  text: string;
  items: StepProblem[];
  reload?: boolean;
}

const WHOLE_PRODUCT_EN = "Whole product";

export function PriceRulesTab({ shared }: { shared: PricesShared }) {
  const lang = useConsoleLang();
  const tx = (zh: string, en: string): string => zhEn(lang, zh, en);
  const { frame, product, prices } = shared;
  const { readOnly } = frame;
  /** 运营后台只读查看：说明文字不对供应商说「你」，不教怎么填（M1-13） */
  const onPlatform = frame.source.portal === "platform";
  const { token } = usePortalSession();
  const category = product.category;
  const station = isStationPlace(product.poi?.type);
  const context: PriceContext = useMemo(() => ({ category, currency: prices.currency, today: prices.today, station }), [category, prices.currency, prices.today, station]);
  /** 包车迁移过三层区域（M9P-07，ADR 0093）：套餐价按车型组 × 套餐填一次，加价分「行程加价」「上下车加价」两张表 */
  const layered = isLayeredCharter(category, prices);
  const productAreaIds = useMemo(() => product.areas.map((area) => area.area_id), [product.areas]);
  /** 价格表按哪些「区域」排行：迁移过的包车只有一个「整个商品」 */
  const areaIds = useMemo(() => (layered ? [WHOLE_PRODUCT_AREA] : productAreaIds), [layered, productAreaIds]);
  const groups = useMemo(() => [...product.vehicle_groups].sort((x, y) => VEHICLE_GRADES.indexOf(x.grade) - VEHICLE_GRADES.indexOf(y.grade) || x.seats - y.seats || x.code.localeCompare(y.code)), [product.vehicle_groups]);
  const groupIds = useMemo(() => groups.map((group) => group.vehicle_group_id), [groups]);
  const models = prices.available_models;
  const defaultModel: PricingModel = models[0] ?? (category === "charter" ? "charter_package" : "fixed");

  /** 每个组合内按方向 / 套餐、开始日期排好。只在打开、保存成功、重新读取时排一次：编辑中（改日期、加一段、保存被拒）行的位置不变 */
  const arrange = (list: PriceRow[]): PriceRow[] => {
    const rank = (row: PriceRow): string => {
      const variant = row.direction !== null ? String(["both", "pickup", "dropoff"].indexOf(row.direction)) : String(row.packageHours ?? 0).padStart(3, "0");
      return `${variant}|${row.from}|${row.key}`;
    };
    return [...list].sort((x, y) => rank(x).localeCompare(rank(y)));
  };
  /** 价格表里的价格：迁移过的包车只有整商品套餐价（旧的按区域套餐价另外只读显示） */
  const tableItems = (data: PriceRules): PriceRuleBody[] => (isLayeredCharter(category, data) ? wholePackageItems(data.items) : basePriceItems(data.items));
  const fresh = (data: PriceRules, extraPackages: readonly number[] = []): PriceRow[] => arrange(withBlankRows(tableItems(data).map((item) => rowFromRule(item, data.currency)), context, areaIds, groupIds, defaultModel, extraPackages));
  const download = useDownload();
  // 包车「区域加价」（M8-12a）：和价格表共用一个保存
  const surcharges = useSurcharges(prices);
  const itinerary = useLayerRows(prices, "charter_itinerary_surcharge", []);
  const updown = useLayerRows(prices, "charter_area_surcharge", productAreaIds);
  const layerRows = (): LayerRow[] => [...itinerary.rows, ...updown.rows];
  // 第四张表「机场套餐价」（M9P-22，ADR 0098）：和价格表、两张加价表共用一个保存
  const airport = useAirportCells(prices);
  const charter = category === "charter";
  const p2p = category === "point_to_point";
  const canReadAreas = useTenantCan("area.read");
  const canManageAreas = useTenantCan("area.manage");
  const tenantAreas = useLoad<TenantArea[]>(`surcharge-areas:${frame.source.portal}:${product.id}`, (charter || p2p) && (onPlatform || canReadAreas) ? frame.source.areas : null);
  // 「迁移差异 N 条」（ADR 0093 第六节第 1 小节）：按当前后台取（供应商后台 /tenant/v1，运营后台 /platform/v1）
  const migrationDiff = useLoad<CharterMigrationDiff>(`charter-migration-diff:${frame.source.portal}:${product.id}:${prices.version}`, layered ? (token) => frame.source.charterMigrationDiff(token, product.id) : null);
  // 机场套餐价要用的：商品的机场绑定、区域图形（判断机场落在①/②/③哪里）、机场坐标
  const airportBindings = useLoad<CharterAirports>(`charter-airports:${frame.source.portal}:${product.id}`, layered ? (token) => frame.source.charterAirports(token, product.id) : null);
  const boundAirports = airportBindings.state.data?.bindings ?? [];
  const airportPlaceIds = [...new Set(boundAirports.map((binding) => binding.place_id))].sort();
  const areaShapes = useLoad<Area[]>(`area-shapes:${frame.source.portal}:${product.id}`, layered && boundAirports.length > 0 ? frame.source.areaShapes : null);
  const airportPlaces = useLoad<Place[]>(`airport-places:${frame.source.portal}:${airportPlaceIds.join(",")}`, layered && airportPlaceIds.length > 0 ? (token) => Promise.all(airportPlaceIds.map((id) => frame.source.airportPlace(token, id))) : null);
  const [rows, setRows] = useState<PriceRow[]>(() => fresh(prices));
  const rowsRef = useRef(rows);
  rowsRef.current = rows;
  /** 载入最新内容时，同一格我和别人都改了的行（留的是我的，请人核对） */
  const [review, setReview] = useState<ReadonlySet<string>>(new Set());
  const adopted = useRef(prices);
  // 重新取到了价格（别人先改了之后「载入最新内容」）：换成最新的，没保存的修改重新套上去
  useEffect(() => {
    if (adopted.current === prices) return;
    adopted.current = prices;
    // 按格子合（同区域加价）：我改过的格子留我的，没动过的换成最新的；同一格别人也改了的标出来请人核对
    const base = tableItems(prices).map((item) => rowFromRule(item, prices.currency));
    const byId = new Map(base.map((row, index) => [row.id, index]));
    const merged = [...base];
    const extra: PriceRow[] = [];
    const conflicts = new Set<string>();
    for (const old of rowsRef.current) {
      const change = rowChange(old, readRow(old, context));
      if (change === "none" || change === "blank") continue;
      const at = old.id === null ? undefined : byId.get(old.id);
      if (at !== undefined) {
        const result = mergePriceRow(old, merged[at] as PriceRow, prices.currency);
        merged[at] = result.row;
        if (result.conflict) conflicts.add(result.row.key);
      } else if (change !== "deleted") extra.push({ ...old, id: null, origin: null, key: old.id === null ? old.key : `re-${old.key}` });
    }
    setRows(arrange(withBlankRows([...merged, ...extra], context, areaIds, groupIds, defaultModel)));
    setReview(conflicts);
    surcharges.adopt(prices, true);
    itinerary.adopt(prices, true);
    updown.adopt(prices, true);
    airport.adopt(prices, true);
    setRejection(null);
    setLayerOverlap(null);
    setConflictKeys(new Set());
  }, [prices]);

  const [filterArea, setFilterArea] = useState("all");
  const [filterGroup, setFilterGroup] = useState("all");
  const [onlyMissing, setOnlyMissing] = useState(false);
  const [showExpired, setShowExpired] = useState(false);
  const [coverageOpen, setCoverageOpen] = useState(product.areas.length <= 12);
  const [view, setView] = useState<string>(category === "airport_transfer" ? "pickup" : "");
  const [focused, setFocused] = useState<string | null>(null);
  const [rejection, setRejection] = useState<Rejection | null>(null);
  const [conflictKeys, setConflictKeys] = useState<ReadonlySet<string>>(new Set());
  /** 保存被拒：三层区域重叠（`AREA_LAYER_OVERLAP` / `AREA_BASE_SURCHARGE_OVERLAP`），显示在对应的表里 */
  const [layerOverlap, setLayerOverlap] = useState<LayerOverlapDetail[] | null>(null);
  const [addingPackage, setAddingPackage] = useState<{ hours: string; km: string; attempted: boolean } | null>(null);
  const [removingPackage, setRemovingPackage] = useState<number | null>(null);
  const [announce, setAnnounce] = useState("");
  // 点对点线路价（M8-12）
  const [routePick, setRoutePick] = useState<Route>({ from: "", to: "" });
  const [routePickError, setRoutePickError] = useState<string | null>(null);
  const [routeDraft, setRouteDraft] = useState<RouteDraft | null>(null);
  const [copyDraft, setCopyDraft] = useState<CopyDraft | null>(null);
  const [routeGroup, setRouteGroup] = useState("all");
  const [routeExpired, setRouteExpired] = useState(false);
  const sent = useRef<{ payload: string; key: string; batch: PriceRuleBatch } | null>(null);

  const readings = useMemo(() => new Map(rows.map((row) => [row.key, readRow(row, context)])), [rows, context]);
  const overlaps = useMemo(() => rowOverlaps(rows, context), [rows, context]);
  // 迁移过三层的包车：只在旧的按区域套餐价里有的档也列出来（格子显示没填），不被藏起来（M9P-07F）
  const legacyHoursKey = layered ? [...new Set(legacyPackageItems(prices.items).flatMap((item) => (item.package_hours === null ? [] : [item.package_hours])))].sort((x, y) => x - y).join(",") : "";
  const legacyHours = useMemo(() => (legacyHoursKey === "" ? [] : legacyHoursKey.split(",").map(Number)), [legacyHoursKey]);
  const coverage = useMemo(() => tableCoverage(rows, context, areaIds, groupIds, legacyHours), [rows, context, areaIds, groupIds, legacyHours]);
  /**
   * 「这一行的意思」例子里的套餐价（tenant-prices.md 17.2.3）：商品第一个服务区域、这个车型组和套餐、今天生效的基础定价（含没保存的修改）；没有为 null。
   */
  const charterPackagePrice = (vehicleGroupId: string, packageHours: number): number | null => {
    const firstArea = areaIds[0];
    if (firstArea === undefined) return null;
    const live = rows.flatMap((row) => {
      const rule = row.deleted ? null : (readings.get(row.key)?.rule ?? null);
      return rule ? [rule] : [];
    });
    const rule = selectPriceRule(live, { areaId: firstArea, vehicleGroupId, direction: null, packageHours, date: context.today });
    return rule !== null && rule.pricing.model === "charter_package" ? rule.pricing.packagePriceMinor : null;
  };
  const changes = rows.filter((row) => !["none", "blank"].includes(rowChange(row, readings.get(row.key) ?? readRow(row, context))));
  const changeTotal = changes.length + (layered ? itinerary.changeCount + updown.changeCount + airport.changeCount : surcharges.changeCount);
  const hasMileage = rows.some((row) => row.model === "mileage_time" && !row.deleted);
  // 点对点的一口价多「含公里数」「超出每公里」两列（17.4）；接送机、包车没有
  const valueFields: readonly PriceField[] = category === "charter" ? MODEL_FIELDS.charter_package : [...(hasMileage ? MODEL_FIELDS.mileage_time : MODEL_FIELDS.fixed), ...(p2p && models.includes("fixed") ? KM_FIELDS : [])];

  const areaName = (id: string): string => (layered && id === WHOLE_PRODUCT_AREA ? "" : productAreaIds.includes(id) ? displayName(product.areas.find((area) => area.area_id === id)?.name).text : tx("已移除的区域", "Removed area"));
  const groupName = (id: string): string => (groupIds.includes(id) ? displayName(product.vehicle_groups.find((group) => group.vehicle_group_id === id)?.name).text : tx("已移除的车型组", "Removed vehicle group"));
  /** 给已经不在这个商品里的区域 / 车型组设的价格：现在不算数（不参与报价、不算「有可用的价格」），只能看和删 */
  const isOrphan = (row: PriceRow): boolean => !areaIds.includes(row.areaId) || (row.toAreaId !== null && !areaIds.includes(row.toAreaId)) || !groupIds.includes(row.vehicleGroupId);
  const routeName = (route: Route): string => `${areaName(route.from)} → ${areaName(route.to)}`;
  const variantName = (row: Pick<PriceRow, "direction" | "packageHours">): string => (row.direction !== null ? directionName(row.direction, station) : row.packageHours !== null ? tx(`${row.packageHours} 小时`, `${row.packageHours} h`) : "");
  const rowLabel = (row: PriceRow): string => [row.toAreaId !== null ? routeName(routeOf(row)) : areaName(row.areaId), groupName(row.vehicleGroupId), variantName(row)].filter((part) => part !== "").join(" · ");
  const segmentsOf = (row: PriceRow): PriceRow[] => {
    const label = rowLabel(row);
    return (isRouteRow(row) ? routeRows : sorted).filter((other) => rowLabel(other) === label);
  };
  /**
   * 同一组合有多段日期时，这一行各个输入框（价格、日期、启用、方向、计价方式）的名字都加上「第几段，共几段」，读屏分得清是哪一段（M1-17）。
   * 输入框的名字里不带日期：日期就是正在改的内容，名字跟着打字变来变去反而难听懂。
   */
  const segmentOrdinal = (row: PriceRow): string => {
    const segments = segmentsOf(row);
    return segments.length < 2 ? "" : tx(`（第 ${segments.indexOf(row) + 1} 段，共 ${segments.length} 段）`, ` (period ${segments.indexOf(row) + 1} of ${segments.length})`);
  };
  /** 「更多操作」的名字另外带上日期（日期可能相同或没填，所以一定带序号） */
  const segmentSuffix = (row: PriceRow): string => {
    const segments = segmentsOf(row);
    if (segments.length < 2) return "";
    const dates = row.from.trim() === "" ? tx("未填开始日期", "No start date") : tx(`${row.from} 起${row.to.trim() === "" ? "" : `，到 ${row.to}`}`, `From ${row.from}${row.to.trim() === "" ? "" : ` to ${row.to}`}`);
    return tx(`（第 ${segments.indexOf(row) + 1} 段，共 ${segments.length} 段，${dates}）`, ` (period ${segments.indexOf(row) + 1} of ${segments.length}, ${dates})`);
  };

  /** 表格按区域、车型组（包车再按套餐）分在一起；同一组里保持 rows 的先后（见 arrange），不按正在改的日期重排 */
  const order = (row: PriceRow): string => {
    const area = String(areaIds.indexOf(row.areaId) < 0 ? 9999 : areaIds.indexOf(row.areaId)).padStart(4, "0");
    const group = String(groupIds.indexOf(row.vehicleGroupId) < 0 ? 9999 : groupIds.indexOf(row.vehicleGroupId)).padStart(4, "0");
    return `${area}|${group}|${String(row.packageHours ?? 0).padStart(3, "0")}`;
  };
  /** 区域价的表只放区域价；线路价另成一块（17.3） */
  const sorted = useMemo(() => rows.filter((row) => !isRouteRow(row)).sort((x, y) => order(x).localeCompare(order(y))), [rows, areaIds, groupIds]);
  /** 线路价：按线路分组（商品区域的先后），已经不在这个商品里的线路放最后；组内按车型组，同一车型组保持 rows 的先后 */
  const routeRows = useMemo(() => {
    const byRoute = routeOrder(areaIds);
    const rank = (row: PriceRow): string => `${isOrphan(row) ? 1 : 0}|${byRoute(routeOf(row))}|${String(groupIds.indexOf(row.vehicleGroupId) < 0 ? 9999 : groupIds.indexOf(row.vehicleGroupId)).padStart(4, "0")}`;
    return rows.filter(isRouteRow).sort((x, y) => rank(x).localeCompare(rank(y)));
  }, [rows, areaIds, groupIds]);
  const stateOf = (row: PriceRow): { state: RowState; text: string } => {
    const base = rowState(row, readings.get(row.key) ?? readRow(row, context), overlaps.has(row.key) || conflictKeys.has(row.key), context, rows);
    if (review.has(row.key) && (base.state === "changed" || base.state === "new")) return { state: "overlap", text: tx("别人也改过这一条，请核对", "Someone else changed this one too; please check") };
    return base.state === "overlap" && overlaps.has(row.key) ? { state: "overlap", text: tx(`和 ${overlaps.get(row.key)?.length ?? 1} 条价格的日期重叠`, `Dates overlap ${overlaps.get(row.key)?.length ?? 1} other prices`) } : base;
  };
  const hiddenExpired = sorted.filter((row) => stateOf(row).state === "expired").length;
  const visible = sorted.filter((row) => {
    const { state } = stateOf(row);
    if (["error", "overlap", "deleted", "new", "changed"].includes(state)) return true;
    if (filterArea !== "all" && row.areaId !== filterArea) return false;
    if (filterGroup !== "all" && row.vehicleGroupId !== filterGroup) return false;
    if (onlyMissing && state !== "blank") return false;
    if (!showExpired && state === "expired") return false;
    return true;
  });

  const update = (key: string, changesTo: Partial<PriceRow>, values?: Partial<Record<PriceField, string>>): void => {
    setRows((current) => current.map((row) => (row.key === key ? { ...row, ...changesTo, values: values ? { ...row.values, ...values } : row.values } : row)));
    setConflictKeys((current) => (current.has(key) ? new Set([...current].filter((entry) => entry !== key)) : current));
  };

  // ── 保存 ──
  const overlapGroups = (): { text: string; target: string }[] => {
    const seen = new Set<string>();
    const result: { text: string; target: string }[] = [];
    for (const [key, others] of overlaps) {
      for (const other of others) {
        const pair = [key, other].sort().join("|");
        if (seen.has(pair)) continue;
        seen.add(pair);
        const [a, b] = [rows.find((row) => row.key === key), rows.find((row) => row.key === other)];
        const [ra, rb] = [readings.get(key)?.rule, readings.get(other)?.rule];
        if (!a || !b || !ra || !rb) continue;
        const later = ra.validFrom >= rb.validFrom ? a : b;
        const span = (rule: typeof ra): string => (rule.validTo === null ? tx(`${rule.validFrom} 起一直有效`, `From ${rule.validFrom}, no end`) : tx(`${rule.validFrom} 至 ${rule.validTo}`, `${rule.validFrom} to ${rule.validTo}`));
        result.push({ text: `${rowLabel(a)}：${span(ra)} ↔ ${span(rb)}`, target: cellId(later.key, "from") });
      }
    }
    return result;
  };
  const surchargeAreaName = (id: string): string => {
    const area = tenantAreas.state.data?.find((entry) => entry.id === id);
    return area ? displayName(area.name).text : tenantAreas.state.status === "ready" ? tx("（已删除的区域）", "(deleted area)") : tx("（区域）", "(area)");
  };
  const surchargeLabel = (row: { areaId: string; vehicleGroupId: string; packageHours: number }): string => tx(`区域加价 · ${surchargeAreaName(row.areaId)} · ${groupName(row.vehicleGroupId)} · ${row.packageHours} 小时`, `Area surcharge · ${surchargeAreaName(row.areaId)} · ${groupName(row.vehicleGroupId)} · ${row.packageHours} h`);
  const surchargeProblems = (): StepProblem[] => {
    const found: StepProblem[] = [];
    for (const row of surcharges.rows) {
      if (row.deleted || surcharges.removing.has(row.areaId)) continue;
      for (const problem of readSurchargeRow(row, context.currency).problems) found.push({ text: `${surchargeLabel(row)}：${problem.text}`, target: surchargeCellId(row.key, problem.field) });
    }
    const seen = new Set<string>();
    for (const [key, others] of surchargeOverlaps(surcharges.rows, context.currency, surcharges.removing)) {
      for (const other of others) {
        const pair = [key, other].sort().join("|");
        if (seen.has(pair)) continue;
        seen.add(pair);
        const row = surcharges.rows.find((entry) => entry.key === key);
        if (row) found.push({ text: tx(`生效日期重叠——${surchargeLabel(row)}`, `Dates overlap — ${surchargeLabel(row)}`), target: surchargeCellId(key, "from") });
      }
    }
    return found;
  };
  const layerTitle = (row: LayerRow): string => (row.model === "charter_itinerary_surcharge" ? LAYER_TEXT.itineraryTitle : LAYER_TEXT.updownTitle);
  /** 三层加价表、旧套餐价、迁移差异里的区域名：商品的服务区域用商品里的名字，别的按供应商的区域 */
  const layerAreaName = (id: string): string => (productAreaIds.includes(id) ? areaName(id) : surchargeAreaName(id));
  const layerLabel = (row: LayerRow): string => tx(`${layerTitle(row)} · ${layerAreaName(row.areaId)} · ${groupName(row.vehicleGroupId)}${row.packageHours === null ? "" : ` · ${row.packageHours} 小时`}`, `${layerTitle(row)} · ${layerAreaName(row.areaId)} · ${groupName(row.vehicleGroupId)}${row.packageHours === null ? "" : ` · ${row.packageHours} h`}`);
  /** 两张加价表里写错了的、日期重叠的（挡住的区域不查：它们只能删） */
  const layerProblems = (): StepProblem[] => {
    const found: StepProblem[] = [];
    for (const table of [itinerary, updown]) {
      for (const row of table.rows) {
        if (row.deleted || table.blocked.has(row.areaId)) continue;
        for (const problem of readLayerRow(row, context.currency).problems) found.push({ text: `${layerLabel(row)}：${problem.text}`, target: layerCellId(row.key, problem.field) });
      }
      const seen = new Set<string>();
      for (const [key, others] of layerOverlaps(table.rows, context.currency, table.blocked)) {
        for (const other of others) {
          const pair = [key, other].sort().join("|");
          if (seen.has(pair)) continue;
          seen.add(pair);
          const row = table.rows.find((entry) => entry.key === key);
          if (row) found.push({ text: tx(`生效日期重叠——${layerLabel(row)}`, `Dates overlap — ${layerLabel(row)}`), target: layerCellId(key, "from") });
        }
      }
    }
    return found;
  };
  const extraBatch = (): PriceRuleBatch => {
    if (!layered) return surcharges.batch();
    const [a, b, c] = [itinerary.batch(), updown.batch(), airport.batch()];
    return { create: [...a.create, ...b.create, ...c.create], update: [...a.update, ...b.update, ...c.update], delete: [...a.delete, ...b.delete, ...c.delete] };
  };
  const airportLabel = (cell: Parameters<typeof airportCellLabel>[0]): string => airportCellLabel(cell, boundAirports, groupName);
  /** 机场套餐价表里写错了的、和同一格别的日期段重叠的 */
  const airportProblems = (): StepProblem[] => {
    const found: StepProblem[] = [];
    for (const cell of airport.cells) {
      for (const problem of readAirportCell(cell, context.currency).problems) found.push({ text: `${airportLabel(cell)}：${problem.text}`, target: airportCellId(cell.key, problem.field) });
    }
    for (const key of airportOverlaps(airport.cells, prices.items, context.currency)) {
      const cell = airport.cells.find((entry) => entry.key === key);
      if (cell) found.push({ text: `${airportLabel(cell)}：${charterAirportText("tenant.charterAirport.prices.overlap")}`, target: airportCellId(cell.key, "price") });
    }
    return found;
  };
  const validate = (): StepProblem[] => {
    const found: StepProblem[] = [];
    for (const row of [...sorted, ...routeRows]) {
      if (row.deleted) continue;
      for (const problem of readings.get(row.key)?.problems ?? []) found.push({ text: `${rowLabel(row)}：${problem.text}`, target: cellId(row.key, problem.field) });
    }
    for (const group of overlapGroups()) found.push({ text: tx(`生效日期重叠——${group.text}`, `Dates overlap — ${group.text}`), target: group.target });
    found.push(...(layered ? [...layerProblems(), ...airportProblems()] : surchargeProblems()));
    if (found.length === 0 && changeTotal > PRICE_LIMITS.maxBatchChanges) found.push({ text: tx(`一次最多保存 ${PRICE_LIMITS.maxBatchChanges} 条。请先取消一部分修改，或分两次保存。`, `At most ${PRICE_LIMITS.maxBatchChanges} can be saved at once. Undo some changes or save in two goes.`), target: "price-table" });
    if (found.length === 0 && product.status === "published" && changes.length > 0 && coverage.priced === 0 && !rows.some((row) => !row.deleted && !isRouteRow(row) && readings.get(row.key)?.rule?.status === "enabled" && (readings.get(row.key)?.rule?.validTo ?? "9999") >= context.today)) {
      found.push({ text: tx("这个商品已上架，至少要留 1 条启用、没过期的价格。要把价格全部停掉，请先下架。", "This product is listed, so at least 1 active, unexpired price must remain. To stop all prices, unlist it first."), target: "price-table" });
    }
    return found;
  };
  const submit = async (): Promise<string> => {
    setRejection(null);
    setLayerOverlap(null);
    const own = layered ? withWholeProductArea(buildBatch(rows, context)) : buildBatch(rows, context);
    const extra = extraBatch();
    const batch: PriceRuleBatch = { create: [...own.create, ...extra.create], update: [...own.update, ...extra.update], delete: [...own.delete, ...extra.delete] };
    const payload = JSON.stringify(batch);
    // 同样的内容重试用同一个幂等键；内容变了就换一个
    if (sent.current?.payload !== payload) sent.current = { payload, key: crypto.randomUUID(), batch };
    const saved = await savePriceRules(token, product.id, frame.version, batch, sent.current.key);
    sent.current = null;
    adopted.current = saved;
    setRows(fresh(saved));
    surcharges.adopt(saved, false);
    itinerary.adopt(saved, false);
    updown.adopt(saved, false);
    airport.adopt(saved, false);
    // 读屏状态区里上一句（如「……将删除，点保存后生效」）保存以后已经不对了，清掉（M8-12a 验收缺陷 7）
    setAnnounce("");
    setReview(new Set());
    setConflictKeys(new Set());
    shared.setPrices(saved);
    frame.saved(saved.version);
    return product.id;
  };
  /** 出错的是哪一行：先看接口在 detail 里指明的 ref（新增的）或 id（修改、删除的），没有再按提交时的顺序对回去。 */
  const batchRow = (kind: string, index: number, detail: Record<string, unknown> = {}): PriceRow | undefined => {
    const named = typeof detail["ref"] === "string" ? detail["ref"] : typeof detail["id"] === "string" ? detail["id"] : null;
    const direct = named === null ? undefined : rows.find((row) => row.key === named || row.id === named);
    if (direct) return direct;
    const batch = sent.current?.batch;
    if (!batch) return undefined;
    const key = kind === "create" ? batch.create[index]?.ref : kind === "update" ? batch.update[index]?.id : batch.delete[index];
    return rows.find((row) => row.key === key || row.id === key);
  };
  /** 被拒的是不是一条区域加价：按 ref / id 找，找不到再按提交时的顺序对回去 */
  const batchSurcharge = (kind: string, index: number, detail: Record<string, unknown> = {}) => {
    const named = typeof detail["ref"] === "string" ? detail["ref"] : typeof detail["id"] === "string" ? detail["id"] : null;
    const direct = named === null ? undefined : surcharges.rows.find((row) => row.key === named || row.id === named);
    if (direct) return direct;
    const batch = sent.current?.batch;
    if (!batch) return undefined;
    const key = kind === "create" ? batch.create[index]?.ref : kind === "update" ? batch.update[index]?.id : batch.delete[index];
    return surcharges.rows.find((row) => row.key === key || row.id === key);
  };
  /** 被拒的是不是三层加价表里的一行：按 ref / id 找，找不到再按提交时的顺序对回去 */
  const batchLayer = (kind: string, index: number, detail: Record<string, unknown> = {}): LayerRow | undefined => {
    if (!layered) return undefined;
    const all = layerRows();
    const named = typeof detail["ref"] === "string" ? detail["ref"] : typeof detail["id"] === "string" ? detail["id"] : null;
    const direct = named === null ? undefined : all.find((row) => row.key === named || row.id === named);
    if (direct) return direct;
    const batch = sent.current?.batch;
    if (!batch) return undefined;
    const key = kind === "create" ? batch.create[index]?.ref : kind === "update" ? batch.update[index]?.id : batch.delete[index];
    return all.find((row) => row.key === key || row.id === key);
  };
  /** 被拒的是不是机场套餐价表里的一格：按 ref / id 找，找不到再按提交时的顺序对回去 */
  const batchAirport = (kind: string, index: number, detail: Record<string, unknown> = {}) => {
    if (!layered) return undefined;
    const named = typeof detail["ref"] === "string" ? detail["ref"] : typeof detail["id"] === "string" ? detail["id"] : null;
    const direct = named === null ? undefined : airport.cells.find((cell) => cell.key === named || cell.id === named);
    if (direct) return direct;
    const batch = sent.current?.batch;
    if (!batch) return undefined;
    const key = kind === "create" ? batch.create[index]?.ref : kind === "update" ? batch.update[index]?.id : batch.delete[index];
    return airport.cells.find((cell) => cell.key === key || cell.id === key);
  };
  const SURCHARGE_REASONS: Readonly<Record<string, (name: string) => string>> = {
    AREA_IS_PRODUCT_AREA: (name) => tx(`「${name}」是商品的服务区域，上车、下车在那里都不加价，不能再设区域加价。请换一个商品服务区域以外的区域。`, `“${name}” is a product service area: pickups and drop-offs there have no surcharge, so it can’t have an area surcharge. Choose an area outside the service areas.`),
    AREA_NOT_USABLE: (name) => tx(`「${name}」的业务类型不是包车或通用，不能做包车的加价区域。请换一个区域，或到区域页面改它的业务类型。`, `“${name}” isn’t a charter or general area, so it can’t be a charter surcharge area. Choose another area, or change its business type on the Areas page.`),
    AREA_DISABLED: (name) => tx(`「${name}」已经停用，不能新加区域加价。请先到区域页面启用它，或换一个区域。`, `“${name}” is disabled, so no new area surcharges can be added. Enable it on the Areas page first, or choose another area.`),
    AREA_ROLE_NOT_PRICING: (name) => tx(`「${name}」是运营区域，不能做加价区域：运营区域只决定能不能接单，不带价格。请换一个报价区域（或到区域页面把它改成「运营 + 报价」）。`, `“${name}” is an operating area and can’t be a surcharge area: operating areas only decide whether orders are accepted and carry no prices. Choose a pricing area (or change it to “Operating + pricing” on the Areas page).`),
  };
  const placeServerIssues = (issues: ServerIssue[]): StepProblem[] => {
    const special = issues.find((issue) => issue.reason === "UNKNOWN_PRICE_RULE" || issue.reason === "TOO_MANY");
    if (special) {
      const count = issues.filter((issue) => issue.reason === "UNKNOWN_PRICE_RULE").length;
      setRejection(special.reason === "TOO_MANY" ? { title: tx("没有保存。", "Not saved."), text: tx(`一个商品最多 ${PRICE_LIMITS.maxPriceRulesPerProduct} 条价格。请先删掉用不到的（例如已过期的）。`, `A product can have at most ${PRICE_LIMITS.maxPriceRulesPerProduct} prices. Delete unused ones first (e.g. expired ones).`), items: [] } : { title: tx("没有保存。", "Not saved."), text: tx(`有 ${count} 条价格已经被别人删除了。请点「重新读取价格」后再保存。`, `${count} prices were deleted by someone else. Click “Reload prices” and save again.`), items: [], reload: true });
      return [{ text: "", target: "" }].slice(1);
    }
    const FIELD_BY_PATH: Readonly<Record<string, RowField>> = { base_price: "base", start_price: "base", start_meters: "startKm", start_minutes: "startMin", per_km: "perKm", per_minute: "perMin", min_price: "min", package_km: "pkgKm", package_price: "pkgPrice", overtime_per_hour: "overHour", over_km_per_km: "overKm", valid_from: "from", valid_to: "to" };
    return issues.flatMap((issue) => {
      const match = /^\/(create|update|delete)\/(\d+)(?:\/([a-z_]+))?/.exec(issue.path);
      const airportCell = match ? batchAirport(match[1] ?? "", Number(match[2]), issue.detail) : undefined;
      if (airportCell) {
        const path = match?.[3] ?? "";
        const field: AirportField = path === "package_km" ? "km" : path === "over_km_per_km" ? "overKm" : path === "overtime_per_hour" ? "overtime" : "price";
        return [{ text: `${airportLabel(airportCell)}：${issue.message}`, target: airportCellId(airportCell.key, field) }];
      }
      const layerRow = match ? batchLayer(match[1] ?? "", Number(match[2]), issue.detail) : undefined;
      if (layerRow) {
        const name = layerAreaName(layerRow.areaId);
        const text = issue.reason === "AREA_IS_PRODUCT_AREA" ? LAYER_TEXT.baseAreaRow : (SURCHARGE_REASONS[issue.reason]?.(name) ?? issue.message);
        const path = match?.[3] ?? "";
        const field = path === "dropoff_surcharge" ? "dropoff" : path === "pickup_surcharge" ? "pickup" : path === "valid_from" ? "from" : path === "valid_to" ? "to" : layerRow.model === "charter_itinerary_surcharge" ? "amount" : "pickup";
        return [{ text: `${layerLabel(layerRow)}：${text}`, target: layerCellId(layerRow.key, field) }];
      }
      const surcharge = !layered && match ? batchSurcharge(match[1] ?? "", Number(match[2]), issue.detail) : undefined;
      if (surcharge) {
        const name = surchargeAreaName(surcharge.areaId);
        const text = SURCHARGE_REASONS[issue.reason]?.(name) ?? issue.message;
        const field = match?.[3] === "dropoff_surcharge" ? "dropoff" : match?.[3] === "valid_from" ? "from" : match?.[3] === "valid_to" ? "to" : "pickup";
        surcharges.setExpanded(new Set([...surcharges.expanded, surcharge.areaId]));
        return [{ text: `${surchargeLabel(surcharge)}：${text}`, target: surchargeCellId(surcharge.key, field) }];
      }
      const row = match ? batchRow(match[1] ?? "", Number(match[2]), issue.detail) : undefined;
      if (!row) return [];
      // 线路价、含公里数、区域用途（M8-12，17.7）：说清是哪个区域、哪一格
      const path = match?.[3] ?? "";
      if (isRouteRow(row) || path === "included_km" || (path === "over_km_per_km" && row.model === "fixed") || issue.reason === "AREA_ROLE_NOT_PRICING") {
        const named = path === "to_area_id" && row.toAreaId !== null ? areaName(row.toAreaId) : areaName(row.areaId);
        const special = routeIssue(issue.reason, path, named, context.currency);
        if (special) return [{ text: `${rowLabel(row)}：${special.text}`, target: cellId(row.key, special.field) }];
      }
      const text = issue.reason === "AREA_NOT_IN_PRODUCT" ? tx(`「${areaName(row.areaId)}」已经不在这个商品里，这条价格保存不了。`, `“${areaName(row.areaId)}” is no longer in this product, so this price can’t be saved.`) : issue.reason === "VEHICLE_GROUP_NOT_IN_PRODUCT" ? tx(`「${groupName(row.vehicleGroupId)}」已经不在这个商品里，这条价格保存不了。`, `“${groupName(row.vehicleGroupId)}” is no longer in this product, so this price can’t be saved.`) : issue.message;
      return [{ text: `${rowLabel(row)}：${text}`, target: cellId(row.key, FIELD_BY_PATH[match?.[3] ?? ""] ?? "from") }];
    });
  };
  const handleRejection = (err: unknown): boolean => {
    if (!(err instanceof ApiError)) return false;
    if (err.code === "VALIDATION_FAILED" && Array.isArray(err.details["issues"]) && (err.details["issues"] as { reason?: string }[]).some((issue) => issue.reason === "UNKNOWN_PRICE_RULE" || issue.reason === "TOO_MANY")) {
      placeServerIssues((err.details["issues"] as { reason?: string; path?: string }[]).map((issue) => ({ path: issue.path ?? "", reason: issue.reason ?? "", message: "", detail: {} })));
      return true;
    }
    const sentBatch = sent.current?.batch;
    const usesArea = (entry: { pricing_model: string; to_area_id?: string | null }): boolean => entry.pricing_model === "charter_area_surcharge" || entry.pricing_model === "charter_itinerary_surcharge" || (entry.to_area_id ?? null) !== null;
    if (err.status === 404 && /区域/.test(err.message) && sentBatch && [...sentBatch.create, ...sentBatch.update].some(usesArea)) {
      const known = (id: string | null | undefined): boolean => id === null || id === undefined || (tenantAreas.state.data ?? []).some((area) => area.id === id);
      const count = [...sentBatch.create, ...sentBatch.update].filter((entry) => usesArea(entry) && (!known(entry.area_id) || !known(entry.to_area_id))).length;
      setRejection({ title: tx("没有保存。", "Not saved."), text: tx(`有 ${Math.max(1, count)} 条价格用到的区域已经不在了（可能刚被删除）。请点「重新读取价格」后再保存。`, `${Math.max(1, count)} prices use areas that no longer exist (maybe just deleted). Click “Reload prices” and save again.`), items: [], reload: true });
      tenantAreas.reload();
      return true;
    }
    if (err.code === "PUBLISH_CHECK_FAILED") {
      setRejection({ title: tx("没有保存。", "Not saved."), text: tx("这个商品已上架，至少要留 1 条启用、没过期的价格。要把价格全部停掉，请先下架。", "This product is listed, so at least 1 active, unexpired price must remain. To stop all prices, unlist it first."), items: [] });
      return true;
    }
    // 三层区域重叠（ADR 0093 第七节第 1、2 条）：写出两个区域名和重叠面积，显示在对应的表里
    // 没迁移的商品（M9P-06 的同层 / ①③校验）同样写出区域名和面积，指到区域加价那张表（M9P-07F）
    if (err.code === "AREA_LAYER_OVERLAP" || err.code === "AREA_BASE_SURCHARGE_OVERLAP") {
      const found = layerOverlapDetails(err.details);
      const sentences = found.map(layerOverlapSentence);
      if (layered) setLayerOverlap(found);
      const target = !layered ? "surcharge-title" : found.some((entry) => entry.layer === "itinerary") ? "itinerary-title" : "updown-title";
      setRejection({ title: tx("没有保存。", "Not saved."), text: sentences.length > 0 ? tx("有区域重叠，所以这一批都没有保存。", "Areas overlap, so none of this batch was saved.") : err.message, items: sentences.map((text) => ({ text, target })) });
      return true;
    }
    // 不看页面以为的布局（M9P-07F）：页面打开后商品才被迁移（或反过来）时，后端按现在的布局拒收；
    // 这里只提示重新读取，读回来按新布局显示，不会每次保存都落到通用报错
    if (err.code === "CHARTER_LEGACY_READ_ONLY" || err.code === "CHARTER_LAYOUT_NOT_MIGRATED") {
      setRejection({ title: tx("没有保存。", "Not saved."), text: /[一-鿿]/.test(err.message) ? err.message : tx("迁移前的旧数据是只读的，请点「重新读取价格」后再保存。", "Pre-migration data is read-only. Click “Reload prices” and save again."), items: [], reload: true });
      return true;
    }
    if (err.code !== "PRICE_RULE_CONFLICT") return false;
    const conflicts = Array.isArray(err.details["conflicts"]) ? (err.details["conflicts"] as { id?: string; ref?: string; valid_from?: string; valid_to?: string | null; with?: { id?: string; ref?: string; valid_from?: string; valid_to?: string | null }[] }[]) : [];
    const findBase = (entry: { id?: string; ref?: string }): PriceRow | undefined => rows.find((row) => (entry.id !== undefined && row.id === entry.id) || (entry.ref !== undefined && row.key === entry.ref));
    const findSurcharge = (entry: { id?: string; ref?: string }) => surcharges.rows.find((row) => (entry.id !== undefined && row.id === entry.id) || (entry.ref !== undefined && row.key === entry.ref));
    const find = (entry: { id?: string; ref?: string }): { key: string; label: string; target: string; areaId?: string } | undefined => {
      const base = findBase(entry);
      if (base) return { key: base.key, label: rowLabel(base), target: cellId(base.key, "from") };
      const layerRow = layered ? layerRows().find((row) => (entry.id !== undefined && row.id === entry.id) || (entry.ref !== undefined && row.key === entry.ref)) : undefined;
      if (layerRow) return { key: layerRow.key, label: layerLabel(layerRow), target: layerCellId(layerRow.key, "from") };
      const airportCell = layered ? airport.cells.find((cell) => (entry.id !== undefined && cell.id === entry.id) || (entry.ref !== undefined && cell.key === entry.ref)) : undefined;
      if (airportCell) return { key: airportCell.key, label: airportLabel(airportCell), target: airportCellId(airportCell.key, "price") };
      const surcharge = findSurcharge(entry);
      return surcharge ? { key: surcharge.key, label: surchargeLabel(surcharge), target: surchargeCellId(surcharge.key, "from"), areaId: surcharge.areaId } : undefined;
    };
    const span = (entry: { valid_from?: string; valid_to?: string | null }): string => (entry.valid_to ? tx(`${entry.valid_from} 至 ${entry.valid_to}`, `${entry.valid_from} to ${entry.valid_to}`) : tx(`${entry.valid_from} 起一直有效`, `From ${entry.valid_from}, no end`));
    const keys = new Set<string>();
    const openAreas = new Set<string>();
    const items: StepProblem[] = [];
    let unknown = conflicts.length === 0;
    for (const conflict of conflicts) {
      const row = find(conflict);
      if (!row) {
        unknown = true;
        continue;
      }
      keys.add(row.key);
      if (row.areaId !== undefined) openAreas.add(row.areaId);
      for (const other of conflict.with ?? []) {
        const otherRow = find(other);
        if (otherRow) keys.add(otherRow.key);
        else unknown = true;
        items.push({ text: tx(`${row.label}：${span(conflict)} ↔ ${span(other)}${otherRow ? "" : "（别人刚加的）"}`, `${row.label}: ${span(conflict)} ↔ ${span(other)}${otherRow ? "" : " (just added by someone else)"}`), target: row.target });
      }
    }
    if (openAreas.size > 0) surcharges.setExpanded(new Set([...surcharges.expanded, ...openAreas]));
    setConflictKeys(keys);
    setRejection({ title: tx("没有保存。", "Not saved."), text: tx(`有 ${Math.max(1, conflicts.length)} 条价格的生效日期和已有的价格重叠，所以这一批都没有保存。改好以后再点保存。${unknown ? "请点「重新读取价格」后再检查。" : ""}`, `The dates of ${Math.max(1, conflicts.length)} prices overlap existing prices, so none of this batch was saved. Fix them and click Save again.${unknown ? " Click “Reload prices” and check again." : ""}`), items, reload: unknown });
    return true;
  };
  useEffect(() => {
    if (rejection) document.getElementById("price-rejection")?.focus();
  }, [rejection]);

  const controller: StepController = {
    dirty: changeTotal > 0,
    missing: { count: 0, anchor: null },
    validate,
    submit,
    placeServerIssues,
    handleRejection,
    reload: shared.reloadPrices,
    keepsEditsOnReload: true,
    successText: () => {
      const own = buildBatch(rows, context);
      const extra = extraBatch();
      const [created, updated, deleted] = [own.create.length + extra.create.length, own.update.length + extra.update.length, own.delete.length + extra.delete.length];
      return created + updated === 0 ? tx(`已删除 ${deleted} 条价格`, `Deleted ${deleted} prices`) : tx(`已保存 ${created + updated + deleted} 条价格`, `Saved ${created + updated + deleted} prices`);
    },
    summary:
      changeTotal > 0 ? (
        <span className={changeTotal >= 400 ? "price-summary price-summary--warning" : "price-summary"}>{changeTotal >= 400 ? tx(`未保存的修改已经有 ${changeTotal} 条，一次最多保存 ${PRICE_LIMITS.maxBatchChanges} 条，请先保存。`, `There are already ${changeTotal} unsaved changes; at most ${PRICE_LIMITS.maxBatchChanges} can be saved at once. Save first.`) : tx(`有 ${changeTotal} 条未保存的修改`, `${changeTotal} unsaved changes`)}</span>
      ) : (
        tx(`${coverage.total} 个组合里 ${coverage.priced} 个有价格`, `${coverage.priced} of ${coverage.total} combinations have prices`)
      ),
  };

  // ── 包车的套餐 ──
  const packageIssue = (draft: { hours: string; km: string }): { hours: string | null; km: string | null } => {
    const hours = /^\d+$/.test(draft.hours.trim()) ? Number(draft.hours.trim()) : null;
    const km = /^\d+$/.test(draft.km.trim()) ? Number(draft.km.trim()) : null;
    return {
      hours: hours === null || hours < 1 || hours > PRICE_LIMITS.maxPackageHours ? tx(`请填 1 到 ${PRICE_LIMITS.maxPackageHours} 之间的整数`, `Enter a whole number from 1 to ${PRICE_LIMITS.maxPackageHours}`) : coverage.packages.includes(hours) ? tx(`已经有 ${hours} 小时的套餐了`, `There is already a ${hours}-hour package`) : null,
      km: km === null || km < 1 || km > PRICE_LIMITS.maxPackageKm ? tx(`请填 1 到 ${PRICE_LIMITS.maxPackageKm} 之间的整数`, `Enter a whole number from 1 to ${PRICE_LIMITS.maxPackageKm}`) : null,
    };
  };
  const addPackage = (): void => {
    if (!addingPackage) return;
    const issue = packageIssue(addingPackage);
    if (issue.hours !== null || issue.km !== null) return setAddingPackage({ ...addingPackage, attempted: true });
    const hours = Number(addingPackage.hours.trim());
    const added = areaIds.flatMap((areaId) => groupIds.map((vehicleGroupId) => blankRow({ areaId, vehicleGroupId, direction: null, packageHours: hours }, "charter_package", context.today, { pkgKm: addingPackage.km.trim() })));
    setRows((current) => [...current, ...added]);
    setView(String(hours));
    setAddingPackage(null);
    const first = added[0];
    if (first) requestAnimationFrame(() => focusAnchor(cellId(first.key, "pkgPrice")));
  };
  const removePackage = (hours: number): void => {
    setRows((current) => current.filter((row) => !(row.packageHours === hours && row.id === null)).map((row) => (row.packageHours === hours ? { ...row, deleted: true } : row)));
    setRemovingPackage(null);
  };

  const onTableKey = (event: KeyboardEvent<HTMLTableElement>): void => {
    const target = event.target as HTMLElement;
    const column = target.getAttribute("data-col");
    if (event.key !== "Enter" || column === null || target.tagName !== "INPUT") return;
    event.preventDefault();
    const cells = [...event.currentTarget.querySelectorAll<HTMLElement>(`input[data-col="${column}"]`)];
    cells[cells.indexOf(target) + (event.shiftKey ? -1 : 1)]?.focus();
  };

  const focusedRow = rows.find((row) => row.key === focused) ?? null;
  const meaning = (route: boolean): ReactNode => {
    if (!focusedRow || isRouteRow(focusedRow) !== route) return route ? tx("点线路价表里的任何一行，这里会用一句话说明这一行的价格。", "Click any row in the route price table to see that row’s price explained in one sentence here.") : tx("点表格里的任何一行，这里会用一句话说明这一行的价格。", "Click any row in the table to see that row’s price explained in one sentence here.");
    const reading = readings.get(focusedRow.key);
    const label = rowLabel(focusedRow);
    /** 基础价不是取整单位的整数倍时，报价会和填的数不一样（里程 + 时长的不说：它的结果本来就不固定）。数用和报价同一个函数算。 */
    const roundedNote = (rule: PriceRule | null): ReactNode => {
      if (rule === null || rule.pricing.model === "mileage_time" || prices.rounding_unit <= 1) return null;
      const quoted = applyAdjustRules(basePrice(rule.pricing, {}, rule.packageHours), [], prices.rounding_unit);
      if (quoted.finalMinor === null || quoted.finalMinor === quoted.baseMinor) return null;
      return (
        <span className="price-meaning__rounded">
          <Icon name="alert-triangle" />
          {tx(`取整单位是 ${moneyText(prices.rounding_unit, context.currency)}，报价时会取整成 ${moneyText(quoted.finalMinor, context.currency)}。`, `The rounding unit is ${moneyText(prices.rounding_unit, context.currency)}; quotes are rounded to ${moneyText(quoted.finalMinor, context.currency)}.`)}
        </span>
      );
    };
    if (!reading || reading.blank) return tx(`${label}——还没有价格。客人询价这个组合时报不出价。`, `${label} — no price yet. Customers asking for this combination can’t be quoted.`);
    const openEnded = focusedRow.id === null && focusedRow.from.trim() === "" ? nextSegment(rows, focusedRow, context).openEnded : null;
    const openRule = openEnded === null ? null : (readings.get(openEnded.key)?.rule ?? null);
    if (openRule !== null) return tx(`${label}——新加的一段，请填从哪天开始。上一段「${openRule.validFrom} 起一直有效」没有结束日期：填好开始日期后，这里会出现按钮，一键把上一段的结束日期改成前一天。`, `${label} — a new period; enter its start date. The previous period “from ${openRule.validFrom}, no end” has no end date: once you enter the start date, a button appears here to end the previous period the day before.`);
    const overlapWith = (overlaps.get(focusedRow.key) ?? []).map((key) => rows.find((row) => row.key === key)).filter((row): row is PriceRow => row !== undefined);
    return (
      <>
        {reading.rule ? tx(`${label}——${route ? `只管在${areaName(focusedRow.areaId)}上车、在${areaName(focusedRow.toAreaId ?? "")}下车的单，反方向不算。` : ""}${pricingSentence(reading.rule.pricing, reading.rule.packageHours, context.currency)}${route ? "这条线路有了线路价，就不再用区域价，即使区域价更低。" : ""}${validitySentence(reading.rule)}`, `${label} — ${route ? `Only orders picked up in ${areaName(focusedRow.areaId)} and dropped off in ${areaName(focusedRow.toAreaId ?? "")}; not the reverse direction. ` : ""}${pricingSentence(reading.rule.pricing, reading.rule.packageHours, context.currency)}${route ? " Once a route has a route price, the area price isn’t used, even if lower." : ""}${validitySentence(reading.rule)}`) : tx(`${label}——`, `${label} —`)}
        {reading.problems.map((problem) => (
          <strong key={`${problem.field}${problem.text}`} className="price-meaning__problem">{` ${problem.text}。`}</strong>
        ))}
        {reading.notes.map((note) => (
          <span key={note}>{` ${note}`}</span>
        ))}
        {roundedNote(reading.rule)}
        {reading.rule !== null && hasIncludedKm(reading.rule.pricing) && (
          <span className="price-meaning__rounded">
            <Icon name="alert-triangle" />
            {NO_ROUTE_DISTANCE_NOTE}
          </span>
        )}
        {route && reading.rule !== null && !routeHasPrices(rows, reverseOf(routeOf(focusedRow)), context) && (
          <span>
            {tx(` 反方向（${routeName(reverseOf(routeOf(focusedRow)))}）还没有线路价，用的是区域价。`, ` The reverse direction (${routeName(reverseOf(routeOf(focusedRow)))}) has no route price and uses the area price.`)}
            {!readOnly && !isOrphan(focusedRow) && (
              <Button size="sm" variant="text" onClick={() => setCopyDraft(copyDraftFor(rows, routeOf(focusedRow), context, null, undefined, groupIds))}>
                {tx("建返程", "Create return")}
              </Button>
            )}
          </span>
        )}
        {overlapWith.map((other) => {
          const [mine, theirs] = [reading.rule, readings.get(other.key)?.rule];
          if (!mine || !theirs) return null;
          const canTrim = !readOnly && theirs.validFrom < mine.validFrom;
          const until = addDays(mine.validFrom, -1);
          return (
            <span key={other.key} className="price-meaning__overlap">
              <strong>{tx(" 和这个组合的另一条价格日期重叠：", " Dates overlap another price for this combination: ")}</strong>
              {tx(`「${theirs.validTo === null ? `${theirs.validFrom} 起一直有效` : `${theirs.validFrom} 至 ${theirs.validTo}`}，${lowestText(theirs.pricing, context.currency, true)}」。`, `“${theirs.validTo === null ? `from ${theirs.validFrom}, no end` : `${theirs.validFrom} to ${theirs.validTo}`}, ${lowestText(theirs.pricing, context.currency, true)}”.`)}
              {canTrim && (
                <Button
                  size="sm"
                  onClick={() => {
                    update(other.key, { to: until });
                    setAnnounce(tx(`已把「${theirs.validFrom} 起」那一条的结束日期改成 ${until}`, `Changed the end date of the price from ${theirs.validFrom} to ${until}`));
                  }}
                >{tx(`把那一条的结束日期改成 ${until}`, `Set that price’s end date to ${until}`)}</Button>
              )}
              <Button size="sm" variant="text" onClick={() => focusAnchor(cellId(other.key, "from"))}>
                {tx("到那一行", "Go to that row")}
              </Button>
            </span>
          );
        })}
      </>
    );
  };

  const viewOptions: { value: string; label: string }[] =
    category === "airport_transfer" ? (["pickup", "dropoff"] as const).map((direction) => ({ value: direction, label: directionName(direction, station) })) : category === "charter" ? coverage.packages.map((hours) => ({ value: String(hours), label: tx(`${hours} 小时`, `${hours} h`) })) : [];
  const currentView = viewOptions.some((option) => option.value === view) ? view : (viewOptions[0]?.value ?? "");
  const comboOf = (areaId: string, vehicleGroupId: string): (typeof coverage.combos)[number] | undefined =>
    coverage.combos.find((combo) => combo.areaId === areaId && combo.vehicleGroupId === vehicleGroupId && (category === "airport_transfer" ? combo.direction === currentView : category === "charter" ? String(combo.packageHours) === currentView : true));
  const missingIn = (value: string): number => coverage.combos.filter((combo) => combo.state === "missing" && (category === "airport_transfer" ? combo.direction === value : String(combo.packageHours) === value)).length;
  const jumpTo = (areaId: string, vehicleGroupId: string): void => {
    setFilterArea(areaId);
    setFilterGroup(vehicleGroupId);
    setOnlyMissing(false);
    requestAnimationFrame(() => {
      const row = sorted.find((entry) => entry.areaId === areaId && entry.vehicleGroupId === vehicleGroupId && !entry.deleted && (category !== "charter" || String(entry.packageHours) === currentView));
      if (row) focusAnchor(`price-row-${row.key}`);
    });
  };

  // ── 点对点线路价（17.3）──
  const tenantAreaById = new Map((tenantAreas.state.data ?? []).map((area) => [area.id, area]));
  /** 两个区域下拉的选项：这个商品的服务区域里能挂价格的（ADR 0075；区域的用途取不到时按「运营 + 报价」算） */
  const routeAreas = pricingCapable(product.areas.map((area) => ({ id: area.area_id, name: displayName(area.name).text, role: tenantAreaById.get(area.area_id) ? roleOf(tenantAreaById.get(area.area_id) as TenantArea) : undefined })));
  const routeStates = new Map(routeRows.map((row) => [row.key, stateOf(row).state]));
  const routeExpiredCount = routeRows.filter((row) => routeStates.get(row.key) === "expired").length;
  const visibleRoutes = routeRows.filter((row) => {
    const state = routeStates.get(row.key) ?? "active";
    if (["error", "overlap", "deleted", "new", "changed"].includes(state)) return true;
    if (routeGroup !== "all" && row.vehicleGroupId !== routeGroup) return false;
    return routeExpired || state !== "expired";
  });
  const pendingChanges = changeTotal;
  const confirmRoute = (): void => {
    if (routePick.from === "" || routePick.to === "") {
      setRoutePickError(tx("请选上车区域和下车区域", "Choose a pickup area and a drop-off area"));
      document.getElementById(routePick.from === "" ? "route-pick-from" : "route-pick-to")?.focus();
      return;
    }
    setRoutePickError(null);
    const priced = pricedGroups(rows, routePick, context);
    setRouteDraft(emptyRouteDraft(routePick, groupIds.filter((id) => !priced.has(id)), models.includes("fixed") ? "fixed" : defaultModel, context.today));
  };
  const addRoute = (draft: RouteDraft): void => {
    const plan = planRoute(rows, draft, context);
    setRows((current) => [...current, ...plan.outbound, ...plan.inbound]);
    setRouteDraft(null);
    setRoutePick({ from: "", to: "" });
    setRouteGroup("all");
    setAnnounce(tx(`已添加 ${plan.outbound.length} 条线路价${plan.inbound.length > 0 ? `和 ${plan.inbound.length} 条返程` : ""}，还没有保存`, `Added ${plan.outbound.length} route prices${plan.inbound.length > 0 ? ` and ${plan.inbound.length} returns` : ""}; not saved yet`));
    const first = plan.outbound[0];
    if (first) requestAnimationFrame(() => focusAnchor(cellId(first.key, "base")));
  };
  const copyRoute = (draft: CopyDraft): void => {
    const plan = planCopy(rows, draft, context);
    setRows((current) => applyCopy(current, plan));
    setCopyDraft(null);
    setRouteGroup("all");
    setAnnounce(tx(`已填 ${plan.added.length} 条线路价（${routeName(draft.target)}），还没有保存`, `Filled ${plan.added.length} route prices (${routeName(draft.target)}); not saved yet`));
    const first = plan.added[0];
    if (first) requestAnimationFrame(() => focusAnchor(cellId(first.key, "base")));
  };

  const noPackages = category === "charter" && coverage.packages.length === 0;
  /** 覆盖表的行：迁移过的包车只有一行「整个商品」 */
  const coverageAreas: { area_id: string; name: LocalizedText }[] = layered ? [{ area_id: WHOLE_PRODUCT_AREA, name: lang === "en" ? { en: WHOLE_PRODUCT_EN } : { zh: "整个商品" } }] : product.areas;
  const groupNameOf = (id: string): string => groupName(id);
  const layerGroups = groups.map((group) => ({ id: group.vehicle_group_id, name: displayName(group.name).text, passengers: group.passengers, luggage: group.luggage }));
  const overlapFor = (layer: "itinerary" | "updown"): LayerOverlapDetail[] => (layerOverlap ?? []).filter((entry) => (entry.layer === "itinerary") === (layer === "itinerary"));
  // 表头的区域数不算挡住的区域（商品基础价区域上的③：标红、只能删，M9P-07F）
  const layerAreaCount = (state: { rows: LayerRow[]; added: string[]; blocked: ReadonlySet<string> }): number =>
    new Set([...state.rows.filter((row) => !row.deleted).map((row) => row.areaId), ...state.added].filter((areaId) => !state.blocked.has(areaId))).size;
  /** 继承价（ADR 0098 第三节第 4 小节）：普通套餐价和两张加价表都用页面上现在的内容（含没保存的修改）；机场那一端落在哪按区域图形算 */
  const airportInherit = () => {
    const shapes = areaShapes.state.data ?? [];
    const live = (table: { rows: LayerRow[] }) => table.rows.flatMap((row) => (row.deleted ? [] : [readLayerRow(row, context.currency).rule].filter((rule): rule is PriceRule => rule !== null)));
    const surchargeRules = [...live(itinerary), ...live(updown)];
    const shapesFor = (ids: ReadonlySet<string>) => shapes.filter((area) => ids.has(area.id)).map(areaShapesOf);
    const product1 = shapesFor(new Set(productAreaIds));
    const updownShapes = shapesFor(new Set(updown.rows.filter((row) => !row.deleted).map((row) => row.areaId)));
    const itineraryShapes = shapesFor(new Set(itinerary.rows.filter((row) => !row.deleted).map((row) => row.areaId)));
    const locations = new Map<string, AirportEndLocation>();
    if (areaShapes.state.data !== null) {
      for (const binding of boundAirports) {
        const place = airportPlaces.state.data?.find((entry) => entry.id === binding.place_id);
        if (place) locations.set(binding.area_id, airportEndLocation(place.location, { product: product1, updown: updownShapes, itinerary: itineraryShapes }));
      }
    }
    return { normalPrice: charterPackagePrice, surchargeRules, locations };
  };
  const CoverageHeading = charter ? "h4" : "h3";
  const surchargeAreaCount = new Set(surcharges.rows.filter((row) => !surcharges.removing.has(row.areaId) && (row.origin === null ? !row.deleted : row.enabled || surcharges.restoring.has(row.areaId))).map((row) => row.areaId)).size;
  const header = (field: PriceField): string => {
    if (field === "kmPrice") return tx(`${hasMileage ? "超出含公里数后每公里" : "超出每公里"}（${context.currency} / 公里）`, `${hasMileage ? "Per km beyond the included km" : "Per extra km"} (${context.currency} / km)`);
    const name = field === "base" ? (hasMileage ? tx("基础价 / 起步价", "Base price / starting price") : tx("基础价", "Base price")) : fieldName(field, category === "charter" ? "charter_package" : "mileage_time");
    if (lang === "en") return FIELD_UNITS_EN[field] ? `${name} (${FIELD_UNITS_EN[field]})` : `${name} (${context.currency}${FIELD_PER_EN[field] ?? ""})`;
    return FIELD_UNITS[field] ? `${name}（${FIELD_UNITS[field]}）` : `${name}（${context.currency}${FIELD_PER[field] ?? ""}）`;
  };

  return (
    <StepShell frame={frame} slug="prices" title={tx("③ 价格规则", "③ Price rules")} hideTitle next={{ slug: "inventory", label: tx("保存并下一步", "Save and next") }} controller={controller}>
      {({ busy }) => {
        const locked = busy || readOnly;
        const groupsOverlap = overlapGroups();
        /** 线路价表里一条线路的组标题：「A → B」、返程有没有、复制（17.3.1） */
        const routeHeader = (route: Route, orphan: boolean): ReactNode => {
          const back = reverseOf(route);
          const hasBack = routeHasPrices(rows, back, context);
          const name = routeName(route);
          return (
            <tr className="price-table__group route-group" id={`route-${routeKey(route)}`}>
              <th colSpan={30} scope="colgroup">
                <span className="route-group__head">
                  <span className="route-group__name">{name}</span>
                  <span className="route-group__meta">
                    <span>{tx("返程：", "Return: ")}</span>
                    {hasBack ? (
                      <Button size="sm" variant="text" title={tx("两个方向是两组独立的价格", "The two directions are two separate sets of prices")} aria-label={tx(`返程：有，到「${routeName(back)}」那一组`, `Return: yes, to the “${routeName(back)}” set`)} onClick={() => {
                          const first = routeRows.find((entry) => entry.areaId === back.from && entry.toAreaId === back.to);
                          if (first) focusAnchor(`price-row-${first.key}`);
                        }}>
                        {tx("有", "Yes")}
                      </Button>
                    ) : (
                      <span>{tx("没有", "None")}</span>
                    )}
                    {!readOnly && !orphan && !hasBack && (
                      <Button size="sm" variant="text" disabled={busy} aria-label={tx(`给「${name}」建返程`, `Create a return for “${name}”`)} onClick={() => setCopyDraft(copyDraftFor(rows, route, context, null, undefined, groupIds))}>
                        {tx("建返程", "Create return")}
                      </Button>
                    )}
                    {!readOnly && !orphan && (
                      <Button size="sm" variant="text" disabled={busy || !routeHasPrices(rows, route, context)} aria-label={tx(`复制线路「${name}」`, `Copy route “${name}”`)} onClick={() => setCopyDraft(copyDraftFor(rows, route, context, null, undefined, groupIds))}>
                        {tx("复制", "Copy")}
                      </Button>
                    )}
                  </span>
                </span>
              </th>
            </tr>
          );
        };
        /** 价格表的一行（区域价的表、线路价的表共用）。`route`：线路价的表没有「区域」列，车型组是行标题 */
        const renderRow = (row: PriceRow, index: number, list: readonly PriceRow[], route: boolean): ReactNode => {
          const reading = readings.get(row.key) ?? readRow(row, context);
          const state = stateOf(row);
          const look = STATE_LOOK[state.state];
          const label = rowLabel(row);
          const ordinal = segmentOrdinal(row);
          const bad = (field: RowField): true | undefined => (reading.problems.some((problem) => problem.field === field) || ((field === "from" || field === "to") && state.state === "overlap") ? true : undefined);
          const group = product.vehicle_groups.find((entry) => entry.vehicle_group_id === row.vehicleGroupId);
          const area = product.areas.find((entry) => entry.area_id === row.areaId);
          const orphan = isOrphan(row);
          const previous = list[index - 1];
          const firstOrphan = orphan && (index === 0 || !isOrphan(previous as PriceRow));
          const firstOfArea = index === 0 || previous?.areaId !== row.areaId || (route && previous.toAreaId !== row.toAreaId) || firstOrphan;
          const rowLocked = locked || row.deleted || orphan;
          /** 只读查看、已删除待保存、已不在商品里的行：方向和计价方式显示成文字，不用灰掉的下拉（禁用态的字对比度不够，规范 02-components 第 2 节） */
          const choicesAsText = readOnly || row.deleted || orphan;
          const flag = ["error", "overlap"].includes(state.state) ? " price-table__row--error" : ["new", "changed"].includes(state.state) ? " price-table__row--unsaved" : "";
          const cell = (field: PriceField): ReactNode => {
            if (!rowFields(row.model, category).includes(field)) return <span className="table__muted">—</span>;
            const money = !FIELD_UNITS[field];
            return (
              <input
                className="input input--sm input--mono price-table__input"
                id={cellId(row.key, field)}
                data-col={field}
                type="text"
                inputMode={money ? "decimal" : "numeric"}
                autoComplete="off"
                aria-label={tx(`${label}${ordinal} 的${fieldName(field, row.model)}`, `${fieldName(field, row.model)} for ${label}${ordinal}`)}
                aria-invalid={bad(field)}
                readOnly={rowLocked}
                placeholder={field === "min" ? tx("不设", "Not set") : undefined}
                value={row.values[field]}
                onChange={(event) => update(row.key, {}, { [field]: event.target.value })}
                onFocus={(event) => {
                  // 再聚焦时变回纯数字并全选，方便直接重填。先把输入框里的字换好再全选、然后才记到页面状态里：
                  // 这样重新渲染时输入框的内容和状态一样，选中的范围不会丢（丢了的话，新敲的数会接在旧数后面）
                  const input = event.currentTarget;
                  const plain = money ? plainAmountDisplay(row.values[field], context.currency) : row.values[field];
                  if (plain !== input.value) input.value = plain;
                  input.select();
                  if (plain !== row.values[field]) update(row.key, {}, { [field]: plain });
                }}
                onBlur={() => {
                  if (!money) return;
                  // 失去焦点：整理成带千分位、不带币种符号的写法（粘贴进来的「¥18,500」「18500円」也一样）
                  if (!money) return;
                  const tidy = tidyAmountDisplay(row.values[field], context.currency);
                  if (tidy !== row.values[field]) update(row.key, {}, { [field]: tidy });
                }}
              />
            );
          };
          const date = (field: "from" | "to"): ReactNode => (
            <input
              className="input input--sm input--mono price-table__date"
              id={cellId(row.key, field)}
              data-col={field}
              type="text"
              inputMode="numeric"
              autoComplete="off"
              aria-label={tx(`${label}${ordinal} 的生效日期${field === "from" ? "从" : "到"}`, `${label}${ordinal} valid ${field === "from" ? "from" : "to"}`)}
              aria-invalid={bad(field)}
              placeholder={field === "to" ? tx("一直有效", "No end") : tx("年-月-日", "YYYY-MM-DD")}
              readOnly={rowLocked}
              value={row[field]}
              onChange={(event) => update(row.key, { [field]: event.target.value })}
              onBlur={() => {
                const tidy = tidyDate(row[field]);
                if (tidy !== null && tidy !== row[field]) update(row.key, { [field]: tidy });
              }}
            />
          );
          return (
            <Fragment key={row.key}>
            {firstOrphan && (
              <tr className="price-table__group">
                <th colSpan={30} scope="colgroup">
                  <Icon name="alert-triangle" />
                  {route ? tx(`已经不在这个商品里的线路或车型组的线路价（${list.filter(isOrphan).length} 条）`, `Route prices of routes or vehicle groups no longer in this product (${list.filter(isOrphan).length})`) : tx(`已经不在这个商品里的区域或车型组的价格（${list.filter(isOrphan).length} 条）`, `Prices of areas or vehicle groups no longer in this product (${list.filter(isOrphan).length})`)}
                  <span className="price-table__group-note">{route ? tx("这些线路价现在不算数；把区域 / 车型组选回来会重新生效。用不到的可以删掉。", "These route prices don’t count now; choosing the areas / vehicle groups again makes them effective. Delete ones you don’t need.") : tx("这些价格现在不算数；把区域 / 车型组选回来会重新生效。用不到的可以删掉。", "These prices don’t count now; choosing the areas / vehicle groups again makes them effective. Delete ones you don’t need.")}</span>
                </th>
              </tr>
            )}
            {route && firstOfArea && routeHeader(routeOf(row), orphan)}
            <tr id={`price-row-${row.key}`} className={`price-table__row${flag}${firstOfArea ? " price-table__row--first" : ""}${row.deleted ? " price-table__row--deleted" : ""}`} onFocus={() => setFocused(row.key)}>
              {route ? (
                <th scope="row">
                  <span className="visually-hidden">{`${routeName(routeOf(row))} · `}</span>
                  {groupName(row.vehicleGroupId)}
                  {group && <span className="product-code">{comboText(group.passengers, group.luggage)}</span>}
                </th>
              ) : layered ? (
                <th scope="row">
                  {groupName(row.vehicleGroupId)}
                  {group && <span className="product-code">{comboText(group.passengers, group.luggage)}</span>}
                </th>
              ) : (
                <>
                  <th scope="row">
                    <span className={firstOfArea ? undefined : "visually-hidden"}>{areaName(row.areaId)}</span>
                    {firstOfArea && area?.status === "disabled" && <StatusBadge tone="neutral" label={tx("已停用", "Disabled")} />}
                  </th>
                  <td>
                    {groupName(row.vehicleGroupId)}
                    {group && <span className="product-code">{comboText(group.passengers, group.luggage)}</span>}
                  </td>
                </>
              )}
              {category === "airport_transfer" && (
                <td>
                  {choicesAsText ? (
                    <span id={cellId(row.key, "direction")}>{directionName(row.direction ?? "both", station)}</span>
                  ) : (
                    <select className="input input--sm select" id={cellId(row.key, "direction")} aria-label={tx(`${label}${ordinal} 的方向`, `Direction of ${label}${ordinal}`)} disabled={rowLocked} value={row.direction ?? "both"} onChange={(event) => update(row.key, { direction: event.target.value as PriceDirection })}>
                      {(["both", "pickup", "dropoff"] as const).filter((direction) => (PRICE_DIRECTIONS as readonly string[]).includes(direction)).map((direction) => (
                        <option key={direction} value={direction}>
                          {directionName(direction, station)}
                        </option>
                      ))}
                    </select>
                  )}
                </td>
              )}
              {category === "charter" && <td>{tx(`${row.packageHours ?? ""} 小时`, `${row.packageHours ?? ""} h`)}</td>}
              {models.length > 1 && (
                <td>
                  {choicesAsText ? (
                    <span>{row.model === "fixed" ? tx("一口价", "Fixed price") : pricingModelName(row.model)}</span>
                  ) : (
                    <select className="input input--sm select" aria-label={tx(`${label}${ordinal} 的计价方式`, `Pricing method of ${label}${ordinal}`)} disabled={rowLocked} value={row.model} onChange={(event) => update(row.key, { model: event.target.value as PricingModel })}>
                      {models.map((model) => (
                        <option key={model} value={model}>
                          {model === "fixed" ? tx("一口价", "Fixed price") : pricingModelName(model)}
                        </option>
                      ))}
                    </select>
                  )}
                </td>
              )}
              {valueFields.map((field) => (
                <td key={field} className="price-table__number">
                  {cell(field)}
                </td>
              ))}
              <td>{date("from")}</td>
              <td>{date("to")}</td>
              <td>{readOnly ? (reading.blank ? "—" : row.enabled ? tx("启用", "Active") : tx("已停用", "Disabled")) : <input type="checkbox" aria-label={tx(`启用这条价格：${label}${ordinal}`, `Activate this price: ${label}${ordinal}`)} checked={row.enabled} disabled={rowLocked} onChange={(event) => update(row.key, { enabled: event.target.checked })} />}</td>
              <td>
                <span className={`price-state price-state--${look.tone}`}>
                  <Icon name={look.icon} />
                  {state.text}
                </span>
                {row.deleted && !readOnly && (
                  <Button size="sm" variant="text" disabled={busy} onClick={() => update(row.key, { deleted: false })}>
                    {tx("撤销", "Undo")}
                  </Button>
                )}
              </td>
              {!readOnly && (
                <td>
                  <Dropdown buttonClassName="icon-button" buttonContent={<Icon name="more" />} label={tx(`${label}${segmentSuffix(row)} 的更多操作`, `More actions for ${label}${segmentSuffix(row)}`)} align="end">
                    <button
                      type="button"
                      role="menuitem"
                      className="menu-item"
                      disabled={busy || reading.blank || orphan}
                      onClick={() => {
                        const segment = nextSegment(rows, row, context);
                        const added: PriceRow = { ...blankRow({ areaId: row.areaId, toAreaId: row.toAreaId, vehicleGroupId: row.vehicleGroupId, direction: row.direction, packageHours: row.packageHours }, row.model, context.today, row.values), from: segment.from, enabled: row.enabled };
                        setRows((current) => {
                          const at = current.findIndex((entry) => entry.key === segment.after);
                          return at < 0 ? [...current, added] : [...current.slice(0, at + 1), added, ...current.slice(at + 1)];
                        });
                        setAnnounce(segment.from === "" ? tx("已在下面加了一行。上一段没有结束日期，请填这一段从哪天开始。", "Added a row below. The previous period has no end date; enter this period’s start date.") : tx(`已在下面加了一行，从 ${segment.from} 开始`, `Added a row below, starting ${segment.from}`));
                        requestAnimationFrame(() => focusAnchor(cellId(added.key, "from")));
                      }}
                    >
                      <span className="menu-item__text">{tx("再加一段日期", "Add another date period")}</span>
                    </button>
                    {route && !orphan && (
                      <button type="button" role="menuitem" className="menu-item" disabled={busy || reading.rule === null} onClick={() => setCopyDraft(copyDraftFor(rows, routeOf(row), context, row.key))}>
                        <span className="menu-item__text">{tx("复制这条线路…", "Copy this route…")}</span>
                      </button>
                    )}
                    {row.id === null && (route || isExtraSegment(rows, row)) ? (
                      <button
                        type="button"
                        role="menuitem"
                        className="menu-item menu-item--danger"
                        disabled={busy}
                        onClick={() => {
                          const index = list.findIndex((entry) => entry.key === row.key);
                          const neighbour = list[index - 1] ?? list[index + 1];
                          setRows((current) => withBlankRows(current.filter((entry) => entry.key !== row.key), context, areaIds, groupIds, defaultModel, coverage.packages));
                          setAnnounce(tx(`已删除这一行：${label}`, `Deleted this row: ${label}`));
                          if (neighbour) requestAnimationFrame(() => focusAnchor(cellId(neighbour.key, "from")));
                        }}
                      >
                        <span className="menu-item__text">{tx("删除这一行", "Delete this row")}</span>
                      </button>
                    ) : row.id === null ? (
                      <button type="button" role="menuitem" className="menu-item menu-item--danger" disabled={busy || reading.blank} onClick={() => setRows((current) => withBlankRows(current.filter((entry) => entry.key !== row.key), context, areaIds, groupIds, defaultModel, coverage.packages))}>
                        <span className="menu-item__text">{tx("清空这一行", "Clear this row")}</span>
                      </button>
                    ) : (
                      <button type="button" role="menuitem" className="menu-item menu-item--danger" disabled={busy} onClick={() => update(row.key, { deleted: !row.deleted })}>
                        <span className="menu-item__text">{row.deleted ? tx("撤销删除", "Undo delete") : tx("删除", "Delete")}</span>
                      </button>
                    )}
                  </Dropdown>
                </td>
              )}
            </tr>
            </Fragment>
          );
        };
        return (
          <>
            <div role="status" className="visually-hidden">
              {announce}
            </div>
            <div role="alert" className="step__alerts">
              {download.notice}
              {rejection && (
                <div id="price-rejection" tabIndex={-1}>
                  <Alert kind="danger">
                    <strong className="alert__title">{rejection.title}</strong>
                    <span>{rejection.text}</span>
                    {rejection.items.length > 0 && (
                      <span className="error-summary__list">
                        {rejection.items.map((item, index) => (
                          <button key={index} type="button" className="link error-summary__item" onClick={() => focusAnchor(item.target)}>
                            {item.text}
                          </button>
                        ))}
                      </span>
                    )}
                    {rejection.reload && (
                      <span className="alert__actions">
                        <Button size="sm" onClick={shared.reloadPrices}>
                          {tx("重新读取价格", "Reload prices")}
                        </Button>
                      </span>
                    )}
                  </Alert>
                </div>
              )}
              {review.size > 0 && (
                <Alert kind="warning">
                  <strong className="alert__title">{tx(`有 ${review.size} 条价格别人也改过同一项。`, `${review.size} prices were also changed by someone else.`)}</strong>
                  <span>{tx("已经载入最新内容：你没动过的格子换成了别人改的；你和别人都改了的格子现在是你的修改（行上标着「别人也改过这一条，请核对」）。请核对后再保存。", "The latest content is loaded: cells you didn’t touch now show their changes; cells you both changed keep your change (rows are marked “Someone else changed this one too; please check”). Check before saving.")}</span>
                </Alert>
              )}
              {groupsOverlap.length > 0 && (
                <Alert kind="danger">
                  <strong className="alert__title">{tx(`有 ${overlaps.size} 条价格的生效日期重叠，保存前要改。`, `The dates of ${overlaps.size} prices overlap; fix them before saving.`)}</strong>
                  <span className="error-summary__list">
                    {groupsOverlap.slice(0, 5).map((group) => (
                      <button key={group.text} type="button" className="link error-summary__item" onClick={() => focusAnchor(group.target)}>
                        {group.text}
                      </button>
                    ))}
                    {groupsOverlap.length > 5 && <span>{tx(`还有 ${groupsOverlap.length - 5} 组`, `${groupsOverlap.length - 5} more groups`)}</span>}
                  </span>
                </Alert>
              )}
            </div>
            {hasMileage && (
              <Alert kind="info">
                <strong className="alert__title">{tx("按里程和时长计价的价格现在可以先设好。", "Mileage-and-time prices can be set up now.")}</strong>
                <span>{tx("按客人实际路线的里程和时长报价，要等路线预估功能上线；在那之前，价格日历上显示的是不超出起步里程和起步时长时的价。", "Quoting by the customer’s actual route mileage and time needs route estimates, coming later; until then the price calendar shows prices within the starting distance and time.")}</span>
              </Alert>
            )}
            {category === "charter" && <Alert kind="info">{tx(CHARTER_SUPPLIER_PRICE_NOTE, CHARTER_SUPPLIER_PRICE_NOTE_EN)}</Alert>}
            {layered && <MigrationDiffBanner diff={migrationDiff.state.data} currency={context.currency} areaName={layerAreaName} groupName={groupNameOf} />}
            {/* 迁移差异没读出来时说一声（M9P-07F），不当成「没有差异」 */}
            {layered && migrationDiff.state.status === "error" && (
              <Alert kind="warning">
                <span data-migration-diff-error>{tx("迁移差异（迁移前后套餐价不一致的地方）没有读出来。", "Migration differences (where package prices differ before and after migration) couldn’t be loaded.")}</span>{" "}
                <Button size="sm" variant="text" onClick={migrationDiff.reload}>
                  {tx("重试", "Try again")}
                </Button>
              </Alert>
            )}
            {layered && (
              <nav className="price-sections" aria-label={tx("本页的分块", "Sections of this page")}>
                {(
                  [
                    ["base-pricing-title", LAYER_TEXT.packageTitle],
                    ["itinerary-title", tx(`${LAYER_TEXT.itineraryTitle}（${layerAreaCount(itinerary)} 个区域）`, `${LAYER_TEXT.itineraryTitle} (${layerAreaCount(itinerary)} areas)`)],
                    ["updown-title", tx(`${LAYER_TEXT.updownTitle}（${layerAreaCount(updown)} 个区域）`, `${LAYER_TEXT.updownTitle} (${layerAreaCount(updown)} areas)`)],
                    [AIRPORT_TABLE_ID, charterAirportText("tenant.charterAirport.prices.title")],
                  ] as const
                ).map(([anchor, text], index) => (
                  <Fragment key={anchor}>
                    {index > 0 && <span aria-hidden="true">·</span>}
                    <a
                      className="link"
                      href={`#${anchor}`}
                      onClick={(event) => {
                        event.preventDefault();
                        focusAnchor(anchor);
                      }}
                    >
                      {text}
                    </a>
                  </Fragment>
                ))}
              </nav>
            )}
            {charter && !layered && (
              <nav className="price-sections" aria-label={tx("本页的分块", "Sections of this page")}>
                <a className="link" href="#base-pricing-title" onClick={(event) => {
                  event.preventDefault();
                  focusAnchor("base-pricing-title");
                }}>
                  {tx("基础定价", "Base pricing")}
                </a>
                <span aria-hidden="true">·</span>
                <a className="link" href="#surcharge-title" onClick={(event) => {
                  event.preventDefault();
                  focusAnchor("surcharge-title");
                }}>
                  {tx(`区域加价（${surchargeAreaCount} 个区域）`, `Area surcharges (${surchargeAreaCount} areas)`)}
                </a>
              </nav>
            )}
            {charter && (
              <h3 className="price-section-title" id="base-pricing-title" tabIndex={-1}>
                {layered ? tx(`${LAYER_TEXT.packageTitle}（按车型组 × 套餐填一次，整个商品通用）`, `${LAYER_TEXT.packageTitle} (once per vehicle group × package, for the whole product)`) : tx("基础定价", "Base pricing")}
              </h3>
            )}
            {category === "charter" && (
              <div className="price-packages">
                <span className="price-packages__label">{tx("套餐：", "Packages: ")}</span>
                {coverage.packages.map((hours) => (
                  <span key={hours} className="tag price-packages__tag">
                    {tx(`${hours} 小时`, `${hours} h`)}
                    {!readOnly && (
                      <button type="button" className="price-packages__remove" aria-label={tx(`删除 ${hours} 小时套餐`, `Delete the ${hours}-hour package`)} disabled={busy} onClick={() => (rows.some((row) => row.packageHours === hours && row.id !== null && !row.deleted) ? setRemovingPackage(hours) : removePackage(hours))}>
                        <Icon name="x" />
                      </button>
                    )}
                  </span>
                ))}
                {!readOnly && !noPackages && (
                  <Button size="sm" disabled={busy} onClick={() => setAddingPackage({ hours: "", km: "", attempted: false })}>
                    <Icon name="plus" />
                    {tx("新增套餐", "New package")}
                  </Button>
                )}
              </div>
            )}
            {noPackages ? (
              <section className="card">
                <div className="state-block">
                  <h3 className="state-block__title">{tx("先加一个套餐", "Add a package first")}</h3>
                  <p className="state-block__description">{layered ? tx("包车卖的是套餐，例如「10 小时 / 300 公里」。加了套餐，下面会列出每个车型组，等你填套餐价（整个商品只填一次）。", "Charters are sold as packages, e.g. “10 h / 300 km”. Once you add a package, each vehicle group is listed below for its package price (filled once for the whole product).") : tx("包车卖的是套餐，例如「10 小时 / 300 公里」。加了套餐，下面会列出每个区域和车型组，等你填套餐价。", "Charters are sold as packages, e.g. “10 h / 300 km”. Once you add a package, each area and vehicle group is listed below for its package price.")}</p>
                  {!readOnly && (
                    <Button variant="primary" onClick={() => setAddingPackage({ hours: "", km: "", attempted: false })}>
                      {tx("新增套餐", "New package")}
                    </Button>
                  )}
                </div>
              </section>
            ) : (
              <>
                <section className="card coverage" aria-labelledby="coverage-title">
                  <div className="card__title-row">
                    <CoverageHeading className="coverage__title" id="coverage-title">
                      {coverage.priced === 0 ? (
                        tx("还没有设价格", "No prices set yet")
                      ) : coverage.missing === 0 ? (
                        <span className="coverage__ok">
                          <Icon name="check" />
                          {tx(`${coverage.total} 个组合都有价格`, `All ${coverage.total} combinations have prices`)}
                        </span>
                      ) : (
                        <>
                          {tx(`${coverage.total} 个组合里 ${coverage.priced} 个有价格，`, `${coverage.priced} of ${coverage.total} combinations have prices, `)}
                          <span className="coverage__missing">
                            <Icon name="alert-triangle" />
                            {tx(`${coverage.missing} 个没有价格`, `${coverage.missing} without prices`)}
                          </span>
                        </>
                      )}
                    </CoverageHeading>
                    <Button size="sm" variant="text" aria-expanded={coverageOpen} aria-controls="coverage-table" onClick={() => setCoverageOpen(!coverageOpen)}>
                      {coverageOpen ? tx("收起覆盖表", "Hide coverage") : tx("展开覆盖表", "Show coverage")}
                    </Button>
                  </div>
                  <p className="field__hint">{coverage.priced === 0 ? (onPlatform ? tx("供应商还没有给任何组合设价格。", "The supplier hasn't priced any combination yet.") : tx("在下面的表格里填。每一行是一个组合，填上价格、点保存就行。", "Fill in the table below. Each row is a combination: enter prices and click Save.")) : coverage.missing > 0 ? tx("没有价格的组合，客人询价时报不出价。", "Combinations without prices can't be quoted.") : ""}</p>
                  {coverageOpen && (
                    <div id="coverage-table">
                      {viewOptions.length > 0 && (
                        <fieldset className="draw-bar__kind coverage__view">
                          <legend className="visually-hidden">{tx("看哪个", "View")}</legend>
                          <span aria-hidden="true">{tx("看：", "View: ")}</span>
                          {viewOptions.map((option) => (
                            <label key={option.value} className="choice">
                              <input type="radio" name="coverage-view" checked={currentView === option.value} onChange={() => setView(option.value)} />
                              <span className="choice__text">{tx(`${option.label}${missingIn(option.value) > 0 ? `（缺 ${missingIn(option.value)}）` : ""}`, `${option.label}${missingIn(option.value) > 0 ? ` (${missingIn(option.value)} missing)` : ""}`)}</span>
                            </label>
                          ))}
                        </fieldset>
                      )}
                      <div className="coverage__scroll" tabIndex={0} role="region" aria-label={tx("覆盖表", "Coverage")}>
                        <table className="coverage__table">
                          <caption className="visually-hidden">{tx(`各区域、各车型组的价格（${context.currency}）`, `Prices by area and vehicle group (${context.currency})`)}</caption>
                          <thead>
                            <tr>
                              <td />
                              {groups.map((group) => (
                                <th key={group.vehicle_group_id} scope="col">
                                  {displayName(group.name).text}
                                  <span className="product-code">{group.code}</span>
                                </th>
                              ))}
                            </tr>
                          </thead>
                          <tbody>
                            {coverageAreas.map((area) => (
                              <tr key={area.area_id}>
                                <th scope="row">{displayName(area.name).text}</th>
                                {groups.map((group) => {
                                  const combo = comboOf(area.area_id, group.vehicle_group_id);
                                  const rule = combo?.row ? readings.get(combo.row.key)?.rule : undefined;
                                  const unsaved = combo?.row ? rowChange(combo.row, readings.get(combo.row.key) ?? readRow(combo.row, context)) !== "none" : false;
                                  const price = rule ? lowestText(rule.pricing, context.currency) : null;
                                  const label = tx(`${displayName(area.name).text}，${displayName(group.name).text}${viewOptions.length > 0 ? `，${viewOptions.find((option) => option.value === currentView)?.label ?? ""}` : ""}：${rule ? lowestText(rule.pricing, context.currency, true) : "没有价格"}。到价格表里看这一行`, `${displayName(area.name).text}, ${displayName(group.name).text}${viewOptions.length > 0 ? `, ${viewOptions.find((option) => option.value === currentView)?.label ?? ""}` : ""}: ${rule ? lowestText(rule.pricing, context.currency, true) : "no price"}. Go to this row in the price table`);
                                  return (
                                    <td key={group.vehicle_group_id}>
                                      <button type="button" className={price === null ? "coverage__cell coverage__cell--missing" : "coverage__cell"} aria-label={label} onClick={() => jumpTo(area.area_id, group.vehicle_group_id)}>
                                        {price === null ? (
                                          <>
                                            <Icon name="alert-triangle" />
                                            {tx("没有价格", "No price")}
                                          </>
                                        ) : (
                                          <span className="coverage__price">{price}</span>
                                        )}
                                        {combo?.viaBoth && <span className="coverage__note">{tx("通用价", "Both directions")}</span>}
                                        {combo?.state === "upcoming" && <span className="coverage__note coverage__note--info">{tx(`${combo.from} 起`, `From ${combo.from}`)}</span>}
                                        {unsaved && <span className="coverage__note">{tx("未保存", "Unsaved")}</span>}
                                      </button>
                                    </td>
                                  );
                                })}
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  )}
                </section>

                <div className="price-filters">
                  {!layered && (
                    <label className="price-filters__item">
                      <span>{tx("区域", "Area")}</span>
                      <select className="input input--sm select" value={filterArea} onChange={(event) => setFilterArea(event.target.value)}>
                        <option value="all">{tx("全部", "All")}</option>
                        {product.areas.map((area) => (
                          <option key={area.area_id} value={area.area_id}>
                            {displayName(area.name).text}
                          </option>
                        ))}
                      </select>
                    </label>
                  )}
                  <label className="price-filters__item">
                    <span>{tx("车型组", "Vehicle group")}</span>
                    <select className="input input--sm select" value={filterGroup} onChange={(event) => setFilterGroup(event.target.value)}>
                      <option value="all">{tx("全部", "All")}</option>
                      {groups.map((group) => (
                        <option key={group.vehicle_group_id} value={group.vehicle_group_id}>
                          {displayName(group.name).text}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label className="choice">
                    <input type="checkbox" checked={onlyMissing} onChange={(event) => setOnlyMissing(event.target.checked)} />
                    <span className="choice__text">{tx("只看没有价格的", "Only without prices")}</span>
                  </label>
                  <label className="choice">
                    <input type="checkbox" checked={showExpired} onChange={(event) => setShowExpired(event.target.checked)} />
                    <span className="choice__text">{tx(`显示已过期的${hiddenExpired > 0 ? `（${hiddenExpired} 条）` : ""}`, `Show expired${hiddenExpired > 0 ? ` (${hiddenExpired})` : ""}`)}</span>
                  </label>
                  {frame.source.canExportPrices && (
                    <span className="price-filters__transfer">
                      <Dropdown
                        buttonClassName="button button--secondary button--sm"
                        buttonContent={
                          download.busy ? (
                            tx("正在准备文件…", "Preparing file…")
                          ) : (
                            <>
                              {tx("导入 / 导出", "Import / export")}
                              <Icon name="chevron-down" />
                            </>
                          )
                        }
                        align="end"
                      >
                        <button type="button" role="menuitem" className="menu-item" disabled={download.busy} onClick={() => void download.run((session) => exportPrices(session, product.id, "none"), "price-template.xlsx")}>
                          <span className="menu-item__text">{tx("下载空白模版", "Download blank template")}</span>
                        </button>
                        <button type="button" role="menuitem" className="menu-item" disabled={download.busy || prices.items.length === 0} onClick={() => void download.run((session) => exportPrices(session, product.id, "all"), "prices.xlsx")}>
                          <span className="menu-item__text">
                            {prices.items.length === 0 ? tx("导出现有的价格（还没有价格）", "Export current prices (none yet)") : tx(`导出现有的价格（${prices.items.length} 条）`, `Export current prices (${prices.items.length})`)}
                            {changeTotal > 0 && <span className="menu-item__note">{tx("不含你没保存的修改", "Excludes your unsaved changes")}</span>}
                          </span>
                        </button>
                        {!readOnly && (
                          <>
                            <hr className="menu-divider" />
                            <Link role="menuitem" className="menu-item" to={importPath(product.id, "prices")}>
                              <span className="menu-item__text">{tx("导入价格…", "Import prices…")}</span>
                            </Link>
                          </>
                        )}
                      </Dropdown>
                    </span>
                  )}
                </div>

                {p2p && models.includes("fixed") && <p className="field__hint">{tx("「含公里数」「超出每公里」选填，只有一口价能填，两格要一起填。报价时按客人这一单的路线距离算，超出的部分不足 1 公里按 1 公里，加进一口价（和「里程 + 时长」的按比例不同）。", "“Included km” and “Per extra km” are optional, only for fixed prices, and must be filled together. Quotes use this order’s route distance; part of a km counts as 1 km and is added to the fixed price (unlike the prorated “mileage + time”).")}</p>}
                <div className="price-table__scroll" id="price-table" tabIndex={-1}>
                  {visible.length === 0 ? (
                    <div className="state-block">
                      <h3 className="state-block__title">{tx("没有符合条件的价格", "No prices match")}</h3>
                      <p className="state-block__description">{tx("换个条件试试。", "Try other filters.")}</p>
                      <Button
                        onClick={() => {
                          setFilterArea("all");
                          setFilterGroup("all");
                          setOnlyMissing(false);
                        }}
                      >
                        {tx("清空筛选", "Clear filters")}
                      </Button>
                    </div>
                  ) : (
                    <table className="price-table" onKeyDown={onTableKey}>
                      <caption className="visually-hidden">{layered ? tx("套餐价：按车型组 × 套餐填一次，整个商品通用，没有价格的组合空着等填", "Package prices: once per vehicle group × package for the whole product; combinations without prices are empty, awaiting filling") : tx("价格表：每一行是一条价格，没有价格的组合空着等填", "Price table: each row is a price; combinations without prices are empty, awaiting filling")}</caption>
                      <thead>
                        <tr>
                          {!layered && <th scope="col">{tx("区域", "Area")}</th>}
                          <th scope="col">{tx("车型组", "Vehicle group")}</th>
                          {category === "airport_transfer" && <th scope="col">{tx("方向", "Direction")}</th>}
                          {category === "charter" && <th scope="col">{tx("套餐", "Package")}</th>}
                          {models.length > 1 && <th scope="col">{tx("计价方式", "Pricing method")}</th>}
                          {valueFields.map((field) => (
                            <th key={field} scope="col" className="price-table__number">
                              {header(field)}
                            </th>
                          ))}
                          <th scope="col">{tx("生效日期 从", "Valid from")}</th>
                          <th scope="col">{tx("到", "To")}</th>
                          <th scope="col">{tx("启用", "Active")}</th>
                          <th scope="col">{tx("现在怎么样", "Status now")}</th>
                          {!readOnly && (
                            <th scope="col">
                              <span className="visually-hidden">{tx("操作", "Actions")}</span>
                            </th>
                          )}
                        </tr>
                      </thead>
                      <tbody>
                        {visible.map((row, index) => renderRow(row, index, visible, false))}
                      </tbody>
                    </table>
                  )}
                </div>
                <p className="price-meaning" aria-live="polite">
                  <strong>{tx("这一行的意思：", "What this row means: ")}</strong>
                  {meaning(false)}
                </p>
              </>
            )}
            {layered && <LegacyPackages items={legacyPackageItems(prices.items)} currency={context.currency} areaName={layerAreaName} groupName={groupNameOf} />}
            {p2p && (
              <section className="card surcharge route-prices" aria-labelledby="route-title">
                <h3 className="surcharge__title" id="route-title" tabIndex={-1}>
                  {tx("线路价", "Route prices")}
                </h3>
                <p className="surcharge__lead">
                  {ROUTE_LEAD}
                  <br />
                  {ROUTE_LEAD_2}
                </p>
                {!readOnly &&
                  (routeAreas.length < 2 ? (
                    <p className="field__hint">
                      {tx("这个商品只有一个服务区域，没有跨区域的线路。要设线路价，先在第 ① 步多选一个服务区域。", "This product has only one service area, so there are no cross-area routes. To set route prices, choose another service area in step ① first.")}{" "}
                      <Link className="link" to={frame.source.paths.step(product.id, "basic", "areas")}>
                        {tx("去第 ① 步选", "Go to step ①")}
                      </Link>
                    </p>
                  ) : (
                    <div className="surcharge-pick route-pick">
                      <div className="route-pick__row">
                        <span className="route-pick__label">{tx("服务线路", "Service route")}</span>
                        <RouteSelects
                          idPrefix="route-pick"
                          areas={routeAreas}
                          value={routePick}
                          disabled={busy}
                          invalid={routePickError !== null}
                          describedBy={routePickError !== null ? "route-pick-error" : undefined}
                          onChange={(next) => {
                            setRoutePick(next);
                            setRoutePickError(null);
                          }}
                        />
                        <Button size="sm" className="route-pick__add" disabled={busy} onClick={confirmRoute}>
                          {tx("确认添加", "Add")}
                        </Button>
                      </div>
                      {routePickError !== null && (
                        <p className="field__error" id="route-pick-error">
                          {routePickError}
                        </p>
                      )}
                      <div className="surcharge-pick__links">
                        {canManageAreas && !onPlatform && (
                          <NewTabLink to={`${AREA_NEW_PATH}?biz=point_to_point&role=pricing`} className="link surcharge-pick__new">
                            {tx("新增自定义区域", "New custom area")}
                          </NewTabLink>
                        )}
                        {(onPlatform || canReadAreas) && <AreaMapButton areaIds={areaIds} {...(frame.source.tenantId !== null ? { tenantId: frame.source.tenantId } : {})} />}
                      </div>
                      {canManageAreas && !onPlatform && <p className="field__hint">{tx("新区域要先在第 ① 步加进这个商品。", "New areas must first be added to this product in step ①.")}</p>}
                    </div>
                  ))}
                {routeRows.length === 0 ? (
                  <p className="surcharge__lead">{onPlatform || readOnly ? tx("还没有线路价，每条线路都用上面的区域价。", "No route prices yet; every route uses the area prices above.") : tx("还没有线路价，每条线路都用上面的区域价。某条线路要单独定价（例如市区到机场，去和回不一样的价），在上面选上车区域和下车区域，点「确认添加」。", "No route prices yet; every route uses the area prices above. To price a route separately (e.g. city to airport, with different prices each way), choose the pickup and drop-off areas above and click “Add”.")}</p>
                ) : (
                  <>
                    <div className="price-filters">
                      <label className="price-filters__item">
                        <span>{tx("车型组", "Vehicle group")}</span>
                        <select className="input input--sm select" aria-label={tx("线路价的车型组", "Vehicle group of route prices")} value={routeGroup} onChange={(event) => setRouteGroup(event.target.value)}>
                          <option value="all">{tx("全部", "All")}</option>
                          {groups.map((group) => (
                            <option key={group.vehicle_group_id} value={group.vehicle_group_id}>
                              {displayName(group.name).text}
                            </option>
                          ))}
                        </select>
                      </label>
                      <label className="choice">
                        <input type="checkbox" checked={routeExpired} onChange={(event) => setRouteExpired(event.target.checked)} />
                        <span className="choice__text">{tx(`显示已过期的线路价${routeExpiredCount > 0 ? `（${routeExpiredCount} 条）` : ""}`, `Show expired route prices${routeExpiredCount > 0 ? ` (${routeExpiredCount})` : ""}`)}</span>
                      </label>
                    </div>
                    <div className="price-table__scroll" id="route-table" tabIndex={-1}>
                      {visibleRoutes.length === 0 ? (
                        <div className="state-block">
                          <h4 className="state-block__title">{tx("没有符合条件的线路价", "No route prices match")}</h4>
                          <Button
                            onClick={() => {
                              setRouteGroup("all");
                              setRouteExpired(true);
                            }}
                          >
                            {tx("清空筛选", "Clear filters")}
                          </Button>
                        </div>
                      ) : (
                        <table className="price-table" onKeyDown={onTableKey}>
                          <caption className="visually-hidden">{tx("线路价：按线路分组，每一行是一条线路价（只管这一个方向）", "Route prices: grouped by route; each row is a route price (one direction only)")}</caption>
                          <thead>
                            <tr>
                              <th scope="col">{tx("车型组", "Vehicle group")}</th>
                              {models.length > 1 && <th scope="col">{tx("计价方式", "Pricing method")}</th>}
                              {valueFields.map((field) => (
                                <th key={field} scope="col" className="price-table__number">
                                  {field === "base" && !hasMileage ? tx(`价格（${context.currency}）`, `Price (${context.currency})`) : header(field)}
                                </th>
                              ))}
                              <th scope="col">{tx("生效日期 从", "Valid from")}</th>
                              <th scope="col">{tx("到", "To")}</th>
                              <th scope="col">{tx("启用", "Active")}</th>
                              <th scope="col">{tx("现在怎么样", "Status now")}</th>
                              {!readOnly && (
                                <th scope="col">
                                  <span className="visually-hidden">{tx("操作", "Actions")}</span>
                                </th>
                              )}
                            </tr>
                          </thead>
                          <tbody>{visibleRoutes.map((row, index) => renderRow(row, index, visibleRoutes, true))}</tbody>
                        </table>
                      )}
                    </div>
                    <p className="price-meaning" aria-live="polite">
                      <strong>{tx("这一行的意思：", "What this row means: ")}</strong>
                      {meaning(true)}
                    </p>
                  </>
                )}
              </section>
            )}
            {layered && (
              <>
                <LayerTable
                  state={itinerary}
                  title={LAYER_TEXT.itineraryTitle}
                  headingId="itinerary-title"
                  lead={tx(`经停点落在这些区域时加钱：每个区域一单只收一次，不同区域叠加；上车或下车在同一区域也照收。按车型组填一个金额，${LAYER_TEXT.emptyCell}（经停在这里时这个车型组不报价，不加钱请填 0）。商品的基础价区域也可以设。`, `Surcharge when a stop is in these areas: once per order per area, different areas add up; also charged if pickup or drop-off is in the same area. Enter one amount per vehicle group; ${LAYER_TEXT.emptyCell} (that vehicle group isn’t quoted with a stop here; enter 0 for no surcharge). The product’s base price areas can be set too.`)}
                  product={product}
                  groups={layerGroups}
                  currency={context.currency}
                  today={context.today}
                  readOnly={readOnly}
                  busy={busy}
                  onPlatform={onPlatform}
                  canManageAreas={canManageAreas && !onPlatform}
                  areas={onPlatform || canReadAreas ? { status: tenantAreas.state.status, data: tenantAreas.state.data, reload: tenantAreas.reload } : null}
                  conflictKeys={conflictKeys}
                  overlapNotes={overlapFor("itinerary").map(layerOverlapSentence)}
                  overlapAreaIds={new Set(overlapFor("itinerary").flatMap((entry) => entry.areaIds))}
                  announce={setAnnounce}
                />
                <LayerTable
                  state={updown}
                  title={LAYER_TEXT.updownTitle}
                  headingId="updown-title"
                  lead={tx(`上车点、下车点落在这些区域时加钱（离市区远、要空驶的范围）：上车、下车各收一次，同一区域也各收一次。在商品的基础价区域里上下车不加价，所以基础价区域不能设上下车加价。${LAYER_TEXT.emptyCell}（不加钱请填 0）。迁移前的途经加价已经搬到「行程加价」。`, `Surcharge when the pickup or drop-off is in these areas (far from the city, needing empty driving): charged once each for pickup and drop-off, even in the same area. Pickups and drop-offs in the product’s base price areas have no surcharge, so base price areas can’t have one. ${LAYER_TEXT.emptyCell} (enter 0 for no surcharge). Pre-migration waypoint surcharges have moved to “Itinerary surcharge”.`)}
                  product={product}
                  groups={layerGroups}
                  currency={context.currency}
                  today={context.today}
                  readOnly={readOnly}
                  busy={busy}
                  onPlatform={onPlatform}
                  canManageAreas={canManageAreas && !onPlatform}
                  areas={onPlatform || canReadAreas ? { status: tenantAreas.state.status, data: tenantAreas.state.data, reload: tenantAreas.reload } : null}
                  conflictKeys={conflictKeys}
                  overlapNotes={overlapFor("updown").map(layerOverlapSentence)}
                  overlapAreaIds={new Set(overlapFor("updown").flatMap((entry) => entry.areaIds))}
                  announce={setAnnounce}
                />
                <AirportPricesTable
                  state={airport}
                  bindings={airportBindings.state.data?.bindings ?? null}
                  bindingsFailed={airportBindings.state.status !== "loading" && airportBindings.state.data === null}
                  reloadBindings={airportBindings.reload}
                  items={prices.items}
                  extraHours={coverage.packages}
                  groups={layerGroups}
                  currency={context.currency}
                  today={context.today}
                  readOnly={readOnly}
                  busy={busy}
                  onPlatform={onPlatform}
                  inherit={airportInherit()}
                  conflictKeys={conflictKeys}
                />
              </>
            )}
            {charter && !layered && (
              <AreaSurchargeBlock
                state={surcharges}
                product={product}
                groups={groups.map((group) => ({ id: group.vehicle_group_id, name: displayName(group.name).text, passengers: group.passengers, luggage: group.luggage }))}
                packages={coverage.packages}
                currency={context.currency}
                today={context.today}
                readOnly={readOnly}
                busy={busy}
                onPlatform={onPlatform}
                canManageAreas={canManageAreas && !onPlatform}
                areas={onPlatform || canReadAreas ? { status: tenantAreas.state.status, data: tenantAreas.state.data, reload: tenantAreas.reload } : null}
                {...(frame.source.tenantId !== null ? { tenantId: frame.source.tenantId } : {})}
                otherChanges={changes.length}
                conflictKeys={conflictKeys}
                announce={setAnnounce}
                packagePrice={charterPackagePrice}
                focusRow={(key) => requestAnimationFrame(() => focusAnchor(surchargeCellId(key, "pickup")))}
              />
            )}
            {distancePriceAllowed(category) && !onPlatform && <DistancePriceBlock frame={frame} currency={context.currency} today={context.today} />}
            {p2p && (
              <>
                <AddRouteDialog
                  draft={routeDraft}
                  setDraft={setRouteDraft}
                  rows={rows}
                  context={context}
                  models={models}
                  groups={groups.map((group) => ({ id: group.vehicle_group_id, name: displayName(group.name).text }))}
                  priced={routeDraft ? pricedGroups(rows, routeDraft.route, context) : new Set()}
                  areaName={areaName}
                  pending={pendingChanges}
                  onSubmit={addRoute}
                />
                <CopyRouteDialog draft={copyDraft} setDraft={setCopyDraft} rows={rows} context={context} areas={routeAreas} groupName={groupName} groupOrder={groupIds} areaName={areaName} pending={pendingChanges} onSubmit={copyRoute} />
              </>
            )}
            <Dialog
              open={addingPackage !== null}
              size="form"
              title={tx("新增套餐", "New package")}
              onClose={() => setAddingPackage(null)}
              footer={
                <>
                  <Button variant="secondary" onClick={() => setAddingPackage(null)}>
                    {tx("取消", "Cancel")}
                  </Button>
                  <Button variant="primary" onClick={addPackage}>
                    {tx("新增", "Add")}
                  </Button>
                </>
              }
            >
              {addingPackage && (
                <div className="form">
                  {(["hours", "km"] as const).map((field) => {
                    const issue = addingPackage.attempted ? packageIssue(addingPackage)[field] : null;
                    return (
                      <div key={field} className="field">
                        <label className="field__label" htmlFor={`package-${field}`}>
                          {field === "hours" ? tx("套餐时长（小时）", "Package hours (h)") : tx("套餐公里（公里）", "Package distance (km)")}
                          <span className="field__required" aria-hidden="true">
                            {" *"}
                          </span>
                        </label>
                        <input className="input" id={`package-${field}`} inputMode="numeric" autoComplete="off" {...(field === "hours" ? { "data-autofocus": true } : {})} aria-invalid={issue !== null || undefined} value={addingPackage[field]} onChange={(event) => setAddingPackage({ ...addingPackage, [field]: event.target.value })} />
                        {issue !== null && <p className="field__error">{issue}</p>}
                        {field === "km" && <p className="field__hint">{tx("先给这个套餐的每一行都填上这个公里数，之后可以在表格里一行一行改。", "First fills this km into every row of this package; you can then edit row by row in the table.")}</p>}
                      </div>
                    );
                  })}
                </div>
              )}
            </Dialog>
            <Dialog
              open={removingPackage !== null}
              title={tx(`删除 ${removingPackage ?? ""} 小时套餐？`, `Delete the ${removingPackage ?? ""}-hour package?`)}
              onClose={() => setRemovingPackage(null)}
              footer={
                <>
                  <Button variant="secondary" data-autofocus onClick={() => setRemovingPackage(null)}>
                    {tx("取消", "Cancel")}
                  </Button>
                  <Button className="button--danger-text" onClick={() => removingPackage !== null && removePackage(removingPackage)}>
                    {tx("标成将删除", "Mark for deletion")}
                  </Button>
                </>
              }
            >
              <p>{tx(`这个套餐下的 ${rows.filter((row) => row.packageHours === removingPackage && row.id !== null).length} 条价格会标成「将删除」，点保存后才真的删除。`, `${rows.filter((row) => row.packageHours === removingPackage && row.id !== null).length} prices of this package will be marked “Will be deleted” and are only deleted when you save.`)}</p>
            </Dialog>
          </>
        );
      }}
    </StepShell>
  );
}
