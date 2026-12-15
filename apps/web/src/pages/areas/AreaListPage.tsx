/**
 * 区域列表（docs/design/pages/tenant-areas.md 第 2 节）：找和管；看形状进编辑页，这里不放地图。
 */
import { useConsoleLang } from "../../lib/console-lang-context.tsx";
import { type ConsoleLang, zhEn } from "../../lib/console-lang.ts";
import { AREA_BIZ_TYPES, AREA_ROLES, type AreaBizType, type AreaRole, type MasterDataStatus } from "@nozomi/domain";
import { useEffect, useMemo, useState } from "react";
import { Link, useLocation, useNavigate, useSearchParams } from "react-router";
import { type AreaSummary, listAreas, listTenantCities } from "../../api/areas.ts";
import type { City, MasterPage } from "../../api/master.ts";
import { usePortalSession } from "../../auth/PortalSession.tsx";
import { AppShell, Page } from "../../components/AppShell.tsx";
import { Attributions, placeSources } from "../../components/Attribution.tsx";
import { Button, LinkButton } from "../../components/Button.tsx";
import { Combobox } from "../../components/Combobox.tsx";
import { type Column, CursorPagination, DataTable, PAGE_SIZES, type TableState } from "../../components/DataTable.tsx";
import { Dropdown } from "../../components/Dropdown.tsx";
import { FilterBar, SearchBox, useFilterParam } from "../../components/FilterBar.tsx";
import { SelectField } from "../../components/FormFields.tsx";
import { Icon } from "../../components/Icon.tsx";
import { StateBlock } from "../../components/States.tsx";
import { StatusBadge } from "../../components/StatusBadge.tsx";
import { AREA_MAP_PATH, AREA_NEW_PATH, areaEditPath } from "../../lib/area-paths.ts";
import { bizTypeName, roleName, roleOf, sharingName } from "../../lib/area-roles.ts";
import { PRODUCT_LIST_PATH } from "../../lib/product-paths.ts";
import { displayName, masterStatusBadge, formatLocalDateTime, otherNames } from "../../lib/master-display.ts";
import { useDocumentTitle } from "../../lib/use-document-title.ts";
import { useLoad } from "../../lib/use-load.ts";
import { useTenantCan } from "../../lib/use-master-access.ts";
import { type ReturnState, readListPage } from "../master/shared.tsx";
import { AreaMoreItems, useAreaActions } from "./useAreaActions.tsx";
import { SharedAreaDialog } from "./SharedAreaDialog.tsx";

const DEFAULT_PAGE_SIZE = 50;
const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function cityLabel(city: City, lang: ConsoleLang): string {
  return `${displayName(city.name, lang).text}${city.status === "disabled" ? zhEn(lang, "（已停用）", " (disabled)") : ""}`;
}

function Filters({ cities, citiesState }: { cities: readonly City[] | null; citiesState: string }) {
  const lang = useConsoleLang();
  const tx = (zh: string, en: string): string => zhEn(lang, zh, en);
  const [city, setCity] = useFilterParam("city");
  const [biz, setBiz] = useFilterParam("biz");
  const [role, setRole] = useFilterParam("role");
  const [status, setStatus] = useFilterParam("status");
  const options = useMemo(() => (cities ?? []).map((entry) => ({ value: entry.id, label: cityLabel(entry, lang), detail: entry.code, keywords: Object.values(entry.name).join(" ") })), [cities, lang]);
  return (
    <>
      <Combobox inline label={tx("城市", "City")} clearLabel={tx("全部", "All")} placeholder={tx("全部", "All")} options={options} value={city !== null && UUID_PATTERN.test(city) ? city : null} onChange={setCity} loading={cities === null && citiesState === "loading"} loadFailed={cities === null && citiesState === "error"} />
      <SelectField
        inline
        label={tx("业务类型", "Business type")}
        value={(AREA_BIZ_TYPES as readonly string[]).includes(biz ?? "") ? (biz as AreaBizType) : "all"}
        options={[{ value: "all", label: tx("全部", "All") }, ...AREA_BIZ_TYPES.map((value) => ({ value, label: bizTypeName(value, lang) }))]}
        onChange={(value) => setBiz(value === "all" ? null : value)}
      />
      <SelectField
        inline
        label={tx("用途", "Purpose")}
        value={(AREA_ROLES as readonly string[]).includes(role ?? "") ? (role as AreaRole) : "all"}
        options={[{ value: "all", label: tx("全部", "All") }, ...AREA_ROLES.map((value) => ({ value, label: roleName(value, lang) }))]}
        onChange={(value) => setRole(value === "all" ? null : value)}
      />
      <SelectField
        inline
        label={tx("状态", "Status")}
        value={status === "active" || status === "disabled" ? status : "all"}
        options={[
          { value: "all", label: tx("全部", "All") },
          { value: "active", label: tx("启用", "Active") },
          { value: "disabled", label: tx("已停用", "Disabled") },
        ]}
        onChange={(value) => setStatus(value === "all" ? null : value)}
      />
    </>
  );
}

