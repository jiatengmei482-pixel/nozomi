/**
 * 迁移建出来的库的结构检查（ADR 0003、ADR 0009、ADR 0010）。全部遍历系统目录，不写死「现在有哪些租户表」：
 * - 空库执行完迁移后，除了系统定义的角色清单和迁移记录，每张表都是 0 行（没有预置账号、租户、任何数据）。
 * - 每张表要么在「平台表」名单里，要么必须开启行级安全并且策略把读、写都限定在当前租户；
 *   放行跨租户访问的策略只能是下面逐条登记过的那几条。
 *   以后新增一张表而忘了开行级安全，这里会失败（最后一个测试验证了这一点确实会失败）。
 * - 三个权限角色在每张表上的权限是一张精确的清单：以后多给了权限、或把权限给了别的账号，这里会失败。
 * - 应用账号（服务进程连接数据库用的那个）自己没有任何表权限，不拥有任何表；所有表都属于迁移账号。
 */
import { after, before, test } from "node:test";
import assert from "node:assert/strict";
import { identityProblems, inspectDbIdentity } from "./db/identity.ts";
import { loadMigrationFiles, runMigrations } from "./db/migrate.ts";
import type { Pool } from "./db/pool.ts";
import { DB_ROLES, PLATFORM_DB_ROLE, PREAUTH_DB_ROLE, TENANT_DB_ROLE } from "./db/roles.ts";
import { type TestDatabase, createMigratedTestDatabase } from "./testing/db.ts";

/**
 * 不属于任何租户的表：平台账号与会话、登录限速、迁移记录、两张系统定义的角色清单，
 * 以及全平台共用的主数据（城市、地点、车型组、附加服务；ADR 0012；节假日日历，ADR 0018；汇率和拉取记录，ADR 0022；汇率人工锁定，ADR 0025），
 * 以及渠道、加价规则、双人复核、API 客户端、报价快照、询价日志、销售端限流（ADR 0023：平台的配置和交易记录，租户一律碰不到），
 * 以及订单的销售端一侧、收款、支付通知（ADR 0026：渠道、对外价、加价比例、支付服务的编号，租户一律碰不到），
 * 以及平台统一取消政策（ADR 0029：全平台一份，租户只读）、改期的对外价、退款（ADR 0029：客人那边的金额，租户碰不到），
 * 以及救援、救援单的平台一侧（ADR 0031：涉及几家供应商、有对外价和加价比例，租户碰不到），
 * 以及赔付表、异常队列、工单的内部备注和客人那边的赔付金额（ADR 0034：全平台一份 / 跨供应商 / 租户碰不到），
 * 以及付款批次（ADR 0040：一个批次里有几家供应商的账单）、运营后台填写的第三方密钥（ADR 0041：密文，租户碰不到），
 * 以及人工报价申请、跟进记录和官网设置（ADR 0076：客人的联系方式，只给平台的客服、运营），
 * 以及测试环境的验收会话和验收单被压下的邮件内容（ADR 0078：只给平台角色），
 * 以及共享库去重的标记（ADR 0083 补充：两个区域分属不同供应商，平台维护），
 * 以及嵌入组件的预订草稿、嵌入码和来源记录（ADR 0090：不属于任何供应商；来源只给平台，供应商看不到），
 * 以及包车旧价格清理的备份和记录（M9P-12：跨全部供应商的原始价格，只给迁移账号），
 * 以及常用线路（M9E-04：平台配的包车行程模板，不属于任何供应商）。新增平台表时加到这里。
 */
const PLATFORM_TABLES = [
  "addons",
  "approvals",
  "area_cleanup_backups",
  "area_cleanup_runs",
  "cancellation_policies",
  "channel_api_clients",
  "channel_cities",
  "channel_tenants",
  "channels",
  "cities",
  "compensation_tables",
  "email_login_codes",
  "embed_keys",
  "functional_areas",
  "fx_fetches",
  "fx_locks",
  "fx_rates",
  "holidays",
  "integration_secrets",
  "itinerary_route_polylines",
  "legacy_price_cleanup_backups",
  "legacy_price_cleanup_runs",
  "login_throttles",
  "manual_quote_request_events",
  "manual_quote_requests",
  "manual_quote_trip_links",
  "markup_rules",
  "notification_suppressions",
  "order_change_sales",
  "order_embed_sources",
  "order_exceptions",
  "order_payments",
  "order_refunds",
  "order_rescue_quotes",
  "order_rescues",
  "order_sales",
  "passenger_email_changes",
  "payment_events",
  "bank_files",
  "booking_drafts",
  "payout_batches",
  "place_api_usage",
  "places",
  "platform_recovery_codes",
  "platform_roles",
  "platform_sessions",
  "platform_users",
  "qa_acceptance_sessions",
  "quote_embed_sources",
  "quote_logs",
  "quotes",
  "route_api_usage",
  "route_estimates",
  "route_optimize_api_usage",
  "route_order_suggestions",
  "route_templates",
  "sales_rate_limits",
  "schema_migrations",
  "site_legal_settings",
  "site_lookup_failures",
  "site_order_links",
  "shared_area_duplicates",
  "site_settings",
  "static_map_api_usage",
  "static_map_images",
  "tenant_roles",
  "ticket_compensations",
  // 行程报价（M9T-02，ADR 0101）：跨供应商的行程单、方案、服务段、跨段费用
  "trip_fees",
  "trip_plans",
  "trip_segments",
  "trips",
  // AI 一句话行程（M9T-32，ADR 0104）：型号设置（全站一行）、调用记录（不含文字）
  "ai_trip_settings",
  "trip_parse_runs",
  "uncovered_demand_drops",
  "uncovered_demand_limits",
  "uncovered_demands",
  "ticket_notes",
  "vehicle_groups",
  "view_link_requests",
];
/** 迁移写入的系统常量（不是业务数据）：角色清单。其余的表在空库里必须是 0 行。 */
const SEEDED_CONSTANTS: Readonly<Record<string, number>> = { platform_roles: 10, tenant_roles: 5 };
/**
 * 三个权限角色在每张表上应有的权限，一项不多一项不少（ADR 0010「以后新增表时要做的事」）。
 * 新增一张表时：先想清楚哪个角色需要对它做什么，在迁移里授权，再登记到这里。
 */
