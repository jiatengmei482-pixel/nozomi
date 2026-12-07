/**
 * 常用线路（M9E-04）：运营在后台配的包车行程模板（地点和停留，不含价格），客人在 `/book/new?route=<代码>` 选一条预填。
 * - 运营后台：看 `route_template.read`（运营、客服、只读），新增、编辑、发布、下线 `route_template.manage`（运营）；
 *   修改要带版本号（If-Match），每次新建、修改写审计日志（`route_template` / create、update，前后值是线路的全部内容）。
 * - 官网：只给已发布的；按代码打开时已下线的 410（页面说「这条线路已下线」），草稿和不存在的 404。
 * 价格永远在报价时按地点算，这里不碰任何金额。
 */
import { randomUUID } from "node:crypto";
import { BOOKING_DRAFT_RULES, ROUTE_TEMPLATE_RULES, type RouteTemplateIssue, isRouteTemplateCode, routeTemplateCodeIssue, routeTemplateIssues } from "@nozomi/domain";
import type { AppContext } from "../context.ts";
import { type Db, isUniqueViolation, withPlatformTx } from "../db/context.ts";
import { AppError } from "../errors.ts";
import { type AuditValues, insertAuditLog } from "../repos/audit-logs.ts";
import { type RouteTemplate, type RouteTemplateFilter, type RouteTemplateWrite, cityExists, findRouteTemplate, findRouteTemplateByCode, insertRouteTemplate, listRouteTemplates, updateRouteTemplate } from "../repos/route-templates.ts";
import { type InputIssue, validationFailed } from "../validation.ts";
import { consoleOrigin, platformActor } from "./audit.ts";
import { notFound, versionConflict } from "./errors.ts";
import type { PlatformPrincipal } from "./platform-auth.ts";

export interface RouteTemplateWriter {
  principal: PlatformPrincipal;
  ip: string;
}

/** 接口错误说明的文字（key 表）：资源名称、各字段的问题、代码重复、已下线 */
export const ROUTE_TEMPLATE_API_TEXTS = {
  label: "常用线路",
  codeFormat: `线路代码只能用小写英文字母、数字和连字符（不能以连字符开头或结尾，不能连着两个），${ROUTE_TEMPLATE_RULES.codeMinLength}–${ROUTE_TEMPLATE_RULES.codeMaxLength} 个字符`,
  codeTaken: "这个线路代码已经被别的线路用了，请换一个",
  archived: "这条线路已下线",
  unknownCity: "城市不存在",
  tooManyWaypoints: `最多 ${ROUTE_TEMPLATE_RULES.maxWaypoints} 个经停点`,
  stayMinutes: `停留时间按 ${BOOKING_DRAFT_RULES.stayStepMinutes} 分钟一档，${BOOKING_DRAFT_RULES.minStayMinutes}–${BOOKING_DRAFT_RULES.maxStayMinutes} 分钟`,
  coordinate: "坐标不对：纬度在 -90 到 90 之间、经度在 -180 到 180 之间，最多 7 位小数",
  suggestedStart: "建议出发时间写成 HH:MM（00:00–23:59）",
  sortOrder: `排序号是 ${ROUTE_TEMPLATE_RULES.minSortOrder} 到 ${ROUTE_TEMPLATE_RULES.maxSortOrder} 之间的整数`,
  required: "必须填写",
  blank: "不能只有空白",
  untrimmed: "首尾不能有空格",
  nameTooLong: `名称每种语言最多 ${ROUTE_TEMPLATE_RULES.nameMaxLength} 个字`,
  summaryTooLong: `简介每种语言最多 ${ROUTE_TEMPLATE_RULES.summaryMaxLength} 个字`,
  placeName: `地点名称首尾不能有空格，最多 ${BOOKING_DRAFT_RULES.maxNameLength} 个字`,
  unknownKey: "不认识的字段（名称、简介只能写 zh、ja、en）",
  invalid: "写法不对",
  outOfRange: "超出允许的范围",
} as const;
const TEXTS = ROUTE_TEMPLATE_API_TEXTS;

