/**
 * 运营后台「主数据 → 功能区域」新建 / 编辑（M12-08）：名称、类型、一块多边形（地图上画，或粘贴坐标），保存；已有的可以停用、启用。
 * 地图和画图沿用供应商区域编辑页的 `AreaMap` + `editorReducer`，只用「营运」这一种图形、只能有一块。
 * 这一步只画和存，不接报价、订单、地址搜索。
 */
import { Component, type FormEvent, type ReactNode, Suspense, lazy, useEffect, useId, useReducer, useState } from "react";
import { useNavigate, useParams } from "react-router";
import { FUNCTIONAL_AREA_KINDS, FUNCTIONAL_AREA_KIND_TEXTS, type FunctionalAreaKind, ShapeParseError } from "@nozomi/domain";
import { type MapConfig } from "../../api/areas.ts";
import { PLATFORM_MAP_CONFIG_PATH } from "../../api/area-map.ts";
import { ApiError, apiRequest } from "../../api/client.ts";
import { type FunctionalArea, createFunctionalArea, getFunctionalArea, setFunctionalAreaStatus, updateFunctionalArea } from "../../api/functional-areas.ts";
import { listMaster } from "../../api/master.ts";
import { usePortalSession } from "../../auth/PortalSession.tsx";
import { Alert } from "../../components/Alert.tsx";
import { AppShell, Page } from "../../components/AppShell.tsx";
import { Button, LinkButton } from "../../components/Button.tsx";
import { FieldErrors, SelectField } from "../../components/FormFields.tsx";
import { StateBlock } from "../../components/States.tsx";
import { StatusBadge } from "../../components/StatusBadge.tsx";
import { useToast } from "../../components/Toast.tsx";
import { EMPTY_EDITOR, type EditorShape, editorReducer, parsePastedShapes, shapeProblems, shapeRing } from "../../lib/area-editor.ts";
import { ringProblemText, shapeProblemText } from "../../lib/area-messages.ts";
import { functionalAreaText as t } from "../../lib/functional-area-texts.ts";
import { FUNCTIONAL_AREAS_PAGE_PATH, functionalAreaEditPath } from "../../lib/master-paths.ts";
import { formatLocalDateTime } from "../../lib/master-display.ts";
import { useDocumentTitle } from "../../lib/use-document-title.ts";
import { useLoad } from "../../lib/use-load.ts";
import { usePlatformCan } from "../../lib/use-master-access.ts";
import type { MapTool } from "../areas/AreaMap.tsx";

const AreaMap = lazy(() => import("../areas/AreaMap.tsx").then((module) => ({ default: module.AreaMap })));

/** 新建时地图先放在这里（东京站一带），可以用「地图移到机场」换地方；画好的图形载入后自动放进视野 */
const DEFAULT_CENTER = { lat: 35.6812, lng: 139.7671 };
const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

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

interface Errors {
  name: string[];
  shape: string[];
  form: string | null;
}
const NO_ERRORS: Errors = { name: [], shape: [], form: null };

/** 后端 400 的 `details.issues` → 名称、图形各自的说明 */
function serverErrors(err: unknown): Errors {
  if (!(err instanceof ApiError)) return { ...NO_ERRORS, form: String(err) };
  if (err.code === "VERSION_CONFLICT") return { ...NO_ERRORS, form: t("conflict") };
  const issues = Array.isArray(err.details["issues"]) ? (err.details["issues"] as { path?: string; reason?: string; message?: string; detail?: Record<string, unknown> }[]) : [];
  if (issues.length === 0) return { ...NO_ERRORS, form: err.message };
  const name = issues.filter((issue) => issue.path === "/name").map((issue) => issue.message ?? "");
  const shape = issues.filter((issue) => issue.path?.startsWith("/geometry")).map((issue) => (issue.reason === undefined ? null : ringProblemText(issue.reason, issue.detail ?? {})) ?? issue.message ?? "");
  const rest = issues.filter((issue) => issue.path !== "/name" && !issue.path?.startsWith("/geometry")).map((issue) => issue.message ?? "");
  return { name, shape, form: rest.length > 0 ? rest.join("；") : null };
}