const ROLE_GRANTS: Readonly<Record<string, Readonly<Record<string, string[]>>>> = {
  [TENANT_DB_ROLE]: {
    // 主数据：租户只读（ADR 0012）
    addons: ["SELECT"],
    // 调价规则：供应商自己的业务数据，可以真的删除（ADR 0018）
    adjust_rules: ["DELETE", "INSERT", "SELECT", "UPDATE"],
    // 计程价（M8-30，ADR 0080）：同价格规则
    distance_prices: ["DELETE", "INSERT", "SELECT", "UPDATE"],
    // 包车机场绑定（M9P-21，ADR 0098）：供应商自己的配置，整组替换（先删后建）
    charter_airport_bindings: ["DELETE", "INSERT", "SELECT", "UPDATE"],
    // 跨段规则配置（M9T-02，ADR 0101）：供应商整体替换，不删（商品删了级联）
    trip_rule_configs: ["INSERT", "SELECT", "UPDATE"],
    // 区域：供应商自己的业务数据，可以真的删除（ADR 0015）
    area_polygons: ["DELETE", "INSERT", "SELECT", "UPDATE"],
    areas: ["DELETE", "INSERT", "SELECT", "UPDATE"],
    audit_logs: ["INSERT", "SELECT"],
    // 子品牌：不删除（商品引用着它）
    brands: ["INSERT", "SELECT", "UPDATE"],
    cities: ["SELECT"],
    // 汇率：主数据，租户只读（ADR 0022）；拉取记录不给租户
    fx_rates: ["SELECT"],
    // 节假日日历：平台维护，租户只读
    holidays: ["SELECT"],
    // 每日库存：供应商自己的业务数据，清除就是删行（ADR 0019）
    inventory_days: ["DELETE", "INSERT", "SELECT", "UPDATE"],
    // 创建类接口的幂等键：过期的键在再次使用时删除
    idempotency_keys: ["DELETE", "INSERT", "SELECT", "UPDATE"],
    // 订单和状态流水（ADR 0026）：没付款的单接口层再过滤掉。派车、履约回传（M3-02，ADR 0027）：订单只能改派车和履约的列（触发器按语句检查），状态流水只追加
    order_events: ["INSERT", "SELECT"],
    orders: ["SELECT", "UPDATE"],
    // 取消政策（ADR 0029）：平台统一，供应商后台只读展示
    cancellation_policies: ["SELECT"],
    // 改单（ADR 0029）：供应商看得到改了什么；确认改期在平台事务里生效（要改用车时间和结算价）
    order_changes: ["SELECT"],
    // 供应商后台的待办（ADR 0060）：只读，点「知道了」在平台事务里
    order_todos: ["SELECT"],
    // 事后加收（ADR 0029）：供应商提交、撤回（触发器只许撤回异议期内的）
    order_extra_charges: ["INSERT", "SELECT", "UPDATE"],
    // 救援单、应扣款项（ADR 0031）：供应商只看；接 / 拒救援单在平台事务里做（租户编号只来自令牌）
    order_rescue_offers: ["SELECT"],
    tenant_deductions: ["SELECT"],
    // 账单、明细、经过（ADR 0040）：供应商只看；确认、提异议在平台事务里做（租户编号只来自令牌）
    statement_events: ["SELECT"],
    statement_lines: ["SELECT"],
    statements: ["SELECT"],
    // 收款账户（ADR 0051）：供应商只看（查询不取密文列）；提交、撤回在平台事务里做（租户编号只来自令牌）
    payout_accounts: ["SELECT"],
    // 名称、法定名称、登记号的修改申请（ADR 0071）：供应商只看；提交、撤回在平台事务里做（租户编号只来自令牌）
    tenant_profile_changes: ["SELECT"],
    // 派车记录、照片、联系记录、定位、no-show 申请（ADR 0027）：只追加
    order_assignments: ["INSERT", "SELECT"],
    order_contacts: ["INSERT", "SELECT"],
    order_files: ["INSERT", "SELECT"],
    order_locations: ["INSERT", "SELECT"],
    order_no_show_claims: ["INSERT", "SELECT"],
    // 客人评价、履约事件、合同、状态记录、每日评分、提醒（ADR 0028）：供应商只读自己的
    order_reviews: ["SELECT"],
    // 司机链接：吊销要改（ADR 0027）
    driver_links: ["INSERT", "SELECT", "UPDATE"],
    // 司机链接邮件的发送请求（ADR 0058）：只能追加
    driver_link_emails: ["INSERT", "SELECT"],
    // 司机、车辆：不删，停用（ADR 0027）
    drivers: ["INSERT", "SELECT", "UPDATE"],
    vehicles: ["INSERT", "SELECT", "UPDATE"],
    // Webhook（ADR 0027）：订阅可以删；投递排队、手动重推；尝试记录只追加
    tenant_webhooks: ["DELETE", "INSERT", "SELECT", "UPDATE"],
    webhook_attempts: ["INSERT", "SELECT"],
    webhook_deliveries: ["INSERT", "SELECT", "UPDATE"],
    // 通知中心（ADR 0049）：发件箱只能追加（读不了）；发送记录只读（策略限定发给自己这家的）；免打扰读写
    notification_events: ["INSERT"],
    notifications: ["SELECT"],
    tenant_notification_settings: ["INSERT", "SELECT", "UPDATE"],
    places: ["SELECT"],
    // 价格规则：可以真的删除（ADR 0018）
    price_rules: ["DELETE", "INSERT", "SELECT", "UPDATE"],
    // 商品：草稿可以真的删除；它选的区域、车型组、调度人每次保存整体替换
    product_areas: ["DELETE", "INSERT", "SELECT", "UPDATE"],
    // 商品编号的流水号
    product_code_seq: ["USAGE"],
    product_dispatchers: ["DELETE", "INSERT", "SELECT", "UPDATE"],
    product_vehicle_groups: ["DELETE", "INSERT", "SELECT", "UPDATE"],
    products: ["DELETE", "INSERT", "SELECT", "UPDATE"],
    tenant_contracts: ["SELECT"],
    // 资质（ADR 0028）：供应商只能提交和看，审核结论只有平台能写；文件只能上传和读
    tenant_documents: ["INSERT", "SELECT"],
    tenant_files: ["INSERT", "SELECT"],
    tenant_notices: ["SELECT"],
    // 派车、到达由供应商和司机的回传写入；策略只放开这两类（ADR 0052）
    tenant_performance_events: ["INSERT", "SELECT"],
    // 企业信息：供应商自己填
    tenant_profiles: ["INSERT", "SELECT", "UPDATE"],
    tenant_roles: ["SELECT"],
    tenant_score_daily: ["SELECT"],
    // 完成两步验证时把会话从「待验证」改成「已验证」（触发器只放行这一种改法，ADR 0111）
    tenant_sessions: ["DELETE", "INSERT", "SELECT", "UPDATE"],
    // 两步验证的恢复码（ADR 0111）：整组替换、用掉时记时间
    tenant_recovery_codes: ["DELETE", "INSERT", "SELECT", "UPDATE"],
    tenant_status_events: ["SELECT"],
    tenant_users: ["INSERT", "SELECT", "UPDATE"],
    tenants: ["SELECT"],
    // 工单和对话（ADR 0034）：供应商只看和自己有关的；回复、申诉在平台事务里做（要改工单状态，租户编号只来自令牌）
    ticket_messages: ["SELECT"],
    tickets: ["SELECT"],
    vehicle_groups: ["SELECT"],
  },
  [PLATFORM_DB_ROLE]: {
    // 主数据：平台可读、可新增、可修改，不能删（只停用）
    addons: ["INSERT", "SELECT", "UPDATE"],
    // 报价用到的租户表对平台只读：比价要把所有供应商的商品放在一起算（ADR 0020）
    adjust_rules: ["SELECT"],
    distance_prices: ["SELECT"],
    charter_airport_bindings: ["SELECT"],
    trip_rule_configs: ["SELECT"],
    // 行程报价（M9T-02，ADR 0101）：编排接口重写方案（先删后插）、清理任务删过期行程
    trips: ["DELETE", "INSERT", "SELECT", "UPDATE"],
    trip_plans: ["DELETE", "INSERT", "SELECT"],
    trip_segments: ["DELETE", "INSERT", "SELECT"],
    trip_fees: ["DELETE", "INSERT", "SELECT"],
    // 双人复核（ADR 0023）：发起、写结论；不删
    approvals: ["INSERT", "SELECT", "UPDATE"],
    area_polygons: ["SELECT"],
    areas: ["SELECT"],
    audit_logs: ["INSERT", "SELECT"],
    brands: ["SELECT"],
    // 渠道（ADR 0023）：渠道和 API 客户端只增改不删（停用、吊销）；授权名单整体替换，所以能删
    channel_api_clients: ["INSERT", "SELECT", "UPDATE"],
    channel_cities: ["DELETE", "INSERT", "SELECT"],
    channel_tenants: ["DELETE", "INSERT", "SELECT"],
    channels: ["INSERT", "SELECT", "UPDATE"],
    cities: ["INSERT", "SELECT", "UPDATE"],
    // 汇率中心（ADR 0022）：拉取记录要改状态（结束、确认、放弃）；汇率只追加，保留全部历史
    fx_fetches: ["INSERT", "SELECT", "UPDATE"],
    // 汇率人工锁定（ADR 0025）：批准时写入，解锁、取代、到期改状态；不删。租户没有任何权限
    fx_locks: ["INSERT", "SELECT", "UPDATE"],
    fx_rates: ["INSERT", "SELECT"],
    // 节假日日历：写错了删掉重填，所以平台可以删
    holidays: ["DELETE", "INSERT", "SELECT", "UPDATE"],
    // 每日库存：下单预占、付款扣减、超时释放（ADR 0026）；不删
    inventory_days: ["SELECT", "UPDATE"],
    // 加价规则：软删除，只增改
    markup_rules: ["INSERT", "SELECT", "UPDATE"],
    // 订单（ADR 0026）：销售端下单、支付回调、超时取消都在平台事务里；状态流水只追加；订单的销售端一侧只追加；收款、支付通知要改状态；都不删
    order_events: ["INSERT", "SELECT", "UPDATE"],
    // 客人评价（ADR 0028）：只追加
    order_reviews: ["INSERT", "SELECT", "UPDATE"],
    order_payments: ["INSERT", "SELECT", "UPDATE"],
    // 改期后对外价按原加价比例重算：平台只改 sell_minor（触发器按语句检查，ADR 0029）
    order_sales: ["INSERT", "SELECT", "UPDATE"],
    // 取消政策（ADR 0029）：批准时追加新版本，不改不删
    cancellation_policies: ["INSERT", "SELECT"],
    // 改单、改期的对外价、事后加收、退款（ADR 0029）：都不删；改期的对外价只追加；加收由供应商提交，平台改状态
    order_change_sales: ["INSERT", "SELECT"],
    order_changes: ["INSERT", "SELECT", "UPDATE"],
    order_todos: ["INSERT", "SELECT", "UPDATE"],
    order_extra_charges: ["SELECT", "UPDATE"],
    order_refunds: ["INSERT", "SELECT", "UPDATE"],
    // 救援改派（ADR 0031）：救援、救援单、应扣款项要改状态，救援单的平台一侧只追加；都不删
    order_rescue_offers: ["INSERT", "SELECT", "UPDATE"],
    order_rescue_quotes: ["INSERT", "SELECT"],
    order_rescues: ["INSERT", "SELECT", "UPDATE"],
    tenant_deductions: ["INSERT", "SELECT", "UPDATE"],
    // 账单与付款批次（ADR 0040）：都不删；明细只改作废时间（触发器按语句检查），经过只追加
    payout_batches: ["INSERT", "SELECT", "UPDATE"],
    statement_events: ["INSERT", "SELECT"],
    statement_lines: ["INSERT", "SELECT", "UPDATE"],
    statements: ["INSERT", "SELECT", "UPDATE"],
    // 收款账户、转账文件、文件条目（ADR 0051）：都不删；内容不可变，触发器按语句检查
    bank_file_items: ["INSERT", "SELECT", "UPDATE"],
    bank_files: ["INSERT", "SELECT", "UPDATE"],
    payout_accounts: ["INSERT", "SELECT", "UPDATE"],
    // 供应商的资料修改申请（ADR 0071）：不删；内容不可变，触发器按语句检查
    tenant_profile_changes: ["INSERT", "SELECT", "UPDATE"],
    orders: ["INSERT", "SELECT", "UPDATE"],
    payment_events: ["INSERT", "SELECT", "UPDATE"],
    // 派车和履约（ADR 0027）：运营后台订单详情只读查看司机、车辆、派车记录、司机链接（只有哈希）、照片、联系记录、定位、no-show 申请
    // 进入救援时作废原来的司机链接（ADR 0031）：平台只改吊销的两列（触发器按语句检查）
    driver_links: ["SELECT", "UPDATE"],
    // 司机链接邮件的发送请求（ADR 0058）：后台任务只记「没有发送记录就结束了」，触发器只放行那两列
    driver_link_emails: ["SELECT", "UPDATE"],
    drivers: ["SELECT"],
    order_assignments: ["SELECT"],
    // 脱敏（ADR 0055）：触发器只放行手写的那一列，只有已脱敏的单才能改
    order_contacts: ["SELECT", "UPDATE"],
    order_files: ["SELECT"],
    order_locations: ["SELECT"],
    // no-show 审核（ADR 0034）：平台只改结论的三列（触发器按语句检查）
    order_no_show_claims: ["SELECT", "UPDATE"],
    vehicles: ["SELECT"],
    // Webhook（ADR 0027）：推送任务读订阅（含加密的密钥）、投递并记结果，付款确认时排队，运营后台查看和手动重推
    tenant_webhooks: ["SELECT"],
    webhook_attempts: ["INSERT", "SELECT"],
    webhook_deliveries: ["INSERT", "SELECT", "UPDATE"],
    // 通知中心（ADR 0049）：发件箱、发送记录由后台任务读写，不删；免打扰发送前要读
    notification_events: ["INSERT", "SELECT", "UPDATE"],
    notifications: ["INSERT", "SELECT", "UPDATE"],
    tenant_notification_settings: ["SELECT"],
    places: ["INSERT", "SELECT", "UPDATE"],
    // 运营后台填写的第三方密钥（ADR 0041）：填写、更换、清空（删行回落到配置文件）
    integration_secrets: ["DELETE", "INSERT", "SELECT", "UPDATE"],
    // 两步验证的恢复码（ADR 0030）：整组替换（所以能删）、用掉时记时间
    platform_recovery_codes: ["DELETE", "INSERT", "SELECT", "UPDATE"],
    // 角色（ADR 0030）：每个请求读权限；自建角色可以新建、修改（复核通过时）、删除（没人用时）；内置角色的行由触发器保护
    platform_roles: ["DELETE", "INSERT", "SELECT", "UPDATE"],
    // 会话：完成两步验证时改状态和过期时间（触发器只放行这一种改法，ADR 0030）
    platform_sessions: ["DELETE", "INSERT", "SELECT", "UPDATE"],
    platform_users: ["INSERT", "SELECT", "UPDATE"],
    price_rules: ["SELECT"],
    product_areas: ["SELECT"],
    // 调度人对平台只读：运营后台只读查看商品、上架校验数调度人（ADR 0021）
    product_dispatchers: ["SELECT"],
    // 商品对平台只读：停用主数据之前数「有多少已上架的商品在用」（ADR 0016），运营后台查看商品（ADR 0021）
    product_vehicle_groups: ["SELECT"],
    products: ["SELECT"],
    // 询价日志：追加，下单后改「有没有下单」（ADR 0026）；报价快照：只追加
    quote_logs: ["INSERT", "SELECT", "UPDATE"],
    quotes: ["INSERT", "SELECT"],
    // 路线预估（ADR 0042）：缓存覆盖写、写入时顺手删过期的；每日调用计数只增改
    route_estimates: ["DELETE", "INSERT", "SELECT", "UPDATE"],
    route_api_usage: ["INSERT", "SELECT", "UPDATE"],
    place_api_usage: ["INSERT", "SELECT", "UPDATE"],
    // 官网路线小地图（ADR 0072）：图片缓存覆盖写、写入时顺手删过期的；每日调用计数只增改
    static_map_images: ["DELETE", "INSERT", "SELECT", "UPDATE"],
    static_map_api_usage: ["INSERT", "SELECT", "UPDATE"],
    // 包车行程地图（M9P-20，ADR 0096）：一次带中间点的折线缓存，覆盖写、写入时顺手删过期的
    itinerary_route_polylines: ["DELETE", "INSERT", "SELECT", "UPDATE"],
    // 包车经停顺序建议（M9P-20 P2，ADR 0096 第三节）：建议顺序缓存覆盖写、写入时顺手删过期的；优化调用的每日计数只增改
    route_order_suggestions: ["DELETE", "INSERT", "SELECT", "UPDATE"],
    route_optimize_api_usage: ["INSERT", "SELECT", "UPDATE"],
    // /sales/v1 的限流计数
    sales_rate_limits: ["INSERT", "SELECT", "UPDATE"],
    // 未覆盖需求（ADR 0075）：记录时新增、累加次数；保留期清理删 365 天以前的；限流窗口、「被限掉」计数同样增改、清理
    uncovered_demands: ["DELETE", "INSERT", "SELECT", "UPDATE"],
    uncovered_demand_limits: ["DELETE", "INSERT", "SELECT", "UPDATE"],
    uncovered_demand_drops: ["DELETE", "INSERT", "SELECT", "UPDATE"],
    // 官网的订单查看链接（ADR 0032）：只追加，到有效期自然失效
    site_order_links: ["INSERT", "SELECT"],
    // 官网找回订单的失败记录（ADR 0032）：一次失败一行，超过 24 小时的写入时顺手删
    site_lookup_failures: ["DELETE", "INSERT", "SELECT"],
    // 运营重发官网订单链接（ADR 0061）：一次一行；审核有结论时改状态、清掉新邮箱
    view_link_requests: ["INSERT", "SELECT", "UPDATE"],
    // 运营代改乘客邮箱的复核（ADR 0065）：一次一行；审核有结论时改状态、清掉两个地址
    passenger_email_changes: ["INSERT", "SELECT", "UPDATE"],
    // 人工报价申请（ADR 0076）：客人提交一行；客服改状态、指派；清除任务清空密文（不删行）。跟进记录只追加，清除时清空备注的密文
    manual_quote_requests: ["INSERT", "SELECT", "UPDATE"],
    manual_quote_request_events: ["INSERT", "SELECT", "UPDATE"],
    // 人工报价申请关联行程单（M9T-08，ADR 0101 第十三节）：提交时追加一行，不改不删
    manual_quote_trip_links: ["INSERT", "SELECT"],
    // 官网设置（ADR 0076）：全站一行，第一次保存时写入
    site_settings: ["INSERT", "SELECT", "UPDATE"],
    // 法律文案的待补项（M9E-24，ADR 0107）：全站一行，第一次保存时写入
    site_legal_settings: ["INSERT", "SELECT", "UPDATE"],
    // 功能区域（M12-08）：运营画、改、停用（停用是改状态），不删
    functional_areas: ["INSERT", "SELECT", "UPDATE"],
    // 常用线路（M9E-04）：运营新增、编辑、发布、下线（改状态），不删
    route_templates: ["INSERT", "SELECT", "UPDATE"],
    // AI 一句话行程（M9T-32，ADR 0104）：型号设置只改不删；调用记录 90 天后由清理任务删
    ai_trip_settings: ["INSERT", "SELECT", "UPDATE"],
    trip_parse_runs: ["DELETE", "INSERT", "SELECT", "UPDATE"],
    // 共享库去重（M8-31b，ADR 0083 补充）：标记一行，撤销时记撤销人和时间；不删
    shared_area_duplicates: ["INSERT", "SELECT", "UPDATE"],
    // 预订草稿（ADR 0090）：建一次、不改；读的时候只读没过期的；清理任务删过期的
    booking_drafts: ["DELETE", "INSERT", "SELECT"],
    // 嵌入码（ADR 0090）：新建、修改白名单和状态；不删（停用）
    embed_keys: ["INSERT", "SELECT", "UPDATE"],
    // 询价和订单的来源（ADR 0090）：只追加
    quote_embed_sources: ["INSERT", "SELECT"],
    order_embed_sources: ["INSERT", "SELECT"],
    // 测试环境的验收会话（ADR 0078）：解锁时一行，结束时记结束时间；不删
    qa_acceptance_sessions: ["INSERT", "SELECT", "UPDATE"],
    // 验收单被压下没发的邮件内容（ADR 0078）：一封一行，只追加
    notification_suppressions: ["INSERT", "SELECT"],
    // 供应商入驻（ADR 0028）：合同版本、状态记录、履约事件、提醒只追加；资质只改审核结论；每日评分同一天重算时覆盖；企业信息只读；文件只追加
    tenant_contracts: ["INSERT", "SELECT"],
    tenant_documents: ["SELECT", "UPDATE"],
    tenant_files: ["INSERT", "SELECT"],
    tenant_notices: ["INSERT", "SELECT"],
    // 申诉成立时撤销那张工单记下的履约事件（ADR 0034），所以能删
    tenant_performance_events: ["DELETE", "INSERT", "SELECT"],
    // 平台改企业信息（ADR 0071）
    tenant_profiles: ["INSERT", "SELECT", "UPDATE"],
    tenant_score_daily: ["INSERT", "SELECT", "UPDATE"],
    tenant_status_events: ["INSERT", "SELECT"],
    // 重置供应商账号的两步验证时作废整组恢复码；运营后台数剩几个（ADR 0111）
    tenant_recovery_codes: ["DELETE", "SELECT"],
    tenant_users: ["INSERT", "SELECT", "UPDATE"],
    tenants: ["INSERT", "SELECT", "UPDATE"],
    // 赔付表（ADR 0034）：批准时追加新版本，不改不删
    compensation_tables: ["INSERT", "SELECT"],
    // 异常队列（ADR 0034）：系统生成、认领、关闭；不删
    order_exceptions: ["INSERT", "SELECT", "UPDATE"],
    // 工单（ADR 0034）：工单改状态；对话、内部备注只追加；赔付记录登记另付；都不删
    ticket_compensations: ["INSERT", "SELECT", "UPDATE"],
    ticket_messages: ["INSERT", "SELECT", "UPDATE"],
    ticket_notes: ["INSERT", "SELECT", "UPDATE"],
    tickets: ["INSERT", "SELECT", "UPDATE"],
    vehicle_groups: ["INSERT", "SELECT", "UPDATE"],
  },
  [PREAUTH_DB_ROLE]: {
    audit_logs: ["INSERT"],
    email_login_codes: ["DELETE", "INSERT", "SELECT", "UPDATE"],
    login_throttles: ["DELETE", "INSERT", "SELECT", "UPDATE"],
    schema_migrations: ["SELECT"],
  },
};

