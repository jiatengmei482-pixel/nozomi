/**
 * 运营后台首页（docs/design/pages/platform-home.md）：各模块的入口、数量和需要处理的提醒。
 * 数量全部来自 `dashboard/summary`；入口不等数量，数量加载失败时入口照常可用。
 * 汇率超过 48 小时没更新（跨币种报价已暂停）时，页面顶部一条危险提示条（M2-03）。
 * M4-03 起「运营」分区加异常队列、工单、赔付表三张卡片，另加「财务结算」分区（账单、付款批次）。
 * 卡片的显示条件见 `platformHomeAccess`（和菜单、页面一致，含数据范围）。
 * 桌面宽度 ≥ 1280 时右边多一列「待办」（M12-13 跟进）：待审核、异常队列、工单、账单待确认的数量，数据和卡片同一份。
 */

export interface TodoRow {
  label: string;
  to: string;
  /** 还没取到（或没取到）是 null，显示「—」 */
  value: number | null;
}

/** 待办列：每行名称 + 右侧药丸数量，0 灰色、大于 0 警告色，整行点进去 */
export function HomeTodo({ rows }: { rows: readonly TodoRow[] }) {
  return (
    <aside className="home-todo" aria-labelledby="home-todo">
      <h2 className="home-section__title" id="home-todo">
        {shellCopy("homeTodo")}
      </h2>
      <ul className="home-todo__list">
        {rows.map((row) => (
          <li key={row.to}>
            <Link className="home-todo__row" to={row.to}>
              <span className="home-todo__label">{row.label}</span>
              <span className={row.value !== null && row.value > 0 ? "home-todo__count home-todo__count--due" : "home-todo__count"}>{row.value === null ? "—" : formatCount(row.value)}</span>
            </Link>
          </li>
        ))}
      </ul>
    </aside>
  );
}
import type { PlatformAction } from "@nozomi/domain";
import { TENANT_LIST_PATH, platformProductListPath } from "../lib/platform-paths.ts";
import { useCallback, useEffect, useRef, useState } from "react";
import { Link } from "react-router";
import { type DashboardSummary, fetchDashboardSummary } from "../api/master.ts";
import { countChannels, countPendingApprovals } from "../api/channels.ts";
import { countPlatformProducts } from "../api/platform-products.ts";
import { usePortalSession } from "../auth/PortalSession.tsx";
import { Alert } from "../components/Alert.tsx";
import { AppShell, Page } from "../components/AppShell.tsx";
import { Button } from "../components/Button.tsx";
import { EntryCard, type EntryCounts, type EntryReminder } from "../components/EntryCard.tsx";
import { StateBlock } from "../components/States.tsx";
import { shellCopy } from "../components/shell-texts.ts";
import { masterListPath, masterNewPath, pendingAirportsPath, placeListPath } from "../lib/master-paths.ts";
import { formatCount, formatLocalDateTime } from "../lib/master-display.ts";
import { useDocumentTitle } from "../lib/use-document-title.ts";
import { FX_PATH } from "../lib/fx-display.ts";
import { APPROVALS_PAGE_PATH, CHANNELS_PAGE_PATH } from "../lib/channel-display.ts";
import { useLoad } from "../lib/use-load.ts";
import { type CompensationTableView, countExceptions, countPlatformTickets, getCompensationTable } from "../api/order-center.ts";
import { type PayoutBatch, countPlatformStatements, listPayoutBatches } from "../api/billing.ts";
import { COMPENSATION_TABLE_PAGE, EXCEPTION_QUEUE_PATH, PLATFORM_TICKETS_PAGE } from "../lib/order-center-display.ts";
import { PAYOUT_BATCHES_PAGE, STATEMENTS_PAGE } from "../lib/billing-display.ts";
import { platformAccountCan, usePlatformCan } from "../lib/use-master-access.ts";

/** 窗口重新获得焦点时，距上次请求超过这么久才重新取。 */
const REFRESH_AFTER_MS = 60_000;

function statusCounts(counts: { active: number; disabled: number }): EntryCounts {
  return { status: "ready", counts: [{ value: counts.active, label: "启用" }, { value: counts.disabled, label: "已停用" }] };
}

