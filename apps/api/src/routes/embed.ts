/**
 * 嵌入组件（M9E-02，ADR 0090）。
 *
 * 运营后台（`embed.read` / `embed.manage`）：
 * - `GET /platform/v1/embed-keys`、`POST /platform/v1/embed-keys`：列表、新建（嵌入码由服务端生成）；
 * - `GET /platform/v1/embed-keys/{id}`、`PATCH /platform/v1/embed-keys/{id}`（`If-Match`）：详情（含合作网站要放的代码）、修改名称 / 白名单 / 默认值 / 外观 / 状态。
 *   外观 `layout`（M9E-10、M9E-14：auto / card / bar，默认 auto）由 `/embed/v1/config` 返回给组件，不写进要放的代码。
 *   预订页地址 `booking_url`（M9E-26，选填，必须落在这个嵌入码白名单的某个网站下）：填了并开了「允许整页嵌入」时，
 *   `snippet` 是①入口小程序（init 带 bookingUrl）、`booking_snippet` 是②预订程序（mountBooking）；否则只有①（不带 bookingUrl，和以前一样），
 *   `booking_snippet` 为 null，`snippet_fallback` 写原因。预订页地址只在后台和要放的代码里，`/embed/v1/config` 不返回它。
 *
 * 跨域只开在 `/embed/v1`（合作网站页面上的组件调用；查询串带 `key`）：
 * - `GET /embed/v1/config`：默认语言、默认标签、外观、主站地址（浏览器缓存 60 秒）；
 * - `GET /embed/v1/places/autocomplete`、`/places/details`：同官网的输入即提示（同样的每地址额度），另加每个嵌入码每分钟 600 次；
 * - `POST /embed/v1/booking-drafts`：建预订草稿（≤ 24 KB，`BOOKING_DRAFT_RULES.maxBytes`），返回编号和要跳转的主站地址。
 * 共同规则：`Origin` 规范化后完全等于这个嵌入码白名单的某一项才处理并回 `Access-Control-Allow-Origin`；
 * `null`、缺失、不在白名单、嵌入码不存在或停用一律 403 `EMBED_ORIGIN_NOT_ALLOWED`，不带 CORS 头。预检 `OPTIONS` 同样核对。
 * 被拒的具体原因（嵌入码不存在 / 停用 / 网站不在白名单）只写主站日志 `embed.gate_refused`（M9E-22），应答不区分。
 * 不开 `Access-Control-Allow-Credentials`。其他前缀（`/site/v1` 等）永远不带 CORS 头。
 *
 * 例外（M9E-16，ADR 0095 第五节第 1 小节）：`GET /embed/v1/frame-check?key=&host=` 只给 Caddy 在打开 `/embed/book` 时调（`forward_auth`），
 * 不走上面的 `Origin` 核对、不回任何 CORS 头，按查询参数 `host` 核对：能嵌 204 + `X-Nozomi-Frame-Ancestor: <host>`，
 * 不能一律 403（一页极简 HTML，`frame-ancestors 'none'`）；按来源地址单独限速，超了 429（同样等于不能嵌）。都不缓存。
 */
import type { FastifyInstance, FastifyReply, FastifyRequest } from "fastify";
import { z } from "zod";
import { BOOKING_DRAFT_RULES, EMBED_DELIVERIES, EMBED_KEY_STATUSES, EMBED_LANGS, EMBED_LAYOUTS, EMBED_RULES, EMBED_SERVICES, embedSnippets } from "@nozomi/domain";
import type { AppContext } from "../context.ts";
import { type EmbedGate, type EmbedKey, createEmbedDraft, embedOrderStats, createEmbedKey, embedGate, frameAncestorOf, getEmbedKey, listEmbedKeys, takeEmbedPlacesSlot, takeFrameCheckSlot, updateEmbedKey } from "../services/embed.ts";
import { AppError } from "../errors.ts";
import { authenticatePlatform, platformCredentials } from "../services/platform-auth.ts";
import { placeUnavailableJson, siteAutocomplete, sitePlaceDetails, sitePlacesGoogleGuard, takeSiteSlot } from "../services/site.ts";
import { versionRequired } from "../services/errors.ts";
import { ifMatchVersion, parseInput, resourceId } from "../validation.ts";
import { placeAutocompleteSchema, placeDetailsSchema, placeItemJson, placeQueryOf } from "./site.ts";

