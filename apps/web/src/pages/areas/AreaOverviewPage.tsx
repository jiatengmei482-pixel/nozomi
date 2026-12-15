/**
 * 区域地图（M8-18，docs/design/pages/tenant-areas.md 第 19 节；运营后台见 platform-products.md 第 8 节）：
 * 左边是区域列表（颜色圆点、形状、状态、重叠、最近修改人），右边一张大地图画出全部区域；上面按地点、坐标定位；下面导入 .geojson。
 *
 * - 供应商后台 `/areas/map`：只有自己的区域（租户编号来自令牌）；「添加区域」「编辑」进同一个编辑器（AreaEditorPage），
 *   画图、拖点、改名、校验、离开前提醒、草稿都在那里；停用 / 启用用列表页同一套确认（useAreaActions）。导入的文件交给编辑器的「粘贴坐标」识别。
 * - 运营后台 `/platform/areas/map`：全部供应商的区域，只读，按供应商、城市筛。
 * - 重叠只是提醒，不拦保存（同一个位置落在几个区域里时报价取最低）。怎么算见 @nozomi/domain 的 `findAreaOverlaps`、ADR 0074。
 * - M8-20（ADR 0075 第五部分）：运营区域虚线、很淡；报价区域实线。按用途筛；重叠只在报价区域之间算；报价区域超出运营区域的部分画警告色斜线。
 *   运营后台不画未覆盖需求（M10-02，监工 2026-11-24：搜索地点可能来自谷歌，不能画在开源底图上），只在未覆盖需求列表里看。
 * - M9P-13（规格第四节第 3 小节「在地图上看全部」）：供应商后台按商品（`?product=` 带进来）和层（① 基础价、② 行程、③ 上下车加价）筛选；
 *   这时只画选中商品选中层的区域，同一个包车商品里同层、①∩③ 的重叠标红（`charterLayerConflictPieces`，和保存校验同一口径），不再画一般的重叠。
 */
import { useConsoleLang } from "../../lib/console-lang-context.tsx";
import { type ConsoleLang, zhEn } from "../../lib/console-lang.ts";
import { type ChangeEvent, type DragEvent, type FormEvent, type ReactNode, useEffect, useMemo, useRef, useState, lazy, Suspense } from "react";
import { Link, useNavigate, useSearchParams } from "react-router";
import { type AreaMapItem, type AreaMapResponse, type PlatformAreaMapItem, fetchPlatformAreaMap, fetchPlatformMapConfig, fetchTenantAreaMap } from "../../api/area-map.ts";
import { type MapConfig, type ProductAreaLayers, TENANT_BASE, fetchAreaLayers, fetchMapConfig, listAll } from "../../api/areas.ts";
import { type FilterableCity, listFilterCityOptions } from "../../api/city-options.ts";
import type { Place } from "../../api/master.ts";
import { listAllTenants } from "../../api/platform.ts";
import type { Tenant } from "../../api/types.ts";
import { usePortalSession } from "../../auth/PortalSession.tsx";
import { Alert } from "../../components/Alert.tsx";
import { AppShell, Page } from "../../components/AppShell.tsx";
import { Button, LinkButton } from "../../components/Button.tsx";
import { Combobox } from "../../components/Combobox.tsx";
import { Dropdown } from "../../components/Dropdown.tsx";
import { SelectField } from "../../components/FormFields.tsx";
import { Icon } from "../../components/Icon.tsx";
import { Skeleton, StateBlock } from "../../components/States.tsx";
import { StatusBadge } from "../../components/StatusBadge.tsx";
import { useToast } from "../../components/Toast.tsx";
import { AREA_LIST_PATH, AREA_MAP_PATH, AREA_NEW_PATH, areaEditPath } from "../../lib/area-paths.ts";
import { type OverviewRoleFilter, areaRing, areasToGeoJson, checkImportText, colorSlot, computeOverlaps, editorText, exportFileName, filterAreas, overlapAreaText, overlapText, parseLatLngText, roleInGeoJson, shapeSummary } from "../../lib/area-overview.ts";
import { computeOutside, outsideText, roleName, roleOf, bizTypeName } from "../../lib/area-roles.ts";
import { saveFile } from "../../lib/download.ts";
import { displayName, formatLocalDateTime, masterStatusBadge } from "../../lib/master-display.ts";
import { tenantOptionLabel } from "../../lib/platform-display.ts";
import { useDocumentTitle } from "../../lib/use-document-title.ts";
import { useLoad } from "../../lib/use-load.ts";
import { usePlatformCan, useTenantCan } from "../../lib/use-master-access.ts";
import type { OverviewArea, OverviewMarker } from "./AreaOverviewMap.tsx";
/** 地图按需加载（M9E-25）：Leaflet 单独成包，打开地图时才下载，嵌入页和其他页面的首包里没有 Leaflet */
const AreaOverviewMap = lazy(() => import("./AreaOverviewMap.tsx").then((module) => ({ default: module.AreaOverviewMap })));
import { AreaMoreItems, useAreaActions } from "./useAreaActions.tsx";
import { ALL_LAYERS, AREA_LAYERS, type LayerSelection, areaLayerName, areaLayerShort, type ProductFilter, layerConflicts, layerMembership, overlapLine, productLabel } from "../../lib/area-layers.ts";

