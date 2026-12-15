/**
 * 路由表。供应商后台在根路径下，运营后台在 /platform 下；两边是同一批页面组件，路径取自 lib/portal.ts。
 * 路径不能落在归 API 的前缀下（见 lib/api-prefixes.ts）。
 */
import { Suspense, lazy } from "react";
import { Outlet, Route, Routes } from "react-router";
import { PortalSession } from "./auth/PortalSession.tsx";
import { ToastProvider } from "./components/Toast.tsx";
import { AREA_LIST_PATH, AREA_MAP_PATH, AREA_NEW_PATH } from "./lib/area-paths.ts";
import { PRODUCT_LIST_PATH, PRODUCT_NEW_PATH } from "./lib/product-paths.ts";
import { PORTALS, type Portal } from "./lib/portal.ts";
import { ChangePasswordPage } from "./pages/ChangePasswordPage.tsx";
import { HomePage } from "./pages/HomePage.tsx";
import { LoginPage } from "./pages/LoginPage.tsx";
import { AreaEditorPage } from "./pages/areas/AreaEditorPage.tsx";
import { AreaListPage } from "./pages/areas/AreaListPage.tsx";
import { AreaOverviewPage } from "./pages/areas/AreaOverviewPage.tsx";
import { ProductEditorPage } from "./pages/products/ProductEditorPage.tsx";
import { PRICE_OVERVIEW_PATH, PriceOverviewPage } from "./pages/prices/PriceOverviewPage.tsx";
import { COMPANY_PATH, CompanyPage } from "./pages/company/CompanyPage.tsx";
import { COMPANY_INFO_PATH, CompanyInfoPage } from "./pages/company/CompanyInfoPage.tsx";
import { PERFORMANCE_PATH, PerformancePage } from "./pages/company/PerformancePage.tsx";
import { ProductListPage } from "./pages/products/ProductListPage.tsx";
import { NotFoundPage } from "./pages/NotFoundPage.tsx";
import { PlatformHomePage } from "./pages/PlatformHomePage.tsx";
import { masterRoutes } from "./pages/master/routes.tsx";
import { platformRoutes } from "./pages/platform/routes.tsx";
import { SetPasswordPage } from "./pages/SetPasswordPage.tsx";
import { DRIVER_LIST_PATH, DRIVER_PAGE_PATH, ORDER_LIST_PATH, VEHICLE_LIST_PATH, WEBHOOK_SETTINGS_PATH } from "./lib/dispatch-display.ts";
import { DriverTripPage } from "./pages/driver/DriverTripPage.tsx";
import { DriverListPage, VehicleListPage } from "./pages/fleet/FleetPages.tsx";
import { OrderDetailPage, OrderListPage } from "./pages/orders/OrderPages.tsx";
import { WebhookSettingsPage } from "./pages/webhooks/WebhookPages.tsx";
import { TENANT_NOTIFICATIONS_PATH } from "./lib/notification-display.ts";
import { TenantNotificationsPage } from "./pages/notifications/NotificationPages.tsx";
import { DEDUCTIONS_PATH, RESCUE_OFFERS_PATH } from "./lib/rescue-display.ts";
import { DeductionsPage, RescueOffersPage } from "./pages/rescues/TenantRescuePages.tsx";
import { useGuestLang } from "./lib/guest-lang-context.tsx";
import { siteLayoutCopy } from "./lib/site-layout-texts.ts";
import { SITE_HOME_PATH, SITE_LEGACY_BOOKING_PATHS, SITE_ORDER_PATH, SITE_TRIP_PATH } from "./lib/site-display.ts";
import { BookNewPage } from "./pages/book/new/BookNewPage.tsx";
import { LegacyBookingRedirect } from "./pages/book/LegacyBookingRedirect.tsx";
import { OrderPage } from "./pages/book/OrderPage.tsx";
import { SiteErrorBoundary } from "./pages/book/SiteLayout.tsx";
import { LEGAL_CANCELLATION_PATH, LEGAL_PERSONAL_INFO_PATH, LEGAL_PRIVACY_PATH, LEGAL_TERMS_PATH, LEGAL_TOKUSHOHO_PATH } from "./lib/legal-display.ts";
import { CancellationPolicyLegalPage, PersonalInfoPage, PrivacyPolicyPage, TermsPage, TokushohoPage } from "./pages/legal/LegalPages.tsx";
import { TENANT_TICKETS_PAGE, TENANT_TICKET_NEW_PATH } from "./lib/order-center-display.ts";
import { TENANT_STATEMENTS_PAGE } from "./lib/billing-display.ts";
import { TENANT_PAYOUT_ACCOUNTS_PAGE } from "./lib/bank-file-display.ts";
import { TenantPayoutAccountsPage } from "./pages/statements/TenantPayoutAccountsPage.tsx";
import { TENANT_ACCOUNT_SECURITY_PATH, TenantAccountSecurityPage } from "./pages/TenantAccountSecurityPage.tsx";
import { TenantTicketDetailPage, TenantTicketListPage, TenantTicketNewPage } from "./pages/tickets/TenantTicketPages.tsx";
import { TenantStatementDetailPage, TenantStatementListPage } from "./pages/statements/TenantStatementPages.tsx";
import { Skeleton } from "./components/States.tsx";
import { PaletteSync } from "./theme/PaletteSwitcher.tsx";
import { TenantLangRoot } from "./lib/console-lang-context.tsx";

