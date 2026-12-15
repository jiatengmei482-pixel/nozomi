/**
 * 后台框架（docs/design/03-layout.md 第 1 节、02-components.md 第 10 节）：侧边栏 + 顶栏 + 内容区。
 *
 * - ≥ 1024px 侧边栏常驻；更窄时点顶栏的菜单按钮从左侧滑入（原生 <dialog>：焦点限制在内部、Esc 关闭）。
 * - 菜单只列真实存在的页面。
 * - 账号正在用临时密码、必须先改密码时：不显示侧边栏和菜单按钮，账号菜单里只留「退出登录」。
 */
import { type OrderTodos, listOrderTodos } from "../api/order-money.ts";
import { useLoad } from "../lib/use-load.ts";
import { type ReactNode, useEffect, useRef, useState } from "react";
import { type PlatformAction, isTenantRole, tenantRoleCan } from "@nozomi/domain";
import { Link, useLocation } from "react-router";
import { usePortalSession } from "../auth/PortalSession.tsx";
import { type Portal, roleName } from "../lib/portal.ts";
import { ACCOUNT_SECURITY_PATH, ROUTE_TEMPLATES_PAGE_PATH, TENANT_ACCOUNT_SECURITY_PATH } from "../lib/platform-paths.ts";
import { routeTemplateText } from "../lib/route-template-texts.ts";
import { platformAccountCan } from "../lib/use-master-access.ts";
import { PaletteSwitcher } from "../theme/PaletteSwitcher.tsx";
import { ThemeSwitcher } from "../theme/ThemeSwitcher.tsx";
import { browserThemeStorage } from "../theme/theme.ts";
import { Brand } from "./Brand.tsx";
import { IconButton } from "./Button.tsx";
import { Dropdown } from "./Dropdown.tsx";
import { Icon, type IconName } from "./Icon.tsx";
import { shellCopy } from "./shell-texts.ts";
import type { ConsoleLang } from "../lib/console-lang.ts";
import { ConsoleLangSwitcher, useConsoleLang } from "../lib/console-lang-context.tsx";
import { type TenantConsoleTextKey, tenantConsoleCopy, tenantRoleLabel } from "../lib/tenant-console-texts.ts";
import { readSidebarCollapsed, saveSidebarCollapsed } from "./sidebar-collapse.ts";
import { Skeleton } from "./States.tsx";
import { functionalAreaText } from "../lib/functional-area-texts.ts";
import { FUNCTIONAL_AREAS_PAGE_PATH } from "../lib/master-paths.ts";

/** 侧边栏常驻显示的最小宽度：tokens.css 的 --breakpoint-lg。 */
const SIDEBAR_PINNED_QUERY = "(min-width: 1024px)";

export interface NavLeaf {
  /** 显示订单待办的角标 */
  todoBadge?: boolean;
  to: string;
  label: string;
  icon?: IconName;
  /** 当前地址以它开头就算当前页（列表页的菜单项也管它的新增页、编辑页）；不给则要求完全相同 */
  prefix?: boolean;
}

export interface NavGroup {
  key: string;
  label: string;
  icon: IconName;
  children: readonly NavLeaf[];
  /** 偶尔才用的分组默认收起（当前页在里面时照常展开） */
  collapsedByDefault?: boolean;
}

export type NavEntry = NavLeaf | NavGroup;

/**
 * 菜单只列已经做出来、当前角色有权限看的页面（docs/design/pages/platform-home.md 第 2 节）：
 * 每一项的条件都要包含那个页面自己要求的查看权限，不能出现点进去显示「你没有权限查看这里」的菜单项（AppShell.nav.test.tsx 遍历权限组合核对）。
 */
