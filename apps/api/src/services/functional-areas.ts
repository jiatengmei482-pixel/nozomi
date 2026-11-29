/**
 * 功能区域（M12-08，业主 2026-11-29）：运营后台在地图上画一块多边形，起名、选类型（航站楼 / 上车区 / 其他），保存；
 * 可以列表、编辑、停用 / 启用。这一步只画和存，不接报价、订单、地址搜索；机场的 3 公里覆盖规则不变。
 * 权限同主数据：看 `master_data.read`，改 `master_data.manage`。每次新建、修改、停用、启用都写审计日志。
 */
import { randomUUID } from "node:crypto";
import { AREA_LIMITS, type FunctionalAreaKind, type Position, type Ring, functionalAreaNameIssue, functionalAreaRing, FUNCTIONAL_AREA_NAME_MAX_LENGTH } from "@nozomi/domain";
import type { AppContext } from "../context.ts";
import { type Db, withPlatformTx } from "../db/context.ts";
import { type AuditValues, insertAuditLog } from "../repos/audit-logs.ts";
import { type FunctionalArea, type FunctionalAreaFilter, findFunctionalArea, insertFunctionalArea, listFunctionalAreas, updateFunctionalArea } from "../repos/functional-areas.ts";
import { type InputIssue, validationFailed } from "../validation.ts";
import { consoleOrigin, platformActor } from "./audit.ts";
import { notFound, versionConflict } from "./errors.ts";
import type { PlatformPrincipal } from "./platform-auth.ts";

export interface FunctionalAreaWriter {
  principal: PlatformPrincipal;
  ip: string;
}

/** 接口错误说明的文字（key 表）：资源名称、名称问题、图形问题 */
export const FUNCTIONAL_AREA_API_TEXTS = {
  label: "功能区域",
  atLeastOne: "至少要改一项",
  shapeInvalid: "图形不符合要求",
} as const;
const LABEL = FUNCTIONAL_AREA_API_TEXTS.label;

const FUNCTIONAL_AREA_NAME_TEXTS = {
  BLANK: "名称不能为空",
  UNTRIMMED: "名称首尾不能有空格",
  TOO_LONG: `名称最多 ${FUNCTIONAL_AREA_NAME_MAX_LENGTH} 个字`,
} as const;

/** 图形问题的中文说明（接口的 message；前端按 reason 显示自己的文字，和供应商区域同一套代码） */
const FUNCTIONAL_AREA_RING_TEXTS: Readonly<Record<string, string>> = {
  HAS_HOLES: "只能是一块不带洞的多边形",
  INVALID_COORDINATE: "有坐标不合法：纬度必须在 -90 到 90 之间，经度必须在 -180 到 180 之间",
  TOO_FEW_POINTS: `至少要 ${AREA_LIMITS.minRingVertices} 个点才能围成一个范围`,
  TOO_MANY_VERTICES: `一个多边形最多 ${AREA_LIMITS.maxRingVertices} 个点`,
  DUPLICATE_POINT: "相邻的两个点在同一个位置",
  CROSSES_ANTIMERIDIAN: "不支持跨过 180° 经线的图形",
  COLLINEAR: "这些点在一条直线上，围不成一个范围",
  SELF_INTERSECTION: "有两条边交叉了",
};

function nameIssues(name: string | undefined): InputIssue[] {
  if (name === undefined) return [];
  const reason = functionalAreaNameIssue(name);
  return reason === null ? [] : [{ path: "/name", reason, message: FUNCTIONAL_AREA_NAME_TEXTS[reason] }];
}

function ringOf(coordinates: readonly (readonly Position[])[] | undefined, issues: InputIssue[]): Ring | undefined {
  if (coordinates === undefined) return undefined;
  const { ring, issues: found } = functionalAreaRing(coordinates);
  for (const issue of found) {
    const { reason, ...detail } = issue;
    issues.push({ path: "/geometry", reason, message: FUNCTIONAL_AREA_RING_TEXTS[reason] ?? FUNCTIONAL_AREA_API_TEXTS.shapeInvalid, ...(Object.keys(detail).length > 0 ? { detail: detail as Record<string, number> } : {}) });
  }
  return ring;
}