type Json = Record<string, unknown>;

const writeSchema = z
  .object({
    name: z.string().max(200),
    allowed_origins: z.array(z.string().max(300)).max(50),
    default_lang: z.enum(EMBED_LANGS),
    default_services: z.array(z.enum(EMBED_SERVICES)).max(4),
    // 选填（M9E-10）：新建不填按卡片，修改不填保持原值，原有的调用方不用改
    layout: z.enum(EMBED_LAYOUTS).optional(),
    // 选填（M9E-16，ADR 0095 Q13）：允许整页嵌入，新建不填按关，修改不填保持原值
    allow_host_page: z.boolean().optional(),
    // 选填（M9E-26）：预订页地址，null 或空白 = 清空；新建不填按没有，修改不填保持原值。写法和白名单由 embedKeyIssues 核对，这里只挡特别长的
    booking_url: z.string().max(4_000).nullable().optional(),
    note: z.string().max(2_000).nullable().default(null),
  })
  .strict();
const updateSchema = writeSchema.extend({ status: z.enum(EMBED_KEY_STATUSES) }).strict();
// delivery（M9E-16）：组件传了 bookingUrl 时带 host_page；没带按跳主站算
const draftBodySchema = z.object({ draft: z.unknown(), return_url: z.unknown().optional(), delivery: z.enum(EMBED_DELIVERIES).optional() }).strict();

/** frame-check 不能嵌时的应答正文：直接在地址栏打开时看得到这一句；在 iframe 里浏览器按 frame-ancestors 'none' 拦掉 */
const FRAME_REFUSED_HTML = '<!doctype html><html lang="zh"><head><meta charset="utf-8"><title>MoveGlobal</title></head><body><p>这个网站不能显示 MoveGlobal 预订页。</p></body></html>';

function embedKeyJson(ctx: AppContext, key: EmbedKey): Json {
  const snippets = embedSnippets(new URL(ctx.config.publicBaseUrl).origin, {
    key: key.key,
    lang: key.defaultLang,
    services: key.defaultServices,
    allowedOrigins: key.allowedOrigins,
    allowHostPage: key.allowHostPage,
    bookingUrl: key.bookingUrl,
  });
  return {
    id: key.id,
    key: key.key,
    name: key.name,
    allowed_origins: key.allowedOrigins,
    default_lang: key.defaultLang,
    default_services: key.defaultServices,
    layout: key.layout,
    allow_host_page: key.allowHostPage,
    booking_url: key.bookingUrl,
    status: key.status,
    note: key.note,
    version: key.version,
    created_at: key.createdAt.toISOString(),
    updated_at: key.updatedAt.toISOString(),
    snippet: snippets.entry,
    booking_snippet: snippets.booking,
    snippet_fallback: snippets.fallback,
  };
}

/** `key` 在查询串里；其余查询参数交给各接口自己的校验 */
function splitKey(query: unknown): { key: unknown; rest: Record<string, unknown> } {
  const { key, ...rest } = (query ?? {}) as Record<string, unknown>;
  return { key, rest };
}

function allowCors(reply: FastifyReply, gate: EmbedGate): void {
  reply.header("access-control-allow-origin", gate.origin);
  // 429 的 Retry-After 让组件读得到
  reply.header("access-control-expose-headers", "Retry-After");
  reply.header("vary", "Origin");
}

