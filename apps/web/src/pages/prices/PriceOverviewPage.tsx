/**
 * 菜单里的「价格规则」（docs/design/pages/tenant-prices.md 第 8 节）：一张按价格情况列出所有商品的表，点一个就进它的第 ③ 步。
 * 数据一次取完（最多 1,000 个商品），搜索、筛选、分页都在浏览器里做；条件照常写进网址。
 */
import { INVENTORY_MODE_NAMES, PRODUCT_STATUSES, type InventoryMode, type ProductStatus, type ServiceCategory } from "@nozomi/domain";
import type { ReactNode } from "react";
import { Link, useSearchParams } from "react-router";
import { type PriceOverview, type PriceOverviewItem, getPriceOverview } from "../../api/prices.ts";
import { usePortalSession } from "../../auth/PortalSession.tsx";
import { AppShell, Page } from "../../components/AppShell.tsx";
import { Attributions, placeSources } from "../../components/Attribution.tsx";
import { Button, LinkButton } from "../../components/Button.tsx";
import { type Column, CursorPagination, DataTable, PAGE_SIZES, type TableState } from "../../components/DataTable.tsx";
import { Dropdown } from "../../components/Dropdown.tsx";
import { FilterBar, SearchBox, useFilterParam } from "../../components/FilterBar.tsx";
import { SelectField } from "../../components/FormFields.tsx";
import { Icon } from "../../components/Icon.tsx";
import { StateBlock } from "../../components/States.tsx";
import { StatusBadge } from "../../components/StatusBadge.tsx";
import { displayName, shortName } from "../../lib/master-display.ts";
import { categoryName, productName, productStatusBadge } from "../../lib/product-display.ts";
import { useConsoleLang } from "../../lib/console-lang-context.tsx";
import { type ConsoleLang, zhEn } from "../../lib/console-lang.ts";
import { PRODUCT_NEW_PATH, inventoryPath, pricePath } from "../../lib/product-paths.ts";
import { useDocumentTitle } from "../../lib/use-document-title.ts";
import { useLoad } from "../../lib/use-load.ts";
import { useTenantCan } from "../../lib/use-master-access.ts";

export const PRICE_OVERVIEW_PATH = "/price-rules";
const DEFAULT_PAGE_SIZE = 50;
const OVERVIEW_LIMIT = 1000;
const CATEGORIES: readonly ServiceCategory[] = ["airport_transfer", "point_to_point", "charter"];
const INVENTORY_MODE_NAMES_EN: Readonly<Record<InventoryMode, string>> = { unlimited: "Unlimited", limited: "Limited" };
const inventoryModeName = (mode: InventoryMode, lang: ConsoleLang): string => (lang === "en" ? INVENTORY_MODE_NAMES_EN[mode] : INVENTORY_MODE_NAMES[mode]);

/** 「还没有设价格」：没有可用的价格，而且商品不是已下架的（和首页那个数的算法一致）。 */
export function lacksPrice(item: Pick<PriceOverviewItem, "has_active_price" | "status">): boolean {
  return !item.has_active_price && item.status !== "unpublished";
}

function Filters() {
  const lang = useConsoleLang();
  const tx = (zh: string, en: string): string => zhEn(lang, zh, en);
  const [category, setCategory] = useFilterParam("category");
  const [status, setStatus] = useFilterParam("status");
  return (
    <>
      <SelectField
        inline
        label={tx("品类", "Category")}
        value={(CATEGORIES as readonly string[]).includes(category ?? "") ? (category as ServiceCategory) : "all"}
        options={[{ value: "all", label: tx("全部", "All") }, ...CATEGORIES.map((value) => ({ value, label: categoryName(value, lang) }))]}
        onChange={(value) => setCategory(value === "all" ? null : value)}
      />
      <SelectField
        inline
        label={tx("状态", "Status")}
        value={(PRODUCT_STATUSES as readonly string[]).includes(status ?? "") ? (status as ProductStatus) : "all"}
        options={[{ value: "all", label: tx("全部", "All") }, ...PRODUCT_STATUSES.map((value) => ({ value, label: productStatusBadge(value, lang).label }))]}
        onChange={(value) => setStatus(value === "all" ? null : value)}
      />
    </>
  );
}

/** 已上架、却已经没有可以卖的价格：还挂着「已上架」，一个价都报不出。 */
export function lostPrice(item: Pick<PriceOverviewItem, "has_active_price" | "status">): boolean {
  return !item.has_active_price && item.status === "published";
}

