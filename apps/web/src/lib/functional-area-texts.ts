/**
 * 运营后台「功能区域」（M12-08）页面的固定文案，按键取。类型的名称在 `@nozomi/domain` 的 `FUNCTIONAL_AREA_KIND_TEXTS`。
 * 图形问题的说明沿用供应商区域那一套（`area-messages.ts` 的 `ringProblemText`），两边是同一句话。
 */
export type FunctionalAreaTextKey =
  | "title"
  | "intro"
  | "newButton"
  | "colName"
  | "colKind"
  | "colStatus"
  | "colUpdated"
  | "colPoints"
  | "statusActive"
  | "statusDisabled"
  | "filterStatus"
  | "filterKind"
  | "filterAll"
  | "searchLabel"
  | "emptyTitle"
  | "emptyDescription"
  | "noMatchTitle"
  | "noMatchDescription"
  | "truncated"
  | "noPermissionTitle"
  | "noPermissionDescription"
  | "newTitle"
  | "editTitle"
  | "nameLabel"
  | "kindLabel"
  | "shapeTitle"
  | "drawButton"
  | "redrawButton"
  | "undo"
  | "drawHint"
  | "pasteLabel"
  | "pasteButton"
  | "pasteFailed"
  | "centerLabel"
  | "centerButton"
  | "centerNotFound"
  | "noTiles"
  | "mapBroken"
  | "mapLoading"
  | "save"
  | "saving"
  | "saved"
  | "created"
  | "disable"
  | "enable"
  | "disabledDone"
  | "enabledDone"
  | "needShape"
  | "conflict"
  | "notFoundTitle"
  | "back"
  | "readonlyHint"
  | "points"
  | "masterTrail"
  | "lastEdited"
  | "auditCreate"
  | "auditUpdate"
  | "auditDisable"
  | "auditEnable";

const ZH: Readonly<Record<FunctionalAreaTextKey, string>> = {
  title: "功能区域",
  intro: "在地图上画出航站楼、上车区等区域，起名、选类型后保存。现在只画和存，还不用于报价、订单和地址搜索；机场的 3 公里覆盖规则不变。",
  newButton: "新建功能区域",
  colName: "名称",
  colKind: "类型",
  colStatus: "状态",
  colUpdated: "最近修改",
  colPoints: "顶点",
  statusActive: "启用",
  statusDisabled: "已停用",
  filterStatus: "状态",
  filterKind: "类型",
  filterAll: "全部",
  searchLabel: "按名称搜索",
  emptyTitle: "还没有功能区域",
  emptyDescription: "点「新建功能区域」，在地图上画出第一块。",
  noMatchTitle: "没有符合条件的功能区域",
  noMatchDescription: "换个条件试试，或清空筛选。",
  truncated: "超过 500 个，只列出了最近修改的 500 个。",
  noPermissionTitle: "你没有权限查看这里",
  noPermissionDescription: "需要的话，请联系管理员开通「主数据 · 查看」。",
  newTitle: "新建功能区域",
  editTitle: "编辑功能区域",
  nameLabel: "名称",
  kindLabel: "类型",
  shapeTitle: "图形",
  drawButton: "画多边形",
  redrawButton: "清除重画",
  undo: "撤销",
  drawHint: "点「画多边形」，在地图上依次点出各个角，最后点回第一个点完成；画好后可以拖动顶点调整。一个功能区域只有一块图形。",
  pasteLabel: "或粘贴坐标（GeoJSON、WKT，或每行一个「纬度, 经度」）",
  pasteButton: "用这些坐标",
  pasteFailed: "没能读出多边形，请检查格式。",
  centerLabel: "地图移到机场（三字码，如 NRT）",
  centerButton: "移过去",
  centerNotFound: "没有找到这个机场。",
  noTiles: "这个环境没有配置地图底图，可以用下面的粘贴坐标。",
  mapBroken: "地图没有加载出来，可以用下面的粘贴坐标。",
  mapLoading: "正在加载地图…",
  save: "保存",
  saving: "正在保存…",
  saved: "已保存",
  created: "已新建",
  disable: "停用",
  enable: "启用",
  disabledDone: "已停用",
  enabledDone: "已启用",
  needShape: "请先画出图形。",
  conflict: "别人刚改过这个区域，请刷新页面后再改。",
  notFoundTitle: "这个功能区域不存在",
  back: "返回列表",
  readonlyHint: "你只有查看权限，不能修改。",
  points: "{count} 个点",
  masterTrail: "主数据",
  lastEdited: "最近由 {name} 修改于 {at}",
  auditCreate: "新建功能区域",
  auditUpdate: "修改功能区域（名称、类型、图形）",
  auditDisable: "停用功能区域",
  auditEnable: "启用功能区域",
};

export function functionalAreaText(key: FunctionalAreaTextKey, values: Readonly<Record<string, string | number>> = {}): string {
  return ZH[key].replace(/\{(\w+)\}/g, (whole, name: string) => (values[name] === undefined ? whole : String(values[name])));
}
