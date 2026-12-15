/**
 * 「在地图上查看」（M8-18，tenant-areas.md 第 19.7 节）：把选中的几个区域画在一张地图上，看它们覆盖哪里、有没有重叠。只看不改。
 *
 * 用法（选区域的地方都可以接，例如商品的「服务区域」、价格规则里按区域定价的区域选择）：
 *
 *   <AreaMapButton areaIds={picked.map((area) => area.id)} />
 *   // 或者自己管开关：<AreaMapDialog open={open} areaIds={ids} onClose={() => setOpen(false)} />
 *
 * 供应商后台取 `/tenant/v1/area-map`（只有自己的区域）；运营后台取 `/platform/v1/area-map`，要给 `tenantId`（只看那个供应商的）。
 * 打开时才取数据；底图没有配置时只列区域和重叠，不画地图。
 */
import { useConsoleLang } from "../../lib/console-lang-context.tsx";
import { zhEn } from "../../lib/console-lang.ts";
import { useMemo, useState, lazy, Suspense } from "react";
import { type AreaMapItem, type AreaMapResponse, fetchPlatformAreaMap, fetchPlatformMapConfig, fetchTenantAreaMap } from "../../api/area-map.ts";
import { type MapConfig, fetchMapConfig } from "../../api/areas.ts";
import { usePortalSession } from "../../auth/PortalSession.tsx";
import { Button } from "../../components/Button.tsx";
import { Dialog } from "../../components/Dialog.tsx";
import { Icon } from "../../components/Icon.tsx";
import { Skeleton, StateBlock } from "../../components/States.tsx";
import { areaRing, colorSlot, computeOverlaps, overlapText } from "../../lib/area-overview.ts";
import { computeOutside, outsideText, roleName, roleOf } from "../../lib/area-roles.ts";
import { displayName } from "../../lib/master-display.ts";
import { useLoad } from "../../lib/use-load.ts";
import type { AreaOverviewMapProps, OverviewArea } from "./AreaOverviewMap.tsx";
/** 地图按需加载（M9E-25）：Leaflet 单独成包，打开地图时才下载，嵌入页和其他页面的首包里没有 Leaflet */
const AreaOverviewMap = lazy(() => import("./AreaOverviewMap.tsx").then((module) => ({ default: module.AreaOverviewMap })));

export interface AreaMapDialogProps {
  open: boolean;
  /** 要看的区域（顺序 = 列表和颜色的顺序） */
  areaIds: readonly string[];
  onClose(): void;
  title?: string;
  /** 运营后台必须给：这些区域属于哪个供应商 */
  tenantId?: string;
  /** 测试、换底图用 */
  surfaceFactory?: AreaOverviewMapProps["surfaceFactory"];
}

