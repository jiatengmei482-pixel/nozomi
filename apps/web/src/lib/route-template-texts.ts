/**
 * 运营后台「常用线路」（M9E-04）的固定文案，按键取。现在只有审计日志、角色说明用到的几句；运营后台页面在 M9E-04 的前端 PR 里接着加。
 */
export type RouteTemplateTextKey = "title" | "permissionRead" | "permissionManage" | "auditCreate" | "auditUpdate";

const ZH: Readonly<Record<RouteTemplateTextKey, string>> = {
  title: "常用线路",
  permissionRead: "看常用线路（包车行程模板）",
  permissionManage: "管理常用线路（新增、编辑、发布、下线）",
  auditCreate: "新增常用线路",
  auditUpdate: "修改常用线路（内容、发布、下线）",
};

export function routeTemplateText(key: RouteTemplateTextKey): string {
  return ZH[key];
}