interface PolicyShape {
  roles: string[];
  /** pg_policy.polcmd：* = 全部，r = 读，a = 插入，w = 修改，d = 删除 */
  cmd: string;
  using: string | null;
  check: string | null;
}

/**
 * 不限定在当前租户的策略，逐条登记（ADR 0010）：平台角色的跨租户访问，和登录前角色追加匿名登录失败记录。
 * 除此之外的每一条策略都必须把读和写限定在当前租户。
 */
const CROSS_TENANT_POLICIES: Readonly<Record<string, PolicyShape>> = {
  "tenants.tenants_platform": { roles: [PLATFORM_DB_ROLE], cmd: "*", using: "true", check: "true" },
  "tenant_users.tenant_users_platform": { roles: [PLATFORM_DB_ROLE], cmd: "*", using: "true", check: "true" },
  // 重置供应商账号的两步验证（ADR 0111）
  "tenant_recovery_codes.tenant_recovery_codes_platform": { roles: [PLATFORM_DB_ROLE], cmd: "*", using: "true", check: "true" },
  "audit_logs.audit_logs_platform_read": { roles: [PLATFORM_DB_ROLE], cmd: "r", using: "true", check: null },
  "products.products_platform_read": { roles: [PLATFORM_DB_ROLE], cmd: "r", using: "true", check: null },
  "product_vehicle_groups.product_vehicle_groups_platform_read": { roles: [PLATFORM_DB_ROLE], cmd: "r", using: "true", check: null },
  // 报价用到的租户表：平台只读（ADR 0020）
  // 调度人：运营后台只读查看商品（ADR 0021）
  ...Object.fromEntries(["brands", "areas", "area_polygons", "product_areas", "price_rules", "adjust_rules", "distance_prices", "inventory_days", "product_dispatchers", "charter_airport_bindings", "trip_rule_configs"].map((table) => [`${table}.${table}_platform_read`, { roles: [PLATFORM_DB_ROLE], cmd: "r", using: "true", check: null }])),
  // 订单：销售端下单、支付回调、超时取消、运营后台查看（ADR 0026）
  "orders.orders_platform": { roles: [PLATFORM_DB_ROLE], cmd: "*", using: "true", check: "true" },
  "order_events.order_events_platform": { roles: [PLATFORM_DB_ROLE], cmd: "*", using: "true", check: "true" },
  // 派车和履约、Webhook 订阅：运营后台只读查看，推送任务读订阅（ADR 0027）
  ...Object.fromEntries(["drivers", "vehicles", "order_assignments", "driver_links", "order_files", "order_contacts", "order_locations", "order_no_show_claims", "tenant_webhooks"].map((table) => [`${table}.${table}_platform_read`, { roles: [PLATFORM_DB_ROLE], cmd: "r", using: "true", check: null }])),
  // Webhook 投递：付款确认时排队、推送任务投递、运营后台手动重推（ADR 0027）
  "webhook_deliveries.webhook_deliveries_platform": { roles: [PLATFORM_DB_ROLE], cmd: "*", using: "true", check: "true" },
  // 待办：改单、取消、救援都在平台事务里写（ADR 0060）
  "order_todos.order_todos_platform": { roles: [PLATFORM_DB_ROLE], cmd: "*", using: "true", check: "true" },
  "notification_events.notification_events_platform": { roles: [PLATFORM_DB_ROLE], cmd: "*", using: "true", check: "true" },
  "notifications.notifications_platform": { roles: [PLATFORM_DB_ROLE], cmd: "*", using: "true", check: "true" },
  "tenant_notification_settings.tenant_notification_settings_platform_read": { roles: [PLATFORM_DB_ROLE], cmd: "r", using: "true", check: null },
  "webhook_attempts.webhook_attempts_platform": { roles: [PLATFORM_DB_ROLE], cmd: "*", using: "true", check: "true" },
  // 进入救援时作废原来的司机链接（ADR 0031）
  "driver_links.driver_links_platform_revoke": { roles: [PLATFORM_DB_ROLE], cmd: "w", using: "true", check: "true" },
  "driver_link_emails.driver_link_emails_platform_read": { roles: [PLATFORM_DB_ROLE], cmd: "r", using: "true", check: null },
  "driver_link_emails.driver_link_emails_platform_close": { roles: [PLATFORM_DB_ROLE], cmd: "w", using: "true", check: "true" },
  // 改单、事后加收：渠道和运营改单、供应商确认改期、客人异议、平台审核和扣款、定时任务（ADR 0029）
  "order_changes.order_changes_platform": { roles: [PLATFORM_DB_ROLE], cmd: "*", using: "true", check: "true" },
  "order_extra_charges.order_extra_charges_platform": { roles: [PLATFORM_DB_ROLE], cmd: "*", using: "true", check: "true" },
  // 救援单、应扣款项：发救援单、供应商接 / 拒、超时顺延、记违约金和差价、不可抗力免除、运营后台查看（ADR 0031）
  "order_rescue_offers.order_rescue_offers_platform": { roles: [PLATFORM_DB_ROLE], cmd: "*", using: "true", check: "true" },
  "tenant_deductions.tenant_deductions_platform": { roles: [PLATFORM_DB_ROLE], cmd: "*", using: "true", check: "true" },
  // 工单和对话：客服、渠道、系统建工单，供应商回复和申诉（平台事务里，租户编号只来自令牌），运营后台查看（ADR 0034）
  "tickets.tickets_platform": { roles: [PLATFORM_DB_ROLE], cmd: "*", using: "true", check: "true" },
  "order_contacts.order_contacts_platform_anonymize": { roles: [PLATFORM_DB_ROLE], cmd: "w", using: "true", check: "true" },
  "ticket_messages.ticket_messages_platform": { roles: [PLATFORM_DB_ROLE], cmd: "*", using: "true", check: "true" },
  // no-show 审核写结论（ADR 0034）
  "order_no_show_claims.order_no_show_claims_platform_review": { roles: [PLATFORM_DB_ROLE], cmd: "w", using: "true", check: "true" },
  // 账单（ADR 0040）：出账、确认期满、复核、付款批次都是平台跨供应商做的
  ...Object.fromEntries(["statements", "statement_lines", "statement_events"].map((table) => [`${table}.${table}_platform`, { roles: [PLATFORM_DB_ROLE], cmd: "*", using: "true", check: "true" }])),
  // 收款账户、文件条目（ADR 0051）：审核、生成文件、回填都是平台跨供应商做的
  ...Object.fromEntries(["payout_accounts", "bank_file_items"].map((table) => [`${table}.${table}_platform`, { roles: [PLATFORM_DB_ROLE], cmd: "*", using: "true", check: "true" }])),
  // 每日库存：下单预占、付款扣减、超时释放（ADR 0026）
  "inventory_days.inventory_days_platform_booking": { roles: [PLATFORM_DB_ROLE], cmd: "w", using: "true", check: "true" },
  "audit_logs.audit_logs_platform_append": { roles: [PLATFORM_DB_ROLE], cmd: "a", using: null, check: "true" },
  // 供应商入驻（ADR 0028）：审核、合同、状态、评分、提醒都是平台跨供应商做的
  // 企业信息：平台任何状态都能改；资料修改申请的提交、撤回、审核、生效都在平台事务里（ADR 0071，和收款账户同一做法）
  ...Object.fromEntries(["tenant_profiles", "tenant_profile_changes"].map((table) => [`${table}.${table}_platform`, { roles: [PLATFORM_DB_ROLE], cmd: "*", using: "true", check: "true" }])),
  ...Object.fromEntries(["tenant_files", "tenant_documents", "tenant_contracts", "tenant_status_events", "tenant_performance_events", "order_reviews", "tenant_score_daily", "tenant_notices"].map((table) => [`${table}.${table}_platform`, { roles: [PLATFORM_DB_ROLE], cmd: "*", using: "true", check: "true" }])),
  // 供应商和司机的回传写评分事件（ADR 0052）：比「限定在当前租户」更窄，投诉和履约失败仍然只有平台能写
  "tenant_performance_events.tenant_performance_events_tenant_insert": {
    roles: [TENANT_DB_ROLE],
    cmd: "a",
    using: null,
    check: "((tenant_id = app_tenant_id()) AND (kind = ANY (ARRAY['dispatch'::text, 'arrival'::text])))",
  },
  "audit_logs.audit_logs_preauth_anonymous": {
    roles: [PREAUTH_DB_ROLE],
    cmd: "a",
    using: null,
    check: "((tenant_id IS NULL) AND (actor_type = 'anonymous'::text))",
  },
};

