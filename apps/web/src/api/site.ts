/**
 * 官网（自营渠道）的接口 `/site/v1`（M3-05，ADR 0032）。不需要登录，也不持有任何渠道密钥：渠道身份在服务端。
 * 客人自己的订单凭查看令牌（`nzo_…`，在订单页地址的 `#` 后面），放进 `Authorization` 请求头。要挂 Stripe 表单时令牌从地址移到这条历史记录的 state 里（ADR 0046），不进其他存储。
 * 类型与 `apps/api/openapi.yaml` 对账（site.contract.test.ts）。
 */
import type { ExtraChargeStatus, ExtraChargeType, FlightKind, LocalizedText, MessagingApp, OrderChangeStatus, OrderStatus, PricingBasis, SampleModel } from "@nozomi/domain";
import type { GuestLang } from "@nozomi/domain/guest-ui-language";
import { apiRequest, apiUpload, apiStatus } from "./client.ts";
import type { FreeWaitBasis } from "./dispatch.ts";
import type { MapTiles } from "./areas.ts";
import type { CancelTier, OrderCancelPolicy } from "./order-money.ts";

export const SITE_BASE = "/site/v1";

export interface SiteMoney {
  amount: string;
  currency: string;
}

export interface SiteConfig {
  open: boolean;
  currency: string | null;
  payments: { provider: "stripe"; publishable_key: string } | null;
  /** 客服电话（登记了才有，原样显示）；null 时订单页不显示「需要帮助」区块 */
  support_phone: string | null;
  /** 客服 WhatsApp 号码（wa.me 用的纯数字，M8-21，ADR 0076）；null 时不显示「通过 WhatsApp 联系我们」 */
  support_whatsapp: string | null;
  /** 显示地址搜索（谷歌，后端代调；M3-12，ADR 0044）；false 时只有常用地点、地图和手填 */
  address_search: boolean;
  /** 地图底图（和供应商区域页同一份配置）；null 时不显示地图选点 */
  map_tiles: MapTiles | null;
  /**
   * 官网页面宽度（M8-28，ADR 0079）：运营后台「官网设置 → 页面宽度」。standard 内容最宽约 1200px（默认）、wide 约 1440px、full 接近全屏（最宽约 1920px）。
   */
  page_width: SitePageWidth;
  /** 浏览器加载谷歌地图用的密钥（M10-01 第 2 处）：运营后台「官网设置」填的；null 时不加载谷歌地图。旧接口没有这一项 */
  maps_browser_key?: string | null;
}

/** 官网页面宽度的三档（M8-28）。 */
export type SitePageWidth = "standard" | "wide" | "full";
export const SITE_PAGE_WIDTHS: readonly SitePageWidth[] = ["standard", "wide", "full"];

/** 官网卖的品类：接送机、点对点、包车（M3-10）。 */
export type SiteCategory = "airport_transfer" | "point_to_point" | "charter";

export interface SiteCity {
  id: string;
  code: string;
  name: LocalizedText;
  timezone: string;
  country_code: string;
  /** 城市中心：地图打开时先看这里 */
  center: { lat: number; lng: number };
  /** 这个城市能在官网预订的品类（顺序固定：接送机、点对点、包车） */
  categories: SiteCategory[];
}

export type SiteDirection = "pickup" | "dropoff";

export interface SitePoint {
  lng: number;
  lat: number;
}

/** 包车能选的套餐时长。 */
export interface SiteCharterPackage {
  hours: number;
}

/** 地址输入辅助：城市里的机场、车站、地标（主数据）。 */
export interface SitePlace {
  id: string;
  type: "airport" | "station" | "poi";
  code: string;
  name: LocalizedText;
  address: string | null;
  location: SitePoint;
}

/**
 * 询价请求。各品类填各自的字段，别的不填（后端对不该填的报 NOT_APPLICABLE）：
 * 接送机 `airport_id` + `direction` + `address`；点对点 `pickup` + `dropoff`；包车 `pickup` + `package_hours`。
 */
export interface SiteQuoteRequest {
  category: SiteCategory;
  /** 接送机、点对点必填；包车不给（M9P-02：服务器按上下车点找城市） */
  city_id?: string;
  airport_id?: string;
  direction?: SiteDirection;
  /** 接送机：地址那一端的坐标 */
  address?: SitePoint;
  /** 点对点、包车：上车点 */
  pickup?: SitePoint;
  /** 点对点：下车点 */
  dropoff?: SitePoint;
  /** 包车：经停点（途经景点，M9W-01，ADR 0088），按顺序，最多 25 个（M9P-10，`CHARTER_ITINERARY_LIMITS`）；不填 = 没有。页面编辑在 M9W-02 */
  waypoints?: SiteWaypointInput[];
  /** 包车按行程计价（M9W-01）：true 时不给 package_hours，服务器估路线、选套餐、收超公里 / 超时 */
  itinerary_pricing?: boolean;
  /** 包车：套餐时长（小时） */
  package_hours?: number;
  /** 城市当地时间 `YYYY-MM-DDTHH:mm` */
  service_local: string;
  passengers: number;
  luggage: number;
  /** 客人选的附加服务和数量（M8-02）；不选可以不给 */
  addons?: SiteAddonRequest[];
  /** 地址联想里选中的那一项的名称（M8-20：只在一个价都报不出时记进未覆盖需求；手打的文字不要带） */
  pickup_name?: string | null;
  dropoff_name?: string | null;
  /** 从嵌入组件的预订草稿来时带上（M9E-02，ADR 0090）：只用于记来源，不影响报价 */
  draft_id?: string;
}

/** 询价时选的一项附加服务（从报价的 `available_addons` 里选）。 */
export interface SiteAddonRequest {
  addon_id: string;
  quantity?: number;
}

/** 这个车型能加的一项附加服务：只有目录信息，没有单价（加了以后重新询价，看合计）。 */
export interface SiteAddonOption {
  id: string;
  code: string;
  name: LocalizedText;
  charge_unit: "per_order" | "per_item" | "per_person" | "per_duration";
}

export interface SiteVehicleGroup {
  id: string;
  code: string;
  name: LocalizedText;
  grade: string;
  seats: number;
  sample_models: SampleModel[];
  combos: { passengers: number; luggage: number }[];
}

export interface SiteQuote {
  quote_id: string;
  expires_at: string;
  service_date: string;
  urgent: boolean;
  vehicle_group: SiteVehicleGroup;
  /** 包车：套餐时长和含的公里数；其他品类 null */
  package: { hours: number; km: number | null } | null;
  /** 包车：这个价里含区域加价（M8-15，ADR 0073）；只说「含区域加价」，不单列金额 */
  includes_area_surcharge?: boolean;
  /**
   * 点对点：价格是含公里数的一口价时（M8-11，ADR 0073）——含 X 公里、本次路线 D 米、超出 Z 公里、超出每公里的对外价（已含在 total 里，是说明不是另一笔钱）；没设为 null
   */
  distance?: { included_km: number; route_meters: number; over_km: number; over_km_per_km: SiteMoney } | null;
  /** 计价方式（M8-30，ADR 0080）：一口价 / 含里程费 / 按里程计价（文字用 @nozomi/domain 的 `pricingBasisNote`）；旧接口可能没有这一项 */
  pricing_basis?: PricingBasis;
  price: { total: SiteMoney; fx: { rate: string; as_of: string } | null };
  /** 对外价的简单明细（M9W-01，ADR 0088 第 4 节）：各项之和等于 price.total；旧接口可能没有这一项。页面显示在 M9W-02 */
  price_breakdown?: SitePriceBreakdownItem[];
  free_wait_minutes: number | null;
  cancel_policy: { category: string; level: string; tiers: CancelTier[] };
  /** 这个车型还能加哪些附加服务（M8-02）；没有为空数组 */
  available_addons: SiteAddonOption[];
  /** 包车按行程计价（M9P-03，ADR 0091、0093）：中标商品的预计用时（分钟）、是否含经停点默认占用或整单缓冲、这个车型自动选的套餐（小时）；别的报价都是 null */
  estimated_minutes?: number | null;
  includes_buffer?: boolean | null;
  auto_package_hours?: number | null;
  /** 超限提醒（M9P-10）：按中标商品的提醒线，T 超过为 `LONG_DURATION`、全程超过为 `LONG_DISTANCE`；都没超为空数组，仍可下单。没按行程计价为 null */
  itinerary_warnings: SiteItineraryWarning[] | null;
  /** 中标商品每个经停点的默认占用（分钟，M9P-20 P3）：算带指定到达时间的经停预计几点到；没按行程计价为 null，旧接口没有这一项 */
  stop_occupancy_minutes?: number | null;
}

/** 经停的指定到达时间（M9P-20 P3，ADR 0096 第三节第 6 小节，最晚到达）：用车当地时间，`day_offset` 0 当天、1 次日 */
export interface SiteArriveBy {
  day_offset: 0 | 1;
  time: string;
}

