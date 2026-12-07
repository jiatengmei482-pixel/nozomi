/**
 * `/sales/v1` 的限流（需求「API 通用约定」：按令牌，报价 50 次/秒，其他 10 次/秒；超限 429 + `Retry-After`）。ADR 0023。
 *
 * 和登录限速（ADR 0008）同一种做法：固定时间窗、计数在数据库里（多实例也有效）、「先占用一次再判断」在一条 SQL 里原子完成，并发请求绕不过去。
 * 判断规则是 domain 的 `evaluateFixedWindow`。限流按渠道计（一个渠道的几个 API 客户端共用一个额度），令牌接口按来源地址计。
 */
import { MANUAL_QUOTE_LIMITS, QA_ACCEPTANCE_RULES, type ThrottleDecision, VIEW_LINK_REQUEST_LIMITS, VIEW_LINK_STAFF_LIMIT, evaluateFixedWindow } from "@nozomi/domain";
import type { Db } from "../db/context.ts";
import { AppError } from "../errors.ts";

export const SALES_RATE_LIMITS = {
  /** 报价：每个渠道每秒 50 次 */
  quote: { max: 50, windowMs: 1_000 },
  /** 其他接口（查报价）：每个渠道每秒 10 次 */
  other: { max: 10, windowMs: 1_000 },
  /** 换令牌：每个来源地址每秒 10 次 */
  token: { max: 10, windowMs: 1_000 },
  // 官网 /site/v1（ADR 0032）：按来源地址计（地址只存哈希），不占渠道自己的额度
  /** 官网询价：每个地址每分钟 30 次 */
  site_quote: { max: 30, windowMs: 60_000 },
  /** 官网下单：每个地址 10 分钟 10 次 */
  site_order: { max: 10, windowMs: 600_000 },
  /** 查订单（把链接发到下单邮箱，ADR 0061）：每个地址、订单号、邮箱各自的额度，见 domain 的 `VIEW_LINK_REQUEST_LIMITS` */
  site_lookup: VIEW_LINK_REQUEST_LIMITS.ip,
  site_link_order_hour: VIEW_LINK_REQUEST_LIMITS.orderHour,
  site_link_order_day: VIEW_LINK_REQUEST_LIMITS.orderDay,
  site_link_email_hour: VIEW_LINK_REQUEST_LIMITS.emailHour,
  site_link_email_day: VIEW_LINK_REQUEST_LIMITS.emailDay,
  /** 官网的地址搜索和反查（ADR 0044，每次可能花钱调谷歌）：每个地址每分钟 20 次 */
  site_places: { max: 20, windowMs: 60_000 },
  /** 官网的输入即提示和选中后取坐标（M8-02，ADR 0069 B1）：每输入几个字就调一次，每个地址每分钟 60 次；每天的额度见 `site_places_google_day` */
  site_autocomplete: { max: 60, windowMs: 60_000 },
  /**
   * 官网和嵌入组件的输入即提示、取坐标、搜索、反查合计，每个地址每天 300 次：一个人刷不光全站的每日上限。
   * M8-45 起只计**真要调谷歌**的（命中缓存、只有平台地点的不扣），在地址服务调谷歌前扣；用完了不 429，而是不调谷歌、`available: false` + `unavailable_reason: IP_DAILY_LIMIT`
   */
  site_places_google_day: { max: 300, windowMs: 86_400_000 },
  /** 官网路线小地图（M8-10，ADR 0072，可能花钱调谷歌静态地图）：每个地址每分钟 30 次（换主题、换尺寸各算一次） */
  site_route_map: { max: 30, windowMs: 60_000 },
  /** 同上，每个地址每天 200 次：一个人刷不光全站的每日上限 */
  site_route_map_day: { max: 200, windowMs: 86_400_000 },
  /** 人工报价申请（M8-21，ADR 0076，见 domain 的 `MANUAL_QUOTE_LIMITS`）：每个地址 15 分钟 3 次 */
  site_manual_quote: MANUAL_QUOTE_LIMITS.ip,
  /** 同上，每个地址每天 10 次（生来就按 /64 计） */
  site_manual_quote_day: MANUAL_QUOTE_LIMITS.ipDay,
  /** 同上，每个联系方式（邮箱、WhatsApp 的盲索引）每天 3 次：换地址也不能对同一个人刷 */
  site_manual_quote_contact: MANUAL_QUOTE_LIMITS.contactDay,
  /** 同上，全站每小时 300 次：换地址、换联系方式刷库时的总闸 */
  site_manual_quote_all: MANUAL_QUOTE_LIMITS.globalHour,
  /** 测试环境验收通道的解锁（M8-26，ADR 0078，见 domain 的 `QA_ACCEPTANCE_RULES`）：每个地址 15 分钟 10 次，成功失败都计 */
  site_qa_unlock: QA_ACCEPTANCE_RULES.unlockPerIp,
  /** 同上，全站每小时 30 次：换地址也猜不动口令 */
  site_qa_unlock_all: QA_ACCEPTANCE_RULES.unlockGlobal,
  /** 官网读预订草稿（M9E-01，ADR 0090）：每个地址每分钟 60 次，编号不可猜之外再挡一层枚举 */
  site_booking_draft: { max: 60, windowMs: 60_000 },
  /** 官网建行程单（M9T-03，ADR 0101 第三节第 1 小节）：每个地址每分钟 10 次 */
  site_trip: { max: 10, windowMs: 60_000 },
  /** 行程报价（一次 = 编排 + 最多 120 次段报价）：每个地址每分钟 5 次；不和 site_quote 共用 */
  site_trip_quote: { max: 5, windowMs: 60_000 },
  /** 同上，每个地址每天 50 次（一个键只有一个时间窗，所以另起一个键） */
  site_trip_quote_day: { max: 50, windowMs: 86_400_000 },
  /** AI 一句话行程（M9T-32，ADR 0104 第七节）：每个地址每分钟 3 次（IPv6 按 /64）；全站每天的额度按 trip_parse_runs 数（东京时间的自然日） */
  site_trip_parse: { max: 3, windowMs: 60_000 },
  /** 同上，每个地址每天 20 次 */
  site_trip_parse_day: { max: 20, windowMs: 86_400_000 },
  /** 嵌入组件建预订草稿（M9E-02，ADR 0090）：每个地址 10 分钟 30 次（IPv6 按 /64） */
  embed_draft_ip: { max: 30, windowMs: 600_000 },
  /** 同上，每个嵌入码每分钟 60 次 */
  embed_draft_key: { max: 60, windowMs: 60_000 },
  /** 嵌入组件的地址提示：每个嵌入码每分钟 600 次（每个地址另按官网的输入即提示额度算） */
  embed_places_key: { max: 600, windowMs: 60_000 },
  /** /embed/book 能不能被嵌入的核对（M9E-16，ADR 0095 第五节第 1 小节；Caddy 每打开一次嵌入页问一次）：每个地址每分钟 60 次，单独一档、不占 site_read */
  embed_frame_check: { max: 60, windowMs: 60_000 },
  /**
   * 包车经停顺序建议（M9P-20 P2，ADR 0096 第三节第 1 小节）：按预订会话、只数要调谷歌优化的请求，每分钟 5 次、每天 30 次；
   * 每个地址每天 25 次要调谷歌的请求；另有宽松兜底（全部请求都计）每分钟 60 次、每天 600 次。缓存命中、只重算报价的请求只受兜底和询价限频约束
   */
  site_order_suggestion_session: { max: 5, windowMs: 60_000 },
  site_order_suggestion_session_day: { max: 30, windowMs: 86_400_000 },
  site_order_suggestion_ip_google: { max: 25, windowMs: 86_400_000 },
  site_order_suggestion_ip: { max: 60, windowMs: 60_000 },
  site_order_suggestion_ip_day: { max: 600, windowMs: 86_400_000 },
  /** 订单页上传交通费凭证（M11-13）：照片较大，单独一档，每个地址 15 分钟 10 张（按地址的窗口都不超过 15 分钟，ADR 0045；另占 site_read） */
  site_upload: { max: 10, windowMs: 15 * 60_000 },
  /** 官网的其余接口（配置、城市、机场、订单页）：每个地址每分钟 120 次 */
  site_read: { max: 120, windowMs: 60_000 },
  /** 运营重发订单链接（ADR 0061）：同一张单每小时 5 次 */
  staff_view_link: VIEW_LINK_STAFF_LIMIT,
  /** 只读核对「回放最近 N 天询价」（M8-34，ADR 0086）：回放较重，每个员工 10 分钟 3 次 */
  staff_role_preview: { max: 3, windowMs: 600_000 },
} as const;