/** 多日行程报价页（M9T-09）按需加载：单独成包，别的页面的首包里没有它 */
const TripNewPage = lazy(() => import("./pages/book/trip/TripNewPage.tsx").then((module) => ({ default: module.TripNewPage })));

function portalRoutes(portal: Portal) {
  const { paths } = PORTALS[portal];
  const everythingElse = `${paths.home === "/" ? "" : paths.home}/*`;
  const routes = (
    <>
      <Route path={paths.login} element={<LoginPage key={portal} portal={portal} />} />
      <Route path={paths.acceptInvite} element={<SetPasswordPage key={`${portal}-invite`} portal={portal} kind="invite" />} />
      <Route path={paths.resetPassword} element={<SetPasswordPage key={`${portal}-reset`} portal={portal} kind="reset" />} />
      <Route
        element={
          <PortalSession key={portal} portal={portal}>
            <Outlet />
          </PortalSession>
        }
      >
        <Route path={paths.home} element={portal === "platform" ? <PlatformHomePage /> : <HomePage />} />
        {portal === "platform" && masterRoutes()}
        {portal === "platform" && platformRoutes()}
        {portal === "tenant" && (
          <>
            <Route path={AREA_LIST_PATH} element={<AreaListPage />} />
            <Route path={AREA_NEW_PATH} element={<AreaEditorPage key="new" />} />
            <Route path={AREA_MAP_PATH} element={<AreaOverviewPage />} />
            <Route path={`${AREA_LIST_PATH}/:id`} element={<AreaEditorPage />} />
            <Route path={PRODUCT_LIST_PATH} element={<ProductListPage />} />
            <Route path={PRICE_OVERVIEW_PATH} element={<PriceOverviewPage />} />
            <Route path={PRODUCT_NEW_PATH} element={<ProductEditorPage key="new" />} />
            <Route path={`${PRODUCT_LIST_PATH}/:id/*`} element={<ProductEditorPage />} />
            <Route path={ORDER_LIST_PATH} element={<OrderListPage />} />
            <Route path={`${ORDER_LIST_PATH}/:id`} element={<OrderDetailPage />} />
            <Route path={RESCUE_OFFERS_PATH} element={<RescueOffersPage />} />
            <Route path={DEDUCTIONS_PATH} element={<DeductionsPage />} />
            <Route path={DRIVER_LIST_PATH} element={<DriverListPage />} />
            <Route path={VEHICLE_LIST_PATH} element={<VehicleListPage />} />
            <Route path={WEBHOOK_SETTINGS_PATH} element={<WebhookSettingsPage />} />
            <Route path={TENANT_NOTIFICATIONS_PATH} element={<TenantNotificationsPage />} />
            <Route path={COMPANY_PATH} element={<CompanyPage />} />
            <Route path={COMPANY_INFO_PATH} element={<CompanyInfoPage />} />
            <Route path={PERFORMANCE_PATH} element={<PerformancePage />} />
            <Route path={TENANT_TICKETS_PAGE} element={<TenantTicketListPage />} />
            <Route path={TENANT_TICKET_NEW_PATH} element={<TenantTicketNewPage />} />
            <Route path={`${TENANT_TICKETS_PAGE}/:id`} element={<TenantTicketDetailPage />} />
            <Route path={TENANT_STATEMENTS_PAGE} element={<TenantStatementListPage />} />
            <Route path={TENANT_PAYOUT_ACCOUNTS_PAGE} element={<TenantPayoutAccountsPage />} />
            <Route path={`${TENANT_STATEMENTS_PAGE}/:id`} element={<TenantStatementDetailPage />} />
            <Route path={TENANT_ACCOUNT_SECURITY_PATH} element={<TenantAccountSecurityPage />} />
          </>
        )}
        <Route path={paths.changePassword} element={<ChangePasswordPage />} />
        <Route path={everythingElse} element={<NotFoundPage />} />
      </Route>
    </>
  );
  // 供应商后台的界面语言（M13-01，ADR 0120）：登录、设密码、后台各页都在里面；运营后台只有中文，不包
  return portal === "tenant" ? (
    <Route
      element={
        <TenantLangRoot>
          <Outlet />
        </TenantLangRoot>
      }
    >
      {routes}
    </Route>
  ) : (
    routes
  );
}