/** 询价请求里的一个经停点：名称、坐标、停留分钟、可选的指定到达时间 */
export interface SiteWaypointInput {
  name: string;
  lat: number;
  lng: number;
  stay_minutes: number;
  arrive_by?: SiteArriveBy;
}

/** 包车行程超限提醒的种类（M9P-10） */
export type SiteItineraryWarning = "LONG_DURATION" | "LONG_DISTANCE";

/** 对外价明细的一项（M9W-01）：基础价 / 套餐、上 / 下车加价、一个区域的途经加价、调价、其他费用 */
export interface SitePriceBreakdownItem {
  kind: "base" | "pickup" | "waypoint" | "dropoff" | "over_km" | "overtime" | "adjust" | "other";
  amount: SiteMoney;
  area_name: LocalizedText | null;
  stop_seqs: number[] | null;
  /** 下车点行程加价（M9P-01）：只有那一项带，`stop_seqs` 为空数组；页面上的「下车点」字样在 M9P-04 */
  from_dropoff?: true;
  /** 包车机场开始 / 机场结束（M9P-21，ADR 0098）：只在套餐（`base`）那一项、匹配到机场场景时有；场景名由页面按 i18n key 拼 */
  scenario?: { kind: "airport_start" | "airport_end"; airport_id: string; airport_name: string };
}

export type SiteUnavailableReason =
  | "NO_PRODUCT"
  | "OUT_OF_SERVICE_AREA"
  | "DROPOFF_REQUIRED"
  | "WAYPOINT_NOT_PRICED"
  | "PACKAGE_TOO_SHORT"
  | "ITINERARY_TOO_LONG"
  | "LEAD_TIME_TOO_SHORT"
  | "SOLD_OUT"
  | "OUTSIDE_SERVICE_TIME"
  | "SERVICE_TIME_PASSED"
  | "CAPACITY_EXCEEDED"
  | "ADDON_NOT_OFFERED"
  | "DRIVER_LANGUAGE_NOT_OFFERED"
  | "NO_ROUTE"
  | "TEMPORARILY_UNAVAILABLE"
  | "NOT_AVAILABLE";

/** 按哪个城市报的价（包车，M9P-02） */
export interface SiteQuotedCity {
  id: string;
  code: string;
  name: LocalizedText;
  timezone: string;
}

export interface SiteQuoteResult {
  currency: string;
  /** 包车：按哪个城市报的价；上下车点不在任何包车商品的区域里时为 null（M9P-02）。别的品类没有 */
  city?: SiteQuotedCity | null;
  /** 包车按行程计价时服务器算的路线（M9W-01） */
  itinerary_route?: { legs: { minutes: number; meters: number }[]; drive_minutes: number; stay_minutes: number; total_minutes: number; total_meters: number };
  quotes: SiteQuote[];
  /** `waypoint_stop_seqs`：原因里有 WAYPOINT_NOT_PRICED 时是哪几个经停点（从 1 起，M9W-01） */
  /** `min_package_hours`：原因里有 PACKAGE_TOO_SHORT 时，这个车型最短能选几小时（M9P-03） */
  unavailable: { vehicle_group_id: string | null; reasons: SiteUnavailableReason[]; waypoint_stop_seqs?: number[]; min_package_hours?: number }[];
  /** 包车按行程计价、一家都没报出、至少一家因超长报不出时的询价日志编号：只用来申请经停顺序建议（M9P-20 P2） */
  inquiry_ref?: string;
}

/** 按两个坐标报价的一端（M8-02，ADR 0069 A1）：地址文字（只校验）、坐标、地址搜索给的类型（手填、地图选点的不给）。 */
export interface SiteTripEnd {
  name: string;
  lat: number;
  lng: number;
  kind?: SitePlaceKind;
}

export interface SiteByPointsRequest {
  pickup: SiteTripEnd;
  dropoff: SiteTripEnd;
  /** 当地的用车时间 `YYYY-MM-DDTHH:mm`（接机是航班落地时间） */
  service_local: string;
  passengers: number;
  luggage?: number;
  addons?: SiteAddonRequest[];
  /** 地址联想里选中的那一项的名称（M8-20：只在一个价都报不出时记进未覆盖需求；手打的文字不要带） */
  pickup_name?: string | null;
  dropoff_name?: string | null;
  /** 从嵌入组件的预订草稿来时带上（M9E-02，ADR 0090）：只用于记来源，不影响报价 */
  draft_id?: string;
}

/** 出发地到目的地的行车路线（谷歌 Routes，只用来给客人看，不影响价格）。 */
export interface SiteRoutePreview {
  minutes: number;
  meters: number;
  /** 路线折线（谷歌的 encoded polyline）；取不到为 null */
  polyline: string | null;
}

export interface SiteByPointsResult extends SiteQuoteResult {
  /** pickup 接机 / dropoff 送机 / point_to_point 点对点 */
  trip_type: "pickup" | "dropoff" | "point_to_point";
  /** 识别到的机场；`flight_scope` 国际 / 国内 / 都有，没标明为 null（还没有报价时按它显示默认免费等待，M8-33） */
  airport: { id: string; code: string; name: LocalizedText; matched_by: "distance" | "kind"; distance_meters: number; flight_scope: "international" | "domestic" | "mixed" | null } | null;
  /** 认出机场但接送机商品报不出、改用点对点商品报价时为 point_to_point，其余为 null（M8-33，ADR 0081）；行程仍按接送机处理 */
  fallback_category: "point_to_point" | null;
  /** 按哪个城市报的价；点对点的出发地不在任何能订的城市里时为 null */
  city: { id: string; code: string; name: LocalizedText; timezone: string } | null;
  /** 最早到期的报价的有效期；没有报价为 null */
  expires_at: string | null;
  /** 取不到为 null，不影响报价 */
  route: SiteRoutePreview | null;
}

export interface SiteOrderRequest {
  quote_id: string;
  passenger: { name: string; phone: string; email: string };
  flight_no: string | null;
  /** 国际 / 国内航班（M9E-28，ADR 0097）：接机（含改用点对点商品报价的接机）跟着航班号给；下单时按它锁定免费等待 */
  flight_kind?: FlightKind | null;
  pickup_address: string | null;
  dropoff_address: string | null;
  messaging: { app: MessagingApp; handle: string } | null;
  notes: string | null;
  save_payment_method: boolean;
  /** 举牌姓名、为他人预订时的乘车人姓名和电话（M8-32）；没有为 null */
  sign_name: string | null;
  passenger_name: string | null;
  passenger_phone: string | null;
  /** 下单时的页面语言（M11-04，ADR 0113 第 5 节）：客人邮件按它发；嵌入页没有语言上下文时是 zh */
  lang?: GuestLang;
}

export interface SiteOrderPoint {
  lng: number;
  lat: number;
  address: string;
}

export interface SiteLanding {
  scheduled_at: string;
  guest_reported_at: string | null;
  driver_reported_at: string | null;
  landed_at: string;
  source: "guest" | "driver" | "scheduled";
  disagreement: boolean;
  delay_minutes: number;
  within_delay_allowance: boolean;
}

export interface SiteOrderChange {
  id: string;
  status: OrderChangeStatus;
  fields: string[];
  before: Record<string, unknown>;
  after: Record<string, unknown>;
  price_difference: { kind: "charge" | "refund" | "none"; amount: SiteMoney } | null;
  confirm_due_at: string | null;
  requested_at: string;
  decided_at: string | null;
}

export interface SiteExtraCharge {
  id: string;
  type: ExtraChargeType;
  amount: SiteMoney;
  description: string | null;
  status: ExtraChargeStatus;
  submitted_at: string;
  dispute_until: string;
  dispute_open: boolean;
  disputed_at: string | null;
  charged_at: string | null;
}

