/**
 * 常用线路的数据访问（M9E-04）：平台表 `route_templates`，只在平台事务里用（官网读也是平台事务）。
 * 这里只读写列；校验、审计在 `services/route-templates.ts`。
 */
import type { RouteTemplatePoint, RouteTemplateStatus, RouteTemplateText, RouteTemplateWaypoint } from "@nozomi/domain";
import type { Db } from "../db/context.ts";

export interface RouteTemplate {
  id: string;
  code: string;
  name: RouteTemplateText;
  summary: RouteTemplateText | null;
  cityId: string;
  pickup: RouteTemplatePoint;
  waypoints: RouteTemplateWaypoint[];
  dropoff: RouteTemplatePoint;
  suggestedStart: string | null;
  sortOrder: number;
  status: RouteTemplateStatus;
  version: number;
  createdAt: Date;
  updatedAt: Date;
  createdBy: { id: string; name: string };
  updatedBy: { id: string; name: string };
}

/** 能编辑的列（代码只在新建时写） */
export interface RouteTemplateWrite {
  name: RouteTemplateText;
  summary: RouteTemplateText | null;
  cityId: string;
  pickup: RouteTemplatePoint;
  waypoints: readonly RouteTemplateWaypoint[];
  dropoff: RouteTemplatePoint;
  suggestedStart: string | null;
  sortOrder: number;
  status: RouteTemplateStatus;
}

export interface RouteTemplateFilter {
  cityId?: string;
  status?: RouteTemplateStatus;
}

/** 运营后台列表一次最多给这么多条；更多时 `truncated` */
export const ROUTE_TEMPLATE_LIST_LIMIT = 500;

type Row = Record<string, any>;

const COLUMNS =
  "t.id, t.code, t.name, t.summary, t.city_id, t.pickup, t.waypoints, t.dropoff, t.suggested_start, t.sort_order, t.status, t.version, t.created_at, t.updated_at, t.created_by, t.updated_by, c.name as created_by_name, u.name as updated_by_name";
const FROM = "from route_templates t join platform_users c on c.id = t.created_by join platform_users u on u.id = t.updated_by";
/** 排序：排序号小的在前，同号先建的在前 */
const ORDER = "order by t.sort_order, t.created_at, t.id";

function toItem(row: Row): RouteTemplate {
  return {
    id: row["id"],
    code: row["code"],
    name: row["name"],
    summary: row["summary"],
    cityId: row["city_id"],
    pickup: row["pickup"],
    waypoints: row["waypoints"],
    dropoff: row["dropoff"],
    suggestedStart: row["suggested_start"],
    sortOrder: row["sort_order"],
    status: row["status"],
    version: row["version"],
    createdAt: row["created_at"],
    updatedAt: row["updated_at"],
    createdBy: { id: row["created_by"], name: row["created_by_name"] },
    updatedBy: { id: row["updated_by"], name: row["updated_by_name"] },
  };
}

export async function listRouteTemplates(db: Db, filter: RouteTemplateFilter, limit = ROUTE_TEMPLATE_LIST_LIMIT): Promise<{ items: RouteTemplate[]; truncated: boolean }> {
  const where: string[] = [];
  const values: unknown[] = [];
  if (filter.cityId !== undefined) where.push(`t.city_id = $${values.push(filter.cityId)}`);
  if (filter.status !== undefined) where.push(`t.status = $${values.push(filter.status)}`);
  const result = await db.query<Row>(`select ${COLUMNS} ${FROM} ${where.length === 0 ? "" : `where ${where.join(" and ")}`} ${ORDER} limit $${values.push(limit + 1)}`, values);
  return { items: result.rows.slice(0, limit).map(toItem), truncated: result.rows.length > limit };
}

export async function findRouteTemplate(db: Db, id: string, options: { lock?: boolean } = {}): Promise<RouteTemplate | null> {
  const result = await db.query<Row>(`select ${COLUMNS} ${FROM} where t.id = $1${options.lock === true ? " for update of t" : ""}`, [id]);
  return result.rows[0] === undefined ? null : toItem(result.rows[0]);
}

export async function findRouteTemplateByCode(db: Db, code: string): Promise<RouteTemplate | null> {
  const result = await db.query<Row>(`select ${COLUMNS} ${FROM} where t.code = $1`, [code]);
  return result.rows[0] === undefined ? null : toItem(result.rows[0]);
}

export async function cityExists(db: Db, cityId: string): Promise<boolean> {
  const result = await db.query("select 1 from cities where id = $1", [cityId]);
  return result.rows.length > 0;
}

const json = (value: unknown): string | null => (value === null ? null : JSON.stringify(value));

export async function insertRouteTemplate(db: Db, input: RouteTemplateWrite & { id: string; code: string; userId: string; now: Date }): Promise<void> {
  await db.query(
    `insert into route_templates (id, code, name, summary, city_id, pickup, waypoints, dropoff, suggested_start, sort_order, status, version, created_at, updated_at, created_by, updated_by)
     values ($1, $2, $3::jsonb, $4::jsonb, $5, $6::jsonb, $7::jsonb, $8::jsonb, $9, $10, $11, 1, $12, $12, $13, $13)`,
    [input.id, input.code, json(input.name), json(input.summary), input.cityId, json(input.pickup), json(input.waypoints), json(input.dropoff), input.suggestedStart, input.sortOrder, input.status, input.now, input.userId],
  );
}

/** 整份替换能编辑的列；`expectedVersion` 对不上返回 false */
export async function updateRouteTemplate(db: Db, id: string, expectedVersion: number, input: RouteTemplateWrite, userId: string, now: Date): Promise<boolean> {
  const result = await db.query(
    `update route_templates set name = $3::jsonb, summary = $4::jsonb, city_id = $5, pickup = $6::jsonb, waypoints = $7::jsonb, dropoff = $8::jsonb, suggested_start = $9, sort_order = $10, status = $11,
       version = version + 1, updated_at = $12, updated_by = $13
     where id = $1 and version = $2`,
    [id, expectedVersion, json(input.name), json(input.summary), input.cityId, json(input.pickup), json(input.waypoints), json(input.dropoff), input.suggestedStart, input.sortOrder, input.status, now, userId],
  );
  return (result.rowCount ?? 0) === 1;
}
