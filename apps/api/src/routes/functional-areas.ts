/**
 * 功能区域（M12-08）：只有运营后台用，没有租户接口和官网接口。
 * - `GET /platform/v1/functional-areas`（`master_data.read`）：列表，按最近修改排，最多 500 个；可按状态、类型、名称筛；
 * - `GET /platform/v1/functional-areas/:id`（`master_data.read`）；
 * - `POST /platform/v1/functional-areas`（`master_data.manage`）：新建，名称、类型、一块多边形；
 * - `PATCH /platform/v1/functional-areas/:id`（`master_data.manage`，要带 `If-Match`）：改名称、类型、图形；
 * - `POST /platform/v1/functional-areas/:id/disable`、`/enable`（`master_data.manage`）。
 */
import type { FastifyInstance, FastifyRequest } from "fastify";
import { z } from "zod";
import { FUNCTIONAL_AREA_KINDS, FUNCTIONAL_AREA_NAME_MAX_LENGTH } from "@nozomi/domain";
import type { AppContext } from "../context.ts";
import type { FunctionalArea } from "../repos/functional-areas.ts";
import { FUNCTIONAL_AREA_API_TEXTS, createArea, getArea, listAreas, setAreaStatus, updateArea } from "../services/functional-areas.ts";
import { authenticatePlatform, platformCredentials } from "../services/platform-auth.ts";
import { ifMatchVersion, parseInput, resourceId } from "../validation.ts";

const position = z.tuple([z.number(), z.number()]);
/** GeoJSON 多边形：只收一圈点（不带洞）；点数上限比供应商区域的上限宽一点，超出的由 domain 的检查报出原因 */
const geometrySchema = z.object({ type: z.literal("Polygon"), coordinates: z.array(z.array(position).max(1_100)).max(10) }).strict();
const nameSchema = z.string().max(FUNCTIONAL_AREA_NAME_MAX_LENGTH * 2);
const kindSchema = z.enum(FUNCTIONAL_AREA_KINDS);

const createSchema = z.object({ name: nameSchema, kind: kindSchema, geometry: geometrySchema }).strict();
const patchSchema = z
  .object({ name: nameSchema.optional(), kind: kindSchema.optional(), geometry: geometrySchema.optional() })
  .strict()
  .refine((value) => Object.keys(value).length > 0, FUNCTIONAL_AREA_API_TEXTS.atLeastOne);
const listSchema = z
  .object({ status: z.enum(["active", "disabled", "all"]).optional(), kind: kindSchema.optional(), q: z.string().max(100).optional() })
  .strict();

function areaJson(area: FunctionalArea) {
  const first = area.ring[0];
  return {
    id: area.id,
    name: area.name,
    kind: area.kind,
    geometry: { type: "Polygon", coordinates: [first === undefined ? [] : [...area.ring, [first[0], first[1]]]] },
    status: area.status,
    version: area.version,
    created_at: area.createdAt.toISOString(),
    updated_at: area.updatedAt.toISOString(),
    created_by: area.createdBy,
    updated_by: area.updatedBy,
  };
}

export function registerFunctionalAreaRoutes(app: FastifyInstance, ctx: AppContext): void {
  const writer = async (request: FastifyRequest) => ({ principal: await authenticatePlatform(ctx, platformCredentials(request), { action: "master_data.manage" }), ip: request.ip });
  const read = (request: FastifyRequest) => authenticatePlatform(ctx, platformCredentials(request), { action: "master_data.read" });
  const base = "/platform/v1/functional-areas";

  app.get(base, async (request) => {
    await read(request);
    const query = parseInput(listSchema, request.query, "querystring");
    const found = await listAreas(ctx, { ...(query.status === undefined || query.status === "all" ? {} : { status: query.status }), ...(query.kind === undefined ? {} : { kind: query.kind }), ...(query.q === undefined ? {} : { q: query.q.trim() }) });
    return { items: found.items.map(areaJson), truncated: found.truncated };
  });

  app.get(`${base}/:id`, async (request) => {
    await read(request);
    return areaJson(await getArea(ctx, resourceId(request.params, FUNCTIONAL_AREA_API_TEXTS.label)));
  });

  app.post(base, async (request, reply) => {
    const who = await writer(request);
    const body = parseInput(createSchema, request.body, "body");
    return reply.code(201).send(areaJson(await createArea(ctx, who, { name: body.name, kind: body.kind, coordinates: body.geometry.coordinates })));
  });

  app.patch(`${base}/:id`, async (request) => {
    const who = await writer(request);
    const id = resourceId(request.params, FUNCTIONAL_AREA_API_TEXTS.label);
    const version = ifMatchVersion(request.headers["if-match"]);
    const body = parseInput(patchSchema, request.body, "body");
    return areaJson(await updateArea(ctx, who, id, version, { ...(body.name === undefined ? {} : { name: body.name }), ...(body.kind === undefined ? {} : { kind: body.kind }), ...(body.geometry === undefined ? {} : { coordinates: body.geometry.coordinates }) }));
  });

  for (const [action, status] of [["disable", "disabled"], ["enable", "active"]] as const) {
    app.post(`${base}/:id/${action}`, async (request) => {
      const who = await writer(request);
      return areaJson(await setAreaStatus(ctx, who, resourceId(request.params, FUNCTIONAL_AREA_API_TEXTS.label), status));
    });
  }
}
