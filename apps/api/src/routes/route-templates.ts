/**
 * 常用线路（M9E-04）：包车行程模板（地点和停留，不含价格）。没有租户接口。
 * 运营后台：
 * - `GET /platform/v1/route-templates`（`route_template.read`）：列表，可按城市、状态筛，按排序号、建立时间排；
 * - `POST /platform/v1/route-templates`（`route_template.manage`）：新建，默认草稿；
 * - `GET /platform/v1/route-templates/:id`（`route_template.read`）；
 * - `PATCH /platform/v1/route-templates/:id`（`route_template.manage`，要带 `If-Match`）：整份替换能编辑的内容（代码除外），发布、下线也在这里改状态。
 * 官网（按地址限速，同其他 `/site/v1` 的读接口）：
 * - `GET /site/v1/route-templates?city_id=`：这个城市已发布的线路，只给预填要用的字段；
 * - `GET /site/v1/route-templates/:code`：已发布的 200；已下线 410；草稿、不存在 404。
 */
import type { FastifyInstance, FastifyRequest } from "fastify";
import { z } from "zod";
import { ROUTE_TEMPLATE_RULES, ROUTE_TEMPLATE_STATUSES, type RouteTemplateText } from "@nozomi/domain";
import type { AppContext } from "../context.ts";
import type { RouteTemplate, RouteTemplateWrite } from "../repos/route-templates.ts";
import { ROUTE_TEMPLATE_API_TEXTS, createTemplate, getTemplate, listTemplates, sitePublishedTemplate, sitePublishedTemplates, updateTemplate } from "../services/route-templates.ts";
import { authenticatePlatform, platformCredentials } from "../services/platform-auth.ts";
import { takeSiteSlot } from "../services/site.ts";
import { ifMatchVersion, parseInput, resourceId, uuidSchema } from "../validation.ts";

/** 多语言文字：中文必填，日文、英文选填。长度、空白由 domain 的 routeTemplateIssues 核对（带原因代码），这里只挡特别长的 */
const textSchema = (max: number) =>
  z.object({ zh: z.string().max(max * 2), ja: z.string().max(max * 2).optional(), en: z.string().max(max * 2).optional() }).strict();
/** 地点：名称、坐标的细则（首尾空白、7 位小数以内、范围）由 domain 按预订草稿的口径核对 */
const pointSchema = z.object({ name: z.string().max(400), lat: z.number(), lng: z.number() }).strict();
const waypointSchema = z.object({ name: z.string().max(400), lat: z.number(), lng: z.number(), stay_minutes: z.number() }).strict();

const contentShape = {
  name: textSchema(ROUTE_TEMPLATE_RULES.nameMaxLength),
  summary: textSchema(ROUTE_TEMPLATE_RULES.summaryMaxLength).nullable(),
  city_id: uuidSchema,
  pickup: pointSchema,
  // 超过上限由 domain 报 `/waypoints` OUT_OF_RANGE；这里只挡特别多的
  waypoints: z.array(waypointSchema).max(ROUTE_TEMPLATE_RULES.maxWaypoints * 4),
  dropoff: pointSchema,
  suggested_start: z.string().max(20).nullable(),
  sort_order: z.number(),
  status: z.enum(ROUTE_TEMPLATE_STATUSES),
};

const createSchema = z
  .object({
    ...contentShape,
    code: z.string().max(200),
    summary: contentShape.summary.default(null),
    waypoints: contentShape.waypoints.default([]),
    suggested_start: contentShape.suggested_start.default(null),
    sort_order: contentShape.sort_order.default(0),
    status: contentShape.status.default("draft"),
  })
  .strict();
/** 修改是整份替换：能编辑的每一项都要给；代码不能改（带了 `code` 是 400） */
const updateSchema = z.object(contentShape).strict();
const listSchema = z.object({ city_id: uuidSchema.optional(), status: z.enum(ROUTE_TEMPLATE_STATUSES).optional() }).strict();
const siteListSchema = z.object({ city_id: uuidSchema }).strict();