/** 以所有者身份执行的函数，逐个登记：登录前按邮箱 / 邀请令牌定位租户用户，只返回两个编号。 */
const DEFINER_FUNCTIONS = ["locate_tenant_user_by_email", "locate_tenant_user_by_invite_token"];

/** 不以 tenant_id 开头的索引：ADR 0009「有意的例外」里逐条说明过的。 */
const INDEX_EXCEPTIONS = [
  // 区域共享库跨租户按城市列出启用中的原创区域（平台事务只读；ADR 0083）
  "areas_shared_library_idx",
  "audit_logs_actor_idx",
  "audit_logs_occurred_idx",
  "audit_logs_pkey",
  "audit_logs_resource_idx",
  // 文件里的条目按文件编号找（ADR 0051）
  "bank_file_items_seq_key",
  // 通知中心的后台任务和运营后台跨供应商扫；tenant_id 可空所以主键是编号（ADR 0049）
  "notification_events_order_idx",
  "notification_events_pending_idx",
  "notification_events_pkey",
  "notification_events_platform_dedupe_key",
  "notifications_created_idx",
  "notifications_due_idx",
  "notifications_lease_idx",
  "notifications_one_per_recipient",
  "notifications_order_idx",
  "notifications_order_no_idx",
  "notifications_pkey",
  // 30 分钟没确认的改期、异议期到了的加收、等扣款的加收、运营后台跨租户看待审核的加收（ADR 0029）
  "order_changes_confirm_due_idx",
  "order_extra_charges_charge_due_idx",
  "order_extra_charges_review_idx",
  "order_extra_charges_window_idx",
  // 超时没接的救援单跨租户扫；一次救援同一时刻只有一张待接的救援单（ADR 0031）
  "order_rescue_offers_due_idx",
  "order_rescue_offers_pending_key",
  // 司机未到的提醒跨租户扫；一个订单编号「现在的」只有一行（原供应商的行改派后不算，ADR 0031）
  "orders_arrival_due_idx",
  "orders_current_key",
  // 超时未派车、用车前 1 小时仍未出发的提醒跨租户扫（ADR 0027）
  "orders_departure_due_idx",
  "orders_dispatch_due_idx",
  // 订单号全平台唯一（ADR 0026；改派后原供应商的行不算，ADR 0031）；超时未付款的自动取消跨租户扫到期的单（ADR 0026）
  "orders_order_no_key",
  // 运营跨供应商按乘客精确筛选；盲索引的值已经按租户隔离（ADR 0057）
  "orders_passenger_email_bidx_idx",
  "orders_passenger_name_bidx_idx",
  "orders_passenger_phone_bidx_idx",
  "orders_payment_due_idx",
  // 用车前 6 小时仍未派车的自动救援跨租户扫（ADR 0031）
  "orders_rescue_due_idx",
  // 乘客信息脱敏跨租户扫到期的单（ADR 0055）
  "orders_retention_idx",
  // 运营后台跨供应商的收款账户队列（ADR 0051）
  "payout_accounts_platform_idx",
  // 商品编号全平台唯一（ADR 0016）
  "products_code_key",
  // 账单号全平台唯一；确认期满自动确认跨供应商扫；运营后台跨供应商的账单列表、付款批次里的账单（ADR 0040）
  "statements_batch_idx",
  "statements_confirm_due_idx",
  "statements_no_key",
  "statements_platform_idx",
  // 资质审核队列跨供应商找待审核的（ADR 0028）
  "tenant_documents_pending_idx",
  // 运营后台跨供应商的资料修改申请（ADR 0071）
  "tenant_profile_changes_platform_idx",
  "tenant_users_email_key",
  "tenant_users_invite_token_key",
  // 退款、赔付记录、内部备注按编号指向工单；工单号全平台唯一；运营后台跨租户的工单队列（ADR 0034）
  "tickets_id_key",
  "tickets_queue_idx",
  "tickets_ticket_no_key",
  // 推送任务跨租户取到期的投递、运营后台跨租户看最终失败的投递（ADR 0027）
  "webhook_deliveries_due_idx",
  "webhook_deliveries_failed_idx",
];