/** 一处问题的说明：按字段挑最具体的一句，其余按原因 */
function issueMessage(issue: RouteTemplateIssue): string {
  if (issue.path === "/code") return TEXTS.codeFormat;
  if (issue.path === "/waypoints") return TEXTS.tooManyWaypoints;
  if (issue.path === "/suggested_start") return TEXTS.suggestedStart;
  if (issue.path === "/sort_order") return TEXTS.sortOrder;
  if (issue.path.endsWith("/stay_minutes") && issue.reason !== "REQUIRED") return TEXTS.stayMinutes;
  if (issue.path.endsWith("/name") && issue.reason === "OUT_OF_RANGE") return TEXTS.placeName;
  if ((issue.path.endsWith("/lat") || issue.path.endsWith("/lng")) && issue.reason === "OUT_OF_RANGE") return TEXTS.coordinate;
  switch (issue.reason) {
    case "REQUIRED":
      return TEXTS.required;
    case "BLANK":
      return TEXTS.blank;
    case "UNTRIMMED":
      return TEXTS.untrimmed;
    case "TOO_LONG":
      return issue.path.startsWith("/summary") ? TEXTS.summaryTooLong : TEXTS.nameTooLong;
    case "UNKNOWN_KEY":
      return TEXTS.unknownKey;
    case "OUT_OF_RANGE":
      return TEXTS.outOfRange;
    default:
      return TEXTS.invalid;
  }
}

function inputIssues(issues: readonly RouteTemplateIssue[]): InputIssue[] {
  return issues.map((issue) => ({ path: issue.path, reason: issue.reason, message: issueMessage(issue) }));
}

function contentIssues(input: RouteTemplateWrite): RouteTemplateIssue[] {
  return routeTemplateIssues({ name: input.name, summary: input.summary, cityId: input.cityId, pickup: input.pickup, waypoints: input.waypoints, dropoff: input.dropoff, suggestedStart: input.suggestedStart, sortOrder: input.sortOrder });
}

function auditValue(template: { code: string } & RouteTemplateWrite): AuditValues {
  return {
    code: template.code,
    name: { ...template.name },
    summary: template.summary === null ? null : { ...template.summary },
    city_id: template.cityId,
    pickup: { ...template.pickup },
    waypoints: template.waypoints.map((stop) => ({ ...stop })),
    dropoff: { ...template.dropoff },
    suggested_start: template.suggestedStart,
    sort_order: template.sortOrder,
    status: template.status,
  };
}

function writeOf(template: RouteTemplate): RouteTemplateWrite {
  return { name: template.name, summary: template.summary, cityId: template.cityId, pickup: template.pickup, waypoints: template.waypoints, dropoff: template.dropoff, suggestedStart: template.suggestedStart, sortOrder: template.sortOrder, status: template.status };
}

async function audit(db: Db, writer: RouteTemplateWriter, now: Date, id: string, action: "create" | "update", before: AuditValues | null, after: AuditValues): Promise<void> {
  await insertAuditLog(db, consoleOrigin(platformActor(writer.principal.user), writer.ip, now), { tenantId: null, resource: "route_template", resourceId: id, action, before, after });
}

async function existing(db: Db, id: string, lock = false): Promise<RouteTemplate> {
  const found = await findRouteTemplate(db, id, { lock });
  if (found === null) throw notFound(TEXTS.label);
  return found;
}

async function requireCity(db: Db, cityId: string): Promise<void> {
  if (!(await cityExists(db, cityId))) throw validationFailed("body", [{ path: "/city_id", reason: "UNKNOWN_CITY", message: TEXTS.unknownCity }]);
}

const codeTaken = (): AppError => new AppError(409, "ROUTE_TEMPLATE_CODE_TAKEN", TEXTS.codeTaken);

export function listTemplates(ctx: AppContext, filter: RouteTemplateFilter): Promise<{ items: RouteTemplate[]; truncated: boolean }> {
  return withPlatformTx(ctx.pool, (db) => listRouteTemplates(db, filter), { snapshot: true });
}