type Content = z.output<typeof updateSchema>;

/** 没给的语言不留键 */
function textOf(text: Content["name"]): RouteTemplateText {
  return { zh: text.zh, ...(text.ja === undefined ? {} : { ja: text.ja }), ...(text.en === undefined ? {} : { en: text.en }) };
}

function writeOf(body: Content): RouteTemplateWrite {
  return {
    name: textOf(body.name),
    summary: body.summary === null ? null : textOf(body.summary),
    cityId: body.city_id.toLowerCase(),
    pickup: body.pickup,
    waypoints: body.waypoints,
    dropoff: body.dropoff,
    suggestedStart: body.suggested_start,
    sortOrder: body.sort_order,
    status: body.status,
  };
}

/** 官网要的字段：预填上车点、经停点和停留、下车点、建议出发时间；没有编号、状态、谁建谁改 */
function siteJson(template: RouteTemplate) {
  return {
    code: template.code,
    name: template.name,
    summary: template.summary,
    city_id: template.cityId,
    pickup: template.pickup,
    waypoints: template.waypoints,
    dropoff: template.dropoff,
    suggested_start: template.suggestedStart,
  };
}

function platformJson(template: RouteTemplate) {
  return {
    id: template.id,
    ...siteJson(template),
    sort_order: template.sortOrder,
    status: template.status,
    version: template.version,
    created_at: template.createdAt.toISOString(),
    updated_at: template.updatedAt.toISOString(),
    created_by: template.createdBy,
    updated_by: template.updatedBy,
  };
}

export function registerRouteTemplateRoutes(app: FastifyInstance, ctx: AppContext): void {
  const writer = async (request: FastifyRequest) => ({ principal: await authenticatePlatform(ctx, platformCredentials(request), { action: "route_template.manage" }), ip: request.ip });
  const read = (request: FastifyRequest) => authenticatePlatform(ctx, platformCredentials(request), { action: "route_template.read" });
  const base = "/platform/v1/route-templates";

  app.get(base, async (request) => {
    await read(request);
    const query = parseInput(listSchema, request.query, "querystring");
    const found = await listTemplates(ctx, { ...(query.city_id === undefined ? {} : { cityId: query.city_id.toLowerCase() }), ...(query.status === undefined ? {} : { status: query.status }) });
    return { items: found.items.map(platformJson), truncated: found.truncated };
  });

  app.get(`${base}/:id`, async (request) => {
    await read(request);
    return platformJson(await getTemplate(ctx, resourceId(request.params, ROUTE_TEMPLATE_API_TEXTS.label)));
  });

  app.post(base, async (request, reply) => {
    const who = await writer(request);
    const body = parseInput(createSchema, request.body, "body");
    return reply.code(201).send(platformJson(await createTemplate(ctx, who, { code: body.code, ...writeOf(body) })));
  });

  app.patch(`${base}/:id`, async (request) => {
    const who = await writer(request);
    const id = resourceId(request.params, ROUTE_TEMPLATE_API_TEXTS.label);
    const version = ifMatchVersion(request.headers["if-match"]);
    const body = parseInput(updateSchema, request.body, "body");
    return platformJson(await updateTemplate(ctx, who, id, version, writeOf(body)));
  });

  // ---- 官网 ----
  app.get("/site/v1/route-templates", async (request) => {
    await takeSiteSlot(ctx, "site_read", { ip: request.ip });
    const query = parseInput(siteListSchema, request.query, "querystring");
    return { items: (await sitePublishedTemplates(ctx, query.city_id.toLowerCase())).map(siteJson) };
  });

  app.get("/site/v1/route-templates/:code", async (request) => {
    await takeSiteSlot(ctx, "site_read", { ip: request.ip });
    const { code } = request.params as { code: string };
    return siteJson(await sitePublishedTemplate(ctx, code));
  });
}
