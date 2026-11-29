/**
 * 功能区域（M12-08）：运营后台在地图上画的多边形（航站楼 / 上车区 / 其他）。`/platform/v1/functional-areas`。
 * 类型手写，与 `apps/api/openapi.yaml` 对账（`functional-areas.contract.test.ts`）。
 */
import type { FunctionalAreaKind } from "@nozomi/domain";
import { query } from "./areas.ts";
import { apiRequest } from "./client.ts";
import { PLATFORM_BASE } from "./platform.ts";

export const FUNCTIONAL_AREAS_PATH = `${PLATFORM_BASE}/functional-areas`;

export interface FunctionalAreaGeometry {
  type: "Polygon";
  /** 一圈闭合的点（[经度, 纬度]） */
  coordinates: [number, number][][];
}

export interface FunctionalArea {
  id: string;
  name: string;
  kind: FunctionalAreaKind;
  geometry: FunctionalAreaGeometry;
  status: "active" | "disabled";
  version: number;
  created_at: string;
  updated_at: string;
  created_by: { id: string; name: string };
  updated_by: { id: string; name: string };
}

export interface FunctionalAreaInput {
  name: string;
  kind: FunctionalAreaKind;
  geometry: FunctionalAreaGeometry;
}

export interface FunctionalAreaListQuery {
  status?: "active" | "disabled" | "all";
  kind?: FunctionalAreaKind;
  q?: string;
}

/** 契约测试用：和 openapi.yaml 的 `FunctionalArea` 对账 */
export const FUNCTIONAL_AREA_FIELDS: readonly (keyof FunctionalArea)[] = ["id", "name", "kind", "geometry", "status", "version", "created_at", "updated_at", "created_by", "updated_by"];
export const FUNCTIONAL_AREA_QUERY_KEYS: readonly (keyof FunctionalAreaListQuery)[] = ["status", "kind", "q"];

export function listFunctionalAreas(token: string, filter: FunctionalAreaListQuery = {}): Promise<{ items: FunctionalArea[]; truncated: boolean }> {
  return apiRequest("GET", query(FUNCTIONAL_AREAS_PATH, filter), { token });
}

export function getFunctionalArea(token: string, id: string): Promise<FunctionalArea> {
  return apiRequest("GET", `${FUNCTIONAL_AREAS_PATH}/${encodeURIComponent(id)}`, { token });
}

export function createFunctionalArea(token: string, body: FunctionalAreaInput): Promise<FunctionalArea> {
  return apiRequest("POST", FUNCTIONAL_AREAS_PATH, { token, body });
}

export function updateFunctionalArea(token: string, id: string, version: number, body: Partial<FunctionalAreaInput>): Promise<FunctionalArea> {
  return apiRequest("PATCH", `${FUNCTIONAL_AREAS_PATH}/${encodeURIComponent(id)}`, { token, body, headers: { "if-match": `"${version}"` } });
}

export function setFunctionalAreaStatus(token: string, id: string, action: "disable" | "enable"): Promise<FunctionalArea> {
  return apiRequest("POST", `${FUNCTIONAL_AREAS_PATH}/${encodeURIComponent(id)}/${action}`, { token });
}
