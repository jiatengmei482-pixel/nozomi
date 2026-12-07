/**
 * 运营后台「常用线路」（M9E-04，ADR 0116）：包车行程模板——上车点、0–25 个经停点和停留、下车点、建议出发时间。
 * - 列表（按城市、状态筛，按排序号排）、新建（保存为草稿）、详情（修改、发布、下线、改回草稿）。
 * - 看（`route_template.read`）：超级管理员、运营、客服、只读；新建、修改、发布、下线（`route_template.manage`）：超级管理员、运营。
 * - 线路不存价格：价格在客人询价时按现在的规则现算（含行程加价）。
 * - 代码写在 `/book/new?route=<代码>` 里，只在新建时填，之后只读。
 * - 修改、改状态都带版本号（If-Match）；别人先保存了（409）就说明并给「重新加载」。
 * - 下线、把已发布的改回草稿会让官网不再列出，先在页面里确认；发布不用确认。
 * - 地点先用名称 + 坐标两栏（坐标可以整对粘贴）；地图选点不在这一步做。
 */
import { ROUTE_TEMPLATE_RULES, ROUTE_TEMPLATE_STATUSES, type RouteTemplateStatus } from "@nozomi/domain";
import { type FormEvent, type ReactNode, useMemo, useRef, useState } from "react";
import { Link, useNavigate, useParams, useSearchParams } from "react-router";
import { ApiError } from "../../api/client.ts";
import type { FilterableCity } from "../../api/city-options.ts";
import { type RouteTemplate, type RouteTemplateList, createRouteTemplate, getRouteTemplate, listRouteTemplates, updateOf, updateRouteTemplate } from "../../api/route-templates.ts";
import { usePortalSession } from "../../auth/PortalSession.tsx";
import { Alert } from "../../components/Alert.tsx";
import { AppShell, Page } from "../../components/AppShell.tsx";
import { Button, LinkButton } from "../../components/Button.tsx";
import { Combobox } from "../../components/Combobox.tsx";
import { type Column, DataTable } from "../../components/DataTable.tsx";
import { Dialog } from "../../components/Dialog.tsx";
import { FilterBar } from "../../components/FilterBar.tsx";
import { CoordinateInput, SelectField, StaticField } from "../../components/FormFields.tsx";
import { Skeleton, StateBlock } from "../../components/States.tsx";
import { type BadgeSpec, StatusBadge } from "../../components/StatusBadge.tsx";
import { TextAreaField } from "../../components/TextAreaField.tsx";
import { TextField } from "../../components/TextField.tsx";
import { useToast } from "../../components/Toast.tsx";
import { STAY_OPTIONS, durationText, moveWaypoint } from "../../lib/charter-itinerary.ts";
import { failureText } from "../../lib/failure.ts";
import { displayName } from "../../lib/master-display.ts";
import { ROUTE_TEMPLATE_NEW_PATH, ROUTE_TEMPLATES_PAGE_PATH, routeTemplatePath } from "../../lib/platform-paths.ts";
import { type PointDraft, type RouteTemplateDraft, type RouteTemplateErrors, checkDraft, checkNewDraft, draftOf, newWaypointDraft, serverErrorsOf } from "../../lib/route-template-form.ts";
import { type RouteTemplateTextKey, routeTemplateText as t } from "../../lib/route-template-texts.ts";
import { type CityOptions, useCityOptions, useFilterCityOptions } from "../../lib/use-city-options.ts";
import { useDocumentTitle } from "../../lib/use-document-title.ts";
import { useLoad } from "../../lib/use-load.ts";
import { usePlatformCan } from "../../lib/use-master-access.ts";
import { Detail, LocalTime, UUID_PATTERN, tableStateOf } from "./order-center-parts.tsx";

const STATUS_KEYS: Readonly<Record<RouteTemplateStatus, RouteTemplateTextKey>> = { draft: "statusDraft", published: "statusPublished", archived: "statusArchived" };
export const ROUTE_TEMPLATE_STATUS_BADGES: Readonly<Record<RouteTemplateStatus, BadgeSpec>> = {
  draft: { tone: "neutral", label: t("statusDraft") },
  published: { tone: "success", label: t("statusPublished") },
  archived: { tone: "warning", label: t("statusArchived") },
};
const FILTERS = ["city", "status"] as const;

