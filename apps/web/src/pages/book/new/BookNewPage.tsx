/**
 * 预订页 `/book`（M8-03 起的新流程，M8-05 换下旧的询价页和下单页，以前的地址 `/book/new` 转过来；M8-27 改成四步，ADR 0079；规范 docs/design/pages/site-booking-v2.md）。
 *
 * 四步，每一步有自己的网址（`?step=2`），浏览器前进后退可用，换步不丢已填的内容；还没走到的步骤从网址打开时停在能到的最后一步：
 * 1. 行程：顶部「接送机 / 点对点 / 包车」三个标签；出发地、目的地（包车：上车地点、下车地点、套餐时长）、日期时间（接机是航班落地时间）、乘客和行李。
 *    接送机、点对点都按两个坐标报价（`POST /site/v1/quotes/by-points`，服务端认机场），标签只决定说法：选了接送机但两端都不是机场、
 *    选了点对点但有一端是机场时，一句提示 + 一键切到对的标签，不挡下一步。包车沿用现有询价（城市按上车点找最近的可订城市）。
 *    填齐了就在后台报价（停顿一下再查），到第 2 步时价格多半已经出来了。
 * 2. 车型和价格：现有车型列表、车内示意图、附加服务、「一口价包含」。报不出价时只有人工报价那一块（M8-21b）。
 * 3. 乘客信息：乘车人、邮箱、手机、接机的航班号（必填）和举牌姓名（选填，M8-32 起是订单的正式字段）、即时通讯、备注。字段和校验同旧下单页（`lib/site-order-form.ts`）。
 * 4. 核对并付款：前三步的内容各带「修改」回到那一步，车费合计和参考价、取消规则、同意保存银行卡、去付款（`POST /site/v1/orders`，下单后进现有订单页付款）。
 * 右侧栏（≥ 1024px）四步一直在：最上面路线图（M8-10 谷歌静态图；出不来时只写「约 X 分钟 · Y 公里」，M10-01），下面按步骤追加已确认的内容：行程 → 车型和一个价格 → 乘客信息。
 * 手机、平板（< 1024px）单栏，右侧栏变成顶部可展开的摘要条。
 * 链接参数 from / to / date / time / pax / bags / mode（parseBookingLink）：打开就预填并报价，齐了直接到第 2 步；不合法的只是不预填。
 * 四种状态：加载中（骨架）、官网没开 / 没有可订城市（空）、出错（说明 + 重试）、正常。页面上没有供应商、结算价、加价比例。
 * 同一份组件也是嵌入预订页 `/embed/book` 的四步（M9E-17，ADR 0095）：两边不同的几处（外壳、不提供地图选点、读草稿、下单后去哪、换步通知）
 * 由 `BookingShell` 上下文给（booking-shell.tsx），默认值就是主站的行为。
 * 从多日行程报价页「预订这个方案」进来（M9T-10，ADR 0101 第十三节第 3 小节）：路由 state 里带着单段方案转成的普通报价（`lib/trip-book.ts`），
 * 打开时按它预填行程、选好车型，第一次询价直接用这张报价（过期了才照常询价），网址是第 3 步，客人接着填乘客信息、下单、付款。
 * 路由 state 留在浏览器这条历史记录里（含地名），刷新后还在；格式由 `tripBookHandoffOf` 逐项核对，不对就当作没有。
 * 常用线路（M9E-04，ADR 0116）：包车标签的地点上面列出当前城市已发布的线路（`RouteTemplatePicker`），点一条预填上车点、经停点和停留、下车点，
 * 客人还没选时间时再填上建议出发时间；之后照常询价，没有特别的价格。链接 `?route=<代码>` 打开就切到包车、预填那条线路（停在第 1 步）；
 * 已下线（410）、没找到（404，含代码写法不对）、读不出来时说一句，不预填，不挡客人自己填。带了预订草稿时草稿说了算，不看 `route`。
 */
import { charterAirportText, quoteScenario } from "../../../lib/charter-airport-copy.ts";
import { AirportMatch, type AirportQuickMode, AirportQuickButtons } from "./AirportQuickEntry.tsx";
import { type CityCandidate, type CurrencyCode, type FlightKind, ORDER_FIELD_LIMITS, fixedPriceIncludes, fixedPriceIncludesTitle, fixedPriceLabel, isInternationalPhone, serviceCityOf, displayStopNumber, reorderByRefs } from "@nozomi/domain";
import { type FormEvent, type ReactNode, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router";
import { ApiError } from "../../../api/client.ts";
import {
  type SiteAddonRequest,
  type SiteByPointsRequest,
  type SiteByPointsResult,
  type SiteCity,
  type SiteQuotedCity,
  type SiteFxReference,
  type SiteQuote,
  type SiteQuoteRequest,
  type SiteQuoteResult,
  createSiteOrder,
  createSiteQuotes,
  createSiteQuotesByPoints,
  getSiteFxReference,
  getSiteItineraryLegs,
  listSiteCharterPackagesAt,
  getSitePlaceByCode,
  listSiteCities,
  type SiteRouteTemplate,
  getSiteRouteTemplate,
} from "../../../api/site.ts";
import { AlertSlot, type Notice } from "../../../components/Alert.tsx";
import { LegalLinks } from "../../../components/LegalLinks.tsx";
import { Button } from "../../../components/Button.tsx";
import { SelectField } from "../../../components/FormFields.tsx";
import { Icon } from "../../../components/Icon.tsx";
import { Skeleton, StateBlock } from "../../../components/States.tsx";
import { TextField } from "../../../components/TextField.tsx";
import {
  bookStepNames,
  BOOK_TABS,
  bookTabName,
  type BookStep,
  type BookTab,
  type BookingLink,
  type LinkEnd,
  SIGN_NAME_MAX,
  type TripPoint,
  VISIBLE_VEHICLES,
  flightKindName,
  arrivalFreeWait,
  arrivalHintText,
  bookStepOf,
  cityOffersTab,
  defaultDateCity,
  defaultMapCity,
  guestCurrencyOf,
  moneyDifference,
  notesWithExtras,
  parseBookingLink,
  pointName,
  rejectionTexts,
  searchWithStep,
  suggestionNames,
  travellersText,
} from "../../../lib/book-new.ts";
import { formatInZone, moneyText } from "../../../lib/dispatch-display.ts";
import { displayName } from "../../../lib/master-display.ts";
import { addressEnds, charterOverageNote, defaultServiceDate, guestCancelPolicyText, guestLocalText, newIdempotencyKey, quotesByTotal, siteDistanceNote, sitePriceBasisNote, unavailableReasonText } from "../../../lib/site-display.ts";
import { type OrderErrors, fieldHint, messagingName, type OrderForm, type OrderTrip, orderFailureOf, orderRequestOf, validateOrderForm } from "../../../lib/site-order-form.ts";
import { useDocumentTitle } from "../../../lib/use-document-title.ts";
import { MANUAL_QUOTE_CHARTER_HOURS, type ManualQuoteTripDraft } from "../../../lib/manual-quote-form.ts";
import { ItineraryWarnings } from "./ItineraryWarnings.tsx";
import { type WaypointDraft, itineraryNote, newWaypoint, autoPackageChoice, autoPackageHoursByVehicle, breakdownLines, upgradePackageHours, durationText, itineraryMapAlt, itineraryMapPoints, itineraryPackageHours, itineraryRouteFailureText, itineraryText, minPackageHints, scheduleRows, waypointErrors, waypointUnavailableTexts, waypointsBody } from "../../../lib/charter-itinerary.ts";
import { TripStops } from "../../../components/TripStops.tsx";
import { itineraryCopy } from "../../../lib/itinerary-texts.ts";
import { type LiveSuggestion, liveSuggestion, orderChain, stopSetKey, suggestionQuoteExpired, suggestionTitle } from "../../../lib/order-suggestion.ts";
import { arrivalLateTexts, arriveByDeadlineText, stopTimeTexts, suggestedLateTexts } from "../../../lib/arrive-by-display.ts";
import { draftReadyToQuote, draftTrip } from "../../../lib/booking-draft.ts";
import { ManualQuoteBlock } from "../ManualQuote.tsx";
import { type TripBookSeed, tripBookCity, tripBookHandoffOf, tripBookOutcome, tripBookSeedOf } from "../../../lib/trip-book.ts";
import { siteFailureText, useSiteConfig } from "../SiteLayout.tsx";
import { SitePrice } from "../SitePrice.tsx";
import { checkoutCopy } from "../../../lib/checkout-texts.ts";
import { AddonsBlock, CONTACT_FORM_ID, ConsentField, type ContactForm, ContactSection, PayBlock, PayButton, PriceBlock, type PricedState, RouteBlock, emptyContact } from "./CheckoutParts.tsx";
import { ItineraryMap } from "./ItineraryMap.tsx";
import { OrderSuggestionBlock, type SuggestionBasis, useOrderSuggestion } from "./OrderSuggestion.tsx";
import { PlaceField } from "./PlaceField.tsx";
import { PriceBreakdown } from "./PriceBreakdown.tsx";
import { WaypointsField } from "./WaypointsField.tsx";
import { MAIN_BOOKING_SHELL, useBookingShell } from "./booking-shell.tsx";
import { bookPartsCopy } from "./book-parts-texts.ts";
import { orderFormCopy } from "../../../lib/order-form-texts.ts";
import { FlightKindField } from "../FlightKindField.tsx";
import { PickerTextField } from "./full-screen.tsx";
import { TravellersField } from "./TravellersField.tsx";
import { VehicleList } from "./VehicleList.tsx";
import { STEP_BAR_REASON_ID, StepActionBar, useCompactScreen, useViewportFitCover } from "./StepActionBar.tsx";
import { stepBarCopy, vehicleStepReason } from "../../../lib/step-bar-texts.ts";
import { useGuestLang } from "../../../lib/guest-lang-context.tsx";
import type { GuestLang } from "../../../lib/guest-lang.ts";
import { bookPageCopy } from "./book-page-texts.ts";
import { RouteTemplatePicker } from "./RouteTemplatePicker.tsx";
import { routeLinkOf, routeTemplateLocalized, routeTemplateTrip } from "../../../lib/route-template-book.ts";
import { routeTemplateBookCopy } from "../../../lib/route-template-book-texts.ts";

/** 填齐后停顿多久再报价（毫秒）：连点 − + 时只报最后一次。 */
export const QUOTE_DEBOUNCE_MS = 400;

const WIDE_QUERY = "(min-width: 1024px)";

/** 电脑（≥ 1024px）两栏、右侧栏；手机和平板单栏、顶部摘要条。嵌入预订页里量的是 iframe 自己的视口，不是宿主窗口（M9E-27）。 */
function useWideScreen(): boolean {
  const query = typeof window.matchMedia === "function" ? window.matchMedia(WIDE_QUERY) : null;
  const [wide, setWide] = useState(query?.matches ?? true);
  useEffect(() => {
    if (query === null) return;
    const update = (): void => setWide(query.matches);
    update();
    query.addEventListener?.("change", update);
    return () => query.removeEventListener?.("change", update);
  }, [query?.media]);
  return wide;
}

export type BookMode = "transfer" | "charter";

/** 客人填的行程。M8-04 下单时从这里取乘客数、航班号、两端的地址文字。 */
export interface TripDraft {
  /** 第 1 步顶部的标签（M8-33：区间 / 包车）；`mode` 跟着它 */
  tab: BookTab;
  mode: BookMode;
  /** 接送：出发地；包车：上车地点 */
  from: TripPoint | null;
  /** 接送：目的地；包车：下车地点（M8-19 起必填） */
  to: TripPoint | null;
  date: string;
  time: string;
  passengers: number;
  luggage: number;
  /** 包车：套餐时长（小时）；有经停点时不用（按行程由服务端选） */
  packageHours: string;
  /** 包车：经停点（M9W-02），按顺序；有至少一个时按行程计价 */
  waypoints: WaypointDraft[];
  /** 接机：航班号（第 3 步填；下单时接机必填，和旧下单页同一条规则） */
  flightNo: string;
  /** 接机：国际 / 国内航班（M9E-28，第 3 步和航班号一起选；按它定免费等待）；没选为 "" */
  flightKind: FlightKind | "";
}

type Outcome = { mode: "transfer"; result: SiteByPointsResult } | { mode: "charter"; result: SiteQuoteResult; city: SiteQuotedCity };
/** 包车按上下车点匹配到的城市和套餐时长（M9P-02）：`city` 为 null = 上下车点不在任何能订的包车商品的区域里 */
type CharterMatch = { city: SiteQuotedCity | null; hours: number[] };
type QuoteState = { kind: "idle" } | { kind: "loading"; key: string } | { kind: "ready"; key: string; outcome: Outcome } | { kind: "failed"; key: string; message: string; scope: boolean };
/** 加了附加服务的那次报价：所选车型的报价（没报出来为 null） */
type AddonQuoteState = { kind: "loading"; key: string } | { kind: "ready"; key: string; quote: SiteQuote | null } | { kind: "failed"; key: string; message: string };
type Load<T> = { kind: "loading" } | { kind: "failed"; message: string } | { kind: "ready"; items: T };
type Errors = Partial<Record<"from" | "to" | "date" | "time" | "packageHours" | "waypoints", string>>;

const TRIP_TYPE_KEYS = { pickup: "tripPickup", dropoff: "tripDropoff", point_to_point: "tripPointToPoint" } as const;

const sameEnds = (a: TripPoint | null, b: TripPoint | null): string => JSON.stringify([a?.lat, a?.lng, b?.lat, b?.lng]);

function end(point: TripPoint): SiteByPointsRequest["pickup"] {
  return { name: point.name, lat: point.lat, lng: point.lng, ...(point.kind === null ? {} : { kind: point.kind }) };
}

/**
 * 上车地点附近能订包车的城市（城市范围里、中心最近的）：只在报不出价、请客服人工报价时带上（M8-21）。
 * 能不能在线报价不看它——包车按上下车点匹配商品（M9P-02，`listSiteCharterPackagesAt`）。
 */
function nearbyCharterCity(point: TripPoint | null, cities: readonly SiteCity[]): SiteCity | null {
  if (point === null) return null;
  const found = serviceCityOf(point, cities.filter((city) => city.categories.includes("charter")));
  return found === null ? null : (cities.find((city) => city.id === found.id) ?? null);
}

/**
 * 填齐了时的询价请求（和它的键）；没填齐为 null。包车要等上下车点匹配到城市（`charterCity`）才报价。
 * `draftId`：从嵌入组件的预订草稿进来、草稿读到了时的草稿编号（M9E-12，ADR 0090 第三节第 3 小节）——包车、接送两种询价都带上，
 * 服务端按它把草稿上的来源记到这次的报价、下单时再记到订单；草稿过期、无效时服务端只是忽略，不影响报价。
 */
/** 有经停点时手动升档记在哪段行程上（M9P-03）：上下车点、经停点和停留按顺序；没有经停点时为 null */
function itineraryKeyOf(draft: TripDraft): string | null {
  // 指定到达时间（M9P-20 P3）不影响路线和选档：不算进来，改到达时间不清掉手动升的档
  const stops = draft.mode === "charter" ? waypointsBody(draft.waypoints)?.map(({ arrive_by: _arriveBy, ...stop }) => stop) : null;
  return stops != null && stops.length > 0 && draft.from !== null && draft.to !== null ? JSON.stringify([draft.from.lat, draft.from.lng, draft.to.lat, draft.to.lng, stops]) : null;
}

function requestOf(draft: TripDraft, charterCity: SiteQuotedCity | null, draftId: string | null, addons: readonly SiteAddonRequest[] = [], upgradeHours = ""): { key: string; run(): Promise<Outcome>; body?: SiteQuoteRequest } | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(draft.date) || !/^\d{2}:\d{2}$/.test(draft.time) || draft.from === null) return null;
  const serviceLocal = `${draft.date}T${draft.time}`;
  const source = draftId === null ? {} : { draft_id: draftId };
  if (draft.mode === "charter") {
    // 经停点（M9W-02）：有没填好的不报价；至少一个时按行程计价（服务端按预计用时自动选套餐；客人手动升档时带 package_hours，M9P-03）；一个都没有时请求和以前完全一样
    // 指定到达时间按出发时刻推断当天 / 次日（M9P-20 P3）
    const stops = waypointsBody(draft.waypoints, draft.time);
    if (stops === null) return null;
    const itinerary = stops.length > 0;
    if (charterCity === null || (!itinerary && draft.packageHours === "") || draft.to === null) return null;
    // 不带城市（M9P-02）：服务器按上下车点匹配商品、自己找城市
    const body: SiteQuoteRequest = { category: "charter", pickup: { lat: draft.from.lat, lng: draft.from.lng }, dropoff: { lat: draft.to.lat, lng: draft.to.lng }, ...(itinerary ? { itinerary_pricing: true, waypoints: stops, ...(upgradeHours === "" ? {} : { package_hours: Number(upgradeHours) }) } : { package_hours: Number(draft.packageHours) }), service_local: serviceLocal, passengers: draft.passengers, luggage: draft.luggage, ...(addons.length > 0 ? { addons: [...addons] } : {}), ...suggestionNames(draft.from, draft.to), ...source };
    return {
      key: JSON.stringify(body),
      body,
      run: async () => {
        const result = await createSiteQuotes(body);
        return { mode: "charter", result, city: result.city ?? charterCity };
      },
    };
  }
  if (draft.to === null) return null;
  const body: SiteByPointsRequest = { pickup: end(draft.from), dropoff: end(draft.to), service_local: serviceLocal, passengers: draft.passengers, luggage: draft.luggage, ...(addons.length > 0 ? { addons: [...addons] } : {}), ...suggestionNames(draft.from, draft.to), ...source };
  return { key: JSON.stringify(body), run: async () => ({ mode: "transfer", result: await createSiteQuotesByPoints(body) }) };
}

