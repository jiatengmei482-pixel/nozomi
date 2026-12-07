/**
 * `/site/v1`：官网（自营渠道）的公开接口（M3-05，ADR 0032）。浏览器直接调，不需要登录、也不持有任何渠道密钥。
 * 这里只做限速、校验、调用、返回；渠道身份在服务端（`SITE_CLIENT_ID`），业务流程和 `/sales/v1` 是同一批 service。
 *
 * 接新单（官网暂未开放时 503 `SITE_NOT_OPEN`）：
 * - `GET /site/v1/config`：开没开、币种、Stripe 的 publishable key（只有它）、客服电话（登记了才有，官网没开也给）；
 * - `GET /site/v1/cities`：能预订的城市和各自能订的品类（接送机、点对点、包车）；
 * - `GET /site/v1/cities/{id}/airports`：能预订接送机的机场；`GET …/charter-packages`：能选的包车套餐时长（M3-10）；
 * - `GET /site/v1/cities/{id}/places`：地址输入辅助——城市里的机场、车站、地标（主数据，不调外部地图服务，M3-10）；
 * - `GET /site/v1/places/search`、`GET /site/v1/places/reverse`：地址搜索、地图上那一点的地址（后端代调谷歌，密钥不进浏览器；
 *   每个地址每分钟 20 次、每天 300 次；谷歌出问题时 200 + `available: false`，页面退回常用地点和手填，M3-12，ADR 0044）；
 *   搜索可以不带城市（渠道授权的范围里搜），候选带类型（机场 / 其他），平台的机场、车站排在最前（M8-02，ADR 0069）；
 * - `GET /site/v1/places/autocomplete`、`GET /site/v1/places/details`：输入即提示和选中后取坐标（谷歌 Autocomplete / Place Details，同一个会话令牌；
 *   每个地址每分钟 60 次，和搜索、反查共用每天 300 次，M8-02，ADR 0069 B1）；
 * - `GET /site/v1/booking-drafts/{id}`：嵌入组件建的预订草稿（M9E-01，ADR 0090）：只给预订条件和到期时刻；过期、不存在、格式不对同一个 404（每个地址每分钟 60 次）；
 * - `GET /site/v1/fx/reference?to=`：订单币种 → 客人币种的参考汇率（只读汇率中心现在生效的汇率，只用于显示，M8-02，ADR 0069 B16）；
 * - `POST /site/v1/quotes`：询价，三种品类，可带附加服务（每个地址每分钟 30 次；报价带「这个车型能加哪些附加服务」，M8-02）；
 * - `POST /site/v1/quotes/by-points`：按两个坐标报价——认出机场和接机 / 送机 / 点对点后走同一个询价，顺带给路线的时间、距离（和询价共用每分钟 30 次，M8-02，ADR 0069 A1）；
 * - `GET /site/v1/route-map`：行程摘要的路线小地图（谷歌静态地图，后端代调、密钥不进浏览器；灰色调底图、品牌色路线；每个地址每分钟 30 次、每天 200 次；
 *   出不了图 503 `ROUTE_MAP_UNAVAILABLE`，`details.reason` 只有 `NOT_ENABLED`（页面用原来的地图）和 `UNAVAILABLE`（只显示时间和距离），M8-10，ADR 0072）；
 * - `GET /site/v1/itinerary-map`：包车行程地图（M9P-20 P1，ADR 0096）：`p=纬度,经度` 按行程顺序重复 2–12 次，编号标记（1 = 上车，最后 = 下车）；额度和失败同路线小地图；
 * - `GET /site/v1/itinerary-legs`：同一组点逐段的约多少分钟、多少米（没有经停的包车列表只作展示，和行程地图共用一次谷歌调用和缓存）；
 * - `POST /site/v1/orders`：下单（`Idempotency-Key`，每个地址 10 分钟 10 次），应答里有查看链接的令牌（只这一次）。
 * 测试环境的验收通道（M8-26，ADR 0078）：`POST / GET / DELETE /site/v1/qa-acceptance/session`；带有效验收会话 Cookie 时，城市、机场、包车套餐、
 * 询价（含按两个坐标）只看 QA 测试供应商的「验收可售」商品，下的是验收单。没带 Cookie 的请求和以前完全一样。
 * 客人自己的订单（凭查看链接的令牌 `Authorization: Bearer nzo_…`；一个令牌只对应一张单，路径里没有订单编号）：
 * - `POST /site/v1/orders/lookup`：订单号 + 下单邮箱，对上了把新链接发到下单邮箱（ADR 0061）。一律 202，不透露订单存不存在；
 *   按地址、订单号、邮箱限速（domain 的 `VIEW_LINK_REQUEST_LIMITS`），和订单存不存在无关；
 * - `GET /site/v1/order`、`GET …/order/payment`、`GET …/order/cancel-fee`、`POST …/order/cancel`、`PATCH /site/v1/order`、
 *   `POST …/order/landed`（我已落地）、`POST …/order/extra-charges/{chargeId}/dispute`（对加收提异议）。
 * 订单的应答是 `{ order, timeline, names }`：`order` 是 `/sales/v1` 同一份 `salesOrderJson`（没有结算价、加价比例；付款前没有中标供应商），
 * 只去掉落地信息里司机到达屏照片的文件编号（客人用不上）。
 */
import type { FastifyInstance, FastifyReply, FastifyRequest } from "fastify";
import type { CurrencyCode, LocalizedText, SellBreakdownItem } from "@nozomi/domain";
import { z } from "zod";
import { AIRPORT_SCENARIO_KINDS, FLIGHT_KINDS, FX_CURRENCIES, MESSAGING_APPS, ORDER_FIELD_LIMITS, PLACE_KINDS, PLACE_PAGE_LANGS, PRICE_LIMITS, QUOTE_RULES, SERVICE_CATEGORIES, STATIC_MAP_RULES, STATIC_MAP_THEMES, type RouteMapReason, isGooglePlaceId, isPlaceSessionToken, normalizePlaceQuery, placeQueryIssue, viewLinkLookupEmail, ITINERARY_MAP_RULES, arriveByIssue, type GuestLang } from "@nozomi/domain";
import { bearerToken } from "../auth/token.ts";
import type { AppContext } from "../context.ts";
import { AppError } from "../errors.ts";
import { notFound } from "../services/errors.ts";
import { cancelForChannel, previewCancellation } from "../services/cancellations.ts";
import { disputeExtraCharge } from "../services/extra-charges.ts";
import { changeForChannel } from "../services/order-changes.ts";
import { type SalesOrderView, getSalesOrderView, orderPaymentForChannel, reportGuestLanding } from "../services/orders.ts";
import {
  type SiteLink,
  type SitePlaceItem,
  type SiteQuote,
  type SiteQuoteInput,
  type QuotedCity,
  type SiteQuoteResult,
  type SiteTrip,
  type SiteWaypoint,
  placeSiteOrder,
  requestSiteOrderLink,
  resolveSiteLink,
  siteAirports,
  siteAutocomplete,
  siteCharterPackages,
  siteCharterAirports,
  siteAirportAt,
  siteCharterPackagesAt,
  siteCities,
  siteConfig,
  siteFxReference,
  siteOrderExtras,
  sitePlaceDetails,
  sitePlaces,
  sitePlaceByCode,
  siteQuotes,
  siteQuotesByPoints,
  siteReversePlace,
  siteItineraryLegs,
  takeSiteSessionSlot,
  type SiteItinerary,
  siteItineraryMap,
  siteRouteMap,
  siteSearchPlaces,
  sitePlacesGoogleGuard,
  placeUnavailableJson,
  takeSiteSlot,
} from "../services/site.ts";
import { salesMoney } from "../services/sales-quotes.ts";
import { siteOrderSuggestion } from "../services/order-suggestion.ts";
import { type InputIssue, idempotencyKey, ifMatchVersion, parseInput, passengerInput, resourceId, singleLine, uuidSchema, validationFailed } from "../validation.ts";
import { changeSchema, disputeSchema, feeJson, salesCancelSchema, salesFeeQuerySchema, toChangeInput } from "./order-actions.ts";
import { distanceJson, paymentJson, salesOrderJson } from "./sales.ts";
import { mapConfigJson } from "./areas.ts";
import type { OrderVehicleGroupRef } from "../repos/master-data.ts";
import { sitePublicSettings } from "../services/manual-quotes.ts";
import { readBookingDraftForSite } from "../services/booking-drafts.ts";
import { orderEntrySource, recordOrderEmbedSource, recordQuoteEmbedSources } from "../services/embed.ts";
import { QaAcceptanceHidden, currentQaAcceptance, endQaAcceptance, qaAcceptanceActive, sessionCookie, siteAudienceOf, unlockQaAcceptance } from "../services/qa-acceptance.ts";
import { errorBody } from "../errors.ts";
import { pathOnly } from "../logging.ts";
import { meetingGuideJson } from "../services/meeting-guide.ts";