/** 编辑器里的那一块图形 → 接口要的闭合 GeoJSON 多边形 */
function geometryOf(shape: EditorShape): { type: "Polygon"; coordinates: [number, number][][] } {
  const ring = shapeRing(shape).map((point): [number, number] => [point[0], point[1]]);
  const first = ring[0];
  return { type: "Polygon", coordinates: [first === undefined ? [] : [...ring, [first[0], first[1]]]] };
}

export function FunctionalAreaEditorPage() {
  const { id: idParam } = useParams();
  const isNew = idParam === undefined;
  const validId = isNew || UUID_PATTERN.test(idParam);
  const { portal, account, token } = usePortalSession();
  useDocumentTitle(`${isNew ? t("newTitle") : t("editTitle")} · NOZOMI ${portal.name}`);
  const canRead = usePlatformCan("master_data.read");
  const canManage = usePlatformCan("master_data.manage");
  const readOnly = !canManage;
  const toast = useToast();
  const navigate = useNavigate();
  const nameId = useId();

  const loaded = useLoad<FunctionalArea>(`functional-area:${idParam ?? "new"}`, canRead && !isNew && validId ? (authToken) => getFunctionalArea(authToken, idParam) : null);
  const mapConfig = useLoad<MapConfig>("platform-map-config", canRead ? (authToken) => apiRequest("GET", PLATFORM_MAP_CONFIG_PATH, { token: authToken }) : null);
  const [area, setArea] = useState<FunctionalArea | null>(null);
  const [name, setName] = useState("");
  const [kind, setKind] = useState<FunctionalAreaKind>("terminal");
  const [editor, dispatch] = useReducer(editorReducer, EMPTY_EDITOR);
  const [tool, setTool] = useState<MapTool>("select");
  const [fitSignal, setFitSignal] = useState(0);
  const [center, setCenter] = useState(DEFAULT_CENTER);
  const [centerCode, setCenterCode] = useState("");
  const [centerProblem, setCenterProblem] = useState<string | null>(null);
  const [paste, setPaste] = useState("");
  const [pasteProblem, setPasteProblem] = useState<string | null>(null);
  const [mapBroken, setMapBroken] = useState(false);
  const [errors, setErrors] = useState<Errors>(NO_ERRORS);
  const [submitting, setSubmitting] = useState(false);

  const apply = (next: FunctionalArea): void => {
    setArea(next);
    setName(next.name);
    setKind(next.kind);
    dispatch({ type: "load", polygons: [{ id: next.id, kind: "operate", seq: 1, label: null, source: "drawn", circle: null, geometry: next.geometry }] });
    setFitSignal((value) => value + 1);
  };
  useEffect(() => {
    if (loaded.state.status === "ready") apply(loaded.state.data);
  }, [loaded.state.status, loaded.state.data]);

  const shell = (content: ReactNode): ReactNode => (
    <AppShell pageName={isNew ? t("newTitle") : t("editTitle")} trail={[{ label: t("masterTrail") }, { label: t("title"), to: FUNCTIONAL_AREAS_PAGE_PATH }]}>
      <Page title={isNew ? t("newTitle") : (area?.name ?? t("editTitle"))} width="form" meta={area === null ? undefined : <StatusBadge tone={area.status === "active" ? "success" : "neutral"} label={area.status === "active" ? t("statusActive") : t("statusDisabled")} />}>
        {content}
      </Page>
    </AppShell>
  );
  if (account.status === "ready" && !canRead) return shell(<StateBlock tone="neutral" title={t("noPermissionTitle")} description={t("noPermissionDescription")} />);
  if (!validId || loaded.state.status === "not-found") return shell(<StateBlock tone="neutral" title={t("notFoundTitle")} action={<LinkButton to={FUNCTIONAL_AREAS_PAGE_PATH}>{t("back")}</LinkButton>} />);
  if (!isNew && area === null) return shell(<StateBlock tone="neutral" title={t("mapLoading")} />);

  const shape = editor.shapes[0] ?? null;
  const tiles = mapConfig.state.data?.tiles ?? null;
  const problems = shape === null ? [] : shapeProblems(shape).map((problem) => shapeProblemText(problem));

  const usePasted = (): void => {
    try {
      const parsed = parsePastedShapes(paste);
      const first = parsed.polygons[0];
      if (parsed.polygons.length !== 1 || first === undefined || first.holes.length > 0) throw new ShapeParseError({ reason: "NO_POLYGON" });
      dispatch({ type: "restore", shapes: [] });
      dispatch({ type: "addPolygon", kind: "operate", ring: first.outer, source: "pasted" });
      setPasteProblem(null);
      setFitSignal((value) => value + 1);
    } catch {
      setPasteProblem(t("pasteFailed"));
    }
  };

  const moveToAirport = async (): Promise<void> => {
    const code = centerCode.trim().toUpperCase();
    if (code === "") return;
    try {
      const page = await listMaster("places", token, { type: "airport", code, status: "all", limit: 1 });
      const found = page.items[0];
      if (found === undefined) {
        setCenterProblem(t("centerNotFound"));
        return;
      }
      setCenterProblem(null);
      setCenter({ lat: found.location.lat, lng: found.location.lng });
    } catch {
      setCenterProblem(t("centerNotFound"));
    }
  };

  const submit = async (event: FormEvent): Promise<void> => {
    event.preventDefault();
    if (shape === null) {
      setErrors({ ...NO_ERRORS, shape: [t("needShape")] });
      return;
    }
    if (problems.length > 0) {
      setErrors({ ...NO_ERRORS, shape: problems });
      return;
    }
    setSubmitting(true);
    setErrors(NO_ERRORS);
    try {
      const body = { name: name.trim(), kind, geometry: geometryOf(shape) };
      if (area === null) {
        const created = await createFunctionalArea(token, body);
        toast(t("created"));
        navigate(functionalAreaEditPath(created.id), { replace: true });
      } else {
        apply(await updateFunctionalArea(token, area.id, area.version, body));
        toast(t("saved"));
      }
    } catch (err) {
      setErrors(serverErrors(err));
    } finally {
      setSubmitting(false);
    }
  };

  const toggle = async (): Promise<void> => {
    if (area === null) return;
    setSubmitting(true);
    try {
      const next = await setFunctionalAreaStatus(token, area.id, area.status === "active" ? "disable" : "enable");
      apply(next);
      toast(next.status === "active" ? t("enabledDone") : t("disabledDone"));
    } catch (err) {
      setErrors(serverErrors(err));
    } finally {
      setSubmitting(false);
    }
  };

  return shell(
    <form className="card form-card" onSubmit={submit} noValidate>
      <p className="page-intro">{t("intro")}</p>
      {readOnly && <Alert kind="info">{t("readonlyHint")}</Alert>}
      {errors.form !== null && <Alert kind="danger">{errors.form}</Alert>}
      <div className="field">
        <label className="field__label" htmlFor={nameId}>
          {t("nameLabel")}
        </label>
        <input id={nameId} className="input" value={name} maxLength={100} readOnly={readOnly} aria-invalid={errors.name.length > 0 || undefined} aria-describedby={errors.name.length > 0 ? `${nameId}-error` : undefined} onChange={(event) => setName(event.target.value)} />
        <FieldErrors id={`${nameId}-error`} errors={errors.name} />
      </div>
      <SelectField label={t("kindLabel")} value={kind} options={FUNCTIONAL_AREA_KINDS.map((value) => ({ value, label: FUNCTIONAL_AREA_KIND_TEXTS[value] }))} onChange={(value) => !readOnly && setKind(value)} />

      <section aria-labelledby={`${nameId}-shape-title`}>
        <h2 className="card__title" id={`${nameId}-shape-title`}>
          {t("shapeTitle")}
        </h2>
        {!readOnly && (
          <>
            <p className="field__hint">{t("drawHint")}</p>
            <div className="draw-bar__tools">
              <Button size="sm" disabled={shape !== null || submitting} onClick={() => setTool("polygon")}>
                {t("drawButton")}
              </Button>
              <Button size="sm" disabled={shape === null || submitting} onClick={() => dispatch({ type: "restore", shapes: [] })}>
                {t("redrawButton")}
              </Button>
              <Button size="sm" disabled={editor.past.length === 0 || submitting} onClick={() => dispatch({ type: "undo" })}>
                {t("undo")}
              </Button>
            </div>
            <div className="field field--inline">
              <label className="field__label" htmlFor={`${nameId}-center`}>
                {t("centerLabel")}
              </label>
              <input id={`${nameId}-center`} className="input" value={centerCode} maxLength={4} onChange={(event) => setCenterCode(event.target.value)} />
              <Button size="sm" onClick={() => void moveToAirport()}>
                {t("centerButton")}
              </Button>
              {centerProblem !== null && <p className="field__hint">{centerProblem}</p>}
            </div>
          </>
        )}
        {mapConfig.state.status === "loading" && mapConfig.state.data === null ? (
          <p className="area-map-placeholder" role="status">
            {t("mapLoading")}
          </p>
        ) : tiles !== null && !mapBroken ? (
          <MapBoundary onBroken={() => setMapBroken(true)}>
            <Suspense fallback={null}>
              <AreaMap
                tiles={tiles}
                shapes={editor.shapes}
                selected={editor.selected}
                dispatch={dispatch}
                readOnly={readOnly || submitting}
                tool={shape === null ? tool : "select"}
                newKind="operate"
                onToolDone={() => setTool("select")}
                onProbe={() => undefined}
                probe={null}
                cityCenter={center}
                fitSignal={fitSignal}
                labelOf={() => (name.trim() === "" ? FUNCTIONAL_AREA_KIND_TEXTS[kind] : name.trim())}
                hideLegend
              />
            </Suspense>
          </MapBoundary>
        ) : (
          <p className="area-map-placeholder">{tiles === null && mapConfig.state.status === "ready" ? t("noTiles") : t("mapBroken")}</p>
        )}
        {shape !== null && <p className="field__hint">{t("points", { count: shapeRing(shape).length })}</p>}
        <FieldErrors id={`${nameId}-shape-error`} errors={errors.shape.length > 0 ? errors.shape : problems} />
        {!readOnly && (
          <div className="field">
            <label className="field__label" htmlFor={`${nameId}-paste`}>
              {t("pasteLabel")}
            </label>
            <textarea id={`${nameId}-paste`} className="input textarea" rows={4} value={paste} onChange={(event) => setPaste(event.target.value)} />
            {pasteProblem !== null && <FieldErrors id={`${nameId}-paste-error`} errors={[pasteProblem]} />}
            <div>
              <Button size="sm" disabled={paste.trim() === "" || submitting} onClick={usePasted}>
                {t("pasteButton")}
              </Button>
            </div>
          </div>
        )}
      </section>

      {area !== null && <p className="field__hint">{t("lastEdited", { name: area.updated_by.name, at: formatLocalDateTime(area.updated_at) })}</p>}
      <div className="form-bar">
        {!readOnly && (
          <Button type="submit" variant="primary" loading={submitting} loadingText={t("saving")}>
            {t("save")}
          </Button>
        )}
        {!readOnly && area !== null && (
          <Button disabled={submitting} onClick={() => void toggle()}>
            {area.status === "active" ? t("disable") : t("enable")}
          </Button>
        )}
        <LinkButton variant="text" to={FUNCTIONAL_AREAS_PAGE_PATH}>
          {t("back")}
        </LinkButton>
      </div>
    </form>,
  );
}
