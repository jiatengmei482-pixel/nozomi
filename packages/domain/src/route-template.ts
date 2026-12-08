/**
 * 常用线路（M9E-04）：运营在后台配好的包车行程，如「东京一日游」：新宿上车 → 浅草停 60 分钟 → 东京塔停 60 分钟 → 银座下车。
 * 客人在 `/book/new?route=<代码>` 选一条，页面预填上车点、经停点和停留、下车点（和建议出发时间）。
 *
 * - 线路**不存价格**：报价时和手填同样的地点一模一样地算（价格永远来自报价引擎）。
 * - 是平台的主数据，不属于任何供应商（没有 tenant_id）；供应商在库里和接口上都碰不到。
 * - 地点按预订草稿的口径核对（`bookingDraftStopIssues`：名称、7 位小数以内的坐标、停留 30 分钟一档 30–480），
 *   经停点最多 `CHARTER_ITINERARY_LIMITS.maxWaypoints` 个——存得下的线路，预填后页面和询价都不会拒。
 * - 状态：草稿（只在后台）、已发布（官网能选）、已下线（官网打开说「这条线路已下线」）。三种之间都能直接改。
 */
import { type BookingDraftIssueReason, type BookingDraftPoint, type BookingDraftWaypoint, bookingDraftStopIssues } from "./booking-draft.ts";
import { CHARTER_ITINERARY_LIMITS } from "./charter-itinerary-limits.ts";
import { hasVisibleText } from "./master-data.ts";

export const ROUTE_TEMPLATE_RULES = {
  /** 线路代码（写在链接里）：3–60 个字符 */
  codeMinLength: 3,
  codeMaxLength: 60,
  /** 名称每种语言最多几个字 */
  nameMaxLength: 100,
  /** 简介每种语言最多几个字 */
  summaryMaxLength: 500,
  /** 经停点最多几个：和包车询价同一个上限 */
  maxWaypoints: CHARTER_ITINERARY_LIMITS.maxWaypoints,
  /** 排序号的范围（小的排前面） */
  minSortOrder: -100_000,
  maxSortOrder: 100_000,
} as const;

/** 线路代码：小写字母、数字，用单个连字符分段（如 `tokyo-day-tour`）；建好后不能改 */
export const ROUTE_TEMPLATE_CODE_FORMAT = /^[a-z0-9]+(-[a-z0-9]+)*$/;

export const ROUTE_TEMPLATE_STATUSES = ["draft", "published", "archived"] as const;
export type RouteTemplateStatus = (typeof ROUTE_TEMPLATE_STATUSES)[number];

/** 名称、简介能写的语言：中文必填，日文、英文选填 */
export const ROUTE_TEMPLATE_LANGUAGES = ["zh", "ja", "en"] as const;
export type RouteTemplateLanguage = (typeof ROUTE_TEMPLATE_LANGUAGES)[number];
export type RouteTemplateText = { zh: string } & Partial<Record<Exclude<RouteTemplateLanguage, "zh">, string>>;

export type RouteTemplatePoint = BookingDraftPoint;
export type RouteTemplateWaypoint = BookingDraftWaypoint;

/** 一条线路里能编辑的内容（代码另算：只在新建时给） */
export interface RouteTemplateContent {
  name: RouteTemplateText;
  summary: RouteTemplateText | null;
  cityId: string;
  pickup: RouteTemplatePoint;
  waypoints: readonly RouteTemplateWaypoint[];
  dropoff: RouteTemplatePoint;
  /** 建议出发时间，当地 `HH:MM`；没有为 null */
  suggestedStart: string | null;
  sortOrder: number;
}

export type RouteTemplateIssueReason = BookingDraftIssueReason | "FORMAT" | "BLANK" | "UNTRIMMED" | "TOO_LONG";
export interface RouteTemplateIssue {
  /** 出问题的字段（请求体里的写法），如 `/waypoints/2/stay_minutes` */
  path: string;
  reason: RouteTemplateIssueReason;
}

const SUGGESTED_START_FORMAT = /^([01]\d|2[0-3]):[0-5]\d$/;

/** 线路代码的写法对不对（官网按代码查时，写法不对直接 404，不查库） */
export function isRouteTemplateCode(code: string): boolean {
  return code.length >= ROUTE_TEMPLATE_RULES.codeMinLength && code.length <= ROUTE_TEMPLATE_RULES.codeMaxLength && ROUTE_TEMPLATE_CODE_FORMAT.test(code);
}

/** 线路代码的问题：长度不对 `OUT_OF_RANGE`，写法不对 `FORMAT`；没问题 null */
export function routeTemplateCodeIssue(code: string): RouteTemplateIssue | null {
  if (code.length < ROUTE_TEMPLATE_RULES.codeMinLength || code.length > ROUTE_TEMPLATE_RULES.codeMaxLength) return { path: "/code", reason: "OUT_OF_RANGE" };
  return ROUTE_TEMPLATE_CODE_FORMAT.test(code) ? null : { path: "/code", reason: "FORMAT" };
}

/** 多语言文字：中文必填；每种语言是看得见的文字、首尾没有空白、不超过 `max` 个字 */
function textIssues(text: Readonly<Record<string, string | undefined>>, path: string, max: number, issues: RouteTemplateIssue[]): void {
  for (const [language, value] of Object.entries(text)) {
    if (value === undefined) continue;
    const at = `${path}/${language}`;
    if (!(ROUTE_TEMPLATE_LANGUAGES as readonly string[]).includes(language)) issues.push({ path: at, reason: "UNKNOWN_KEY" });
    else if (!hasVisibleText(value)) issues.push({ path: at, reason: "BLANK" });
    else if (value !== value.trim()) issues.push({ path: at, reason: "UNTRIMMED" });
    else if (value.length > max) issues.push({ path: at, reason: "TOO_LONG" });
  }
  if (text["zh"] === undefined) issues.push({ path: `${path}/zh`, reason: "REQUIRED" });
}

/**
 * 一条线路的内容能不能保存。没有问题返回空数组。城市在不在库里由接口查。
 * 经停点超过上限时只报 `/waypoints`，不再逐个核对。
 */
export function routeTemplateIssues(content: RouteTemplateContent): RouteTemplateIssue[] {
  const issues: RouteTemplateIssue[] = [];
  textIssues(content.name, "/name", ROUTE_TEMPLATE_RULES.nameMaxLength, issues);
  if (content.summary !== null) textIssues(content.summary, "/summary", ROUTE_TEMPLATE_RULES.summaryMaxLength, issues);
  issues.push(...bookingDraftStopIssues(content.pickup, "/pickup", "point"));
  if (content.waypoints.length > ROUTE_TEMPLATE_RULES.maxWaypoints) issues.push({ path: "/waypoints", reason: "OUT_OF_RANGE" });
  else for (const [index, waypoint] of content.waypoints.entries()) issues.push(...bookingDraftStopIssues(waypoint, `/waypoints/${index}`, "waypoint"));
  issues.push(...bookingDraftStopIssues(content.dropoff, "/dropoff", "point"));
  if (content.suggestedStart !== null && !SUGGESTED_START_FORMAT.test(content.suggestedStart)) issues.push({ path: "/suggested_start", reason: "FORMAT" });
  if (!Number.isInteger(content.sortOrder) || content.sortOrder < ROUTE_TEMPLATE_RULES.minSortOrder || content.sortOrder > ROUTE_TEMPLATE_RULES.maxSortOrder) issues.push({ path: "/sort_order", reason: "OUT_OF_RANGE" });
  return issues;
}
