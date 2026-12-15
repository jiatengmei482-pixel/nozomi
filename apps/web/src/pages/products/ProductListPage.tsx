/** 商品列表（docs/design/pages/tenant-products.md 第 2 节）：找一个商品，看它的品类、城市、上没上架、离上架还差什么。 */
import { useConsoleLang } from "../../lib/console-lang-context.tsx";
import { type ConsoleLang, zhEn } from "../../lib/console-lang.ts";
import { PRODUCT_STATUSES, type ProductStatus, type ServiceCategory } from "@nozomi/domain";
import { useEffect, useMemo, useState } from "react";
import { Link, useLocation, useNavigate, useSearchParams } from "react-router";
import { type Area, type TenantDashboardSummary, fetchTenantSummary, getArea, listTenantCities } from "../../api/areas.ts";
import type { City, MasterPage } from "../../api/master.ts";
import { type Brand, type ProductSummary, listBrands, listProducts } from "../../api/products.ts";
import { usePortalSession } from "../../auth/PortalSession.tsx";
import { AppShell, Page } from "../../components/AppShell.tsx";
import { Attributions, placeSources } from "../../components/Attribution.tsx";
import { Button, LinkButton } from "../../components/Button.tsx";
import { Combobox } from "../../components/Combobox.tsx";
import { type Column, CursorPagination, DataTable, PAGE_SIZES, type TableState } from "../../components/DataTable.tsx";
import { Dropdown } from "../../components/Dropdown.tsx";
import { FilterBar, SearchBox, useFilterParam } from "../../components/FilterBar.tsx";
import { SelectField } from "../../components/FormFields.tsx";
import { Icon, type IconName } from "../../components/Icon.tsx";
import { StateBlock } from "../../components/States.tsx";
import { StatusBadge } from "../../components/StatusBadge.tsx";
import { AREA_NEW_PATH } from "../../lib/area-paths.ts";
import { displayName, formatLocalDateTime, shortName } from "../../lib/master-display.ts";
import { brandLabel, categoryName, productName, productStatusBadge } from "../../lib/product-display.ts";
import { PRODUCT_NEW_PATH, productPath } from "../../lib/product-paths.ts";
import { useDocumentTitle } from "../../lib/use-document-title.ts";
import { useLoad } from "../../lib/use-load.ts";
import { useTenantCan } from "../../lib/use-master-access.ts";
import { type ReturnState, readListPage } from "../master/shared.tsx";
import { useLinkStepSources } from "./step-title.tsx";
import { ProductMoreItems, useProductActions } from "./useProductActions.tsx";

const DEFAULT_PAGE_SIZE = 50;
const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const CATEGORIES: readonly ServiceCategory[] = ["airport_transfer", "point_to_point", "charter"];
const uuidOrNull = (value: string | null): string | null => (value !== null && UUID_PATTERN.test(value) ? value : null);