/** 客人看到的订单（就是渠道看到的那一份）：没有结算价、加价比例；付款前没有中标供应商。 */
export interface SiteOrder {
  id: string;
  order_no: string;
  status: OrderStatus;
  category: "airport_transfer" | "point_to_point" | "charter";
  city_id: string;
  place_id: string | null;
  direction: SiteDirection | null;
  vehicle_group_id: string;
  package_hours: number | null;
  service_time: string;
  service_local: string;
  timezone: string;
  service_date: string;
  urgent: boolean;
  passengers: number;
  luggage: number;
  pickup: SiteOrderPoint | null;
  dropoff: SiteOrderPoint | null;
  /** 包车的经停点（M9W-01）：名称、坐标、停留分钟；没有为 null。订单页显示在 M9W-03。`arrive_by` 是客人指定的到达时间（M9P-20 P3），只在指定了时有 */
  waypoints?: SiteWaypointInput[] | null;
  /** 包车按行程计价锁定的全程、总时长、超出量（M9W-01，没有金额）；没按行程计价为 null */
  itinerary?: { route_meters: number; route_minutes: number; package_km: number; package_minutes: number; over_meters: number; overtime_minutes: number } | null;
  /** 行程方式（M9E-05）：接送机、点对点 `transfer`，包车按套餐 `charter_package`，包车按行程 `charter_route`。页面不按它改样子；测试替身可以不给 */
  trip_mode?: "transfer" | "charter_package" | "charter_route";
  addons: { addon_id: string; quantity: number }[];
  driver_language: string | null;
  flight_no: string | null;
  passenger: { name: string; phone: string; email: string };
  /** 乘车人和举牌姓名（M8-32）：为他人预订时 `passenger` 是联系人（预订人）、这里是乘车人；没有为 null */
  rider?: { sign_name: string | null; name: string | null; phone: string | null } | null;
  messaging: { app: MessagingApp; handle: string } | null;
  notes: string | null;
  free_wait_minutes: number | null;
  /** 客人选的国际 / 国内航班（M9E-28，ADR 0097）；没选、不是接机为 null */
  flight_kind?: FlightKind | null;
  /** 接机按航班锁定免费等待的依据（M9E-28）；以前的单、不是接机为 null */
  free_wait_basis?: FreeWaitBasis | null;
  created_at: string;
  confirmed_at: string | null;
  cancelled_at: string | null;
  cancel_reason: string | null;
  quote_id: string;
  channel_order_no: string | null;
  price: { total: SiteMoney; fx: { rate: string; as_of: string } | null };
  /** 包车：这一单的价格里含区域加价（M8-13，订单上锁定的）；只说「含区域加价」，不写金额。旧接口、旧数据可能没有这一项 */
  includes_area_surcharge?: boolean;
  /** 点对点：含公里数（M8-13，订单上锁定的，每公里是对外价）；没设为 null。旧接口、旧数据可能没有这一项 */
  distance?: { included_km: number; route_meters: number; over_km: number; over_km_per_km: SiteMoney } | null;
  /** 计价方式（M8-30，订单上锁定的）；旧接口、旧数据可能没有这一项 */
  pricing_basis?: PricingBasis;
  payment_status: string;
  payment_due_at: string;
  winning_tenant: { name: string } | null;
  driver: { name: string; languages: string[]; phone: string | null } | null;
  vehicle: { plate: string; model: string | null; color: string | null; vehicle_group_id: string } | null;
  landing: SiteLanding | null;
  cancel_policy: OrderCancelPolicy | null;
  cancellation: { reason: string | null; fee_bp: number | null; fee: SiteMoney | null; refund: SiteMoney; refund_status: "pending" | "succeeded" | "failed" | null } | null;
  free_cancel_available: boolean;
  changes: SiteOrderChange[];
  extra_charges: SiteExtraCharge[];
  version: number;
}

export interface SiteTimelineEntry {
  from_status: OrderStatus | null;
  to_status: OrderStatus;
  reason: string | null;
  occurred_at: string;
}

export interface SiteOrderNames {
  city: { code: string; name: LocalizedText } | null;
  place: { code: string; name: LocalizedText; type: string } | null;
  /** 车型组当前的值；`sample_models`、`combos` 是车型标识的来源（M7-02，ADR 0068），用 `@nozomi/domain` 的 `vehicleLabel` 显示 */
  vehicle_group: { code: string; name: LocalizedText; seats: number; sample_models: SampleModel[]; combos: { passengers: number; luggage: number }[] } | null;
}

export interface SiteOrderEnvelope {
  /** 从嵌入组件来、下单时核对过白名单的「返回原网站」地址（M9E-02，ADR 0090）；没有为 null。测试替身可以不给 */
  return_url?: string | null;
  /** 从哪个入口下的单（M9E-05）：官网 `book`、嵌入组件 `embed`；只作统计。测试替身可以不给 */
  source?: "book" | "embed";
  order: SiteOrder;
  timeline: SiteTimelineEntry[];
  names: SiteOrderNames;
  /** 对外价明细（M9W-04）：只有包车按行程计价的单，下单时那份明细，各项之和等于 `order.price.total`；别的单、旧单、对不上时为 null */
  price_breakdown?: SitePriceBreakdownItem[] | null;
  /** 接机的集合地点、已核实的乘车处（M12-06）：机场或各航站楼一条；不是接机、没登记时为空数组。测试替身可以不给 */
  meeting_guide?: MeetingGuideEntry[];
}

/** 集合地点、乘车处的说明（中文、日文、英文，有哪种给哪种） */
export type MeetingGuideText = Partial<Record<"zh" | "ja" | "en", string>>;

/** 接机订单的集合地点和已核实的乘车处（M12-06）：官网订单页、司机页共用 */
export interface MeetingGuideEntry {
  code: string;
  name: LocalizedText;
  /** 这一条是航站楼（不是机场本身） */
  terminal: boolean;
  meeting_point: MeetingGuideText | null;
  pickup_point: MeetingGuideText | null;
}

export interface SitePayment {
  provider: "stripe";
  status: string;
  client_secret: string | null;
  publishable_key: string;
}

export interface SiteLink {
  token: string;
  expires_at: string;
}

export interface SiteCancelFee {
  cancellable: boolean;
  stage?: "unpaid" | "paid";
  reason?: string;
  tier_index?: number;
  hours_before_service?: number;
  fee_bp?: number;
  paid?: SiteMoney;
  fee?: SiteMoney;
  refund?: SiteMoney;
  policy?: OrderCancelPolicy;
}

export type SiteCancelReason = "GUEST_REQUEST" | "CHANGE_NOT_CONFIRMED";

/** 客人能改的字段（ADR 0029）：只给要改的。 */
export interface SiteChangeRequest {
  passenger?: { name: string; phone: string; email: string };
  flight_no?: string | null;
  /** 国际 / 国内航班（M9E-28）：接机才能改 */
  flight_kind?: FlightKind | null;
  notes?: string | null;
  pickup_address?: string;
  dropoff_address?: string;
  service_time?: string;
  passengers?: number;
  luggage?: number;
}

/** 预订草稿里的一个地点（M9E-01，ADR 0090） */
export interface BookingDraftPoint {
  name: string;
  lat: number;
  lng: number;
}

/** 预订草稿：嵌入组件交给主站暂存的预订条件 v1（M9E-01，ADR 0090）。不含价格和个人信息。 */
export interface BookingDraft {
  v: 1;
  tab: "transfer" | "charter";
  /** 城市当地 `YYYY-MM-DDTHH:mm` */
  service_local: string;
  pickup: BookingDraftPoint;
  dropoff: BookingDraftPoint;
  waypoints: (BookingDraftPoint & { stay_minutes: number })[];
  /** 只有包车且没有经停点时可能有 */
  package_hours: number | null;
  passengers: number;
  luggage: number;
  lang: "zh" | "ja" | "en";
}

/** 常用线路的名称、简介（M9E-04，ADR 0116）：中文必有，日文、英文可能没有（页面按界面语言取，没有用中文） */
export interface SiteRouteTemplateText {
  zh: string;
  ja?: string;
  en?: string;
}

/**
 * 常用线路（M9E-04，ADR 0116）：运营配好的包车行程——上车点、经停点和停留、下车点、建议出发时间。**没有价格**：
 * 客人选了以后照常询价，价格和手填同样的地点、停留一样（R21）。
 */
export interface SiteRouteTemplate {
  /** 写在链接 `/book?route=<代码>` 里 */
  code: string;
  name: SiteRouteTemplateText;
  summary: SiteRouteTemplateText | null;
  city_id: string;
  pickup: BookingDraftPoint;
  waypoints: (BookingDraftPoint & { stay_minutes: number })[];
  dropoff: BookingDraftPoint;
  /** 建议出发时间，当地 `HH:MM`；没有为 null */
  suggested_start: string | null;
}

export const SITE_ROUTE_TEMPLATES_PATH = `${SITE_BASE}/route-templates`;
/** 契约测试用：线路名称、简介能有的语言 */
export const SITE_ROUTE_TEMPLATE_TEXT_LANGS: readonly (keyof SiteRouteTemplateText)[] = ["zh", "ja", "en"];