type Json = Record<string, unknown>;

const pointSchema = z.object({ lng: z.number().min(-180).max(180), lat: z.number().min(-90).max(90) }).strict();

/**
 * 客人选的附加服务和数量（M8-02，ADR 0069 B15）：照原样交给报价引擎。同一项写两次、数量超出范围由报价引擎报 400；
 * 没有商品提供（或目录里没有这一项）的车型组报不出价（`ADDON_NOT_OFFERED`）。
 */
const addonsSchema = z
  .array(z.object({ addon_id: uuidSchema, quantity: z.number().int().min(1).max(QUOTE_RULES.maxAddonQuantity).default(1) }).strict())
  .max(QUOTE_RULES.maxAddonKinds)
  .default([]);
const addonsOf = (addons: z.output<typeof addonsSchema>): { addonId: string; quantity: number }[] => addons.map((addon) => ({ addonId: addon.addon_id, quantity: addon.quantity }));

/**
 * 地址联想里选中的那一项的名称（M8-20，ADR 0075 第四部分）：可选，只在一个价都报不出时记进「未覆盖需求」；不影响报价。
 * 页面只在客人从联想列表里选了地址时才带（手打的文字不带）。
 */
/** 询价里的草稿编号：不是字符串的照旧 400；超过 64 字的当没带（ADR 0090「格式不对一律忽略」，M9E-23） */
const draftIdSchema = z
  .string()
  .optional()
  .transform((value) => (value === undefined || value.length > 64 ? undefined : value));
const demandNameSchema = z.string().max(200).nullable().optional();

/**
 * 经停的指定到达时间（M9P-20 P3，ADR 0096 第三节第 6 小节）：可选，「当天 / 次日 + HH:MM」（用车当地时间），按「最晚到达」理解；
 * 必须晚于用车开始、不晚于开始 + 24 小时（在 `siteTripOf` 里按 `service_local` 核对）。只固定这个经停的位置、给司机看，不影响价格。
 */
export const arriveBySchema = z
  .object({
    day_offset: z.union([z.literal(0), z.literal(1)]),
    time: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, "写成 HH:MM（00:00–23:59）"),
  })
  .strict();

export const ARRIVE_BY_MESSAGES: Readonly<Record<"FORMAT" | "NOT_AFTER_START" | "TOO_LATE", string>> = {
  FORMAT: "指定到达时间写成当天或次日（day_offset 0 / 1）加 HH:MM",
  NOT_AFTER_START: "指定到达时间要晚于用车开始时间",
  TOO_LATE: "指定到达时间不能晚于用车开始后 24 小时",
};

/** 包车经停去掉没给的 `arrive_by`（不给时请求、快照里不带这个键，和以前逐字一样），并按用车时间核对给了的。 */
function waypointsOf(body: { waypoints?: z.output<typeof waypointSchema>[] | undefined; service_local: string }, issues: InputIssue[]): SiteWaypoint[] {
  return (body.waypoints ?? []).map(({ arrive_by: arriveBy, ...stop }, index) => {
    if (arriveBy === undefined) return stop;
    const issue = arriveByIssue(body.service_local, arriveBy);
    if (issue !== null) issues.push({ path: `/waypoints/${index}/arrive_by`, reason: issue, message: ARRIVE_BY_MESSAGES[issue] });
    return { ...stop, arrive_by: { day_offset: arriveBy.day_offset, time: arriveBy.time } };
  });
}

/**
 * 包车的经停点（ADR 0088）：名称、坐标、停留分钟，按顺序，最多 25 个（`QUOTE_RULES.maxWaypoints`，M9P-10 起只受路径接口上限）。
 * 只有包车能给（别的品类 400 `NOT_APPLICABLE`）；空数组和不给一样。
 */
const waypointSchema = z
  .object({
    name: z.string().trim().min(1).max(200),
    lat: z.number().min(-90).max(90),
    lng: z.number().min(-180).max(180),
    stay_minutes: z.number().int().min(0).max(1_440),
    arrive_by: arriveBySchema.optional(),
  })
  .strict();

/**
 * 询价请求：`category` 不填是接送机（M3-05 的请求照旧能用）。各品类要的字段：
 * 接送机 `airport_id` + `direction` + `address`；点对点 `pickup` + `dropoff`；包车 `pickup` + `dropoff` + `package_hours`
 * （下车点 M8-15 暂为可选，M8-19 新预订页加了下车地点输入框后改回必填，ADR 0073；`/sales/v1` 仍可选）。
 * `city_id`：接送机、点对点必填；包车可以不给（M9P-02，ADR 0093 第三节：服务器按上下车点匹配商品、自己找城市，应答的 `city` 是按哪个城市报的）。
 * 该给的没给是 `REQUIRED`，不该给的给了是 `NOT_APPLICABLE`（和 `/sales/v1` 同一种说法），见 `siteTripOf`。
 */
const quoteSchema = z
  .object({
    category: z.enum(SERVICE_CATEGORIES).default("airport_transfer"),
    city_id: uuidSchema.optional(),
    airport_id: uuidSchema.optional(),
    direction: z.enum(["pickup", "dropoff"]).optional(),
    address: pointSchema.optional(),
    pickup: pointSchema.optional(),
    dropoff: pointSchema.optional(),
    waypoints: z.array(waypointSchema).max(QUOTE_RULES.maxWaypoints, `最多 ${QUOTE_RULES.maxWaypoints} 个经停点，更多请联系客服定制`).optional(),
    // 包车按行程计价（ADR 0088 补充、ADR 0093 第四节）：服务器按路线、停留和商品的配置算预计用时、自动选套餐、收超公里（不收超时）；
    // 可以带 package_hours 手动升到更长的套餐（不短于预计用时才报，对外 PACKAGE_TOO_SHORT + min_package_hours）
    itinerary_pricing: z.boolean().optional(),
    package_hours: z.number().int().min(1).max(PRICE_LIMITS.maxPackageHours).optional(),
    service_local: z.string().regex(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/, "写成当地时间 YYYY-MM-DDTHH:mm"),
    passengers: z.number().int().min(1).max(60),
    luggage: z.number().int().min(0).max(60).default(0),
    addons: addonsSchema,
    pickup_name: demandNameSchema,
    dropoff_name: demandNameSchema,
    // 从嵌入组件的预订草稿来（M9E-02，ADR 0090）：只用于记来源，不影响报价；过期、不存在、格式不对（超过 64 字，M9E-23）的照常报价、不记
    draft_id: draftIdSchema,
  })
  .strict();

type QuoteBody = z.output<typeof quoteSchema>;
type TripField = "airport_id" | "direction" | "address" | "pickup" | "dropoff" | "package_hours";

const TRIP_FIELDS: Readonly<Record<QuoteBody["category"], readonly TripField[]>> = {
  airport_transfer: ["airport_id", "direction", "address"],
  point_to_point: ["pickup", "dropoff"],
  charter: ["pickup", "dropoff", "package_hours"],
};
const TRIP_FIELD_NAMES: Readonly<Record<TripField, string>> = { airport_id: "机场", direction: "接机还是送机", address: "地址那一端的坐标", pickup: "上车点的坐标", dropoff: "下车点的坐标", package_hours: "包车套餐时长" };
const CATEGORY_NAMES: Readonly<Record<QuoteBody["category"], string>> = { airport_transfer: "接送机", point_to_point: "点对点", charter: "包车" };