function useTitle(page: string): void {
  const { portal } = usePortalSession();
  useDocumentTitle(t("docTitle", { page, portal: portal.name }));
}

/** 城市编号 → 名称（连已停用的也取，列表、详情里显示）；取不到（角色不能查城市）时写明 */
function useCityNames(cities: CityOptions<FilterableCity>): (id: string) => string {
  const names = useMemo(() => new Map((cities.state.data ?? []).map((city) => [city.id, displayName(city.name).text])), [cities.state.data]);
  return (id) => names.get(id) ?? t("cityUnavailable");
}

function Shell({ title, trail = true, action, children }: { title: string; trail?: boolean; action?: ReactNode; children: ReactNode }) {
  return (
    <AppShell pageName={title} trail={trail ? [{ label: t("title"), to: ROUTE_TEMPLATES_PAGE_PATH }] : []}>
      <Page title={title} width="form" action={action}>
        {children}
      </Page>
    </AppShell>
  );
}

// ───── 列表 ─────

function Filters({ cityOptions, cityLoading, cityFailed }: { cityOptions: { value: string; label: string; detail: string }[]; cityLoading: boolean; cityFailed: boolean }) {
  const [params, setParams] = useSearchParams();
  const set = (name: string, value: string | null): void => {
    const next = new URLSearchParams(params);
    if (value === null || value === "") next.delete(name);
    else next.set(name, value);
    setParams(next, { replace: true });
  };
  const city = params.get("city");
  const status = params.get("status");
  return (
    <>
      <Combobox inline label={t("filterCity")} clearLabel={t("filterAll")} placeholder={t("filterAll")} options={cityOptions} value={city !== null && UUID_PATTERN.test(city) ? city : null} onChange={(value) => set("city", value)} loading={cityLoading} loadFailed={cityFailed} />
      <SelectField
        inline
        label={t("filterStatus")}
        value={(ROUTE_TEMPLATE_STATUSES as readonly string[]).includes(status ?? "") ? (status as RouteTemplateStatus) : "all"}
        options={[{ value: "all", label: t("filterAll") }, ...ROUTE_TEMPLATE_STATUSES.map((value) => ({ value, label: t(STATUS_KEYS[value]) }))]}
        onChange={(value) => set("status", value === "all" ? null : value)}
      />
    </>
  );
}

const tripSummary = (template: RouteTemplate): string =>
  template.waypoints.length === 0 ? t("tripDirect", { pickup: template.pickup.name, dropoff: template.dropoff.name }) : t("tripSummary", { pickup: template.pickup.name, count: template.waypoints.length, dropoff: template.dropoff.name });

