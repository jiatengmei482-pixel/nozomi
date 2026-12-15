/**
 * 供应商后台的界面文字，中文、英文两套（M13-01，ADR 0120）。按键取；英文缺了退回中文。
 * 运营后台不用这张表：它只有中文。
 */
import type { ConsoleLang } from "./console-lang.ts";

const ZH = {
  portalName: "供应商后台",
  // 外壳
  skipToMain: "跳到正文",
  mainMenu: "主菜单",
  openMenu: "打开菜单",
  breadcrumb: "当前位置",
  loadingMenu: "正在加载菜单",
  accountMenu: "账号菜单：",
  account: "账号",
  accountSecurity: "账号安全",
  changePassword: "修改密码",
  signOut: "退出登录",
  todoCount: "{n} 条待办",
  // 语言切换
  langLabel: "界面语言",
  // 菜单
  navHome: "首页",
  navCatalog: "商品配置",
  navAreas: "区域",
  navProducts: "商品",
  navPriceRules: "价格规则",
  navOrders: "订单",
  navRescueOffers: "救援单",
  navDeductions: "违约金与扣款",
  navTickets: "工单",
  navStatements: "账单",
  navFleet: "车队",
  navDrivers: "司机",
  navVehicles: "车辆",
  navCompany: "企业资质",
  navPerformance: "履约评分",
  navSettings: "设置",
  navCompanyInfo: "企业信息",
  navWebhook: "调度对接（Webhook）",
  navNotifications: "通知",
  // 角色
  roleAdmin: "管理员",
  rolePricing: "商品价格",
  roleDispatch: "调度",
  roleFinance: "财务",
  roleReadonly: "只读",
} as const;

export type TenantConsoleTextKey = keyof typeof ZH;

const EN: Readonly<Record<TenantConsoleTextKey, string>> = {
  portalName: "Supplier console",
  skipToMain: "Skip to main content",
  mainMenu: "Main menu",
  openMenu: "Open menu",
  breadcrumb: "You are here",
  loadingMenu: "Loading menu",
  accountMenu: "Account menu: ",
  account: "Account",
  accountSecurity: "Account security",
  changePassword: "Change password",
  signOut: "Sign out",
  todoCount: "{n} to-dos",
  langLabel: "Language",
  navHome: "Home",
  navCatalog: "Catalog",
  navAreas: "Areas",
  navProducts: "Products",
  navPriceRules: "Price rules",
  navOrders: "Orders",
  navRescueOffers: "Rescue offers",
  navDeductions: "Penalties & deductions",
  navTickets: "Tickets",
  navStatements: "Statements",
  navFleet: "Fleet",
  navDrivers: "Drivers",
  navVehicles: "Vehicles",
  navCompany: "Company documents",
  navPerformance: "Performance",
  navSettings: "Settings",
  navCompanyInfo: "Company profile",
  navWebhook: "Dispatch integration (Webhook)",
  navNotifications: "Notifications",
  roleAdmin: "Admin",
  rolePricing: "Products & pricing",
  roleDispatch: "Dispatcher",
  roleFinance: "Finance",
  roleReadonly: "Read-only",
};

export const TENANT_CONSOLE_TEXTS: Readonly<Record<ConsoleLang, Readonly<Record<TenantConsoleTextKey, string>>>> = { zh: ZH, en: EN };

/** 取一条文字；`{n}` 这类占位换成 vars 里的值 */
export function tenantConsoleCopy(key: TenantConsoleTextKey, lang: ConsoleLang = "zh", vars: Readonly<Record<string, string | number>> = {}): string {
  const text = TENANT_CONSOLE_TEXTS[lang][key] ?? ZH[key];
  return text.replace(/\{(\w+)\}/g, (whole, name: string) => (name in vars ? String(vars[name]) : whole));
}

const ROLE_KEYS: Readonly<Record<string, TenantConsoleTextKey>> = {
  admin: "roleAdmin",
  pricing: "rolePricing",
  dispatch: "roleDispatch",
  finance: "roleFinance",
  readonly: "roleReadonly",
};

/** 供应商角色的名称；不认识的角色返回 null（调用方再退回接口给的名称） */
export function tenantRoleLabel(role: string, lang: ConsoleLang): string | null {
  const key = ROLE_KEYS[role];
  return key ? tenantConsoleCopy(key, lang) : null;
}
