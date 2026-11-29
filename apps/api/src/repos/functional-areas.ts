/**
 * 功能区域的数据访问（M12-08）：平台表 `functional_areas`，只在平台事务里用。
 * 这里只读写列；校验、审计在 `services/functional-areas.ts`。
 */
import type { FunctionalAreaKind, Ring } from "@nozomi/domain";
import type { Db } from "../db/context.ts";
import { containsPattern } from "./master-data.ts";

export interface FunctionalArea {
  id: string;
  name: string;
  kind: FunctionalAreaKind;
  /** 不闭合的一圈点（[经度, 纬度]） */
  ring: Ring;
  status: "active" | "disabled";
  version: number;
  createdAt: Date;
  updatedAt: Date;
  createdBy: { id: string; name: string };
  updatedBy: { id: string; name: string };
}

export interface FunctionalAreaFilter {
  status?: "active" | "disabled";
  kind?: FunctionalAreaKind;
  /** 名称包含（不分大小写） */
  q?: string;
}

/** 列表一次最多给这么多个（按最近修改排）；更多时 `truncated` */
export const FUNCTIONAL_AREA_LIST_LIMIT = 500;

type Row = Record<string, any>;

const COLUMNS = "a.id, a.name, a.kind, a.geometry, a.status, a.version, a.created_at, a.updated_at, a.created_by, a.updated_by, c.name as created_by_name, u.name as updated_by_name";
const FROM = "from functional_areas a join platform_users c on c.id = a.created_by join platform_users u on u.id = a.updated_by";

function toItem(row: Row): FunctionalArea {
  const closed = (row["geometry"]?.coordinates?.[0] ?? []) as [number, number][];
  return {
    id: row["id"],
    name: row["name"],
    kind: row["kind"],
    ring: closed.slice(0, -1).map((point) => [point[0], point[1]]),
    status: row["status"],
    version: row["version"],
    createdAt: row["created_at"],
    updatedAt: row["updated_at"],
    createdBy: { id: row["created_by"], name: row["created_by_name"] },
    updatedBy: { id: row["updated_by"], name: row["updated_by_name"] },
  };
}

/** 存的样子：闭合的 GeoJSON 多边形 */
function geometryJson(ring: Ring): string {
  const first = ring[0];
  return JSON.stringify({ type: "Polygon", coordinates: [first === undefined ? [] : [...ring, [first[0], first[1]]]] });
}

export async function listFunctionalAreas(db: Db, filter: FunctionalAreaFilter): Promise<{ items: FunctionalArea[]; truncated: boolean }> {
  const where: string[] = [];
  const values: unknown[] = [];
  if (filter.status !== undefined) where.push(`a.status = $${values.push(filter.status)}`);
  if (filter.kind !== undefined) where.push(`a.kind = $${values.push(filter.kind)}`);
  if (filter.q !== undefined && filter.q !== "") where.push(`a.name ilike $${values.push(containsPattern(filter.q))}`);
  const limit = `$${values.push(FUNCTIONAL_AREA_LIST_LIMIT + 1)}`;
  const result = await db.query<Row>(`select ${COLUMNS} ${FROM} ${where.length === 0 ? "" : `where ${where.join(" and ")}`} order by a.updated_at desc, a.id limit ${limit}`, values);
  return { items: result.rows.slice(0, FUNCTIONAL_AREA_LIST_LIMIT).map(toItem), truncated: result.rows.length > FUNCTIONAL_AREA_LIST_LIMIT };
}

export async function findFunctionalArea(db: Db, id: string, options: { lock?: boolean } = {}): Promise<FunctionalArea | null> {
  const result = await db.query<Row>(`select ${COLUMNS} ${FROM} where a.id = $1${options.lock === true ? " for update of a" : ""}`, [id]);
  return result.rows[0] === undefined ? null : toItem(result.rows[0]);
}

export async function insertFunctionalArea(db: Db, input: { id: string; name: string; kind: FunctionalAreaKind; ring: Ring; userId: string; now: Date }): Promise<void> {
  await db.query(
    `insert into functional_areas (id, name, kind, geometry, status, version, created_at, updated_at, created_by, updated_by)
     values ($1, $2, $3, $4::jsonb, 'active', 1, $5, $5, $6, $6)`,
    [input.id, input.name, input.kind, geometryJson(input.ring), input.now, input.userId],
  );
}

/** 改名称、类型、图形、状态（给了哪项改哪项）；`expectedVersion` 对不上返回 false */
export async function updateFunctionalArea(
  db: Db,
  id: string,
  expectedVersion: number,
  change: { name?: string; kind?: FunctionalAreaKind; ring?: Ring; status?: "active" | "disabled" },
  userId: string,
  now: Date,
): Promise<boolean> {
  const sets: string[] = ["version = version + 1", "updated_by = $3", "updated_at = $4"];
  const values: unknown[] = [id, expectedVersion, userId, now];
  if (change.name !== undefined) sets.push(`name = $${values.push(change.name)}`);
  if (change.kind !== undefined) sets.push(`kind = $${values.push(change.kind)}`);
  if (change.ring !== undefined) sets.push(`geometry = $${values.push(geometryJson(change.ring))}::jsonb`);
  if (change.status !== undefined) sets.push(`status = $${values.push(change.status)}`);
  const result = await db.query(`update functional_areas set ${sets.join(", ")} where id = $1 and version = $2`, values);
  return (result.rowCount ?? 0) === 1;
}