/** 契约测试用：这些类型的字段要和 openapi.yaml 里的定义完全一致。 */
export const SITE_SCHEMA_FIELDS = {
  BookingDraft: ["v", "tab", "service_local", "pickup", "dropoff", "waypoints", "package_hours", "passengers", "luggage", "lang"],
  BookingDraftPoint: ["name", "lat", "lng"],
  SiteConfig: ["open", "currency", "payments", "support_phone", "support_whatsapp", "page_width", "maps_browser_key", "address_search", "map_tiles"],
  SiteCity: ["id", "code", "name", "timezone", "country_code", "center", "categories"],
  SitePlaceSuggestion: ["source", "id", "name", "address", "location", "kind"],
  SiteRoutePreview: ["minutes", "meters", "polyline"],
  SiteCharterPackage: ["hours"],
  SitePlace: ["id", "type", "code", "name", "address", "location"],
  SiteQuote: ["quote_id", "expires_at", "service_date", "urgent", "vehicle_group", "package", "includes_area_surcharge", "distance", "pricing_basis", "price", "price_breakdown", "free_wait_minutes", "cancel_policy", "available_addons", "estimated_minutes", "includes_buffer", "auto_package_hours", "itinerary_warnings", "stop_occupancy_minutes"],
  SiteAddonOption: ["id", "code", "name", "charge_unit"],
  SiteOrderLink: ["token", "expires_at"],
  SiteOrderEnvelope: ["return_url", "source", "order", "timeline", "names", "price_breakdown", "meeting_guide"],
  SiteOrderNames: ["city", "place", "vehicle_group"],
  SiteRouteTemplate: ["code", "name", "summary", "city_id", "pickup", "waypoints", "dropoff", "suggested_start"] satisfies readonly (keyof SiteRouteTemplate)[],
  RouteTemplatePoint: ["name", "lat", "lng"] satisfies readonly (keyof BookingDraftPoint)[],
  RouteTemplateWaypoint: ["name", "lat", "lng", "stay_minutes"] satisfies readonly (keyof SiteRouteTemplate["waypoints"][number])[],
} as const;

/** 契约测试用：订单页的车型组（`SiteOrderNames.vehicle_group`）的字段。 */
export const SITE_ORDER_VEHICLE_GROUP_FIELDS: readonly (keyof NonNullable<SiteOrderNames["vehicle_group"]>)[] = ["code", "name", "seats", "sample_models", "combos"];

export const SITE_ORDER_FIELDS: readonly (keyof SiteOrder)[] = [
  "id", "order_no", "status", "category", "city_id", "place_id", "direction", "vehicle_group_id", "package_hours", "service_time", "service_local", "timezone", "service_date", "urgent",
  "passengers", "luggage", "pickup", "dropoff", "waypoints", "itinerary", "trip_mode", "addons", "driver_language", "flight_no", "passenger", "rider", "messaging", "notes", "free_wait_minutes", "flight_kind", "free_wait_basis", "created_at", "confirmed_at", "cancelled_at",
  "cancel_reason", "quote_id", "channel_order_no", "price", "includes_area_surcharge", "distance", "pricing_basis", "payment_status", "payment_due_at", "winning_tenant", "driver", "vehicle", "landing", "cancel_policy", "cancellation",
  "free_cancel_available", "changes", "extra_charges", "version",
];

export const SITE_BY_POINTS_REQUEST_FIELDS: readonly (keyof SiteByPointsRequest)[] = ["pickup", "dropoff", "service_local", "passengers", "luggage", "addons", "pickup_name", "dropoff_name", "draft_id"];
export const SITE_TRIP_END_FIELDS: readonly (keyof SiteTripEnd)[] = ["name", "lat", "lng", "kind"];
export const SITE_BY_POINTS_RESULT_FIELDS: readonly (keyof SiteByPointsResult)[] = ["trip_type", "airport", "fallback_category", "city", "currency", "quotes", "unavailable", "expires_at", "route"];
export const SITE_QUOTE_REQUEST_FIELDS: readonly (keyof SiteQuoteRequest)[] = ["category", "city_id", "airport_id", "direction", "address", "pickup", "dropoff", "waypoints", "itinerary_pricing", "package_hours", "service_local", "passengers", "luggage", "addons", "pickup_name", "dropoff_name", "draft_id"];
export const SITE_FX_REFERENCE_FIELDS: readonly (keyof SiteFxReference)[] = ["available", "from", "to", "rate", "as_of", "reason"];
export const SITE_ORDER_REQUEST_FIELDS: readonly (keyof SiteOrderRequest)[] = ["quote_id", "passenger", "flight_no", "flight_kind", "pickup_address", "dropoff_address", "messaging", "notes", "save_payment_method", "sign_name", "passenger_name", "passenger_phone", "lang"];

const guest = (token: string) => ({ token });

export function getSiteConfig(): Promise<SiteConfig> {
  return apiRequest("GET", `${SITE_BASE}/config`);
}

/** 人工报价申请带上的行程（页面自动填，M8-21，ADR 0076）。 */
export interface SiteManualQuoteTrip {
  category: SiteCategory;
  city_id: string | null;
  pickup: { name: string; lat: number; lng: number };
  dropoff: { name: string; lat: number; lng: number } | null;
  service_local: string;
  passengers: number;
  luggage: number;
  package_hours: number | null;
  /** 包车的经停点（M9W-04），按顺序；没有经停点时不给。`arrive_by`（M9P-20 P3）只在指定了时给 */
  waypoints?: SiteWaypointInput[];
}

export interface SiteManualQuoteRequest {
  email: string | null;
  whatsapp: string | null;
  consent: true;
  trip: SiteManualQuoteTrip;
  /** 陷阱字段：页面上人看不到，人不会填 */
  website: string;
  /** 官网行程报价页带上的行程单编号（M9T-08，ADR 0101 第十三节第 2 小节）；带了必须同时带 `trip_labels` */
  trip_id?: string;
  /** 客人选的方案；全部报不出转人工时不给 */
  plan_kind?: "one_car" | "daily_best" | null;
  /** 行程单每天、每个点的显示名称，天数和每天点数要和行程单一致 */
  trip_labels?: string[][];
}

export const SITE_MANUAL_QUOTE_PATH = `${SITE_BASE}/manual-quote-requests`;
export const SITE_MANUAL_QUOTE_REQUEST_FIELDS: readonly (keyof SiteManualQuoteRequest)[] = ["email", "whatsapp", "consent", "trip", "website", "trip_id", "plan_kind", "trip_labels"];
export const SITE_MANUAL_QUOTE_TRIP_FIELDS: readonly (keyof SiteManualQuoteTrip)[] = ["category", "city_id", "pickup", "dropoff", "service_local", "passengers", "luggage", "package_hours", "waypoints"];

/** 客人留下邮箱或 WhatsApp，请客服人工报价。应答一律 202（不说明是不是重复提交）。 */
export function submitSiteManualQuote(body: SiteManualQuoteRequest): Promise<{ status: "accepted" }> {
  return apiRequest("POST", SITE_MANUAL_QUOTE_PATH, { body });
}

export function listSiteCities(): Promise<{ items: SiteCity[] }> {
  return apiRequest("GET", `${SITE_BASE}/cities`);
}

/** 按上下车点列包车套餐时长（M9P-02）：匹配到的城市和套餐；不匹配时城市为 null、列表为空 */
export function listSiteCharterPackagesAt(pickup: { lat: number; lng: number }, dropoff: { lat: number; lng: number }): Promise<{ city: SiteQuotedCity | null; items: SiteCharterPackage[] }> {
  const query = new URLSearchParams({ pickup: `${pickup.lat},${pickup.lng}`, dropoff: `${dropoff.lat},${dropoff.lng}` });
  return apiRequest("GET", `${SITE_BASE}/charter-packages?${query.toString()}`);
}

/** 包车快捷入口能选的一个机场（M9P-21 / M9P-22，ADR 0098）：只列机场区域里的航站楼；`name` 是前台名称里的机场名 */
export interface SiteCharterAirport {
  id: string;
  code: string;
  name: string;
  city_id: string;
  terminals: { id: string; code: string; name: LocalizedText; location: { lng: number; lat: number } }[];
}

export type SiteAirportScenario = "airport_start" | "airport_end";

/** 「机场接机开始」「机场送机结束」能选的机场和航站楼 */
export function listSiteCharterAirports(scenario: SiteAirportScenario): Promise<{ items: SiteCharterAirport[] }> {
  return apiRequest("GET", `${SITE_BASE}/charter-airports?scenario=${encodeURIComponent(scenario)}`);
}

/** 按坐标认出的机场（包车快捷入口，业主 2026-11-19）：机场（认不出为 null）、登记的航站楼、认出的航站楼（离它 ≤ 500 米） */
export interface SiteAirportAt {
  airport: {
    id: string;
    code: string;
    name: LocalizedText;
    city_id: string;
    location: { lng: number; lat: number };
    terminals: { id: string; code: string; name: LocalizedText; location: { lng: number; lat: number } }[];
  } | null;
  terminalId: string | null;
}

/** 这个地点是哪个机场、哪个航站楼（只读平台主数据，不调谷歌）；`kind` 是地址搜索给的类型 */
export async function findSiteAirportAt(point: { lat: number; lng: number; kind?: SitePlaceKind | null }): Promise<SiteAirportAt> {
  const query = new URLSearchParams({ lat: String(point.lat), lng: String(point.lng), ...(point.kind ? { kind: point.kind } : {}) });
  const body = await apiRequest<{ airport: SiteAirportAt["airport"]; terminal_id: string | null }>("GET", `${SITE_BASE}/airports/at?${query.toString()}`);
  return { airport: body.airport, terminalId: body.terminal_id };
}