function Filters({ cities, citiesState, brands }: { cities: readonly City[] | null; citiesState: string; brands: readonly Brand[] }) {
  const lang = useConsoleLang();
  const tx = (zh: string, en: string): string => zhEn(lang, zh, en);
  const [category, setCategory] = useFilterParam("category");
  const [city, setCity] = useFilterParam("city");
  const [status, setStatus] = useFilterParam("status");
  const [brand, setBrand] = useFilterParam("brand");
  const options = useMemo(() => (cities ?? []).map((entry) => ({ value: entry.id, label: `${displayName(entry.name, lang).text}${entry.status === "disabled" ? tx("（已停用）", " (disabled)") : ""}`, detail: entry.code, keywords: Object.values(entry.name).join(" ") })), [cities]);
  return (
    <>
      <SelectField
        inline
        label={tx("品类", "Category")}
        value={(CATEGORIES as readonly string[]).includes(category ?? "") ? (category as ServiceCategory) : "all"}
        options={[{ value: "all", label: tx("全部", "All") }, ...CATEGORIES.map((value) => ({ value, label: categoryName(value, lang) }))]}
        onChange={(value) => setCategory(value === "all" ? null : value)}
      />
      <Combobox inline label={tx("城市", "City")} clearLabel={tx("全部", "All")} placeholder={tx("全部", "All")} options={options} value={uuidOrNull(city)} onChange={setCity} loading={cities === null && citiesState === "loading"} loadFailed={cities === null && citiesState === "error"} />
      <SelectField
        inline
        label={tx("状态", "Status")}
        value={(PRODUCT_STATUSES as readonly string[]).includes(status ?? "") ? (status as ProductStatus) : "all"}
        options={[{ value: "all", label: tx("全部", "All") }, ...PRODUCT_STATUSES.map((value) => ({ value, label: productStatusBadge(value, lang).label }))]}
        onChange={(value) => setStatus(value === "all" ? null : value)}
      />
      {brands.length > 1 && (
        <SelectField
          inline
          label={tx("子品牌", "Sub-brand")}
          value={brands.some((entry) => entry.id === brand) ? (brand as string) : "all"}
          options={[{ value: "all", label: tx("全部", "All") }, ...brands.map((entry) => ({ value: entry.id, label: brandLabel(entry) }))]}
          onChange={(value) => setBrand(value === "all" ? null : value)}
        />
      )}
    </>
  );
}

/** 「上架准备」一格：不点进去就知道卡在哪。 */
function readiness(row: ProductSummary, lang: ConsoleLang): { icon: IconName; tone: "warning" | "info" | "success"; text: string } {
  if (row.check.failed_required > 0) return { icon: "alert-triangle", tone: "warning", text: zhEn(lang, `还差 ${row.check.failed_required} 项`, `${row.check.failed_required} item(s) missing`) };
  if (row.check.unavailable_required > 0) return { icon: "clock", tone: "info", text: zhEn(lang, `等待开放 ${row.check.unavailable_required} 步`, `${row.check.unavailable_required} step(s) not yet available`) };
  return { icon: "check", tone: "success", text: row.status === "published" ? zhEn(lang, "已满足", "All met") : zhEn(lang, "可以上架", "Ready to list") };
}

