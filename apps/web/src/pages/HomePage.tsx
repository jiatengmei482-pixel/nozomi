/**
 * 供应商后台登录后的首页（运营后台的首页是 PlatformHomePage）：标题行是所属供应商的名称与状态（来自 `auth/me`），
 * 下面是各模块的入口卡片（数量来自 dashboard/summary）。当前登录人的姓名、角色、邮箱在顶栏的账号菜单里。没有任何预置内容。
 */
import { type TenantDashboardSummary, fetchTenantSummary } from "../api/areas.ts";
import { type PriceOverview, getPriceOverviewSummary } from "../api/prices.ts";
import { usePortalSession } from "../auth/PortalSession.tsx";
import { Alert } from "../components/Alert.tsx";
import { EntryCard, type EntryCounts } from "../components/EntryCard.tsx";
import { AREA_LIST_PATH, AREA_NEW_PATH } from "../lib/area-paths.ts";
import { PRODUCT_LIST_PATH, PRODUCT_NEW_PATH } from "../lib/product-paths.ts";
import { useLoad } from "../lib/use-load.ts";
import { PRICE_OVERVIEW_PATH } from "./prices/PriceOverviewPage.tsx";
import { useTenantCan } from "../lib/use-master-access.ts";
import { AppShell, Page } from "../components/AppShell.tsx";
import { Button } from "../components/Button.tsx";
import { Skeleton, StateBlock } from "../components/States.tsx";
import { StatusBadge, tenantStatusBadge } from "../components/StatusBadge.tsx";
import { useConsoleLang } from "../lib/console-lang-context.tsx";
import { zhEn } from "../lib/console-lang.ts";
import { tenantConsoleCopy } from "../lib/tenant-console-texts.ts";
import { useDocumentTitle } from "../lib/use-document-title.ts";
import { OrderTodosSection } from "./orders/OrderTodos.tsx";
import { type TenantNotice, listOwnNotices } from "../api/onboarding.ts";
import { noticeText, scoreText, standingNotice, tenantStatusHint } from "../lib/onboarding-display.ts";
import { COMPANY_PATH } from "./company/CompanyPage.tsx";
import { PERFORMANCE_PATH } from "./company/PerformancePage.tsx";
import { countTenantTickets } from "../api/order-center.ts";
import { type TenantStatement, listTenantStatements } from "../api/billing.ts";
import { TENANT_TICKETS_PAGE } from "../lib/order-center-display.ts";
import { TENANT_STATEMENTS_PAGE } from "../lib/billing-display.ts";