export function AreaListPage() {
  const lang = useConsoleLang();
  const tx = (zh: string, en: string): string => zhEn(lang, zh, en);
  const { portal, account } = usePortalSession();
  useDocumentTitle(tx(`区域 · NOZOMI ${portal.name}`, "Areas · NOZOMI Supplier console"));
  const canRead = useTenantCan("area.read");
  const canManage = useTenantCan("area.manage");
  const canSeeProducts = useTenantCan("product.read");
  const location = useLocation();
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const cities = useLoad<City[]>("tenant-cities-all", canRead ? (token) => listTenantCities(token, "all") : null);

  const q = (params.get("q") ?? "").trim().slice(0, 100);
  const statusParam = params.get("status");
  const status: MasterDataStatus | "all" = statusParam === "active" || statusParam === "disabled" ? statusParam : "all";
  const cityParam = params.get("city");
  const city = cityParam !== null && UUID_PATTERN.test(cityParam) ? cityParam : null;
  const bizParam = params.get("biz");
  const biz = (AREA_BIZ_TYPES as readonly string[]).includes(bizParam ?? "") ? (bizParam as AreaBizType) : null;
  const roleParam = params.get("role");
  const role = (AREA_ROLES as readonly string[]).includes(roleParam ?? "") ? (roleParam as AreaRole) : null;
  const sizeParam = Number(params.get("size"));
  const pageSize = (PAGE_SIZES as readonly number[]).includes(sizeParam) ? sizeParam : DEFAULT_PAGE_SIZE;
  const filterKey = JSON.stringify(["areas", q, status, city, biz, role, pageSize]);

  const remembered = readListPage(location.state);
  const stack = remembered !== null && remembered.key === filterKey ? remembered.stack : [null];
  const cursor = stack[stack.length - 1] ?? null;
  const here = `${location.pathname}${location.search}`;
  const returnState: ReturnState = { from: here, listPage: { key: filterKey, stack } };
  const goToPage = (next: (string | null)[]): void => {
    const state: ReturnState = { listPage: { key: filterKey, stack: next } };
    void navigate(here, { replace: true, state });
  };

  const { state, reload } = useLoad<MasterPage<AreaSummary>>(`${filterKey}|${cursor ?? ""}`, canRead
    ? (token) => listAreas(token, { status, limit: pageSize, ...(q !== "" ? { q } : {}), ...(city ? { city_id: city } : {}), ...(biz ? { biz_type: biz } : {}), ...(role ? { role } : {}), ...(cursor !== null ? { cursor } : {}) })
    : null);

  const [updated, setUpdated] = useState<Record<string, AreaSummary>>({});
  const [removed, setRemoved] = useState<ReadonlySet<string>>(new Set());
  const [focusRow, setFocusRow] = useState<string | null>(null);
  const rows = useMemo(() => (state.data?.items ?? []).filter((row) => !removed.has(row.id)).map((row) => updated[row.id] ?? row), [state.data, updated, removed]);
  const actions = useAreaActions({
    onChanged: (area) => {
      setUpdated((current) => ({ ...current, [area.id]: area }));
      setFocusRow(area.id);
    },
    onDeleted: (area) => {
      const index = rows.findIndex((row) => row.id === area.id);
      setRemoved((current) => new Set([...current, area.id]));
      setFocusRow(rows[index + 1]?.id ?? rows[index - 1]?.id ?? "");
    },
  });
  useEffect(() => {
    if (focusRow === null) return;
    const target = focusRow === "" ? document.querySelector<HTMLElement>(".page__action a") : (document.querySelector<HTMLElement>(`[data-area-row="${focusRow}"] .dropdown button`) ?? document.querySelector<HTMLElement>(`[data-area-row="${focusRow}"]`));
    target?.focus();
    setFocusRow(null);
  }, [focusRow, rows]);

  const filterParams = ["q", "status", "city", "biz", "role"];
  const filtered = filterParams.some((key) => params.has(key));
  const setParam = (changes: Record<string, string | null>): void => {
    const next = new URLSearchParams(params);
    for (const [key, value] of Object.entries(changes)) {
      if (value === null || value === "") next.delete(key);
      else next.set(key, value);
    }
    setParams(next, { replace: true });
  };
  const clearFilters = (): void => setParam(Object.fromEntries(filterParams.map((key) => [key, null])));

  const [sharing, setSharing] = useState(false);
  const shareButton = (
    <Button onClick={() => setSharing(true)}>
      <Icon name="map" />
      {tx("从共享库引用", "Use from shared library")}
    </Button>
  );
  const newButton = (
    <LinkButton variant="primary" to={AREA_NEW_PATH} state={returnState}>
      <Icon name="plus" />
      {tx("新增区域", "New area")}
    </LinkButton>
  );

  if (account.status === "ready" && !canRead) {
    return (
      <AppShell pageName={tx("区域", "Areas")} trail={[{ label: tx("商品配置", "Product setup") }]}>
        <Page title={tx("区域", "Areas")}>
          <StateBlock tone="neutral" title={tx("你没有权限查看这里", "You don't have access to this page")} description={tx("需要的话，请联系你们的管理员开通。", "Ask your administrator for access if needed.")} />
        </Page>
      </AppShell>
    );
  }

  const cityStatus = (id: string): string | undefined => cities.state.data?.find((entry) => entry.id === id)?.status;
  const columns: Column<AreaSummary>[] = [
    {
      key: "name",
      header: tx("名称", "Name"),
      wrap: true,
      cell: (row) => {
        const shown = displayName(row.name, lang);
        const others = otherNames(row.name, lang);
        return (
          <span className="table__names">
            <Link className="link" to={areaEditPath(row.id)} state={returnState} lang={shown.lang} data-area-row={row.id}>
              {shown.text}
            </Link>
            {others.length > 0 && <span className="table__other-names">{others.map((other) => other.text).join(" / ")}</span>}
          </span>
        );
      },
    },
    {
      key: "city",
      header: tx("城市", "City"),
      cell: (row) => (
        <span className="table__inline">
          <span lang={displayName(row.city.name, lang).lang}>{displayName(row.city.name, lang).text}</span>
          {(row.city.status === "disabled" || cityStatus(row.city_id) === "disabled") && <StatusBadge tone="neutral" label={tx("城市已停用", "City disabled")} />}
        </span>
      ),
    },
    { key: "biz", header: tx("业务类型", "Business type"), cell: (row) => <span className="tag">{bizTypeName(row.biz_type, lang)}</span> },
    { key: "role", header: tx("用途", "Purpose"), cell: (row) => <span className="tag">{roleName(roleOf(row), lang)}</span> },
    // 分类（ADR 0102）：平台共享 / 供应商独立；重叠只在同一分类里算，两类重叠时报价按供应商独立优先
    { key: "sharing", header: tx("分类", "Category"), cell: (row) => <span className="tag">{sharingName(row.sharing ?? "own", lang)}</span> },
    { key: "operate", header: tx("营运区", "Service zones"), align: "end", cell: (row) => row.operate_polygon_count },
    { key: "forbid", header: tx("禁行区", "Excluded zones"), align: "end", cell: (row) => row.forbid_polygon_count },
    {
      key: "usage",
      header: tx("使用它的商品", "Products using it"),
      align: "end",
      cell: (row) => {
        const used = row.usage?.product_count ?? 0;
        const published = row.usage?.published_product_count ?? 0;
        if (used === 0) return <span className="table__muted">—</span>;
        return (
          <span className="table__names">
            {canSeeProducts ? (
              <Link className="link" to={`${PRODUCT_LIST_PATH}?area=${row.id}`} aria-label={tx(`查看使用 ${displayName(row.name).text} 的 ${used} 个商品`, `View the ${used} product(s) using ${displayName(row.name, lang).text}`)}>
                {tx(`${used} 个商品在用`, `${used} product(s) using it`)}
              </Link>
            ) : (
              <span>{tx(`${used} 个商品在用`, `${used} product(s) using it`)}</span>
            )}
            {published > 0 && <span className="table__other-names">{tx(`${published} 个已上架`, `${published} listed`)}</span>}
          </span>
        );
      },
    },
    { key: "status", header: tx("状态", "Status"), cell: (row) => <StatusBadge {...masterStatusBadge(row.status, lang)} /> },
    { key: "updated", header: tx("最近修改", "Last modified"), cell: (row) => <span className="table__muted">{formatLocalDateTime(row.updated_at)}</span> },
  ];
  if (canManage) {
    columns.push({
      key: "actions",
      header: tx("操作", "Actions"),
      cell: (row) => {
        const name = displayName(row.name, lang).text;
        return (
          <span className="table__actions" data-area-row={row.id}>
            <LinkButton variant="text" size="sm" to={areaEditPath(row.id)} state={returnState} aria-label={tx(`编辑 ${name}`, `Edit ${name}`)}>
              {tx("编辑", "Edit")}
            </LinkButton>
            <Dropdown buttonClassName="button button--text button--sm" buttonContent={tx("更多", "More")} label={tx(`${name} 的更多操作`, `More actions for ${name}`)} align="end">
              <AreaMoreItems area={row} actions={actions} />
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
      title={tx("没有符合条件的区域", "No matching areas")}
      description={tx("换个条件试试，或清空筛选。", "Try other filters, or clear them.")}
      action={
        <Button variant="secondary" onClick={clearFilters}>
          {tx("清空筛选", "Clear filters")}
        </Button>
      }
    />
  ) : (
    <StateBlock tone="neutral" title={tx("还没有区域", "No areas yet")} description={tx("区域就是你提供服务的范围：在地图上画出去的地方（营运区）和不去的地方（禁行区）。运营区域决定能不能接单；报价区域给商品勾选、设价格。有了报价区域，才能建商品、设价格。", "Areas are where you provide service: draw on the map where you go (service zones) and where you don't (excluded zones). Operating areas decide whether an order can be accepted; pricing areas are selected by products and given prices. You need a pricing area before you can create products and set prices.")} {...(canManage ? { action: newButton } : {})} />
  );

  return (
    <AppShell pageName={tx("区域", "Areas")} trail={[{ label: tx("商品配置", "Product setup") }]}>
      <Page
        title={tx("区域", "Areas")}
        action={
          <span className="area-overview__actions">
            <LinkButton to={AREA_MAP_PATH}>
              <Icon name="map" />
              {tx("在地图上看全部", "View all on map")}
            </LinkButton>
            {canManage && shareButton}
            {canManage && newButton}
          </span>
        }
      >
        <FilterBar search={<SearchBox label={tx("按名称搜索", "Search by name")} value={q} onSearch={(value) => setParam({ q: value })} />} paramNames={["city", "biz", "role", "status"]} active={filtered} onClear={clearFilters}>
          <Filters cities={cities.state.data} citiesState={cities.state.status} />
        </FilterBar>
        {actions.notice}
        <DataTable label={tx("区域列表", "Area list")} columns={columns} rows={rows} rowKey={(row) => row.id} state={tableState} refreshing={state.status === "loading" && state.data !== null} onRetry={reload} empty={empty} />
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
        <Attributions sources={placeSources(false)} />
        {actions.dialog}
        {canManage && (
          <SharedAreaDialog
            open={sharing}
            cities={cities.state.data}
            citiesFailed={cities.state.status === "error"}
            onClose={() => setSharing(false)}
            onCreated={(area) => {
              setSharing(false);
              void navigate(areaEditPath(area.id), { state: returnState });
            }}
          />
        )}
      </Page>
    </AppShell>
  );
}
