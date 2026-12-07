/**
 * 运营后台「常用线路」的接口（M9E-04，ADR 0116）。字段与 `apps/api/openapi.yaml` 对齐，由 route-templates.contract.test.ts 保证。
 *
 * - 线路只存地点和停留，不存价格：价格在客人询价时按现在的规则现算。
 * - 代码（写在 `/book/new?route=<代码>` 里）只在新建时给，建好后不能改。
 * - 修改是整份替换（代码除外），要带版本号（If-Match）；发布、下线、改回草稿也是修改，只改 `status`。
 */
import type { RouteTemplateStatus } from "@nozomi/domain";
import { apiRequest } from "./client.ts";
import { PLATFORM_BASE } from "./platform.ts";

export const ROUTE_TEMPLATES_PATH = `${PLATFORM_BASE}/route-templates`;

/** 名称、简介：中文必填，日文、英文选填（没填的不带键） */
export interface RouteTemplateText {
  zh: string;
  ja?: string;
  en?: string;
}

export interface RouteTemplatePoint {
  name: string;
  lat: number;
  lng: number;
}

export interface RouteTemplateWaypoint extends RouteTemplatePoint {
  stay_minutes: number;
}

export interface RouteTemplateEditor {
  id: string;
  name: string;
}

/** 修改时整份替换的内容（每一项都要给） */
export interface RouteTemplateUpdate {
  name: RouteTemplateText;
  summary: RouteTemplateText | null;
  city_id: string;
  pickup: RouteTemplatePoint;
  waypoints: RouteTemplateWaypoint[];
  dropoff: RouteTemplatePoint;
  /** 建议出发时间，当地 `HH:MM`；没有为 null */
  suggested_start: string | null;
  /** 小的排前面 */
  sort_order: number;
  status: RouteTemplateStatus;
}

/** 新建：多一个代码；后台页面总是把每一项都带上（状态是草稿） */
export interface RouteTemplateCreate extends RouteTemplateUpdate {
  code: string;
}

export interface RouteTemplate extends RouteTemplateCreate {
  id: string;
  version: number;
  created_at: string;
  updated_at: string;
  created_by: RouteTemplateEditor;
  updated_by: RouteTemplateEditor;
}

export interface RouteTemplateList {
  items: RouteTemplate[];
  /** 超过 500 条时为 true（只给了前 500 条） */
  truncated: boolean;
}

/** 与 openapi.yaml 对账的字段（route-templates.contract.test.ts）。 */
export const ROUTE_TEMPLATE_SCHEMA_FIELDS = {
  RouteTemplate: ["id", "code", "name", "summary", "city_id", "pickup", "waypoints", "dropoff", "suggested_start", "sort_order", "status", "version", "created_at", "updated_at", "created_by", "updated_by"],
  RouteTemplateCreate: ["code", "name", "summary", "city_id", "pickup", "waypoints", "dropoff", "suggested_start", "sort_order", "status"],
  RouteTemplateUpdate: ["name", "summary", "city_id", "pickup", "waypoints", "dropoff", "suggested_start", "sort_order", "status"],
  RouteTemplateName: ["zh", "ja", "en"],
  RouteTemplateSummary: ["zh", "ja", "en"],
  RouteTemplatePoint: ["name", "lat", "lng"],
  RouteTemplateWaypoint: ["name", "lat", "lng", "stay_minutes"],
} as const satisfies Record<string, readonly string[]>;

const one = (id: string): string => `${ROUTE_TEMPLATES_PATH}/${encodeURIComponent(id)}`;

export function listRouteTemplates(token: string, filter: { city_id?: string; status?: RouteTemplateStatus } = {}): Promise<RouteTemplateList> {
  const query = new URLSearchParams();
  if (filter.city_id !== undefined) query.set("city_id", filter.city_id);
  if (filter.status !== undefined) query.set("status", filter.status);
  const search = query.toString();
  return apiRequest("GET", search === "" ? ROUTE_TEMPLATES_PATH : `${ROUTE_TEMPLATES_PATH}?${search}`, { token });
}

export function getRouteTemplate(token: string, id: string): Promise<RouteTemplate> {
  return apiRequest("GET", one(id), { token });
}

export function createRouteTemplate(token: string, body: RouteTemplateCreate): Promise<RouteTemplate> {
  return apiRequest("POST", ROUTE_TEMPLATES_PATH, { token, body });
}

export function updateRouteTemplate(token: string, id: string, version: number, body: RouteTemplateUpdate): Promise<RouteTemplate> {
  return apiRequest("PATCH", one(id), { token, body, headers: { "if-match": `"${version}"` } });
}

/** 一条线路现在的内容（不含代码）：改状态时原样带上其余各项 */
export function updateOf(template: RouteTemplate): RouteTemplateUpdate {
  return {
    name: template.name,
    summary: template.summary,
    city_id: template.city_id,
    pickup: template.pickup,
    waypoints: template.waypoints,
    dropoff: template.dropoff,
    suggested_start: template.suggested_start,
    sort_order: template.sort_order,
    status: template.status,
  };
}