type Item = AreaMapItem & Partial<Pick<PlatformAreaMapItem, "tenant" | "tenant_id">>;

/** 按名称、编码搜平台的地点（机场、车站、地标）：最多列这么多个。 */
const PLACE_RESULTS = 20;

const PLATFORM_PLACES_PATH = "/platform/v1/master/places";

function nameOf(item: AreaMapItem, lang?: ConsoleLang): string {
  return displayName(item.name, lang).text;
}

export function AreaOverviewPage() {
  const lang = useConsoleLang();
  const tx = (zh: string, en: string): string => zhEn(lang, zh, en);
  const { portal, account } = usePortalSession();
  const platform = portal.key === "platform";
  const canTenantRead = useTenantCan("area.read");
  const canManage = useTenantCan("area.manage");
  const canPlatformRead = usePlatformCan("product.read");
  const canSeeTenants = usePlatformCan("tenant.read");
  const canSearchPlatformPlaces = usePlatformCan("master_data.read");
  const [params] = useSearchParams();
  const canRead = platform ? canPlatformRead : canTenantRead;
  const navigate = useNavigate();
  const toast = useToast();
  useDocumentTitle(tx(`区域地图 · NOZOMI ${portal.name}`, "Area map · NOZOMI Supplier console"));

  const [tenantId, setTenantId] = useState<string | null>(null);
  const [cityId, setCityId] = useState<string | null>(null);
  const loaded = useLoad<AreaMapResponse<Item>>(
    `area-map:${portal.key}:${tenantId ?? ""}:${cityId ?? ""}`,
    !canRead ? null : platform ? (token) => fetchPlatformAreaMap(token, { ...(tenantId ? { tenant_id: tenantId } : {}), ...(cityId ? { city_id: cityId } : {}) }) : (token) => fetchTenantAreaMap(token),
  );
  const mapConfig = useLoad<MapConfig>(`map-config:${portal.key}`, canRead ? (platform ? fetchPlatformMapConfig : fetchMapConfig) : null);
  const tenants = useLoad<{ items: Tenant[]; truncated: boolean }>("area-map-tenants", platform && canSeeTenants ? listAllTenants : null);
  const cities = useLoad<{ items: FilterableCity[] }>("area-map-cities", platform && canPlatformRead ? listFilterCityOptions : null);

  const [q, setQ] = useState("");
  const [overlapOnly, setOverlapOnly] = useState(false);
  const [roleFilter, setRoleFilter] = useState<OverviewRoleFilter>("all");
  // 按商品和层（M9P-13，只在供应商后台）
  const layerLoad = useLoad<{ items: ProductAreaLayers[] }>("area-layers", !platform && canTenantRead ? fetchAreaLayers : null);
  const [productFilter, setProductFilter] = useState<ProductFilter>(() => (!platform && params.get("product") !== null ? (params.get("product") as string) : "all"));
  const [layerSelection, setLayerSelection] = useState<LayerSelection>(ALL_LAYERS);
  const [selected, setSelected] = useState<string | null>(null);
  const [focusSignal, setFocusSignal] = useState(0);
  const [marker, setMarker] = useState<OverviewMarker | null>(null);
  const listRef = useRef<HTMLUListElement>(null);

  const items = loaded.state.data?.items ?? null;
  const overlaps = useMemo(() => computeOverlaps(items ?? [], (item) => item.tenant_id ?? ""), [items]);
  const outside = useMemo(() => computeOutside((items ?? []).map((item) => ({ id: item.id, tenant: item.tenant_id ?? "", bizType: item.biz_type, role: roleOf(item), active: item.status === "active", polygons: item.polygons.map((polygon) => ({ kind: polygon.kind, ring: areaRing(polygon.geometry) })) })), (area) => area.tenant), [items]);
  const layerProducts = layerLoad.state.data?.items ?? null;
  const membership = useMemo(() => (layerProducts === null ? null : layerMembership(layerProducts, productFilter, layerSelection)), [layerProducts, productFilter, layerSelection]);
  const conflicts = useMemo(
    () =>
      layerProducts === null || productFilter === "all"
        ? null
        : layerConflicts(
            layerProducts,
            productFilter,
            layerSelection,
            (items ?? []).map((item) => ({ id: item.id, bizType: item.biz_type, role: roleOf(item), active: item.status === "active", polygons: item.polygons.map((polygon) => ({ kind: polygon.kind, ring: areaRing(polygon.geometry) })) })),
          ),
    [layerProducts, productFilter, layerSelection, items],
  );
  const conflictIds = useMemo(() => new Set((conflicts?.pairs ?? []).flatMap((pair) => [pair.a, pair.b])), [conflicts]);
  const shown = useMemo(() => {
    if (membership === null) return filterAreas(items ?? [], { q, overlapOnly, role: roleFilter }, overlaps);
    return filterAreas(items ?? [], { q, overlapOnly: false, role: roleFilter }, overlaps).filter((item) => membership.has(item.id) && (!overlapOnly || conflictIds.has(item.id)));
  }, [items, q, overlapOnly, roleFilter, overlaps, membership, conflictIds]);
  const productById = useMemo(() => new Map((layerProducts ?? []).map((product) => [product.product_id, product])), [layerProducts]);
  const slots = useMemo(() => new Map((items ?? []).map((item, index) => [item.id, colorSlot(index)])), [items]);
  const names = useMemo(() => new Map((items ?? []).map((item) => [item.id, nameOf(item)])), [items]);
  const mapAreas = useMemo<OverviewArea[]>(
    () => shown.map((item) => ({ id: item.id, name: nameOf(item), slot: slots.get(item.id) ?? 0, active: item.status === "active", role: roleOf(item), polygons: item.polygons.map((polygon) => ({ id: polygon.id, kind: polygon.kind, ring: areaRing(polygon.geometry) })) })),
    [shown, slots],
  );
  const shownIds = new Set(shown.map((item) => item.id));
  const shownPieces = useMemo(() => overlaps.pieces.filter((piece) => piece.areaIds.every((id) => shownIds.has(id))), [overlaps, shown]);
  const shownOutside = useMemo(() => outside.pieces.filter((piece) => piece.areaIds.some((id) => shownIds.has(id))), [outside, shown]);
  const shownConflicts = useMemo(() => (conflicts === null ? null : conflicts.pieces.filter((piece) => piece.areaIds.some((id) => shownIds.has(id)))), [conflicts, shown]);
  /** 超出运营区域的面积：接口算的（和这个供应商全部的运营区域比）优先，没有时用这一页算的 */
  const outsideOf = (item: Item): number => (item.outside_operating_m2 ?? outside.byArea.get(item.id) ?? 0);

  // 筛掉了选中的区域：取消选中
  useEffect(() => {
    if (selected !== null && !shown.some((item) => item.id === selected)) setSelected(null);
  }, [shown, selected]);

  const actions = useAreaActions({ onChanged: () => loaded.reload(), onDeleted: () => loaded.reload() });

  /** 从列表选：地图移过去。 */
  const pickFromList = (id: string): void => {
    setSelected(id);
    setFocusSignal((value) => value + 1);
  };
  /** 从地图选：列表滚到那一项并标出来（焦点不动，免得页面跳）。 */
  const pickFromMap = (id: string | null): void => {
    setSelected(id);
    if (id !== null) requestAnimationFrame(() => listRef.current?.querySelector<HTMLElement>(`[data-area-id="${id}"]`)?.scrollIntoView?.({ block: "nearest" }));
  };

  const exportAreas = (only: Item[]): void => {
    const name = saveFile({ blob: new Blob([areasToGeoJson(only)], { type: "application/geo+json" }), filename: null }, exportFileName(new Date()));
    toast(tx(`已导出 ${only.length} 个区域（${name}）`, `Exported ${only.length} area(s) (${name})`));
  };

  const trail = platform ? [{ label: tx("商品", "Products") }] : [{ label: tx("商品配置", "Product setup") }, { label: tx("区域", "Areas"), to: AREA_LIST_PATH }];
  const shell = (content: ReactNode, action?: ReactNode) => (
    <AppShell pageName={tx("区域地图", "Area map")} trail={trail}>
      <Page title={tx("区域地图", "Area map")} width="content" {...(action ? { action } : {})}>
        {content}
      </Page>
    </AppShell>
  );
  if (account.status === "ready" && !canRead) return shell(<StateBlock tone="neutral" title={tx("你没有权限查看这里", "You don't have access to this page")} description={tx("需要的话，请联系你们的管理员开通。", "Ask your administrator for access if needed.")} />);

  const tiles = mapConfig.state.data?.tiles ?? null;
  const headerAction = (
    <span className="area-overview__actions">
      <Button disabled={items === null || shown.length === 0} onClick={() => exportAreas(shown)}>
        {tx("导出 GeoJSON", "Export GeoJSON")}
      </Button>
      {!platform && <LinkButton to={AREA_LIST_PATH}>{tx("列表", "List")}</LinkButton>}
      {canManage && (
        <LinkButton variant="primary" to={AREA_NEW_PATH} state={{ from: AREA_MAP_PATH }}>
          <Icon name="plus" />
          {tx("添加区域", "Add area")}
        </LinkButton>
      )}
    </span>
  );

  const loading = items === null && loaded.state.status === "loading";
  const failed = items === null && loaded.state.status === "error";
  const total = items?.length ?? 0;

  return shell(
    <div className="area-overview">
      {actions.notice}
      {platform && (
        <div className="filter-bar area-overview__filters" role="group" aria-label={tx("筛选", "Filters")}>
          {canSeeTenants && (
            <Combobox
              inline
              label={tx("供应商", "Supplier")}
              clearLabel={tx("全部", "All")}
              placeholder={tx("全部", "All")}
              options={(tenants.state.data?.items ?? []).map((tenant) => ({ value: tenant.id, label: tenantOptionLabel(tenant), keywords: tenant.name }))}
              value={tenantId}
              onChange={setTenantId}
              loading={tenants.state.data === null && tenants.state.status === "loading"}
              loadFailed={tenants.state.data === null && tenants.state.status === "error"}
            />
          )}
          <Combobox
            inline
            label={tx("城市", "City")}
            clearLabel={tx("全部", "All")}
            placeholder={tx("全部", "All")}
            options={(cities.state.data?.items ?? []).map((city) => ({ value: city.id, label: `${displayName(city.name, lang).text}${city.status === "disabled" ? tx("（已停用）", " (disabled)") : ""}`, detail: city.code, keywords: Object.values(city.name).join(" ") }))}
            value={cityId}
            onChange={setCityId}
            loading={cities.state.data === null && cities.state.status === "loading"}
            loadFailed={cities.state.data === null && cities.state.status === "error"}
          />
        </div>
      )}
      {platform && <Alert kind="info">{tx("这里只能查看。区域由供应商在自己的后台维护。", "View only. Suppliers maintain their areas in their own console.")}</Alert>}
      {loaded.state.data?.truncated && <Alert kind="warning">{tx("区域太多，只显示了最近修改的 300 个。", "Too many areas; only the 300 most recently modified are shown. ")}{platform ? "请按供应商或城市筛选。" : tx("请到列表里按城市查找。", "Use the list to find them by city.")}</Alert>}
      <PlaceSearch platform={platform} canSearchPlaces={!platform || canSearchPlatformPlaces} onLocate={setMarker} />

      {failed ? (
        <section className="card">
          <StateBlock
            title={tx("加载失败", "Could not load")}
            description={tx("请检查网络后重试。", "Check your network and try again.")}
            action={
              <Button variant="secondary" onClick={loaded.reload}>
                {tx("重试", "Try again")}
              </Button>
            }
          />
        </section>
      ) : (
        <div className="area-overview__layout">
          <section className="card area-overview__list" aria-labelledby="area-overview-list-title">
            <h2 className="card__title" id="area-overview-list-title">
              {loading ? tx("区域", "Areas") : shown.length === total ? tx(`共 ${total} 个区域`, `${total} areas`) : tx(`共 ${total} 个区域，显示 ${shown.length} 个`, `${total} areas, showing ${shown.length}`)}
            </h2>
            <div className="area-overview__tools">
              <label className="visually-hidden" htmlFor="area-overview-q">
                {tx("按名称搜索", "Search by name")}
              </label>
              <input id="area-overview-q" className="input" type="search" placeholder={tx("按名称搜索", "Search by name")} maxLength={100} value={q} onChange={(event) => setQ(event.target.value)} />
              <SelectField<OverviewRoleFilter>
                inline
                label={tx("用途", "Purpose")}
                value={roleFilter}
                options={[
                  { value: "all", label: tx("全部", "All") },
                  { value: "operating", label: tx("运营区域", "Operating areas") },
                  { value: "pricing", label: tx("报价区域", "Pricing areas") },
                ]}
                onChange={setRoleFilter}
              />
              {!platform && (
                <SelectField<string>
                  inline
                  label={tx("商品", "Products")}
                  value={productFilter}
                  options={[
                    { value: "all", label: tx("全部区域（不按商品）", "All areas (not by product)") },
                    { value: "charter", label: tx("全部包车商品", "All charter products") },
                    ...(layerProducts ?? []).map((product) => ({ value: product.product_id, label: productLabel(product) })),
                    ...(layerProducts === null && productFilter !== "all" && productFilter !== "charter" ? [{ value: productFilter, label: tx("（加载中）", "(loading)") }] : []),
                  ]}
                  onChange={setProductFilter}
                />
              )}
              {membership !== null && (
                <fieldset className="area-overview__layers">
                  <legend className="visually-hidden">{tx("按层筛选", "Filter by layer")}</legend>
                  {AREA_LAYERS.map((layer) => (
                    <label key={layer} className="choice">
                      <input type="checkbox" checked={layerSelection[layer]} onChange={(event) => setLayerSelection((current) => ({ ...current, [layer]: event.target.checked }))} />
                      <span className="choice__text">{areaLayerName(layer, lang)}</span>
                    </label>
                  ))}
                </fieldset>
              )}
              <label className="choice">
                <input type="checkbox" checked={overlapOnly} onChange={(event) => setOverlapOnly(event.target.checked)} />
                <span className="choice__text">{membership !== null ? tx(`只看有三层重叠的（${conflictIds.size}）`, `Only areas with layer overlaps (${conflictIds.size})`) : tx(`只看有重叠的${items === null ? "" : `（${overlaps.byArea.size}）`}`, `Only overlapping areas${items === null ? "" : ` (${overlaps.byArea.size})`}`)}</span>
              </label>
            </div>
            {!platform && layerLoad.state.data === null && layerLoad.state.status === "error" && productFilter !== "all" && <p className="field__error">{tx("商品没有加载出来，请刷新页面重试。", "Products could not be loaded. Refresh the page and try again.")}</p>}
            {loading ? (
              <Skeleton lines={["medium", "long", "medium", "long"]} label={tx("区域加载中", "Loading areas")} />
            ) : total === 0 ? (
              <StateBlock
                tone="neutral"
                title={tx("还没有区域", "No areas yet")}
                description={platform ? "符合条件的供应商还没有建区域。" : tx("区域就是你提供服务的范围。添加一个区域，在地图上画出去的地方（营运区）和不去的地方（禁行区）。", "Areas are where you provide service. Add an area and draw on the map where you go (service zones) and where you don’t (excluded zones).")}
                {...(canManage
                  ? {
                      action: (
                        <LinkButton variant="primary" to={AREA_NEW_PATH} state={{ from: AREA_MAP_PATH }}>
                          {tx("添加区域", "Add area")}
                        </LinkButton>
                      ),
                    }
                  : {})}
              />
            ) : shown.length === 0 ? (
              <StateBlock tone="neutral" title={tx("没有符合条件的区域", "No matching areas")} description={membership !== null && q.trim() === "" && !overlapOnly ? tx("选中的商品在选中的层里没有区域。", "The selected products have no areas in the selected layers.") : membership !== null && overlapOnly ? tx("选中的商品在选中的层里没有三层重叠。", "The selected products have no layer overlaps in the selected layers.") : overlapOnly && q.trim() === "" && roleFilter === "all" ? tx("没有和别的区域重叠的区域。", "No area overlaps another.") : roleFilter !== "all" && q.trim() === "" && !overlapOnly ? tx(`还没有${roleFilter === "operating" ? "运营区域" : "报价区域"}。`, `No ${roleFilter === "operating" ? "operating" : "pricing"} areas yet.`) : tx("换个名称试试，或清空搜索。", "Try another name, or clear the search.")} />
            ) : (
              <ul className="area-overview__items" aria-label={tx("区域列表", "Area list")} ref={listRef}>
                {shown.map((item) => {
                  const others = overlaps.byArea.get(item.id) ?? [];
                  const editor = editorText(item.last_editor);
                  const isSelected = item.id === selected;
                  const pairs = overlaps.pairs.filter((pair) => pair.a === item.id || pair.b === item.id);
                  return (
                    <li key={item.id} data-area-id={item.id} className={isSelected ? "area-overview__item area-overview__item--selected" : "area-overview__item"}>
                      <button type="button" className="area-overview__pick" aria-pressed={isSelected} onClick={() => pickFromList(item.id)}>
                        <span className={`area-dot area-color--${slots.get(item.id) ?? 0}`} aria-hidden="true" />
                        <span className="area-overview__name">{nameOf(item, lang)}</span>
                      </button>
                      <p className="area-overview__meta">
                        <StatusBadge {...masterStatusBadge(item.status, lang)} />
                        <span>{shapeSummary(item, lang)}</span>
                        <span className="tag" data-role={roleOf(item)}>{roleName(roleOf(item), lang)}</span>
                        <span>{`${item.city ? displayName(item.city.name, lang).text : "—"} · ${bizTypeName(item.biz_type, lang)}`}</span>
                        {item.tenant !== undefined && <span>{item.tenant?.name ?? "（供应商已不存在）"}</span>}
                      </p>
                      {membership !== null && (
                        <p className="area-overview__meta" data-layers={item.id}>
                          {[...(membership.get(item.id) ?? [])].map((layer) => (
                            <span key={layer} className="tag" data-layer={layer}>
                              {areaLayerShort(layer, lang)}
                            </span>
                          ))}
                        </p>
                      )}
                      {(conflicts?.pairs ?? [])
                        .filter((pair) => pair.a === item.id || pair.b === item.id)
                        .map((pair) => {
                          const otherId = pair.a === item.id ? pair.b : pair.a;
                          const product = productById.get(pair.productId);
                          return (
                            <p key={`${pair.productId}:${pair.a}:${pair.b}:${pair.layer}`} className="area-overview__overlap area-overview__conflict" data-conflict-note={item.id}>
                              <Icon name="alert-triangle" />
                              <span>{overlapLine({ productLabel: product ? productLabel(product) : "", otherName: names.get(otherId) ?? "", layer: pair.layer, areaM2: pair.areaM2 })}</span>
                            </p>
                          );
                        })}
                      {membership === null && others.length > 0 && (
                        <p className="area-overview__overlap">
                          <Icon name="alert-triangle" />
                          <span>
                            {overlapText(others.map((id) => names.get(id) ?? ""))}
                            {isSelected && pairs.length === 1 && pairs[0] ? (lang === "en" ? `, ${overlapAreaText(pairs[0].areaM2, "en")}` : `，${overlapAreaText(pairs[0].areaM2)}`) : ""}
                          </span>
                        </p>
                      )}
                      {outsideOf(item) > 0 && (
                        <p className="area-overview__overlap" data-outside-note={item.id}>
                          <Icon name="alert-triangle" />
                          <span>{tx(`报价区域超出运营区域：${outsideText(outsideOf(item))}。`, `Pricing area outside operating areas: ${outsideText(outsideOf(item), "en")}.`)}</span>
                        </p>
                      )}
                      <p className="area-overview__edited">{tx(`${editor === null ? "" : `${editor} · `}最近修改 ${formatLocalDateTime(item.last_editor?.at ?? item.updated_at)}`, `${editor === null ? "" : `${editor} · `}last modified ${formatLocalDateTime(item.last_editor?.at ?? item.updated_at)}`)}</p>
                      {isSelected && !platform && (
                        <span className="area-overview__item-actions">
                          <LinkButton size="sm" to={areaEditPath(item.id)} state={{ from: AREA_MAP_PATH }} aria-label={canManage ? tx(`编辑 ${nameOf(item)}`, `Edit ${nameOf(item, lang)}`) : tx(`查看 ${nameOf(item)}`, `View ${nameOf(item, lang)}`)}>
                            {canManage ? tx("编辑", "Edit") : tx("查看", "View")}
                          </LinkButton>
                          <Button size="sm" variant="text" onClick={() => exportAreas([item])}>
                            {tx("导出这个区域", "Export this area")}
                          </Button>
                          {canManage && (
                            <Dropdown buttonClassName="button button--text button--sm" buttonContent={tx("更多", "More")} label={tx(`${nameOf(item)} 的更多操作`, `More actions for ${nameOf(item, lang)}`)} align="end">
                              <AreaMoreItems area={item} actions={actions} />
                            </Dropdown>
                          )}
                        </span>
                      )}
                      {isSelected && platform && (
                        <span className="area-overview__item-actions">
                          <Button size="sm" variant="text" onClick={() => exportAreas([item])}>
                            {tx("导出这个区域", "Export this area")}
                          </Button>
                        </span>
                      )}
                    </li>
                  );
                })}
              </ul>
            )}
          </section>

          <div className="area-overview__map">
            {mapConfig.state.status === "loading" && mapConfig.state.data === null ? (
              <p className="area-map-placeholder" role="status">
                {tx("正在加载地图…", "Loading map…")}
              </p>
            ) : tiles === null ? (
              <p className="area-map-placeholder">{mapConfig.state.status === "ready" ? tx("这个环境没有配置地图底图。", "No base map is configured in this environment. ") : tx("地图没有加载出来。", "The map could not be loaded. ")}{tx("区域的名称、形状和重叠照常列在左边。", "Area names, shapes and overlaps are still listed on the left.")}</p>
            ) : (
              <Suspense fallback={null}><AreaOverviewMap tiles={tiles} areas={mapAreas} selected={selected} onSelect={pickFromMap} overlaps={shownPieces} showOverlaps={membership === null} focusSignal={focusSignal} marker={marker} outside={shownOutside} conflicts={shownConflicts} /></Suspense>
            )}
          </div>
        </div>
      )}

      {canManage && <ImportDrop onImport={(text, name) => void navigate(AREA_NEW_PATH, { state: { from: AREA_MAP_PATH, importText: text, importName: name, importRole: roleInGeoJson(text) } })} />}
      {!platform && (
        <p className="field__hint">
          {tx("重叠只在报价区域之间算，只是提醒，不影响保存：同一个位置落在几个报价区域里时，报价取最低。区域的禁行区压在别的区域上不算重叠，但同时选了这两个区域的商品在禁行区里不报价；运营区域之间、运营区域和报价区域之间也不算。报价区域超出运营区域的部分不会报价。详见 ", "Overlaps are only counted between pricing areas and are just a reminder; saving is not affected. Where a place falls in several pricing areas, the lowest price is used. An excluded zone lying over another area is not an overlap, but products selecting both areas don’t quote inside the excluded zone. Overlaps between operating areas, or between operating and pricing areas, don’t count either. Parts of pricing areas outside operating areas don’t quote. See the ")}<Link className="link" to={AREA_LIST_PATH}>{tx("区域列表", "Area list")}</Link>{tx("。", ".")}
        </p>
      )}
      {actions.dialog}
    </div>,
    headerAction,
  );
}