/** 按品类核对该给的字段给了、不该给的没给，换成服务层的行程。 */
export function siteTripOf(body: QuoteBody): SiteTrip {
  const itinerary = body.itinerary_pricing === true;
  if (itinerary && body.category !== "charter") throw validationFailed("body", [{ path: "/itinerary_pricing", reason: "NOT_APPLICABLE", message: "只有包车可以按行程计价" }]);
  const needed: readonly TripField[] = itinerary ? ["pickup", "dropoff"] : TRIP_FIELDS[body.category];
  // 按行程计价时套餐时长可给可不给（客人手动升档，ADR 0093 第四节第 7 条）
  const optional: readonly TripField[] = itinerary ? ["package_hours"] : [];
  const issues: InputIssue[] = [];
  for (const field of Object.keys(TRIP_FIELD_NAMES) as TripField[]) {
    if (optional.includes(field)) continue;
    const given = body[field] !== undefined;
    if (needed.includes(field) && !given) issues.push({ path: `/${field}`, reason: "REQUIRED", message: `${CATEGORY_NAMES[body.category]}要填${TRIP_FIELD_NAMES[field]}` });
    if (!needed.includes(field) && given) issues.push({ path: `/${field}`, reason: "NOT_APPLICABLE", message: `${CATEGORY_NAMES[body.category]}不用填${TRIP_FIELD_NAMES[field]}（请删掉）` });
  }
  const waypoints = waypointsOf(body, issues);
  if (waypoints.length > 0 && body.category !== "charter") issues.push({ path: "/waypoints", reason: "NOT_APPLICABLE", message: `${CATEGORY_NAMES[body.category]}不用填经停点（只有包车可以填，请删掉）` });
  if (issues.length > 0) throw validationFailed("body", issues);
  const { airport_id: airportId, direction, address, pickup, dropoff, package_hours: packageHours } = body;
  switch (body.category) {
    case "airport_transfer":
      return { category: "airport_transfer", airportId: airportId as string, direction: direction as "pickup" | "dropoff", address: address as { lng: number; lat: number } };
    case "point_to_point":
      return { category: "point_to_point", pickup: pickup as { lng: number; lat: number }, dropoff: dropoff as { lng: number; lat: number } };
    case "charter":
      if (itinerary) return { category: "charter_itinerary", pickup: pickup as { lng: number; lat: number }, dropoff: dropoff as { lng: number; lat: number }, waypoints, ...(packageHours === undefined ? {} : { packageHours }) };
      return { category: "charter", pickup: pickup as { lng: number; lat: number }, dropoff: dropoff as { lng: number; lat: number }, packageHours: packageHours as number, ...(waypoints.length === 0 ? {} : { waypoints }) };
  }
}

/**
 * 页面语言（M12-07，ADR 0108）：客人选的界面语言。地址搜索、输入即提示按关键字判断请求谷歌的语言，判断不出时用它；取坐标（没有同一会话的输入即提示时）、反查直接用它。
 * 不带时 `zh-CN`（嵌入组件不带时用嵌入码的默认语言）。
 */
const pageLangSchema = z.enum(PLACE_PAGE_LANGS).optional();
/** 地址搜索：关键字（规范化后 2–100 个字，见 domain 的 `placeQueryIssue`），城市可以不带（M8-02：在渠道授权的范围里搜）。 */
const placeSearchSchema = z.object({ city_id: uuidSchema.optional(), q: z.string().max(400), lang: pageLangSchema }).strict();
/** 输入即提示：关键字 + 浏览器生成的会话令牌（一次「输入 → 选中」同一个，见 domain 的 `isPlaceSessionToken`）。 */
const sessionSchema = z.string().refine(isPlaceSessionToken, "会话令牌是 16–36 个字母、数字、下划线或连字符（推荐用 UUID）");
export const placeAutocompleteSchema = z.object({ q: z.string().max(400), session: sessionSchema, lang: pageLangSchema }).strict();
/** 输入即提示选中之后：谷歌的地点 ID + 同一个会话令牌（不给也行，按单次计费）。 */
export const placeDetailsSchema = z.object({ id: z.string().refine(isGooglePlaceId, "不是谷歌地点 ID 的格式"), session: sessionSchema.optional(), lang: pageLangSchema }).strict();

/** 按两个坐标报价的一端：名称（客人看到的地址文字，只校验、不进日志）、坐标、地址搜索给的类型（手填的不给）。 */
const tripEndSchema = z
  .object({
    name: singleLine(300).refine((value) => value.trim() !== "", "请填地址"),
    lat: z.number().min(-90).max(90),
    lng: z.number().min(-180).max(180),
    kind: z.enum(PLACE_KINDS).optional(),
  })
  .strict();
const byPointsSchema = z
  .object({
    pickup: tripEndSchema,
    dropoff: tripEndSchema,
    service_local: z.string().regex(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/, "写成当地时间 YYYY-MM-DDTHH:mm"),
    passengers: z.number().int().min(1).max(60),
    luggage: z.number().int().min(0).max(60).default(0),
    addons: addonsSchema,
    pickup_name: demandNameSchema,
    dropoff_name: demandNameSchema,
    // 从嵌入组件的预订草稿来（M9E-02，ADR 0090）：只用于记来源，不影响报价；过期、不存在、格式不对（超过 64 字，M9E-23）的照常报价、不记
    draft_id: draftIdSchema,
  })
  .strict();

/** 路线小地图：起终点坐标、主题、尺寸（CSS 像素）、倍率（高清屏 2）。 */
const routeMapSchema = z
  .object({
    from_lat: z.coerce.number().finite().min(-90).max(90),
    from_lng: z.coerce.number().finite().min(-180).max(180),
    to_lat: z.coerce.number().finite().min(-90).max(90),
    to_lng: z.coerce.number().finite().min(-180).max(180),
    theme: z.enum(STATIC_MAP_THEMES).default("light"),
    width: z.coerce.number().int().min(STATIC_MAP_RULES.minWidth).max(STATIC_MAP_RULES.maxWidth),
    height: z.coerce.number().int().min(STATIC_MAP_RULES.minHeight).max(STATIC_MAP_RULES.maxHeight),
    scale: z.enum(["1", "2"]).default("1"),
  })
  .strict();
const ROUTE_MAP_REQUIRED = ["from_lat", "from_lng", "to_lat", "to_lng", "width", "height"] as const;

/** 包车行程地图的一个点：`lat,lng`（十进制度数） */
const itineraryPointSchema = z
  .string()
  .regex(/^-?\d{1,3}(?:\.\d{1,9})?,-?\d{1,3}(?:\.\d{1,9})?$/, "每个点写成「纬度,经度」")
  .transform((value) => {
    const [lat, lng] = value.split(",").map(Number) as [number, number];
    return { lat, lng };
  })
  .refine((point) => Math.abs(point.lat) <= 90 && Math.abs(point.lng) <= 180, "坐标超出范围");

/** 包车行程地图（ADR 0096）：`p` 按行程顺序重复 2–12 次（上车、经停、下车），主题、尺寸、倍率同路线小地图。 */
const itineraryMapSchema = z
  .object({
    p: z
      .union([z.string(), z.array(z.string())])
      .transform((value) => (Array.isArray(value) ? value : [value]))
      .pipe(z.array(itineraryPointSchema).min(ITINERARY_MAP_RULES.minPoints).max(ITINERARY_MAP_RULES.maxPoints)),
    theme: z.enum(STATIC_MAP_THEMES).default("light"),
    width: z.coerce.number().int().min(STATIC_MAP_RULES.minWidth).max(STATIC_MAP_RULES.maxWidth),
    height: z.coerce.number().int().min(STATIC_MAP_RULES.minHeight).max(STATIC_MAP_RULES.maxHeight),
    scale: z.enum(["1", "2"]).default("1"),
  })
  .strict();
const ITINERARY_MAP_REQUIRED = ["p", "width", "height"] as const;

/** 包车行程逐段的时长和里程（ADR 0096 第二节第 3 小节）：只有 `p`，规则同行程地图。 */
const itineraryLegsSchema = z.object({ p: itineraryMapSchema.shape.p }).strict();

const ROUTE_MAP_MESSAGES: Readonly<Record<RouteMapReason, string>> = {
  NOT_ENABLED: "路线图服务没有开通，请用页面上的地图",
  UNAVAILABLE: "路线图暂时出不了，请稍后再试",
};

/** 出不了图（ADR 0072）：页面按 `details.reason` 决定用原来的地图（NOT_ENABLED）还是只显示时间和距离（UNAVAILABLE）。 */
function routeMapUnavailable(reason: RouteMapReason): AppError {
  return new AppError(503, "ROUTE_MAP_UNAVAILABLE", ROUTE_MAP_MESSAGES[reason], { reason });
}

/**
 * 经停顺序建议（M9P-20 P2，ADR 0096 第三节）：`quote` 是和 `POST /site/v1/quotes` 同样的按行程计价询价，`refs` 和经停点一一对应（页面的不透明标识）；
 * 必须带当前顺序的 `quote_id` 或超长时的 `inquiry_ref`；`session` 是预订会话（预订草稿编号或页面生成的标识，只用来限频）。
 */
const orderSuggestionSchema = z
  .object({
    quote: quoteSchema,
    refs: z.array(z.string().regex(/^[A-Za-z0-9_-]{1,40}$/, "经停标识只能是 1–40 个字母、数字、- 或 _")).min(2).max(25),
    quote_id: z.string().regex(/^QT[0-9A-Z]{10,40}$/, "报价编号格式不对").optional(),
    inquiry_ref: uuidSchema.optional(),
    session: z.string().regex(/^[A-Za-z0-9_-]{8,64}$/, "会话标识是 8–64 个字母、数字、- 或 _"),
  })
  .strict();

/** 参考汇率：客人币种（汇率中心支持的币种，大写三位）。 */
const fxReferenceSchema = z.object({ to: z.enum(FX_CURRENCIES as [string, ...string[]]) }).strict();