export type SalesRateScope = keyof typeof SALES_RATE_LIMITS;

/** 占用一次额度并判断这一次放不放行。在调用方的平台事务里执行。 */
export async function takeRateSlot(db: Db, bucket: string, scope: SalesRateScope, now: Date): Promise<ThrottleDecision> {
  const { max, windowMs } = SALES_RATE_LIMITS[scope];
  const result = await db.query<{ attempt_count: number; window_started_at: Date }>(
    `insert into sales_rate_limits (bucket, window_started_at, attempt_count) values ($1, $2, 1)
     on conflict (bucket) do update set
       attempt_count = case when sales_rate_limits.window_started_at <= $2::timestamptz - make_interval(secs => $3::double precision / 1000) then 1 else sales_rate_limits.attempt_count + 1 end,
       window_started_at = case when sales_rate_limits.window_started_at <= $2::timestamptz - make_interval(secs => $3::double precision / 1000) then $2 else sales_rate_limits.window_started_at end
     returning attempt_count, window_started_at`,
    [`${scope}:${bucket}`, now, windowMs],
  );
  const row = result.rows[0] as { attempt_count: number; window_started_at: Date };
  return evaluateFixedWindow({ attemptCount: row.attempt_count, windowStartedAt: row.window_started_at }, max, windowMs, now);
}

export function rateLimited(retryAfterSeconds: number): AppError {
  return new AppError(429, "RATE_LIMITED", "请求过于频繁，请稍后再试", { retry_after_seconds: retryAfterSeconds });
}