export function navEntries(portal: Portal, home: string, role: string | null, platformCan: (action: PlatformAction) => boolean, lang: ConsoleLang = "zh"): NavEntry[] {
  // 供应商后台的菜单名按界面语言（M13-01）；运营后台只有中文
  const t = (key: TenantConsoleTextKey): string => tenantConsoleCopy(key, portal === "tenant" ? lang : "zh");
  const entries: NavEntry[] = [{ to: home, label: t("navHome"), icon: "home" }];
  if (portal === "platform" && platformCan("tenant.read")) entries.push({ to: "/platform/tenants", label: "供应商", icon: "building", prefix: true });
  if (portal === "platform" && platformCan("tenant.read")) entries.push({ to: "/platform/tenant-documents", label: "资质审核", icon: "shield-check", prefix: true });
  if (portal === "platform" && platformCan("product.read")) entries.push({ to: "/platform/products", label: "商品", icon: "package", prefix: true });
  // 区域地图（M8-18）：只读看全部供应商的区域，和看商品同一个权限
  if (portal === "platform" && platformCan("product.read")) entries.push({ to: "/platform/areas/map", label: "区域地图", icon: "map", prefix: true });
  if (portal === "platform" && platformCan("quote.preview")) entries.push({ to: "/platform/quote-preview", label: "报价试算", icon: "calculator", prefix: true });
  // 未覆盖需求（M8-20）：客人询价一家都报不出价的地方；单独一个权限（demand.read），排在报价试算后面（同属「商品与报价」这一段）
  if (portal === "platform" && platformCan("demand.read")) entries.push({ to: "/platform/uncovered-demands", label: "未覆盖需求", icon: "target", prefix: true });
  if (portal === "platform" && platformCan("channel.read")) entries.push({ to: "/platform/channels", label: "渠道", icon: "link", prefix: true });
  // 嵌入组件（M9E-02，ADR 0090）：嵌入码和合作网站的域名白名单
  if (portal === "platform" && platformCan("embed.read")) entries.push({ to: "/platform/embed-keys", label: "嵌入组件", icon: "code", prefix: true });
  // 常用线路（M9E-04，ADR 0116）：包车行程模板，地点和停留，不含价格
  if (portal === "platform" && platformCan("route_template.read")) entries.push({ to: ROUTE_TEMPLATES_PAGE_PATH, label: routeTemplateText("title"), icon: "route", prefix: true });
  if (portal === "platform" && platformCan("approval.read")) entries.push({ to: "/platform/approvals", label: "待审核", icon: "list-checks", prefix: true });
  if (portal === "platform" && platformCan("order.read")) entries.push({ to: "/platform/orders", label: "订单", icon: "clipboard", prefix: true });
  // 订单中心（M4-03）：异常队列和看订单是同一个操作；工单单独一格（`ticket.read`）
  if (portal === "platform" && platformCan("order.read")) entries.push({ to: "/platform/exceptions", label: "异常队列", icon: "alert-triangle", prefix: true });
  if (portal === "platform" && platformCan("ticket.read")) entries.push({ to: "/platform/tickets", label: "工单", icon: "message", prefix: true });
  // 人工报价（M8-21）：官网报不出价时客人留下的联系方式，客服跟进
  if (portal === "platform" && platformCan("manual_quote.read")) entries.push({ to: "/platform/manual-quotes", label: "人工报价", icon: "headset", prefix: true });
  // 救援改派（M3-04）：看得到订单的就看得到救援队列；发起、发救援单要 rescue.manage（页面上按权限给按钮）
  if (portal === "platform" && platformCan("order.read")) entries.push({ to: "/platform/rescues", label: "救援", icon: "life-buoy", prefix: true });
  // 取消政策（M3-03）、赔付表（M4-03）：菜单的显示条件和页面的查看条件一致（能看页面就有入口，M4-10）——都是「看主数据」（`master_data.read`）
  if (portal === "platform" && platformCan("master_data.read")) entries.push({ to: "/platform/cancellation-policy", label: "取消政策", icon: "file-x", prefix: true });
  if (portal === "platform" && platformCan("master_data.read")) entries.push({ to: "/platform/compensation-table", label: "赔付表", icon: "scale", prefix: true });
  if (portal === "platform" && platformCan("order.read")) entries.push({ to: "/platform/webhook-deliveries", label: "推送记录", icon: "send", prefix: true });
  // 通知中心（M4-08）：发送记录、模板
  if (portal === "platform" && platformCan("notification.read")) {
    entries.push({ key: "notifications", label: "通知中心", icon: "bell", children: [{ to: "/platform/notifications", label: "通知记录", icon: "list" as const, prefix: true }, { to: "/platform/notification-templates", label: "通知模板", icon: "template" as const, prefix: true }], collapsedByDefault: true });
  }
  // 财务结算（M4-03，接口 M5-01）：账单、付款批次
  if (portal === "platform" && platformCan("statement.read")) {
    entries.push({
      key: "finance",
      label: "财务结算",
      icon: "wallet",
      children: [
        { to: "/platform/finance/statements", label: "账单", icon: "receipt" as const, prefix: true },
        { to: "/platform/finance/payout-batches", label: "付款批次", icon: "banknote" as const, prefix: true },
        { to: "/platform/finance/payout-accounts", label: "收款账户", icon: "landmark" as const, prefix: true },
      ],
    });
  }
  if (portal === "platform" && platformCan("master_data.read")) {
    entries.push({
      key: "master",
      label: "主数据",
      icon: "database",
      children: [
        { to: "/platform/master/cities", label: "城市", icon: "city" as const, prefix: true },
        { to: "/platform/master/places", label: "地点", icon: "map-pin" as const, prefix: true },
        { to: "/platform/master/vehicle-groups", label: "车型组", icon: "bus" as const, prefix: true },
        { to: "/platform/master/addons", label: "附加服务", icon: "plus-square" as const, prefix: true },
        { to: "/platform/master/fx-rates", label: "汇率", icon: "exchange" as const, prefix: true },
        // 共享区域去重（M8-31b）：看和主数据同一个权限，标记、撤销要 master_data.manage（页面上按权限给按钮）
        { to: "/platform/master/shared-areas", label: "共享区域", icon: "overlap" as const, prefix: true },
        // 功能区域（M12-08）：运营画的航站楼、上车区等多边形，权限同主数据
        { to: FUNCTIONAL_AREAS_PAGE_PATH, label: functionalAreaText("title"), icon: "grid" as const, prefix: true },
      ],
    });
  }
  if (portal === "platform") {
    // 系统设置：各子项各看各的权限；一项都看不到时整个分组不显示
    const children = [
      ...(platformCan("staff.read") ? [{ to: "/platform/settings/staff", label: "平台员工", icon: "users" as const, prefix: true }] : []),
      ...(platformCan("role.read") ? [{ to: "/platform/settings/roles", label: "角色", icon: "key" as const, prefix: true }] : []),
      ...(platformCan("audit_log.read") ? [{ to: "/platform/settings/audit-logs", label: "审计日志", icon: "history" as const, prefix: true }] : []),
      ...(platformCan("integration.read") ? [{ to: "/platform/settings/integrations", label: "系统状态", icon: "activity" as const, prefix: true }] : []),
      ...(platformCan("site_settings.read") ? [{ to: "/platform/settings/site", label: "官网设置", icon: "globe" as const, prefix: true }] : []),
    ];
    if (children.length > 0) entries.push({ key: "settings", label: "系统设置", icon: "settings", children, collapsedByDefault: true });
  }
  if (portal === "tenant" && role !== null && isTenantRole(role)) {
    const children = [
      ...(tenantRoleCan(role, "area.read") ? [{ to: "/areas", label: t("navAreas"), icon: "map" as const, prefix: true }] : []),
      ...(tenantRoleCan(role, "product.read") ? [{ to: "/products", label: t("navProducts"), icon: "package" as const, prefix: true }, { to: "/price-rules", label: t("navPriceRules"), icon: "tag" as const, prefix: true }] : []),
    ];
    if (children.length > 0) entries.push({ key: "catalog", label: t("navCatalog"), icon: "layers", children });
    if (tenantRoleCan(role, "order.read")) entries.push({ to: "/orders", label: t("navOrders"), icon: "clipboard", prefix: true, todoBadge: true });
    // 救援改派（M3-04）：救援单给调度（接单的人），违约金与扣款给看订单的人（含财务）
    if (tenantRoleCan(role, "order.dispatch")) entries.push({ to: "/rescue-offers", label: t("navRescueOffers"), icon: "life-buoy", prefix: true });
    if (tenantRoleCan(role, "order.read")) entries.push({ to: "/deductions", label: t("navDeductions"), icon: "minus-circle", prefix: true });
    // 工单、账单（M4-03）
    if (tenantRoleCan(role, "ticket.read")) entries.push({ to: "/tickets", label: t("navTickets"), icon: "message", prefix: true });
    if (tenantRoleCan(role, "statement.read")) entries.push({ to: "/statements", label: t("navStatements"), icon: "receipt", prefix: true });
    const fleet = tenantRoleCan(role, "fleet.read") ? [{ to: "/fleet/drivers", label: t("navDrivers"), icon: "users" as const, prefix: true }, { to: "/fleet/vehicles", label: t("navVehicles"), icon: "car" as const, prefix: true }] : [];
    if (fleet.length > 0) entries.push({ key: "fleet", label: t("navFleet"), icon: "bus", children: fleet });
    // 企业资质（M4-01）：管理员、财务、只读；履约评分每个角色都能看
    if (tenantRoleCan(role, "company.read")) entries.push({ to: "/company", label: t("navCompany"), icon: "shield-check", prefix: true });
    if (tenantRoleCan(role, "performance.read")) entries.push({ to: "/performance", label: t("navPerformance"), icon: "award", prefix: true });
    const settings = [
      // 企业信息（M4-34）：对外显示名称、联系方式；改名称、法定名称、登记号的申请
      ...(tenantRoleCan(role, "company.read") ? [{ to: "/settings/company", label: t("navCompanyInfo"), icon: "briefcase" as const, prefix: true }] : []),
      ...(tenantRoleCan(role, "webhook.read") ? [{ to: "/settings/webhook", label: t("navWebhook"), icon: "plug" as const, prefix: true }] : []),
      ...(tenantRoleCan(role, "notification.read") ? [{ to: "/settings/notifications", label: t("navNotifications"), icon: "bell" as const, prefix: true }] : []),
    ];
    if (settings.length > 0) entries.push({ key: "tenant-settings", label: t("navSettings"), icon: "settings", children: settings, collapsedByDefault: true });
  }
  return entries;
}