/** 关键字规范化后核对长短（搜索、输入即提示同一个规则）。 */
export function placeQueryOf(raw: string): string {
  const query = normalizePlaceQuery(raw);
  const issue = placeQueryIssue(query);
  if (issue !== null) throw validationFailed("querystring", [{ path: "/q", reason: issue, message: issue === "TOO_SHORT" ? "请至少输入 2 个字（字母、数字、汉字或假名），如酒店名、地址" : "关键字太长了，最多 100 个字" }]);
  return query;
}

export function placeItemJson(item: SitePlaceItem): Json {
  return { source: item.source, id: item.id, name: item.name, address: item.address, location: item.location === null ? null : { lat: item.location.lat, lng: item.location.lng }, kind: item.kind };
}
/** 地图上一个位置：城市 + 坐标。 */
const placeReverseSchema = z
  .object({
    city_id: uuidSchema,
    lat: z.coerce.number().finite().min(-90).max(90),
    lng: z.coerce.number().finite().min(-180).max(180),
    lang: pageLangSchema,
  })
  .strict();

const text = (max: number) => z.string().max(max).nullable().default(null);
/** 下单时记下的客人语言（同 domain `GUEST_LANGS`；orders.guest_lang 的检查约束是同一组） */
const GUEST_ORDER_LANGS = ["zh", "ja", "en"] as const satisfies readonly GuestLang[];
const singleLineText = (max: number) => singleLine(max).nullable().default(null);
const orderSchema = z
  .object({
    quote_id: z.string().regex(/^QT\d{8}[0-9A-Z]{10}$/, "不是报价编号的格式"),
    passenger: passengerInput(),
    flight_no: text(20),
    flight_kind: z.enum(FLIGHT_KINDS).nullable().default(null),
    pickup_address: singleLineText(1_000),
    dropoff_address: singleLineText(1_000),
    messaging: z.object({ app: z.enum(MESSAGING_APPS), handle: z.string().max(200) }).strict().nullable().default(null),
    notes: text(2_000),
    // 客人勾选「同意保存支付方式，用于服务后加收」（第五轮决策 ⑤）；没勾不能下单
    save_payment_method: z.boolean(),
    // 举牌姓名、为他人预订时的乘车人姓名和电话 / WhatsApp（M8-32，ADR 0082）；都选填，乘车人姓名和电话要么都给、要么都不给
    sign_name: singleLineText(ORDER_FIELD_LIMITS.nameMax),
    passenger_name: singleLineText(ORDER_FIELD_LIMITS.nameMax),
    passenger_phone: singleLineText(40),
    // 客人下单时的页面语言（M11-04，ADR 0113 第 5 节）：客人邮件按它发；不给按中文，别的值 400
    lang: z.enum(GUEST_ORDER_LANGS).default("zh"),
  })
  .strict();

/** 解锁验收会话（M8-26，ADR 0078）：口令只在请求体里（不进网址、访问日志）。长度不在这里卡：不合格的口令照样按「不对」处理、照样计数 */
const qaUnlockSchema = z.object({ token: z.string().max(1_000) }).strict();

/** 查订单：订单号（不分大小写）+ 下单邮箱（全角转半角、不分大小写；手机号不行：链接只发邮箱，ADR 0061）。 */
const lookupSchema = z
  .object({
    order_no: z.string().trim().toUpperCase().regex(/^NZ\d{8}[0-9A-Z]{8}$/, "订单号是 NZ 开头的 18 位，如 NZ20261026AB12CD34"),
    email: z.string().max(400).transform((value, issue) => {
      const email = viewLinkLookupEmail(value);
      if (email === null) issue.addIssue({ code: "custom", message: "请填写下单时的邮箱" });
      return email ?? "";
    }),
  })
  .strict();

function linkJson(link: SiteLink): Json {
  return { token: link.token, expires_at: link.expiresAt.toISOString() };
}

/** 对外价明细的每一项（报价和订单同一个格式）：金额是客人支付币种；加价区域给现在的名称 */
function priceBreakdownJson(items: readonly SellBreakdownItem[], currency: CurrencyCode, areaNames: ReadonlyMap<string, LocalizedText>): Json[] {
  return items.map((item) => ({ kind: item.kind, amount: salesMoney(item.amountMinor, currency), area_name: item.areaId === null ? null : (areaNames.get(item.areaId) ?? null), stop_seqs: item.stopSeqs ?? null, ...(item.fromDropoff === true ? { from_dropoff: true } : {}), ...(item.scenario === undefined ? {} : { scenario: { kind: item.scenario.kind, airport_id: item.scenario.placeId, airport_name: item.scenario.name } }) }));
}

export function quoteJson(quote: SiteQuote): Json {
  const group = quote.vehicleGroup;
  return {
    quote_id: quote.quoteId,
    expires_at: quote.expiresAt,
    service_date: quote.serviceDate,
    urgent: quote.urgent,
    vehicle_group: { id: group.id, code: group.code, name: group.name, grade: group.grade, seats: group.seats, sample_models: group.sampleModels, combos: group.combos },
    package: quote.packageHours === null ? null : { hours: quote.packageHours, km: quote.packageKm },
    // 包车：这个价里含区域加价（上车或下车不在商品本身的区域里，ADR 0073）；只说明「含区域加价」，不单列金额
    includes_area_surcharge: quote.includesAreaSurcharge,
    // 点对点设了含公里数的价（M8-11，ADR 0073 第四部分）：含 X 公里、本次路线 D 米、超出 Z 公里 × 每公里对外价（已含在 price.total 里）；没设为 null
    distance: distanceJson(quote),
    // 计价方式（M8-30，ADR 0080）：客人页按它标「含里程费」（one_price_outside_km）/「按里程计价」（distance_only）
    pricing_basis: quote.pricingBasis,
    price: { total: salesMoney(quote.sellMinor, quote.currency), fx: quote.fx === null ? null : { rate: quote.fx.rate, as_of: quote.fx.asOf } },
    // 对外价的简单明细（ADR 0088 第 4 节）：基础价 / 套餐、上 / 下车加价、各途经区域、调价、其他费用；各项之和等于 price.total。不给结算价、不给加价比例
    price_breakdown: priceBreakdownJson(quote.sellBreakdown, quote.currency, quote.areaNames),
    free_wait_minutes: quote.freeWaitMinutes,
    cancel_policy: { category: quote.cancelPolicy.category, level: quote.cancelPolicy.level, tiers: quote.cancelPolicy.tiers.map((tier) => ({ min_hours_before: tier.minHoursBefore, fee_bp: tier.feeBp })) },
    // 只有目录信息（编码、名称、计费方式），不带供应商单价、也不带对外单价：价格只在加了之后重新询价的合计里（ADR 0069 B15）
    available_addons: quote.availableAddons.map((addon) => ({ id: addon.id, code: addon.code, name: addon.name, charge_unit: addon.chargeUnit })),
    // 包车按行程计价（ADR 0091 第一节、0093 第四节第 9 条）：中标商品的预计用时（分钟）、含不含经停点默认占用或整单缓冲、这个车型组自动选的档；别的报价没有这几项
    estimated_minutes: quote.itinerary?.estimatedMinutes ?? null,
    includes_buffer: quote.itinerary?.includesBuffer ?? null,
    auto_package_hours: quote.itinerary?.autoPackageHours ?? null,
    // 中标商品每个经停点的默认占用（分钟，M9P-20 P3）：页面按「用车时间 + 逐段行驶 + 停留 + 每站占用」算预计到达指定时间的经停，晚了只提示；没按行程计价为 null
    stop_occupancy_minutes: quote.itinerary?.stopOccupancyMinutes ?? null,
    // 超限提醒（M9P-10，规格步骤 5）：按中标商品的提醒线，`LONG_DURATION`（T 超过）、`LONG_DISTANCE`（全程超过），没超为空数组，仍可下单；没按行程计价为 null
    itinerary_warnings: quote.itineraryWarnings ?? null,
  };
}

/** 按哪个城市报的价（包车，M9P-02） */
export function quotedCityJson(city: QuotedCity | null): Json | null {
  return city === null ? null : { id: city.id, code: city.code, name: city.name, timezone: city.timezone };
}

/** 坐标参数 `lat,lng`（十进制度数） */
const latLngParam = z
  .string()
  .max(64)
  .regex(/^-?\d{1,3}(\.\d+)?(e-\d{1,3})?,-?\d{1,3}(\.\d+)?(e-\d{1,3})?$/i, "写成 纬度,经度，如 35.6812,139.7671")
  .transform((value) => {
    const [lat, lng] = value.split(",").map(Number) as [number, number];
    return { lat, lng };
  })
  .refine((point) => point.lat >= -90 && point.lat <= 90 && point.lng >= -180 && point.lng <= 180, "纬度在 -90 到 90、经度在 -180 到 180 之间");