/** 地点的类型：airport 机场（谷歌的类型是机场，或平台的机场、航站楼）/ other 其他。按两个坐标报价时用它认机场（M8-02）。 */
export type SitePlaceKind = "airport" | "other";

/**
 * `available` 为 false 时客人要知道的原因（M8-45）：`IP_DAILY_LIMIT` 这个地址今天调谷歌的额度用完了（页面说「地址提示暂时不可用」）；
 * 其余（没配置、全站上限、谷歌出错）不带这个字段，页面照旧说「暂时用不了」。
 */
export type SitePlaceUnavailableReason = "IP_DAILY_LIMIT";

/** 输入即提示的一个候选（M8-02）：谷歌的还没有坐标（`location` 为 null），选中后用 `getSitePlaceDetails` 取。 */
export interface SitePlaceSuggestion {
  source: "platform" | "google";
  id: string;
  name: string;
  address: string;
  location: { lat: number; lng: number } | null;
  kind: SitePlaceKind;
}

export interface SitePlaceSuggestionResult {
  available: boolean;
  unavailable_reason?: SitePlaceUnavailableReason;
  items: SitePlaceSuggestion[];
}

export interface SitePlaceDetailsResult {
  available: boolean;
  unavailable_reason?: SitePlaceUnavailableReason;
  place: { id: string; address: string; location: { lat: number; lng: number }; kind: SitePlaceKind } | null;
}

export interface SiteReverseResult {
  available: boolean;
  unavailable_reason?: SitePlaceUnavailableReason;
  /** 这个位置的地址；查不到为 null */
  address: string | null;
}

/**
 * 按编码取一个平台地点（M8-04，新预订页的链接参数 `from=NRT`）：只在渠道授权的城市里找、只给启用的，不调谷歌；找不到 404。
 * 和后端约定的接口 `GET /site/v1/places/by-code?code=`，应答就是一个 `SitePlace`（M8-04 验收问题 1）。
 */
export function getSitePlaceByCode(code: string): Promise<SitePlace> {
  return apiRequest("GET", `${SITE_BASE}/places/by-code?code=${encodeURIComponent(code)}`);
}

/** 这个城市已发布的常用线路（M9E-04）：按排序号排；没有时是空列表 */
export function listSiteRouteTemplates(cityId: string): Promise<{ items: SiteRouteTemplate[] }> {
  return apiRequest("GET", `${SITE_ROUTE_TEMPLATES_PATH}?city_id=${encodeURIComponent(cityId)}`);
}

/** 按代码打开一条常用线路（链接 `?route=`）：已发布 200；已下线 410 `ROUTE_TEMPLATE_ARCHIVED`；草稿、不存在 404 */
export function getSiteRouteTemplate(code: string): Promise<SiteRouteTemplate> {
  return apiRequest("GET", `${SITE_ROUTE_TEMPLATES_PATH}/${encodeURIComponent(code)}`);
}

/** 读嵌入组件建的预订草稿（M9E-01，ADR 0090）：过期、不存在都是 404 `BOOKING_DRAFT_NOT_FOUND`。 */
/**
 * 读预订草稿。`claim`：嵌入页（M9E-17，ADR 0095）带上 iframe 地址里的嵌入码和宿主，应答多一个 `source_matches`；
 * 主站不带，请求和应答都和以前一样。
 */
export function getSiteBookingDraft(id: string, claim?: { key: string; host: string }): Promise<{ draft: BookingDraft; expires_at: string; source_matches?: boolean }> {
  const query = claim === undefined ? "" : `?key=${encodeURIComponent(claim.key)}&host=${encodeURIComponent(claim.host)}`;
  return apiRequest("GET", `${SITE_BASE}/booking-drafts/${encodeURIComponent(id)}${query}`);
}

/**
 * 输入即提示：一次「输入 → 选中」用同一个 `session`（如 `crypto.randomUUID()`）。
 * `lang` 是页面语言（M11-06，ADR 0108、0113）：输入文字看不出语言时按它请求谷歌；不传时服务端按中文。
 */
export function autocompleteSitePlaces(query: string, session: string, lang: GuestLang = "zh"): Promise<SitePlaceSuggestionResult> {
  return apiRequest("GET", `${SITE_BASE}/places/autocomplete?q=${encodeURIComponent(query)}&session=${encodeURIComponent(session)}&lang=${lang}`);
}

/** 输入即提示选中的谷歌地点的坐标和类型（同一个 `session`；`lang` 同上）。 */
export function getSitePlaceDetails(id: string, session: string, lang: GuestLang = "zh"): Promise<SitePlaceDetailsResult> {
  return apiRequest("GET", `${SITE_BASE}/places/details?id=${encodeURIComponent(id)}&session=${encodeURIComponent(session)}&lang=${lang}`);
}

/** 地图选点反查地址：按页面语言返回（M11-06：日文页面填日文地址） */
export function reverseSitePlace(cityId: string, point: { lat: number; lng: number }, lang: GuestLang = "zh"): Promise<SiteReverseResult> {
  return apiRequest("GET", `${SITE_BASE}/places/reverse?city_id=${encodeURIComponent(cityId)}&lat=${point.lat}&lng=${point.lng}&lang=${lang}`);
}

export function createSiteQuotes(body: SiteQuoteRequest): Promise<SiteQuoteResult> {
  return apiRequest("POST", `${SITE_BASE}/quotes`, { body });
}

/** 包车经停顺序建议的请求（M9P-20 P2，ADR 0096 第三节）：当前顺序的询价、每个经停的标识、当前报价编号或超长时的询价日志编号、预订会话。 */
export interface SiteOrderSuggestionRequest {
  quote: SiteQuoteRequest;
  refs: string[];
  quote_id?: string;
  inquiry_ref?: string;
  session: string;
}

export type SiteItineraryRouteJson = NonNullable<SiteQuoteResult["itinerary_route"]>;

export interface SiteOrderSuggestion {
  /** 按建议顺序排的经停标识 */
  order: string[];
  saved_meters: number;
  saved_minutes: number;
  current_itinerary_route: SiteItineraryRouteJson;
  itinerary_route: SiteItineraryRouteJson;
  /** 除经停顺序外全部询价字段的摘要（domain 的 suggestionRequestKey）：「一键采用」前核对 */
  request_key: string;
  thresholds: { min_saved_meters: number; min_saved_minutes: number };
  /** 当前顺序因超长报不出（用询价日志申请的）：不看阈值、不写省多少钱 */
  current_too_long: boolean;
  quote_result: SiteQuoteResult;
}

export type SiteOrderSuggestionReason = "NOT_APPLICABLE" | "DISABLED" | "UNAVAILABLE" | "RATE_LIMITED" | "NO_ROUTE" | "SAME_ORDER" | "BELOW_THRESHOLD" | "NO_QUOTE";

export function createSiteOrderSuggestion(body: SiteOrderSuggestionRequest): Promise<{ suggestion: SiteOrderSuggestion | null; reason: SiteOrderSuggestionReason | null }> {
  return apiRequest("POST", `${SITE_BASE}/charter/order-suggestion`, { body });
}

/** 参考汇率（M8-02）：订单币种 → 客人币种，只用于显示「≈ 金额」，实际按订单币种收款。 */
export interface SiteFxReference {
  available: boolean;
  from: string;
  to: string;
  /** 1 个订单币种 ≈ 多少个客人币种（十进制字符串）；不可用为 null */
  rate: string | null;
  as_of: string | null;
  /** NO_RATE 没有汇率 / STALE 超过 48 小时没更新 / PENDING_REVIEW 有一批挂起待确认；可用为 null */
  reason: "NO_RATE" | "STALE" | "PENDING_REVIEW" | null;
}

export function getSiteFxReference(to: string): Promise<SiteFxReference> {
  return apiRequest("GET", `${SITE_BASE}/fx/reference?to=${encodeURIComponent(to)}`);
}

/** 按两个坐标报价（M8-02）：服务端认出机场和接机 / 送机 / 点对点，走同一个询价。 */
export function createSiteQuotesByPoints(body: SiteByPointsRequest): Promise<SiteByPointsResult> {
  return apiRequest("POST", `${SITE_BASE}/quotes/by-points`, { body });
}

/** 下单。`idempotencyKey` 每次「提交」生成一个；网络失败重试用同一个，不会下出两张单。 */
export function createSiteOrder(body: SiteOrderRequest, idempotencyKey: string): Promise<SiteOrderEnvelope & { payment: SitePayment | null; link: SiteLink }> {
  return apiRequest("POST", `${SITE_BASE}/orders`, { body, headers: { "idempotency-key": idempotencyKey } });
}

/**
 * 查订单（ADR 0061）：订单号 + 下单邮箱。对上了后端把新链接发到下单邮箱；应答一律 202 `{ status: "accepted" }`，
 * 不说明订单存不存在。限速 429，邮件或官网没配置 503。
 */