export function RouteTemplateListPage() {
  const { account } = usePortalSession();
  useTitle(t("title"));
  const canRead = usePlatformCan("route_template.read");
  const canManage = usePlatformCan("route_template.manage");
  const [params, setParams] = useSearchParams();
  const cityParam = params.get("city");
  const statusParam = params.get("status");
  const city = cityParam !== null && UUID_PATTERN.test(cityParam) ? cityParam : null;
  const status = (ROUTE_TEMPLATE_STATUSES as readonly string[]).includes(statusParam ?? "") ? (statusParam as RouteTemplateStatus) : null;
  const cities = useFilterCityOptions(canRead);
  const cityName = useCityNames(cities);
  const cityOptions = useMemo(() => (cities.state.data ?? []).map((entry) => ({ value: entry.id, label: displayName(entry.name).text, detail: entry.code })), [cities.state.data]);
  const { state, reload } = useLoad<RouteTemplateList>(`route-templates|${city ?? ""}|${status ?? ""}`, canRead ? (token) => listRouteTemplates(token, { ...(city === null ? {} : { city_id: city }), ...(status === null ? {} : { status }) }) : null);
  const action = canManage ? <LinkButton variant="primary" to={ROUTE_TEMPLATE_NEW_PATH}>{t("newButton")}</LinkButton> : undefined;
  if (account.status === "ready" && !canRead) {
    return (
      <Shell title={t("title")} trail={false}>
        <StateBlock tone="neutral" title={t("noAccessTitle")} description={t("noAccessHint")} />
      </Shell>
    );
  }
  const filtered = city !== null || status !== null;
  const clear = (): void => {
    const next = new URLSearchParams(params);
    for (const name of FILTERS) next.delete(name);
    setParams(next, { replace: true });
  };
  const columns: Column<RouteTemplate>[] = [
    {
      key: "name",
      header: t("colName"),
      wrap: true,
      cell: (row) => (
        <>
          <Link className="link" to={routeTemplatePath(row.id)}>
            {row.name.zh}
          </Link>
          <br />
          <span className="mono table__muted">{row.code}</span>
        </>
      ),
    },
    { key: "city", header: t("colCity"), cell: (row) => cityName(row.city_id) },
    { key: "trip", header: t("colTrip"), wrap: true, cell: (row) => tripSummary(row) },
    { key: "status", header: t("colStatus"), cell: (row) => <StatusBadge {...ROUTE_TEMPLATE_STATUS_BADGES[row.status]} /> },
    { key: "sort", header: t("colSort"), align: "end", cardLabel: true, cell: (row) => row.sort_order },
  ];
  const empty = filtered ? (
    <StateBlock tone="neutral" title={t("emptyFilteredTitle")} description={t("emptyFilteredHint")} />
  ) : (
    <StateBlock tone="neutral" title={t("emptyTitle")} description={canManage ? t("emptyManage") : t("emptyRead")} />
  );
  return (
    <Shell title={t("title")} trail={false} action={action}>
      <p className="page__lead">{t("lead")}</p>
      <Alert kind="info">{t("priceNote")}</Alert>
      <FilterBar search={null} paramNames={FILTERS} active={filtered} onClear={clear}>
        <Filters cityOptions={cityOptions} cityLoading={cities.loading} cityFailed={cities.loadFailed} />
      </FilterBar>
      {state.data?.truncated === true && <Alert kind="warning">{t("truncated")}</Alert>}
      <div className="card-table">
        <DataTable label={t("tableLabel")} columns={columns} rows={state.data?.items ?? []} rowKey={(row) => row.id} state={tableStateOf(state.status, state.data !== null)} refreshing={state.status === "loading" && state.data !== null} onRetry={reload} empty={empty} />
      </div>
    </Shell>
  );
}

// ───── 表单 ─────

function PointFields({ path, draft, errors, nameLabel, coordinatesLabel, busy, onChange }: { path: string; draft: PointDraft; errors: RouteTemplateErrors; nameLabel: string; coordinatesLabel: string; busy: boolean; onChange(next: PointDraft): void }) {
  const one = (key: string): string[] => (errors[`${path}/${key}`] === undefined ? [] : [errors[`${path}/${key}`] ?? ""]);
  return (
    <>
      <TextField label={nameLabel} required maxLength={ROUTE_TEMPLATE_RULES.nameMaxLength * 2} autoComplete="off" readOnly={busy} value={draft.name} errors={one("name")} onChange={(event) => onChange({ ...draft, name: event.target.value })} />
      <CoordinateInput legend={coordinatesLabel} busy={busy} value={{ lat: draft.lat, lng: draft.lng }} errors={{ lat: errors[`${path}/lat`] ?? null, lng: errors[`${path}/lng`] ?? null }} onChange={(next) => onChange({ ...draft, ...next })} />
    </>
  );
}

const STAY_CHOICES = STAY_OPTIONS.map((minutes) => ({ value: String(minutes), label: durationText(minutes) }));