/** 侧边栏、顶栏上的后台名称：供应商后台按界面语言（M13-01），运营后台照旧 */
function portalLabel(portal: Portal, name: string, lang: ConsoleLang): string {
  return portal === "tenant" ? tenantConsoleCopy("portalName", lang) : name;
}

function isCurrent(leaf: NavLeaf, pathname: string): boolean {
  return leaf.prefix ? pathname === leaf.to || pathname.startsWith(`${leaf.to}/`) : pathname === leaf.to;
}

/** 用户收起了哪些分组：只记在内存里（本次打开期间有效）。 */
const collapsedGroups = new Set<string>();
/** 默认收起的分组里，用户展开了哪些。 */
const expandedGroups = new Set<string>();

/** 订单菜单的角标：待办数量（ADR 0060）。取不到就不显示，不影响菜单。每个页面有自己的 AppShell，翻页时会重新取。 */
function OrderTodoBadge() {
  const lang = useConsoleLang();
  const { state } = useLoad<OrderTodos>("nav-order-todos", listOrderTodos);
  const total = state.data?.total ?? 0;
  if (total === 0) return null;
  return (
    <span className="nav-item__badge" role="img" aria-label={tenantConsoleCopy("todoCount", lang, { n: total })}>
      {total > 99 ? "99+" : total}
    </span>
  );
}