/** 地图上方的定位：平台录入的机场、车站、地标，或一对坐标。没有地理编码服务，不能按地址搜（ADR 0074）。 */
function PlaceSearch({ platform, canSearchPlaces, onLocate }: { platform: boolean; canSearchPlaces: boolean; onLocate(marker: OverviewMarker | null): void }) {
  const lang = useConsoleLang();
  const tx = (zh: string, en: string): string => zhEn(lang, zh, en);
  const { token, handleAuthFailure } = usePortalSession();
  const [text, setText] = useState("");
  const [results, setResults] = useState<Pick<Place, "id" | "code" | "name" | "location">[] | null>(null);
  const [state, setState] = useState<"idle" | "loading" | "error">("idle");

  const submit = async (event: FormEvent): Promise<void> => {
    event.preventDefault();
    const value = text.trim();
    if (value === "") {
      setResults(null);
      return onLocate(null);
    }
    const point = parseLatLngText(value);
    if (point !== null) {
      setResults(null);
      return onLocate({ point, label: `${point.lat.toFixed(6)}, ${point.lng.toFixed(6)}` });
    }
    if (!canSearchPlaces) {
      setResults([]);
      return;
    }
    setState("loading");
    try {
      const found = await listAll<Pick<Place, "id" | "code" | "name" | "location">>(platform ? PLATFORM_PLACES_PATH : `${TENANT_BASE}/master/places`, token, { q: value.slice(0, 100) });
      setResults(found.slice(0, PLACE_RESULTS));
      setState("idle");
    } catch (err) {
      if (handleAuthFailure(err)) return;
      setState("error");
      setResults(null);
    }
  };

  return (
    <form className="area-overview__search" role="search" aria-label={tx("在地图上定位", "Locate on map")} onSubmit={(event) => void submit(event)}>
      <label className="visually-hidden" htmlFor="area-overview-place">
        {tx("搜索机场、车站、地标，或输入坐标", "Search airports, stations, landmarks, or enter coordinates")}
      </label>
      <input id="area-overview-place" className="input" type="search" placeholder={tx("搜索机场、车站、地标，或输入坐标（纬度, 经度）", "Search airports, stations, landmarks, or enter coordinates (latitude, longitude)")} maxLength={100} value={text} onChange={(event: ChangeEvent<HTMLInputElement>) => setText(event.target.value)} />
      <Button type="submit" loading={state === "loading"} loadingText={tx("查找中…", "Searching…")}>
        <Icon name="search" />
        {tx("定位", "Locate")}
      </Button>
      <div className="area-overview__search-results" role="status">
        {state === "error" && <span className="field__error">{tx("没有查到。请检查网络后重试。", "Nothing found. Check your network and try again.")}</span>}
        {results !== null && results.length === 0 && <span className="field__hint">{tx("没有匹配的地点。可以输入坐标（纬度, 经度）来定位。暂时不能按地址搜索。", "No matching places. You can enter coordinates (latitude, longitude) to locate. Address search isn't available yet.")}</span>}
        {results !== null && results.length > 0 && (
          <ul className="area-overview__places" aria-label={tx("匹配的地点", "Matching places")}>
            {results.map((place) => (
              <li key={place.id}>
                <button type="button" className="link" onClick={() => onLocate({ point: { lat: place.location.lat, lng: place.location.lng }, label: displayName(place.name).text })}>
                  {`${displayName(place.name).text}（${place.code}）`}
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </form>
  );
}

/** 「拖放 .geojson 或点击导入」：读出文字后交给编辑器的「粘贴坐标」识别（同一套规则和出错说法），在新增区域页核对后保存。 */
function ImportDrop({ onImport }: { onImport(text: string, name: string): void }) {
  const lang = useConsoleLang();
  const tx = (zh: string, en: string): string => zhEn(lang, zh, en);
  const input = useRef<HTMLInputElement>(null);
  const [over, setOver] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const take = async (file: File | undefined): Promise<void> => {
    if (!file) return;
    let text: string | null = null;
    try {
      text = await file.text();
    } catch {
      text = null;
    }
    const checked = checkImportText(file.name, file.size, text);
    if (!checked.ok) return setError(checked.message);
    setError(null);
    onImport(checked.text, file.name);
  };

  return (
    <section className="area-overview__import" aria-label={tx("导入", "Import")}>
      <button
        type="button"
        className={over ? "area-drop area-drop--over" : "area-drop"}
        onClick={() => input.current?.click()}
        onDragOver={(event: DragEvent) => {
          event.preventDefault();
          setOver(true);
        }}
        onDragLeave={() => setOver(false)}
        onDrop={(event: DragEvent) => {
          event.preventDefault();
          setOver(false);
          void take(event.dataTransfer.files[0]);
        }}
      >
        <Icon name="file" />
        <span>{tx("拖放 .geojson 文件到这里，或点击导入", "Drop a .geojson file here, or click to import")}</span>
        <span className="area-drop__hint">{tx("导入为一个新区域：在新增区域页核对图形、选城市、起名字后保存。文件只在浏览器里读，不上传。", "Imports as a new area: check the shape, choose a city and name it on the new area page, then save. The file is read only in your browser and not uploaded.")}</span>
      </button>
      <input
        ref={input}
        className="visually-hidden"
        type="file"
        accept=".geojson,.json,application/geo+json,application/json"
        tabIndex={-1}
        aria-hidden="true"
        onChange={(event) => {
          void take(event.target.files?.[0]);
          event.target.value = "";
        }}
      />
      {error !== null && (
        <p className="field__error" role="alert">
          {error}
        </p>
      )}
    </section>
  );
}