/** 行程报价页的代码还在加载时（M11-04：读屏说明按界面语言） */
function TripPageLoading() {
  const lang = useGuestLang();
  return <Skeleton lines={["long", "control", "control", "control"]} label={siteLayoutCopy("tripLoading", lang)} />;
}

export function App() {
  return (
    <ToastProvider>
      <PaletteSync />
      <Routes>
        {/* 司机 H5：司机没有账号，凭链接里的令牌（# 后面）；不在任何一个后台里 */}
        <Route path={DRIVER_PAGE_PATH} element={<DriverTripPage />} />
        {/* 官网（ADR 0032）：客人不需要账号；订单页凭链接里的令牌（# 后面）。面向客人的独立外观，不在任何一个后台里 */}
        <Route element={<SiteErrorBoundary />}>
          {/* 预订页（M8-03 的四步新流程，ADR 0069；M8-05 起换下旧的城市 / 接送 / 机场下拉框询价页和旧下单页）；以前的地址转过来 */}
          <Route path={SITE_HOME_PATH} element={<BookNewPage />} />
          {SITE_LEGACY_BOOKING_PATHS.map((path) => (
            <Route key={path} path={path} element={<LegacyBookingRedirect />} />
          ))}
          {/* 多日行程报价页（M9T-09，ADR 0101 第十三节）：验收通过前不加入口链接，只能直接打开地址 */}
          <Route
            path={SITE_TRIP_PATH}
            element={
              <Suspense fallback={<TripPageLoading />}>
                <TripNewPage />
              </Suspense>
            }
          />
          <Route path={SITE_ORDER_PATH} element={<OrderPage />} />
          {/* 五个法律页（M9E-24，ADR 0107；M11-11）：官网没开放时也能看 */}
          <Route path={LEGAL_TOKUSHOHO_PATH} element={<TokushohoPage />} />
          <Route path={LEGAL_CANCELLATION_PATH} element={<CancellationPolicyLegalPage />} />
          <Route path={LEGAL_PRIVACY_PATH} element={<PrivacyPolicyPage />} />
          <Route path={LEGAL_PERSONAL_INFO_PATH} element={<PersonalInfoPage />} />
          <Route path={LEGAL_TERMS_PATH} element={<TermsPage />} />
        </Route>
        {portalRoutes("platform")}
        {portalRoutes("tenant")}
      </Routes>
    </ToastProvider>
  );
}