export function PriceOverviewPage() {
  const { portal, account } = usePortalSession();
  const lang = useConsoleLang();
  const tx = (zh: string, en: string): string => zhEn(lang, zh, en);
  useDocumentTitle(tx(`价格规则 · NOZOMI ${portal.name}`, "Price rules · NOZOMI Supplier console"));
  const canRead = useTenantCan("product.read");
  const canManage = useTenantCan("product.manage");
  const [params, setParams] = useSearchParams();
  const loaded = useLoad<PriceOverview & { items: PriceOverviewItem[] }>("price-overview", canRead ? getPriceOverview : null);

  const q = (params.get("q") ?? "").trim().slice(0, 100);
  const statusParam = params.get("status");
  const status = (PRODUCT_STATUSES as readonly string[]).includes(statusParam ?? "") ? (statusParam as ProductStatus) : null;
  const categoryParam = params.get("category");
  const category = (CATEGORIES as readonly string[]).includes(categoryParam ?? "") ? (categoryParam as ServiceCategory) : null;
  const unpricedOnly = params.get("priced") === "no";
  /** 已上架、却已经没有可以卖的价格 */
  const lostOnly = params.get("priced") === "lost";
  const noStockOnly = params.get("stock") === "none";
  const sizeParam = Number(params.get("size"));
  const pageSize = (PAGE_SIZES as readonly number[]).includes(sizeParam) ? sizeParam : DEFAULT_PAGE_SIZE;
  const setParam = (changes: Record<string, string | null>): void => {
    const next = new URLSearchParams(params);
    for (const [key, value] of Object.entries(changes)) {
      if (value === null || value === "") next.delete(key);
      else next.set(key, value);
    }
    // 条件变了回到第一页
    if (!("page" in changes)) next.delete("page");
    setParams(next, { replace: true });
  };

  const shell = (content: ReactNode): ReactNode => (
    <AppShell pageName={tx("价格规则", "Price rules")} trail={[{ label: tx("商品配置", "Catalog") }]}>
      <Page title={tx("价格规则", "Price rules")}>
        <p className="page-intro">{tx("价格是按商品设的。选一个商品，进去设它的价格、调价规则，或看价格日历。", "Prices are set per product. Choose a product to set its prices and adjustment rules, or view its price calendar.")}</p>
        {content}
      </Page>
    </AppShell>
  );
  if (account.status === "ready" && !canRead) return shell(<StateBlock tone="neutral" title={tx("你没有权限查看这里", "You don’t have permission to view this")} description={tx("需要的话，请联系你们的管理员开通。", "Ask your administrator if you need access.")} />);

  const all = loaded.state.data?.items ?? [];
  const needle = q.toLowerCase();
  const matched = all.filter(
    (item) =>
      (status === null || item.status === status) &&
      (category === null || item.category === category) &&
      (!unpricedOnly || lacksPrice(item)) &&
      (!lostOnly || lostPrice(item)) &&
      (!noStockOnly || (item.no_inventory_ahead && item.status === "published")) &&
      (needle === "" ||
        item.code.toLowerCase().includes(needle) ||
        Object.values(item.title).some((text) => typeof text === "string" && text.toLowerCase().includes(needle))),
  );
  const pages = Math.max(1, Math.ceil(matched.length / pageSize));
  const pageParam = Number(params.get("page"));
  const page = Number.isInteger(pageParam) && pageParam >= 1 && pageParam <= pages ? pageParam : 1;
  const rows = matched.slice((page - 1) * pageSize, page * pageSize);
  const filtered = q !== "" || status !== null || category !== null || unpricedOnly || lostOnly || noStockOnly;
  const onlyUnpriced = unpricedOnly && !noStockOnly && q === "" && status === null && category === null;

  const columns: Column<PriceOverviewItem>[] = [
    {
      key: "product",
      header: tx("商品", "Product"),
      wrap: true,
      cell: (row) => {
        const shown = productName(row);
        return (
          <span className="table__names">
            <Link className={shown.unnamed ? "link product-name product-name--unnamed" : "link product-name"} to={pricePath(row.product_id)} lang={shown.lang} title={shown.text}>
              {shown.text}
            </Link>
            <span className="product-code">{row.code}</span>
          </span>
        );
      },
    },
    { key: "category", header: tx("品类", "Category"), cell: (row) => <span className="tag">{categoryName(row.category, lang)}</span> },
    { key: "city", header: tx("城市", "City"), cell: (row) => displayName(row.city.name).text },
    { key: "status", header: tx("状态", "Status"), cell: (row) => <StatusBadge {...productStatusBadge(row.status, lang)} /> },
    {
      key: "price",
      header: tx("价格", "Prices"),
      wrap: true,
      cell: (row) => {
        const name = shortName(productName(row).text);
        const view =
          lostPrice(row)
            ? { tone: "danger", icon: "alert-circle" as const, text: tx("已上架，但没有可用的价格", "Listed, but no usable price"), note: row.price_rule_count === 0 ? tx("客人现在询不到价", "Customers can’t get a quote now") : tx(`有 ${row.price_rule_count} 条，都停用、过期，或不在现在选的区域和车型组里`, `${row.price_rule_count} prices, all disabled, expired, or outside the chosen areas and vehicle groups`) }
            : !row.has_active_price && row.price_rule_count === 0
            ? { tone: "warning", icon: "alert-triangle" as const, text: tx("还没有设价格", "No prices yet"), note: null }
            : !row.has_active_price
              ? { tone: "plain", icon: "alert-triangle" as const, text: tx("没有可用的价格", "No usable price"), note: tx(`有 ${row.price_rule_count} 条，都停用或过期了`, `${row.price_rule_count} prices, all disabled or expired`) }
              : row.coverage.missing > 0
                ? { tone: "warning", icon: "alert-triangle" as const, text: tx(`${row.coverage.total} 个组合里 ${row.coverage.missing} 个没有价格`, `${row.coverage.missing} of ${row.coverage.total} combinations have no price`), note: null }
                : { tone: "success", icon: "check" as const, text: tx(`${row.active_price_rule_count} 条生效中的价格`, `${row.active_price_rule_count} prices in effect`), note: null };
        return (
          <Link className={`price-overview__price price-overview__price--${view.tone}`} to={pricePath(row.product_id)} aria-label={tx(`${name} 的价格：${view.text}${view.note ? `，${view.note}` : ""}`, `Prices of ${name}: ${view.text}${view.note ? `, ${view.note}` : ""}`)}>
            <Icon name={view.icon} />
            <span>
              {view.text}
              {view.note && <span className="price-overview__note">{view.note}</span>}
            </span>
          </Link>
        );
      },
    },
    {
      key: "stock",
      header: tx("库存", "Inventory"),
      wrap: true,
      cell: (row) =>
        row.no_inventory_ahead ? (
          <Link className="price-overview__price price-overview__price--warning" to={inventoryPath(row.product_id)} aria-label={tx(`${shortName(productName(row).text)} 的库存：限量，从今天起没有库存`, `Inventory of ${shortName(productName(row).text)}: limited, none from today`)}>
            <Icon name="alert-triangle" />
            <span>{tx("从今天起没有库存", "No inventory from today")}</span>
          </Link>
        ) : (
          inventoryModeName(row.inventory_mode, lang)
        ),
    },
    { key: "adjust", header: tx("调价规则", "Adjustment rules"), cell: (row) => (row.enabled_adjust_rule_count === 0 ? "—" : <span className="price-overview__count">{tx(`${row.enabled_adjust_rule_count} 条启用`, `${row.enabled_adjust_rule_count} enabled`)}</span>) },
    {
      key: "actions",
      header: tx("操作", "Actions"),
      cell: (row) => {
        const name = shortName(productName(row).text);
        return (
          <span className="table__actions">
            <LinkButton variant="text" size="sm" to={pricePath(row.product_id)} aria-label={tx(`${canManage ? "设价格" : "看价格"}：${name}`, `${canManage ? "Set prices" : "View prices"}: ${name}`)}>
              {canManage ? tx("设价格", "Set prices") : tx("看价格", "View prices")}
            </LinkButton>
            <Dropdown buttonClassName="button button--text button--sm" buttonContent={tx("更多", "More")} label={tx(`${name} 的更多操作`, `More actions for ${name}`)} align="end">
              <Link role="menuitem" className="menu-item" to={pricePath(row.product_id, "adjust")}>
                <span className="menu-item__text">{tx("调价规则", "Adjustment rules")}</span>
              </Link>
              <Link role="menuitem" className="menu-item" to={pricePath(row.product_id, "calendar")}>
                <span className="menu-item__text">{tx("价格日历", "Price calendar")}</span>
              </Link>
              <Link role="menuitem" className="menu-item" to={inventoryPath(row.product_id)}>
                <span className="menu-item__text">{tx("库存", "Inventory")}</span>
              </Link>
            </Dropdown>
          </span>
        );
      },
    },
  ];

  const state = loaded.state;
  const tableState: TableState = !canRead ? "loading" : state.status === "ready" ? "ready" : state.status === "forbidden" ? "forbidden" : state.status === "loading" ? "loading" : "error";
  const clearFilters = (): void => setParam({ q: null, status: null, category: null, priced: null, stock: null });
  const empty = onlyUnpriced && all.length > 0 ? (
    <StateBlock
      tone="neutral"
      title={tx("所有商品都设了价格", "Every product has prices")}
      action={
        <Button variant="secondary" onClick={() => setParam({ priced: null })}>
          {tx("看全部商品", "View all products")}
        </Button>
      }
    />
  ) : filtered ? (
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
  ) : (
    <StateBlock
      tone="neutral"
      title={tx("先建商品，再设价格", "Create a product first, then set prices")}
      description={tx("价格是按商品设的。你们还没有商品，请先建一个。", "Prices are set per product. You have no products yet; create one first.")}
      {...(canManage
        ? {
            action: (
              <LinkButton variant="primary" to={PRODUCT_NEW_PATH}>
                {tx("新建商品", "New product")}
              </LinkButton>
            ),
          }
        : {})}
    />
  );

  return shell(
    <>
      <FilterBar search={<SearchBox label={tx("按标题或商品编号搜索", "Search by title or product code")} value={q} onSearch={(value) => setParam({ q: value })} />} paramNames={["category", "status"]} active={filtered} onClear={clearFilters}>
        <Filters />
      </FilterBar>
      <label className="choice price-overview__only">
        <input type="checkbox" checked={unpricedOnly} onChange={(event) => setParam({ priced: event.target.checked ? "no" : null })} />
        <span className="choice__text">{tx("只看还没有设价格的", "Only products without prices")}</span>
      </label>
      {lostOnly && (
        <p className="filter-chips">
          <span className="filter-chip" title={tx("已上架、没有可用的价格", "Listed, no usable price")}>
            <span className="filter-chip__text">{tx("已上架、没有可用的价格", "Listed, no usable price")}</span>
            <button type="button" className="filter-chip__remove" aria-label={tx("去掉条件「已上架、没有可用的价格」", "Remove filter “Listed, no usable price”")} onClick={() => setParam({ priced: null })}>
              <Icon name="x" />
            </button>
          </span>
        </p>
      )}
      {noStockOnly && (
        <p className="filter-chips">
          <span className="filter-chip" title={tx("已上架、从今天起没有库存", "Listed, no inventory from today")}>
            <span className="filter-chip__text">{tx("已上架、从今天起没有库存", "Listed, no inventory from today")}</span>
            <button type="button" className="filter-chip__remove" aria-label={tx("去掉条件「已上架、从今天起没有库存」", "Remove filter “Listed, no inventory from today”")} onClick={() => setParam({ stock: null })}>
              <Icon name="x" />
            </button>
          </span>
        </p>
      )}
      <div className="price-overview">
        <DataTable label={tx("各商品的价格情况", "Prices by product")} columns={columns} rows={rows} rowKey={(row) => row.product_id} state={tableState} refreshing={state.status === "loading" && state.data !== null} onRetry={loaded.reload} empty={empty} />
      </div>
      <CursorPagination
        total={state.data ? matched.length : null}
        pageSize={pageSize}
        onPageSizeChange={(size) => setParam({ size: size === DEFAULT_PAGE_SIZE ? null : String(size) })}
        hasPrevious={page > 1}
        hasNext={page < pages}
        onPrevious={() => setParam({ page: page - 1 === 1 ? null : String(page - 1) })}
        onNext={() => setParam({ page: String(page + 1) })}
      />
      {all.length >= OVERVIEW_LIMIT && <p className="page-intro">{tx("只列出最近改过的 1,000 个商品。", "Only the 1,000 most recently changed products are listed.")}</p>}
      <Attributions sources={placeSources(false)} />
    </>,
  );
}