function RouteTemplateForm({ initial, cityName, onSubmit, onCancel, onReload }: { initial: RouteTemplate | null; cityName(id: string): string; onSubmit(draft: RouteTemplateDraft): Promise<{ errors: RouteTemplateErrors } | null>; onCancel(): void; onReload?(): void }) {
  const { handleAuthFailure } = usePortalSession();
  const cities = useCityOptions();
  const [draft, setDraft] = useState<RouteTemplateDraft>(() => draftOf(initial));
  const [errors, setErrors] = useState<RouteTemplateErrors>({});
  const [problem, setProblem] = useState<string | null>(null);
  const [conflict, setConflict] = useState(false);
  const [busy, setBusy] = useState(false);
  const addRef = useRef<HTMLButtonElement>(null);
  const cityOptions = useMemo(() => {
    const listed = (cities.state.data ?? []).map((entry) => ({ value: entry.id, label: displayName(entry.name).text, detail: entry.code }));
    // 已选着、却不在可选城市里的（停用了、不在数据范围里）照样列出，免得一打开就被清掉
    return draft.cityId !== null && !listed.some((option) => option.value === draft.cityId) ? [...listed, { value: draft.cityId, label: cityName(draft.cityId), detail: "" }] : listed;
  }, [cities.state.data, draft.cityId, cityName]);
  const one = (path: string): string[] => (errors[path] === undefined ? [] : [errors[path] ?? ""]);
  const full = draft.waypoints.length >= ROUTE_TEMPLATE_RULES.maxWaypoints;
  /** 加、删、挪经停点后，按序号记的经停点问题对不上了，先清掉 */
  const setWaypoints = (waypoints: RouteTemplateDraft["waypoints"]): void => {
    setDraft({ ...draft, waypoints });
    setErrors(Object.fromEntries(Object.entries(errors).filter(([path]) => !path.startsWith("/waypoints"))));
  };
  const save = async (event: FormEvent): Promise<void> => {
    event.preventDefault();
    if (busy) return;
    setProblem(null);
    setConflict(false);
    setBusy(true);
    try {
      const result = await onSubmit(draft);
      if (result !== null) {
        setErrors(result.errors);
        setProblem(t("fixFields"));
      }
    } catch (err) {
      if (handleAuthFailure(err)) return;
      if (err instanceof ApiError && err.code === "VALIDATION_FAILED") {
        setErrors(serverErrorsOf(err.details));
        setProblem(t("fixFields"));
      } else if (err instanceof ApiError && err.code === "ROUTE_TEMPLATE_CODE_TAKEN") {
        setErrors({ "/code": t("codeTaken") });
        setProblem(t("fixFields"));
      } else if (err instanceof ApiError && err.code === "VERSION_CONFLICT") setConflict(true);
      else setProblem(t("keptInput", { reason: failureText(err, t("actionSave")) }));
    } finally {
      setBusy(false);
    }
  };
  return (
    <form className="form" noValidate onSubmit={(event) => void save(event)}>
      <Alert kind="info">{t("priceNote")}</Alert>
      {initial === null ? (
        <TextField label={t("fieldCode")} required className="mono" autoComplete="off" spellCheck={false} maxLength={ROUTE_TEMPLATE_RULES.codeMaxLength * 2} readOnly={busy} value={draft.code} errors={one("/code")} hint={t("fieldCodeHint", { min: ROUTE_TEMPLATE_RULES.codeMinLength, max: ROUTE_TEMPLATE_RULES.codeMaxLength })} onChange={(event) => setDraft({ ...draft, code: event.target.value })} />
      ) : (
        <StaticField label={t("fieldCode")} mono hint={t("fieldCodeLockedHint")}>
          {initial.code}
        </StaticField>
      )}
      <TextField label={t("fieldNameZh")} required lang="zh-Hans" autoComplete="off" readOnly={busy} value={draft.name.zh} errors={one("/name/zh")} hint={t("fieldNameHint", { max: ROUTE_TEMPLATE_RULES.nameMaxLength })} onChange={(event) => setDraft({ ...draft, name: { ...draft.name, zh: event.target.value } })} />
      <TextField label={t("fieldNameJa")} lang="ja" autoComplete="off" readOnly={busy} value={draft.name.ja} errors={one("/name/ja")} onChange={(event) => setDraft({ ...draft, name: { ...draft.name, ja: event.target.value } })} />
      <TextField label={t("fieldNameEn")} lang="en" autoComplete="off" readOnly={busy} value={draft.name.en} errors={one("/name/en")} onChange={(event) => setDraft({ ...draft, name: { ...draft.name, en: event.target.value } })} />
      <TextAreaField label={t("fieldSummaryZh")} lang="zh-Hans" rows={2} readOnly={busy} value={draft.summary.zh} errors={one("/summary/zh")} hint={t("fieldSummaryHint", { max: ROUTE_TEMPLATE_RULES.summaryMaxLength })} onChange={(event) => setDraft({ ...draft, summary: { ...draft.summary, zh: event.target.value } })} />
      <TextAreaField label={t("fieldSummaryJa")} lang="ja" rows={2} readOnly={busy} value={draft.summary.ja} errors={one("/summary/ja")} onChange={(event) => setDraft({ ...draft, summary: { ...draft.summary, ja: event.target.value } })} />
      <TextAreaField label={t("fieldSummaryEn")} lang="en" rows={2} readOnly={busy} value={draft.summary.en} errors={one("/summary/en")} onChange={(event) => setDraft({ ...draft, summary: { ...draft.summary, en: event.target.value } })} />
      <Combobox label={t("fieldCity")} required options={cityOptions} value={draft.cityId} onChange={(cityId) => setDraft({ ...draft, cityId })} errors={one("/city_id")} hint={t("fieldCityHint")} emptyText={cities.emptyText} loading={cities.loading} loadFailed={cities.loadFailed} />

      <h2 className="card__subtitle">{t("tripTitle")}</h2>
      <p className="field__hint">{t("tripHint")}</p>
      <PointFields path="/pickup" draft={draft.pickup} errors={errors} nameLabel={t("fieldPickupName")} coordinatesLabel={t("fieldPickupCoordinates")} busy={busy} onChange={(pickup) => setDraft({ ...draft, pickup })} />

      <h3 className="card__subtitle">{t("waypointsTitle", { count: draft.waypoints.length, max: ROUTE_TEMPLATE_RULES.maxWaypoints })}</h3>
      <p className="field__hint">{t("waypointsHint")}</p>
      {one("/waypoints").map((message) => (
        <Alert key={message} kind="danger">
          {message}
        </Alert>
      ))}
      {draft.waypoints.map((entry, index) => {
        const number = index + 1;
        const path = `/waypoints/${index}`;
        const update = (next: Partial<typeof entry>): void => setDraft({ ...draft, waypoints: draft.waypoints.map((item, at) => (at === index ? { ...item, ...next } : item)) });
        return (
          <fieldset key={entry.key} className="route-stop">
            <legend>{t("waypointLegend", { index: number })}</legend>
            <PointFields path={path} draft={entry} errors={errors} nameLabel={t("waypointName")} coordinatesLabel={t("waypointCoordinates")} busy={busy} onChange={(point) => update(point)} />
            <SelectField label={t("waypointStay")} required placeholder={t("waypointStayPlaceholder")} options={STAY_CHOICES} value={entry.stay} errors={one(`${path}/stay_minutes`)} onChange={(stay) => update({ stay })} />
            <div className="form__actions">
              <Button size="sm" variant="secondary" disabled={busy || index === 0} aria-label={t("waypointUp", { index: number })} onClick={() => setWaypoints(moveWaypoint(draft.waypoints, index, -1))}>
                {t("moveUp")}
              </Button>
              <Button size="sm" variant="secondary" disabled={busy || index === draft.waypoints.length - 1} aria-label={t("waypointDown", { index: number })} onClick={() => setWaypoints(moveWaypoint(draft.waypoints, index, 1))}>
                {t("moveDown")}
              </Button>
              <Button
                size="sm"
                variant="text"
                disabled={busy}
                aria-label={t("waypointRemove", { index: number })}
                onClick={() => {
                  setWaypoints(draft.waypoints.filter((_, at) => at !== index));
                  addRef.current?.focus();
                }}
              >
                {t("remove")}
              </Button>
            </div>
          </fieldset>
        );
      })}
      <div>
        <Button ref={addRef} variant="secondary" disabled={busy || full} aria-describedby={full ? "route-stops-full" : undefined} onClick={() => setWaypoints([...draft.waypoints, newWaypointDraft()])}>
          {t("waypointAdd")}
        </Button>
        {full && (
          <p className="field__hint" id="route-stops-full">
            {t("waypointsFull", { max: ROUTE_TEMPLATE_RULES.maxWaypoints })}
          </p>
        )}
      </div>

      <PointFields path="/dropoff" draft={draft.dropoff} errors={errors} nameLabel={t("fieldDropoffName")} coordinatesLabel={t("fieldDropoffCoordinates")} busy={busy} onChange={(dropoff) => setDraft({ ...draft, dropoff })} />
      <TextField label={t("fieldSuggestedStart")} inputMode="numeric" autoComplete="off" placeholder="09:00" maxLength={5} readOnly={busy} value={draft.suggestedStart} errors={one("/suggested_start")} hint={t("fieldSuggestedStartHint")} onChange={(event) => setDraft({ ...draft, suggestedStart: event.target.value })} />
      <TextField label={t("fieldSort")} inputMode="numeric" autoComplete="off" maxLength={8} readOnly={busy} value={draft.sortOrder} errors={one("/sort_order")} hint={t("fieldSortHint")} onChange={(event) => setDraft({ ...draft, sortOrder: event.target.value })} />

      <div role="alert">
        {problem !== null && <Alert kind="danger">{problem}</Alert>}
        {conflict && (
          <Alert kind="danger">
            <p>{t("conflict")}</p>
            {onReload !== undefined && (
              <Button size="sm" variant="secondary" onClick={onReload}>
                {t("reload")}
              </Button>
            )}
          </Alert>
        )}
      </div>
      <div className="form__actions">
        <Button type="submit" variant="primary" loading={busy} loadingText={t("saving")}>
          {initial === null ? t("submitCreate") : t("submitEdit")}
        </Button>
        <Button variant="secondary" disabled={busy} onClick={onCancel}>
          {t("cancel")}
        </Button>
      </div>
    </form>
  );
}