function auditValue(area: Pick<FunctionalArea, "name" | "kind" | "ring" | "status">): AuditValues {
  return { name: area.name, kind: area.kind, status: area.status, ring: area.ring.map((point) => [point[0], point[1]]) };
}

async function audit(db: Db, writer: FunctionalAreaWriter, now: Date, id: string, action: "create" | "update" | "disable" | "enable", before: AuditValues | null, after: AuditValues): Promise<void> {
  await insertAuditLog(db, consoleOrigin(platformActor(writer.principal.user), writer.ip, now), { tenantId: null, resource: "functional_area", resourceId: id, action, before, after });
}

async function existing(db: Db, id: string, lock = false): Promise<FunctionalArea> {
  const found = await findFunctionalArea(db, id, { lock });
  if (found === null) throw notFound(LABEL);
  return found;
}

export function listAreas(ctx: AppContext, filter: FunctionalAreaFilter): Promise<{ items: FunctionalArea[]; truncated: boolean }> {
  return withPlatformTx(ctx.pool, (db) => listFunctionalAreas(db, filter), { snapshot: true });
}

export function getArea(ctx: AppContext, id: string): Promise<FunctionalArea> {
  return withPlatformTx(ctx.pool, (db) => existing(db, id), { snapshot: true });
}

export async function createArea(ctx: AppContext, writer: FunctionalAreaWriter, input: { name: string; kind: FunctionalAreaKind; coordinates: readonly (readonly Position[])[] }): Promise<FunctionalArea> {
  const issues = nameIssues(input.name);
  const ring = ringOf(input.coordinates, issues) as Ring;
  if (issues.length > 0) throw validationFailed("body", issues);
  return withPlatformTx(ctx.pool, async (db) => {
    const now = ctx.now();
    const id = randomUUID();
    await insertFunctionalArea(db, { id, name: input.name, kind: input.kind, ring, userId: writer.principal.user.id, now });
    await audit(db, writer, now, id, "create", null, auditValue({ name: input.name, kind: input.kind, ring, status: "active" }));
    return existing(db, id);
  });
}

/** 改名称、类型、图形（给了哪项改哪项）。版本号对不上 409；和现在一样不写。 */
export async function updateArea(ctx: AppContext, writer: FunctionalAreaWriter, id: string, version: number, patch: { name?: string; kind?: FunctionalAreaKind; coordinates?: readonly (readonly Position[])[] }): Promise<FunctionalArea> {
  const issues = nameIssues(patch.name);
  const ring = ringOf(patch.coordinates, issues);
  if (issues.length > 0) throw validationFailed("body", issues);
  return withPlatformTx(ctx.pool, async (db) => {
    const before = await existing(db, id, true);
    if (before.version !== version) throw versionConflict(before.version);
    const change = {
      ...(patch.name !== undefined && patch.name !== before.name ? { name: patch.name } : {}),
      ...(patch.kind !== undefined && patch.kind !== before.kind ? { kind: patch.kind } : {}),
      ...(ring !== undefined && JSON.stringify(ring) !== JSON.stringify(before.ring) ? { ring } : {}),
    };
    if (Object.keys(change).length === 0) return before;
    const now = ctx.now();
    if (!(await updateFunctionalArea(db, id, version, change, writer.principal.user.id, now))) throw versionConflict(before.version);
    await audit(db, writer, now, id, "update", auditValue(before), auditValue({ ...before, ...change }));
    return existing(db, id);
  });
}

/** 停用 / 启用。已经是这个状态时不写。 */
export async function setAreaStatus(ctx: AppContext, writer: FunctionalAreaWriter, id: string, status: "active" | "disabled"): Promise<FunctionalArea> {
  return withPlatformTx(ctx.pool, async (db) => {
    const before = await existing(db, id, true);
    if (before.status === status) return before;
    const now = ctx.now();
    if (!(await updateFunctionalArea(db, id, before.version, { status }, writer.principal.user.id, now))) throw versionConflict(before.version);
    await audit(db, writer, now, id, status === "disabled" ? "disable" : "enable", { status: before.status }, { status });
    return existing(db, id);
  });
}