export function requestSiteOrderLink(orderNo: string, email: string): Promise<{ status: "accepted" }> {
  return apiRequest("POST", `${SITE_BASE}/orders/lookup`, { body: { order_no: orderNo, email } });
}

export function getSiteOrder(token: string): Promise<SiteOrderEnvelope> {
  return apiRequest("GET", `${SITE_BASE}/order`, guest(token));
}

export function getSiteOrderPayment(token: string): Promise<{ payment: SitePayment }> {
  return apiRequest("GET", `${SITE_BASE}/order/payment`, guest(token));
}

export function getSiteCancelFee(token: string, reason: SiteCancelReason): Promise<SiteCancelFee> {
  return apiRequest("GET", `${SITE_BASE}/order/cancel-fee?reason=${reason}`, guest(token));
}

export function cancelSiteOrder(token: string, reason: SiteCancelReason): Promise<SiteOrderEnvelope & { replayed: boolean }> {
  return apiRequest("POST", `${SITE_BASE}/order/cancel`, { ...guest(token), body: { reason } });
}

export function changeSiteOrder(token: string, version: number, body: SiteChangeRequest): Promise<SiteOrderEnvelope & { change: SiteOrderChange | null }> {
  return apiRequest("PATCH", `${SITE_BASE}/order`, { ...guest(token), body, headers: { "if-match": `"${version}"` } });
}

export function reportSiteLanded(token: string): Promise<SiteOrderEnvelope> {
  return apiRequest("POST", `${SITE_BASE}/order/landed`, guest(token));
}

export function disputeSiteExtraCharge(token: string, chargeId: string, reason: string): Promise<SiteOrderEnvelope & { extra_charge: SiteExtraCharge | null }> {
  return apiRequest("POST", `${SITE_BASE}/order/extra-charges/${encodeURIComponent(chargeId)}/dispute`, { ...guest(token), body: { reason } });
}

// ---- 投诉和反馈（M4-03，ADR 0034）：客人凭订单链接提工单、看结论和平台的回复 ----

/** 客人能提的工单类型（接口 `/site/v1/order/tickets` 只认这四种）。 */
export const SITE_TICKET_TYPES = ["complaint", "order_change", "lost_and_found", "other"] as const;
export type SiteTicketType = (typeof SITE_TICKET_TYPES)[number];

export interface SiteTicket {
  id: string;
  ticket_no: string;
  type: string;
  source: "guest" | "channel";
  subject: string;
  status: string;
  outcome: string | null;
  decided_at: string | null;
  created_at: string;
  /** 平台写给客人的回复，按时间先后 */
  replies: { body: string; created_at: string }[];
  compensation: { scenario: string; compensation: SiteMoney; reimbursement: SiteMoney; refund: SiteMoney; other_payout: SiteMoney; payout_status: "none" | "pending" | "paid" } | null;
}

export const SITE_TICKET_FIELDS: readonly (keyof SiteTicket)[] = ["id", "ticket_no", "type", "source", "subject", "status", "outcome", "decided_at", "created_at", "replies", "compensation"];

export function listSiteTickets(token: string): Promise<{ items: SiteTicket[] }> {
  return apiRequest("GET", `${SITE_BASE}/order/tickets`, guest(token));
}

export function createSiteTicket(token: string, body: { type: SiteTicketType; subject: string; description: string; language: string | null }): Promise<{ ticket: SiteTicket }> {
  return apiRequest("POST", `${SITE_BASE}/order/tickets`, { ...guest(token), body });
}

/** 客人报告「司机没有到」（M11-13）：第一次报告时另给运营建一张客人的工单（`ticket`），重复报告 `first_report` 为 false、`ticket` 为 null。 */
export function reportSiteDriverMissing(token: string): Promise<{ first_report: boolean; ticket: SiteTicket | null }> {
  return apiRequest("POST", `${SITE_BASE}/order/driver-missing`, guest(token));
}

/** 客人上传交通费凭证照片（原始字节，JPEG / PNG / WebP / HEIC，最大 5 MB）。 */
export function uploadSiteReceipt(token: string, file: Blob): Promise<{ file: { id: string; kind: string; content_type: string; byte_size: number; uploaded_at: string } }> {
  return apiUpload(`${SITE_BASE}/order/files`, file, { token, headers: { "content-type": file.type } });
}

/** 客人在自己提的工单里补充说明，可引用自己上传的凭证；返回这一单的工单列表。 */
export function addSiteTicketMessage(token: string, ticketId: string, body: { body: string; file_ids: string[] }): Promise<{ items: SiteTicket[] }> {
  return apiRequest("POST", `${SITE_BASE}/order/tickets/${encodeURIComponent(ticketId)}/messages`, { ...guest(token), body });
}

// ───────────── 路线小地图（M8-10）：后端代调谷歌静态地图，浏览器不放谷歌密钥 ─────────────

/** 路线图的尺寸范围（CSS 像素，和接口一致）；倍率 1 或 2。 */
export const SITE_ROUTE_MAP_LIMITS = { minWidth: 200, maxWidth: 640, minHeight: 150, maxHeight: 640 } as const;

export interface SiteRouteMapRequest {
  from: SitePoint;
  to: SitePoint;
  theme: "light" | "dark";
  width: number;
  height: number;
  scale: 1 | 2;
}

/**
 * 路线图的地址：`GET /site/v1/route-map`，成功是一张 PNG（灰色底图、品牌色路线和起终点），直接给 `<img>` 用
 * （同源，内容安全策略 img-src 'self' 已放行；不转成 blob: 地址）。
 */
export function siteRouteMapUrl(request: SiteRouteMapRequest): string {
  const query = new URLSearchParams({
    from_lat: request.from.lat.toFixed(6),
    from_lng: request.from.lng.toFixed(6),
    to_lat: request.to.lat.toFixed(6),
    to_lng: request.to.lng.toFixed(6),
    theme: request.theme,
    width: String(request.width),
    height: String(request.height),
    scale: String(request.scale),
  });
  return `${SITE_BASE}/route-map?${query.toString()}`;
}

export interface SiteItineraryMapRequest {
  /** 按行程顺序：上车、经停、下车（2–12 个） */
  points: readonly SitePoint[];
  theme: "light" | "dark";
  width: number;
  height: number;
  scale: 1 | 2;
}

/**
 * 包车行程地图的地址（M9P-20，ADR 0096）：`GET /site/v1/itinerary-map?p=纬度,经度&p=…`，成功是一张 PNG（编号 1 = 上车、经停依次、最后 = 下车），
 * 直接给 `<img>` 用（同源，嵌入页也是 img-src 'self'）。
 */
export function siteItineraryMapUrl(request: SiteItineraryMapRequest): string {
  const query = new URLSearchParams();
  for (const point of request.points) query.append("p", `${point.lat.toFixed(6)},${point.lng.toFixed(6)}`);
  query.append("theme", request.theme);
  query.append("width", String(request.width));
  query.append("height", String(request.height));
  query.append("scale", String(request.scale));
  return `${SITE_BASE}/itinerary-map?${query.toString()}`;
}

/** 包车行程逐段的约多少分钟、多少米（M9P-20，ADR 0096）：没有经停、按自选时长报价的包车列表每段只作展示；取不到时 `available` 为 false。 */
export interface SiteItineraryLegs {
  available: boolean;
  legs: { minutes: number; meters: number }[] | null;
}

export function getSiteItineraryLegs(points: readonly SitePoint[]): Promise<SiteItineraryLegs> {
  const query = new URLSearchParams();
  for (const point of points) query.append("p", `${point.lat.toFixed(6)},${point.lng.toFixed(6)}`);
  return apiRequest("GET", `${SITE_BASE}/itinerary-legs?${query.toString()}`);
}

/**
 * 行程地图没出来以后再问一次原因（M9P-20）：是「太频繁」（429）就给出过多少秒可以再试（应答里的 `retry_after_seconds`，没有时 30 秒）；
 * 其他任何情况（出不来、网络、不是 429）为 null——页面只留列表、不再试。
 */
export async function siteMapRetryAfterSeconds(url: string): Promise<number | null> {
  try {
    const { status, body } = await apiStatus(url);
    if (status !== 429) return null;
    const details = (body as { error?: { details?: { retry_after_seconds?: unknown } } } | null)?.error?.details;
    const seconds = details?.retry_after_seconds;
    return typeof seconds === "number" && Number.isFinite(seconds) && seconds > 0 ? seconds : 30;
  } catch {
    return null;
  }
}

/**
 * 应答是不是「平台还没开通谷歌静态地图」：503 + 全站统一错误格式 `{ error: { code: "ROUTE_MAP_UNAVAILABLE", details: { reason: "NOT_ENABLED" } } }`（ADR 0072）。
 * 其他一切（reason 为 UNAVAILABLE、429 太频繁、400、500、不是 JSON）都不算。
 */