/**
 * 首页各张入口卡片的显示条件，和菜单、页面同一个口径（`platformAccountCan`，含数据范围，M4-10）：卡片点进去都看得了。
 * 赔付表的页面要的是「看主数据」（和菜单一样）；财务结算限定了数据范围就没有（ADR 0040）。
 * 供应商卡片和主数据分区以首页数量接口给没给为准，数量回来之前按这里。
 */
export function platformHomeAccess(can: (action: PlatformAction) => boolean) {
  return {
    master: can("master_data.read"),
    tenants: can("tenant.read"),
    products: can("product.read"),
    channels: can("channel.read"),
    approvals: can("approval.read"),
    orders: can("order.read"),
    tickets: can("ticket.read"),
    compensation: can("master_data.read"),
    statements: can("statement.read"),
  };
}

/** 每组卡片点进去是哪些页面（AppShell.nav.test.tsx 按它核对「首页的卡片点进去都看得了」）。 */
export const PLATFORM_HOME_CARD_PAGES: Readonly<Record<keyof ReturnType<typeof platformHomeAccess>, readonly string[]>> = {
  master: [masterListPath("cities"), masterListPath("places"), masterListPath("vehicle-groups"), masterListPath("addons"), FX_PATH],
  tenants: [TENANT_LIST_PATH],
  products: [platformProductListPath()],
  channels: [CHANNELS_PAGE_PATH],
  approvals: [APPROVALS_PAGE_PATH],
  orders: [EXCEPTION_QUEUE_PATH],
  tickets: [PLATFORM_TICKETS_PAGE],
  compensation: [COMPENSATION_TABLE_PAGE],
  statements: [STATEMENTS_PAGE, PAYOUT_BATCHES_PAGE],
};