let db: TestDatabase;
before(async () => {
  db = await createMigratedTestDatabase();
});
after(() => db.drop());

async function tableNames(pool: Pool): Promise<string[]> {
  const rows = await pool.query<{ name: string }>(
    `select c.relname as name from pg_class c join pg_namespace n on n.oid = c.relnamespace
      where n.nspname = current_schema() and c.relkind in ('r', 'p') order by 1`,
  );
  return rows.rows.map((row) => row.name);
}

/**
 * 找出隔离有漏洞的表：不在平台表名单里，却没开行级安全、没有策略，或者策略没有把读 / 写限定在当前租户。
 * 返回「表名：问题」的列表；没有问题时为空。
 */
async function isolationProblems(pool: Pool): Promise<string[]> {
  const tables = await pool.query<{ name: string; rls: boolean; has_tenant_id: boolean }>(
    `select c.relname as name, c.relrowsecurity as rls,
            exists (select 1 from pg_attribute att where att.attrelid = c.oid and att.attname = 'tenant_id' and not att.attisdropped) as has_tenant_id
       from pg_class c join pg_namespace n on n.oid = c.relnamespace
      where n.nspname = current_schema() and c.relkind in ('r', 'p')
      order by 1`,
  );
  const policies = await pool.query<{ table_name: string; name: string; cmd: string; permissive: boolean; roles: string[]; using_expr: string | null; check_expr: string | null }>(
    `select c.relname as table_name, p.polname as name, p.polcmd as cmd, p.polpermissive as permissive,
            array(select case when r = 0 then 'PUBLIC' else pg_get_userbyid(r)::text end from unnest(p.polroles) as r order by 1) as roles,
            pg_get_expr(p.polqual, p.polrelid) as using_expr, pg_get_expr(p.polwithcheck, p.polrelid) as check_expr
       from pg_policy p join pg_class c on c.oid = p.polrelid join pg_namespace n on n.oid = c.relnamespace
      where n.nspname = current_schema()`,
  );
  const problems: string[] = [];
  for (const table of tables.rows) {
    if (PLATFORM_TABLES.includes(table.name)) {
      if (table.has_tenant_id) problems.push(`${table.name}：在平台表名单里却带 tenant_id`);
      continue;
    }
    // 租户主体表用自己的 id 当租户编号，其余租户表用 tenant_id 列
    const column = table.name === "tenants" ? "id" : "tenant_id";
    if (column === "tenant_id" && !table.has_tenant_id) problems.push(`${table.name}：不是平台表却没有 tenant_id 列`);
    if (!table.rls) problems.push(`${table.name}：没有开启行级安全`);
    const all = policies.rows.filter((policy) => policy.table_name === table.name);
    // 登记过的跨租户策略只有在角色、操作、条件都和登记的一模一样时才放过；其余的照「限定在当前租户」来要求
    const own = all.filter((policy) => {
      const registered = CROSS_TENANT_POLICIES[`${table.name}.${policy.name}`];
      const actual: PolicyShape = { roles: policy.roles, cmd: policy.cmd, using: policy.using_expr, check: policy.check_expr };
      return !(registered && policy.permissive && JSON.stringify(registered) === JSON.stringify(actual));
    });
    if (own.length === 0) problems.push(`${table.name}：没有策略`);
    const scoped = `(${column} = app_tenant_id())`;
    for (const policy of own) {
      // 放行类策略之间是「或」的关系：只要有一条写宽了，整张表就漏了，所以每一条都必须限定在当前租户
      const reads = policy.cmd !== "a";
      const writes = policy.cmd !== "r" && policy.cmd !== "d";
      if (!policy.permissive) continue;
      if (reads && policy.using_expr !== scoped) problems.push(`${table.name}：策略 ${policy.name} 的 using 是 ${policy.using_expr}`);
      if (writes && policy.check_expr !== scoped) problems.push(`${table.name}：策略 ${policy.name} 的 with check 是 ${policy.check_expr}`);
    }
  }
  return problems;
}