// ───── 新建 ─────

export function RouteTemplateNewPage() {
  const { account, token } = usePortalSession();
  useTitle(t("newTitle"));
  const canRead = usePlatformCan("route_template.read");
  const canManage = usePlatformCan("route_template.manage");
  // 新建时城市只能从可选城市里选，不用另取名称
  const cityName = useCityNames(useFilterCityOptions(false));
  const navigate = useNavigate();
  const toast = useToast();
  if (account.status === "ready" && !canManage) {
    return (
      <Shell title={t("newTitle")}>
        <StateBlock tone="neutral" title={t("noAccessTitle")} description={canRead ? t("noManageHint") : t("noAccessHint")} />
      </Shell>
    );
  }
  if (account.status !== "ready") return <Shell title={t("newTitle")}><Skeleton lines={["long", "control", "control", "short"]} /></Shell>;
  return (
    <Shell title={t("newTitle")}>
      <RouteTemplateForm
        initial={null}
        cityName={cityName}
        onCancel={() => void navigate(ROUTE_TEMPLATES_PAGE_PATH)}
        onSubmit={async (draft) => {
          const { body, errors } = checkNewDraft(draft);
          if (body === null) return { errors };
          const created = await createRouteTemplate(token, body);
          toast(t("toastCreated", { name: created.name.zh }));
          void navigate(routeTemplatePath(created.id));
          return null;
        }}
      />
    </Shell>
  );
}