const charterPackagesAtSchema = z.object({ pickup: latLngParam, dropoff: latLngParam }).strict();

function quoteResultJson(result: SiteQuoteResult): Json {
  // `waypoint_stop_seqs`：原因里有 WAYPOINT_NOT_PRICED 时是哪几个经停点（从 1 起，ADR 0088）；没有时不给（只增字段）
  const itinerary = result.itinerary === undefined ? {} : { itinerary_route: { legs: result.itinerary.legs.map((leg) => ({ minutes: leg.minutes, meters: leg.meters })), drive_minutes: result.itinerary.driveMinutes, stay_minutes: result.itinerary.stayMinutes, total_minutes: result.itinerary.totalMinutes, total_meters: result.itinerary.totalMeters } };
  return { currency: result.currency, ...itinerary, ...(result.inquiryRef === undefined ? {} : { inquiry_ref: result.inquiryRef }), quotes: result.quotes.map(quoteJson), unavailable: result.unavailable.map((entry) => ({ vehicle_group_id: entry.vehicleGroupId, reasons: entry.reasons, ...(entry.stopSeqs === undefined ? {} : { waypoint_stop_seqs: entry.stopSeqs }), ...(entry.minPackageHours === undefined ? {} : { min_package_hours: entry.minPackageHours }) })) };
}

/** 渠道看到的那一份订单，落地信息去掉司机到达屏照片的文件编号（照片只给平台和供应商核对）。 */
function guestOrderJson(view: SalesOrderView, now: Date): Json {
  // 官网订单页的经停点带指定到达时间（M9P-20 P3；渠道那一份去掉了，见 salesOrderJson）
  const order: Json = { ...salesOrderJson(view, now), waypoints: view.order.waypoints };
  const landing = order["landing"] as Json | null;
  if (landing === null) return order;
  const { driver_photo_file_id: _photo, ...guestLanding } = landing;
  return { ...order, landing: guestLanding };
}

/** 订单页的车型组：名称、座位数和车型标识的来源（代表车型、组合，M7-02）。车型组当前的值。 */
function siteOrderVehicleGroupJson(group: OrderVehicleGroupRef | null): Json | null {
  if (group === null) return null;
  return { code: group.code, name: group.name, seats: group.seats, sample_models: group.sampleModels, combos: group.combos.map((combo) => ({ passengers: combo.passengers, luggage: combo.luggage })) };
}

/**
 * 客人看到的订单：`order` 就是渠道看到的那一份（没有结算价、加价比例，付款前没有中标供应商），
 * 另加状态时间线（不含操作人和派车细节）和城市、机场、车型组的名称。
 */
async function siteOrderJson(ctx: AppContext, view: SalesOrderView): Promise<Json> {
  const extras = await siteOrderExtras(ctx, view);
  const source = await orderEntrySource(ctx, view.order.id);
  return {
    // 从嵌入组件来、下单时核对过白名单的「返回原网站」地址（M9E-02，ADR 0090）；没有为 null
    return_url: source.kind === "embed" ? source.returnUrl : null,
    // 从哪个入口下的单（M9E-05，需求 03 F2）：官网 `book`、嵌入组件 `embed`。只作统计，不作分佣或金额依据（来源能被伪造）
    source: source.kind,
    order: guestOrderJson(view, ctx.now()),
    timeline: extras.events.map((event) => ({ from_status: event.fromStatus, to_status: event.toStatus, reason: event.reason, occurred_at: event.occurredAt.toISOString() })),
    names: { city: extras.names.city, place: extras.names.place, vehicle_group: siteOrderVehicleGroupJson(extras.names.vehicleGroup) },
    // 对外价明细（M9W-04，ADR 0089 第 5 节）：包车按行程计价的单，下单时报价快照里那份明细，各项之和等于 order.price.total；别的单、旧单、对不上时为 null
    price_breakdown: extras.priceBreakdown === null ? null : priceBreakdownJson(extras.priceBreakdown, view.sale.currency, extras.areaNames),
    // 接机时去哪里找司机、在哪里上车（M12-06）：机场或各航站楼的集合地点、已核实的乘车处；不是接机、没登记时为空数组
    meeting_guide: meetingGuideJson(extras.meetingGuide),
  };
}

/** 和接口不存在时一模一样的 404（app.ts 的 `setNotFoundHandler`）：验收通道没开、口令不对时用，不透露这个接口存在。 */
function routeNotFound(request: FastifyRequest, reply: FastifyReply): FastifyReply {
  return reply.code(404).send(errorBody("NOT_FOUND", "接口不存在", { method: request.method, path: pathOnly(request.url) }));
}

/**
 * 测试环境的验收通道（M8-26，ADR 0078）：`POST` 解锁（口令在请求体里）、`GET` 看这个浏览器的会话、`DELETE` 结束。
 * 没开（没配口令、production）时三个都在解析请求体之前答 404，和接口不存在一样；口令不对也是同样的 404（另外计数、记审计）。
 */
function registerQaAcceptanceRoutes(app: FastifyInstance, ctx: AppContext): void {
  const path = "/site/v1/qa-acceptance/session";
  const hidden = async (request: FastifyRequest, reply: FastifyReply): Promise<void> => {
    if (!qaAcceptanceActive(ctx)) await routeNotFound(request, reply);
  };
  const hide = (request: FastifyRequest, reply: FastifyReply, err: unknown): FastifyReply => {
    if (err instanceof QaAcceptanceHidden) return routeNotFound(request, reply);
    throw err;
  };

  app.post(path, { onRequest: hidden }, async (request, reply) => {
    try {
      const input = parseInput(qaUnlockSchema, request.body, "body");
      const session = await unlockQaAcceptance(ctx, { token: input.token, ip: request.ip });
      return reply.code(201).header("set-cookie", sessionCookie(session.value)).send({ active: true, expires_at: session.expiresAt.toISOString() });
    } catch (err) {
      return hide(request, reply, err);
    }
  });

  app.get(path, { onRequest: hidden }, async (request, reply) => {
    try {
      const session = await currentQaAcceptance(ctx, request.headers.cookie);
      return { active: true, expires_at: session.expiresAt.toISOString() };
    } catch {
      // 没有有效会话时也答 404：不让人用 GET 探出测试环境开着验收通道（M8-26 验收观察）
      return routeNotFound(request, reply);
    }
  });

  app.delete(path, { onRequest: hidden }, async (request, reply) => {
    try {
      await endQaAcceptance(ctx, { cookieHeader: request.headers.cookie, ip: request.ip });
      return reply.code(204).header("set-cookie", sessionCookie(null)).send();
    } catch (err) {
      return hide(request, reply, err);
    }
  });
}