test("空库执行完全部迁移：除角色清单和迁移记录外，每张表都是 0 行——没有预置的账号、租户、会话、审计记录", async () => {
  const files = await loadMigrationFiles();
  assert.ok(files.length >= 3);
  const counts: Record<string, number> = {};
  for (const table of await tableNames(db.owner)) {
    counts[table] = (await db.owner.query(`select count(*)::int as n from ${table}`)).rows[0].n;
  }
  const expected = Object.fromEntries(Object.keys(counts).map((table) => [table, SEEDED_CONSTANTS[table] ?? 0]));
  expected["schema_migrations"] = files.length;
  assert.deepEqual(counts, expected);
  for (const table of [
    "platform_users", "platform_sessions", "tenants", "tenant_users", "tenant_sessions", "audit_logs", "login_throttles",
    "cities", "places", "vehicle_groups", "addons", "areas", "area_polygons", "idempotency_keys",
    "brands", "products", "product_areas", "product_vehicle_groups", "product_dispatchers",
    "price_rules", "adjust_rules", "distance_prices", "holidays", "inventory_days",
  ]) {
    assert.equal(counts[table], 0, `${table} 应当存在且为空`);
  }
});

test("迁移重复执行：第二次什么都不做，结构和数据不变", async () => {
  const describe = async (): Promise<unknown> => ({
    columns: (await db.owner.query("select table_name, column_name, data_type, is_nullable from information_schema.columns where table_schema = current_schema() order by 1, 2")).rows,
    policies: (await db.owner.query("select polname from pg_policy p join pg_class c on c.oid = p.polrelid join pg_namespace n on n.oid = c.relnamespace where n.nspname = current_schema() order by 1")).rows,
    roles: (await db.owner.query("select key from platform_roles union all select key from tenant_roles order by 1")).rows,
    migrations: (await db.owner.query("select count(*)::int as n from schema_migrations")).rows,
  });
  const before = await describe();
  const again = await runMigrations(db.owner, await loadMigrationFiles());
  assert.deepEqual(again.applied, []);
  assert.deepEqual(await describe(), before);
});

test("每张表要么是登记过的平台表，要么开启了行级安全且每条策略都把读和写限定在当前租户", async () => {
  assert.deepEqual(await isolationProblems(db.owner), []);
  const tables = await tableNames(db.owner);
  for (const table of PLATFORM_TABLES) assert.ok(tables.includes(table), `平台表名单里的 ${table} 不存在，名单该更新了`);
  const existing = await db.owner.query<{ key: string }>(
    `select c.relname || '.' || p.polname as key
       from pg_policy p join pg_class c on c.oid = p.polrelid join pg_namespace n on n.oid = c.relnamespace
      where n.nspname = current_schema()`,
  );
  for (const key of Object.keys(CROSS_TENANT_POLICIES)) {
    assert.ok(existing.rows.some((row) => row.key === key), `登记过的跨租户策略 ${key} 不存在，名单该更新了`);
  }
});