// ───── 详情 ─────

type StatusAction = { next: RouteTemplateStatus; label: RouteTemplateTextKey; loading: RouteTemplateTextKey; confirm: boolean };

/** 每个状态下能做的：去官网的不用确认；从官网撤下来的（下线、已发布改回草稿）先确认 */
function statusActions(status: RouteTemplateStatus): StatusAction[] {
  if (status === "draft") return [{ next: "published", label: "publish", loading: "publishing", confirm: false }];
  if (status === "published") return [{ next: "archived", label: "archive", loading: "archiving", confirm: true }, { next: "draft", label: "toDraft", loading: "draftSaving", confirm: true }];
  return [{ next: "published", label: "republish", loading: "publishing", confirm: false }, { next: "draft", label: "toDraft", loading: "draftSaving", confirm: false }];
}

const TOASTS: Readonly<Record<RouteTemplateStatus, RouteTemplateTextKey>> = { published: "toastPublished", archived: "toastArchived", draft: "toastDraft" };
const ACTION_NAMES: Readonly<Record<RouteTemplateStatus, RouteTemplateTextKey>> = { published: "actionPublish", archived: "actionArchive", draft: "actionDraft" };

function TemplateDetails({ template, cityName }: { template: RouteTemplate; cityName(id: string): string }) {
  const coordinates = (point: { lat: number; lng: number }): ReactNode => <span className="mono table__muted">{t("coordinates", { lat: point.lat, lng: point.lng })}</span>;
  return (
    <dl className="details">
      <Detail label={t("detailCode")}>
        <code>{template.code}</code>
      </Detail>
      <Detail label={t("detailStatus")}>
        <StatusBadge {...ROUTE_TEMPLATE_STATUS_BADGES[template.status]} />
      </Detail>
      <Detail label={t("detailNameZh")}>{template.name.zh}</Detail>
      <Detail label={t("detailNameJa")}>{template.name.ja === undefined ? t("notFilled") : <span lang="ja">{template.name.ja}</span>}</Detail>
      <Detail label={t("detailNameEn")}>{template.name.en === undefined ? t("notFilled") : <span lang="en">{template.name.en}</span>}</Detail>
      <Detail label={t("detailSummaryZh")}>{template.summary?.zh ?? t("notFilled")}</Detail>
      {template.summary?.ja !== undefined && (
        <Detail label={t("detailSummaryJa")}>
          <span lang="ja">{template.summary.ja}</span>
        </Detail>
      )}
      {template.summary?.en !== undefined && (
        <Detail label={t("detailSummaryEn")}>
          <span lang="en">{template.summary.en}</span>
        </Detail>
      )}
      <Detail label={t("detailCity")}>{cityName(template.city_id)}</Detail>
      <Detail label={t("detailTrip")}>
        <ol className="route-trip">
          <li>
            {t("tripPickup", { name: template.pickup.name })} {coordinates(template.pickup)}
          </li>
          {template.waypoints.map((waypoint, index) => (
            <li key={index}>
              {t("tripWaypoint", { index: index + 1, name: waypoint.name, stay: durationText(waypoint.stay_minutes) })} {coordinates(waypoint)}
            </li>
          ))}
          <li>
            {t("tripDropoff", { name: template.dropoff.name })} {coordinates(template.dropoff)}
          </li>
        </ol>
      </Detail>
      <Detail label={t("detailSuggestedStart")}>{template.suggested_start ?? t("notFilled")}</Detail>
      <Detail label={t("detailSort")}>{template.sort_order}</Detail>
      <Detail label={t("detailCreated")}>
        <LocalTime iso={template.created_at} /> {template.created_by.name}
      </Detail>
      <Detail label={t("detailUpdated")}>
        <LocalTime iso={template.updated_at} /> {template.updated_by.name}
      </Detail>
    </dl>
  );
}