function NavLeafLink({ leaf, child = false, rail = false, onNavigate }: { leaf: NavLeaf; child?: boolean; rail?: boolean; onNavigate?: (() => void) | undefined }) {
  const { pathname } = useLocation();
  return (
    <Link
      to={leaf.to}
      className={child ? "nav-item nav-item--child" : "nav-item"}
      aria-current={isCurrent(leaf, pathname) ? "page" : undefined}
      {...(rail ? { title: leaf.label } : {})}
      {...(onNavigate ? { onClick: onNavigate } : {})}
    >
      {leaf.icon && <Icon name={leaf.icon} />}
      <span className="nav-item__text">{leaf.label}</span>
      {leaf.todoBadge === true && <OrderTodoBadge />}
    </Link>
  );
}

function NavGroupItem({ group, rail = false, onNavigate }: { group: NavGroup; rail?: boolean; onNavigate?: (() => void) | undefined }) {
  const { pathname } = useLocation();
  const containsCurrent = group.children.some((leaf) => isCurrent(leaf, pathname));
  const [collapsed, setCollapsed] = useState(() => (group.collapsedByDefault ? !expandedGroups.has(group.key) : collapsedGroups.has(group.key)) && !containsCurrent);
  const toggle = (): void => {
    if (collapsed) {
      collapsedGroups.delete(group.key);
      expandedGroups.add(group.key);
    } else {
      collapsedGroups.add(group.key);
      expandedGroups.delete(group.key);
    }
    setCollapsed(!collapsed);
  };
  return (
    <>
      <button type="button" className={collapsed && containsCurrent ? "nav-item nav-item--group nav-item--within" : "nav-item nav-item--group"} aria-expanded={!collapsed} onClick={toggle} {...(rail ? { title: group.label } : {})}>
        <Icon name={group.icon} />
        <span className="nav-item__text nav-item__label">{group.label}</span>
        <Icon name={collapsed ? "chevron-right" : "chevron-down"} />
      </button>
      {!collapsed && (
        <ul className="sidebar__list sidebar__list--children">
          {group.children.map((leaf) => (
            <li key={leaf.to}>
              <NavLeafLink leaf={leaf} child rail={rail} onNavigate={onNavigate} />
            </li>
          ))}
        </ul>
      )}
    </>
  );
}