test("每张租户表：tenant_id 非空（审计日志、通知的发件箱和发送记录除外，空表示平台级：ADR 0049）、主键和索引以 tenant_id 开头（ADR 0009 的例外逐个列出）、租户表之间的外键带着 tenant_id", async () => {
  const columns = await db.owner.query<{ table_name: string; not_null: boolean }>(
    `select c.relname as table_name, att.attnotnull as not_null
       from pg_attribute att join pg_class c on c.oid = att.attrelid join pg_namespace n on n.oid = c.relnamespace
      where n.nspname = current_schema() and c.relkind in ('r', 'p') and att.attname = 'tenant_id' and not att.attisdropped
      order by 1`,
  );
  assert.ok(columns.rows.length >= 3);
  const NULLABLE_TENANT = ["audit_logs", "notification_events", "notifications"];
  assert.deepEqual(columns.rows.filter((row) => !row.not_null).map((row) => row.table_name), NULLABLE_TENANT);
  const tenantTables = columns.rows.map((row) => row.table_name);

  const indexes = await db.owner.query<{ table_name: string; index_name: string; first_column: string; is_primary: boolean }>(
    `select t.relname as table_name, i.relname as index_name, ix.indisprimary as is_primary,
            (select att.attname from pg_attribute att where att.attrelid = t.oid and att.attnum = ix.indkey[0]) as first_column
       from pg_index ix join pg_class i on i.oid = ix.indexrelid join pg_class t on t.oid = ix.indrelid
       join pg_namespace n on n.oid = t.relnamespace
      where n.nspname = current_schema() and t.relname = any($1::text[])
      order by 1, 2`,
    [tenantTables],
  );
  const notLeading = indexes.rows.filter((row) => row.first_column !== "tenant_id").map((row) => row.index_name);
  assert.deepEqual(notLeading, INDEX_EXCEPTIONS);
  for (const table of tenantTables) {
    assert.ok(indexes.rows.some((row) => row.table_name === table && row.first_column === "tenant_id"), `${table} 没有以 tenant_id 开头的索引`);
    if (!NULLABLE_TENANT.includes(table)) {
      assert.ok(indexes.rows.some((row) => row.table_name === table && row.is_primary && row.first_column === "tenant_id"), `${table} 的主键不以 tenant_id 开头`);
    }
  }

  const foreignKeys = await db.owner.query<{ name: string; from_table: string; to_table: string; columns: string[] }>(
    `select con.conname as name, src.relname as from_table, dst.relname as to_table,
            (select array_agg(att.attname::text order by k.ord)
               from unnest(con.conkey) with ordinality as k(attnum, ord)
               join pg_attribute att on att.attrelid = con.conrelid and att.attnum = k.attnum) as columns
       from pg_constraint con join pg_class src on src.oid = con.conrelid join pg_class dst on dst.oid = con.confrelid
       join pg_namespace n on n.oid = src.relnamespace
      where n.nspname = current_schema() and con.contype = 'f'`,
  );
  // notifications_event_id_fkey 是这里唯一的例外（ADR 0049）：只为平台员工的记录（tenant_id 为空）保证事件存在；带租户的记录由复合外键 notifications_same_tenant_as_event 保证同一家
  const crossTenantCapable = foreignKeys.rows.filter(
    (fk) => tenantTables.includes(fk.from_table) && tenantTables.includes(fk.to_table) && !fk.columns.includes("tenant_id") && fk.name !== "notifications_event_id_fkey",
  );
  assert.deepEqual(crossTenantCapable, [], "租户表之间的外键不带 tenant_id，就可能指向别的租户的行");
});

/** 这个 schema 里每个对象的授权（不含所有者自己的）：被授权方 → 对象 → 权限列表。PUBLIC 记为 "PUBLIC"。 */
async function grantsByGrantee(pool: Pool): Promise<Record<string, Record<string, string[]>>> {
  const rows = await pool.query<{ grantee: string; object_name: string; privilege: string }>(
    `select case when a.grantee = 0 then 'PUBLIC' else pg_get_userbyid(a.grantee)::text end as grantee,
            c.relname as object_name, a.privilege_type as privilege
       from pg_class c join pg_namespace n on n.oid = c.relnamespace, aclexplode(c.relacl) as a
      where n.nspname = current_schema() and c.relkind in ('r', 'p', 'v', 'm', 'S', 'f') and a.grantee <> c.relowner
      order by 1, 2, 3`,
  );
  const result: Record<string, Record<string, string[]>> = {};
  for (const row of rows.rows) ((result[row.grantee] ??= {})[row.object_name] ??= []).push(row.privilege);
  return result;
}

test("三个权限角色的表权限清单一项不多一项不少；除它们之外没有任何账号（包括应用账号和 PUBLIC）被授予表权限；没有列级别的授权", async () => {
  assert.deepEqual(await grantsByGrantee(db.owner), ROLE_GRANTS);

  const columnGrants = await db.owner.query(
    `select c.relname, att.attname from pg_attribute att join pg_class c on c.oid = att.attrelid join pg_namespace n on n.oid = c.relnamespace
      where n.nspname = current_schema() and att.attacl is not null`,
  );
  assert.deepEqual(columnGrants.rows, [], "有列级别的授权");
});

test("「必须先修改密码」标记（迁移 0006，ADR 0013）：平台员工表和租户用户表各一列，非空、默认 false；只在这两张表上；加列没有带来新的授权", async () => {
  const columns = await db.owner.query(
    `select table_name, data_type, is_nullable, column_default from information_schema.columns
      where table_schema = current_schema() and column_name = 'must_change_password' order by 1`,
  );
  assert.deepEqual(columns.rows, [
    { table_name: "platform_users", data_type: "boolean", is_nullable: "NO", column_default: "false" },
    { table_name: "tenant_users", data_type: "boolean", is_nullable: "NO", column_default: "false" },
  ]);
  const constraints = await db.owner.query<{ name: string }>(
    `select con.conname::text as name from pg_constraint con join pg_namespace n on n.oid = con.connamespace
      where n.nspname = current_schema() and con.conname like '%must_change_needs_password' order by 1`,
  );
  assert.deepEqual(constraints.rows.map((row) => row.name), [
    "platform_users_must_change_needs_password",
    "tenant_users_must_change_needs_password",
  ]);
  // 读写这一列用的是已有的表级权限：平台角色对两张表、租户角色对 tenant_users；登录前角色两张表都碰不到
  const grants = await grantsByGrantee(db.owner);
  assert.deepEqual(grants[PLATFORM_DB_ROLE]?.["platform_users"], ["INSERT", "SELECT", "UPDATE"]);
  assert.deepEqual(grants[PLATFORM_DB_ROLE]?.["tenant_users"], ["INSERT", "SELECT", "UPDATE"]);
  assert.deepEqual(grants[TENANT_DB_ROLE]?.["tenant_users"], ["INSERT", "SELECT", "UPDATE"]);
  assert.equal(grants[TENANT_DB_ROLE]?.["platform_users"], undefined);
  assert.equal(grants[PREAUTH_DB_ROLE]?.["platform_users"], undefined);
  assert.equal(grants[PREAUTH_DB_ROLE]?.["tenant_users"], undefined);
});

test("审计日志：应用账号经任何一个权限角色能拿到的权限只有追加和读；改、删、清空、建触发器、引用一概没有", async () => {
  const grants = await grantsByGrantee(db.owner);
  const reachable = new Set(DB_ROLES.flatMap((role) => grants[role]?.["audit_logs"] ?? []));
  assert.deepEqual([...reachable].sort(), ["INSERT", "SELECT"]);
  assert.deepEqual(Object.keys(grants).sort(), [...DB_ROLES].sort(), "只有三个权限角色有授权");
  for (const role of DB_ROLES) {
    for (const privilege of ["UPDATE", "DELETE", "TRUNCATE", "REFERENCES", "TRIGGER"]) {
      const has = await db.owner.query<{ has: boolean }>("select has_table_privilege($1, 'audit_logs', $2) as has", [role, privilege]);
      assert.equal(has.rows[0]?.has, false, `${role} 对 audit_logs 有 ${privilege} 权限`);
    }
  }
});

test("所有表、序列都属于迁移账号；应用账号和三个权限角色不拥有任何对象，也不拥有 schema", async () => {
  const appLogin = new URL(db.url).username;
  const owners = await db.owner.query<{ owner: string }>(
    `select distinct pg_get_userbyid(c.relowner)::text as owner from pg_class c join pg_namespace n on n.oid = c.relnamespace
      where n.nspname = current_schema()
      union
     select pg_get_userbyid(p.proowner)::text from pg_proc p join pg_namespace n on n.oid = p.pronamespace where n.nspname = current_schema()
      union
     select pg_get_userbyid(n.nspowner)::text from pg_namespace n where n.nspname = current_schema()`,
  );
  const migrationLogin = new URL(db.ownerUrl).username;
  assert.deepEqual(owners.rows.map((row) => row.owner), [migrationLogin]);
  assert.notEqual(appLogin, migrationLogin);
  assert.ok(!(DB_ROLES as readonly string[]).includes(migrationLogin));
});

