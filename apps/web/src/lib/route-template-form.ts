/**
 * 运营后台「常用线路」表单（M9E-04）：表单里的草稿和接口请求体之间的转换、提交前的核对、问题落到哪一栏怎么说。
 * 核对和服务端用同一套规则（`routeTemplateIssues`、`routeTemplateCodeIssue`，packages/domain/src/route-template.ts），
 * 问题按请求体里的路径（如 `/waypoints/2/stay_minutes`）记，服务端返回的校验问题也按路径落到同一栏。
 */
import { BOOKING_DRAFT_RULES, ROUTE_TEMPLATE_RULES, type RouteTemplateIssue, routeTemplateCodeIssue, routeTemplateIssues } from "@nozomi/domain";
import type { RouteTemplate, RouteTemplateCreate, RouteTemplatePoint, RouteTemplateText, RouteTemplateUpdate, RouteTemplateWaypoint } from "../api/route-templates.ts";
import { coordinateIssue } from "../components/FormFields.tsx";
import { routeTemplateText } from "./route-template-texts.ts";

export interface PointDraft {
  name: string;
  lat: string;
  lng: string;
}

export interface WaypointDraft extends PointDraft {
  /** 只给 React 当列表键 */
  key: string;
  /** 停留分钟；没选为空 */
  stay: string;
}

export interface TextDraft {
  zh: string;
  ja: string;
  en: string;
}

export interface RouteTemplateDraft {
  code: string;
  name: TextDraft;
  summary: TextDraft;
  cityId: string | null;
  pickup: PointDraft;
  waypoints: WaypointDraft[];
  dropoff: PointDraft;
  suggestedStart: string;
  sortOrder: string;
}

/** 问题按请求体里的路径记：`/name/zh`、`/pickup/lat`、`/waypoints/0/stay_minutes`… */
export type RouteTemplateErrors = Readonly<Record<string, string>>;

let nextKey = 0;
export function newWaypointDraft(point?: RouteTemplateWaypoint): WaypointDraft {
  nextKey += 1;
  return { key: `route-stop-${nextKey}`, name: point?.name ?? "", lat: point === undefined ? "" : String(point.lat), lng: point === undefined ? "" : String(point.lng), stay: point === undefined ? "" : String(point.stay_minutes) };
}

const pointDraft = (point: RouteTemplatePoint | null): PointDraft => (point === null ? { name: "", lat: "", lng: "" } : { name: point.name, lat: String(point.lat), lng: String(point.lng) });
const textDraft = (text: RouteTemplateText | null): TextDraft => ({ zh: text?.zh ?? "", ja: text?.ja ?? "", en: text?.en ?? "" });

/** 新建时空着；修改时带出现在的内容 */
export function draftOf(template: RouteTemplate | null): RouteTemplateDraft {
  return {
    code: template?.code ?? "",
    name: textDraft(template?.name ?? null),
    summary: textDraft(template?.summary ?? null),
    cityId: template?.city_id ?? null,
    pickup: pointDraft(template?.pickup ?? null),
    waypoints: (template?.waypoints ?? []).map((waypoint) => newWaypointDraft(waypoint)),
    dropoff: pointDraft(template?.dropoff ?? null),
    suggestedStart: template?.suggested_start ?? "",
    sortOrder: String(template?.sort_order ?? 0),
  };
}

/** 去掉首尾空格；日文、英文空着的不带键 */
function textOf(draft: TextDraft): RouteTemplateText {
  const ja = draft.ja.trim();
  const en = draft.en.trim();
  return { zh: draft.zh.trim(), ...(ja === "" ? {} : { ja }), ...(en === "" ? {} : { en }) };
}

const coordinateOf = (text: string): number => (text.trim() === "" ? Number.NaN : Number(text.trim()));
const pointOf = (draft: PointDraft): RouteTemplatePoint => ({ name: draft.name.trim(), lat: coordinateOf(draft.lat), lng: coordinateOf(draft.lng) });

/** 一处问题怎么说：按字段挑最具体的一句，其余按原因 */
export function issueText(issue: Pick<RouteTemplateIssue, "path"> & { reason?: string }): string {
  const { path, reason } = issue;
  if (path === "/code") return reason === "OUT_OF_RANGE" ? routeTemplateText("codeLength", { min: ROUTE_TEMPLATE_RULES.codeMinLength, max: ROUTE_TEMPLATE_RULES.codeMaxLength }) : routeTemplateText("codeFormat");
  if (path === "/city_id") return reason === "UNKNOWN_CITY" ? routeTemplateText("cityUnknown") : routeTemplateText("cityRequired");
  if (path === "/waypoints") return routeTemplateText("tooManyWaypoints", { max: ROUTE_TEMPLATE_RULES.maxWaypoints });
  if (path === "/suggested_start") return routeTemplateText("suggestedStartFormat");
  if (path === "/sort_order") return routeTemplateText("sortRange", { min: ROUTE_TEMPLATE_RULES.minSortOrder, max: ROUTE_TEMPLATE_RULES.maxSortOrder });
  const text = /^\/(name|summary)\/(zh|ja|en)$/.exec(path);
  if (text !== null) {
    if (reason === "TOO_LONG") return routeTemplateText("tooLong", { max: text[1] === "name" ? ROUTE_TEMPLATE_RULES.nameMaxLength : ROUTE_TEMPLATE_RULES.summaryMaxLength });
    if (reason === "UNTRIMMED") return routeTemplateText("untrimmed");
    return text[1] === "name" ? routeTemplateText("nameRequired") : routeTemplateText("summaryZhRequired");
  }
  if (path.endsWith("/stay_minutes")) return routeTemplateText("stayRequired");
  if (path.endsWith("/name")) return reason === "REQUIRED" ? routeTemplateText("placeNameRequired") : routeTemplateText("placeNameTooLong", { max: BOOKING_DRAFT_RULES.maxNameLength });
  if (path.endsWith("/lat")) return routeTemplateText("latRange");
  if (path.endsWith("/lng")) return routeTemplateText("lngRange");
  return routeTemplateText("invalid");
}