export function isRouteMapNotEnabled(status: number, body: unknown): boolean {
  if (status !== 503 || typeof body !== "object" || body === null) return false;
  const error = (body as { error?: unknown }).error;
  if (typeof error !== "object" || error === null) return false;
  const { code, details } = error as { code?: unknown; details?: unknown };
  return code === "ROUTE_MAP_UNAVAILABLE" && typeof details === "object" && details !== null && (details as { reason?: unknown }).reason === "NOT_ENABLED";
}

/** 图片没出来以后再问一次原因：只有「还没开通」返回 true（这时用现有底图画路线）；其他任何情况（暂时不可用、太频繁、网络、不是 503）返回 false。 */
export async function siteRouteMapNotEnabled(url: string): Promise<boolean> {
  try {
    const { status, body } = await apiStatus(url);
    return isRouteMapNotEnabled(status, body);
  } catch {
    return false;
  }
}

// ---------- 行程报价（M9T-03 接口，M9T-09 页面；ADR 0101 第二、三、十三节） ----------

/** 行程单里坐标点的种类（可选；拆点时 `hotel` 算自然断点） */
export type SiteTripPlaceKind = "hotel" | "poi" | "address";
/** 行程单里的一个点：平台地点（机场 / 车站的编号）或坐标。页面只发坐标，服务端按坐标认机场 */
export type SiteTripPlace = { placeId: string } | { lat: number; lng: number; kind?: SiteTripPlaceKind };
export const SITE_TRIP_ITEM_KINDS = ["arrive_flight", "start", "stop", "end", "depart_flight"] as const;
export type SiteTripItemKind = (typeof SITE_TRIP_ITEM_KINDS)[number];

export interface SiteTripItem {
  kind: SiteTripItemKind;
  place: SiteTripPlace;
  /** `HH:MM`，只有当天第一个点（`start` / `arrive_flight`）带 */
  time?: string;
  /** 停留分钟（0–720），只有 `stop` 带 */
  stayMinutes?: number;
}

export interface SiteTripDay {
  /** 当地日期 `YYYY-MM-DD`，逐日连续 */
  date: string;
  /** 空数组 = 空闲日（不用车） */
  items: SiteTripItem[];
  /** 当晚过夜点；没写终点时当天终点就是它 */
  nightAt?: { lat: number; lng: number } | null;
  /** 客人当晚给司机提供住宿 */
  driverLodgingProvided?: boolean;
}

/** 标准行程单（`TripItinerary`，字段名 camelCase）：建行程单的请求体，也是读回来的 `itinerary` */
export interface SiteTripItinerary {
  schemaVersion: 1;
  party: { adults: number; children?: number; luggage?: number };
  preferences?: { vehicleGroupIds?: string[]; addons?: { addonId: string; quantity?: number }[] };
  days: SiteTripDay[];
}

/** `POST /site/v1/trips` 的应答 */
export interface SiteTripCreated {
  /** 43 个 base64url 字符，凭它读行程单、报价 */
  trip_id: string;
  status: "draft";
  /** 官网渠道的结算币种：方案金额都是这个币种 */
  currency: string;
  readable_until: string;
}

export type SiteTripPlanKind = "one_car" | "daily_best";
export const SITE_TRIP_PLAN_KINDS: readonly SiteTripPlanKind[] = ["one_car", "daily_best"];
export type SiteTripSegmentType = "airport_pickup" | "airport_dropoff" | "p2p" | "charter" | "idle_day";
export type SiteTripFeeType = "lodging" | "lodging_offset" | "idle" | "second_driver" | "bundle_discount" | "return";
export type SiteTripWarningCode = "SECOND_DRIVER" | "SEGMENT_OTHER_VEHICLE" | "WORK_HOURS_HARD_LIMIT";

/** 跨段费用：抵扣类（`lodging_offset`、`bundle_discount`）金额为负数 */
export interface SiteTripFee {
  type: SiteTripFeeType;
  label: LocalizedText;
  amount: SiteMoney;
}

export interface SiteTripSegment {
  segment_id: string;
  type: SiteTripSegmentType;
  start_local: string | null;
  end_local: string | null;
  amount: SiteMoney | null;
  package_hours: number | null;
  /** 一车到底里这一天用了别的供应商（按段选车） */
  other_vehicle: boolean;
  vehicle_group: { id: string; name: LocalizedText | null } | null;
  price_breakdown: SitePriceBreakdownItem[];
  route: { meters: number; minutes: number } | null;
}

export interface SiteTripPlanDay {
  day_index: number;
  date: string;
  segments: SiteTripSegment[];
  /** 挂在这一天的跨段费用（停驻、第二司机、附加项去重） */
  fees: SiteTripFee[];
}

export interface SiteTripPlan {
  plan_id: string;
  kind: SiteTripPlanKind;
  recommended: boolean;
  status: "quoted";
  /** 过了 30 分钟有效期：要重新报价才能下单 */
  expired: boolean;
  total: SiteMoney;
  /** 一车到底的车型组；每天各自最优为 null */
  vehicle_group: { id: string; code: string; name: LocalizedText; seats: number } | null;
  days: SiteTripPlanDay[];
  /** 按晚算的跨段费用（司机住宿、住宿抵扣空驶费） */
  fees: (SiteTripFee & { night_index?: number | null })[];
  warnings: { code: SiteTripWarningCode; day_index: number | null }[];
}

/** 报不出的一条：哪个方案、哪一天（null = 整个方案）、原因码 */
export interface SiteTripUnquoted {
  plan_kind: SiteTripPlanKind;
  day_index: number | null;
  reason: string;
}

/** 行程单和最近一次报价的方案（`GET /site/v1/trips/{id}`、`POST …/quote` 的应答） */
export interface SiteTrip {
  trip_id: string;
  status: "draft" | "quoted";
  currency: string;
  readable_until: string;
  itinerary: SiteTripItinerary;
  quoted_at: string | null;
  expires_at: string | null;
  /** 报出价的方案（都报不出时为空数组） */
  plans: SiteTripPlan[];
  unquoted: SiteTripUnquoted[];
  /** 行程太长，后面几天只报了「不拆」 */
  degraded: boolean;
  /** 已报过价、所有方案都报不出：建议转人工报价 */
  manual_quote_suggested: boolean;
}

/** 契约测试用：行程报价的请求、应答各层字段（和 openapi.yaml 的 TripItinerary、SiteTrip、SiteTripFee 逐层对账） */
export const SITE_TRIP_FIELDS: readonly (keyof SiteTrip)[] = ["trip_id", "status", "currency", "readable_until", "itinerary", "quoted_at", "expires_at", "plans", "unquoted", "degraded", "manual_quote_suggested"];
export const SITE_TRIP_CREATED_FIELDS: readonly (keyof SiteTripCreated)[] = ["trip_id", "status", "currency", "readable_until"];
export const SITE_TRIP_ITINERARY_FIELDS: readonly (keyof SiteTripItinerary)[] = ["schemaVersion", "party", "preferences", "days"];
export const SITE_TRIP_PARTY_FIELDS: readonly (keyof SiteTripItinerary["party"])[] = ["adults", "children", "luggage"];
export const SITE_TRIP_DAY_FIELDS: readonly (keyof SiteTripDay)[] = ["date", "items", "nightAt", "driverLodgingProvided"];
export const SITE_TRIP_ITEM_FIELDS: readonly (keyof SiteTripItem)[] = ["kind", "place", "time", "stayMinutes"];
export const SITE_TRIP_PLAN_FIELDS: readonly (keyof SiteTripPlan)[] = ["plan_id", "kind", "recommended", "status", "expired", "total", "vehicle_group", "days", "fees", "warnings"];
export const SITE_TRIP_PLAN_DAY_FIELDS: readonly (keyof SiteTripPlanDay)[] = ["day_index", "date", "segments", "fees"];
export const SITE_TRIP_SEGMENT_FIELDS: readonly (keyof SiteTripSegment)[] = ["segment_id", "type", "start_local", "end_local", "amount", "package_hours", "other_vehicle", "vehicle_group", "price_breakdown", "route"];
export const SITE_TRIP_FEE_FIELDS: readonly (keyof SiteTripFee)[] = ["type", "label", "amount"];
export const SITE_TRIP_UNQUOTED_FIELDS: readonly (keyof SiteTripUnquoted)[] = ["plan_kind", "day_index", "reason"];

export const SITE_TRIPS_PATH = `${SITE_BASE}/trips`;

/** 建行程单（存为 draft）。每个地址每分钟 10 次；带有效验收会话时是验收行程单（Cookie 由 apiRequest 对 /site/v1 自动带上） */
export function createSiteTrip(body: SiteTripItinerary): Promise<SiteTripCreated> {
  return apiRequest("POST", SITE_TRIPS_PATH, { body });
}

/** 读行程单和最近一次报价的方案；过期、不存在一律 404 `TRIP_NOT_FOUND` */
export function getSiteTrip(id: string): Promise<SiteTrip> {
  return apiRequest("GET", `${SITE_TRIPS_PATH}/${encodeURIComponent(id)}`);
}