function SidebarContent({ rail = false, onNavigate }: { rail?: boolean; onNavigate?: () => void }) {
  const { portal, account, navigationAllowed } = usePortalSession();
  const lang = useConsoleLang();
  const brand = (
    <div className="sidebar__brand">
      <Brand className="sidebar__brand-name" />
      <span className="sidebar__portal">{portalLabel(portal.key, portal.name, lang)}</span>
    </div>
  );
  if (!navigationAllowed) {
    // 还不知道这个账号能不能用别的页面（auth/me 没回来）：先不画菜单，免得画出来又收回去
    return (
      <>
        {brand}
        {account.status === "loading" && (
          <div className="sidebar__nav">
            <Skeleton lines={["long"]} label={tenantConsoleCopy("loadingMenu", lang)} />
          </div>
        )}
      </>
    );
  }
  const ready = account.status === "ready" ? account.account : null;
  const entries = navEntries(portal.key, portal.paths.home, ready?.role ?? null, (action) => ready !== null && platformAccountCan(ready, action), lang);
  return (
    <>
      {brand}
      <nav aria-label={tenantConsoleCopy("mainMenu", lang)} className="sidebar__nav">
        <ul className="sidebar__list">
          {entries.map((entry) => (
            <li key={"key" in entry ? entry.key : entry.to}>{"key" in entry ? <NavGroupItem group={entry} rail={rail} onNavigate={onNavigate} /> : <NavLeafLink leaf={entry} rail={rail} onNavigate={onNavigate} />}</li>
          ))}
        </ul>
      </nav>
    </>
  );
}