export function ProductListPage() {
  const lang = useConsoleLang();
  const tx = (zh: string, en: string): string => zhEn(lang, zh, en);
  const { portal, account } = usePortalSession();
  useDocumentTitle(tx(`商品 · NOZOMI ${portal.name}`, "Products · NOZOMI Supplier console"));
  const canRead = useTenantCan("product.read");
  const canManage = useTenantCan("product.manage");
  // 点商品名、「编辑」、上架进度进到编辑页：标题的聚焦框按这一下是鼠标还是键盘（M6-10）
  useLinkStepSources();
  const canManageAreas = useTenantCan("area.manage");
  const canReadAreas = useTenantCan("area.read");
  const location = useLocation();
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const cities = useLoad<City[]>("tenant-cities-all", canRead ? (token) => listTenantCities(token, "all") : null);
  const brands = useLoad<Brand[]>("tenant-brands", canRead ? listBrands : null);

  const q = (params.get("q") ?? "").trim().slice(0, 100);
  const statusParam = params.get("status");
  const status = (PRODUCT_STATUSES as readonly string[]).includes(statusParam ?? "") ? (statusParam as ProductStatus) : null;
  const categoryParam = params.get("category");
  const category = (CATEGORIES as readonly string[]).includes(categoryParam ?? "") ? (categoryParam as ServiceCategory) : null;
  const city = uuidOrNull(params.get("city"));
  const brand = uuidOrNull(params.get("brand"));
  const area = uuidOrNull(params.get("area"));
  const sizeParam = Number(params.get("size"));
  const pageSize = (PAGE_SIZES as readonly number[]).includes(sizeParam) ? sizeParam : DEFAULT_PAGE_SIZE;
  const filterKey = JSON.stringify(["products", q, status, category, city, brand, area, pageSize]);

  const remembered = readListPage(location.state);
  const stack = remembered !== null && remembered.key === filterKey ? remembered.stack : [null];
  const cursor = stack[stack.length - 1] ?? null;
  const here = `${location.pathname}${location.search}`;
  const returnState: ReturnState = { from: here, listPage: { key: filterKey, stack } };
  const goToPage = (next: (string | null)[]): void => {
    const state: ReturnState = { listPage: { key: filterKey, stack: next } };
    void navigate(here, { replace: true, state });
  };

  const { state, reload } = useLoad<MasterPage<ProductSummary>>(`${filterKey}|${cursor ?? ""}`, canRead
    ? (token) => listProducts(token, { limit: pageSize, ...(q !== "" ? { q } : {}), ...(status ? { status } : {}), ...(category ? { category } : {}), ...(city ? { city_id: city } : {}), ...(brand ? { brand_id: brand } : {}), ...(area ? { area_id: area } : {}), ...(cursor !== null ? { cursor } : {}) })
    : null);
  const areaFilter = useLoad<Area>(`product-area-filter:${area ?? ""}`, area !== null && canRead ? (token) => getArea(token, area) : null);

  const filterParams = ["q", "category", "city", "status", "brand", "area"];
  const filtered = filterParams.some((key) => params.has(key));
  const noProducts = !filtered && state.status === "ready" && state.data.items.length === 0;
  const summary = useLoad<TenantDashboardSummary>("tenant-summary", noProducts && canReadAreas ? fetchTenantSummary : null);
  const noAreas = summary.state.data?.areas != null && summary.state.data.areas.active + summary.state.data.areas.disabled === 0;

  const [updated, setUpdated] = useState<Record<string, Partial<ProductSummary>>>({});
  const [removed, setRemoved] = useState<ReadonlySet<string>>(new Set());
  const [focusRow, setFocusRow] = useState<string | null>(null);
  const rows = useMemo(() => (state.data?.items ?? []).filter((row) => !removed.has(row.id)).map((row) => ({ ...row, ...updated[row.id] })), [state.data, updated, removed]);
  const actions = useProductActions({
    onUnpublished: (product) => {
      setUpdated((current) => ({ ...current, [product.id]: { status: product.status, version: product.version, updated_at: product.updated_at } }));
      setFocusRow(product.id);
    },
    onDeleted: (product) => {
      const index = rows.findIndex((row) => row.id === product.id);
      setRemoved((current) => new Set([...current, product.id]));
      setFocusRow(rows[index + 1]?.id ?? "");
    },
    onStale: () => {
      setUpdated({});
      reload();
    },
  });
  useEffect(() => {
    if (focusRow === null) return;
    const row = focusRow === "" ? null : document.querySelector<HTMLElement>(`[data-product-row="${focusRow}"]`);
    const target = row === null ? document.querySelector<HTMLElement>(".page__action a") : removed.size > 0 && !updated[focusRow] ? row : (row.closest("tr")?.querySelector<HTMLElement>(".dropdown button") ?? row);
    target?.focus();
    setFocusRow(null);
  }, [focusRow, rows]);

  const setParam = (changes: Record<string, string | null>): void => {
    const next = new URLSearchParams(params);
    for (const [key, value] of Object.entries(changes)) {
      if (value === null || value === "") next.delete(key);
      else next.set(key, value);
    }
    setParams(next, { replace: true });
  };
  const clearFilters = (): void => setParam(Object.fromEntries(filterParams.map((key) => [key, null])));

  const shell = (content: React.ReactNode, action?: React.ReactNode): React.ReactNode => (
    <AppShell pageName={tx("商品", "Products")} trail={[{ label: tx("商品配置", "Product setup") }]}>
      <Page title={tx("商品", "Products")} {...(action ? { action } : {})}>
        {content}
      </Page>
    </AppShell>
  );
  if (account.status === "ready" && !canRead) return shell(<StateBlock tone="neutral" title={tx("你没有权限查看这里", "You don't have access to this page")} description={tx("需要的话，请联系你们的管理员开通。", "Ask your administrator for access if needed.")} />);

  const newButton = (
    <LinkButton variant="primary" to={PRODUCT_NEW_PATH} state={returnState}>
      <Icon name="plus" />
      {tx("新建商品", "New product")}
    </LinkButton>
  );
  const multipleBrands = (brands.state.data?.length ?? 0) > 1;
  const columns: Column<ProductSummary>[] = [
    {
      key: "product",
      header: tx("商品", "Products"),
      wrap: true,
      cell: (row) => {
        const shown = productName(row);
        return (
          <span className="table__names">
            <Link className={shown.unnamed ? "link product-name product-name--unnamed" : "link product-name"} to={productPath(row.id)} state={returnState} lang={shown.lang} title={shown.text} data-product-row={row.id}>
              {shown.text}
            </Link>
            <span className="product-code">{row.code}</span>
          </span>
        );
      },
    },
    { key: "category", header: tx("品类", "Category"), cell: (row) => <span className="tag">{categoryName(row.category, lang)}</span> },
    {
      key: "city",
      header: tx("城市", "City"),
      cell: (row) => (
        <span className="table__inline">
          <span>{row.city ? displayName(row.city.name).text : "—"}</span>
          {row.city?.status === "disabled" && <StatusBadge tone="neutral" label={tx("城市已停用", "City disabled")} />}
        </span>
      ),
    },
    {
      key: "poi",
      header: tx("接送点", "Pickup point"),
      cell: (row) =>
        row.poi ? (
          <span className="table__names">
            <span className="table__inline">
              <span>{displayName(row.poi.name).text}</span>
              {row.poi.status === "disabled" && <StatusBadge tone="neutral" label={tx("已停用", "Disabled")} />}
            </span>
            <span className="product-code">{row.poi.code}</span>
          </span>
        ) : (
          "—"
        ),
    },
    ...(multipleBrands ? [{ key: "brand", header: tx("子品牌", "Sub-brand"), cell: (row: ProductSummary) => (row.brand ? brandLabel(row.brand) : "—") }] : []),
    { key: "areas", header: tx("区域", "Areas"), align: "end", cell: (row) => row.area_count },
    { key: "groups", header: tx("车型组", "Vehicle groups"), align: "end", cell: (row) => row.vehicle_group_count },
    {
      key: "ready",
      header: tx("上架准备", "Listing readiness"),
      cell: (row) => {
        const ready = readiness(row, lang);
        return (
          <Link className={`readiness readiness--${ready.tone}`} to={productPath(row.id, "publish")} state={returnState} aria-label={tx(`${productName(row).text} 的上架检查：${ready.text}`, `Listing check for ${productName(row).text}: ${ready.text}`)}>
            <Icon name={ready.icon} />
            {ready.text}
          </Link>
        );
      },
    },
    { key: "status", header: tx("状态", "Status"), cell: (row) => <StatusBadge {...productStatusBadge(row.status, lang)} /> },
    { key: "updated", header: tx("最近修改", "Last modified"), cell: (row) => <span className="table__muted">{formatLocalDateTime(row.updated_at)}</span> },
  ];
  if (canManage) {
    columns.push({
      key: "actions",
      header: tx("操作", "Actions"),
      cell: (row) => {
        const name = shortName(productName(row).text);
        return (
          <span className="table__actions">
            <LinkButton variant="text" size="sm" to={productPath(row.id)} state={returnState} aria-label={tx(`编辑 ${name}`, `Edit ${name}`)}>
              {tx("编辑", "Edit")}
            </LinkButton>
            <Dropdown buttonClassName="button button--text button--sm" buttonContent={tx("更多", "More")} label={tx(`${name} 的更多操作`, `More actions for ${name}`)} align="end">
              <ProductMoreItems product={row} actions={actions} withCheck />
            </Dropdown>
          </span>
        );
      },
    });
  }

  const tableState: TableState = !canRead ? "loading" : state.status === "ready" ? "ready" : state.status === "forbidden" ? "forbidden" : state.status === "loading" ? "loading" : "error";
  const empty = filtered ? (
    <StateBlock
      tone="neutral"
      title={tx("没有符合条件的商品", "No matching products")}
      description={tx("换个条件试试，或清空筛选。", "Try other filters, or clear them.")}
      action={
        <Button variant="secondary" onClick={clearFilters}>
          {tx("清空筛选", "Clear filters")}
        </Button>
      }
    />
  ) : noAreas ? (
    <StateBlock
      tone="neutral"
      title={tx("先建区域，再建商品", "Create an area before products")}
      description={tx(`商品要选它在哪些区域里接单。你们还没有区域，请先去画一个。${canManageAreas ? "" : "请联系你们的管理员。"}`, `A product needs the areas where it accepts orders. You have no areas yet; draw one first.${canManageAreas ? "" : " Contact your administrator."}`)}
      {...(canManageAreas
        ? {
            action: (
              <LinkButton variant="primary" to={AREA_NEW_PATH}>
                {tx("新增区域", "New area")}
              </LinkButton>
            ),
          }
        : {})}
    />
  ) : (
    <StateBlock tone="neutral" title={tx("还没有商品", "No products yet")} description={tx("商品就是你在一个城市卖的一类服务，例如「羽田机场接送」「东京包车」。建好商品，再给它设价格。", "A product is one kind of service you sell in a city, e.g. “Haneda Airport transfer” or “Tokyo charter”. Create a product, then set its prices.")} {...(canManage ? { action: newButton } : {})} />
  );
  const areaLabel = area === null ? null : areaFilter.state.status === "ready" ? displayName(areaFilter.state.data.name, lang).text : areaFilter.state.status === "loading" ? "…" : tx("已删除的区域", "Deleted area");

  return shell(
    <>
      {actions.notice}
      <FilterBar search={<SearchBox label={tx("按标题或商品编号搜索", "Search by title or product code")} value={q} onSearch={(value) => setParam({ q: value })} />} paramNames={["category", "city", "status", "brand"]} active={filtered} onClear={clearFilters}>
        <Filters cities={cities.state.data} citiesState={cities.state.status} brands={brands.state.data ?? []} />
      </FilterBar>
      {areaLabel !== null && (
        <p className="filter-chips">
          <span className="filter-chip" title={tx(`区域：${areaLabel}`, `Area: ${areaLabel}`)}>
            <span className="filter-chip__text">{tx(`区域：${areaLabel}`, `Area: ${areaLabel}`)}</span>
            <button type="button" className="filter-chip__remove" aria-label={tx(`去掉条件「区域：${areaLabel}」`, `Remove filter “Area: ${areaLabel}”`)} onClick={() => setParam({ area: null })}>
              <Icon name="x" />
            </button>
          </span>
        </p>
      )}
      <DataTable label={tx("商品列表", "Product list")} columns={columns} rows={rows} rowKey={(row) => row.id} state={tableState} refreshing={state.status === "loading" && state.data !== null} onRetry={reload} empty={empty} />
      <CursorPagination
        total={state.data ? Math.max(0, state.data.total - removed.size) : null}
        pageSize={pageSize}
        onPageSizeChange={(size) => setParam({ size: size === DEFAULT_PAGE_SIZE ? null : String(size) })}
        hasPrevious={stack.length > 1}
        hasNext={state.status === "ready" && state.data.next_cursor !== null}
        busy={state.status === "loading"}
        onPrevious={() => goToPage(stack.slice(0, -1))}
        onNext={() => {
          const next = state.data?.next_cursor;
          if (next) goToPage([...stack, next]);
        }}
      />
      <Attributions sources={placeSources(true)} />
      {actions.dialog}
    </>,
    canManage ? newButton : undefined,
  );
}