export function PlatformHomePage() {
  const { portal, account } = usePortalSession();
  useDocumentTitle(`首页 · NOZOMI ${portal.name}`);
  const ready = account.status === "ready" ? account.account : null;
  const access = platformHomeAccess((action) => ready !== null && platformAccountCan(ready, action));
  const canSeeMaster = access.master;
  const canManageMaster = usePlatformCan("master_data.manage");
  const canSeeTenants = access.tenants;
  const canSeeProducts = access.products;
  const canSeeChannels = access.channels;
  const canSeeApprovals = access.approvals;
  // 订单中心、财务结算（M4-03）：数量用列表接口的 total；没取到只影响这几张卡片
  const canSeeOrders = access.orders;
  const canSeeTickets = access.tickets;
  const canSeeCompensation = access.compensation;
  const canSeeStatements = access.statements;
  const { state, reload: reloadSummary } = useLoad<DashboardSummary>("summary", fetchDashboardSummary);
  // 商品的两个数：已上架的、其中报不出价的（ADR 0021：用列表接口的 total，不在首页数量接口里）
  const products = useLoad<{ published: number; unpriced: number }>(
    "home-products",
    canSeeProducts ? (token) => Promise.all([countPlatformProducts(token, { status: "published" }), countPlatformProducts(token, { status: "published", has_active_price: "false" })]).then(([published, unpriced]) => ({ published, unpriced })) : null,
  );
  const reloadProducts = products.reload;
  // 渠道和待审核（ADR 0023）：同样用列表接口的 total；没取到只影响这两张卡片
  const channels = useLoad<{ total: number; active: number }>("home-channels", canSeeChannels ? countChannels : null);
  const approvals = useLoad<number>("home-approvals", canSeeApprovals ? countPendingApprovals : null);
  const exceptions = useLoad<{ active: number; overdue: number }>("home-exceptions", canSeeOrders ? countExceptions : null);
  const tickets = useLoad<{ active: number; overdue: number }>("home-tickets", canSeeTickets ? countPlatformTickets : null);
  const compensation = useLoad<{ compensation_table: CompensationTableView }>("home-compensation", canSeeCompensation ? getCompensationTable : null);
  const statements = useLoad<{ issued: number; disputed: number; confirmed: number }>("home-statements", canSeeStatements ? countPlatformStatements : null);
  const batches = useLoad<{ items: PayoutBatch[] }>("home-batches", canSeeStatements ? (token) => listPayoutBatches(token, "open") : null);
  const reloadChannels = channels.reload;
  const reloadApprovals = approvals.reload;
  const reloadExceptions = exceptions.reload;
  const reloadTickets = tickets.reload;
  const reloadCompensation = compensation.reload;
  const reloadStatements = statements.reload;
  const reloadBatches = batches.reload;
  const reload = useCallback(() => {
    reloadSummary();
    reloadProducts();
    reloadChannels();
    reloadApprovals();
    reloadExceptions();
    reloadTickets();
    reloadCompensation();
    reloadStatements();
    reloadBatches();
  }, [reloadSummary, reloadProducts, reloadChannels, reloadApprovals, reloadExceptions, reloadTickets, reloadCompensation, reloadStatements, reloadBatches]);
  const requestedAt = useRef(Date.now());
  const [announce, setAnnounce] = useState("");

  useEffect(() => {
    if (state.status === "loading") requestedAt.current = Date.now();
    if (state.status === "ready") setAnnounce("数量已更新");
  }, [state.status]);
  useEffect(() => {
    const onFocus = (): void => {
      if (Date.now() - requestedAt.current > REFRESH_AFTER_MS) reload();
    };
    window.addEventListener("focus", onFocus);
    return () => window.removeEventListener("focus", onFocus);
  }, [reload]);

  const summary = state.data;
  // 之前成功过、这次失败：保留上一次的数字，不打扰
  const failed = summary === null && (state.status === "error" || state.status === "forbidden" || state.status === "not-found");
  const pending: EntryCounts = failed ? { status: "failed" } : { status: "loading" };
  const productCounts = products.state.data;
  const productsFailed = canSeeProducts && productCounts === null && (products.state.status === "error" || products.state.status === "forbidden" || products.state.status === "not-found");
  const productReminders: EntryReminder[] = productCounts && productCounts.unpriced > 0 ? [{ text: `${formatCount(productCounts.unpriced)} 个已上架的商品报不出价`, to: platformProductListPath({ status: "published", priced: "no" }) }] : [];
  const cardCounts = <T,>(loaded: { state: { status: string; data: T | null } }, counts: (data: T) => EntryCounts): EntryCounts => (loaded.state.data !== null ? counts(loaded.state.data) : loaded.state.status === "loading" ? { status: "loading" } : { status: "failed" });
  const channelCounts = cardCounts(channels, (data) => ({ status: "ready", counts: [{ value: data.total, label: "全部" }, { value: data.active, label: "启用" }] }));
  const approvalCounts = cardCounts(approvals, (pendingCount) => ({ status: "ready", counts: [{ value: pendingCount, label: "待审核" }] }));
  const approvalReminders: EntryReminder[] = (approvals.state.data ?? 0) > 0 ? [{ text: `${formatCount(approvals.state.data ?? 0)} 条改动等你或同事审核`, to: APPROVALS_PAGE_PATH }] : [];
  const exceptionCounts = cardCounts(exceptions, (data) => ({ status: "ready", counts: [{ value: data.active, label: "待处理和处理中" }, { value: data.overdue, label: "已超时" }] }));
  const exceptionReminders: EntryReminder[] = (exceptions.state.data?.overdue ?? 0) > 0 ? [{ text: `${formatCount(exceptions.state.data?.overdue ?? 0)} 条异常已超过处理时限`, to: `${EXCEPTION_QUEUE_PATH}?overdue=true` }] : [];
  const ticketCounts = cardCounts(tickets, (data) => ({ status: "ready", counts: [{ value: data.active, label: "没有结论" }, { value: data.overdue, label: "已超时" }] }));
  const ticketReminders: EntryReminder[] = (tickets.state.data?.overdue ?? 0) > 0 ? [{ text: `${formatCount(tickets.state.data?.overdue ?? 0)} 张工单超过了响应或结案期限`, to: `${PLATFORM_TICKETS_PAGE}?overdue=true` }] : [];
  const compensationCounts = cardCounts(compensation, (data) => ({ status: "text", text: data.compensation_table.version === 0 ? "默认表（需求原表）" : `第 ${data.compensation_table.version} 版` }));
  const statementCounts = cardCounts(statements, (data) => ({ status: "ready", counts: [{ value: data.issued, label: "待确认" }, { value: data.disputed, label: "有异议" }, { value: data.confirmed, label: "待复核" }] }));
  const statementReminders: EntryReminder[] = [
    ...((statements.state.data?.disputed ?? 0) > 0 ? [{ text: `${formatCount(statements.state.data?.disputed ?? 0)} 张账单有异议，等答复`, to: `${STATEMENTS_PAGE}?status=disputed` }] : []),
    ...((statements.state.data?.confirmed ?? 0) > 0 ? [{ text: `${formatCount(statements.state.data?.confirmed ?? 0)} 张账单已确认，等发起付款复核`, to: `${STATEMENTS_PAGE}?status=confirmed` }] : []),
  ];
  const batchCounts = cardCounts(batches, (data) => ({ status: "ready", counts: [{ value: data.items.length, label: "收账单中" }] }));
  const showMaster = summary !== null ? summary.master_data !== null : canSeeMaster;
  const showTenants = summary !== null ? summary.tenants !== null : canSeeTenants;
  const master = summary?.master_data ?? null;
  const tenants = summary?.tenants ?? null;

  const todoRows: TodoRow[] = [
    ...(canSeeApprovals ? [{ label: "待审核", to: APPROVALS_PAGE_PATH, value: approvals.state.data }] : []),
    ...(canSeeOrders ? [{ label: "异常队列", to: EXCEPTION_QUEUE_PATH, value: exceptions.state.data?.active ?? null }] : []),
    ...(canSeeTickets ? [{ label: "工单", to: PLATFORM_TICKETS_PAGE, value: tickets.state.data?.active ?? null }] : []),
    ...(canSeeStatements ? [{ label: shellCopy("homeTodoStatements"), to: `${STATEMENTS_PAGE}?status=issued`, value: statements.state.data?.issued ?? null }] : []),
  ];

  const placeCounts = master && (["airport", "station", "poi"] as const).reduce((sum, type) => ({ active: sum.active + master.places.by_type[type].active, disabled: sum.disabled + master.places.by_type[type].disabled }), { active: 0, disabled: 0 });
  const waiting = master?.places.airports_without_city ?? 0;
  const placeReminders: EntryReminder[] = waiting > 0 ? [{ text: `${formatCount(waiting)} 个机场待指定城市`, to: canManageMaster ? pendingAirportsPath() : placeListPath("airport", { city: "none" }) }] : [];
  const cityReminders: EntryReminder[] = master && master.cities.active === 0 && waiting > 0 && canManageMaster ? [{ text: "先新增城市，才能给机场指定城市", to: masterNewPath("cities") }] : [];
  // 汇率（M2-03）：过期是故障，页面顶部醒目提醒；没有汇率、挂起待确认写在卡片的提醒行上
  const fx = summary?.fx ?? null;
  const fxCounts: EntryCounts = fx === null ? pending : { status: "text", text: fx.as_of === null ? "还没有汇率" : `更新于 ${formatLocalDateTime(fx.as_of)}` };
  const fxReminders: EntryReminder[] = [
    ...(fx?.state === "none" ? [{ text: "还没有汇率，跨币种报价都报不出", to: FX_PATH }] : []),
    ...(fx?.held ? [{ text: "有一批汇率变动超过 3%，待确认", to: FX_PATH }] : []),
    // 人工锁定（M2-06）：哪些币种锁定到什么时候
    ...(fx !== null && fx.locks.length > 0 ? [{ text: `人工锁定中：${fx.locks.map((lock) => `${lock.currency}（到 ${formatLocalDateTime(lock.expires_at)}）`).join("、")}`, to: FX_PATH }] : []),
  ];

  return (
    <AppShell pageName="首页">
      <Page title="首页">
        <span className="visually-hidden" role="status">
          {announce}
        </span>
        <div role="alert">
          {(failed || productsFailed) && (
            <Alert kind="danger">
              <strong className="alert__title">数量没有加载出来</strong>
              <span>入口可以照常使用。请检查网络后重试。</span>
              <Button variant="text" size="sm" onClick={reload}>
                重试
              </Button>
            </Alert>
          )}
        </div>
        {fx?.state === "stale" && (
          <Alert kind="danger">
            <strong className="alert__title">汇率超过 48 小时没有更新，跨币种报价已暂停</strong>
            <span>
              现在这批汇率是 {fx.as_of === null ? "—" : formatLocalDateTime(fx.as_of)} 的。
              {fx.locks.length > 0 ? `人工锁定的币种（${fx.locks.map((lock) => lock.currency).join("、")}）和美元之间照常报价。` : ""}
            </span>
            <Link to={FX_PATH}>去汇率页处理</Link>
          </Alert>
        )}
        {!showMaster && !showTenants && !canSeeProducts && !canSeeChannels && !canSeeApprovals && !canSeeOrders && !canSeeTickets && !canSeeCompensation && !canSeeStatements && (state.status === "ready" || state.status === "forbidden") && <StateBlock tone="neutral" title="这里暂时没有你可以使用的模块" description="需要的话，请联系管理员开通。" />}
        <div className={todoRows.length > 0 ? "home-layout home-layout--todo" : "home-layout"}>
          <div className="home-layout__main">
            {(showTenants || canSeeProducts || canSeeChannels || canSeeApprovals || canSeeOrders || canSeeTickets || canSeeCompensation) && (
              <section className="home-section" aria-labelledby="home-operations">
                <h2 className="home-section__title" id="home-operations">
                  运营
                </h2>
                <div className="entry-grid">
                  {showTenants && <EntryCard title="供应商" icon="building" to={TENANT_LIST_PATH} counts={tenants ? { status: "ready", counts: [{ value: tenants.active, label: "正常" }, { value: tenants.suspended, label: "已暂停" }] } : pending} />}
                  {canSeeProducts && <EntryCard title="商品" icon="package" to={platformProductListPath({ status: "published" })} counts={productCounts ? { status: "ready", counts: [{ value: productCounts.published, label: "已上架" }] } : productsFailed ? { status: "failed" } : { status: "loading" }} reminders={productReminders} />}
                  {canSeeChannels && <EntryCard title="渠道" icon="link" to={CHANNELS_PAGE_PATH} counts={channelCounts} />}
                  {canSeeApprovals && <EntryCard title="待审核" icon="list-checks" to={APPROVALS_PAGE_PATH} counts={approvalCounts} reminders={approvalReminders} />}
                  {canSeeOrders && <EntryCard title="异常队列" icon="alert-triangle" to={EXCEPTION_QUEUE_PATH} counts={exceptionCounts} reminders={exceptionReminders} />}
                  {canSeeTickets && <EntryCard title="工单" icon="message" to={PLATFORM_TICKETS_PAGE} counts={ticketCounts} reminders={ticketReminders} />}
                  {canSeeCompensation && <EntryCard title="赔付表" icon="scale" to={COMPENSATION_TABLE_PAGE} counts={compensationCounts} />}
                </div>
              </section>
            )}
            {canSeeStatements && (
              <section className="home-section" aria-labelledby="home-finance">
                <h2 className="home-section__title" id="home-finance">
                  财务结算
                </h2>
                <div className="entry-grid">
                  <EntryCard title="账单" icon="receipt" to={STATEMENTS_PAGE} counts={statementCounts} reminders={statementReminders} />
                  <EntryCard title="付款批次" icon="banknote" to={PAYOUT_BATCHES_PAGE} counts={batchCounts} />
                </div>
              </section>
            )}
            {showMaster && (
              <section className="home-section" aria-labelledby="home-master">
                <h2 className="home-section__title" id="home-master">
                  主数据
                </h2>
                <div className="entry-grid">
                  <EntryCard title="城市" icon="city" to={masterListPath("cities")} counts={master ? statusCounts(master.cities) : pending} reminders={cityReminders} />
                  <EntryCard title="地点" icon="map-pin" to={masterListPath("places")} counts={placeCounts ? statusCounts(placeCounts) : pending} reminders={placeReminders} />
                  <EntryCard title="车型组" icon="bus" to={masterListPath("vehicle-groups")} counts={master ? statusCounts(master.vehicle_groups) : pending} />
                  <EntryCard title="附加服务" icon="plus-square" to={masterListPath("addons")} counts={master ? statusCounts(master.addons) : pending} />
                  <EntryCard title="汇率" icon="exchange" to={FX_PATH} counts={fxCounts} reminders={fxReminders} />
                </div>
              </section>
            )}
          </div>
          {todoRows.length > 0 && <HomeTodo rows={todoRows} />}
        </div>
      </Page>
    </AppShell>
  );
}
