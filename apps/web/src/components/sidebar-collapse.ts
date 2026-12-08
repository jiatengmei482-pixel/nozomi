/**
 * 侧边栏收成图标栏（M12-12，ADR 0119）：只在侧边栏常驻（≥ 1024px）时有效；选择存在 localStorage，下次打开照旧。
 * 手机上滑出的面板总是完整的，不受影响。
 */
export const SIDEBAR_STORAGE_KEY = "nozomi.sidebar";

type SidebarStorage = Pick<Storage, "getItem" | "setItem" | "removeItem">;

export function readSidebarCollapsed(storage: SidebarStorage | null): boolean {
  try {
    return storage?.getItem(SIDEBAR_STORAGE_KEY) === "collapsed";
  } catch {
    return false;
  }
}

export function saveSidebarCollapsed(storage: SidebarStorage | null, collapsed: boolean): void {
  try {
    if (collapsed) storage?.setItem(SIDEBAR_STORAGE_KEY, "collapsed");
    else storage?.removeItem(SIDEBAR_STORAGE_KEY);
  } catch {
    // 存储不可用时只在本次打开期间有效
  }
}