export function registerSiteRoutes(app: FastifyInstance, ctx: AppContext): void {
  registerQaAcceptanceRoutes(app, ctx);
  /** 这次请求看哪一类商品：没带验收会话是普通客人；带了要有效（M8-26，ADR 0078） */
  const audience = (request: FastifyRequest) => siteAudienceOf(ctx, request.headers.cookie);
  /** 凭查看链接：限速（按地址）后找到这一张单。 */
  const guest = async (request: FastifyRequest): Promise<{ orderId: string; channelId: string }> => {
    await takeSiteSlot(ctx, "site_read", { ip: request.ip });
    return resolveSiteLink(ctx, bearerToken(request.headers.authorization));
  };
  const orderView = async (who: { orderId: string; channelId: string }): Promise<Json> => {
    const view = await getSalesOrderView(ctx, who.channelId, who.orderId);
    if (view === null) throw notFound("订单");
    return siteOrderJson(ctx, view);
  };

  // 预订草稿（M9E-01，ADR 0090）：只给预订条件和到期时刻；过期、不存在、格式不对同一个 404
  app.get("/site/v1/booking-drafts/:id", async (request) => {
    await takeSiteSlot(ctx, "site_booking_draft", { ip: request.ip });
    const { id } = request.params as { id: string };
    // 嵌入页带 key、host（M9E-17）：多回一个 source_matches；两个都不带时应答和以前一样
    const query = request.query as Record<string, unknown>;
    const claimed = query["key"] !== undefined || query["host"] !== undefined;
    const text = (value: unknown): string | null => (typeof value === "string" && value.length <= 300 ? value : null);
    const found = await readBookingDraftForSite(ctx, id, claimed ? { key: text(query["key"]), host: text(query["host"]) } : null);
    return { draft: found.draft, expires_at: found.expiresAt.toISOString(), ...(found.sourceMatches === undefined ? {} : { source_matches: found.sourceMatches }) };
  });

  app.get("/site/v1/config", async (request) => {
    await takeSiteSlot(ctx, "site_read", { ip: request.ip });
    const config = await siteConfig(ctx);
    const settings = await sitePublicSettings(ctx);
    return {
      open: config.open,
      currency: config.currency,
      payments: config.payments === null ? null : { provider: config.payments.provider, publishable_key: config.payments.publishableKey },
      support_phone: ctx.config.siteSupportPhone,
      // 客服 WhatsApp 号码（M8-21，ADR 0076）：运营后台「官网设置」填的，纯数字；没填为 null，页面不显示 WhatsApp 按钮
      support_whatsapp: settings.supportWhatsapp,
      // 页面宽度（M8-28，ADR 0079）：standard / wide / full，没设过是 standard；官网外壳按它定最宽
      page_width: settings.pageWidth,
      // 浏览器加载谷歌地图用的密钥（M10-01 第 2 处）：运营后台「官网设置」填的，限定了网址和 API，本来就公开；没填为 null，页面不加载谷歌地图
      maps_browser_key: settings.mapsBrowserKey,
      // 地址搜索（谷歌，后端代调）和地图底图（ADR 0044、0015）：页面按这两项决定显示哪几种选地址的方式
      address_search: config.addressSearch,
      map_tiles: config.open ? mapConfigJson(ctx.config.mapTiles)["tiles"] : null,
    };
  });

  app.get("/site/v1/cities", async (request) => {
    await takeSiteSlot(ctx, "site_read", { ip: request.ip });
    const cities = await siteCities(ctx, await audience(request));
    return { items: cities.map((city) => ({ id: city.id, code: city.code, name: city.name, timezone: city.timezone, country_code: city.countryCode, center: { lat: city.center.lat, lng: city.center.lng }, categories: city.categories })) };
  });

  app.get("/site/v1/cities/:id/airports", async (request) => {
    await takeSiteSlot(ctx, "site_read", { ip: request.ip });
    const airports = await siteAirports(ctx, resourceId(request.params, "城市"), await audience(request));
    return { items: airports.map((airport) => ({ id: airport.id, code: airport.code, name: airport.name, location: { lng: airport.lng, lat: airport.lat } })) };
  });

  app.get("/site/v1/cities/:id/charter-packages", async (request) => {
    await takeSiteSlot(ctx, "site_read", { ip: request.ip });
    const hours = await siteCharterPackages(ctx, resourceId(request.params, "城市"), await audience(request));
    return { items: hours.map((value) => ({ hours: value })) };
  });

  /**
   * 按上下车点列包车套餐时长（M9P-02，ADR 0093 第三节第 3 条）：`?pickup=lat,lng&dropoff=lat,lng`。上下车点都落在某个包车商品的
   * 基础价区域或上下车加价区域里才有；`city` 是按哪个城市（一个都没匹配到为 null、`items` 为空）。按城市列的旧接口保留
   */
  app.get("/site/v1/charter-packages", async (request) => {
    await takeSiteSlot(ctx, "site_read", { ip: request.ip });
    const input = parseInput(charterPackagesAtSchema, request.query, "querystring");
    const found = await siteCharterPackagesAt(ctx, { pickup: input.pickup, dropoff: input.dropoff }, await audience(request));
    return { city: quotedCityJson(found.city), items: found.hours.map((value) => ({ hours: value })) };
  });

  /** 包车快捷入口能选的机场和航站楼（M9P-21，ADR 0098 第三节第 7 小节）：`?scenario=airport_start|airport_end` */
  app.get("/site/v1/charter-airports", async (request) => {
    await takeSiteSlot(ctx, "site_read", { ip: request.ip });
    const input = parseInput(z.object({ scenario: z.enum(AIRPORT_SCENARIO_KINDS) }).strict(), request.query, "querystring");
    const airports = await siteCharterAirports(ctx, input.scenario, await audience(request));
    return {
      items: airports.map((airport) => ({
        id: airport.id,
        code: airport.code,
        name: airport.name,
        city_id: airport.cityId,
        terminals: airport.terminals.map((terminal) => ({ id: terminal.id, code: terminal.code, name: terminal.name, location: { lng: terminal.lng, lat: terminal.lat } })),
      })),
    };
  });

  /**
   * 包车快捷入口按坐标认机场（业主 2026-11-19 第二次反馈）：`?lat=&lng=&kind=airport|other`（`kind` 是地址搜索给的类型，可不给）。
   * 认出的机场带坐标和登记的航站楼；点离某个航站楼 ≤ 500 米时 `terminal_id` 是它。认不出机场时 `airport` 为 null。
   */
  app.get("/site/v1/airports/at", async (request) => {
    await takeSiteSlot(ctx, "site_read", { ip: request.ip });
    // 留空的坐标是「没填」，不能被数字转换当成 0
    const coordinate = (min: number, max: number) => z.preprocess((value) => (typeof value === "string" && value.trim() === "" ? undefined : value), z.coerce.number().min(min).max(max));
    const input = parseInput(z.object({ lat: coordinate(-90, 90), lng: coordinate(-180, 180), kind: z.enum(["airport", "other"]).optional() }).strict(), request.query, "querystring");
    const found = await siteAirportAt(ctx, { lat: input.lat, lng: input.lng }, input.kind ?? null);
    const airport = found.airport;
    return {
      airport:
        airport === null
          ? null
          : {
              id: airport.id,
              code: airport.code,
              name: airport.name,
              city_id: airport.cityId,
              location: { lng: airport.lng, lat: airport.lat },
              terminals: airport.terminals.map((terminal) => ({ id: terminal.id, code: terminal.code, name: terminal.name, location: { lng: terminal.lng, lat: terminal.lat } })),
            },
      terminal_id: found.terminalId,
    };
  });

  app.get("/site/v1/cities/:id/places", async (request) => {
    await takeSiteSlot(ctx, "site_read", { ip: request.ip });
    const places = await sitePlaces(ctx, resourceId(request.params, "城市"));
    return { items: places.map((place) => ({ id: place.id, type: place.type, code: place.code, name: place.name, address: place.address, location: { lng: place.lng, lat: place.lat } })) };
  });

  /** 按编码取平台地点（M8-04，新预订页链接参数 from=NRT）：只读主数据、不调谷歌，和城市地点同一份读接口限速 */
  app.get("/site/v1/places/by-code", async (request) => {
    await takeSiteSlot(ctx, "site_read", { ip: request.ip });
    const raw = (request.query as { code?: unknown }).code;
    const code = typeof raw === "string" ? raw.trim() : "";
    if (!/^[A-Za-z0-9-]{1,32}$/.test(code)) throw validationFailed("querystring", [{ path: "/code", reason: "FORMAT", message: "地点编码只能是 1 到 32 位字母、数字和连字符" }]);
    const place = await sitePlaceByCode(ctx, code);
    return { id: place.id, type: place.type, code: place.code, name: place.name, address: place.address, location: { lng: place.lng, lat: place.lat } };
  });

  /**
   * 地址搜索、反查的限速：每个地址每分钟一份额度（防刷，入口就扣，超了 429）。
   * 每天的额度（M8-45，`site_places_google_day`）只在真要调谷歌时扣（命中缓存、只有平台地点的不扣），用完了不调谷歌、200 + `available: false` + `unavailable_reason`
   */
  const placeSlot = async (request: FastifyRequest): Promise<void> => {
    await takeSiteSlot(ctx, "site_places", { ip: request.ip });
  };

  app.get("/site/v1/places/search", async (request) => {
    await placeSlot(request);
    const input = parseInput(placeSearchSchema, request.query, "querystring");
    const found = await siteSearchPlaces(ctx, input.city_id ?? null, placeQueryOf(input.q), sitePlacesGoogleGuard(ctx, request.ip), input.lang ?? null);
    return { available: found.available, ...placeUnavailableJson(found.unavailableReason), items: found.items.map(placeItemJson) };
  });

  /** 输入即提示每输入几个字就调一次（页面防抖 300 毫秒）：每分钟的额度比搜索宽；每天的额度只计真调谷歌的，和搜索、反查共用（M8-45，见上） */
  const autocompleteSlot = async (request: FastifyRequest): Promise<void> => {
    await takeSiteSlot(ctx, "site_autocomplete", { ip: request.ip });
  };

  app.get("/site/v1/places/autocomplete", async (request) => {
    await autocompleteSlot(request);
    const input = parseInput(placeAutocompleteSchema, request.query, "querystring");
    const found = await siteAutocomplete(ctx, placeQueryOf(input.q), input.session, sitePlacesGoogleGuard(ctx, request.ip), input.lang ?? null);
    return { available: found.available, ...placeUnavailableJson(found.unavailableReason), items: found.items.map(placeItemJson) };
  });

  app.get("/site/v1/places/details", async (request) => {
    await autocompleteSlot(request);
    const input = parseInput(placeDetailsSchema, request.query, "querystring");
    const found = await sitePlaceDetails(ctx, input.id, input.session ?? null, sitePlacesGoogleGuard(ctx, request.ip), input.lang ?? null);
    return { available: found.available, ...placeUnavailableJson(found.unavailableReason), place: found.place === null ? null : { id: found.place.id, address: found.place.address, location: { lat: found.place.location.lat, lng: found.place.location.lng }, kind: found.place.kind } };
  });

  app.get("/site/v1/places/reverse", async (request) => {
    await placeSlot(request);
    // 留空的坐标是「没填」，不能被当成 0（数字转换会把空字符串变成 0）
    const query = (request.query ?? {}) as Record<string, unknown>;
    const missing = (["lat", "lng"] as const).filter((name) => query[name] === undefined || (typeof query[name] === "string" && (query[name] as string).trim() === ""));
    if (missing.length > 0) throw validationFailed("querystring", missing.map((name) => ({ path: `/${name}`, reason: "REQUIRED", message: name === "lat" ? "请给出纬度" : "请给出经度" })));
    const input = parseInput(placeReverseSchema, request.query, "querystring");
    const found = await siteReversePlace(ctx, input.city_id, { lat: input.lat, lng: input.lng }, sitePlacesGoogleGuard(ctx, request.ip), input.lang ?? null);
    return { available: found.available, ...placeUnavailableJson(found.unavailableReason), address: found.address };
  });

  // 按客人币种显示参考价（M8-02，ADR 0069 B16）：只读汇率中心现在生效的汇率，不拉外部服务；不可用时 200 + available false
  app.get("/site/v1/fx/reference", async (request) => {
    await takeSiteSlot(ctx, "site_read", { ip: request.ip });
    const input = parseInput(fxReferenceSchema, request.query, "querystring");
    const found = await siteFxReference(ctx, input.to as CurrencyCode);
    return { available: found.available, from: found.from, to: found.to, rate: found.rate, as_of: found.asOf, reason: found.reason };
  });

  /** 路线小地图（M8-10，ADR 0072）：每次可能花钱调谷歌静态地图（缓存命中不花钱），每个地址每分钟、每天各一份额度 */
  app.get("/site/v1/route-map", async (request, reply) => {
    await takeSiteSlot(ctx, "site_route_map", { ip: request.ip });
    await takeSiteSlot(ctx, "site_route_map_day", { ip: request.ip });
    // 留空的参数是「没填」，不能被当成 0（数字转换会把空字符串变成 0）
    const query = (request.query ?? {}) as Record<string, unknown>;
    const missing = ROUTE_MAP_REQUIRED.filter((name) => query[name] === undefined || (typeof query[name] === "string" && (query[name] as string).trim() === ""));
    if (missing.length > 0) throw validationFailed("querystring", missing.map((name) => ({ path: `/${name}`, reason: "REQUIRED", message: `请给出 ${name}` })));
    const input = parseInput(routeMapSchema, request.query, "querystring");
    const result = await siteRouteMap(ctx, {
      from: { lat: input.from_lat, lng: input.from_lng },
      to: { lat: input.to_lat, lng: input.to_lng },
      theme: input.theme,
      width: input.width,
      height: input.height,
      scale: input.scale === "2" ? 2 : 1,
    });
    if (!result.ok) throw routeMapUnavailable(result.reason);
    return reply
      .header("content-type", result.contentType)
      .header("cache-control", `private, max-age=${STATIC_MAP_RULES.browserMaxAgeSeconds}`)
      .header("x-content-type-options", "nosniff")
      .send(result.image);
  });

  /**
   * 包车行程地图（M9P-20 P1，ADR 0096）：多点静态路线图，编号 1 = 上车、经停依次、最后 = 下车。和路线小地图同一份每个地址的额度、
   * 同一个静态地图每日上限；折线计入路线的每日上限。出不了图同样 503 `ROUTE_MAP_UNAVAILABLE`（包车页面一律只显示行程列表，不用后备底图）。
   */
  app.get("/site/v1/itinerary-map", async (request, reply) => {
    await takeSiteSlot(ctx, "site_route_map", { ip: request.ip });
    await takeSiteSlot(ctx, "site_route_map_day", { ip: request.ip });
    const query = (request.query ?? {}) as Record<string, unknown>;
    const missing = ITINERARY_MAP_REQUIRED.filter((name) => query[name] === undefined || (typeof query[name] === "string" && (query[name] as string).trim() === ""));
    if (missing.length > 0) throw validationFailed("querystring", missing.map((name) => ({ path: `/${name}`, reason: "REQUIRED", message: `请给出 ${name}` })));
    const input = parseInput(itineraryMapSchema, request.query, "querystring");
    const result = await siteItineraryMap(ctx, { points: input.p, theme: input.theme, width: input.width, height: input.height, scale: input.scale === "2" ? 2 : 1 });
    if (!result.ok) throw routeMapUnavailable(result.reason);
    return reply
      .header("content-type", result.contentType)
      .header("cache-control", `private, max-age=${STATIC_MAP_RULES.browserMaxAgeSeconds}`)
      .header("x-content-type-options", "nosniff")
      .send(result.image);
  });

  /**
   * 包车行程逐段的约多少分钟、多少米（M9P-20，ADR 0096 第二节第 3 小节）：没有经停、按自选时长报价的包车不估路线，页面列表每段的时长和公里取地图折线那次调用的量，只作展示。
   * 和行程地图共用一次 computeRoutes 和它的缓存（同一组点先出了图就不再调谷歌），和路线小地图同一份每个地址的额度。取不到时 200 `{ available: false, legs: null }`。
   */
  app.get("/site/v1/itinerary-legs", async (request) => {
    await takeSiteSlot(ctx, "site_route_map", { ip: request.ip });
    await takeSiteSlot(ctx, "site_route_map_day", { ip: request.ip });
    const query = (request.query ?? {}) as Record<string, unknown>;
    if (query["p"] === undefined) throw validationFailed("querystring", [{ path: "/p", reason: "REQUIRED", message: "请给出 p" }]);
    const input = parseInput(itineraryLegsSchema, request.query, "querystring");
    const legs = await siteItineraryLegs(ctx, input.p);
    return { available: legs !== null, legs };
  });

  /**
   * 包车经停顺序建议（M9P-20 P2，ADR 0096 第三节）：只在经停点集合变了、或其他询价字段变了时由页面调用。
   * 宽松兜底按地址全部计数；按会话、按地址只数真要调谷歌优化的请求（缓存命中、只重算报价的不计）。超限只是不给建议（`RATE_LIMITED`），报价照常。
   */
  app.post("/site/v1/charter/order-suggestion", async (request) => {
    await takeSiteSlot(ctx, "site_order_suggestion_ip", { ip: request.ip });
    await takeSiteSlot(ctx, "site_order_suggestion_ip_day", { ip: request.ip });
    await takeSiteSlot(ctx, "site_quote", { ip: request.ip });
    const input = parseInput(orderSuggestionSchema, request.body, "body");
    if (input.quote_id === undefined && input.inquiry_ref === undefined) throw new AppError(400, "SUGGESTION_NEEDS_QUOTE", "请先询价，再申请建议顺序");
    const body = input.quote;
    if (body.category !== "charter" || body.itinerary_pricing !== true || (body.waypoints?.length ?? 0) !== input.refs.length) {
      throw validationFailed("body", [{ path: "/quote", reason: "NOT_APPLICABLE", message: "只有按行程计价、带经停点的包车询价能申请建议顺序，refs 个数要和经停点一样" }]);
    }
    const trip = siteTripOf(body);
    if (trip.category !== "charter_itinerary") throw validationFailed("body", [{ path: "/quote", reason: "NOT_APPLICABLE", message: "只有按行程计价的包车能申请建议顺序" }]);
    const seen = await audience(request);
    const result = await siteOrderSuggestion(ctx, {
      quote: { cityId: body.city_id ?? null, trip, serviceLocal: body.service_local, passengers: body.passengers, luggage: body.luggage, addons: addonsOf(body.addons), ...(seen === "acceptance" ? { audience: seen } : {}), log: request.log },
      refs: input.refs,
      quoteId: input.quote_id ?? null,
      inquiryRef: input.inquiry_ref ?? null,
      beforeGoogle: async () => {
        try {
          await takeSiteSessionSlot(ctx, "site_order_suggestion_session", input.session);
          await takeSiteSessionSlot(ctx, "site_order_suggestion_session_day", input.session);
          await takeSiteSlot(ctx, "site_order_suggestion_ip_google", { ip: request.ip });
          return true;
        } catch {
          return false;
        }
      },
    });
    if (result.suggestion === null) return { suggestion: null, reason: result.reason };
    const s = result.suggestion;
    const route = (itinerary: SiteItinerary) => ({ legs: itinerary.legs.map((leg) => ({ minutes: leg.minutes, meters: leg.meters })), drive_minutes: itinerary.driveMinutes, stay_minutes: itinerary.stayMinutes, total_minutes: itinerary.totalMinutes, total_meters: itinerary.totalMeters });
    return {
      suggestion: {
        order: s.order,
        saved_meters: s.savedMeters,
        saved_minutes: s.savedMinutes,
        current_itinerary_route: route(s.currentItinerary),
        itinerary_route: route(s.itinerary),
        request_key: s.requestKey,
        thresholds: { min_saved_meters: s.thresholds.minSavedMeters, min_saved_minutes: s.thresholds.minSavedMinutes },
        current_too_long: s.currentTooLong,
        quote_result: { ...(s.quoteResult.city === undefined ? {} : { city: quotedCityJson(s.quoteResult.city) }), ...quoteResultJson(s.quoteResult) },
      },
      reason: null,
    };
  });

  app.post("/site/v1/quotes", async (request) => {
    await takeSiteSlot(ctx, "site_quote", { ip: request.ip });
    const input = parseInput(quoteSchema, request.body, "body");
    // 接送机、点对点仍要城市（和以前同一种说法）；包车可以不给（M9P-02）
    if (input.city_id === undefined && input.category !== "charter") throw validationFailed("body", [{ path: "/city_id", message: "必填" }]);
    const seen = await audience(request);
    const quoteInput: SiteQuoteInput = {
      cityId: input.city_id ?? null,
      trip: siteTripOf(input),
      serviceLocal: input.service_local,
      passengers: input.passengers,
      luggage: input.luggage,
      addons: addonsOf(input.addons),
      demand: { ip: request.ip, pickupName: input.pickup_name ?? null, dropoffName: input.dropoff_name ?? null, log: request.log },
      ...(seen === "acceptance" ? { audience: seen } : {}),
      log: request.log,
    };
    const result = await siteQuotes(ctx, quoteInput);
    // 来源只做统计（ADR 0090）：记不下来只写日志，不影响报价
    await recordQuoteEmbedSources(ctx, input.draft_id, result.quotes.map((quote) => quote.quoteId)).catch((err: unknown) => request.log.warn({ event: "embed.quote_source_failed", code: (err as { code?: string }).code ?? null }, "报价来源没记下来"));
    // 包车带上按哪个城市报的（M9P-02）；别的品类不给（只增字段）
    return { ...(result.city === undefined ? {} : { city: quotedCityJson(result.city) }), ...quoteResultJson(result) };
  });

  app.post("/site/v1/quotes/by-points", async (request) => {
    await takeSiteSlot(ctx, "site_quote", { ip: request.ip });
    const input = parseInput(byPointsSchema, request.body, "body");
    const seen = await audience(request);
    const end = (value: z.output<typeof tripEndSchema>) => ({ lat: value.lat, lng: value.lng, kind: value.kind ?? null });
    const result = await siteQuotesByPoints(ctx, {
      pickup: end(input.pickup),
      dropoff: end(input.dropoff),
      serviceLocal: input.service_local,
      passengers: input.passengers,
      luggage: input.luggage,
      addons: addonsOf(input.addons),
      demand: { ip: request.ip, pickupName: input.pickup_name ?? null, dropoffName: input.dropoff_name ?? null, log: request.log },
      ...(seen === "acceptance" ? { audience: seen } : {}),
    });
    // 来源只做统计（ADR 0090）：记不下来只写日志，不影响报价
    await recordQuoteEmbedSources(ctx, input.draft_id, result.quotes.map((quote) => quote.quoteId)).catch((err: unknown) => request.log.warn({ event: "embed.quote_source_failed", code: (err as { code?: string }).code ?? null }, "报价来源没记下来"));
    return {
      trip_type: result.tripType,
      airport: result.airport === null ? null : { id: result.airport.id, code: result.airport.code, name: result.airport.name, matched_by: result.airport.matchedBy, distance_meters: result.airport.meters, flight_scope: result.airport.flightScope },
      // M8-33（ADR 0081）：认出机场但接送机商品报不出、改用点对点商品报的为 point_to_point，其余为 null；行程仍按接送机处理
      fallback_category: result.fallbackCategory,
      city: result.city,
      ...quoteResultJson(result),
      expires_at: result.expiresAt,
      route: result.route === null ? null : { minutes: result.route.minutes, meters: result.route.meters, polyline: result.route.polyline },
    };
  });

  app.post("/site/v1/orders", async (request, reply) => {
    await takeSiteSlot(ctx, "site_order", { ip: request.ip });
    const key = idempotencyKey(request.headers["idempotency-key"]);
    const input = parseInput(orderSchema, request.body, "body");
    const seen = await audience(request);
    const created = await placeSiteOrder(
      ctx,
      {
        quoteId: input.quote_id,
        idempotencyKey: key,
        details: {
          passenger: input.passenger,
          flightNo: input.flight_no,
          flightKind: input.flight_kind,
          pickupAddress: input.pickup_address,
          dropoffAddress: input.dropoff_address,
          messaging: input.messaging,
          notes: input.notes,
          channelOrderNo: null,
          savePaymentMethodConsent: input.save_payment_method,
          rider: { signName: input.sign_name, name: input.passenger_name, phone: input.passenger_phone },
        },
        guestLang: input.lang,
      },
      request.log,
      seen,
    );
    if (created.replayed) reply.header("idempotent-replayed", "true");
    // 来源只做统计（M9E-02，ADR 0090）：记不下来不影响下单
    await recordOrderEmbedSource(ctx, created.view.order.id, input.quote_id).catch((err: unknown) => request.log.warn({ event: "embed.order_source_failed", code: (err as { code?: string }).code ?? null }, "订单来源没记下来"));
    return reply.code(201).send({ ...(await siteOrderJson(ctx, created.view)), payment: created.payment === null ? null : paymentJson(created.payment), link: linkJson(created.link) });
  });

  // 对上、对不上、订单号不存在都是这一句：查单和发信在应答之后的后台任务里
  app.post("/site/v1/orders/lookup", async (request, reply) => {
    await takeSiteSlot(ctx, "site_lookup", { ip: request.ip });
    const input = parseInput(lookupSchema, request.body, "body");
    await requestSiteOrderLink(ctx, request.log, { orderNo: input.order_no, email: input.email });
    return reply.code(202).send({ status: "accepted" });
  });

  app.get("/site/v1/order", async (request) => orderView(await guest(request)));

  app.get("/site/v1/order/payment", async (request) => {
    const who = await guest(request);
    return { payment: paymentJson(await orderPaymentForChannel(ctx, who.channelId, who.orderId, request.log)) };
  });

  app.get("/site/v1/order/cancel-fee", async (request) => {
    const who = await guest(request);
    const query = parseInput(salesFeeQuerySchema, request.query, "querystring");
    return feeJson((await previewCancellation(ctx, { channelId: who.channelId }, who.orderId, query.reason, false)).quote, "sales");
  });

  app.post("/site/v1/order/cancel", async (request) => {
    const who = await guest(request);
    const input = parseInput(salesCancelSchema, request.body ?? {}, "body");
    const result = await cancelForChannel(ctx, who.channelId, who.orderId, input.reason, request.log);
    return { ...(await orderView(who)), replayed: result.kind === "cancelled" && result.replayed };
  });

  app.patch("/site/v1/order", async (request) => {
    const who = await guest(request);
    const version = ifMatchVersion(request.headers["if-match"]);
    const input = parseInput(changeSchema, request.body ?? {}, "body");
    const result = await changeForChannel(ctx, who.channelId, who.orderId, version, toChangeInput(input), request.log);
    const view = await orderView(who);
    return { ...view, change: ((view["order"] as Json)["changes"] as Json[]).find((change) => change["id"] === result.change.id) ?? null };
  });

  app.post("/site/v1/order/landed", async (request) => {
    const who = await guest(request);
    await reportGuestLanding(ctx, who.channelId, who.orderId);
    return orderView(who);
  });

  app.post("/site/v1/order/extra-charges/:chargeId/dispute", async (request) => {
    const who = await guest(request);
    const chargeId = resourceId({ id: (request.params as { chargeId?: unknown }).chargeId }, "加收");
    const input = parseInput(disputeSchema, request.body, "body");
    await disputeExtraCharge(ctx, who.channelId, who.orderId, chargeId, input.reason);
    const view = await orderView(who);
    return { ...view, extra_charge: ((view["order"] as Json)["extra_charges"] as Json[]).find((charge) => charge["id"] === chargeId) ?? null };
  });
}