export function AreaMapDialog({ open, areaIds, onClose, title: titleProp, tenantId, surfaceFactory }: AreaMapDialogProps) {
  const lang = useConsoleLang();
  const tx = (zh: string, en: string): string => zhEn(lang, zh, en);
  const title = titleProp ?? tx("在地图上查看", "View on map");
  const { portal } = usePortalSession();
  const platform = portal.key === "platform";
  const loaded = useLoad<AreaMapResponse<AreaMapItem>>(`area-map-dialog:${portal.key}:${tenantId ?? ""}:${open ? "open" : "closed"}`, !open ? null : platform ? (token) => fetchPlatformAreaMap(token, tenantId ? { tenant_id: tenantId } : {}) : (token) => fetchTenantAreaMap(token));
  const mapConfig = useLoad<MapConfig>(`map-config:${portal.key}`, open ? (platform ? fetchPlatformMapConfig : fetchMapConfig) : null);
  const [selected, setSelected] = useState<string | null>(null);
  const [focusSignal, setFocusSignal] = useState(0);

  const all = loaded.state.data?.items ?? null;
  const chosen = useMemo(() => {
    const byId = new Map((all ?? []).map((item) => [item.id, item]));
    return areaIds.map((id) => byId.get(id)).filter((item): item is AreaMapItem => item !== undefined);
  }, [all, areaIds]);
  const overlaps = useMemo(() => computeOverlaps(chosen), [chosen]);
  // 超出运营区域：和这个供应商全部的运营区域比（不只是选中的这几个）
  const outside = useMemo(() => computeOutside((all ?? []).map((item) => ({ id: item.id, bizType: item.biz_type, role: roleOf(item), active: item.status === "active", polygons: item.polygons.map((polygon) => ({ kind: polygon.kind, ring: areaRing(polygon.geometry) })) }))), [all]);
  const chosenIds = new Set(chosen.map((item) => item.id));
  const chosenOutside = outside.pieces.filter((piece) => piece.areaIds.some((id) => chosenIds.has(id)));
  const names = new Map(chosen.map((item) => [item.id, displayName(item.name, lang).text]));
  const mapAreas: OverviewArea[] = chosen.map((item, index) => ({ id: item.id, name: names.get(item.id) ?? "", slot: colorSlot(index), active: item.status === "active", role: roleOf(item), polygons: item.polygons.map((polygon) => ({ id: polygon.id, kind: polygon.kind, ring: areaRing(polygon.geometry) })) }));
  const missing = all === null ? 0 : areaIds.length - chosen.length;
  const tiles = mapConfig.state.data?.tiles ?? null;

  return (
    <Dialog
      open={open}
      title={title}
      size="form"
      onClose={onClose}
    >
      {all === null && loaded.state.status === "error" ? (
        <StateBlock
          title={tx("加载失败", "Could not load")}
          description={tx("请检查网络后重试。", "Check your network and try again.")}
          action={
            <Button variant="secondary" onClick={loaded.reload}>
              {tx("重试", "Try again")}
            </Button>
          }
        />
      ) : all === null ? (
        <Skeleton lines={["long", "medium", "long"]} label={tx("区域加载中", "Loading areas")} />
      ) : chosen.length === 0 ? (
        <StateBlock tone="neutral" title={tx("没有可以显示的区域", "No areas to show")} description={areaIds.length === 0 ? tx("还没有选区域。", "No areas selected yet.") : tx("选的区域已经被删除了。", "The selected areas have been deleted.")} />
      ) : (
        <div className="area-map-dialog">
          <ul className="area-overview__items area-map-dialog__list" aria-label={tx("区域", "Areas")}>
            {chosen.map((item, index) => {
              const others = overlaps.byArea.get(item.id) ?? [];
              return (
                <li key={item.id} className={item.id === selected ? "area-overview__item area-overview__item--selected" : "area-overview__item"}>
                  <button
                    type="button"
                    className="area-overview__pick"
                    aria-pressed={item.id === selected}
                    onClick={() => {
                      setSelected(item.id);
                      setFocusSignal((value) => value + 1);
                    }}
                  >
                    <span className={`area-dot area-color--${colorSlot(index)}`} aria-hidden="true" />
                    <span className="area-overview__name">{names.get(item.id)}</span>
                    <span className="tag">{roleName(roleOf(item))}</span>
                    {item.status === "disabled" && <span className="tag">{tx("已停用", "Disabled")}</span>}
                  </button>
                  {(item.outside_operating_m2 ?? outside.byArea.get(item.id) ?? 0) > 0 && (
                    <p className="area-overview__overlap">
                      <Icon name="alert-triangle" />
                      <span>{tx(`报价区域超出运营区域：${outsideText(item.outside_operating_m2 ?? outside.byArea.get(item.id) ?? 0)}。`, `Pricing area outside operating areas: ${outsideText(item.outside_operating_m2 ?? outside.byArea.get(item.id) ?? 0, "en")}.`)}</span>
                    </p>
                  )}
                  {others.length > 0 && (
                    <p className="area-overview__overlap">
                      <Icon name="alert-triangle" />
                      <span>{overlapText(others.map((id) => names.get(id) ?? ""))}</span>
                    </p>
                  )}
                </li>
              );
            })}
          </ul>
          {missing > 0 && <p className="field__hint">{tx(`另有 ${missing} 个区域已经被删除，不显示。`, `${missing} more area(s) were deleted and are not shown.`)}</p>}
          {overlaps.pairs.length > 0 && <p className="field__hint">{tx("重叠只是提醒：同一个位置落在几个区域里时，报价取最低。", "Overlaps are just a reminder: where a place falls in several areas, the lowest price is used.")}</p>}
          <div className="area-map-dialog__map">
            {mapConfig.state.data === null && mapConfig.state.status === "loading" ? (
              <p className="area-map-placeholder" role="status">
                {tx("正在加载地图…", "Loading map…")}
              </p>
            ) : tiles === null ? (
              <p className="area-map-placeholder">{mapConfig.state.status === "ready" ? tx("这个环境没有配置地图底图。", "No base map is configured in this environment. ") : tx("地图没有加载出来。", "The map could not be loaded. ")}{tx("区域和重叠照常列在上面。", "Areas and overlaps are still listed above.")}</p>
            ) : (
              <Suspense fallback={null}><AreaOverviewMap tiles={tiles} areas={mapAreas} selected={selected} onSelect={setSelected} overlaps={overlaps.pieces} showOverlaps focusSignal={focusSignal} marker={null} outside={chosenOutside} label={tx("选中区域的地图", "Map of the selected areas")} {...(surfaceFactory ? { surfaceFactory } : {})} /></Suspense>
            )}
          </div>
        </div>
      )}
    </Dialog>
  );
}

/** 一个次要按钮「在地图上查看」+ 对话框。没有区域时不可点。 */
export function AreaMapButton({ areaIds, tenantId, label: labelProp }: { areaIds: readonly string[]; tenantId?: string; label?: string }) {
  const lang = useConsoleLang();
  const tx = (zh: string, en: string): string => zhEn(lang, zh, en);
  const label = labelProp ?? tx("在地图上查看", "View on map");
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button size="sm" disabled={areaIds.length === 0} onClick={() => setOpen(true)}>
        <Icon name="map" />
        {label}
      </Button>
      <AreaMapDialog open={open} areaIds={areaIds} onClose={() => setOpen(false)} {...(tenantId ? { tenantId } : {})} />
    </>
  );
}