export function getTemplate(ctx: AppContext, id: string): Promise<RouteTemplate> {
  return withPlatformTx(ctx.pool, (db) => existing(db, id), { snapshot: true });
}

/** 新建（默认草稿）。代码重复 409 `ROUTE_TEMPLATE_CODE_TAKEN`（两个人同时用同一个代码时，后提交的那个也是 409）。 */
export async function createTemplate(ctx: AppContext, writer: RouteTemplateWriter, input: RouteTemplateWrite & { code: string }): Promise<RouteTemplate> {
  const codeIssue = routeTemplateCodeIssue(input.code);
  const issues = [...(codeIssue === null ? [] : [codeIssue]), ...contentIssues(input)];
  if (issues.length > 0) throw validationFailed("body", inputIssues(issues));
  try {
    return await withPlatformTx(ctx.pool, async (db) => {
      await requireCity(db, input.cityId);
      if ((await findRouteTemplateByCode(db, input.code)) !== null) throw codeTaken();
      const now = ctx.now();
      const id = randomUUID();
      await insertRouteTemplate(db, { ...input, id, userId: writer.principal.user.id, now });
      await audit(db, writer, now, id, "create", null, auditValue(input));
      return existing(db, id);
    });
  } catch (err) {
    if (isUniqueViolation(err, "route_templates_code_key")) throw codeTaken();
    throw err;
  }
}

/** 整份替换能编辑的内容（含状态：草稿、发布、下线之间都能直接改）；代码不能改。版本号对不上 409；和现在一样不写。 */
export async function updateTemplate(ctx: AppContext, writer: RouteTemplateWriter, id: string, version: number, input: RouteTemplateWrite): Promise<RouteTemplate> {
  const issues = contentIssues(input);
  if (issues.length > 0) throw validationFailed("body", inputIssues(issues));
  return withPlatformTx(ctx.pool, async (db) => {
    const before = await existing(db, id, true);
    if (before.version !== version) throw versionConflict(before.version);
    if (input.cityId !== before.cityId) await requireCity(db, input.cityId);
    const beforeValue = auditValue({ code: before.code, ...writeOf(before) });
    const afterValue = auditValue({ code: before.code, ...input });
    if (sameValue(beforeValue, afterValue)) return before;
    const now = ctx.now();
    if (!(await updateRouteTemplate(db, id, version, input, writer.principal.user.id, now))) throw versionConflict(before.version);
    await audit(db, writer, now, id, "update", beforeValue, afterValue);
    return existing(db, id);
  });
}

/** 两份内容是不是一样（不管对象里键的顺序：库里的 jsonb 会重排键） */
function sameValue(a: unknown, b: unknown): boolean {
  return JSON.stringify(sortKeys(a)) === JSON.stringify(sortKeys(b));
}

function sortKeys(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(sortKeys);
  if (typeof value === "object" && value !== null) return Object.fromEntries(Object.entries(value).sort(([x], [y]) => (x < y ? -1 : x > y ? 1 : 0)).map(([key, item]) => [key, sortKeys(item)]));
  return value;
}

// ---- 官网 ----

/** 一个城市已发布的线路，按排序号、建立时间 */
export async function sitePublishedTemplates(ctx: AppContext, cityId: string): Promise<RouteTemplate[]> {
  const found = await withPlatformTx(ctx.pool, (db) => listRouteTemplates(db, { cityId, status: "published" }), { snapshot: true });
  return found.items;
}

/** 按代码打开一条：已发布的给；已下线 410 `ROUTE_TEMPLATE_ARCHIVED`；草稿、不存在、代码写法不对一律 404 */
export async function sitePublishedTemplate(ctx: AppContext, code: string): Promise<RouteTemplate> {
  const found = isRouteTemplateCode(code) ? await withPlatformTx(ctx.pool, (db) => findRouteTemplateByCode(db, code), { snapshot: true }) : null;
  if (found === null || found.status === "draft") throw notFound(TEXTS.label);
  if (found.status === "archived") throw new AppError(410, "ROUTE_TEMPLATE_ARCHIVED", TEXTS.archived);
  return found;
}