/**
 * 一次行程报价要逐段试算（最多 120 次段报价、200 次路线），比单段询价慢得多：超时放宽到 60 秒，
 * 不用全站默认的 10 秒（10 秒没结果按网络错误处理，客人会以为没报出来）。
 */
export const SITE_TRIP_QUOTE_TIMEOUT_MS = 60_000;

/** 报价（编排 + 分段报价 + 方案对比）：每个地址每分钟 5 次、每天 50 次；太复杂 422 `TRIP_TOO_COMPLEX` */
export function quoteSiteTrip(id: string): Promise<SiteTrip> {
  return apiRequest("POST", `${SITE_TRIPS_PATH}/${encodeURIComponent(id)}/quote`, { timeoutMs: SITE_TRIP_QUOTE_TIMEOUT_MS });
}

/** 下单出口的请求体（M9T-10）：包车这一段各经停点的显示名称（按顺序、个数和经停点一样多），只给司机看、不影响价格；不带时写「经停 N」 */
export interface SiteTripOrderQuoteRequest {
  waypoint_names?: string[];
}

/** 单段方案转成的普通官网报价（M9T-10，ADR 0101 第十三节第 3 小节）：凭 `quote.quote_id` 走现有下单、付款（`createSiteOrder`） */
export interface SiteTripOrderQuote {
  trip_id: string;
  plan_id: string;
  currency: string;
  /** 这一段的段型；接送机回落点对点时仍是接机 / 送机 */
  segment_type: "airport_pickup" | "airport_dropoff" | "p2p" | "charter";
  /** 包车：按哪个城市报的价；接送机、点对点为 null */
  city: SiteQuotedCity | null;
  /** 价格 = 方案的对外总价 */
  quote: SiteQuote;
  /** 等价的 `POST /site/v1/quotes` 请求体：恢复 /book 的填写状态用 */
  quote_request: SiteQuoteRequest;
  /** 包车按行程计价的路线；接送机、点对点为 null */
  itinerary_route: SiteItineraryRouteJson | null;
  expires_at: string;
}

export const SITE_TRIP_ORDER_QUOTE_FIELDS: readonly (keyof SiteTripOrderQuote)[] = ["trip_id", "plan_id", "currency", "segment_type", "city", "quote", "quote_request", "itinerary_route", "expires_at"];
export const SITE_TRIP_ORDER_QUOTE_REQUEST_FIELDS: readonly (keyof SiteTripOrderQuoteRequest)[] = ["waypoint_names"];

export const siteTripOrderQuotePath = (tripId: string, planId: string): string => `${SITE_TRIPS_PATH}/${encodeURIComponent(tripId)}/plans/${encodeURIComponent(planId)}/order-quote`;

/**
 * 单段方案 → 普通官网报价（M9T-10）。价格和方案对不上 409 `TRIP_PRICE_CHANGED`、方案过期 409 `TRIP_PLAN_EXPIRED`、
 * 不是单段 409 `TRIP_PLAN_NOT_SINGLE_SEGMENT`（都让客人重新报价或换方式）；方案不存在 404 `TRIP_PLAN_NOT_FOUND`、行程单不在 404 `TRIP_NOT_FOUND`。
 * 和官网询价共用每个地址每分钟 30 次
 */
export function createSiteTripOrderQuote(tripId: string, planId: string, body: SiteTripOrderQuoteRequest = {}): Promise<SiteTripOrderQuote> {
  return apiRequest("POST", siteTripOrderQuotePath(tripId, planId), { body });
}

// ---------- AI 一句话行程（M9T-33，ADR 0104 第三节；后端 M9T-32） ----------

/** `GET /site/v1/trips/parse-status`：AI 能不能用（没配密钥、后台关了、全站今天额度用完时 `available: false`） */
export interface SiteTripParseStatus {
  available: boolean;
  max_chars: number;
  /** 不可用的原因：全站今天的额度用完为 `DAILY_LIMIT`（页面写一句「今天的自动整理次数已满」），其余（没配密钥、功能关了）不细分为 null */
  reason: "DAILY_LIMIT" | null;
}

export type SiteTripParseKind = "airport" | "station" | "hotel" | "poi" | "address";

/** 地址搜索的结果：唯一（直接填）/ 2–5 个候选（客人选）/ 没找到 */
export interface SiteTripParsePoint {
  name: string;
  address?: string;
  lat: number;
  lng: number;
  kind?: string | null;
}

export type SiteTripParseMatch = { status: "resolved"; point: SiteTripParsePoint } | { status: "ambiguous"; candidates: SiteTripParsePoint[] } | { status: "unresolved" };

export interface SiteTripParsePlace {
  /** AI 给的地名文字（客人说的） */
  query: string;
  kind?: SiteTripParseKind | null;
  match: SiteTripParseMatch;
}

export interface SiteTripParseStop extends SiteTripParsePlace {
  stay_minutes?: number | null;
}

export interface SiteTripParseDay {
  idle: boolean;
  /** 上车时间 HH:MM；null = 请补填 */
  time?: string | null;
  start?: SiteTripParsePlace | null;
  stops?: SiteTripParseStop[] | null;
  end?: SiteTripParsePlace | null;
  lodging_provided?: boolean | null;
}

export interface SiteTripParseDraft {
  /** 第 1 天；null = 请补填 */
  date: string | null;
  passengers: number | null;
  luggage: number | null;
  days: SiteTripParseDay[];
}

export interface SiteTripParseResult {
  draft: SiteTripParseDraft;
  /** 没得到的：`date`、`passengers`、`luggage`、`days[0].time` 这样的字段路径 */
  missing: { field: string }[];
  /** 推算出来的，请客人确认：`DATE_FROM_RELATIVE`、`DATE_YEAR_INFERRED`、`STAY_OFF_GRID`；直接认定 / 给默认的：`PLACE_PICKED`、`START_FROM_PREVIOUS_END`、`STAY_DEFAULT` */
  assumptions: { code: string; field?: string; value?: string | number | null }[];
  /** 客人说了、报价用不上的 */
  unused: { code: string; value?: string | number | null }[];
  /** 不在报价范围（大巴、海外段等） */
  out_of_scope: { code: string }[];
  // 应答里的 `texts`（服务端拼好的提示）页面不用：对客文案只在 trip-texts.ts 一处
}

/** 契约测试用：解析接口的应答各层字段（和 openapi.yaml 的 TripParseResult / TripParsePlace / TripParsePoint 逐层对账） */
export const SITE_TRIP_PARSE_STATUS_FIELDS: readonly (keyof SiteTripParseStatus)[] = ["available", "max_chars", "reason"];
export const SITE_TRIP_PARSE_RESULT_FIELDS: readonly (keyof SiteTripParseResult)[] = ["draft", "missing", "assumptions", "unused", "out_of_scope"];
export const SITE_TRIP_PARSE_DRAFT_FIELDS: readonly (keyof SiteTripParseDraft)[] = ["date", "passengers", "luggage", "days"];
export const SITE_TRIP_PARSE_DAY_FIELDS: readonly (keyof SiteTripParseDay)[] = ["idle", "time", "start", "stops", "end", "lodging_provided"];
export const SITE_TRIP_PARSE_PLACE_FIELDS: readonly (keyof SiteTripParseStop)[] = ["query", "kind", "stay_minutes", "match"];
export const SITE_TRIP_PARSE_POINT_FIELDS: readonly (keyof SiteTripParsePoint)[] = ["name", "address", "lat", "lng", "kind"];

export const SITE_TRIP_PARSE_PATH = `${SITE_TRIPS_PATH}/parse`;
export const SITE_TRIP_PARSE_STATUS_PATH = `${SITE_TRIPS_PATH}/parse-status`;
/** ADR 0104 第二节：目标 10 秒，超时 20 秒；页面多等几秒，免得服务端刚好在 20 秒时返回 */
export const SITE_TRIP_PARSE_TIMEOUT_MS = 25_000;

export function getSiteTripParseStatus(): Promise<SiteTripParseStatus> {
  return apiRequest("GET", SITE_TRIP_PARSE_STATUS_PATH);
}

/**
 * 把客人的一句话整理成行程表单的草稿（不建单、不报价、不存原话）。
 * 失败：400 `VALIDATION_FAILED`、422 `NOT_A_TRIP` / `TRIP_TOO_LONG`、429 `RATE_LIMITED`、503 `AI_NOT_CONFIGURED` / `AI_DAILY_LIMIT` / `AI_UNAVAILABLE`
 */
export function parseSiteTrip(text: string, lang: "zh" | "ja" | "en" = "zh"): Promise<SiteTripParseResult> {
  return apiRequest("POST", SITE_TRIP_PARSE_PATH, { body: { text, lang }, timeoutMs: SITE_TRIP_PARSE_TIMEOUT_MS });
}