/** 链接里的一端读出来的结果：地点；或者没找到 / 没读出来（页面要说一句，不能静默不预填）。 */
type LinkResolution = { kind: "point"; point: TripPoint } | { kind: "missing"; code: string } | { kind: "failed"; code: string } | null;

/**
 * 链接里的一端 → 地点：坐标直接用；编码按编码取一次平台地点（`GET /site/v1/places/by-code`，只在渠道授权的城市里、不调谷歌），
 * 每个编码只调一次（M8-04 验收问题 1：原来逐城市读常用地点，一次打开几十上百个请求，触发官网限速）。
 */
async function resolveLinkEnd(link: LinkEnd | null, lang: GuestLang): Promise<LinkResolution> {
  if (link === null) return null;
  if (link.kind === "point") return { kind: "point", point: { name: link.name ?? pointName(link.lat, link.lng, lang), lat: link.lat, lng: link.lng, kind: null } };
  try {
    const place = await getSitePlaceByCode(link.code);
    return { kind: "point", point: { name: displayName(place.name, lang).text, lat: place.location.lat, lng: place.location.lng, kind: place.type === "airport" ? "airport" : "other" } };
  } catch (err) {
    return err instanceof ApiError && err.status === 404 ? { kind: "missing", code: link.code } : { kind: "failed", code: link.code };
  }
}

/** 链接里的地点没有预填时的说法（包车的两端叫上车地点、下车地点）。 */
function linkNotice(ends: LinkResolution[], mode: BookMode, lang: GuestLang): string | null {
  const codesOf = (kind: "missing" | "failed"): string =>
    ends
      .filter((end) => end?.kind === kind)
      .map((end) => bookPageCopy("linkCode", lang, { code: (end as { code: string }).code }))
      .join(bookPageCopy("listSeparator", lang));
  const missing = codesOf("missing");
  const failed = codesOf("failed");
  if (missing !== "") {
    // 只提没找到的那一端（[出发地, 目的地]）
    const which = (mode === "charter" ? (["pointPickup", "pointDropoff"] as const) : (["pointFrom", "pointTo"] as const))
      .filter((_, index) => ends[index]?.kind === "missing")
      .map((key) => bookPageCopy(key, lang))
      .join(bookPageCopy("andSeparator", lang));
    return bookPageCopy("linkMissing", lang, { codes: missing, which });
  }
  if (failed !== "") return bookPageCopy("linkFailed", lang, { codes: failed });
  return null;
}

function initialDraft(link: BookingLink): TripDraft {
  const tab = link.mode ?? "transfer";
  return { tab, mode: tab === "charter" ? "charter" : "transfer", from: null, to: null, date: link.date ?? "", time: link.time ?? "", passengers: link.passengers ?? 2, luggage: link.luggage ?? link.passengers ?? 2, packageHours: "", waypoints: [], flightNo: "", flightKind: "" };
}

/** 行程报价页带来的行程（M9T-10）→ 第 1 步的表单 */
function tripSeedDraft(seed: TripBookSeed): TripDraft {
  return { tab: seed.tab, mode: seed.tab, from: seed.from, to: seed.to, date: seed.date, time: seed.time, passengers: seed.passengers, luggage: seed.luggage, packageHours: seed.packageHours, waypoints: seed.waypoints.map((stop) => ({ ...newWaypoint(), point: stop.point, stay: stop.stay })), flightNo: "", flightKind: "" };
}

/**
 * 第 1 步「下一步」前的检查（航班号在第 3 步查）。`charterCity`：包车上下车点匹配到的城市；null = 没匹配到；undefined = 还在查（或还没选齐两端）。
 * 还在查时不拦：查完以后时长没选的，「能到哪一步」会把页面退回第 1 步（和以前读城市套餐时一样）。
 */
function validate(draft: TripDraft, charterCity: SiteQuotedCity | null | undefined, lang: GuestLang): Errors {
  const errors: Errors = {};
  if (draft.from === null) errors.from = bookPageCopy(draft.mode === "charter" ? "errFromCharter" : "errFrom", lang);
  else if (draft.mode === "charter" && draft.to !== null && charterCity === null) errors.from = bookPageCopy("noOnlineQuote", lang);
  if (draft.to === null) errors.to = bookPageCopy(draft.mode === "charter" ? "errToCharter" : "errTo", lang);
  if (draft.mode === "charter" && charterCity !== null && charterCity !== undefined && draft.waypoints.length === 0 && draft.packageHours === "") errors.packageHours = bookPageCopy("errPackageHours", lang);
  if (draft.mode === "charter" && Object.keys(waypointErrors(draft.waypoints)).length > 0) errors.waypoints = bookPageCopy("errWaypoints", lang);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(draft.date)) errors.date = bookPageCopy("errDate", lang);
  if (!/^\d{2}:\d{2}$/.test(draft.time)) errors.time = bookPageCopy("errTime", lang);
  return errors;
}

function SupportPhone({ phone }: { phone: string | null }) {
  const lang = useGuestLang();
  if (phone === null) return null;
  return (
    <p>
      {bookPageCopy("supportPhone", lang)}
      <a className="link" href={`tel:${phone.replace(/[^+\d]/g, "")}`}>
        {phone}
      </a>
    </p>
  );
}