/** 同一栏只留第一句 */
function collect(issues: readonly (Pick<RouteTemplateIssue, "path"> & { reason?: string })[], into: Record<string, string>): void {
  for (const issue of issues) if (into[issue.path] === undefined) into[issue.path] = issueText(issue);
}

/**
 * 提交前核对草稿：坐标先按输入框的口径说（空着、不是数字），其余交给 domain 的规则（中文名称、简介、地点、停留、经停点个数、时间、排序号）。
 * 没有问题时给出请求体，有问题时 `body` 为 null。
 */
function check(draft: RouteTemplateDraft, status: RouteTemplateUpdate["status"], codeIssue: RouteTemplateIssue | null): { body: RouteTemplateUpdate | null; errors: RouteTemplateErrors } {
  const errors: Record<string, string> = {};
  const name = textOf(draft.name);
  const summaryText = textOf(draft.summary);
  const summary = summaryText.zh === "" && summaryText.ja === undefined && summaryText.en === undefined ? null : summaryText;
  const pickup = pointOf(draft.pickup);
  const dropoff = pointOf(draft.dropoff);
  const waypoints: RouteTemplateWaypoint[] = draft.waypoints.map((entry) => ({ ...pointOf(entry), stay_minutes: entry.stay === "" ? Number.NaN : Number(entry.stay) }));
  const suggestedStart = draft.suggestedStart.trim() === "" ? null : draft.suggestedStart.trim();
  const sortText = draft.sortOrder.trim();
  const sortOrder = sortText === "" ? 0 : /^-?\d+$/.test(sortText) ? Number(sortText) : Number.NaN;

  if (codeIssue !== null) collect([codeIssue], errors);
  if (draft.cityId === null) errors["/city_id"] = routeTemplateText("cityRequired");
  // 经停点超过上限时只说「最多几个」，不逐个核对（同 domain）
  const points: [string, PointDraft][] = [["/pickup", draft.pickup], ...(draft.waypoints.length > ROUTE_TEMPLATE_RULES.maxWaypoints ? [] : draft.waypoints.map((entry, index): [string, PointDraft] => [`/waypoints/${index}`, entry])), ["/dropoff", draft.dropoff]];
  for (const [path, point] of points) {
    for (const kind of ["lat", "lng"] as const) {
      const problem = coordinateIssue(kind, point[kind]);
      if (problem !== null) errors[`${path}/${kind}`] = problem;
    }
  }
  collect(routeTemplateIssues({ name, summary, cityId: draft.cityId ?? "", pickup, waypoints, dropoff, suggestedStart, sortOrder }), errors);
  if (Object.keys(errors).length > 0) return { body: null, errors };
  return { body: { name, summary, city_id: draft.cityId ?? "", pickup, waypoints, dropoff, suggested_start: suggestedStart, sort_order: sortOrder, status }, errors };
}

/** 修改：整份替换，状态原样带上 */
export function checkDraft(draft: RouteTemplateDraft, status: RouteTemplateUpdate["status"]): { body: RouteTemplateUpdate | null; errors: RouteTemplateErrors } {
  return check(draft, status, null);
}

/** 新建：多一个代码，状态是草稿 */
export function checkNewDraft(draft: RouteTemplateDraft): { body: RouteTemplateCreate | null; errors: RouteTemplateErrors } {
  const code = draft.code.trim();
  const { body, errors } = check(draft, "draft", routeTemplateCodeIssue(code));
  return { body: body === null ? null : { code, ...body }, errors };
}

/** 服务端 400 `VALIDATION_FAILED` 的 `details.issues` → 各栏的说法 */
export function serverErrorsOf(details: Readonly<Record<string, unknown>>): RouteTemplateErrors {
  const issues = details["issues"];
  const found: Record<string, string> = {};
  if (!Array.isArray(issues)) return found;
  collect(
    issues.flatMap((issue: unknown) => {
      if (typeof issue !== "object" || issue === null) return [];
      const { path, reason } = issue as { path?: unknown; reason?: unknown };
      return typeof path === "string" ? [{ path, ...(typeof reason === "string" ? { reason } : {}) }] : [];
    }),
    found,
  );
  return found;
}