export function registerEmbedRoutes(app: FastifyInstance, ctx: AppContext): void {
  // ---- 运营后台 ----
  app.get("/platform/v1/embed-keys", async (request) => {
    await authenticatePlatform(ctx, platformCredentials(request), { action: "embed.read" });
    const [keys, stats] = await Promise.all([listEmbedKeys(ctx), embedOrderStats(ctx)]);
    // 订单数（M9E-21）：只在列表里给
    return { items: keys.map((key) => ({ ...embedKeyJson(ctx, key), order_stats: { paid_30d: stats.get(key.id)?.paid30d ?? 0, paid_total: stats.get(key.id)?.paidTotal ?? 0 } })) };
  });

  app.post("/platform/v1/embed-keys", async (request, reply) => {
    const principal = await authenticatePlatform(ctx, platformCredentials(request), { action: "embed.manage" });
    const body = parseInput(writeSchema, request.body, "body");
    const created = await createEmbedKey(ctx, principal, request.ip, { name: body.name, allowedOrigins: body.allowed_origins, defaultLang: body.default_lang, defaultServices: body.default_services, layout: body.layout, allowHostPage: body.allow_host_page, bookingUrl: body.booking_url, note: body.note });
    return reply.code(201).send(embedKeyJson(ctx, created));
  });

  app.get("/platform/v1/embed-keys/:id", async (request) => {
    await authenticatePlatform(ctx, platformCredentials(request), { action: "embed.read" });
    return embedKeyJson(ctx, await getEmbedKey(ctx, resourceId(request.params, "嵌入码")));
  });

  app.patch("/platform/v1/embed-keys/:id", async (request) => {
    const principal = await authenticatePlatform(ctx, platformCredentials(request), { action: "embed.manage" });
    const id = resourceId(request.params, "嵌入码");
    const header = request.headers["if-match"];
    if (header === undefined) throw versionRequired();
    const version = ifMatchVersion(header);
    const body = parseInput(updateSchema, request.body, "body");
    const updated = await updateEmbedKey(ctx, principal, request.ip, id, version, { name: body.name, allowedOrigins: body.allowed_origins, defaultLang: body.default_lang, defaultServices: body.default_services, layout: body.layout, allowHostPage: body.allow_host_page, bookingUrl: body.booking_url, note: body.note, status: body.status });
    return embedKeyJson(ctx, updated);
  });

  // ---- /embed/v1 ----
  // 嵌入码和 Origin 的核对放在 onRequest（解析请求体、限速之前，ADR 0090 第三节第 2 小节）：
  // 拒绝时只带 Vary: Origin；通过后这次请求的所有应答（含 400 / 413 / 429）都带 Access-Control-Allow-Origin，组件才读得到原因
  const gates = new WeakMap<FastifyRequest, EmbedGate>();
  const gateHook = async (request: FastifyRequest, reply: FastifyReply): Promise<void> => {
    reply.header("vary", "Origin");
    // 被拒的 403 也不让任何缓存保存
    reply.header("cache-control", "no-store");
    const { key } = splitKey(request.query);
    const gate = await embedGate(ctx, key, request.headers.origin, request.log);
    allowCors(reply, gate);
    reply.header("cache-control", "no-store");
    gates.set(request, gate);
  };
  const gateOf = (request: FastifyRequest): { gate: EmbedGate; rest: Record<string, unknown> } => {
    const gate = gates.get(request);
    if (gate === undefined) throw new Error("embed gate missing");
    return { gate, rest: splitKey(request.query).rest };
  };
  const guarded = { onRequest: gateHook };

  const preflight = (methods: string) => async (_request: FastifyRequest, reply: FastifyReply) => {
    reply.header("access-control-allow-methods", methods);
    reply.header("access-control-allow-headers", "content-type");
    reply.header("access-control-max-age", "600");
    return reply.code(204).send();
  };

  // 不挂 gateHook：没有 Origin 也照常判断，不回 CORS 头（文件头的例外）
  app.get("/embed/v1/frame-check", async (request, reply) => {
    reply.header("cache-control", "no-store");
    const refuse = (status: 403 | 429) =>
      reply.code(status).header("content-type", "text/html; charset=utf-8").header("content-security-policy", "default-src 'none'; frame-ancestors 'none'").header("x-frame-options", "DENY").send(FRAME_REFUSED_HTML);
    try {
      await takeFrameCheckSlot(ctx, request.ip);
    } catch (err) {
      if (!(err instanceof AppError) || err.statusCode !== 429) throw err;
      const retryAfter = err.details["retry_after_seconds"];
      if (typeof retryAfter === "number") reply.header("retry-after", retryAfter);
      return refuse(429);
    }
    const { key, host } = (request.query ?? {}) as Record<string, unknown>;
    const ancestor = await frameAncestorOf(ctx, key, host);
    if (ancestor === null) return refuse(403);
    return reply.code(204).header("x-nozomi-frame-ancestor", ancestor).send();
  });

  app.options("/embed/v1/config", guarded, preflight("GET"));
  app.get("/embed/v1/config", guarded, async (request, reply) => {
    const { gate } = gateOf(request);
    reply.header("cache-control", `private, max-age=${EMBED_RULES.configMaxAgeSeconds}`);
    return { lang: gate.embedKey.defaultLang, services: gate.embedKey.defaultServices, layout: gate.embedKey.layout, site_origin: new URL(ctx.config.publicBaseUrl).origin };
  });

  app.options("/embed/v1/places/autocomplete", guarded, preflight("GET"));
  app.get("/embed/v1/places/autocomplete", guarded, async (request) => {
    const { gate, rest } = gateOf(request);
    // 先按地址、再按嵌入码（同建草稿）：被限的地址不再消耗这个嵌入码的额度，一个地址打不满别人的
    await takeSiteSlot(ctx, "site_autocomplete", { ip: request.ip });
    await takeEmbedPlacesSlot(ctx, gate);
    const input = parseInput(placeAutocompleteSchema, rest, "querystring");
    // 每个地址每天的额度只在真调谷歌时扣，和官网同一份（M8-45）
    const found = await siteAutocomplete(ctx, placeQueryOf(input.q), input.session, sitePlacesGoogleGuard(ctx, request.ip), input.lang ?? gate.embedKey.defaultLang);
    return { available: found.available, ...placeUnavailableJson(found.unavailableReason), items: found.items.map(placeItemJson) };
  });

  app.options("/embed/v1/places/details", guarded, preflight("GET"));
  app.get("/embed/v1/places/details", guarded, async (request) => {
    const { gate, rest } = gateOf(request);
    // 先按地址、再按嵌入码（同建草稿）：被限的地址不再消耗这个嵌入码的额度，一个地址打不满别人的
    await takeSiteSlot(ctx, "site_autocomplete", { ip: request.ip });
    await takeEmbedPlacesSlot(ctx, gate);
    const input = parseInput(placeDetailsSchema, rest, "querystring");
    const found = await sitePlaceDetails(ctx, input.id, input.session ?? null, sitePlacesGoogleGuard(ctx, request.ip), input.lang ?? gate.embedKey.defaultLang);
    return { available: found.available, ...placeUnavailableJson(found.unavailableReason), place: found.place === null ? null : { id: found.place.id, address: found.place.address, location: { lat: found.place.location.lat, lng: found.place.location.lng }, kind: found.place.kind } };
  });

  app.options("/embed/v1/booking-drafts", guarded, preflight("POST"));
  app.post("/embed/v1/booking-drafts", { ...guarded, bodyLimit: BOOKING_DRAFT_RULES.maxBytes }, async (request, reply) => {
    const { gate } = gateOf(request);
    const body = parseInput(draftBodySchema, request.body, "body");
    const stored = await createEmbedDraft(ctx, gate, request.ip, { draft: body.draft, return_url: body.return_url, delivery: body.delivery }, request.log);
    const url = new URL("/book", ctx.config.publicBaseUrl);
    url.searchParams.set("draft", stored.id);
    return reply.code(201).send({ id: stored.id, expires_at: stored.expiresAt.toISOString(), url: url.href });
  });
}
