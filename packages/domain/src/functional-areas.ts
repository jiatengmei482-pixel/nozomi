/**
 * 功能区域（M12-08，业主 2026-11-29）：运营后台在地图上画的一块多边形，起名、选类型。
 * 这一步只画和存，不接报价、订单、地址搜索（以后再用）；机场的 3 公里覆盖规则不变。
 * 一个功能区域是一块不带洞的多边形，检查和供应商区域的图形同一套（`ringIssues`）。
 */
import { type Position, type Ring, type RingIssue, normalizeRing, ringIssues } from "./areas.ts";
import { hasVisibleText } from "./master-data.ts";

/** 类型：航站楼、上车区、其他（业主 2026-11-29 先放这三种） */
export const FUNCTIONAL_AREA_KINDS = ["terminal", "pickup_zone", "other"] as const;
export type FunctionalAreaKind = (typeof FUNCTIONAL_AREA_KINDS)[number];

export const FUNCTIONAL_AREA_KIND_TEXTS: Readonly<Record<FunctionalAreaKind, string>> = {
  terminal: "航站楼",
  pickup_zone: "上车区",
  other: "其他",
};

/** 名称最多几个字 */
export const FUNCTIONAL_AREA_NAME_MAX_LENGTH = 100;

export function isFunctionalAreaKind(value: unknown): value is FunctionalAreaKind {
  return typeof value === "string" && (FUNCTIONAL_AREA_KINDS as readonly string[]).includes(value);
}

export type FunctionalAreaNameIssue = "BLANK" | "UNTRIMMED" | "TOO_LONG";

/** 名称的问题：空白、首尾有空格、太长；没问题为 null */
export function functionalAreaNameIssue(name: string): FunctionalAreaNameIssue | null {
  if (!hasVisibleText(name)) return "BLANK";
  if (name !== name.trim()) return "UNTRIMMED";
  if (name.length > FUNCTIONAL_AREA_NAME_MAX_LENGTH) return "TOO_LONG";
  return null;
}

/**
 * 要保存的图形：GeoJSON 多边形的点（可以闭合也可以不闭合）→ 取 6 位小数、去掉闭合点的一圈点，和它的问题。
 * 带洞（不止一圈）报 `HAS_HOLES`；其余问题见 `ringIssues`。
 */
export function functionalAreaRing(coordinates: readonly (readonly Position[])[]): { ring: Ring; issues: (RingIssue | { reason: "HAS_HOLES" })[] } {
  if (coordinates.length !== 1) return { ring: [], issues: [{ reason: "HAS_HOLES" }] };
  const ring = normalizeRing(coordinates[0] as Position[]);
  return { ring, issues: ringIssues(ring) };
}