export function RouteTemplateDetailPage() {
  const { id = "" } = useParams();
  const { account, token, handleAuthFailure } = usePortalSession();
  const canRead = usePlatformCan("route_template.read");
  const canManage = usePlatformCan("route_template.manage");
  const cityName = useCityNames(useFilterCityOptions(canRead));
  const toast = useToast();
  const { state, reload, set } = useLoad<RouteTemplate>(`route-template|${id}`, canRead ? (session) => getRouteTemplate(session, id) : null);
  const [editing, setEditing] = useState(false);
  const [busy, setBusy] = useState<RouteTemplateStatus | null>(null);
  const [confirming, setConfirming] = useState<StatusAction | null>(null);
  const [problem, setProblem] = useState<string | null>(null);
  const template = state.data;
  useTitle(template?.name.zh ?? t("title"));
  if (account.status === "ready" && !canRead) {
    return (
      <Shell title={t("title")}>
        <StateBlock tone="neutral" title={t("noAccessTitle")} description={t("noAccessHint")} />
      </Shell>
    );
  }
  if (template === null) {
    const back = <LinkButton variant="secondary" to={ROUTE_TEMPLATES_PAGE_PATH}>{t("backToList")}</LinkButton>;
    const body =
      state.status === "not-found" ? (
        <StateBlock tone="neutral" title={t("notFoundTitle")} description={t("notFoundHint")} action={back} />
      ) : state.status === "error" ? (
        <StateBlock title={t("loadFailedTitle")} description={t("loadFailedHint")} action={<Button variant="secondary" onClick={reload}>{t("retry")}</Button>} />
      ) : (
        <Skeleton lines={["long", "medium", "medium", "short"]} />
      );
    return <Shell title={t("title")}>{body}</Shell>;
  }
  const changeStatus = async (action: StatusAction): Promise<void> => {
    setBusy(action.next);
    setProblem(null);
    try {
      const updated = await updateRouteTemplate(token, template.id, template.version, { ...updateOf(template), status: action.next });
      setConfirming(null);
      set(updated);
      toast(t(TOASTS[action.next], { name: updated.name.zh }));
    } catch (err) {
      if (handleAuthFailure(err)) return;
      setConfirming(null);
      if (err instanceof ApiError && err.code === "VERSION_CONFLICT") {
        setProblem(t("statusConflict"));
        reload();
      } else setProblem(failureText(err, t(ACTION_NAMES[action.next])));
    } finally {
      setBusy(null);
    }
  };
  return (
    <Shell title={template.name.zh}>
      {confirming !== null && (
        <Dialog
          open
          title={t(confirming.next === "archived" ? "confirmArchiveTitle" : "confirmDraftTitle", { name: template.name.zh })}
          busy={busy !== null}
          onClose={() => setConfirming(null)}
          footer={
            <>
              <Button variant="text" disabled={busy !== null} onClick={() => setConfirming(null)}>
                {t("cancel")}
              </Button>
              <Button variant="danger" loading={busy !== null} loadingText={t(confirming.loading)} onClick={() => void changeStatus(confirming)}>
                {t(confirming.label)}
              </Button>
            </>
          }
        >
          <p>{t(confirming.next === "archived" ? "confirmArchiveBody" : "confirmDraftBody")}</p>
        </Dialog>
      )}
      <div role="alert">{problem !== null && <Alert kind="danger">{problem}</Alert>}</div>
      {editing ? (
        <section className="card" aria-labelledby="route-template-edit">
          <h2 className="card__title" id="route-template-edit">
            {t("editTitle")}
          </h2>
          <RouteTemplateForm
            key={template.version}
            initial={template}
            cityName={cityName}
            onCancel={() => setEditing(false)}
            onReload={() => {
              setEditing(false);
              reload();
            }}
            onSubmit={async (draft) => {
              const { body, errors } = checkDraft(draft, template.status);
              if (body === null) return { errors };
              const updated = await updateRouteTemplate(token, template.id, template.version, body);
              set(updated);
              setEditing(false);
              toast(t("toastSaved", { name: updated.name.zh }));
              return null;
            }}
          />
        </section>
      ) : (
        <>
          <TemplateDetails template={template} cityName={cityName} />
          {canManage && (
            <div className="form__actions">
              <Button variant="primary" disabled={busy !== null} onClick={() => setEditing(true)}>
                {t("edit")}
              </Button>
              {statusActions(template.status).map((action) => (
                <Button key={action.next} variant="secondary" disabled={busy !== null && busy !== action.next} loading={busy === action.next && !action.confirm} loadingText={t(action.loading)} onClick={() => (action.confirm ? setConfirming(action) : void changeStatus(action))}>
                  {t(action.label)}
                </Button>
              ))}
            </div>
          )}
        </>
      )}
    </Shell>
  );
}