function AccountMenu() {
  const { portal, account, signOut, mustChangePassword } = usePortalSession();
  const [signingOut, setSigningOut] = useState(false);
  const lang = useConsoleLang();
  const ready = account.status === "ready" ? account.account : null;
  const role = ready ? ((portal.key === "tenant" ? tenantRoleLabel(ready.role, lang) : null) ?? roleName(portal.key, ready.role) ?? ready.roleName ?? "—") : null;

  return (
    <Dropdown
      buttonClassName="account-button"
      align="end"
      buttonContent={
        <>
          <span className="account-button__avatar" aria-hidden="true">
            {ready ? [...ready.name][0] : ""}
          </span>
          <span className="visually-hidden">{tenantConsoleCopy("accountMenu", lang)}</span>
          <span className="account-button__name">{ready ? ready.name : tenantConsoleCopy("account", lang)}</span>
          {role && <span className="account-button__role">{role}</span>}
          <Icon name="chevron-down" />
        </>
      }
    >
      {ready && (
        <div className="menu-header">
          <span className="menu-header__name">{ready.name}</span>
          <span className="menu-header__detail">{role}</span>
          <span className="menu-header__detail menu-header__email">{ready.email}</span>
        </div>
      )}
      {!mustChangePassword && (
        <Link role="menuitem" className="menu-item" to={portal.key === "platform" ? ACCOUNT_SECURITY_PATH : TENANT_ACCOUNT_SECURITY_PATH}>
          <span className="menu-item__text">{tenantConsoleCopy("accountSecurity", lang)}</span>
        </Link>
      )}
      {!mustChangePassword && (
        <Link role="menuitem" className="menu-item" to={portal.paths.changePassword}>
          <span className="menu-item__text">{tenantConsoleCopy("changePassword", lang)}</span>
        </Link>
      )}
      <button
        type="button"
        role="menuitem"
        className="menu-item"
        aria-busy={signingOut || undefined}
        onClick={() => {
          if (signingOut) return;
          setSigningOut(true);
          void signOut();
        }}
      >
        <span className="menu-item__text">{tenantConsoleCopy("signOut", lang)}</span>
      </button>
    </Dropdown>
  );
}

export interface Crumb {
  label: string;
  to?: string;
}

/**
 * `pageName` 是面包屑的最后一级（当前页）；`trail` 是它前面的几级（有地址的是链接）。
 * < 768px 只显示最后一级。
 */