export function HomePage() {
  const { portal, account, reloadAccount } = usePortalSession();
  const lang = useConsoleLang();
  const t = (zh: string, en: string): string => zhEn(lang, zh, en);
  useDocumentTitle(t(`首页 · NOZOMI ${portal.name}`, `Home · NOZOMI ${tenantConsoleCopy("portalName", lang)}`));
  const canSeeAreas = useTenantCan("area.read");
  const canManageAreas = useTenantCan("area.manage");
  const canSeeProducts = useTenantCan("product.read");
  const canManageProducts = useTenantCan("product.manage");
  const canSeeAny = canSeeAreas || canSeeProducts;
  const summary = useLoad<TenantDashboardSummary>("tenant-summary", canSeeAny ? fetchTenantSummary : null);
  const data = summary.state.data;
  const failed = canSeeAny && data === null && summary.state.status !== "loading";
  const showProducts = data !== null ? data.products !== null : canSeeProducts;
  const products = data?.products ?? null;
  const productCounts: EntryCounts = products
    ? { status: "ready", counts: [{ value: products.published, label: t("已上架", "Published") }, { value: products.draft, label: t("草稿", "Draft") }, { value: products.unpublished, label: t("已下架", "Unpublished") }] }
    : failed
      ? { status: "failed" }
      : { status: "loading" };
  // 引导一次只出一条，顺序是 区域 → 商品 → 价格规则 → 上架：区域这一步做完了（或看不到区域的数量），才提醒建商品
  const remindProduct = products !== null && products.published + products.draft + products.unpublished === 0 && canManageProducts && (data?.areas == null || data.areas.active > 0);
  // 价格规则的两个数是另一次请求；取不到时卡片上写「—」，两条提醒都不显示
  const priced = useLoad<Omit<PriceOverview, "items">>("tenant-price-summary", products !== null ? getPriceOverviewSummary : null);
  const prices = priced.state.data;
  const priceCounts: EntryCounts = prices ? { status: "ready", counts: [{ value: prices.products_with_price, label: t("已设价格", "Priced") }, { value: prices.products_without_price, label: t("还没有设", "Not priced") }] } : products !== null && priced.state.status === "loading" ? { status: "loading" } : { status: products === null && !failed ? "loading" : "failed" };
  const selling = products !== null ? products.draft + products.published : 0;
  const remindPrice = prices !== null && selling > 0 && prices.products_without_price > 0 && canManageProducts;
  // 已经在卖的出了问题：不属于「下一步」的引导，可以和引导同时出现
  const remindStock = prices !== null && prices.published_without_inventory > 0 && canManageProducts;
  // 已上架、价格却都过期或停用了：还挂着「已上架」，一个价都报不出。这张卡片一次只出一条提醒，它排在「还没有设价格」前面（正在卖的出了问题更急）
  const remindExpired = prices !== null && prices.published_without_price > 0 && canManageProducts;
  const remindPublish = prices !== null && products !== null && products.draft > 0 && products.published === 0 && prices.products_without_price === 0 && canManageProducts;
  const showAreas = data !== null ? data.areas !== null : canSeeAreas;
  const areas = data?.areas ?? null;
  const areaCounts: EntryCounts = areas ? { status: "ready", counts: [{ value: areas.active, label: t("启用", "Active") }, { value: areas.disabled, label: t("已停用", "Disabled") }] } : failed ? { status: "failed" } : { status: "loading" };

  // 供应商名称和状态在标题行；姓名、角色、邮箱在顶栏的账号菜单里（docs/design/pages/tenant-home.md）
  const tenant = account.status === "ready" ? account.account.tenant : null;
  const showCompany = useTenantCan("company.read");
  const showPerformance = useTenantCan("performance.read");
  const notices = useLoad<{ items: TenantNotice[] }>("home-notices", showCompany ? listOwnNotices : null);
  const standing = tenant === null ? null : standingNotice(tenant, lang);
  const showOrderTodos = useTenantCan("order.read");
  // 工单、账单（M4-03）
  const showTickets = useTenantCan("ticket.read");
  const showStatements = useTenantCan("statement.read");
  const tickets = useLoad<{ active: number; awaiting: number }>("home-tickets", showTickets ? countTenantTickets : null);
  const statements = useLoad<{ items: TenantStatement[] }>("home-statements", showStatements ? (token) => listTenantStatements(token) : null);
  const countsOf = <T,>(loaded: { state: { status: string; data: T | null } }, counts: (data: T) => EntryCounts): EntryCounts => (loaded.state.data !== null ? counts(loaded.state.data) : loaded.state.status === "loading" ? { status: "loading" } : { status: "failed" });
  const awaiting = tickets.state.data?.awaiting ?? 0;
  const toConfirm = (statements.state.data?.items ?? []).filter((statement) => statement.status === "issued").length;

  return (
    <AppShell pageName={t("首页", "Home")}>
      <Page
        title={t("首页", "Home")}
        {...(tenant
          ? {
              meta: (
                <>
                  <span className="tenant-name">{tenant.name}</span>
                  <span className="tenant-status">
                    <StatusBadge {...tenantStatusBadge(tenant.status, lang)} />
                  </span>
                </>
              ),
            }
          : {})}
      >
        {failed && (
          <div role="alert">
            <Alert kind="danger">
              <strong className="alert__title">{t("数量没有加载出来", "Counts could not be loaded")}</strong>
              <span>{t("入口可以照常使用。请检查网络后重试。", "The links below still work. Check your network and try again.")}</span>
              <Button variant="text" size="sm" onClick={summary.reload}>
                {t("重试", "Try again")}
              </Button>
            </Alert>
          </div>
        )}
        {standing !== null && (
          <Alert kind={standing.kind}>
            <strong className="alert__title">{standing.title}</strong>
            <span>{standing.text}</span>
          </Alert>
        )}
        {showOrderTodos && <OrderTodosSection />}
        {(showAreas || showProducts) && (
          <section className="home-section" aria-labelledby="home-catalog">
            <h2 className="home-section__title" id="home-catalog">
              {t("商品配置", "Catalog")}
            </h2>
            <div className="entry-grid">
              {showAreas && <EntryCard title={t("区域", "Areas")} icon="map" to={AREA_LIST_PATH} counts={areaCounts} reminders={areas && areas.active + areas.disabled === 0 && canManageAreas ? [{ text: t("还没有区域，先建一个", "No areas yet. Create one first"), to: AREA_NEW_PATH }] : []} />}
              {showProducts && <EntryCard title={t("商品", "Products")} icon="package" to={PRODUCT_LIST_PATH} counts={productCounts} reminders={[...(remindProduct ? [{ text: t("还没有商品，先建一个", "No products yet. Create one first"), to: PRODUCT_NEW_PATH }] : remindPublish ? [{ text: t(`${products?.draft ?? 0} 个商品还没有上架`, `${products?.draft ?? 0} products are not published yet`), to: `${PRODUCT_LIST_PATH}?status=draft` }] : []), ...(remindStock ? [{ text: t(`${prices?.published_without_inventory ?? 0} 个已上架的商品从今天起没有库存`, `${prices?.published_without_inventory ?? 0} published products have no inventory from today`), to: `${PRICE_OVERVIEW_PATH}?stock=none` }] : [])]} />}
              {showProducts && <EntryCard title={t("价格规则", "Price rules")} icon="tag" to={PRICE_OVERVIEW_PATH} counts={priceCounts} reminders={remindExpired ? [{ text: t(`${prices?.published_without_price ?? 0} 个已上架的商品已经没有可用的价格`, `${prices?.published_without_price ?? 0} published products no longer have a usable price`), to: `${PRICE_OVERVIEW_PATH}?priced=lost` }] : remindPrice ? [{ text: t(`${prices?.products_without_price ?? 0} 个商品还没有设价格`, `${prices?.products_without_price ?? 0} products have no price yet`), to: `${PRICE_OVERVIEW_PATH}?priced=no` }] : []} />}
            </div>
          </section>
        )}
        {(showCompany || showPerformance) && (
          <section className="home-section" aria-labelledby="home-company">
            <h2 className="home-section__title" id="home-company">
              {t("入驻和评分", "Onboarding and performance")}
            </h2>
            <div className="entry-grid">
              {showCompany && tenant !== null && (
                <EntryCard
                  title={t("企业资质", "Company documents")}
                  icon="shield-check"
                  to={COMPANY_PATH}
                  counts={{ status: "text", text: `${tenantStatusBadge(tenant.status, lang).label}${t("：", ": ")}${tenantStatusHint(tenant, lang)}` }}
                  reminders={[...(tenant.status === "applying" ? [{ text: t("填企业信息、上传资质，交齐后提交审核", "Fill in your company details and upload documents, then submit for review"), to: COMPANY_PATH }] : []), ...(notices.state.data?.items ?? []).filter((notice) => notice.kind === "document_expiring" || notice.kind === "document_expired" || notice.kind === "document_reviewed").slice(0, 2).map((notice) => ({ text: noticeText(notice, {}, lang), to: COMPANY_PATH }))]}
                />
              )}
              {showPerformance && tenant !== null && <EntryCard title={t("履约评分", "Performance")} icon="award" to={PERFORMANCE_PATH} counts={{ status: "text", text: tenant.score?.score_on ? t(`比价用的分 ${scoreText(tenant.score.score_centi)}（近 90 天完成 ${tenant.score.completed_orders} 单）`, `Comparison score ${scoreText(tenant.score.score_centi)} (${tenant.score.completed_orders} orders completed in the last 90 days)`) : t("还没有评分：完成不足 20 单时按默认 4.50 参与比价", "No score yet: until you complete 20 orders, the default 4.50 is used in comparisons") }} />}
            </div>
          </section>
        )}
        {(showTickets || showStatements) && (
          <section className="home-section" aria-labelledby="home-service">
            <h2 className="home-section__title" id="home-service">
              {t("工单和账单", "Tickets and statements")}
            </h2>
            <div className="entry-grid">
              {showTickets && <EntryCard title={t("工单", "Tickets")} icon="message" to={TENANT_TICKETS_PAGE} counts={countsOf(tickets, (data) => ({ status: "ready", counts: [{ value: data.active, label: t("没有结论", "Open") }, { value: data.awaiting, label: t("等你们回复", "Awaiting your reply") }] }))} reminders={awaiting > 0 ? [{ text: t(`${awaiting} 张工单等你们回复（24 小时内，超时视为认可）`, `${awaiting} tickets await your reply (within 24 hours; no reply counts as accepted)`), to: `${TENANT_TICKETS_PAGE}?status=awaiting_tenant` }] : []} />}
              {showStatements && <EntryCard title={t("账单", "Statements")} icon="receipt" to={TENANT_STATEMENTS_PAGE} counts={countsOf(statements, (data) => ({ status: "ready", counts: [{ value: data.items.filter((statement) => statement.status === "issued").length, label: t("待确认", "To confirm") }, { value: data.items.filter((statement) => statement.status === "in_payout").length, label: t("待付款", "To be paid") }] }))} reminders={toConfirm > 0 ? [{ text: t(`${toConfirm} 张账单待你们确认`, `${toConfirm} statements await your confirmation`), to: `${TENANT_STATEMENTS_PAGE}?status=issued` }] : []} />}
            </div>
          </section>
        )}
        {account.status === "ready" && !showAreas && !showProducts && !showCompany && !showPerformance && !showTickets && !showStatements && <StateBlock tone="neutral" title={t("这里暂时没有你可以使用的模块", "There is nothing here you can use yet")} description={t("需要的话，请联系你们的管理员开通。", "Ask your administrator to give you access if you need it.")} />}
        {account.status === "loading" && (
          <section className="card">
            <Skeleton lines={["medium", "long", "short"]} />
          </section>
        )}
        {account.status === "error" && (
          <section className="card">
            <StateBlock
              title={t("加载失败", "Could not load")}
              description={t("请检查网络后重试。", "Check your network and try again.")}
              action={
                <Button variant="secondary" onClick={reloadAccount}>
                  {t("重试", "Try again")}
                </Button>
              }
            />
          </section>
        )}
      </Page>
    </AppShell>
  );
}