test("三个权限角色：不能登录、没有密码、不是超级用户、不能绕过行级安全、不能建对象、不属于任何别的角色", async () => {
  for (const name of DB_ROLES) {
    const role = await db.owner.query(
      `select rolsuper, rolbypassrls, rolcanlogin, rolcreaterole, rolcreatedb, rolreplication,
              rolpassword is null as no_password,
              has_schema_privilege($1, current_schema(), 'USAGE') as can_use_schema,
              has_schema_privilege($1, current_schema(), 'CREATE') as can_create,
              has_database_privilege($1, current_database(), 'CREATE') as can_create_schema,
              (select count(*)::int from pg_auth_members m where m.member = a.oid) as member_of
         from pg_authid a where rolname = $1`,
      [name],
    );
    assert.deepEqual(
      role.rows[0],
      {
        rolsuper: false, rolbypassrls: false, rolcanlogin: false, rolcreaterole: false, rolcreatedb: false, rolreplication: false,
        no_password: true, can_use_schema: true, can_create: false, can_create_schema: false, member_of: 0,
      },
      name,
    );
  }
});

test("应用账号：能登录但没有任何特殊属性，恰好是三个权限角色的成员且不自动继承它们的权限；自检函数判定它合格、判定迁移账号不合格", async () => {
  const appLogin = new URL(db.url).username;
  const account = await db.owner.query(
    `select rolsuper, rolbypassrls, rolcanlogin, rolinherit, rolcreaterole, rolcreatedb, rolreplication,
            has_schema_privilege($1, current_schema(), 'CREATE') as can_create,
            has_database_privilege($1, current_database(), 'CREATE') as can_create_schema,
            array(select g.rolname::text || ':' || m.inherit_option || ':' || m.set_option || ':' || m.admin_option
                    from pg_auth_members m join pg_roles g on g.oid = m.roleid where m.member = r.oid order by 1) as memberships
       from pg_roles r where rolname = $1`,
    [appLogin],
  );
  assert.deepEqual(account.rows[0], {
    rolsuper: false, rolbypassrls: false, rolcanlogin: true, rolinherit: false, rolcreaterole: false, rolcreatedb: false, rolreplication: false,
    can_create: false, can_create_schema: false,
    memberships: [...DB_ROLES].sort().map((role) => `${role}:false:true:false`),
  });

  const app = await inspectDbIdentity(db.pool);
  assert.equal(app.login, appLogin);
  assert.deepEqual(identityProblems(app), []);
  const migration = await inspectDbIdentity(db.owner);
  assert.notDeepEqual(identityProblems(migration), [], "迁移账号是表的所有者，不能被判定为合格的应用账号");
});

test("以所有者身份执行的函数只有登记过的两个：查找路径固定在本 schema，只有登录前的角色能执行，只返回租户编号和用户编号", async () => {
  const functions = await db.owner.query<{ name: string; result: string; config: string[] | null; executors: string[]; volatility: string }>(
    `select p.proname as name, pg_get_function_result(p.oid) as result, p.proconfig as config, p.provolatile as volatility,
            array(select case when a.grantee = 0 then 'PUBLIC' else pg_get_userbyid(a.grantee)::text end
                    from aclexplode(coalesce(p.proacl, acldefault('f', p.proowner))) as a
                   where a.privilege_type = 'EXECUTE' and a.grantee <> p.proowner order by 1) as executors
       from pg_proc p join pg_namespace n on n.oid = p.pronamespace
      where n.nspname = current_schema() and p.prosecdef order by 1`,
  );
  assert.deepEqual(functions.rows.map((row) => row.name), DEFINER_FUNCTIONS);
  for (const fn of functions.rows) {
    assert.equal(fn.result, "TABLE(tenant_id uuid, user_id uuid)", fn.name);
    assert.deepEqual(fn.config, [`search_path=${db.schema}, pg_temp`], fn.name);
    assert.deepEqual(fn.executors, [PREAUTH_DB_ROLE], fn.name);
    assert.equal(fn.volatility, "s", `${fn.name} 应当只读（stable）`);
  }
});

test("检查本身是有效的：新增一张表而忘了开行级安全、只开不建策略、策略写成放行全部、只限读不限写、多开一条没登记的跨租户策略、新表给了登记之外的权限，都会被上面的检查发现", async () => {
  const client = await db.owner.connect();
  try {
    const problemsWith = async (ddl: string[]): Promise<string[]> => {
      await client.query("begin");
      try {
        for (const sql of ddl) await client.query(sql);
        // 在同一个事务里检查，然后回滚：不给别的测试留下任何结构改动
        return await isolationProblems(client as unknown as Pool);
      } finally {
        await client.query("rollback");
      }
    };
    const create = "create table itest_orders (tenant_id uuid not null, id uuid not null, primary key (tenant_id, id))";
    assert.deepEqual(await problemsWith([create]), ["itest_orders：没有开启行级安全", "itest_orders：没有策略"]);
    assert.deepEqual(await problemsWith([create, "alter table itest_orders enable row level security"]), ["itest_orders：没有策略"]);
    assert.deepEqual(
      await problemsWith([create, "alter table itest_orders enable row level security", "create policy p on itest_orders using (true)"]),
      ["itest_orders：策略 p 的 using 是 true", "itest_orders：策略 p 的 with check 是 null"],
    );
    assert.deepEqual(
      await problemsWith([
        create,
        "alter table itest_orders enable row level security",
        "create policy p on itest_orders using (tenant_id = app_tenant_id()) with check (true)",
      ]),
      ["itest_orders：策略 p 的 with check 是 true"],
    );
    assert.deepEqual(
      await problemsWith(["create table itest_no_tenant (id uuid primary key)"]),
      ["itest_no_tenant：不是平台表却没有 tenant_id 列", "itest_no_tenant：没有开启行级安全", "itest_no_tenant：没有策略"],
    );
    assert.deepEqual(
      await problemsWith(["create policy extra on tenant_users for select using (true)"]),
      ["tenant_users：策略 extra 的 using 是 true"],
    );
    // 给平台角色、登录前角色多开一条没登记过的放行策略，同样会被发现；把登记过的策略放宽到别的角色也一样
    assert.deepEqual(
      await problemsWith([`create policy extra on tenant_sessions for select to ${PLATFORM_DB_ROLE} using (true)`]),
      ["tenant_sessions：策略 extra 的 using 是 true"],
    );
    assert.deepEqual(
      await problemsWith([`create policy extra on tenant_users for select to ${PREAUTH_DB_ROLE} using (true)`]),
      ["tenant_users：策略 extra 的 using 是 true"],
    );
    assert.deepEqual(
      await problemsWith([`alter policy tenant_users_platform on tenant_users to ${PLATFORM_DB_ROLE}, ${PREAUTH_DB_ROLE}`]),
      ["tenant_users：策略 tenant_users_platform 的 using 是 true", "tenant_users：策略 tenant_users_platform 的 with check 是 true"],
    );
    assert.deepEqual(
      await problemsWith(["alter policy audit_logs_preauth_anonymous on audit_logs with check (true)"]),
      ["audit_logs：策略 audit_logs_preauth_anonymous 的 with check 是 true"],
    );
    assert.deepEqual(
      await problemsWith([
        create,
        "alter table itest_orders enable row level security",
        "create policy p on itest_orders using (tenant_id = app_tenant_id()) with check (tenant_id = app_tenant_id())",
      ]),
      [],
    );
    // 新表的授权没有登记到 ROLE_GRANTS：权限清单的比对会不相等
    await client.query("begin");
    try {
      await client.query(create);
      await client.query(`grant select on itest_orders to ${TENANT_DB_ROLE}`);
      const grants = await grantsByGrantee(client as unknown as Pool);
      assert.deepEqual(grants[TENANT_DB_ROLE]?.["itest_orders"], ["SELECT"]);
      assert.notDeepEqual(grants, ROLE_GRANTS);
    } finally {
      await client.query("rollback");
    }
  } finally {
    client.release();
  }
  assert.deepEqual(await isolationProblems(db.owner), []);
});