export function AppShell({ pageName, trail = [], children }: { pageName: string; trail?: readonly Crumb[]; children: ReactNode }) {
  const { portal, lastShellPath, mustChangePassword } = usePortalSession();
  const lang = useConsoleLang();
  const location = useLocation();
  const drawerRef = useRef<HTMLDialogElement>(null);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  // 侧边栏收成图标栏（M12-12）：只影响常驻的那一份（≥ 1024px）；记在浏览器里
  const [railed, setRailed] = useState(() => readSidebarCollapsed(browserThemeStorage()));
  const toggleRail = (): void => {
    saveSidebarCollapsed(browserThemeStorage(), !railed);
    setRailed(!railed);
  };

  const openDrawer = (): void => {
    drawerRef.current?.showModal();
    setDrawerOpen(true);
  };
  const closeDrawer = (): void => drawerRef.current?.close();

  // 窗口变宽到侧边栏常驻时，滑出的那一份没有意义了，关掉
  useEffect(() => {
    const pinned = window.matchMedia(SIDEBAR_PINNED_QUERY);
    const onChange = (): void => {
      if (pinned.matches) drawerRef.current?.close();
    };
    pinned.addEventListener("change", onChange);
    return () => pinned.removeEventListener("change", onChange);
  }, []);

  // 换页后把焦点交给正文，读屏会读出新页面的标题；第一次进入后台（刚登录、刷新）不抢焦点
  const mainRef = useRef<HTMLElement>(null);
  useEffect(() => {
    const previous = lastShellPath.current;
    lastShellPath.current = location.pathname;
    if (previous !== null && previous !== location.pathname) mainRef.current?.focus();
  }, [location.pathname, lastShellPath]);

  return (
    <div className={mustChangePassword ? "shell shell--restricted" : railed ? "shell shell--railed" : "shell"}>
      <a className="skip-link" href="#main">
        {tenantConsoleCopy("skipToMain", lang)}
      </a>
      {!mustChangePassword && (
        <>
          <aside className="sidebar sidebar--pinned">
            <SidebarContent rail={railed} />
          </aside>
          <dialog
            ref={drawerRef}
            className="sidebar sidebar--drawer"
            aria-label={tenantConsoleCopy("mainMenu", lang)}
            onClose={() => {
              setDrawerOpen(false);
              menuButtonRef.current?.focus();
            }}
            onClick={(event) => {
              if (event.target === drawerRef.current) closeDrawer();
            }}
          >
            <div className="sidebar__drawer-body">
              <SidebarContent onNavigate={closeDrawer} />
            </div>
          </dialog>
        </>
      )}
      <div className="shell__column">
        <header className="topbar">
          {mustChangePassword ? (
            <span className="topbar__brand">
              <Brand className="topbar__brand-name" />
              <span className="topbar__portal">{portalLabel(portal.key, portal.name, lang)}</span>
            </span>
          ) : (
            <IconButton
              ref={menuButtonRef}
              icon="menu"
              label={tenantConsoleCopy("openMenu", lang)}
              tooltipAlign="start"
              className="topbar__menu-button"
              aria-expanded={drawerOpen}
              onClick={openDrawer}
            />
          )}
          {!mustChangePassword && (
            <IconButton
              icon="sidebar"
              label={shellCopy(railed ? "expandSidebar" : "collapseSidebar", lang)}
              tooltipAlign="start"
              className="topbar__rail-button"
              onClick={toggleRail}
            />
          )}
          {mustChangePassword ? (
            <span className="breadcrumb" />
          ) : (
            <nav aria-label={tenantConsoleCopy("breadcrumb", lang)} className="breadcrumb">
              {trail.map((crumb) => (
                <span key={crumb.label} className="breadcrumb__ancestor">
                  {crumb.to !== undefined ? (
                    <Link className="link" to={crumb.to}>
                      {crumb.label}
                    </Link>
                  ) : (
                    crumb.label
                  )}
                  <span aria-hidden="true"> / </span>
                </span>
              ))}
              <span aria-current="page">{pageName}</span>
            </nav>
          )}
          <div className="topbar__actions">
            {portal.key === "tenant" && <ConsoleLangSwitcher />}
            <PaletteSwitcher />
            <ThemeSwitcher />
            <AccountMenu />
          </div>
        </header>
        <main id="main" ref={mainRef} tabIndex={-1} className="shell__main">
          {children}
        </main>
      </div>
    </div>
  );
}

/** 内容区的页面标题行 + 内容。每页只有这一个 <h1>。 */
export function Page({ title, titleLang, width = "content", action, meta, children }: { title: ReactNode; titleLang?: string; width?: "content" | "form" | "centered"; action?: ReactNode; meta?: ReactNode; children: ReactNode }) {
  return (
    <div className={`page page--${width}`}>
      <div className="page__header">
        <h1 className="page__title" lang={titleLang}>
          {title}
        </h1>
        {action && <div className="page__action">{action}</div>}
      </div>
      {meta && <div className="page__meta">{meta}</div>}
      {children}
    </div>
  );
}