export function BookNewPage() {
  const shell = useBookingShell();
  const lang = useGuestLang();
  // 主站的标题按界面语言；嵌入页的标题由嵌入页给，不动
  useDocumentTitle(shell.title === MAIN_BOOKING_SHELL.title ? bookPartsCopy("pageTitle", lang) : shell.title);
  const location = useLocation();
  const link = useMemo(() => parseBookingLink(location.search), []);
  /** 链接里的常用线路（`?route=`，M9E-04） */
  const routeLink = useMemo(() => routeLinkOf(location.search, link), []);
  /** 从行程报价页「预订这个方案」进来（M9T-10）：路由 state 里的单段方案报价；没有为 null */
  const fromTrip = useMemo(() => tripBookHandoffOf(location.state), []);
  const tripSeed = useMemo(() => (fromTrip === null ? null : tripBookSeedOf(fromTrip)), [fromTrip]);
  const wide = useWideScreen();
  // 手机和平板（≤ 1023px，单栏）：每一步的按钮在底部按钮条里（M9E-32，ADR 0100；平板业主 2026-11-17 决定）；主站这时给 viewport 加 viewport-fit=cover（安全区）
  const compact = useCompactScreen() && !wide;
  useViewportFitCover(compact && shell.hostViewport === undefined);
  const { state: config, reload: reloadConfig } = useSiteConfig();
  const [cities, setCities] = useState<Load<SiteCity[]>>({ kind: "loading" });
  const [round, setRound] = useState(0);
  // 带了线路（写法不对的也算：链接是冲着包车来的）：一打开就是包车标签，线路读到后再预填
  const [draft, setDraft] = useState<TripDraft>(() => (tripSeed !== null ? tripSeedDraft(tripSeed) : initialDraft(routeLink.kind === "none" ? link : { ...link, mode: "charter" })));
  /**
   * 读到了的预订草稿编号（M9E-12）：之后这一页的每次询价都带上，客人在主站改了行程也一样——来源记的是「客人从哪个网站来」（ADR 0090 第二节第 1 小节），
   * 不是行程有没有改。草稿过期或不存在（404）时为 null、不带；读不出来（限速、网络）时照样带链接里的编号（`parseBookingLink` 已核过 43 位格式，服务端无效就忽略）。
   */
  const [draftSource, setDraftSource] = useState<string | null>(null);
  /** 日期是客人定的（链接、草稿带了，或自己改过）：之后换上车点、换标签都不再改成默认日期（M8-44） */
  const dateChosen = useRef(link.date !== null || tripSeed !== null);
  const [errors, setErrors] = useState<Errors>({});
  /** 点过「下一步」而经停点没填完整：之后每一行的问题随改随显示 */
  const [waypointCheck, setWaypointCheck] = useState(false);
  const [notice, setNotice] = useState<Notice | null>(null);
  const [contactConfirmed, setContactConfirmed] = useState(false);
  const [summaryOpen, setSummaryOpen] = useState(false);
  const [quote, setQuote] = useState<QuoteState>({ kind: "idle" });
  const [quoteRound, setQuoteRound] = useState(0);
  const [selectedId, setSelectedId] = useState<string | null>(tripSeed?.vehicleGroupId ?? null);
  const [recognized, setRecognized] = useState<{ ends: string; tripType: SiteByPointsResult["trip_type"] } | null>(() => (tripSeed !== null && tripSeed.tripType !== null ? { ends: sameEnds(tripSeed.from, tripSeed.to), tripType: tripSeed.tripType } : null));
  const [charterMatch, setCharterMatch] = useState<{ key: string; load: Load<CharterMatch> } | null>(null);
  /** 包车套餐读失败后点「重试」：加一次重读 */
  const [charterRetry, setCharterRetry] = useState(0);
  /** 有经停点时客人手动升到的套餐（M9P-03）：只对选的那一段行程（上下车点、经停点）有效，行程一改就回到自动 */
  const [upgrade, setUpgrade] = useState<{ key: string; hours: string } | null>(() => {
    // 行程报价页带来的包车报价是手动升过档的（M9T-10）：恢复成这段行程的升档
    if (tripSeed === null || tripSeed.upgradeHours === "") return null;
    const key = itineraryKeyOf(tripSeedDraft(tripSeed));
    return key === null ? null : { key, hours: tripSeed.upgradeHours };
  });
  /** 这段行程最近一次报价里自动选的档：手动升档后的报价暂时报不出时，下拉照样从它起列 */
  const [lastAuto, setLastAuto] = useState<{ key: string; byVehicle: Record<string, number> } | null>(null);
  /** 没有经停的包车每段的时长和里程（M9P-20，ADR 0096）：和行程地图共用一次谷歌调用，只作展示；key 是这组点 */
  const [plainLegs, setPlainLegs] = useState<{ key: string; legs: { minutes: number; meters: number }[] } | null>(null);
  const [addonQuantities, setAddonQuantities] = useState<Record<string, number>>({});
  const [addonQuote, setAddonQuote] = useState<AddonQuoteState | null>(null);
  const [guestCurrency, setGuestCurrency] = useState<CurrencyCode>(() => guestCurrencyOf(navigator.languages?.length ? navigator.languages : [navigator.language]));
  const [reference, setReference] = useState<SiteFxReference | null>(null);
  const [contact, setContact] = useState<ContactForm>(emptyContact);
  const [contactErrors, setContactErrors] = useState<OrderErrors>({});
  const [riderErrors, setRiderErrors] = useState<Partial<Record<"riderName" | "riderPhone", string>>>({});
  const [contactNotice, setContactNotice] = useState<Notice | null>(null);
  const [busy, setBusy] = useState(false);
  const [expired, setExpired] = useState(false);
  const orderKey = useRef<string | null>(null);
  const navigate = useNavigate();
  const vehiclesHeading = useRef<HTMLHeadingElement>(null);
  const contactHeading = useRef<HTMLHeadingElement>(null);
  const reviewHeading = useRef<HTMLHeadingElement>(null);
  const tripHeading = useRef<HTMLHeadingElement>(null);
  const urlStep = bookStepOf(location.search);
  const latestSearch = useRef(location.search);
  latestSearch.current = location.search;
  /** 链接里的地点还在读：读完以前不按「能到哪一步」改网址 */
  const [linkPending, setLinkPending] = useState(link.from !== null || link.to !== null || link.draft !== null || routeLink.kind === "code");
  /** 换步：网址加一条历史记录（浏览器后退回到上一步），其余参数原样保留 */
  const goStep = useCallback(
    (next: BookStep, replace = false): void => {
      void navigate({ pathname: location.pathname, search: searchWithStep(location.search, next) }, { replace });
    },
    [location.pathname, location.search, navigate],
  );

  const open = config.kind === "ready" && config.config.open;
  useEffect(() => {
    if (!open) return;
    let alive = true;
    setCities({ kind: "loading" });
    listSiteCities().then(
      ({ items }) => alive && setCities({ kind: "ready", items }),
      (err: unknown) => alive && setCities({ kind: "failed", message: siteFailureText(err, bookPageCopy("actionReadCities", lang), lang) }),
    );
    return () => {
      alive = false;
    };
  }, [open, round]);

  const cityList = useMemo(() => (cities.kind === "ready" ? cities.items : []), [cities]);

  // 默认日期：上车点所在城市当地的明天；还没选上车点时按地图默认打开的城市（M8-44，规则见 defaultDateCity）
  const dateCity = defaultDateCity(cityList, draft.tab, draft.from);
  useEffect(() => {
    if (dateCity === null || dateChosen.current) return;
    const date = defaultServiceDate(dateCity.timezone, new Date());
    setDraft((current) => (current.date === date ? current : { ...current, date }));
  }, [dateCity]);

  // 链接预填（只在打开时一次）：两端都有、日期时间也有时直接报价并到第 2 步（网址里已经写了第几步的不动）
  const linkDone = useRef(false);
  /** 草稿里包车按时长的时长：等城市套餐读到后核对，在套餐里才自动报价 */
  const draftHours = useRef<string | null>(null);
  useEffect(() => {
    if (cities.kind !== "ready" || linkDone.current) return;
    linkDone.current = true;
    let alive = true;
    // 嵌入组件建的预订草稿（M9E-01，ADR 0090）：读到就整份预填；过期、不存在、读不出来时说一句，留空白表单
    if (link.draft !== null) {
      const draftId = link.draft;
      shell.readDraft(draftId).then(
        ({ draft: saved, sourceMatches }) => {
          if (!alive) return;
          setLinkPending(false);
          // 嵌入页：草稿上记的嵌入码、宿主和这次的对不上时不带编号，来源按主站记（M9E-17）；主站总是对得上
          setDraftSource(sourceMatches ? draftId : null);
          const trip = draftTrip(saved);
          if (trip.date !== "") dateChosen.current = true;
          setDraft((current) => ({ ...current, tab: trip.tab, mode: trip.tab, from: trip.from, to: trip.to, date: trip.date, time: trip.time, passengers: trip.passengers, luggage: trip.luggage, packageHours: trip.packageHours, waypoints: trip.waypoints }));
          // 包车按时长：草稿里的时长要等城市的套餐读到、确认在里面才去报价（嵌入组件不知道城市有哪几档）
          if (trip.tab === "charter" && trip.waypoints.length === 0 && trip.packageHours !== "") draftHours.current = trip.packageHours;
          else if (draftReadyToQuote(trip) && new URLSearchParams(latestSearch.current).get("step") === null) goStep(2, true);
        },
        (err: unknown) => {
          if (!alive) return;
          setLinkPending(false);
          const gone = err instanceof ApiError && err.status === 404;
          // 读不出来（429、网络）不代表草稿无效：编号照样带给询价，服务端核对，无效就忽略（M9E-12 审查）
          if (!gone) setDraftSource(link.draft);
          setNotice({ kind: "warning", text: orderFormCopy(gone ? "draftExpired" : "draftFailed", lang) });
        },
      );
      return () => {
        alive = false;
      };
    }
    // 带了草稿编号但写法不对（M8-47）：和草稿过期一样说一句，其余参数照旧预填
    if (link.badDraft) setNotice({ kind: "warning", text: orderFormCopy("draftExpired", lang) });
    // 常用线路（M9E-04）：线路的地点代替链接里的 from / to；日期、人数行李照旧用链接的
    if (routeLink.kind === "code") {
      getSiteRouteTemplate(routeLink.code).then(
        (route) => {
          if (!alive) return;
          setLinkPending(false);
          applyRoute(route);
        },
        (err: unknown) => {
          if (!alive) return;
          setLinkPending(false);
          const key = err instanceof ApiError && err.status === 410 ? "archived" : err instanceof ApiError && err.status === 404 ? "notFound" : "failed";
          setNotice({ kind: "warning", text: routeTemplateBookCopy(key, lang) });
        },
      );
      return () => {
        alive = false;
      };
    }
    // 代码写法不对：不调接口，和没找到一样说一句，其余参数照旧预填
    if (routeLink.kind === "invalid") setNotice({ kind: "warning", text: routeTemplateBookCopy("notFound", lang) });
    if (link.from === null && link.to === null) return;
    void Promise.all([resolveLinkEnd(link.from, lang), resolveLinkEnd(link.to, lang)]).then(([fromEnd, toEnd]) => {
      if (!alive) return;
      setLinkPending(false);
      const from = fromEnd?.kind === "point" ? fromEnd.point : null;
      const to = toEnd?.kind === "point" ? toEnd.point : null;
      setDraft((current) => ({ ...current, from: current.from ?? from, to: current.to ?? to }));
      const text = linkNotice([fromEnd, toEnd], link.mode === "charter" ? "charter" : "transfer", lang);
      if (text !== null) setNotice({ kind: "warning", text });
      else if (from !== null && to !== null && link.date !== null && link.time !== null && new URLSearchParams(latestSearch.current).get("step") === null) goStep(2, true);
    });
    return () => {
      alive = false;
    };
  }, [cities.kind, link]);

  /** 旧的包车链接：只有上车地点（`from`）没有下车地点（`to`），下车地点框下面请客人补选（规范 10.1） */
  const legacyCharterLink = link.mode === "charter" && link.from !== null && link.to === null;

  // 包车按上下车点匹配商品（M9P-02，规格步骤 1）：上车点、下车点都落在某个包车商品的区域里才能在线报价，套餐时长按匹配到的商品列；只有一种时替客人选上
  const charterEnds = draft.mode === "charter" && draft.from !== null && draft.to !== null ? { from: draft.from, to: draft.to } : null;
  const charterKey = charterEnds === null ? null : sameEnds(charterEnds.from, charterEnds.to);
  useEffect(() => {
    if (charterEnds === null || charterKey === null) return;
    if (charterMatch !== null && charterMatch.key === charterKey && charterMatch.load.kind !== "failed") return;
    let alive = true;
    const key = charterKey;
    setCharterMatch({ key, load: { kind: "loading" } });
    listSiteCharterPackagesAt({ lat: charterEnds.from.lat, lng: charterEnds.from.lng }, { lat: charterEnds.to.lat, lng: charterEnds.to.lng }).then(
      ({ city, items }) => {
        if (!alive) return;
        const hours = items.map((item) => item.hours);
        setCharterMatch({ key, load: { kind: "ready", items: { city, hours } } });
        setDraft((current) => {
          // 草稿带来的时长不在这个城市的套餐里：清空，让客人在第 1 步重选（M9E-01）
          const kept = current.packageHours !== "" && !hours.includes(Number(current.packageHours)) ? { ...current, packageHours: "" } : current;
          return hours.length === 1 && kept.packageHours === "" ? { ...kept, packageHours: String(hours[0]) } : kept;
        });
        const wanted = draftHours.current;
        draftHours.current = null;
        if (wanted !== null && hours.includes(Number(wanted)) && new URLSearchParams(latestSearch.current).get("step") === null) goStep(2, true);
      },
      (err: unknown) => alive && setCharterMatch({ key, load: { kind: "failed", message: siteFailureText(err, bookPageCopy("actionReadCharterHours", lang), lang) } }),
    );
    return () => {
      alive = false;
    };
  }, [charterKey, charterRetry]);
  const matchLoad = charterKey !== null && charterMatch !== null && charterMatch.key === charterKey ? charterMatch.load : null;
  /** 包车匹配到的城市：null = 没匹配到（不能在线报价）；undefined = 还没选齐两端或还在查 */
  const charterCity: SiteQuotedCity | null | undefined = matchLoad?.kind === "ready" ? matchLoad.items.city : undefined;
  const packageLoad: Load<number[]> | null = matchLoad === null || charterCity === null ? null : matchLoad.kind === "ready" ? { kind: "ready", items: matchLoad.items.hours } : matchLoad;

  // 有经停点时的手动升档（M9P-03）：按这段行程（上下车点、经停点和停留）记，行程变了就回到自动
  const itineraryKey = itineraryKeyOf(draft);
  const upgradeHours = itineraryKey !== null && upgrade !== null && upgrade.key === itineraryKey ? upgrade.hours : "";

  // 填齐了就报价：停顿一下再查；改了任何一项旧结果立刻收起（键对不上的结果不显示）
  const request = requestOf(draft, charterCity ?? null, draftSource, [], upgradeHours);
  const requestKey = request?.key ?? null;
  const latestRequest = useRef(request);
  latestRequest.current = request;
  /** 采用经停顺序建议时直接用建议报价（M9P-20 P2，ADR 0096 第三节第 5 小节）：按新顺序的请求键放在这里，重排后不再询价一次 */
  const preloaded = useRef(new Map<string, Outcome>());
  /**
   * 行程报价页带来的报价（M9T-10）：预填的行程第一次询价（`key` 还是 null 时记下那次的键）直接用它；改了行程（键变了）、点了重新查价（`round` 变了）就作废、照常询价。
   * 报价已过期时一开始就是 null。
   */
  const [tripOutcomeAtOpen] = useState(() => {
    const outcome = fromTrip === null ? null : tripBookOutcome(fromTrip, Date.now());
    return outcome === null ? null : { key: null as string | null, round: 0, outcome: outcome as Outcome };
  });
  const tripOutcome = useRef(tripOutcomeAtOpen);
  useEffect(() => {
    const current = latestRequest.current;
    if (current === null) {
      setQuote({ kind: "idle" });
      return;
    }
    const ready = preloaded.current.get(current.key);
    if (ready !== undefined) {
      preloaded.current.delete(current.key);
      setQuote({ kind: "ready", key: current.key, outcome: ready });
      return;
    }
    const seeded = tripOutcome.current;
    if (seeded !== null && (seeded.key ?? current.key) === current.key && seeded.round === quoteRound) {
      tripOutcome.current = { ...seeded, key: current.key };
      setQuote({ kind: "ready", key: current.key, outcome: seeded.outcome });
      return;
    }
    tripOutcome.current = null;
    let alive = true;
    setQuote({ kind: "loading", key: current.key });
    const timer = setTimeout(() => {
      current.run().then(
        (outcome) => {
          if (!alive) return;
          setQuote({ kind: "ready", key: current.key, outcome });
          if (outcome.mode === "transfer") setRecognized({ ends: sameEnds(draft.from, draft.to), tripType: outcome.result.trip_type });
        },
        (err: unknown) => {
          if (!alive) return;
          const scope = err instanceof ApiError && err.code === "CHANNEL_SCOPE_DENIED";
          // 按行程计价有一段路线算不出来（M9W-01）：和报不出价一样转人工，说清是哪一段
          const routeFailed = err instanceof ApiError && err.code === "ITINERARY_ROUTE_UNAVAILABLE";
          const points = [draft.from?.name ?? bookPageCopy("pointPickup", lang), ...draft.waypoints.map((entry, index) => entry.point?.name ?? bookPageCopy("waypointNth", lang, { n: index + 1 })), draft.to?.name ?? bookPageCopy("pointDropoff", lang)];
          setQuote({ kind: "failed", key: current.key, scope: scope || routeFailed, message: scope ? bookPageCopy("noOnlineQuote", lang) : routeFailed ? itineraryRouteFailureText(err.details["leg"], points, lang) : siteFailureText(err, bookPageCopy("actionQuote", lang), lang) });
        },
      );
    }, QUOTE_DEBOUNCE_MS);
    return () => {
      alive = false;
      clearTimeout(timer);
    };
  }, [requestKey, quoteRound]);

  const current = quote.kind !== "idle" && quote.key === requestKey ? quote : null;
  const readyOutcome = current?.kind === "ready" ? current.outcome : null;
  // 行程报价页带来的接送报价没有城市（M9T-10，后端只给包车的）：按报价请求的 city_id 从已读到的城市列表补上——当地时间、城市名、人工报价的城市都按它
  const outcome = useMemo((): Outcome | null => {
    if (fromTrip === null || readyOutcome === null || readyOutcome !== tripOutcomeAtOpen?.outcome || readyOutcome.mode !== "transfer" || readyOutcome.result.city !== null) return readyOutcome;
    const city = tripBookCity(fromTrip, cityList);
    return city === null ? readyOutcome : { mode: "transfer", result: { ...readyOutcome.result, city } };
  }, [readyOutcome, cityList]);
  const quotes = useMemo(() => (outcome === null ? [] : quotesByTotal(outcome.result.quotes)), [outcome]);
  const selected = quotes.find((entry) => entry.vehicle_group.id === selectedId) ?? null;
  // 经停顺序建议（M9P-20 P2）：≥ 2 个经停、当前顺序有了报价（或超长时的询价日志编号）才申请
  const suggestBody = request?.body !== undefined && (request.body.waypoints?.length ?? 0) >= 2 ? request.body : null;
  const charterOutcome = outcome?.mode === "charter" ? outcome.result : null;
  const suggestBasis: SuggestionBasis | null = charterOutcome === null ? null : charterOutcome.quotes[0] !== undefined ? { quote_id: (selected ?? quotesByTotal(charterOutcome.quotes)[0] ?? charterOutcome.quotes[0]).quote_id } : charterOutcome.inquiry_ref !== undefined ? { inquiry_ref: charterOutcome.inquiry_ref } : null;
  const waypointRefs = draft.waypoints.map((entry) => entry.key);
  const orderSuggestion = useOrderSuggestion(suggestBody, waypointRefs, suggestBasis, draftSource);
  const [adoptedFrom, setAdoptedFrom] = useState<{ order: string[]; stopKey: string; upgradeHours: string } | null>(null);
  const [suggestionNotice, setSuggestionNotice] = useState("");
  const itineraryHeading = useRef<HTMLHeadingElement>(null);
  /** 采用 / 恢复以后焦点移到行程标题：重排会换一份报价、整块重画，等新的报价画出来再移 */
  const focusItinerary = useRef(false);
  useEffect(() => {
    if (!focusItinerary.current || outcome === null || itineraryHeading.current === null) return;
    focusItinerary.current = false;
    itineraryHeading.current.focus();
  });
  const known = draft.mode !== "charter" && recognized !== null && recognized.ends === sameEnds(draft.from, draft.to) ? recognized : null;
  const tripType: SiteByPointsResult["trip_type"] | null = draft.mode === "charter" ? null : known !== null ? known.tripType : draft.from?.kind === "airport" ? "pickup" : null;
  const arrival = tripType === "pickup";
  // 免费等待：接机按航班定（M9E-28，ADR 0097；M9E-31 起平台统一 90 / 60）——选了国际 / 国内航班给那一种的分钟数，没选写「国际线最长 90 分钟、国内线最长 60 分钟」；
  // 其他按所选商品自己设的
  const quotedForWait = selected ?? quotes[0] ?? null;
  const arrivalWait = arrival ? arrivalFreeWait(quotedForWait, draft.flightKind === "" ? null : draft.flightKind) : null;
  const freeWait = arrivalWait === null ? (quotedForWait?.free_wait_minutes ?? null) : arrivalWait.kind === "minutes" ? arrivalWait.minutes : null;
  const freeWaitRange = arrivalWait?.kind === "range" ? { international: arrivalWait.international, domestic: arrivalWait.domestic } : null;
  const timezone = outcome?.mode === "charter" ? outcome.city.timezone : (outcome?.result.city?.timezone ?? dateCity?.timezone ?? "Asia/Tokyo");
  const cityName = outcome?.mode === "charter" ? displayName(outcome.city.name, lang).text : outcome?.result.city ? displayName(outcome.result.city.name, lang).text : null;
  // 包车按行程计价（M9W-02）：有经停点时套餐由服务端按行程选，明细、时间表按这一次报价
  const itinerary = draft.mode === "charter" && draft.waypoints.length > 0;
  const stops = itinerary ? (waypointsBody(draft.waypoints, draft.time) ?? []) : [];
  const charterResult = outcome?.mode === "charter" ? outcome.result : null;
  const itineraryPackage = itinerary && charterResult !== null ? itineraryPackageHours(selected ?? quotes[0] ?? null) : null;
  // 各车型自动选的档（从预计用时 T 起选的那一档，M9P-04 按车型）：这次报价带的，补上这段行程以前报出过的（手动升档后有的车型报不出时还记得它的档）
  const quotedAuto = useMemo(() => (itinerary && charterResult !== null ? autoPackageHoursByVehicle(quotes) : {}), [itinerary, charterResult, quotes]);
  const quotedAutoKey = JSON.stringify(quotedAuto);
  useEffect(() => {
    if (itineraryKey === null || Object.keys(quotedAuto).length === 0) return;
    setLastAuto((last) => ({ key: itineraryKey, byVehicle: { ...(last !== null && last.key === itineraryKey ? last.byVehicle : {}), ...quotedAuto } }));
  }, [quotedAutoKey, itineraryKey]);
  const autoByVehicle = { ...(lastAuto !== null && lastAuto.key === itineraryKey ? lastAuto.byVehicle : {}), ...quotedAuto };
  // 下拉的默认项「自动（N 小时）」按客人选的车型（还没选时按列出的车型），只列比它长的档
  const autoChoice = itinerary ? autoPackageChoice(autoByVehicle, selectedId, quotes.map((entry) => entry.vehicle_group.id), lang) : null;
  // 已经升到的档在换了车型以后可能不再比自动档长：照样列着（下拉不能显示一个不在选项里的值），客人可以选回「自动」
  const upgradeOptions = itinerary && packageLoad?.kind === "ready" && autoChoice !== null ? [...new Set([...upgradePackageHours(packageLoad.items, autoChoice.floor), ...(upgradeHours === "" ? [] : [Number(upgradeHours)])])].sort((a, b) => a - b) : [];
  const itinerarySummary = itinerary && charterResult !== null ? itineraryText(charterResult.itinerary_route, itineraryPackage, lang) : null;
  const schedule = itinerary && draft.from !== null ? scheduleRows(draft.from.name, draft.to?.name ?? null, stops, charterResult?.itinerary_route?.legs ?? null, lang) : null;
  // 包车行程地图和列表（M9P-20，ADR 0096）：编号 1 = 上车、经停依次、最后 = 下车；没有经停时只有上车、下车两行
  const plainLegsKey = draft.mode === "charter" && !itinerary && draft.from !== null && draft.to !== null && charterResult !== null ? `${draft.from.lat},${draft.from.lng};${draft.to.lat},${draft.to.lng}` : null;
  const charterRows = schedule ?? (draft.mode === "charter" && draft.from !== null && draft.to !== null ? scheduleRows(draft.from.name, draft.to.name, [], plainLegs !== null && plainLegs.key === plainLegsKey ? plainLegs.legs : null, lang) : null);
  const charterMapPoints = charterRows !== null && draft.from !== null && draft.to !== null ? itineraryMapPoints(draft.from, stops, draft.to) : null;
  // 指定到达时间（M9P-20 P3）：按当前顺序的报价路线算预计几点到，晚于指定时间时在那一行提示（只提示、不拦截）；每站占用按选中（或最便宜）的那张卡片
  const serviceLocal = /^\d{4}-\d{2}-\d{2}$/.test(draft.date) && /^\d{2}:\d{2}$/.test(draft.time) ? `${draft.date}T${draft.time}` : null;
  const occupancy = (selected ?? quotes[0] ?? null)?.stop_occupancy_minutes ?? 0;
  const lateTexts = itinerary && serviceLocal !== null && stops.length === draft.waypoints.length ? arrivalLateTexts({ serviceLocal, stops, legs: charterResult?.itinerary_route?.legs ?? null, stopOccupancyMinutes: occupancy }, lang) : [];
  const lateByWaypoint: Record<string, string> = Object.fromEntries(
    draft.waypoints.flatMap((entry, index) => {
      const text = lateTexts[index];
      return typeof text === "string" ? [[entry.key, text] as const] : [];
    }),
  );
  const lateByRow: Record<string, string> = Object.fromEntries(lateTexts.flatMap((text, index) => (text === null ? [] : [[`stop-${index}`, text] as const])));
  // 时间表每站的预计时刻（业主 2026-11-17）：和上面同一套算法、同一份路线
  const timeLegs = itinerary ? (charterResult?.itinerary_route?.legs ?? null) : plainLegs !== null && plainLegs.key === plainLegsKey ? plainLegs.legs : null;
  const timesByRow = serviceLocal !== null && charterRows !== null && stops.length === (itinerary ? draft.waypoints.length : 0) ? stopTimeTexts({ serviceLocal, stops, legs: timeLegs, stopOccupancyMinutes: occupancy }, lang) : {};

  // 经停顺序建议块（M9P-20 P2，ADR 0096 第三节第 5 小节、第四节）：拖动后按新的当前报价重算，不调接口
  const suggestionData = orderSuggestion.suggestion;
  const live: LiveSuggestion = suggestionData === null || draft.from === null || draft.to === null ? { visible: false } : liveSuggestion({ suggestion: suggestionData, currentRefs: waypointRefs, current: charterOutcome, currentLoading: current?.kind === "loading" || current === null, selectedGroupId: selected?.vehicle_group.id ?? null });
  /** 采用 / 恢复时播报的那句：价格出来后接在它后面播「价格已更新」，不互相覆盖 */
  const orderNotice = useRef<string | null>(null);
  const adoptSuggestion = (): void => {
    if (suggestionData === null || suggestBody === null || orderSuggestion.requestKey !== suggestionData.request_key) return;
    const reordered = reorderByRefs(draft.waypoints.map((entry) => ({ ...entry, ref: entry.key })), suggestionData.order);
    if (reordered === null) return;
    const nextDraft = { ...draft, waypoints: reordered.map(({ ref: _ref, ...entry }) => entry) };
    const next = requestOf(nextDraft, charterCity ?? null, draftSource, [], upgradeHours);
    if (next !== null && !suggestionQuoteExpired(suggestionData.quote_result)) preloaded.current.set(next.key, { mode: "charter", result: suggestionData.quote_result, city: suggestionData.quote_result.city ?? (charterCity as SiteQuotedCity) });
    // 记下采用时的升档：恢复原来的顺序时用它（对原顺序一定有效），不用之后改过的升档
    setAdoptedFrom({ order: waypointRefs, stopKey: stopSetKey(suggestBody), upgradeHours });
    // 升档跟着走（ADR 0096 第三节第 5 小节）：建议价是按这个升档算的，换了顺序也照用，询价键才和预存的建议报价对得上、不再多询一次
    const movedKey = itineraryKeyOf(nextDraft);
    if (upgradeHours !== "" && movedKey !== null) setUpgrade({ key: movedKey, hours: upgradeHours });
    setDraft(nextDraft);
    const names = [draft.from?.name ?? "", ...reordered.map((entry) => entry.point?.name ?? ""), draft.to?.name ?? ""];
    orderNotice.current = itineraryCopy("suggestAdopted", { chain: orderChain(names) }, lang);
    setSuggestionNotice(orderNotice.current);
    focusItinerary.current = true;
  };
  const restoreOrder = (): void => {
    if (adoptedFrom === null) return;
    const restored = reorderByRefs(draft.waypoints.map((entry) => ({ ...entry, ref: entry.key })), adoptedFrom.order);
    setAdoptedFrom(null);
    if (restored === null) return;
    const restoredDraft = { ...draft, waypoints: restored.map(({ ref: _ref, ...entry }) => entry) };
    const restoredKey = itineraryKeyOf(restoredDraft);
    if (adoptedFrom.upgradeHours !== "" && restoredKey !== null) setUpgrade({ key: restoredKey, hours: adoptedFrom.upgradeHours });
    setDraft(restoredDraft);
    // 和采用一样：价格出来后接在这一句后面播（原顺序的报价常常已在缓存里、立刻就出来，分开播的话这一句来不及读就被换掉）
    orderNotice.current = itineraryCopy("suggestRestored", {}, lang);
    setSuggestionNotice(orderNotice.current);
    focusItinerary.current = true;
  };
  // 建议块出现时播报一次（同一组点只播一次，ADR 0096 第三节第 7 小节）
  const announcedFor = useRef<string | null>(null);
  const announceKey = live.visible && !live.pending && suggestBody !== null ? stopSetKey(suggestBody) : null;
  useEffect(() => {
    if (announceKey === null || announcedFor.current === announceKey || suggestionData === null || !live.visible) return;
    announcedFor.current = announceKey;
    setSuggestionNotice(suggestionTitle(live, suggestionData, lang));
  });
  const restoreShown = adoptedFrom !== null && suggestBody !== null && adoptedFrom.stopKey === stopSetKey(suggestBody);
  const suggestionBlock =
    suggestionData !== null && live.visible && draft.from !== null && draft.to !== null ? (
      <OrderSuggestionBlock
        suggestion={suggestionData}
        live={live}
        recomputing={orderSuggestion.recomputing}
        currentPoints={[draft.from, ...stops, draft.to].map((point) => ({ lat: point.lat, lng: point.lng }))}
        suggestedPoints={(() => {
          const byRef = new Map(draft.waypoints.map((entry, index) => [entry.key, stops[index]]));
          return [draft.from, ...suggestionData.order.flatMap((ref) => byRef.get(ref) ?? []), draft.to].map((point) => ({ lat: point.lat, lng: point.lng }));
        })()}
        currentNames={[draft.from.name, ...stops.map((stop) => stop.name), draft.to.name]}
        suggestedNames={(() => {
          const byRef = new Map(draft.waypoints.map((entry, index) => [entry.key, stops[index]?.name ?? ""]));
          return [draft.from.name, ...suggestionData.order.map((ref) => byRef.get(ref) ?? ""), draft.to.name];
        })()}
        currentPrice={selected?.price.total ?? quotes[0]?.price.total ?? null}
        suggestedPrice={suggestionData.quote_result.quotes.find((entry) => entry.vehicle_group.id === (selected?.vehicle_group.id ?? quotes[0]?.vehicle_group.id))?.price.total ?? null}
        suggestedLate={(() => {
          // 建议顺序也按同样规则检查预计到达（ADR 0096 第三节第 6 小节）：按建议顺序的路线、建议报价同一车型的每站占用
          if (serviceLocal === null) return [];
          const byRef = new Map(draft.waypoints.map((entry, index) => [entry.key, stops[index]]));
          const ordered = suggestionData.order.flatMap((ref) => byRef.get(ref) ?? []);
          const groupId = selected?.vehicle_group.id ?? quotes[0]?.vehicle_group.id;
          const suggestedOccupancy = suggestionData.quote_result.quotes.find((entry) => entry.vehicle_group.id === groupId)?.stop_occupancy_minutes ?? occupancy;
          return ordered.length === stops.length ? suggestedLateTexts({ serviceLocal, stops: ordered, legs: suggestionData.itinerary_route.legs, stopOccupancyMinutes: suggestedOccupancy }, lang) : [];
        })()}
        compact={!wide}
        onAdopt={adoptSuggestion}
        onKeep={orderSuggestion.keep}
      />
    ) : null;
  const suggestionExtras = (
    <>
      {suggestionBlock}
      {restoreShown && (
        <Button variant="text" onClick={restoreOrder}>
          {itineraryCopy("suggestRestore", {}, lang)}
        </Button>
      )}
    </>
  );
  // 换顺序、采用、恢复后价格变了：只播一条——选中的车型，还没选时是建议块比价用的第一个车型；等最终价格出来（不在加载中）再播（ADR 0096 第三节第 7 小节）
  const pricedOrder = useRef<{ stopKey: string; order: string; groupId: string; amount: string } | null>(null);
  const announcedQuote = selected ?? quotes[0] ?? null;
  const settledPrice = itinerary && suggestBody !== null && current !== null && current.kind !== "loading" && announcedQuote !== null ? { stopKey: stopSetKey(suggestBody), order: waypointRefs.join(","), groupId: announcedQuote.vehicle_group.id, amount: announcedQuote.price.total.amount } : null;
  useEffect(() => {
    if (settledPrice === null || announcedQuote === null) return;
    const before = pricedOrder.current;
    pricedOrder.current = settledPrice;
    const pendingNotice = orderNotice.current;
    // 价格稳定下来就清掉，不管这次播不播（同价时不播，留着会接到以后拖动后的播报上）
    orderNotice.current = null;
    if (before === null || before.stopKey !== settledPrice.stopKey || before.groupId !== settledPrice.groupId || before.order === settledPrice.order || before.amount === settledPrice.amount) return;
    const priceText = itineraryCopy("suggestPriceUpdated", { vehicle: displayName(announcedQuote.vehicle_group.name, lang).text, price: moneyText(announcedQuote.price.total) }, lang);
    setSuggestionNotice(pendingNotice === null ? priceText : `${pendingNotice} ${priceText}`);
  }, [settledPrice?.stopKey, settledPrice?.order, settledPrice?.groupId, settledPrice?.amount]);
  // 没有经停、按自选时长报价时报价不估路线：每段的时长和公里取地图折线那次调用的量（ADR 0096 第二节第 3 小节）；取不到就不写这一行
  useEffect(() => {
    if (plainLegsKey === null || draft.from === null || draft.to === null) return;
    let alive = true;
    const points = [draft.from, draft.to].map((point) => ({ lat: point.lat, lng: point.lng }));
    getSiteItineraryLegs(points).then(
      (found) => {
        if (alive && found.available && found.legs !== null) setPlainLegs({ key: plainLegsKey, legs: found.legs });
      },
      () => undefined,
    );
    return () => {
      alive = false;
    };
  }, [plainLegsKey]);

  // 附加服务：所选车型带上客人选的数量再报一次价，合计用这一次的；车型列表仍是不带附加服务的那一次（带了以后不提供的车型会被筛掉）
  const addonList = useMemo<SiteAddonRequest[]>(
    () =>
      Object.entries(addonQuantities)
        .filter(([, quantity]) => quantity > 0)
        .sort(([a], [b]) => a.localeCompare(b))
        .map(([addon_id, quantity]) => ({ addon_id, quantity })),
    [addonQuantities],
  );
  const addonRequest = selected !== null && addonList.length > 0 ? requestOf(draft, charterCity ?? null, draftSource, addonList, upgradeHours) : null;
  const addonKey = addonRequest?.key ?? null;
  const latestAddonRequest = useRef(addonRequest);
  latestAddonRequest.current = addonRequest;
  const selectedGroupId = selected?.vehicle_group.id ?? null;
  useEffect(() => {
    const run = latestAddonRequest.current;
    if (run === null || selectedGroupId === null) {
      setAddonQuote(null);
      return;
    }
    let alive = true;
    setAddonQuote({ kind: "loading", key: run.key });
    const timer = setTimeout(() => {
      run.run().then(
        (found) => alive && setAddonQuote({ kind: "ready", key: run.key, quote: found.result.quotes.find((entry) => entry.vehicle_group.id === selectedGroupId) ?? null }),
        (err: unknown) => alive && setAddonQuote({ kind: "failed", key: run.key, message: siteFailureText(err, bookPageCopy("actionAddons", lang), lang) }),
      );
    }, QUOTE_DEBOUNCE_MS);
    return () => {
      alive = false;
      clearTimeout(timer);
    };
  }, [addonKey, selectedGroupId]);
  const addonCurrent = addonQuote !== null && addonQuote.key === addonKey ? addonQuote : null;
  /** 下单用的报价：没加附加服务就是所选车型的报价；加了就是带附加服务的那一次（还在算、报不出来为 null） */
  const priced: SiteQuote | null = selected === null ? null : addonList.length === 0 ? selected : addonCurrent?.kind === "ready" ? addonCurrent.quote : null;
  let pricedState: PricedState = { kind: "loading" };
  if (priced !== null && selected !== null) pricedState = { kind: "ready", total: priced.price.total, difference: addonList.length > 0 ? moneyDifference(priced.price.total, selected.price.total) : null };
  else if (addonCurrent?.kind === "ready") pricedState = { kind: "unavailable" };
  else if (addonCurrent?.kind === "failed") pricedState = { kind: "failed", message: addonCurrent.message };

  // 参考价：客人币种的参考汇率（汇率中心「现在生效」的）；取不到就不显示
  useEffect(() => {
    if (selectedGroupId === null) return;
    let alive = true;
    getSiteFxReference(guestCurrency).then(
      (found) => alive && setReference(found),
      () => alive && setReference(null),
    );
    return () => {
      alive = false;
    };
  }, [guestCurrency, selectedGroupId !== null]);

  // 换了报价（重新查价、改了附加服务）：下单的幂等键作废，报价过期的提示收起
  const pricedId = priced?.quote_id ?? null;
  useEffect(() => {
    orderKey.current = null;
    setExpired(false);
  }, [pricedId]);

  // 换了行程后新报价里没有原来选的车型：清掉选择（不能带着看不见的车型走到第 3、4 步）
  useEffect(() => {
    if (outcome !== null && selectedId !== null && !quotes.some((entry) => entry.vehicle_group.id === selectedId)) setSelectedId(null);
  }, [outcome, selectedId]);

  const tripCategory = draft.mode === "charter" ? "charter" : tripType === "point_to_point" ? "point_to_point" : "airport_transfer";
  const tripDirection = tripCategory === "airport_transfer" && (tripType === "pickup" || tripType === "dropoff") ? tripType : null;
  // 认出机场但用点对点商品报的价（M8-33，ADR 0081）：页面照样按接送机（航班号、免费等待、举牌），
  // 下单按点对点：两端地址都要；接机的航班号、航班类型照常提交（按航班定免费等待，ADR 0097 Q5），送机的航班号写进备注
  const p2pFallback = tripCategory === "airport_transfer" && outcome?.mode === "transfer" && outcome.result.fallback_category === "point_to_point";
  const orderTrip: OrderTrip = p2pFallback
    ? { transfer: true, arrival, ends: addressEnds("point_to_point", null), flightInNotes: !arrival }
    : { transfer: tripCategory === "airport_transfer", arrival, ends: addressEnds(tripCategory, tripDirection) };

  /** 举牌姓名：客人没改过时跟着乘车人（为自己是预订人，为他人是乘车人）的名字 */
  const signName = contact.signEdited ? contact.signName : contact.forOther ? contact.riderName : contact.name;
  /** 下单用的表单：举牌姓名（接机）、乘车人（为他人）是正式字段（M8-32）；地址取行程里的名称 */
  const orderForm = (): OrderForm => ({
    ...contact,
    rider: { signName: arrival ? signName : "", name: contact.forOther ? contact.riderName : "", phone: contact.forOther ? contact.riderPhone : "" },
    notes: notesWithExtras(p2pFallback && !arrival ? { flightNo: draft.flightNo } : {}, contact.notes),
    flightNo: draft.flightNo,
    flightKind: arrival ? draft.flightKind : "",
    pickupAddress: draft.from?.name ?? "",
    dropoffAddress: draft.to?.name ?? "",
  });

  /** 第 3 步的检查（不含第 4 步的「同意保存银行卡」） */
  const contactIssues = (): OrderErrors => {
    const found = validateOrderForm(orderForm(), orderTrip, lang);
    delete found.consent;
    if (found.notes === undefined && orderForm().notes.length > ORDER_FIELD_LIMITS.notesMax) found.notes = bookPageCopy(p2pFallback && !arrival ? "notesFlightTooLong" : "notesTooLong", lang, { max: ORDER_FIELD_LIMITS.notesMax });
    return found;
  };

  /** 为他人预订：乘车人姓名、电话 / WhatsApp 都要填 */
  const riderIssues = (): Partial<Record<"riderName" | "riderPhone", string>> => {
    if (!contact.forOther) return {};
    return {
      ...(contact.riderName.trim() === "" ? { riderName: bookPageCopy("riderNameRequired", lang) } : {}),
      // 和后端同一条规则（isInternationalPhone）：本地号码在这一步就拦下，不要到付款时才被退回
      ...(!isInternationalPhone(contact.riderPhone) ? { riderPhone: bookPageCopy("riderPhoneRequired", lang) } : {}),
    };
  };

  const confirmContact = (event: FormEvent): void => {
    event.preventDefault();
    const found = contactIssues();
    const riders = riderIssues();
    setContactErrors(found);
    setRiderErrors(riders);
    if (Object.keys(found).length > 0 || Object.keys(riders).length > 0) {
      setContactNotice({ kind: "danger", text: bookPageCopy("fixFields", lang) });
      return;
    }
    setContactNotice(null);
    setContactConfirmed(true);
    goStep(4);
  };

  const submitOrder = async (event: FormEvent): Promise<void> => {
    event.preventDefault();
    if (busy) return;
    if (priced === null) {
      setContactNotice({
        kind: "danger",
        text:
          selected === null
            ? bookPageCopy("chooseVehicleFirst", lang)
            : pricedState.kind === "unavailable"
              ? bookPageCopy("addonUnavailable", lang)
              : pricedState.kind === "failed"
                ? pricedState.message
                : bookPageCopy("stillPricing", lang),
      });
      return;
    }
    const issues = contactIssues();
    if (Object.keys(issues).length > 0 || Object.keys(riderIssues()).length > 0) {
      setContactErrors(issues);
      setRiderErrors(riderIssues());
      setContactConfirmed(false);
      setContactNotice({ kind: "danger", text: bookPageCopy("fixFields", lang) });
      goStep(3);
      return;
    }
    if (!contact.consent) {
      setContactErrors({ consent: bookPageCopy("consentError", lang) });
      setContactNotice({ kind: "danger", text: bookPageCopy("consentNotice", lang) });
      return;
    }
    setContactErrors({});
    setContactNotice(null);
    orderKey.current ??= newIdempotencyKey();
    setBusy(true);
    try {
      const created = await createSiteOrder(orderRequestOf(priced.quote_id, orderForm(), orderTrip, lang), orderKey.current);
      shell.placed(created, navigate);
    } catch (err) {
      const failure = orderFailureOf(err, lang);
      if (failure.kind === "expired") {
        setExpired(true);
        setContactNotice({ kind: "warning", text: failure.text });
      } else if (failure.kind === "fields") {
        setContactErrors(failure.errors);
        setRiderErrors(failure.riderErrors);
        setContactNotice({ kind: "danger", text: failure.text });
        // 乘客信息或乘车人那几栏被后端退回：回到第 3 步标红（只有「同意保存」时留在这一步）
        if (Object.keys(failure.errors).some((key) => key !== "consent") || Object.keys(failure.riderErrors).length > 0) {
          setContactConfirmed(false);
          goStep(3);
        }
      } else {
        setContactNotice({ kind: "danger", text: failure.retrySafe ? bookPageCopy("submitFailedRetrySafe", lang, { failure: siteFailureText(err, bookPageCopy("actionSubmitOrder", lang), lang) }) : siteFailureText(err, bookPageCopy("actionSubmitOrder", lang), lang) });
      }
    } finally {
      setBusy(false);
    }
  };

  const requote = (): void => {
    setExpired(false);
    setContactNotice(null);
    setQuoteRound((value) => value + 1);
  };

  const updateContact = (changes: Partial<ContactForm>): void => {
    setContact((value) => ({ ...value, ...changes }));
    orderKey.current = null;
    setRiderErrors((value) => {
      const next = { ...value };
      if ("riderName" in changes) delete next.riderName;
      if ("riderPhone" in changes) delete next.riderPhone;
      return next;
    });
    setContactErrors((value) => {
      const next = { ...value };
      for (const key of Object.keys(changes)) delete next[key as keyof OrderErrors];
      if ("signName" in changes || "riderName" in changes || "riderPhone" in changes) delete next.notes;
      return next;
    });
  };

  const update = useCallback((changes: Partial<TripDraft>): void => {
    if ("date" in changes) dateChosen.current = true;
    setDraft((value) => ({ ...value, ...changes }));
    setNotice(null);
    orderKey.current = null;
    setErrors((value) => {
      const next = { ...value };
      for (const key of Object.keys(changes)) delete next[key as keyof Errors];
      return next;
    });
  }, []);

  /** 换标签（区间 ↔ 包车）：套餐时长清空 */
  const chooseTab = (tab: BookTab): void => {
    const mode: BookMode = tab === "charter" ? "charter" : "transfer";
    update(mode === draft.mode ? { tab } : { tab, mode, packageHours: "" });
  };

  // 第 1 步「下一步」有没填好的：焦点移到第一个标红的框（规范 10.1）
  const tripSectionRef = useRef<HTMLElement>(null);
  const [focusInvalid, setFocusInvalid] = useState(0);
  useEffect(() => {
    if (focusInvalid === 0) return;
    tripSectionRef.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus();
  }, [focusInvalid]);

  const showVehicles = (): void => {
    const found = validate(draft, charterCity, lang);
    setErrors(found);
    if (found.waypoints !== undefined) setWaypointCheck(true);
    if (Object.keys(found).length > 0) {
      setNotice({ kind: "danger", text: bookPageCopy("fixFields", lang) });
      setFocusInvalid((value) => value + 1);
      return;
    }
    setNotice(null);
    goStep(2);
  };

  const supportPhone = config.kind === "ready" ? config.config.support_phone : null;
  const supportWhatsapp = config.kind === "ready" ? config.config.support_whatsapp : null;
  // 报不出价时「请客服人工报价」带上的行程（M8-21）：用车类型按识别结果，认不出时看两端有没有机场
  // 包车的经停点（M9W-04）：都填好了才带上（有没填完的一个都不带，和询价一样），按页面上的顺序
  const manualStops = draft.mode === "charter" ? (waypointsBody(draft.waypoints, draft.time) ?? []).map((stop) => ({ name: stop.name, lat: stop.lat, lng: stop.lng, stayMinutes: stop.stay_minutes, ...(stop.arrive_by === undefined ? {} : { arriveBy: stop.arrive_by }) })) : [];
  const manualTrip: ManualQuoteTripDraft = {
    category: draft.mode === "charter" ? "charter" : tripType === "point_to_point" ? "point_to_point" : tripType !== null || draft.from?.kind === "airport" || draft.to?.kind === "airport" ? "airport_transfer" : "point_to_point",
    cityId: draft.mode === "charter" ? (charterCity?.id ?? nearbyCharterCity(draft.from, cityList)?.id ?? null) : outcome?.mode === "transfer" ? (outcome.result.city?.id ?? null) : null,
    pickup: draft.from === null ? null : { name: draft.from.name, lat: draft.from.lat, lng: draft.from.lng },
    dropoff: draft.to === null ? null : { name: draft.to.name, lat: draft.to.lat, lng: draft.to.lng },
    serviceLocal: /^\d{4}-\d{2}-\d{2}$/.test(draft.date) && /^\d{2}:\d{2}$/.test(draft.time) ? `${draft.date}T${draft.time}` : null,
    passengers: draft.passengers,
    luggage: draft.luggage,
    // 有经停点时按行程计价，页面不用包车时长（下拉换成「按行程自动选套餐」），也就不带上（M9W-04）
    packageHours: draft.mode === "charter" && manualStops.length === 0 && /^\d+$/.test(draft.packageHours) ? Number(draft.packageHours) : null,
    waypoints: manualStops,
  };
  const manualKey = JSON.stringify(manualTrip);
  /** 包车报不出价（上下车点不在任何能订的包车商品的区域里、或匹配到的商品没有套餐）：时长用通用的几档，给人工报价用 */
  const charterNoOnline = draft.mode === "charter" && draft.from !== null && draft.to !== null && (charterCity === null || (packageLoad?.kind === "ready" && packageLoad.items.length === 0));
  /**
   * 报不出价（任何一种：包车没有在线报价、渠道不卖这一段、报价列表为空）时只给人工报价那一块，
   * 不能往第 3、4 步走（M8-21b，规范 site-booking-v2.md 11.1）；有报价时照旧。
   */
  const manualOnly = charterNoOnline || (current?.kind === "failed" && current.scope) || (current?.kind === "ready" && quotes.length === 0);

  // 现在显示第几步：网址要的那一步，但不超过已经能到的那一步（还没填好的步骤从网址、前进键打开时停在能到的最后一步）
  const tripReady = cities.kind === "ready" && Object.keys(validate(draft, charterCity, lang)).length === 0;
  const reachable: BookStep = !tripReady ? 1 : selectedId === null || manualOnly ? 2 : !contactConfirmed ? 3 : 4;
  const step = Math.min(urlStep, reachable) as BookStep;
  // 网址要的步骤还到不了（从网址、前进键打开；或报价变了车型没了）：网址改成能到的那一步，不在后面自己跳过去
  useEffect(() => {
    // 包车时长还在读（只有一种时会替客人选上）：读完再算能到哪一步
    const packagesPending = draft.mode === "charter" && charterKey !== null && matchLoad?.kind !== "ready" && matchLoad?.kind !== "failed";
    if (cities.kind === "ready" && !linkPending && !packagesPending && urlStep > reachable) goStep(reachable, true);
  }, [cities.kind, linkPending, urlStep, reachable, matchLoad?.kind]);

  // 告诉外壳现在是第几步（嵌入页据此通知宿主；主站什么都不做），第一次显示也算
  useEffect(() => shell.stepShown(step), [step]);

  // 换步：焦点移到那一步的标题（第一次打开不动）
  const shownStep = useRef(step);
  useEffect(() => {
    if (shownStep.current === step) return;
    shownStep.current = step;
    const target = [tripHeading, vehiclesHeading, contactHeading, reviewHeading][step - 1]?.current ?? null;
    target?.focus({ preventScroll: true });
    target?.scrollIntoView?.({ block: "start" });
  }, [step]);

  // 包车快捷入口（M9P-22，ADR 0098；业主 2026-11-19）：「机场接机开始」时上车点用地址搜索选机场、自动认机场和航站楼，「机场送机结束」时下车点同样
  const [airportMode, setAirportMode] = useState<AirportQuickMode>(null);
  // 打开快捷入口前那一端填的地点：「改填其他地点」或换成另一个快捷入口时放回去，客人不用重填
  const airportSaved = useRef<{ from: TripPoint | null; to: TripPoint | null }>({ from: null, to: null });
  const switchAirportMode = (mode: AirportQuickMode): void => {
    const changes: Partial<TripDraft> = {};
    if (airportMode === "airport_start" && mode !== "airport_start") changes.from = airportSaved.current.from;
    if (airportMode === "airport_end" && mode !== "airport_end") changes.to = airportSaved.current.to;
    // 打开快捷入口：那一端清空让客人搜机场，先记下原来填的
    if (mode === "airport_start" && airportMode !== "airport_start") {
      airportSaved.current.from = draft.from;
      changes.from = null;
    }
    if (mode === "airport_end" && airportMode !== "airport_end") {
      airportSaved.current.to = draft.to;
      changes.to = null;
    }
    setAirportMode(mode);
    if (Object.keys(changes).length > 0) update(changes);
  };

  /**
   * 选了一条常用线路（列表里点的，或链接 `?route=` 读到的）：切到包车，上下车点、经停点和停留换成线路的（快捷入口收起、包车时长清空、手动升档随行程作废）；
   * 客人还没选时间时填上建议出发时间。之后都能改，价格照常询价。
   */
  const [routeCity, setRouteCity] = useState<{ cityId: string; pickup: TripPoint } | null>(null);
  const applyRoute = (route: SiteRouteTemplate): void => {
    const trip = routeTemplateTrip(route);
    setAirportMode(null);
    setRouteCity({ cityId: route.city_id, pickup: trip.from });
    setDraft((current) => ({ ...current, tab: "charter", mode: "charter", from: trip.from, to: trip.to, waypoints: trip.waypoints, packageHours: "", time: current.time === "" ? trip.time : current.time }));
    setErrors({});
    setWaypointCheck(false);
    orderKey.current = null;
    setNotice({ kind: "success", text: routeTemplateBookCopy("applied", lang, { name: routeTemplateLocalized(route.name, lang).text }) });
  };
  /**
   * 列哪个城市的常用线路：上下车点匹配到的包车城市；刚选了线路、上车点没改时是线路的城市；否则上车点附近能订包车的城市；
   * 还没选上车点时是包车标签默认打开的城市（同地图）。
   */
  const routeListCity =
    draft.mode !== "charter"
      ? null
      : (charterCity?.id ??
        (routeCity !== null && draft.from !== null && routeCity.pickup.lat === draft.from.lat && routeCity.pickup.lng === draft.from.lng ? routeCity.cityId : null) ??
        nearbyCharterCity(draft.from, cityList)?.id ??
        defaultMapCity(cityList.filter((city) => cityOffersTab(city, "charter")), "charter")?.id ??
        null);

  let body;
  if (config.kind === "loading" || (open && cities.kind === "loading")) {
    body = <Skeleton lines={["long", "control", "control", "control", "control"]} label={bookPageCopy("loadingPage", lang)} />;
  } else if (config.kind === "failed") {
    body = <StateBlock title={bookPageCopy("pageFailed", lang)} description={config.message} action={<Button size="lg" onClick={reloadConfig}>{bookPageCopy("retry", lang)}</Button>} />;
  } else if (!config.config.open) {
    body = <StateBlock tone="neutral" title={bookPageCopy("notOpenTitle", lang)} description={bookPageCopy("notOpenBody", lang)} />;
  } else if (cities.kind === "failed") {
    body = <StateBlock title={bookPageCopy("citiesFailed", lang)} description={cities.message} action={<Button size="lg" onClick={() => setRound((value) => value + 1)}>{bookPageCopy("retry", lang)}</Button>} />;
  } else if (cityList.length === 0) {
    body = <StateBlock tone="neutral" title={bookPageCopy("noCitiesTitle", lang)} description={bookPageCopy("noCitiesBody", lang)} />;
  } else {
    const mapsKey = shell.mapsKey(config.config.maps_browser_key ?? null);
    const centers: CityCandidate[] = cityList.map((city) => ({ id: city.id, center: city.center }));
    // 地图从另一端打开；另一端还没选时从当前标签的默认城市打开（M8-43，规则见 defaultMapCity）
    const fallbackCenter = defaultMapCity(cityList, draft.tab)?.center ?? null;
    const centerOf = (other: TripPoint | null) => (other !== null ? { lat: other.lat, lng: other.lng } : fallbackCenter);
    // 区间：城市能订接送机或点对点就有；包车：能订包车
    const tabs = BOOK_TABS.filter((tab) => cityList.some((city) => cityOffersTab(city, tab)));
    const charter = draft.mode === "charter";
    const timeLabel = bookPageCopy(arrival ? "timeArrival" : charter ? "timeCharter" : "timeTransfer", lang);
    const tripName = charter ? (itinerary ? (itineraryPackage !== null ? bookPageCopy("charterItineraryHours", lang, { hours: itineraryPackage }) : bookPageCopy("charterItinerary", lang)) : draft.packageHours !== "" ? bookPageCopy("charterHours", lang, { hours: draft.packageHours }) : bookPageCopy("charter", lang)) : tripType !== null ? bookPageCopy(TRIP_TYPE_KEYS[tripType], lang) : bookTabName(draft.tab, lang);
    const localWhen = /^\d{4}-\d{2}-\d{2}$/.test(draft.date) && /^\d{2}:\d{2}$/.test(draft.time) ? guestLocalText(`${draft.date}T${draft.time}`, timezone, new Date(), lang) : null;
    const whenText = localWhen !== null && arrival ? bookPageCopy("whenLanding", lang, { time: localWhen }) : localWhen;
    const vehicleName = selected === null ? null : displayName(selected.vehicle_group.name, lang);
    const kmNote = selected === null ? null : siteDistanceNote(selected.distance, lang);

    const stepper = (
      <ol className="book-steps" aria-label={bookPageCopy("stepsLabel", lang)}>
        {bookStepNames(lang).map((name, index) => {
          const number = (index + 1) as BookStep;
          const label = (
            <>
              <span className="book-steps__number" aria-hidden="true">
                {number < step ? <Icon name="check" /> : number}
              </span>
              <span className="book-steps__name">{name}</span>
            </>
          );
          return (
            <li key={name} className={number === step ? "book-steps__item book-steps__item--current" : number < step ? "book-steps__item book-steps__item--done" : "book-steps__item"} aria-current={number === step ? "step" : undefined}>
              {number < step ? (
                <button type="button" className="book-steps__link" aria-label={bookPageCopy("stepDone", lang, { number, name })} onClick={() => goStep(number)}>
                  {label}
                </button>
              ) : (
                <span className="book-steps__link" aria-label={bookPageCopy(number === step ? "stepCurrent" : "stepTodo", lang, { number, name })}>
                  {label}
                </span>
              )}
            </li>
          );
        })}
      </ol>
    );

    const tripSection = (
      <section aria-labelledby="book-trip-title" className="site-section book-new__trip" ref={tripSectionRef}>
        <h2 id="book-trip-title" ref={tripHeading} tabIndex={-1} className="site-section__title">
          {bookPageCopy("tripTitle", lang)}
        </h2>
        <AlertSlot notice={notice} />
        {tabs.length > 1 && (
          <fieldset className={`book-mode book-mode--${tabs.length}`}>
            <legend className="visually-hidden">{bookPageCopy("tripType", lang)}</legend>
            {tabs.map((tab) => (
              <label key={tab} className={draft.tab === tab ? "book-mode__option book-mode__option--checked" : "book-mode__option"}>
                <input type="radio" name="book-mode" className="book-mode__input" checked={draft.tab === tab} onChange={() => chooseTab(tab)} />
                {bookTabName(tab, lang)}
              </label>
            ))}
          </fieldset>
        )}
        {charter && <RouteTemplatePicker cityId={routeListCity} onChoose={applyRoute} />}
        {charter && (
          <AirportQuickButtons
            mode={airportMode}
            onMode={switchAirportMode}
          />
        )}
        <PlaceField
          key={`from-${draft.mode}-${airportMode === "airport_start" ? "airport" : "place"}`}
          label={bookPageCopy(charter ? "pointPickup" : "pointFrom", lang)}
          value={draft.from}
          onChange={(from) => update({ from })}
          {...(errors.from !== undefined ? { error: errors.from } : {})}
          hint={orderFormCopy("addressOnly", lang)}
          mapsKey={mapsKey}
          mapCenter={centerOf(draft.to)}
          cities={centers}
        />
        {charter && airportMode === "airport_start" && <AirportMatch scenario="airport_start" label={bookPageCopy("pointPickup", lang)} value={draft.from} onChange={(from) => update({ from })} onExit={() => switchAirportMode(null)} />}
        {charter && (
          <WaypointsField
            value={draft.waypoints}
            onChange={(waypoints) => update({ waypoints })}
            errors={waypointCheck ? waypointErrors(draft.waypoints, lang) : {}}
              mapsKey={mapsKey}
            mapCenter={centerOf(draft.from)}
            cities={centers}
            startTime={draft.time}
            late={lateByWaypoint}
          />
        )}
        <PlaceField
          key={`to-${draft.mode}-${airportMode === "airport_end" ? "airport" : "place"}`}
          label={bookPageCopy(charter ? "pointDropoff" : "pointTo", lang)}
          value={draft.to}
          onChange={(to) => update({ to })}
          {...(errors.to !== undefined ? { error: errors.to } : {})}
          hint={charter ? [bookPageCopy("dropoffHint", lang), orderFormCopy("addressOnly", lang)] : orderFormCopy("addressOnly", lang)}
          {...(charter && legacyCharterLink && draft.to === null ? { info: bookPageCopy("legacyDropoffInfo", lang) } : {})}
          mapsKey={mapsKey}
          mapCenter={centerOf(draft.from)}
          cities={centers}
        />
        {charter && airportMode === "airport_end" && <AirportMatch scenario="airport_end" label={bookPageCopy("pointDropoff", lang)} value={draft.to} onChange={(to) => update({ to })} onExit={() => switchAirportMode(null)} />}
        {charter && charterCity === null && (
          <div className="book-new__notice" role="status">
            <p>{bookPageCopy("noOnlineQuote", lang)}</p>
            <SupportPhone phone={supportPhone} />
          </div>
        )}
        {charter && charterCity !== null && packageLoad?.kind === "ready" && packageLoad.items.length === 0 && (
          <div className="book-new__notice" role="status">
            <p>{bookPageCopy("noPackages", lang)}</p>
            <SupportPhone phone={supportPhone} />
          </div>
        )}
        {charterNoOnline && (
          <SelectField
            label={bookPageCopy("packageHours", lang)}
            placeholder={bookPageCopy("manualHoursPlaceholder", lang)}
            value={draft.packageHours}
            options={MANUAL_QUOTE_CHARTER_HOURS.map((hours) => ({ value: String(hours), label: bookPageCopy("hoursOption", lang, { hours }) }))}
            hint={bookPageCopy("manualHoursHint", lang)}
            onChange={(packageHours) => update({ packageHours })}
          />
        )}
        {charter && charterCity !== null && charterCity !== undefined && !charterNoOnline && itinerary && (
          <div className="book-itinerary" role="status">
            <p>
              <strong>{bookPageCopy("itineraryAutoTitle", lang)}</strong>
            </p>
            <p className="site-muted">{itinerarySummary ?? bookPageCopy("itineraryAutoBody", lang)}</p>
          </div>
        )}
        {/* 有经停点时也能手动升到更长的套餐（M9P-03，规格步骤 3）：默认「自动（N 小时）」，只列比它长的档，不能选短于预计用时的；改了重新报价 */}
        {charter && charterCity !== null && charterCity !== undefined && !charterNoOnline && itinerary && autoChoice !== null && itineraryKey !== null && (upgradeOptions.length > 0 || upgradeHours !== "") && (
          <SelectField
            label={bookPageCopy("packageHours", lang)}
            placeholder={autoChoice.label}
            value={upgradeHours}
            options={upgradeOptions.map((hours) => ({ value: String(hours), label: bookPageCopy("hoursOption", lang, { hours }) }))}
            hint={bookPageCopy("upgradeHint", lang)}
            onChange={(hours) => setUpgrade({ key: itineraryKey, hours })}
          />
        )}
        {charter && packageLoad?.kind === "failed" && <StateBlock headingLevel="h3" title={bookPageCopy("packagesFailed", lang)} description={packageLoad.message} action={<Button size="lg" onClick={() => setCharterRetry((value) => value + 1)}>{bookPageCopy("retry", lang)}</Button>} />}
        {charter &&
          draft.from !== null &&
          charterCity !== null &&
          !charterNoOnline &&
          !itinerary &&
          packageLoad?.kind !== "failed" && (
            <SelectField
              label={bookPageCopy("packageHours", lang)}
              required
              placeholder={bookPageCopy(charterKey === null ? "pickEndsFirst" : packageLoad?.kind === "ready" ? "chooseHours" : "loadingShort", lang)}
              value={draft.packageHours}
              options={(packageLoad?.kind === "ready" ? packageLoad.items : []).map((hours) => ({ value: String(hours), label: bookPageCopy("hoursOption", lang, { hours }) }))}
              errors={errors.packageHours ? [errors.packageHours] : []}
              hint={bookPageCopy("overageHint", lang)}
              onChange={(packageHours) => update({ packageHours })}
            />
          )}
        <div className="site-form__row">
          {/* 手机触屏上日期、时间也是全屏选择页（M8-37），电脑上是输入框 */}
          <PickerTextField label={bookPageCopy("dateLabel", lang)} type="date" value={draft.date} errors={errors.date ? [errors.date] : []} onValue={(date) => update({ date })} />
          <PickerTextField label={timeLabel} type="time" value={draft.time} errors={errors.time ? [errors.time] : []} {...(cityName !== null ? { hint: bookPageCopy("localTimeHint", lang, { city: cityName }) } : {})} onValue={(time) => update({ time })} />
        </div>
        {arrival && (
          <p className="book-new__arrival" role="status">
            <Icon name="info" />
            <span>{arrivalHintText(arrivalWait ?? { kind: "unlimited" }, lang)}</span>
          </p>
        )}
        <TravellersField passengers={draft.passengers} luggage={draft.luggage} onChange={(value) => update(value)} />
        {charterNoOnline && <ManualQuoteBlock key={manualKey} trip={manualTrip} supportWhatsapp={supportWhatsapp} />}
        {!charterNoOnline && (
          <StepActionBar
            compact={compact}
            frame={shell.hostViewport}
            primary={
              <Button variant="primary" size="lg" block={!wide} onClick={showVehicles}>
                {bookPageCopy("nextVehicles", lang)}
              </Button>
            }
          />
        )}
      </section>
    );

    // 不填经停点、选的时长比某些车型的最低套餐短（M9P-04，ADR 0093 第四节第 7 条）：写那些车型最短几小时，给「改选 X 小时」（只给这段行程能订的档）
    const minHints = charter && !itinerary && draft.packageHours !== "" ? minPackageHints(outcome?.result.unavailable ?? [], Number(draft.packageHours), lang) : [];
    const minHintBlock = minHints.length > 0 && (
      <div className="book-new__notice" role="status">
        {minHints.map((hint) => (
          <div key={hint.hours} className="book-new__min-package">
            <p>{hint.text}</p>
            {packageLoad?.kind === "ready" && packageLoad.items.includes(hint.hours) && (
              <Button size="sm" onClick={() => update({ packageHours: String(hint.hours) })}>
                {bookPageCopy("changeToHours", lang, { hours: hint.hours })}
              </Button>
            )}
          </div>
        ))}
      </div>
    );

    let vehicles;
    if (current === null) {
      vehicles = <p className="site-muted">{bookPageCopy(charter ? "vehiclesEmptyCharter" : "vehiclesEmpty", lang)}</p>;
    } else if (current.kind === "loading") {
      vehicles = <Skeleton lines={["long", "medium", "long", "medium"]} label={bookPageCopy("quoting", lang)} />;
    } else if (current.kind === "failed") {
      vehicles = (
        <StateBlock
          headingLevel="h3"
          title={bookPageCopy(current.scope ? "noOnlineTitle" : "quoteFailedTitle", lang)}
          description={current.message}
          action={current.scope ? <SupportPhone phone={supportPhone} /> : <Button size="lg" onClick={() => setQuoteRound((value) => value + 1)}>{bookPageCopy("retry", lang)}</Button>}
        />
      );
      if (current.scope) {
        vehicles = (
          <>
            {vehicles}
            <ManualQuoteBlock key={manualKey} trip={manualTrip} supportWhatsapp={supportWhatsapp} />
          </>
        );
      }
    } else if (quotes.length === 0) {
      const unavailable = outcome?.result.unavailable ?? [];
      const rejected = rejectionTexts(unavailable.flatMap((entry) => entry.reasons), lang);
      // 经停点报不出价（M9W-02）：指出是第几个经停点，代替笼统的那一句
      const stopTexts = itinerary ? waypointUnavailableTexts(unavailable, stops, lang) : [];
      const texts = stopTexts.length > 0 ? [...stopTexts, ...rejected.texts.filter((text) => text !== unavailableReasonText("WAYPOINT_NOT_PRICED", lang))] : rejected.texts;
      const support = rejected.support || stopTexts.length > 0;
      vehicles = (
        <>
          {itinerary && suggestionExtras}
          <div className="book-new__rejected" role="status">
            <h3 className="book-new__subtitle">{bookPageCopy("noVehicles", lang)}</h3>
            <ul className="site-reasons">
              {texts.map((text) => (
                <li key={text}>{text}</li>
              ))}
            </ul>
            {support && <SupportPhone phone={supportPhone} />}
          </div>
          {minHintBlock}
          <ManualQuoteBlock key={manualKey} trip={manualTrip} supportWhatsapp={supportWhatsapp} />
        </>
      );
    } else {
      const expires = quotes.map((entry) => entry.expires_at).sort()[0] ?? null;
      // M8-40：按里程计价的不是一口价——选中的车是按里程计价的，或还没选、列表里有按里程计价的，就换说法（这句对一口价也成立）
      const basis = (selected === null ? quotes.some((entry) => entry.pricing_basis === "distance_only") : selected.pricing_basis === "distance_only") ? "distance_only" : null;
      const includes = fixedPriceIncludes({ service: charter ? "charter" : "transfer", arrival, freeWaitMinutes: freeWait, freeWaitRange, meetAndGreet: false, pricingBasis: basis }, lang);
      vehicles = (
        <>
          <p className="site-muted">
            {bookPageCopy("vehiclesNote", lang, { time: formatInZone(expires, timezone).slice(11) })}
          </p>
          {minHintBlock}
          {charter && charterRows !== null && (
            <section aria-labelledby="book-itinerary-title" className="book-itinerary">
              <h3 id="book-itinerary-title" ref={itineraryHeading} tabIndex={-1} className="book-new__subtitle">
                {itinerary ? bookPageCopy("scheduleTitle", lang) : itineraryCopy("routeTitle", {}, lang)}
              </h3>
              {itinerarySummary !== null && <p>{itinerarySummary}</p>}
              {itinerary && suggestionExtras}
              {charterMapPoints !== null && <ItineraryMap points={charterMapPoints} alt={itineraryMapAlt(charterRows, charterResult?.itinerary_route, lang)} />}
              {/* 超过 12 个点（ADR 0099）：不请求地图，只显示列表 */}
              {charterMapPoints === null && draft.from !== null && draft.to !== null && <p className="site-muted">{itineraryCopy("listOnly", {}, lang)}</p>}
              <TripStops rows={charterRows} late={lateByRow} times={timesByRow} />
              {/* 超过 12 小时 / 360 公里的提醒（M9P-10，ADR 0099）：只在有经停点、按行程计价时 */}
              {itinerary && <ItineraryWarnings quote={selected ?? quotes[0] ?? null} route={charterResult?.itinerary_route} points={[draft.from?.name ?? "", ...stops.map((stop) => stop.name), draft.to?.name ?? ""]} />}
              {itinerary && <p className="price-breakdown__note">{itineraryNote(lang)}</p>}
            </section>
          )}
          <VehicleList
            {...(charter ? { breakdownOf: (entry: SiteQuote) => breakdownLines(entry, itineraryPackageHours(entry), lang) } : {})}
            key={current.key}
            quotes={quotes}
            limit={wide ? VISIBLE_VEHICLES.wide : VISIBLE_VEHICLES.narrow}
            selectedId={selected?.vehicle_group.id ?? null}
            onSelect={(entry) => {
              if (entry.vehicle_group.id !== selectedId) setAddonQuantities({});
              setSelectedId(entry.vehicle_group.id);
            }}
          />
          {selected !== null && <AddonsBlock options={selected.available_addons} quantities={addonQuantities} onChange={(id, quantity) => setAddonQuantities((value) => ({ ...value, [id]: quantity }))} />}
          <section aria-labelledby="book-includes-title" className="book-includes">
            <h3 id="book-includes-title" className="book-new__subtitle">
              {fixedPriceIncludesTitle(basis, lang)}
            </h3>
            <ul className="book-includes__list">
              {includes.map((item) => (
                <li key={item.key} className="book-includes__item">
                  <Icon name="check" className="book-includes__icon" />
                  <span>{item.text}</span>
                </li>
              ))}
            </ul>
            {/* 按行程计价（报价带 itinerary_route，M9W-05）：超公里已算进价格，用时超出套餐另收（M9P-04 改）；不按行程计价的包车照旧 */}
            {charter && <p className="site-muted">{charterOverageNote(charterResult?.itinerary_route != null, lang)}</p>}
          </section>
        </>
      );
    }

    // 第 2 步「下一步」点不了时的原因（M9E-32）：灰着、写出原因，不隐藏
    const vehicleReasonKey = vehicleStepReason({ selected: selected !== null, manualOnly, quote: current === null ? "none" : current.kind });
    const vehicleReason = vehicleReasonKey === null ? null : stepBarCopy(vehicleReasonKey, lang);
    const vehicleSection = (
      <section aria-labelledby="book-vehicles-title" className="site-section book-new__vehicles">
        <h2 id="book-vehicles-title" ref={vehiclesHeading} tabIndex={-1} className="site-section__title">
          {bookPageCopy("vehiclesTitle", lang)}
        </h2>
        {/* 播报区常驻（不随车型区的骨架屏卸掉），否则重新询价后读屏读不到「已恢复原来的顺序」「价格已更新」 */}
        <p className="visually-hidden" role="status" aria-live="polite">
          {suggestionNotice}
        </p>
        {vehicles}
        <StepActionBar
          compact={compact}
          frame={shell.hostViewport}
          reason={vehicleReason}
          {...(selected !== null && vehicleName !== null
            ? {
                summary: (
                  <>
                    <span lang={vehicleName.lang}>{vehicleName.text}</span> · {fixedPriceLabel(selected.pricing_basis, lang)} <SitePrice text={moneyText(selected.price.total)} size="sm" />
                  </>
                ),
              }
            : {})}
          back={
            <Button size="lg" onClick={() => goStep(1)}>
              {bookPageCopy("back", lang)}
            </Button>
          }
          primary={
            !manualOnly && (
              <Button variant="primary" size="lg" disabled={selected === null} aria-describedby={vehicleReason !== null ? STEP_BAR_REASON_ID : undefined} onClick={() => goStep(3)}>
                {bookPageCopy("nextContact", lang)}
              </Button>
            )
          }
        />
      </section>
    );

    const flightFields = arrival && (
      <div className="site-form__row">
        <TextField
          label={bookPageCopy("flightNo", lang)}
          size="lg"
          required
          autoCapitalize="characters"
          value={draft.flightNo}
          errors={contactErrors.flightNo ? [contactErrors.flightNo] : []}
          hint={fieldHint("arrivalFlight", lang)}
          onChange={(event) => {
            setDraft((value) => ({ ...value, flightNo: event.target.value }));
            orderKey.current = null;
            setContactErrors(({ flightNo: _, ...rest }) => rest);
          }}
        />
        <TextField label={bookPageCopy("signNameOptional", lang)} size="lg" maxLength={SIGN_NAME_MAX} value={signName} hint={bookPageCopy("signNameHint", lang)} onChange={(event) => updateContact({ signName: event.target.value, signEdited: true })} />
      </div>
    );
    const flightKindField = arrival && (
      <FlightKindField
        value={draft.flightKind}
        quoted={quotedForWait}
        errors={contactErrors.flightKind ? [contactErrors.flightKind] : []}
        onChange={(flightKind) => {
          setDraft((value) => ({ ...value, flightKind }));
          orderKey.current = null;
          setContactErrors(({ flightKind: _, ...rest }) => rest);
        }}
      />
    );

    const contactSection = (
      <ContactSection
        form={contact}
        errors={contactErrors}
        notice={contactNotice}
        onChange={(changes) => {
          updateContact(changes);
          setContactConfirmed(false);
        }}
        onSubmit={confirmContact}
        headingRef={contactHeading}
        riderErrors={riderErrors}
        {...(flightFields ? {
          extra: (
            <>
              {flightFields}
              {flightKindField}
            </>
          ),
        } : {})}
        {...(charter && priced !== null && quoteScenario(priced) !== null ? { notesHint: charterAirportText("book.notes.flightHint", {}, lang) } : {})}
        actions={
          <StepActionBar
            compact={compact}
            frame={shell.hostViewport}
            back={
              <Button size="lg" onClick={() => goStep(2)}>
                {bookPageCopy("back", lang)}
              </Button>
            }
            primary={
              <Button type="submit" variant="primary" size="lg">
                {bookPageCopy("nextReview", lang)}
              </Button>
            }
          />
        }
      />
    );

    const tripFacts = (
      <dl className="book-summary__facts">
        <div className="site-facts__item">
          <dt>{bookPageCopy("tripType", lang)}</dt>
          <dd>{tripName}</dd>
        </div>
        <div className="site-facts__item">
          <dt>{bookPageCopy(charter ? "pointPickup" : "pointFrom", lang)}</dt>
          <dd>{draft.from?.name ?? "—"}</dd>
        </div>
        {charter && schedule !== null && (
          <div className="site-facts__item">
            <dt>{bookPageCopy("waypoints", lang)}</dt>
            <dd>
              <ol className="book-summary__stops">
                {stops.map((stop, index) => (
                  <li key={`${index}-${stop.name}`}>
                    {/* 编号同行程列表和地图（M9P-20）：上车 = 1，经停从 2 起 */}
                    {(() => {
                      const deadline = arriveByDeadlineText(stop.arrive_by, lang);
                      const line = { number: displayStopNumber(index + 1), name: stop.name, stay: durationText(stop.stay_minutes, lang) };
                      return deadline === null ? bookPageCopy("stopLine", lang, line) : bookPageCopy("stopLineDeadline", lang, { ...line, deadline });
                    })()}
                  </li>
                ))}
              </ol>
            </dd>
          </div>
        )}
        <div className="site-facts__item">
          <dt>{bookPageCopy(charter ? "pointDropoff" : "pointTo", lang)}</dt>
          <dd>{draft.to?.name ?? "—"}</dd>
        </div>
        {charter && itinerarySummary !== null && (
          <div className="site-facts__item">
            <dt>{bookPageCopy("durationLabel", lang)}</dt>
            <dd>{itinerarySummary}</dd>
          </div>
        )}
        <div className="site-facts__item">
          <dt>{bookPageCopy(arrival ? "whenArrivalLabel" : "whenLabel", lang)}</dt>
          <dd>{whenText ?? "—"}</dd>
        </div>
        <div className="site-facts__item">
          <dt>{bookPageCopy("travellersLabel", lang)}</dt>
          <dd>{travellersText(draft.passengers, draft.luggage, lang)}</dd>
        </div>
      </dl>
    );

    const passengerFacts = (
      <dl className="book-summary__facts">
        <div className="site-facts__item">
          <dt>{bookPageCopy(contact.forOther ? "booker" : "rider", lang)}</dt>
          <dd>{contact.name.trim()}</dd>
        </div>
        <div className="site-facts__item">
          <dt>{bookPageCopy("email", lang)}</dt>
          <dd className="book-summary__wrap">{contact.email.trim()}</dd>
        </div>
        <div className="site-facts__item">
          <dt>{bookPageCopy("phone", lang)}</dt>
          <dd>{contact.phone.trim()}</dd>
        </div>
        {arrival && (
          <>
            <div className="site-facts__item">
              <dt>{bookPageCopy("flightNo", lang)}</dt>
              <dd>{draft.flightNo.trim().toUpperCase()}</dd>
            </div>
            <div className="site-facts__item">
              <dt>{bookPageCopy("flightKind", lang)}</dt>
              <dd>{draft.flightKind === "" ? "—" : flightKindName(draft.flightKind, lang)}</dd>
            </div>
            <div className="site-facts__item">
              <dt>{bookPageCopy("freeWait", lang)}</dt>
              <dd>{freeWait === null ? bookPageCopy("freeWaitUnlimited", lang) : bookPageCopy("freeWaitMinutes", lang, { minutes: freeWait })}</dd>
            </div>
          </>
        )}
        {contact.forOther && (
          <>
            <div className="site-facts__item">
              <dt>{bookPageCopy("rider", lang)}</dt>
              <dd>{contact.riderName.trim()}</dd>
            </div>
            <div className="site-facts__item">
              <dt>{bookPageCopy("riderPhone", lang)}</dt>
              <dd>{contact.riderPhone.trim()}</dd>
            </div>
          </>
        )}
        {arrival && signName.trim() !== "" && (
          <div className="site-facts__item">
            <dt>{bookPageCopy("signName", lang)}</dt>
            <dd>{signName.trim()}</dd>
          </div>
        )}
        {contact.messagingApp !== "" && (
          <div className="site-facts__item">
            <dt>{messagingName(contact.messagingApp, lang)}</dt>
            <dd>{contact.messagingHandle.trim()}</dd>
          </div>
        )}
        {contact.notes.trim() !== "" && (
          <div className="site-facts__item">
            <dt>{bookPageCopy("notes", lang)}</dt>
            <dd className="book-summary__wrap">{contact.notes.trim()}</dd>
          </div>
        )}
      </dl>
    );

    /** 包车（M9W-02；M9P-04 起不填经停点也给）：下单用的那一次报价的对外价明细；按行程计价时另有提示，明细对不上总价时只有提示 */
    const pricedForBreakdown = priced ?? (addonList.length === 0 ? selected : null);
    const priceLines = charter && pricedForBreakdown !== null ? breakdownLines(pricedForBreakdown, itineraryPackageHours(pricedForBreakdown), lang) : null;
    const itineraryPrice = charter && pricedForBreakdown !== null && (itinerary || priceLines !== null) && <PriceBreakdown lines={priceLines} total={moneyText(pricedForBreakdown.price.total)} note={itinerary} />;

    /** 侧栏里的车型和一个价格（第 2 步选了车型就出现）：合计（加了附加服务是带附加服务的那一次），下面含公里数、计价说明（含区域加价 / 含里程费 / 按里程计价） */
    const sidePrice = selected !== null && vehicleName !== null && (
      <div className="book-summary__block">
        <h3 className="book-new__subtitle">{bookPageCopy("vehiclePriceTitle", lang)}</h3>
        <p className="book-summary__vehicle-name" lang={vehicleName.lang}>
          {vehicleName.text}
        </p>
        <p className="book-summary__price">
          {pricedState.kind === "ready" && <SitePrice text={moneyText(pricedState.total)} size="lg" />}
          {pricedState.kind === "loading" && <span className="site-muted">{bookPageCopy("recalculating", lang)}</span>}
          {pricedState.kind === "unavailable" && <span>{bookPageCopy("addonUnavailable", lang)}</span>}
          {pricedState.kind === "failed" && <span>{pricedState.message}</span>}
        </p>
        {sitePriceBasisNote(selected, lang) !== null && <p className="book-summary__note">{sitePriceBasisNote(selected, lang)}</p>}
        {kmNote !== null && <p className="book-summary__note">{kmNote}</p>}
        {itineraryPrice}
      </div>
    );

    const routeResult = outcome?.mode === "transfer" ? outcome.result.route : null;
    const routeBlock = draft.mode === "transfer" && draft.from !== null && draft.to !== null ? <RouteBlock route={routeResult} from={draft.from} to={draft.to} lockedMeters={selected?.distance?.route_meters ?? null} /> : null;
    /** 右侧栏 / 摘要条的内容：路线图在最上面，下面按步骤追加已经确认的内容 */
    const summaryContent = (
      <>
        {(wide || step !== 4) && routeBlock}
        {step === 1 && <p className="site-muted">{bookPageCopy("summaryHint", lang)}</p>}
        {step > 1 && (
          <div className="book-summary__block">
            <h3 className="book-new__subtitle">{bookPageCopy("summaryTrip", lang)}</h3>
            {tripFacts}
          </div>
        )}
        {step > 1 && sidePrice}
        {step > 3 && (
          <div className="book-summary__block">
            <h3 className="book-new__subtitle">{bookPageCopy("summaryPassenger", lang)}</h3>
            {passengerFacts}
          </div>
        )}
      </>
    );

    const editLink = (to: BookStep, label: "editTrip" | "editVehicle" | "editPassenger"): ReactNode => (
      <Button variant="text" className="book-review__edit" aria-label={bookPageCopy(label, lang)} onClick={() => goStep(to)}>
        {bookPageCopy("edit", lang)}
      </Button>
    );

    // 第 4 步的顺序（业主验收意见 2026-11-16）：① 完整行程（地图、上下车、经停、时间、车型、乘客行李，乘客信息）→ ② 价格明细和总价 →
    // ③ 取消政策和注意事项 → ④ 最下面是同意保存银行卡和「去付款」（手机上也一样），按钮下面不再放需要客人往下看的内容（「上一步」放在核对页标题旁）。
    // 地图：包车的行程图放在这里（右侧栏没有）；接送的路线图在电脑宽时已在右侧栏（和核对内容并排），手机上固定放这里（第 4 步摘要条里不再放这张图）
    const reviewMap =
      charter && charterRows !== null && charterMapPoints !== null ? <ItineraryMap points={charterMapPoints} alt={itineraryMapAlt(charterRows, charterResult?.itinerary_route, lang)} /> : !charter && !wide ? routeBlock : null;
    const reviewSection = (
      <section aria-labelledby="book-review-title" className="site-section book-new__review">
        <div className="book-review__top">
          <h2 id="book-review-title" ref={reviewHeading} tabIndex={-1} className="site-section__title">
            {bookPageCopy("reviewTitle", lang)}
          </h2>
          {/* 手机上「上一步」在底部按钮条左边（M9E-32），标题旁不再放一个 */}
          {!compact && (
            <Button variant="text" className="book-review__back" onClick={() => goStep(3)}>
              {checkoutCopy("back", {}, lang)}
            </Button>
          )}
        </div>
        <section className="book-review__block" aria-labelledby="book-review-trip">
          <div className="book-review__head">
            <h3 id="book-review-trip" className="book-new__subtitle">
              {checkoutCopy("tripTitle", {}, lang)}
            </h3>
            {editLink(1, "editTrip")}
          </div>
          {reviewMap}
          {tripFacts}
          <div className="book-review__head">
            <p className="book-review__vehicle">
              <span className="book-review__label">{bookPageCopy("labelWithColon", lang, { label: checkoutCopy("vehicle", {}, lang) })}</span>
              {selected === null || vehicleName === null ? "—" : <span lang={vehicleName.lang}>{vehicleName.text}</span>}
            </p>
            {editLink(2, "editVehicle")}
          </div>
        </section>
        <section className="book-review__block" aria-labelledby="book-review-passenger">
          <div className="book-review__head">
            <h3 id="book-review-passenger" className="book-new__subtitle">
              {checkoutCopy("passengerTitle", {}, lang)}
            </h3>
            {editLink(3, "editPassenger")}
          </div>
          {passengerFacts}
        </section>
        <section className="book-review__block" aria-labelledby="book-review-price">
          <div className="book-review__head">
            <h3 id="book-review-price" className="book-new__subtitle">
              {checkoutCopy("priceTitle", {}, lang)}
            </h3>
          </div>
          {selected === null || vehicleName === null ? (
            <p>{bookPageCopy(current?.kind === "loading" ? "reviewRequoting" : "reviewNoQuote", lang)}</p>
          ) : (
            <>
              <PriceBlock fare={selected.price.total} basisNote={sitePriceBasisNote(selected, lang)} kmNote={kmNote} priced={pricedState} currency={guestCurrency} onCurrency={(code) => setGuestCurrency(code as CurrencyCode)} reference={reference !== null && reference.to === guestCurrency ? reference : null} />
              {itineraryPrice}
            </>
          )}
        </section>
        <section className="book-review__block" aria-labelledby="book-review-cancel">
          <h3 id="book-review-cancel" className="book-new__subtitle">
            {checkoutCopy("termsTitle", {}, lang)}
          </h3>
          {selected !== null && <p>{guestCancelPolicyText((priced ?? selected).cancel_policy.tiers, lang)}</p>}
          <ul className="book-review__notes">
            <li>{checkoutCopy("payDueNote", {}, lang)}</li>
            <li>{checkoutCopy("cardNote", {}, lang)}</li>
          </ul>
        </section>
        <form id={CONTACT_FORM_ID} className="site-form book-review__pay" noValidate onSubmit={(event) => void submitOrder(event)}>
          <AlertSlot notice={contactNotice} />
          <ConsentField checked={contact.consent} error={contactErrors.consent} onChange={(consent) => updateContact({ consent })} />
          {/* 五个法律页（M9E-24，M11-11）：下单前可以看，新标签页打开（不离开正在核对的这一页；嵌入页里也是去主站的地址） */}
          <LegalLinks newTab label={bookPageCopy("legalLabel", lang)} />
          {/* 手机上「去付款」在底部按钮条里（用 form 属性提交这张表单），同意保存银行卡仍在页面最下面（条的上方） */}
          <PayBlock busy={busy} expired={expired} onRequote={requote} button={!compact} />
        </form>
        {compact && (
          <StepActionBar
            compact
            frame={shell.hostViewport}
            back={
              <Button size="lg" onClick={() => goStep(3)}>
                {checkoutCopy("back", {}, lang)}
              </Button>
            }
            primary={<PayButton busy={busy} expired={expired} onRequote={requote} />}
          />
        )}
      </section>
    );

    const fromName = draft.from?.name.trim() ?? "";
    const toName = draft.to?.name.trim() ?? "";
    /** 手机、平板：右侧栏变成顶部可展开的摘要条，收起时写行程和价格（手机上两端各占一行） */
    const summaryBar = !wide && (
      <div className="book-summary-bar">
        <button type="button" className="book-summary-bar__toggle" aria-expanded={summaryOpen} aria-controls="book-summary-panel" onClick={() => setSummaryOpen((value) => !value)}>
          <span className="book-summary-bar__head">
            <span className="book-summary-bar__title" id="book-summary-title">
              {bookPageCopy("summaryTitle", lang)}
            </span>
            {step > 1 && selected !== null && pricedState.kind === "ready" && <span className="book-summary-bar__price">{moneyText(pricedState.total)}</span>}
          </span>
          {/* site-booking-v2 第 0 节：地点名各自单行省略（价格在上面一行），行程类型总是看得到；< 768 两端各占一行（M8-37b）；完整的地点名照样在按钮的读屏名里 */}
          <span className="book-summary-bar__text">
            {draft.from !== null && step > 1 ? (
              <>
                {/* 地点名是空的（M8-47）：只写行程类型，不留「点对点 · 」后面空着；终点名是空的不写箭头 */}
                <span className="book-summary-bar__end">
                  <span className="book-summary-bar__fixed">{fromName === "" ? tripName : `${tripName} · `}</span>
                  {fromName !== "" && <span className="book-summary-bar__place">{fromName}</span>}
                </span>
                {toName !== "" && (
                  <span className="book-summary-bar__end">
                    <span className="book-summary-bar__fixed book-summary-bar__to">{" → "}</span>
                    <span className="book-summary-bar__place">{toName}</span>
                  </span>
                )}
              </>
            ) : (
              bookPageCopy("summaryNothing", lang)
            )}
          </span>
          <Icon name="chevron-down" className={summaryOpen ? "book-summary-bar__arrow book-summary-bar__arrow--open" : "book-summary-bar__arrow"} />
        </button>
        {summaryOpen && (
          <div id="book-summary-panel" className="book-summary-bar__panel book-summary" role="region" aria-label={bookPageCopy("summaryTitle", lang)} tabIndex={0}>
            {summaryContent}
          </div>
        )}
      </div>
    );

    body = (
      <div className="book-new">
        <div className="book-new__main">
          {stepper}
          {summaryBar}
          {step === 1 && tripSection}
          {step === 2 && vehicleSection}
          {step === 3 && contactSection}
          {step === 4 && reviewSection}
        </div>
        {wide && (
          <aside className="book-new__aside" aria-labelledby="book-summary-title">
            <section className="site-section book-summary">
              <h2 id="book-summary-title" className="site-section__title">
                {bookPageCopy("summaryTitle", lang)}
              </h2>
              {summaryContent}
            </section>
          </aside>
        )}
      </div>
    );
  }

  return shell.frame(body);
}
