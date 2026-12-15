/**
 * 新增 / 编辑区域（docs/design/pages/tenant-areas.md 第 3–10 节）：选城市、起名字，画出营运区和禁行区，自测，保存。
 * DOM 顺序固定：基本信息 → 绘制工具条 → 地图 → 图形列表与坐标表 → 自测 → 操作区；没有地图也能完成全部操作。
 */
import { useConsoleLang } from "../../lib/console-lang-context.tsx";
import { zhEn } from "../../lib/console-lang.ts";
import { AREA_BIZ_TYPES, AREA_BIZ_TYPE_NAMES, AREA_LIMITS, AREA_ROLES, type AreaBizType, type AreaPolygonKind, type AreaRole, type LocalizedText, hasVisibleText } from "@nozomi/domain";
import { Component, type FormEvent, type ReactNode, useEffect, useMemo, useReducer, useRef, useState, lazy, Suspense } from "react";
import { Link, useLocation, useNavigate, useParams, useSearchParams } from "react-router";
import { ApiError, NetworkError } from "../../api/client.ts";
import { type Area, type AreaCreate, type AreaSaved, type MapConfig, type ProductAreaLayers, type SharedArea, type SimilarSharedArea, createArea, fetchAreaLayers, fetchMapConfig, getArea, listTenantCities, similarSharedAreas, syncAreaToShared, updateArea } from "../../api/areas.ts";
import { type AreaMapItem, type AreaMapResponse, fetchTenantAreaMap } from "../../api/area-map.ts";
import type { City } from "../../api/master.ts";
import { usePortalSession } from "../../auth/PortalSession.tsx";
import { Alert, type AlertKind } from "../../components/Alert.tsx";
import { AppShell, Page } from "../../components/AppShell.tsx";
import { Attributions, placeSources } from "../../components/Attribution.tsx";
import { Button, LinkButton } from "../../components/Button.tsx";
import { Combobox } from "../../components/Combobox.tsx";
import { Dialog } from "../../components/Dialog.tsx";
import { Dropdown } from "../../components/Dropdown.tsx";
import { FieldErrors, LocalizedInput, RadioGroup, StaticField } from "../../components/FormFields.tsx";
import { Icon } from "../../components/Icon.tsx";
import { Skeleton, StateBlock } from "../../components/States.tsx";
import { StatusBadge } from "../../components/StatusBadge.tsx";
import { useToast } from "../../components/Toast.tsx";
import { EMPTY_EDITOR, type EditorShape, type PastedPolygon, areaProblems, editorReducer, hasBlockingProblems, sameShapes, shapeName, shapeRing, shapeProblems, shapeWarnings, shapesToGeoJson, toPolygonInputs } from "../../lib/area-editor.ts";
import { areaProblemText, ringProblemText, shapeProblemText } from "../../lib/area-messages.ts";
import { type AreaDraft, clearAreaDraft, draftTimeText, readAreaDraft, writeAreaDraft } from "../../lib/area-draft.ts";
import { AREA_LIST_PATH, AREA_MAP_PATH, areaEditPath } from "../../lib/area-paths.ts";
import { areaRing } from "../../lib/area-overview.ts";
import { type OutsideImpact, areaRoleFieldHint, areaRoleOptions, bizTypeName, editingOutside, outsideRejectedText, outsideText, readOutsideImpacts, roleInUseText, roleName, roleOf } from "../../lib/area-roles.ts";
import { PRODUCT_LIST_PATH } from "../../lib/product-paths.ts";
import { INPUT_LANGUAGES, cleanLocalized, masterStatusBadge, countryLabel, displayName, formatLocalDateTime, sameLocalized, shortName } from "../../lib/master-display.ts";
import { useDocumentTitle } from "../../lib/use-document-title.ts";
import { useCopyText } from "../../lib/use-copy-text.tsx";
import { useLeaveGuard } from "../../lib/use-leave-guard.ts";
import { useLoad } from "../../lib/use-load.ts";
import { useTenantCan } from "../../lib/use-master-access.ts";
import { readListPage } from "../master/shared.tsx";
import type { MapTool } from "./AreaMap.tsx";
import { Swatch } from "./area-swatch.tsx";
/** 地图按需加载（M9E-25）：Leaflet 单独成包，打开地图时才下载，嵌入页和其他页面的首包里没有 Leaflet */
const AreaMap = lazy(() => import("./AreaMap.tsx").then((module) => ({ default: module.AreaMap })));
import { PasteDialog, type PasteRequest } from "./PasteDialog.tsx";
import { SharedAreaDialog } from "./SharedAreaDialog.tsx";
import { type ProbeResult, SelfTest } from "./SelfTest.tsx";
import { OutsideImpacts } from "./OutsideImpacts.tsx";
import { ShapeList } from "./ShapeList.tsx";
import { AREA_FORBIDDEN_TEXT, AREA_FORBIDDEN_TEXT_EN, AreaMoreItems, useAreaActions } from "./useAreaActions.tsx";
import { SubtractDialog } from "./SubtractDialog.tsx";
import { AreaUsage } from "./AreaUsage.tsx";
import { editingOverlaps, km2Text, overlapLine, productLabel } from "../../lib/area-layers.ts";

const BIZ_HINTS: Readonly<Record<AreaBizType, string>> = {
  general: "三类商品都可以用。",
  airport_transfer: "只给接送机商品用。只看不是机场（或车站）的那一头在不在营运区。",
  point_to_point: "只给点对点商品用。上车点和下车点都要在营运区。",
  charter: "只给包车商品用。只看上车点在不在营运区。",
};
const BIZ_OPTIONS = AREA_BIZ_TYPES.map((value) => ({ value, label: AREA_BIZ_TYPE_NAMES[value], hint: BIZ_HINTS[value] }));
const KIND_OPTIONS: readonly { value: AreaPolygonKind; label: string }[] = [
  { value: "operate", label: "营运区" },
  { value: "forbid", label: "禁行区" },
];
const BIZ_HINTS_EN: Readonly<Record<AreaBizType, string>> = {
  general: "Usable by all three product types.",
  airport_transfer: "Airport transfer products only. Only the end that is not the airport (or station) must be in a service zone.",
  point_to_point: "Point-to-point products only. Both pickup and drop-off must be in a service zone.",
  charter: "Charter products only. Only the pickup must be in a service zone.",
};
const BIZ_OPTIONS_EN = AREA_BIZ_TYPES.map((value) => ({ value, label: bizTypeName(value, "en"), hint: BIZ_HINTS_EN[value] }));
const KIND_OPTIONS_EN: typeof KIND_OPTIONS = [
  { value: "operate", label: "Service zone" },
  { value: "forbid", label: "Excluded zone" },
];
const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const PRESERVED = "你画的图形和填的内容都还在。";
const PRESERVED_EN = " Your shapes and entries are still here.";
/** 内容变化后多久写入草稿（规范：1 秒内）。 */
const DRAFT_DELAY_MS = 600;

interface TopNotice {
  kind: AlertKind;
  title?: string;
  text: string;
  action?: ReactNode;
  /** 409 `PRICING_AREA_OUTSIDE_OPERATING`：受影响的已上架商品和报价区域（M8-20） */
  outside?: OutsideImpact[];
  /** 保存后用到这个区域的包车商品里的三层重叠（M9P-13）：一条一句 */
  lines?: string[];
}

interface Problem {
  /** 点了跳到哪：字段名，或图形的 key */
  target: { field: string } | { shape: string };
  text: string;
}

function returnTo(state: unknown): string {
  const from = typeof state === "object" && state !== null ? (state as { from?: unknown }).from : undefined;
  return typeof from === "string" && (from === AREA_LIST_PATH || from === AREA_MAP_PATH || from.startsWith(`${AREA_LIST_PATH}?`)) ? from : AREA_LIST_PATH;
}

/** 地址或导入的文件里带的用途（`?role=`、区域地图导入时文件里写明的，M8-20）；认不出为 null。 */
function wantedRole(value: unknown): AreaRole | null {
  return typeof value === "string" && (AREA_ROLES as readonly string[]).includes(value) ? (value as AreaRole) : null;
}

/** 区域地图拖进来、选进来的 .geojson 文件的内容（M8-18）：新增页打开时放进「粘贴坐标」，在那里识别、核对。 */
function importedText(state: unknown): string | null {
  const text = typeof state === "object" && state !== null ? (state as { importText?: unknown }).importText : undefined;
  return typeof text === "string" && text.trim() !== "" ? text : null;
}

export function AreaEditorPage() {
  const { id } = useParams();
  const mode = id === undefined ? "new" : "edit";
  const validId = id === undefined || UUID_PATTERN.test(id);
  const location = useLocation();
  const navigate = useNavigate();
  const toast = useToast();
  const { portal, token, account, handleAuthFailure } = usePortalSession();
  const lang = useConsoleLang();
  const tx = (zh: string, en: string): string => zhEn(lang, zh, en);
  const canRead = useTenantCan("area.read");
  const canManage = useTenantCan("area.manage");
  const canSeeProducts = useTenantCan("product.read");

  const loaded = useLoad<Area>(`area:${id ?? "new"}`, id !== undefined && validId && canRead ? (authToken) => getArea(authToken, id) : null);
  const area = mode === "edit" ? loaded.state.data : null;
  const cities = useLoad<City[]>("tenant-cities-active", mode === "new" && canManage ? (authToken) => listTenantCities(authToken) : null);
  const mapConfig = useLoad<MapConfig>("map-config", canRead ? fetchMapConfig : null);
  // 本供应商别的区域（带图形）：画面上的报价区域超出运营区域的部分按它们现算（M8-20）
  const siblings = useLoad<AreaMapResponse<AreaMapItem>>("area-editor-siblings", canRead && validId ? (authToken) => fetchTenantAreaMap(authToken) : null);
  // 这个区域在哪些商品里当哪一层（M9P-13）：区域详情列出来，改图形时现算三层重叠
  const layers = useLoad<{ items: ProductAreaLayers[] }>("area-layers", canRead && mode === "edit" && validId ? fetchAreaLayers : null);
  const [subtracting, setSubtracting] = useState(false);

  const [cityId, setCityId] = useState<string | null>(null);
  const [name, setName] = useState<LocalizedText>({});
  const [bizType, setBizType] = useState<AreaBizType>("general");
  // 新增时默认「运营 + 报价」：和改版前一样只画一个区域就能用；页面写清楚三种的区别
  const [role, setRole] = useState<AreaRole>("both");
  const [bizLocked, setBizLocked] = useState(false);
  const [confirmingShapes, setConfirmingShapes] = useState(false);
  // 从商品页面的「新增区域」过来：/areas/new?city=&biz= 预先选好；参数不认识就当没带。预先选上的不算「有修改」
  const [search] = useSearchParams();
  const [prefilledCity, setPrefilledCity] = useState<string | null>(null);
  const [editor, dispatch] = useReducer(editorReducer, EMPTY_EDITOR);
  const [initial, setInitial] = useState<{ name: LocalizedText; bizType: AreaBizType; role: AreaRole; shapes: readonly EditorShape[] }>({ name: {}, bizType: "general", role: "both", shapes: [] });
  const [adopted, setAdopted] = useState<string | null>(null);
  const [tool, setTool] = useState<MapTool>("select");
  const [newKind, setNewKind] = useState<AreaPolygonKind>("operate");
  const [attempted, setAttempted] = useState(false);
  const [notice, setNotice] = useState<TopNotice | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({});
  const [serverShapeProblems, setServerShapeProblems] = useState<Record<string, string[]>>({});
  const [submitting, setSubmitting] = useState(false);
  const [conflict, setConflict] = useState(false);
  const [blocked, setBlocked] = useState<string | null>(null);
  const [leaving, setLeaving] = useState<string | null>(null);
  const [discarded, setDiscarded] = useState(false);
  const [paste, setPaste] = useState<PasteRequest | null>(() => {
    const text = mode === "new" ? importedText(location.state) : null;
    return text === null ? null : { kind: "operate", initialText: text };
  });
  const [probe, setProbe] = useState<ProbeResult | null>(null);
  // 区域共享库（M8-31）：新建时的相似区域提示、要引用的那一个；引用来的区域切换到库里的新版本
  const [similar, setSimilar] = useState<SimilarSharedArea[]>([]);
  const [sharingPick, setSharingPick] = useState<SharedArea | null>(null);
  const [syncing, setSyncing] = useState(false);
  const [picked, setPicked] = useState<{ lat: number; lng: number; at: number } | null>(null);
  const [fitSignal, setFitSignal] = useState(0);
  const [mapBroken, setMapBroken] = useState(false);
  const [idempotencyKey, setIdempotencyKey] = useState(() => crypto.randomUUID());
  const rootRef = useRef<HTMLDivElement>(null);
  const copier = useCopyText();
  // 提示条里的按钮是出冲突那一刻生成的：它要复制的是点的时候画面上的图形，不是那一刻的
  const latestShapes = useRef(editor.shapes);
  latestShapes.current = editor.shapes;

  // 取到区域（第一次，或「载入最新内容」之后）就换到页面上
  const areaKey = area ? `${area.id}:${area.version}` : null;
  useEffect(() => {
    if (area === null || areaKey === adopted || (adopted !== null && !conflict)) return;
    dispatch({ type: "load", polygons: area.polygons });
    // 载入后的那一份就是「打开时的样子」，之后拿它判断有没有改过
    setInitial({ name: area.name, bizType: area.biz_type, role: roleOf(area), shapes: editorReducer(EMPTY_EDITOR, { type: "load", polygons: area.polygons }).shapes });
    setCityId(area.city_id);
    setName(area.name);
    setBizType(area.biz_type);
    setRole(roleOf(area));
    setAdopted(areaKey);
    setAttempted(false);
    setFieldErrors({});
    setServerShapeProblems({});
    setProbe(null);
    setFitSignal((value) => value + 1);
    if (conflict) {
      setConflict(false);
      setNotice({ kind: "info", text: tx("已载入最新内容。", "Loaded the latest content.") });
    }
  }, [area, areaKey, adopted, conflict]);

  // 新建时：填了名称或画了营运区，停手 0.8 秒后查一次共享库里有没有同名或重叠的区域（只是提示，不拦保存）
  const similarKey =
    mode === "new" && canManage && cityId !== null
      ? JSON.stringify({
          cityId,
          name: Object.fromEntries(Object.entries(name).filter(([, value]) => typeof value === "string" && value.trim() !== "")),
          rings: editor.shapes.filter((shape) => shape.kind === "operate").map(shapeRing).filter((ring) => ring.length >= 3),
        })
      : null;
  useEffect(() => {
    if (similarKey === null) {
      setSimilar([]);
      return;
    }
    const wanted = JSON.parse(similarKey) as { cityId: string; name: LocalizedText; rings: [number, number][][] };
    if (Object.keys(wanted.name).length === 0 && wanted.rings.length === 0) {
      setSimilar([]);
      return;
    }
    let live = true;
    const timer = setTimeout(() => {
      similarSharedAreas(token, {
        city_id: wanted.cityId,
        name: Object.keys(wanted.name).length === 0 ? null : wanted.name,
        polygons: wanted.rings.map((ring) => ({ kind: "operate" as const, geometry: { type: "Polygon" as const, coordinates: [[...ring, ring[0] as [number, number]]] } })),
      })
        .then((result) => {
          if (live) setSimilar(result.items);
        })
        .catch(() => {
          if (live) setSimilar([]);
        });
    }, 800);
    return () => {
      live = false;
      clearTimeout(timer);
    };
  }, [similarKey, token]);

  const syncShared = async (): Promise<void> => {
    if (!area) return;
    setSyncing(true);
    try {
      await syncAreaToShared(token, area.id, area.version);
      // 和「载入最新内容」同一条路：取回切换后的区域换到页面上
      setConflict(true);
      loaded.reload();
    } catch (err) {
      if (handleAuthFailure(err)) return;
      const code = err instanceof ApiError ? err.code : null;
      setNotice({
        kind: "danger",
        text:
          code === "SHARED_AREA_UNAVAILABLE"
            ? tx("来源区域已经不在共享库里了，你的区域保持现在的形状。", "The source area is no longer in the shared library; your area keeps its current shape.")
            : code === "VERSION_CONFLICT"
              ? tx("这个区域刚被改过，请先刷新页面再切换。", "This area was just changed. Refresh the page before switching.")
              : code === "PRICING_AREA_OUTSIDE_OPERATING" || code === "AREA_IN_USE"
                ? tx("切换后会让已上架商品的报价区域超出运营区域，没有切换。请先调整运营区域。", "Switching would put listed products’ pricing areas outside operating areas, so it was not switched. Adjust the operating areas first.")
                : err instanceof NetworkError
                  ? tx("网络连接失败，请检查网络后重试。", "Network connection failed. Check your network and try again.")
                  : tx("系统暂时无法切换，请稍后再试。", "The system could not switch right now. Please try again later."),
      });
    } finally {
      setSyncing(false);
    }
  };
  const wantedCity = mode === "new" ? search.get("city") : null;
  const wantedBiz = mode === "new" ? search.get("biz") : null;
  const presetRole = mode === "new" ? (wantedRole(search.get("role")) ?? wantedRole(typeof location.state === "object" && location.state !== null ? (location.state as { importRole?: unknown }).importRole : null)) : null;
  useEffect(() => {
    if (presetRole === null) return;
    setRole(presetRole);
    setInitial((current) => ({ ...current, role: presetRole }));
  }, [presetRole]);
  const cityList = cities.state.data;
  useEffect(() => {
    if (wantedBiz !== null && (AREA_BIZ_TYPES as readonly string[]).includes(wantedBiz)) {
      setBizType(wantedBiz as AreaBizType);
      setInitial((current) => ({ ...current, bizType: wantedBiz as AreaBizType }));
    }
  }, [wantedBiz]);
  useEffect(() => {
    if (wantedCity === null || cityList === null || cityId !== null || prefilledCity !== null) return;
    if (cityList.some((entry) => entry.id === wantedCity)) {
      setCityId(wantedCity);
      setPrefilledCity(wantedCity);
    }
  }, [wantedCity, cityList]);

  const readOnly = mode === "edit" && !canManage;
  const city = area?.city ?? cities.state.data?.find((entry) => entry.id === cityId) ?? null;
  const cityName = city ? displayName(city.name).text : "";
  const shown = area ? displayName(area.name) : null;
  const pageTitle = mode === "new" ? tx("新增区域", "New area") : (shown?.text ?? tx("区域", "Area"));
  useDocumentTitle(mode === "new" ? tx(`新增区域 · NOZOMI ${portal.name}`, "New area · NOZOMI Supplier console") : tx(`${pageTitle} · 区域 · NOZOMI ${portal.name}`, `${pageTitle} · Areas · NOZOMI Supplier console`));

  const shapesDirty = !sameShapes(editor.shapes, initial.shapes);
  const dirty = !readOnly && (shapesDirty || !sameLocalized(name, initial.name) || bizType !== initial.bizType || role !== initial.role || (mode === "new" && cityId !== prefilledCity));
  const usedBy = area?.usage?.product_count ?? 0;
  const publishedUsers = area?.usage?.published_product_count ?? 0;
  useLeaveGuard(dirty && !submitting && !discarded, setLeaving);

  // ── 草稿（规范 10.7）：有修改时存一份在这个标签页里；再打开这个页面时可以恢复 ──
  const owner = account.status === "ready" && account.account.tenant ? { tenantId: account.account.tenant.id, userId: account.account.id } : null;
  const ownerKey = owner ? `${owner.tenantId}.${owner.userId}` : "";
  const draftArea = mode === "edit" ? (id ?? null) : null;
  const pageReady = owner !== null && !readOnly && (mode === "new" || adopted !== null);
  // 页面一准备好就看有没有上次留下的草稿（只看这一次；之后自己写进去的不算「上次的」）
  const storedDraft = useMemo<AreaDraft | null>(() => (pageReady && owner !== null ? readAreaDraft(owner, draftArea) : null), [pageReady, ownerKey]);
  const [draftDecided, setDraftDecided] = useState(false);
  const foundDraft = draftDecided ? null : storedDraft;
  const draftChecked = pageReady;
  // 页面上现在的内容；`null` = 现在不该存（没改、已经离开、还有一份旧草稿等用户决定）
  const draftNow = useRef<AreaDraft | null>(null);
  draftNow.current = pageReady && draftChecked && foundDraft === null && dirty && !discarded ? { savedAt: new Date().toISOString(), baseVersion: area?.version ?? null, cityId, name, bizType, role, shapes: editor.shapes } : null;
  const flushDraft = (): void => {
    if (owner !== null && draftNow.current !== null) writeAreaDraft(owner, draftArea, draftNow.current);
  };
  const flushRef = useRef(flushDraft);
  flushRef.current = flushDraft;
  const dropDraft = (): void => {
    draftNow.current = null;
    if (owner !== null) clearAreaDraft(owner, draftArea);
  };
  // 内容变化后不到 1 秒写入；改回原样（没有修改了）就把自己写的那份清掉
  useEffect(() => {
    if (!pageReady || !draftChecked || foundDraft !== null || discarded || owner === null) return;
    if (!dirty) return clearAreaDraft(owner, draftArea);
    const timer = setTimeout(() => flushRef.current(), DRAFT_DELAY_MS);
    return () => clearTimeout(timer);
  }, [pageReady, draftChecked, foundDraft, discarded, dirty, ownerKey, name, bizType, role, cityId, editor.shapes]);
  // 离开页面（包括浏览器的后退）时再写一次：最后几百毫秒里的改动也在
  useEffect(() => () => flushRef.current(), []);
  const restoreDraft = (): void => {
    if (foundDraft === null) return;
    dispatch({ type: "restore", shapes: foundDraft.shapes });
    setName(foundDraft.name);
    if (usedBy === 0 && !bizLocked) setBizType(foundDraft.bizType);
    if (foundDraft.role !== undefined) setRole(foundDraft.role);
    if (mode === "new" && foundDraft.cityId !== null) setCityId(foundDraft.cityId);
    setDraftDecided(true);
    setFitSignal((value) => value + 1);
  };

  const backTo = returnTo(location.state);
  const goBack = (): void => {
    const listPage = readListPage(location.state);
    void navigate(backTo, listPage ? { state: { listPage } } : {});
  };

  const actions = useAreaActions({
    onChanged: (next) => loaded.set({ ...(area as Area), ...next }),
    onDeleted: () => {
      dropDraft();
      setDiscarded(true);
      void navigate(AREA_LIST_PATH);
    },
  });

  const warnings = useMemo(() => shapeWarnings(editor.shapes, city ? { lat: city.center.lat, lng: city.center.lng } : null), [editor.shapes, city]);
  // 报价区域超出运营区域（M8-20，只提醒、不拦保存）：按画面上的图形和选的用途、业务类型现算；别的区域还没取到时用接口给的（只对已保存的样子）
  const siblingItems = siblings.state.data?.items ?? null;
  const outside = useMemo(() => {
    if (siblingItems === null || hasBlockingProblems(editor.shapes)) return null;
    const others = siblingItems.filter((item) => item.id !== area?.id).map((item) => ({ id: item.id, bizType: item.biz_type, role: roleOf(item), active: item.status === "active", polygons: item.polygons.map((polygon) => ({ kind: polygon.kind, ring: areaRing(polygon.geometry) })) }));
    const current = { id: area?.id ?? "editing", bizType, role, active: area?.status !== "disabled", polygons: editor.shapes.map((shape) => ({ kind: shape.kind, ring: shapeRing(shape) })) };
    return editingOutside(current, others);
  }, [siblingItems, editor.shapes, bizType, role, area?.id, area?.status]);
  // 用到这个区域的包车商品里的三层重叠（M9P-13，#247 审查建议）：按画面上的图形现算，只提醒、不拦保存
  const layerItems = layers.state.data?.items ?? null;
  const charterOverlaps = useMemo(() => {
    if (siblingItems === null || layerItems === null || area === null || hasBlockingProblems(editor.shapes)) return [];
    const others = siblingItems.map((item) => ({ id: item.id, bizType: item.biz_type, role: roleOf(item), active: item.status === "active", polygons: item.polygons.map((polygon) => ({ kind: polygon.kind, ring: areaRing(polygon.geometry) })) }));
    return editingOverlaps({ id: area.id, bizType, role, active: area.status !== "disabled", polygons: editor.shapes.map((shape) => ({ kind: shape.kind, ring: shapeRing(shape) })) }, others, layerItems);
  }, [siblingItems, layerItems, editor.shapes, area?.id, area?.status, bizType, role]);
  const unchangedForServer = !shapesDirty && role === initial.role && bizType === initial.bizType;
  const outsideM2 = outside !== null ? ([...outside.byArea.values()][0] ?? 0) : unchangedForServer ? (area?.outside_operating_m2 ?? 0) : 0;
  const overall = useMemo(() => areaProblems(editor.shapes), [editor.shapes]);

  // 提交时要改的地方：城市 → 名称 → 图形（按列表从上到下）
  const problems: Problem[] = [];
  if (mode === "new" && cityId === null) problems.push({ target: { field: "city" }, text: tx("城市：请选择城市", "City: choose a city") });
  if (!INPUT_LANGUAGES.some(({ key }) => hasVisibleText(name[key] ?? ""))) problems.push({ target: { field: "name" }, text: tx("名称：请至少填一种语言的名称", "Name: enter a name in at least one language") });
  const longNames = INPUT_LANGUAGES.filter(({ key }) => (name[key] ?? "").trim().length > AREA_LIMITS.maxNameLength);
  for (const language of longNames) problems.push({ target: { field: "name" }, text: tx(`名称：${language.label}名称最多 ${AREA_LIMITS.maxNameLength} 个字`, `Name: names can have at most ${AREA_LIMITS.maxNameLength} characters (${language.key})`) });
  for (const problem of overall) problems.push({ target: { field: "polygons" }, text: areaProblemText(problem.reason, problem as Record<string, unknown>) ?? "" });
  for (const shape of editor.shapes) for (const problem of shapeProblems(shape)) problems.push({ target: { shape: shape.key }, text: tx(`${shapeName(shape)}：${shapeProblemText(problem)}`, `${shapeName(shape, "en")}: ${shapeProblemText(problem, "en")}`) });

  const jump = (target: Problem["target"]): void => {
    if ("shape" in target) {
      dispatch({ type: "select", key: target.shape });
      requestAnimationFrame(() => {
        const node = rootRef.current?.querySelector<HTMLElement>(`[data-shape="${target.shape}"]`);
        (node?.querySelector<HTMLElement>("input") ?? node?.querySelector<HTMLElement>("button"))?.focus();
        node?.scrollIntoView?.({ block: "center" });
      });
      return;
    }
    const node = rootRef.current?.querySelector<HTMLElement>(`[data-field="${target.field}"]`);
    (node?.querySelector<HTMLElement>("input") ?? node?.querySelector<HTMLElement>("button"))?.focus();
    node?.scrollIntoView?.({ block: "center" });
  };

  const fail = (err: unknown): void => {
    if (handleAuthFailure(err)) return;
    if (err instanceof NetworkError) return setNotice({ kind: "danger", text: tx(`网络连接失败，请检查网络后重试。${PRESERVED}`, `Network connection failed. Check your network and try again.${PRESERVED_EN}`) });
    if (!(err instanceof ApiError)) return setNotice({ kind: "danger", text: tx(`系统暂时无法保存，请稍后再试。${PRESERVED}`, `The system could not save right now. Please try again later.${PRESERVED_EN}`) });
    switch (err.code) {
      case "VALIDATION_FAILED": {
        const issues = Array.isArray(err.details["issues"]) ? (err.details["issues"] as { path?: unknown; message?: unknown; reason?: unknown; detail?: unknown }[]) : [];
        const fields: Record<string, string[]> = {};
        const byShape: Record<string, string[]> = {};
        let unplaced = 0;
        for (const issue of issues) {
          const path = typeof issue.path === "string" ? issue.path : "";
          const reason = typeof issue.reason === "string" ? issue.reason : "";
          const detail = typeof issue.detail === "object" && issue.detail !== null ? (issue.detail as Record<string, unknown>) : {};
          const fallback = lang === "en" ? "This item doesn’t meet the requirements. Check it and try again" : typeof issue.message === "string" && /[一-鿿]/.test(issue.message) ? issue.message : "这一项不符合要求，请检查后重试";
          const polygon = /^\/polygons\/(\d+)/.exec(path);
          const shape = polygon ? editor.shapes[Number(polygon[1])] : undefined;
          if (shape) byShape[shape.key] = [...(byShape[shape.key] ?? []), ringProblemText(reason, detail, lang) ?? fallback];
          else if (path === "/polygons") fields["polygons"] = [...(fields["polygons"] ?? []), areaProblemText(reason, detail, lang) ?? fallback];
          else if (path.startsWith("/name")) fields["name"] = [...(fields["name"] ?? []), fallback];
          else if (path === "/city_id") fields["city"] = [...(fields["city"] ?? []), fallback];
          else if (path === "/biz_type") fields["bizType"] = [...(fields["bizType"] ?? []), fallback];
          else if (path === "/role") fields["role"] = [...(fields["role"] ?? []), fallback];
          else unplaced += 1;
        }
        setFieldErrors(fields);
        setServerShapeProblems(byShape);
        const firstShape = Object.keys(byShape)[0];
        const firstField = Object.keys(fields)[0];
        if (firstField !== undefined) jump({ field: firstField });
        else if (firstShape !== undefined) jump({ shape: firstShape });
        if (unplaced > 0 || (firstField === undefined && firstShape === undefined)) setNotice({ kind: "danger", text: tx("提交的内容不符合要求，请检查后重试。", "What you submitted doesn’t meet the requirements. Check it and try again.") });
        return;
      }
      case "BAD_REQUEST":
        return setNotice({ kind: "danger", text: tx("提交的内容不符合要求，请检查后重试。", "What you submitted doesn’t meet the requirements. Check it and try again.") });
      case "AREA_NAME_TAKEN":
        setFieldErrors({ name: [tx(`${cityName === "" ? "这个城市" : cityName}已经有同名的区域了，请换一个名称。`, `${cityName === "" ? "This city" : cityName} already has an area with this name. Choose another name.`)] });
        return jump({ field: "name" });
      case "VERSION_CONFLICT":
        setConflict(true);
        return setNotice({
          kind: "warning",
          title: tx("这个区域刚被别人修改过，你的修改还没有保存。", "Someone else just changed this area; your changes have not been saved."),
          text: tx("两边的修改不能自动合并。你可以先把自己画的图形复制出来，再载入最新内容，然后把要保留的部分粘贴回去。", "The two sets of changes can’t be merged automatically. Copy out your shapes first, load the latest content, then paste back what you want to keep."),
          action: (
            <>
              <Button
                size="sm"
                onClick={() => copier.copy(shapesToGeoJson(latestShapes.current))}
              >
                {tx("复制我画的图形", "Copy my shapes")}
              </Button>
              <Button size="sm" onClick={loaded.reload}>
                {tx("载入最新内容", "Load latest content")}
              </Button>
            </>
          ),
        });
      case "CONCURRENT_UPDATE":
        return setNotice({ kind: "warning", text: tx("同时有其他人在修改相关的数据，这次没有保存成功。请再点一次保存。", "Someone else was changing related data at the same time, so this save didn’t go through. Click Save again.") });
      case "AREA_IN_USE":
        // 改成运营区域，但有商品把它当报价区域用着（M8-20）
        setFieldErrors({ role: [roleInUseText(err.details)] });
        return jump({ field: "role" });
      case "PRICING_AREA_OUTSIDE_OPERATING": {
        const said = outsideRejectedText("save");
        return setNotice({ kind: "danger", title: said.title, text: `${said.text}${PRESERVED}`, outside: readOutsideImpacts(err.details) });
      }
      case "IDEMPOTENCY_KEY_REUSED":
        return setNotice({ kind: "warning", text: tx("这次保存和刚才那一次撞在了一起。请刷新页面后重试。", "This save collided with the previous one. Refresh the page and try again.") });
      case "MASTER_DATA_NOT_READY":
        cities.reload();
        setFieldErrors({ city: [tx("这个城市已经被平台停用，不能在它下面新增区域。请换一个城市。", "This city has been disabled by the platform, so new areas can’t be added under it. Choose another city.")] });
        return jump({ field: "city" });
      case "FIELD_LOCKED":
        if (Array.isArray(err.details["fields"]) && (err.details["fields"] as unknown[]).includes("biz_type")) {
          setBizType(initial.bizType);
          setBizLocked(true);
          setFieldErrors({ bizType: [tx("已有商品在用这个区域，不能改业务类型。", "Products already use this area, so its business type can’t be changed.")] });
          return jump({ field: "bizType" });
        }
        return setNotice({ kind: "danger", text: tx("城市创建后不能修改。请刷新页面后重试。", "The city can’t be changed after creation. Refresh the page and try again.") });
      default:
        if (err.status === 403) {
          setBlocked(tx("没有修改权限", "No permission to change"));
          return setNotice({ kind: "danger", text: lang === "en" ? AREA_FORBIDDEN_TEXT_EN : AREA_FORBIDDEN_TEXT });
        }
        if (err.status === 404) {
          setBlocked(tx("这个区域已经不存在", "This area no longer exists"));
          return setNotice({ kind: "danger", text: tx("找不到这个区域，它可能已被别人删除。你画的图形还在：可以在每一块的「更多」里复制坐标，再新增一个区域粘贴进去。", "This area was not found; someone may have deleted it. Your shapes are still here: copy coordinates from each shape’s “More” menu, then create a new area and paste them in.") });
        }
        return setNotice({ kind: "danger", text: tx(`系统暂时无法保存，请稍后再试。${PRESERVED}`, `The system could not save right now. Please try again later.${PRESERVED_EN}`) });
    }
  };

  /**
   * 新增。上一次其实已经建成、只是应答没收到时，后端会说这个幂等键用过了（带着建成的那一条的编号）：
   * 把现在的内容存成对那一条的修改；那一条已经不在了，就换一个键重新新增。用户不用刷新，图形不会丢。
   */
  const createOrAdopt = async (body: AreaCreate): Promise<Area> => {
    try {
      return await createArea(token, body, idempotencyKey);
    } catch (err) {
      const created = err instanceof ApiError && err.code === "IDEMPOTENCY_KEY_REUSED" ? err.details["created"] : null;
      const createdId = typeof created === "object" && created !== null ? (created as { id?: unknown }).id : null;
      if (typeof createdId !== "string") throw err;
      let existing: Area;
      try {
        existing = await getArea(token, createdId);
      } catch (inner) {
        if (!(inner instanceof ApiError) || inner.status !== 404) throw inner;
        const fresh = crypto.randomUUID();
        setIdempotencyKey(fresh);
        return createArea(token, body, fresh);
      }
      return updateArea(token, existing.id, existing.version, { name: body.name, biz_type: body.biz_type, ...(body.role !== undefined ? { role: body.role } : {}), polygons: body.polygons });
    }
  };

  const save = async (event?: FormEvent, confirmed = false): Promise<void> => {
    event?.preventDefault();
    if (submitting || conflict || blocked !== null) return;
    setAttempted(true);
    setFieldErrors({});
    setServerShapeProblems({});
    const first = problems[0];
    if (first) return jump(first.target);
    if (mode === "edit" && !dirty) return goBack();
    // 改了图形、而这个区域正被已上架的商品使用：先确认（报价范围会跟着变）
    if (!confirmed && shapesDirty && publishedUsers > 0) return setConfirmingShapes(true);
    setConfirmingShapes(false);
    // 保存之前先把草稿写好：登录过期被送去登录页时，回来还能恢复
    flushDraft();
    setNotice(null);
    setSubmitting(true);
    try {
      const body = { name: cleanLocalized(name), biz_type: bizType, role, polygons: toPolygonInputs(editor.shapes) };
      const saved: AreaSaved = mode === "edit" && area ? await updateArea(token, area.id, area.version, body) : await createOrAdopt({ city_id: cityId ?? "", ...body });
      toast(mode === "edit" ? tx(`已保存「${shortName(displayName(saved.name).text)}」`, `Saved “${shortName(displayName(saved.name, lang).text)}”`) : tx(`已新增区域「${shortName(displayName(saved.name).text)}」`, `Created area “${shortName(displayName(saved.name, lang).text)}”`));
      dropDraft();
      const overlapsAfter = saved.charter_layer_overlaps ?? [];
      if (mode === "edit" && overlapsAfter.length > 0) {
        // 改了图形、用到它的包车商品里有三层重叠（后端算的）：留在这一页，换成保存后的内容，列出来（只提醒，已经保存了）
        dispatch({ type: "load", polygons: saved.polygons });
        setInitial({ name: saved.name, bizType: saved.biz_type, role: roleOf(saved), shapes: editorReducer(EMPTY_EDITOR, { type: "load", polygons: saved.polygons }).shapes });
        setAdopted(`${saved.id}:${saved.version}`);
        loaded.set(saved);
        siblings.reload();
        setNotice({
          kind: "warning",
          title: tx(`已保存。用到这个区域的包车商品里有 ${overlapsAfter.length} 处三层区域重叠`, `Saved. Charter products using this area have ${overlapsAfter.length} overlap(s) between area layers`),
          text: tx("报价时一个点只能有一个答案：同一层的区域、基础价区域和上下车加价区域都不能重叠。可以用「从本区域减去另一个区域」切掉重叠的部分，再保存一次。", "A point can have only one price: same-layer areas, and base price areas with pickup/drop-off surcharge areas, must not overlap. Use “Subtract another area from this one” to cut away the overlap, then save again."),
          lines: overlapsAfter.map((entry) => overlapLine({ productLabel: productLabel({ title: entry.product_title, category: "charter", code: entry.product_code }), otherName: displayName(entry.other_area_name).text, layer: entry.layer, areaM2: entry.overlap_km2 * 1_000_000 })),
        });
        return;
      }
      setDiscarded(true);
      goBack();
    } catch (err) {
      fail(err);
    } finally {
      setSubmitting(false);
    }
  };

  const trail = [{ label: tx("商品配置", "Product setup") }, { label: tx("区域", "Areas"), to: AREA_LIST_PATH }];
  const shell = (content: ReactNode, header: { action?: ReactNode; meta?: ReactNode } = {}): ReactNode => (
    <AppShell pageName={pageTitle} trail={trail}>
      <Page title={pageTitle} {...(shown ? { titleLang: shown.lang } : {})} width="content" {...header}>
        {content}
      </Page>
    </AppShell>
  );
  const forbidden = <StateBlock tone="neutral" title={tx("你没有权限查看这里", "You don't have access to this page")} description={tx("需要的话，请联系你们的管理员开通。", "Ask your administrator for access if needed.")} />;
  const backButton = (
    <LinkButton variant="primary" to={AREA_LIST_PATH}>
      {tx("回到区域列表", "Back to area list")}
    </LinkButton>
  );
  if (account.status === "ready" && (!canRead || (mode === "new" && !canManage))) return shell(forbidden);
  if (!validId || loaded.state.status === "not-found") return shell(<StateBlock tone="neutral" title={tx("找不到这个区域", "Area not found")} description={tx("它可能已被删除，或链接有误。", "It may have been deleted, or the link is wrong.")} action={backButton} />);
  if (loaded.state.status === "forbidden") return shell(forbidden);
  if (mode === "edit" && area === null && loaded.state.status === "error") {
    return shell(
      <section className="card">
        <StateBlock
          title={tx("加载失败", "Could not load")}
          description={tx("请检查网络后重试。", "Check your network and try again.")}
          action={
            <Button variant="secondary" onClick={loaded.reload}>
              {tx("重试", "Try again")}
            </Button>
          }
        />
      </section>,
    );
  }
  if (account.status !== "ready" || (mode === "edit" && (area === null || adopted === null))) {
    return shell(
      <section className="card">
        <Skeleton lines={["control", "control", "long", "medium"]} />
      </section>,
    );
  }

  const siblingNames = new Map((siblingItems ?? []).map((item) => [item.id, displayName(item.name).text]));
  const roleChangeBlocked = mode === "edit" && usedBy > 0 && role === "operating" && initial.role !== "operating";
  const tiles = mapConfig.state.data?.tiles ?? null;
  const mapUsable = tiles !== null && !mapBroken;
  const full = editor.shapes.length >= AREA_LIMITS.maxPolygons;
  const canDraw = !readOnly && !submitting && city !== null && !full;
  const nameErrors = [...(fieldErrors["name"] ?? []), ...(attempted ? problems.filter((problem) => "field" in problem.target && problem.target.field === "name").map((problem) => problem.text.replace(/^(名称：|Name: )/, "")) : [])];
  const blockingCount = problems.length;
  const header =
    mode === "edit" && area
      ? {
          meta: (
            <>
              <StatusBadge {...masterStatusBadge(area.status, lang)} />
              <span>{displayName(area.city.name, lang).text}</span>
              <span>{tx(`最近修改 ${formatLocalDateTime(area.updated_at)}`, `Last modified ${formatLocalDateTime(area.updated_at)}`)}</span>
            </>
          ),
          ...(canManage
            ? {
                action: (
                  <Dropdown buttonClassName="button button--secondary button--md" buttonContent={tx("更多", "More")} label={tx(`${pageTitle} 的更多操作`, `More actions for ${pageTitle}`)} align="end">
                    <AreaMoreItems area={area} actions={actions} />
                  </Dropdown>
                ),
              }
            : {}),
        }
      : {};

  return shell(
    <div ref={rootRef} className="area-editor">
      {actions.notice}
      {readOnly && <Alert kind="info">{tx("你可以查看区域，但不能修改。需要修改的话，请联系你们的管理员开通。", "You can view areas but not change them. Ask your administrator for access if you need to.")}</Alert>}
      <div role="alert">
        {attempted && blockingCount > 0 && (
          <Alert kind="danger">
            <strong className="alert__title">{tx(`有 ${blockingCount} 处需要修改`, `${blockingCount} issue(s) to fix`)}</strong>
            <span className="error-summary__list">
              {problems.map((problem, index) => (
                <button key={index} type="button" className="link error-summary__item" onClick={() => jump(problem.target)}>
                  {problem.text}
                </button>
              ))}
            </span>
          </Alert>
        )}
        {notice && (notice.kind === "danger" || notice.kind === "warning") && (
          <Alert kind={notice.kind}>
            {notice.title && <strong className="alert__title">{notice.title}</strong>}
            <span>{notice.text}</span>
            {notice.outside && <OutsideImpacts impacts={notice.outside} knownNames={siblingNames} />}
            {notice.lines && (
              <ul className="area-editor__overlap-list" data-saved-overlaps="">
                {notice.lines.map((line) => (
                  <li key={line}>{line}</li>
                ))}
              </ul>
            )}
            {notice.action && <span className="alert__actions">{notice.action}</span>}
          </Alert>
        )}
      </div>
      <div role="status">{notice && notice.kind === "info" && <Alert kind="info">{notice.text}</Alert>}</div>
      {mode === "edit" && area?.shared_source && (area.shared_source.latest_shape_version ?? 0) > area.shared_source.shape_version && (
        <div role="status">
          <Alert kind="info">
            <strong className="alert__title">{tx("共享库里这个区域有新版本的形状", "A newer shape of this area is in the shared library")}</strong>
            <span>{tx(`你引用的是第 ${area.shared_source.shape_version} 版，库里现在是第 ${area.shared_source.latest_shape_version} 版。切换后你的形状换成新的（名称、业务类型、用途不变，会做和保存一样的检查）；不切换就保持现在的形状。`, `You use version ${area.shared_source.shape_version}; the library now has version ${area.shared_source.latest_shape_version}. Switching replaces your shape with the new one (name, business type and purpose stay the same, with the same checks as saving); otherwise your current shape stays.`)}</span>
            {!readOnly && (
              <span className="alert__actions">
                <Button size="sm" loading={syncing} loadingText={tx("切换中…", "Switching…")} onClick={() => void syncShared()}>
                  {tx("切换到新版本", "Switch to new version")}
                </Button>
              </span>
            )}
          </Alert>
        </div>
      )}
      {mode === "edit" && area?.shared_source && area.shared_source.latest_shape_version === null && (
        <p className="field__hint">{tx("这个区域引用自共享库；来源已不在库里，你的区域照常可用。", "This area came from the shared library; the source is no longer there, but your area works as usual.")}</p>
      )}
      {mode === "new" && similar.length > 0 && (
        <div role="status">
          <Alert kind="info">
            <strong className="alert__title">{tx("共享库里已有相似的区域", "Similar areas already exist in the shared library")}</strong>
            <span>{tx("可以直接引用，不用自己画；引用后是你自己的区域，还能再改。", "You can use one directly instead of drawing; it becomes your own area and you can still edit it.")}</span>
            <span className="alert__actions">
              {similar.map((item) => (
                <Button key={item.id} size="sm" onClick={() => setSharingPick(item)}>
                  {tx(`引用「${displayName(item.name).text}」${item.reasons.includes("name") ? "（同名）" : "（范围重叠）"}`, `Use “${displayName(item.name, lang).text}”${item.reasons.includes("name") ? " (same name)" : " (overlapping)"}`)}
                </Button>
              ))}
            </span>
          </Alert>
        </div>
      )}
      {mode === "new" && (
        <SharedAreaDialog
          open={sharingPick !== null}
          cities={cities.state.data}
          citiesFailed={cities.state.status === "error"}
          initial={{ cityId: cityId ?? "", picked: sharingPick }}
          onClose={() => setSharingPick(null)}
          onCreated={(created) => {
            setSharingPick(null);
            // 改用引用的区域：这张没保存的新建页不要了，不留草稿
            dropDraft();
            setDiscarded(true);
            void navigate(areaEditPath(created.id), { state: location.state });
          }}
        />
      )}
      {foundDraft !== null && (
        <div role="status">
          <Alert kind="info">
            <strong className="alert__title">{tx(`有一份上次没保存的修改（${draftTimeText(foundDraft.savedAt)}）。`, `There are unsaved changes from last time (${draftTimeText(foundDraft.savedAt)}).`)}</strong>
            <span>{tx("恢复后可以接着改、再保存；不要了就丢弃。决定之前，现在的修改不会另存草稿。", "Restore to continue editing and save; discard it if you don't need it. Until you decide, current changes are not saved as a draft.")}</span>
            <span className="alert__actions">
              <Button size="sm" onClick={restoreDraft}>
                {tx("恢复", "Restore")}
              </Button>
              <Button
                size="sm"
                variant="text"
                onClick={() => {
                  if (owner !== null) clearAreaDraft(owner, draftArea);
                  setDraftDecided(true);
                }}
              >
                {tx("丢弃", "Discard")}
              </Button>
            </span>
          </Alert>
        </div>
      )}
      <div className={mode === "edit" ? "area-editor__layout area-editor__layout--usage" : "area-editor__layout"}>
        <section className="card area-editor__basic" aria-labelledby="area-basic-title">
          <h2 className="card__title" id="area-basic-title">
            {tx("基本信息", "Basics")}
          </h2>
          <form className="form" noValidate onSubmit={(event) => void save(event)}>
            <div data-field="city">
              {mode === "edit" || readOnly ? (
                <StaticField label={tx("城市", "City")} hint={tx("创建后不能修改。要换城市，请新增一个区域。", "Can't be changed after creation. To use another city, create a new area.")}>
                  {city ? `${cityName}（${city.code}）` : "—"}
                </StaticField>
              ) : (
                <Combobox
                  label={tx("城市", "City")}
                  required
                  options={(cities.state.data ?? []).map((entry) => ({ value: entry.id, label: displayName(entry.name).text, detail: entry.code, keywords: `${Object.values(entry.name).join(" ")} ${countryLabel(entry.country_code)}` }))}
                  value={cityId}
                  placeholder={tx("输入城市名称或编码查找", "Type a city name or code to search")}
                  emptyText={tx("平台还没有启用中的城市", "The platform has no active cities yet")}
                  loading={cities.state.data === null && cities.state.status === "loading"}
                  loadFailed={cities.state.data === null && cities.state.status === "error"}
                  errors={[...(fieldErrors["city"] ?? []), ...(attempted && cityId === null ? [tx("请选择城市", "Choose a city")] : [])]}
                  hint={tx("区域属于一个城市，创建后不能修改。", "An area belongs to one city, which can't be changed after creation.")}
                  onChange={(next) => {
                    setCityId(next);
                    setFieldErrors(({ city: _city, ...rest }) => rest);
                  }}
                />
              )}
            </div>
            <div data-field="name">
              <LocalizedInput
                legend={tx("名称", "Name")}
                required
                readOnly={readOnly}
                busy={submitting}
                value={name}
                errors={nameErrors}
                hint={tx("给自己人看的名字，建商品时按它来选区域。例如「东京 23 区」「成田机场周边」。", "An internal name used to pick the area when creating products, e.g. “Tokyo 23 wards”, “Around Narita Airport”.")}
                onChange={(next) => {
                  setName(next);
                  setFieldErrors(({ name: _name, ...rest }) => rest);
                }}
              />
            </div>
            <div data-field="bizType">
{usedBy > 0 || bizLocked ? (
                <div className="field">
                  <span className="field__label">{tx("业务类型", "Business type")}</span>
                  <p className="field__static">{bizTypeName(bizType, lang)}</p>
                  <FieldErrors id="biz-type-error" errors={fieldErrors["bizType"] ?? []} />
                  <p className="field__hint">
                    {usedBy > 0 ? tx(`已有 ${usedBy} 个商品在用这个区域，不能改业务类型。`, `${usedBy} product(s) already use this area, so its business type can’t be changed.`) : tx("已有商品在用这个区域，不能改业务类型。", "Products already use this area, so its business type can’t be changed.")}
                    {area && canSeeProducts && (
                      <>
                        {" "}
                        <Link className="link" to={`${PRODUCT_LIST_PATH}?area=${area.id}`}>
                          {tx("查看这些商品", "View these products")}
                        </Link>
                      </>
                    )}
                  </p>
                </div>
              ) : (
                <RadioGroup<AreaBizType> legend={tx("业务类型", "Business type")} name="biz-type" required readOnly={readOnly} disabled={submitting} options={lang === "en" ? BIZ_OPTIONS_EN : BIZ_OPTIONS} value={bizType} errors={fieldErrors["bizType"] ?? []} hint={tx("建商品时，只能选到业务类型和商品品类相同的区域，或「通用」的区域。不管哪一类，上车点或下车点只要落在禁行区，就不报价。", "When creating products, only areas with the same business type as the product category, or “General” areas, can be selected. In any case, no quote is given if the pickup or drop-off falls in an excluded zone.")} onChange={setBizType} />
              )}
            </div>
            <div data-field="role">
              <RadioGroup<AreaRole>
                legend={tx("用途", "Purpose")}
                name="area-role"
                required
                readOnly={readOnly}
                disabled={submitting}
                options={areaRoleOptions(lang)}
                value={role}
                errors={fieldErrors["role"] ?? []}
                hint={areaRoleFieldHint(lang)}
                onChange={(next) => {
                  setRole(next);
                  setFieldErrors(({ role: _role, ...rest }) => rest);
                }}
              />
              {roleChangeBlocked && (
                <p className="field__hint field__hint--warning">
                  {tx(`已有 ${usedBy} 个商品勾选了这个区域。运营区域不带价格，改成运营区域前要先在这些商品里换掉它，否则保存不了。`, `${usedBy} product(s) selected this area. Operating areas carry no price, so replace it in those products before changing it to an operating area, or it can’t be saved.`)}
                  {area && canSeeProducts && (
                    <>
                      {" "}
                      <Link className="link" to={`${PRODUCT_LIST_PATH}?area=${area.id}`}>
                        {tx("查看这些商品", "View these products")}
                      </Link>
                    </>
                  )}
                </p>
              )}
              {outsideM2 > 0 && (
                <div role="status" data-outside-warning="">
                  <Alert kind="warning">
                    <strong className="alert__title">{`${outsideText(outsideM2, lang)}${tx("。", ".")}`}</strong>
                    <span>{mapUsable ? tx("地图上用警告色斜线标出了这部分。", "This part is hatched in the warning color on the map. ") : ""}{tx("只是提醒，可以保存。要在那里报价，请把运营区域画大一些，或新增一个覆盖它的运营区域。", "This is only a reminder; you can save. To quote there, draw the operating area larger or add an operating area covering it.")}</span>
                  </Alert>
                </div>
              )}
            </div>
          </form>
        </section>

        {mode === "edit" && area && (
          <AreaUsage
            areaId={area.id}
            products={layerItems}
            loadFailed={layers.state.data === null && layers.state.status === "error"}
            onRetry={layers.reload}
            canSeeProducts={canSeeProducts}
            overlaps={charterOverlaps.map((entry) => ({
              key: `${entry.product.product_id}:${entry.otherAreaId}:${entry.layer}`,
              text: overlapLine({ productLabel: productLabel(entry.product), otherName: siblingNames.get(entry.otherAreaId) ?? "", layer: entry.layer, areaM2: entry.areaM2 }),
            }))}
          />
        )}

        <div className="area-editor__map">
          {!readOnly && (
            <div className="draw-bar" role="toolbar" aria-label={tx("绘制工具", "Drawing tools")}>
              <div className="draw-bar__tools">
                <Button size="sm" aria-pressed={tool === "select"} onClick={() => setTool("select")}>
                  {tx("选择", "Select")}
                </Button>
                <Button size="sm" aria-pressed={tool === "polygon"} disabled={!canDraw || !mapUsable} onClick={() => setTool("polygon")}>
                  {tx("画多边形", "Draw polygon")}
                </Button>
                <Button size="sm" aria-pressed={tool === "circle"} disabled={!canDraw || !mapUsable} onClick={() => setTool("circle")}>
                  {tx("画圆", "Draw circle")}
                </Button>
                <Button size="sm" disabled={readOnly || submitting || full} onClick={() => setPaste({ kind: newKind })}>
                  {tx("粘贴坐标", "Paste coordinates")}
                </Button>
                <Button size="sm" disabled={readOnly || submitting || !editor.shapes.some((shape) => shape.kind === "operate")} onClick={() => setSubtracting(true)}>
                  {tx("从本区域减去另一个区域", "Subtract another area from this one")}
                </Button>
              </div>
              <fieldset className="draw-bar__kind">
                <legend className="visually-hidden">{tx("新图形是", "New shape is")}</legend>
                <span aria-hidden="true">{tx("新图形是", "New shape is")}</span>
                {(lang === "en" ? KIND_OPTIONS_EN : KIND_OPTIONS).map((option) => (
                  <label key={option.value} className="choice">
                    <input type="radio" name="new-kind" value={option.value} checked={newKind === option.value} onChange={() => setNewKind(option.value)} />
                    <Swatch kind={option.value} />
                    <span className="choice__text">{option.label}</span>
                  </label>
                ))}
              </fieldset>
              <div className="draw-bar__tools">
                <Button size="sm" disabled={editor.past.length === 0 || submitting} onClick={() => dispatch({ type: "undo" })}>
                  <Icon name="undo" />
                  {tx("撤销", "Undo")}
                </Button>
                <Button size="sm" disabled={editor.future.length === 0 || submitting} onClick={() => dispatch({ type: "redo" })}>
                  <Icon name="redo" />
                  {tx("重做", "Redo")}
                </Button>
              </div>
              {city === null && <p className="field__hint">{tx("请先选择城市", "Choose a city first")}</p>}
              {full && <p className="field__hint">{tx(`一个区域最多 ${AREA_LIMITS.maxPolygons} 块图形`, `An area can have at most ${AREA_LIMITS.maxPolygons} shapes`)}</p>}
            </div>
          )}
          {city === null ? (
            <p className="area-map-placeholder">{tx("先选城市，地图会移到那里。", "Choose a city first; the map will move there.")}</p>
          ) : mapConfig.state.status === "loading" && mapConfig.state.data === null ? (
            <p className="area-map-placeholder" role="status">
              {tx("正在加载地图…", "Loading map…")}
            </p>
          ) : mapUsable && tiles ? (
            <MapBoundary onBroken={() => setMapBroken(true)}>
              <Suspense fallback={null}>
                <AreaMap
                  tiles={tiles}
                  shapes={editor.shapes}
                  selected={editor.selected}
                  dispatch={dispatch}
                  readOnly={readOnly || submitting}
                  tool={tool}
                  newKind={newKind}
                  onToolDone={() => setTool("select")}
                  onProbe={(point) => setPicked({ ...point, at: Date.now() })}
                  probe={probe}
                  cityCenter={{ lat: city.center.lat, lng: city.center.lng }}
                  fitSignal={fitSignal}
                  outside={outside?.pieces ?? []}
                  role={role}
                />
              </Suspense>
            </MapBoundary>
          ) : (
            <p className="area-map-placeholder">{tiles === null && mapConfig.state.status === "ready" ? tx("这个环境没有配置地图底图。", "No base map is configured in this environment. ") : tx("地图没有加载出来。", "The map could not be loaded. ")}{tx("用「图形」里的坐标表、粘贴坐标和自测，可以完成全部操作。", "You can do everything with the coordinate table under “Shapes”, pasting coordinates and the test.")}</p>
          )}
        </div>

        <section className="card area-editor__shapes" aria-labelledby="area-shapes-title">
          <h2 className="card__title" id="area-shapes-title">
            {tx("图形", "Shapes")}
          </h2>
          <ShapeList
            state={editor}
            dispatch={dispatch}
            readOnly={readOnly}
            busy={submitting}
            attempted={attempted || (fieldErrors["polygons"]?.length ?? 0) > 0}
            cityName={cityName}
            warnings={warnings}
            serverProblems={serverShapeProblems}
            areaProblems={overall}
            onPaste={(kind, replaceKey) => {
              const target = editor.shapes.find((shape) => shape.key === replaceKey);
              setPaste(target ? { kind, replace: { key: target.key, name: shapeName(target) } } : { kind });
            }}
          />
          {(fieldErrors["polygons"] ?? []).map((message) => (
            <p key={message} className="field__error">
              {message}
            </p>
          ))}
        </section>

        <section className="card area-editor__probe" aria-labelledby="area-probe-title">
          <h2 className="card__title" id="area-probe-title">
            {tx("自测", "Test")}
          </h2>
          <SelfTest
            shapes={editor.shapes}
            areaId={area?.id ?? null}
            shapesDirty={shapesDirty || hasBlockingProblems(editor.shapes)}
            disabledArea={area?.status === "disabled"}
            mapAvailable={mapUsable && city !== null}
            picking={tool === "probe"}
            onTogglePick={() => setTool(tool === "probe" ? "select" : "probe")}
            picked={picked}
            result={probe}
            onResult={setProbe}
            onSelectShape={(key) => dispatch({ type: "select", key })}
          />
        </section>

        {!readOnly && (
          <div className="form-bar area-editor__bar">
            <span className="form-bar__note area-editor__summary">
              {tx(`营运区 ${editor.shapes.filter((shape) => shape.kind === "operate").length} 块 · 禁行区 ${editor.shapes.filter((shape) => shape.kind === "forbid").length} 块`, `${editor.shapes.filter((shape) => shape.kind === "operate").length} service zone(s) · ${editor.shapes.filter((shape) => shape.kind === "forbid").length} excluded zone(s)`)}
              {dirty ? tx(" · 有未保存的修改", " · Unsaved changes") : ""}
              {conflict ? tx(" · 请先载入最新内容", " · Load the latest content first") : ""}
              {blocked !== null ? ` · ${blocked}` : ""}
            </span>
            <Button variant="text" disabled={submitting} onClick={() => (dirty ? setLeaving("") : goBack())}>
              {tx("取消", "Cancel")}
            </Button>
            <Button variant="primary" disabled={conflict || blocked !== null} loading={submitting} loadingText={tx("保存中…", "Saving…")} onClick={() => void save()}>
              {tx("保存", "Save")}
            </Button>
          </div>
        )}
      </div>

      {/* 城市名称来自 GeoNames，按许可要注明来源（ADR 0014） */}
      <Attributions sources={placeSources(false)} />
      {readOnly && (
        <div>
          <LinkButton to={backTo}>{tx("回到列表", "Back to list")}</LinkButton>
        </div>
      )}
      {actions.dialog}
      {copier.dialog}
      {!readOnly && (
        <SubtractDialog
          open={subtracting}
          others={siblingItems === null ? null : siblingItems.filter((item) => item.id !== area?.id)}
          loadFailed={siblingItems === null && siblings.state.status === "error"}
          shapes={editor.shapes}
          onClose={() => setSubtracting(false)}
          onApply={(result, otherName) => {
            setSubtracting(false);
            dispatch({ type: "subtract", removeKeys: result.removeKeys, rings: result.rings });
            setFitSignal((value) => value + 1);
            toast(tx(`已从本区域减去「${shortName(otherName)}」，切掉${km2Text(result.removedM2)}。保存后生效`, `Subtracted “${shortName(otherName)}” from this area, cutting away ${km2Text(result.removedM2, "en")}. Takes effect when saved`));
          }}
        />
      )}
      {paste && (
        <PasteDialog
          request={paste}
          existingCount={editor.shapes.length}
          onClose={() => setPaste(null)}
          onSubmit={(kind, parsed, replaceKey) => {
            setPaste(null);
            if (replaceKey !== undefined) {
              const ring = parsed.polygons[0]?.outer ?? [];
              dispatch({ type: "replaceRing", key: replaceKey, ring });
              toast(tx("已替换", "Replaced"));
            } else {
              dispatch({ type: "addParsed", kind, parsed });
              const count = (parsed.polygons as readonly PastedPolygon[]).reduce((sum, polygon) => sum + 1 + ((polygon.kind ?? kind) === "operate" ? polygon.holes.length : 0), 0);
              toast(tx(`已添加 ${count} 块图形`, `Added ${count} shape(s)`));
            }
            setFitSignal((value) => value + 1);
          }}
        />
      )}
      <Dialog
        open={confirmingShapes}
        title={tx("保存对图形的修改？", "Save changes to shapes?")}
        onClose={() => setConfirmingShapes(false)}
        footer={
          <>
            <Button variant="secondary" data-autofocus onClick={() => setConfirmingShapes(false)}>
              {tx("取消", "Cancel")}
            </Button>
            <Button variant="primary" onClick={() => void save(undefined, true)}>
              {tx("保存", "Save")}
            </Button>
          </>
        }
      >
        <p>
          {tx("有 ", "")}<strong>{tx(`${publishedUsers} 个已上架的商品`, `${publishedUsers} listed product(s)`)}</strong>{tx("在用这个区域。保存后，这些商品的报价范围会跟着变，大约 1 分钟内生效。", " use this area. After saving, their quoting range changes too, within about 1 minute.")}
        </p>
        {area && canSeeProducts && (
          <p>
            <Link className="link" to={`${PRODUCT_LIST_PATH}?area=${area.id}&status=published`}>
              {tx("查看这些商品", "View these products")}
            </Link>
          </p>
        )}
      </Dialog>
      <Dialog
        open={leaving !== null}
        title={tx("有未保存的修改，确定离开吗？", "You have unsaved changes. Leave anyway?")}
        onClose={() => setLeaving(null)}
        footer={
          <>
            <Button variant="secondary" data-autofocus onClick={() => setLeaving(null)}>
              {tx("继续编辑", "Keep editing")}
            </Button>
            <Button
              variant="danger"
              onClick={() => {
                const to = leaving;
                setLeaving(null);
                dropDraft();
                setDiscarded(true);
                if (to === null || to === "") goBack();
                else void navigate(to);
              }}
            >
              {tx("离开", "Leave")}
            </Button>
          </>
        }
      >
        <p>{tx("离开后，这次画的图形和改的内容不会保存。", "If you leave, the shapes you drew and changes you made won't be saved.")}</p>
      </Dialog>
    </div>,
    header,
  );
}

/** 地图库自己出了错（初始化失败等）：换成没有地图的页面，别的部分照常可用。 */

class MapBoundary extends Component<{ children: ReactNode; onBroken(): void }, { broken: boolean }> {
  override state = { broken: false };

  static getDerivedStateFromError(): { broken: boolean } {
    return { broken: true };
  }

  override componentDidCatch(): void {
    this.props.onBroken();
  }

  override render(): ReactNode {
    return this.state.broken ? null : this.props.children;
  }
}
