/**
 * 官网订单页的各个区块（M3-05，ADR 0032）。每个会改订单的操作都在页面内确认，结果写在区块里；出错时说明怎么办。
 * 危险或提交后不能改的操作（付款、取消、「我已落地」）先显示要发生什么，再点「确认」才提交。
 */
import { CANCELLABLE_STATUSES, type ExtraChargeType, type FlightKind, EXTRA_CHARGE_RULES, ORDER_FIELD_LIMITS, isFlightNo, isInternationalPhone, localDateTimeToInstant, normalizeFlightNo, normalizePhone } from "@nozomi/domain";
import { type FormEvent, type ReactNode, useEffect, useLayoutEffect, useRef, useState } from "react";
import { ApiError } from "../../api/client.ts";
import {
  type SiteCancelFee,
  type SiteCancelReason,
  type SiteChangeRequest,
  type SiteOrder,
  type MeetingGuideEntry,
  type SiteOrderEnvelope,
  type SiteOrderNames,
  type SitePayment,
  type SitePriceBreakdownItem,
  type SiteTimelineEntry,
  cancelSiteOrder,
  changeSiteOrder,
  disputeSiteExtraCharge,
  getSiteCancelFee,
  getSiteOrderPayment,
  reportSiteLanded,
} from "../../api/site.ts";
import { AlertSlot, Alert, type Notice } from "../../components/Alert.tsx";
import { Button } from "../../components/Button.tsx";
import { Icon } from "../../components/Icon.tsx";
import { Skeleton } from "../../components/States.tsx";
import { StatusBadge } from "../../components/StatusBadge.tsx";
import { TextField } from "../../components/TextField.tsx";
import { VehicleLabelItems } from "../../components/VehicleLabelFacts.tsx";
import { moneyText } from "../../lib/dispatch-display.ts";
import { displayName } from "../../lib/master-display.ts";
import { changeFieldName, extraTypeName } from "../../lib/order-money-display.ts";
import { type PaymentMount, usePaymentDriver } from "../../lib/payment-driver.ts";
import { forgetPaymentReturn, intentIdOf, rememberPaymentReturn } from "../../lib/payment-return.ts";
import { type GuestLang, STRIPE_LOCALE_OF } from "../../lib/guest-lang.ts";
import { useGuestLang } from "../../lib/guest-lang-context.tsx";
import {
  SITE_ORDER_PATH,
  addressLabel,
  guestCancelReasonName,
  guestChangeStatusBadge,
  guestExtraStatusBadge,
  orderFreeWaitText,
  guestCancelPolicyText,
  guestInstantText,
  guestLocalText,
  landingAvailability,
  localDateTimeIn,
  orderAddressEnds,
  orderFeeNote,
  packageText,
  serviceTimeLabels,
  siteDistanceNote,
  sitePriceBasisNote,
  timelineName,
  visibleTimeline,
} from "../../lib/site-display.ts";
import { FlightKindField } from "./FlightKindField.tsx";
import { productFreeWait } from "../../lib/free-wait-display.ts";
import { siteFailureText } from "./SiteLayout.tsx";
import { SitePrice } from "./SitePrice.tsx";
import { PriceBreakdown } from "./new/PriceBreakdown.tsx";
import { TripStops, orderStopRows } from "../../components/TripStops.tsx";
import { breakdownLines, orderItineraryText } from "../../lib/charter-itinerary.ts";
import { MeetingGuideText } from "../../components/MeetingGuideText.tsx";
import { meetingGuideLines } from "../../lib/meeting-guide.ts";
import { meetingGuideCopy } from "@nozomi/domain";
import { type OrderSectionsTextKey, orderSectionsCopy } from "./order-sections-texts.ts";

type Changed = (envelope: SiteOrderEnvelope) => void;

function Section({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <section className="site-section" aria-labelledby={id}>
      <h2 id={id} className="site-section__title">
        {title}
      </h2>
      {children}
    </section>
  );
}

function Fact({ label, total = false, children }: { label: string; total?: boolean; children: ReactNode }) {
  return (
    <div className={total ? "site-facts__item site-facts__item--total" : "site-facts__item"}>
      <dt>{label}</dt>
      <dd>{children}</dd>
    </div>
  );
}

/** 客人看的当地时间（F8）：「10月26日（周一）17:45」，不在今年的带年份；按界面语言写。 */
const local = (order: Pick<SiteOrder, "timezone">, iso: string | null, lang: GuestLang): string => guestInstantText(iso, order.timezone, new Date(), lang);
const placeName = (names: SiteOrderNames, lang: GuestLang): string => (names.place === null ? orderSectionsCopy("airportFallback", lang) : orderSectionsCopy("placeWithCode", lang, { name: displayName(names.place.name, lang).text, code: names.place.code }));

// ---- 付款 ----

/** 付款提交后多久刷新一次订单，等平台收到 Stripe 的通知把订单改成已确认。超过 `slowAfterMs` 还没确认就放慢，并告诉客人别重复付款。 */
export interface PaymentPolling {
  fastMs: number;
  slowMs: number;
  slowAfterMs: number;
}

export const PAYMENT_POLLING: PaymentPolling = { fastMs: 3_000, slowMs: 15_000, slowAfterMs: 120_000 };

type PanelState =
  | { kind: "loading" }
  | { kind: "ready" }
  /** 付款组件没加载出来：可以重新加载 */
  | { kind: "failed" }
  /** 这张单已经不能付款（过了付款期限、付款已取消）：等订单状态更新 */
  | { kind: "ended" }
  /** 付款已提交，等平台确认 */
  | { kind: "submitted"; outcome: "succeeded" | "processing" };

function submittedText(outcome: "succeeded" | "processing", slow: boolean, lang: GuestLang): string {
  const head = orderSectionsCopy(outcome === "succeeded" ? "submittedSucceeded" : "submittedProcessing", lang);
  return slow ? orderSectionsCopy("submittedSlow", lang, { head }) : head;
}

/**
 * 付款进 iframe（M9E-19，ADR 0095 第七节）时嵌入订单页和主站不同的几处；主站不传，行为不变。
 * - `returnUrl`：少数整页跳去银行验证时回到哪儿（主站是 `/book/order`；嵌入页是 `/embed/book/order?…`，要带 key、host 才过得了 frame-check）；
 * - `locale`：Stripe 表单的语言（主站按主站的界面语言，M11-04；嵌入页按嵌入页语言）；
 * - `onModal`：确认付款（可能弹出银行的 3D 验证窗口）前后通知——嵌入页据此告诉宿主把 iframe 摆进可视范围（`modal{open}`）。
 */
export interface PaymentEmbedding {
  returnUrl: string;
  locale: string;
  onModal(open: boolean): void;
}

function PaymentPanel({ token, order, initial, returnFailed, onRefresh, polling, embedding }: { token: string; order: SiteOrder; initial: SitePayment | null; returnFailed: boolean; onRefresh(): void; polling: PaymentPolling; embedding: PaymentEmbedding | null }) {
  const driver = usePaymentDriver();
  const lang = useGuestLang();
  const container = useRef<HTMLDivElement>(null);
  const mounted = useRef<PaymentMount | null>(null);
  const intentId = useRef<string | null>(null);
  const [state, setState] = useState<PanelState>({ kind: "loading" });
  const [notice, setNotice] = useState<Notice | null>(null);
  const noticeSlot = useRef<HTMLDivElement>(null);
  const revealNotice = useRef(false);
  const [confirming, setConfirming] = useState(false);
  const [busy, setBusy] = useState(false);
  const [round, setRound] = useState(0);
  const [slow, setSlow] = useState(false);
  const refresh = useRef(onRefresh);
  refresh.current = onRefresh;
  const due = local(order, order.payment_due_at, lang);
  const submitted = state.kind === "submitted" ? state.outcome : null;

  const settle = (outcome: "succeeded" | "processing"): void => {
    mounted.current?.destroy();
    mounted.current = null;
    setConfirming(false);
    setNotice(null);
    setState({ kind: "submitted", outcome });
  };

  const endPayment = (): void => {
    mounted.current?.destroy();
    mounted.current = null;
    setConfirming(false);
    setState({ kind: "ended" });
    setNotice({ kind: "warning", text: orderSectionsCopy("cannotPay", lang) });
    refresh.current();
  };

  // 客人点了按钮后才有的失败提示：页面可能已经滚到下面（提示在区块顶部，确认按钮在区块底部），3D 验证窗口关掉后焦点也没了去处。
  // 提示一渲染出来、浏览器还没画这一帧就移过去，看不到跳动；已经在屏幕里时不滚。打开页面就有的提示不抢焦点。
  useLayoutEffect(() => {
    if (!revealNotice.current || notice === null) return;
    revealNotice.current = false;
    noticeSlot.current?.scrollIntoView?.({ block: "nearest" });
    noticeSlot.current?.focus({ preventScroll: true });
  }, [notice]);

  const showFailure = (text: string): void => {
    revealNotice.current = true;
    setNotice({ kind: "danger", text });
  };

  useEffect(() => {
    let alive = true;
    setState({ kind: "loading" });
    setNotice(null);
    const load = async (): Promise<void> => {
      const payment = initial?.client_secret ? initial : (await getSiteOrderPayment(token)).payment;
      if (!alive) return;
      if (payment.client_secret === null) {
        endPayment();
        return;
      }
      if (container.current === null) return;
      intentId.current = intentIdOf(payment.client_secret);
      const mount = await driver.mount(container.current, { publishableKey: payment.publishable_key, clientSecret: payment.client_secret, ...(embedding === null ? { locale: STRIPE_LOCALE_OF[lang], lang } : { locale: embedding.locale }) });
      if (!alive) {
        mount.destroy();
        return;
      }
      if (mount.state === "succeeded" || mount.state === "processing") {
        mount.destroy();
        setState({ kind: "submitted", outcome: mount.state });
        return;
      }
      if (mount.state === "canceled") {
        mount.destroy();
        endPayment();
        return;
      }
      mounted.current = mount;
      setState({ kind: "ready" });
      if (mount.lastError !== null) setNotice({ kind: "danger", text: orderSectionsCopy("lastFailed", lang, { message: mount.lastError }) });
      // 地址上的「失败」不单独算数：Stripe 查到确实还在等客人付款才提示（从银行回来却没写原因，如客人关掉了银行页面）
      else if (returnFailed && mount.awaitingPaymentMethod) setNotice({ kind: "danger", text: orderSectionsCopy("returnFailed", lang) });
    };
    load().catch((err: unknown) => {
      if (!alive) return;
      setState({ kind: "failed" });
      setNotice({ kind: "danger", text: err instanceof ApiError ? siteFailureText(err, orderSectionsCopy("actionPreparePayment", lang), lang) : orderSectionsCopy("paymentLoadFailed", lang) });
    });
    return () => {
      alive = false;
      mounted.current?.destroy();
      mounted.current = null;
    };
  }, [driver, token, initial, returnFailed, round, lang]);

  // 付款提交后：马上刷新一次，之后定时刷新，直到平台收到通知、订单不再是待付款（这个区块随之消失，定时器跟着停）
  useEffect(() => {
    if (submitted === null) return;
    const started = Date.now();
    let timer: ReturnType<typeof setTimeout>;
    const tick = (): void => {
      refresh.current();
      const late = Date.now() - started >= polling.slowAfterMs;
      if (late) setSlow(true);
      timer = setTimeout(tick, late ? polling.slowMs : polling.fastMs);
    };
    tick();
    return () => clearTimeout(timer);
  }, [submitted, polling]);

  const askToPay = async (): Promise<void> => {
    if (mounted.current === null || busy) return;
    setBusy(true);
    setNotice(null);
    try {
      const checked = await mounted.current.validate();
      if (checked.ok) setConfirming(true);
      else showFailure(checked.message);
    } finally {
      setBusy(false);
    }
  };

  const pay = async (): Promise<void> => {
    if (mounted.current === null || busy) return;
    setBusy(true);
    setNotice(null);
    // 少数情况 Stripe 会整页跳去银行验证：令牌不进 return_url，先放进本标签页的 sessionStorage，回来时按付款编号取回（payment-return.ts）
    if (intentId.current !== null) rememberPaymentReturn(intentId.current, token);
    embedding?.onModal(true);
    try {
      const outcome = await mounted.current.confirm(embedding?.returnUrl ?? `${window.location.origin}${SITE_ORDER_PATH}`);
      embedding?.onModal(false);
      forgetPaymentReturn();
      if (outcome.kind === "succeeded" || outcome.kind === "processing") {
        settle(outcome.kind);
        return;
      }
      if (outcome.kind === "canceled") {
        revealNotice.current = true;
        endPayment();
        return;
      }
      setConfirming(false);
      showFailure(outcome.kind === "declined" ? orderSectionsCopy("declined", lang, { message: outcome.message }) : orderSectionsCopy(outcome.kind === "network" ? "network" : "payFailed", lang));
    } catch (err) {
      embedding?.onModal(false);
      throw err;
    } finally {
      setBusy(false);
    }
  };

  // 提交后的提示和出错提示用同一个播报位置（一开始就在页面里），读屏能读出状态的变化
  const shown: Notice | null = state.kind === "submitted" ? { kind: state.outcome === "succeeded" ? "success" : "info", text: submittedText(state.outcome, slow, lang) } : notice;
  return (
    <>
      {(state.kind === "loading" || state.kind === "ready" || state.kind === "failed") && (
        <p className="site-muted">{orderSectionsCopy("payDue", lang, { due })}</p>
      )}
      <AlertSlot notice={shown} focusRef={noticeSlot} />
      {state.kind !== "submitted" && <div ref={container} className="site-payment" aria-busy={state.kind === "loading"} />}
      {state.kind === "loading" && <Skeleton lines={["control", "control"]} label={orderSectionsCopy("loadingPayment", lang)} />}
      {state.kind === "failed" && <Button size="lg" onClick={() => setRound((value) => value + 1)}>{orderSectionsCopy("reload", lang)}</Button>}
      {state.kind === "ready" &&
        (confirming ? (
          <div className="site-confirm" role="group" aria-label={orderSectionsCopy("confirmPay", lang)}>
            <p>{orderSectionsCopy("confirmPayQuestion", lang, { amount: moneyText(order.price.total) })}</p>
            <p className="site-muted">{orderSectionsCopy("bankVerify", lang)}</p>
            <div className="site-actions site-actions--inline">
              <Button variant="primary" size="lg" loading={busy} loadingText={orderSectionsCopy("paying", lang)} onClick={() => void pay()}>
                {orderSectionsCopy("confirmPay", lang)}
              </Button>
              <Button size="lg" disabled={busy} onClick={() => setConfirming(false)}>
                {orderSectionsCopy("back", lang)}
              </Button>
            </div>
          </div>
        ) : (
          <div className="site-actions">
            <Button variant="primary" size="lg" block loading={busy} loadingText={orderSectionsCopy("checking", lang)} onClick={() => void askToPay()}>
              {orderSectionsCopy("payAmount", lang, { amount: moneyText(order.price.total) })}
            </Button>
          </div>
        ))}
    </>
  );
}

/** `configPayments`：undefined 还在读配置；null 没配置 Stripe（付款暂未开放）。 */
export function PaymentSection({
  token,
  order,
  configPayments,
  initial,
  returnFailed = false,
  onRefresh,
  polling = PAYMENT_POLLING,
  embedding = null,
}: {
  token: string;
  order: SiteOrder;
  configPayments: { publishable_key: string } | null | undefined;
  initial: SitePayment | null;
  /** 刚从银行页面回来，地址上说付款失败（还要和 Stripe 查到的状态核对） */
  returnFailed?: boolean;
  onRefresh(): void;
  polling?: PaymentPolling;
  /** 嵌入订单页（M9E-19）才传；主站不传 */
  embedding?: PaymentEmbedding | null;
}) {
  const lang = useGuestLang();
  const due = local(order, order.payment_due_at, lang);
  return (
    <Section id="site-payment-title" title={orderSectionsCopy("paymentTitle", lang)}>
      {configPayments === undefined ? (
        <Skeleton lines={["control"]} label={orderSectionsCopy("loadingPaymentConfig", lang)} />
      ) : configPayments === null ? (
        <Alert kind="warning">{orderSectionsCopy("paymentClosed", lang, { due })}</Alert>
      ) : (
        <PaymentPanel token={token} order={order} initial={initial} returnFailed={returnFailed} onRefresh={onRefresh} polling={polling} embedding={embedding} />
      )}
    </Section>
  );
}

// ---- 行程、时间线、司机 ----

/** 行程那一行：接机 / 送机写机场和地址，点对点写两端，包车写套餐、上车点和下车点（M8-19 之前的单没有下车点，不写这一项）。 */
function routeFacts(order: SiteOrder, names: SiteOrderNames, lang: GuestLang): { label: string; text: string }[] {
  const pickupAddress = order.pickup?.address ?? "—";
  const dropoffAddress = order.dropoff?.address ?? "—";
  if (order.category === "point_to_point") return [{ label: orderSectionsCopy("routePointToPoint", lang), text: `${pickupAddress} → ${dropoffAddress}` }];
  if (order.category === "charter") {
    return [
      { label: orderSectionsCopy("routeCharter", lang), text: order.package_hours === null ? "—" : packageText(order.package_hours, null, lang) },
      { label: orderSectionsCopy("routePickupPlace", lang), text: pickupAddress },
      ...(order.dropoff !== null ? [{ label: orderSectionsCopy("routeDropoffPlace", lang), text: dropoffAddress }] : []),
    ];
  }
  const airport = placeName(names, lang);
  return order.direction === "pickup" ? [{ label: orderSectionsCopy("routeAirportPickup", lang), text: `${airport} → ${dropoffAddress}` }] : [{ label: orderSectionsCopy("routeAirportDropoff", lang), text: `${pickupAddress} → ${airport}` }];
}

export function TripSection({ order, names, breakdown = null, guide = [] }: { order: SiteOrder; names: SiteOrderNames; breakdown?: SitePriceBreakdownItem[] | null; guide?: readonly MeetingGuideEntry[] }) {
  const lang = useGuestLang();
  const meetingLines = meetingGuideLines(guide, "meeting_point", lang);
  const pickupLines = meetingGuideLines(guide, "pickup_point", lang);
  const group = names.vehicle_group === null ? null : displayName(names.vehicle_group.name, lang);
  // M8-13（规范 site-booking-v2.md 10.2、10.3）：订单上锁定的「含区域加价」「公里数」；旧单没有这些数，显示不变
  const kmNote = siteDistanceNote(order.distance, lang);
  const basisNote = sitePriceBasisNote(order, lang);
  const feeNote = orderFeeNote(order, lang);
  const itinerary = orderItineraryText(order.itinerary, lang);
  const cityName = names.city === null ? null : displayName(names.city.name, lang).text;
  const serviceTime = guestLocalText(order.service_local, order.timezone, new Date(), lang);
  const forOther = order.rider != null && order.rider.name !== null;
  return (
    <Section id="site-trip-title" title={orderSectionsCopy("tripTitle", lang)}>
      <dl className="site-facts">
        {routeFacts(order, names, lang).map((fact) => (
          <Fact key={fact.label} label={fact.label}>
            {fact.text}
          </Fact>
        ))}
        {/* 包车经停点（M9W-03）：上车 → 经停 1…N（停留）→ 下车；没有经停点的单不出这一项 */}
        {order.waypoints != null && order.waypoints.length > 0 && (
          <Fact label={orderSectionsCopy("stops", lang)}>
            <TripStops rows={orderStopRows(order, lang) ?? []} label={orderSectionsCopy("charterTrip", lang)} />
            {itinerary !== null && <span className="trip-stops__summary">{itinerary}</span>}
          </Fact>
        )}
        <Fact label={serviceTimeLabels(order.category, order.direction, lang).fact}>{cityName === null ? orderSectionsCopy("serviceLocal", lang, { time: serviceTime }) : orderSectionsCopy("serviceLocalCity", lang, { time: serviceTime, city: cityName })}</Fact>
        {order.flight_no !== null && <Fact label={orderSectionsCopy("flightNo", lang)}>{order.flight_no}</Fact>}
        {/* 接机去哪里找司机、在哪里上车（M12-06）：订单只记到机场，多航站楼的每条写航站楼；没有的不出这一项 */}
        {meetingLines.length > 0 && (
          <Fact label={meetingGuideCopy("meetingPoint", lang)}>
            <MeetingGuideText lines={meetingLines} />
          </Fact>
        )}
        {pickupLines.length > 0 && (
          <Fact label={meetingGuideCopy("pickupPoint", lang)}>
            <MeetingGuideText lines={pickupLines} />
          </Fact>
        )}
        <Fact label={orderSectionsCopy("vehicle", lang)}>{group === null ? "—" : <span lang={group.lang}>{group.text}</span>}</Fact>
        {names.vehicle_group !== null && <VehicleLabelItems group={names.vehicle_group} itemClassName="site-facts__item" />}
        <Fact label={orderSectionsCopy("paxLuggage", lang)}>{orderSectionsCopy("paxLuggageValue", lang, { passengers: order.passengers, luggage: order.luggage })}</Fact>
        {/* 为他人预订（M8-32）：联系人是预订人，乘车人单独一项；为自己预订时联系人就是乘车人 */}
        <Fact label={orderSectionsCopy(forOther ? "booker" : "rider", lang)}>{order.passenger.name}</Fact>
        <Fact label={orderSectionsCopy(forOther ? "bookerPhone" : "riderPhone", lang)}>{order.passenger.phone}</Fact>
        <Fact label={orderSectionsCopy(forOther ? "bookerEmail" : "riderEmail", lang)}>
          <span className="site-break">{order.passenger.email}</span>
        </Fact>
        {forOther && <Fact label={orderSectionsCopy("rider", lang)}>{order.rider?.name}</Fact>}
        {forOther && <Fact label={orderSectionsCopy("riderPhoneWhatsapp", lang)}>{order.rider?.phone}</Fact>}
        {order.rider?.sign_name != null && <Fact label={orderSectionsCopy("signName", lang)}>{order.rider.sign_name}</Fact>}
        {order.notes !== null && <Fact label={orderSectionsCopy("notes", lang)}>{order.notes}</Fact>}
        <Fact label={orderSectionsCopy("total", lang)} total>
          <SitePrice text={moneyText(order.price.total)} size="lg" />
          {basisNote !== null && <span className="site-facts__note">{basisNote}</span>}
          {/* 包车按行程计价（M9W-04）：下单时那份对外价明细；各项之和对不上总价、旧单没有明细时只显示总价和提示 */}
          {((order.waypoints != null && order.waypoints.length > 0) || breakdown !== null) && <PriceBreakdown lines={breakdown === null ? null : breakdownLines({ price: order.price, price_breakdown: breakdown }, order.package_hours, lang)} />}
        </Fact>
        {kmNote !== null && <Fact label={orderSectionsCopy("distance", lang)}>{kmNote}</Fact>}
        {feeNote !== null && <Fact label={orderSectionsCopy("feeNote", lang)}>{feeNote}</Fact>}
        <Fact label={orderSectionsCopy("freeWait", lang)}>{orderFreeWaitText(order, lang)}</Fact>
        {order.winning_tenant !== null && <Fact label={orderSectionsCopy("operator", lang)}>{order.winning_tenant.name}</Fact>}
      </dl>
    </Section>
  );
}

export function TimelineSection({ order, timeline }: { order: SiteOrder; timeline: SiteTimelineEntry[] }) {
  const lang = useGuestLang();
  return (
    <Section id="site-timeline-title" title={orderSectionsCopy("timelineTitle", lang)}>
      <ol className="site-timeline">
        {visibleTimeline(timeline).map((entry, index) => (
          <li key={`${entry.occurred_at}-${index}`} className="site-timeline__item">
            <span className="site-timeline__text">{entry.to_status === "cancelled" && entry.reason !== null ? (guestCancelReasonName(entry.reason, lang) ?? timelineName("cancelled", lang)) : timelineName(entry.to_status, lang)}</span>
            <time className="site-muted" dateTime={entry.occurred_at}>
              {local(order, entry.occurred_at, lang)}
            </time>
          </li>
        ))}
      </ol>
    </Section>
  );
}

export function DriverSection({ order }: { order: SiteOrder }) {
  const lang = useGuestLang();
  if (order.driver === null && order.vehicle === null) return null;
  return (
    <Section id="site-driver-title" title={orderSectionsCopy("driverTitle", lang)}>
      <dl className="site-facts">
        {order.driver !== null && (
          <>
            <Fact label={orderSectionsCopy("driver", lang)}>{order.driver.name}</Fact>
            <Fact label={orderSectionsCopy("driverPhone", lang)}>{order.driver.phone ?? orderSectionsCopy("driverPhoneLater", lang)}</Fact>
          </>
        )}
        {order.vehicle !== null && (
          <Fact label={orderSectionsCopy("vehicleFact", lang)}>{[order.vehicle.plate, order.vehicle.model, order.vehicle.color].filter((part) => part !== null && part !== "").join(" · ")}</Fact>
        )}
      </dl>
    </Section>
  );
}

// ---- 我已落地 ----

export function LandingSection({ token, order, onChanged }: { token: string; order: SiteOrder; onChanged: Changed }) {
  const lang = useGuestLang();
  const [confirming, setConfirming] = useState(false);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<Notice | null>(null);
  if (order.landing === null) return null;
  const availability = landingAvailability(order, new Date());

  const report = async (): Promise<void> => {
    if (busy) return;
    setBusy(true);
    setNotice(null);
    try {
      const envelope = await reportSiteLanded(token);
      setConfirming(false);
      setNotice({ kind: "success", text: orderSectionsCopy("landedOk", lang) });
      onChanged(envelope);
    } catch (err) {
      setNotice({ kind: "danger", text: err instanceof ApiError && err.code === "LANDING_TOO_EARLY" ? orderSectionsCopy("landingTooEarly", lang) : siteFailureText(err, orderSectionsCopy("actionLanded", lang), lang) });
    } finally {
      setBusy(false);
    }
  };

  return (
    <Section id="site-landing-title" title={orderSectionsCopy("landingTitle", lang)}>
      <AlertSlot notice={notice} />
      <p>{orderSectionsCopy("landingScheduled", lang, { time: local(order, order.landing.scheduled_at, lang) })}</p>
      {availability.kind === "reported" && <p className="site-landing__done">{orderSectionsCopy("landingReported", lang, { time: local(order, availability.at, lang) })}</p>}
      {availability.kind === "unpaid" && <p className="site-muted">{orderSectionsCopy("landingUnpaid", lang)}</p>}
      {availability.kind === "too_early" && <p className="site-muted">{orderSectionsCopy("landingTooEarlyHint", lang, { time: local(order, availability.opensAt.toISOString(), lang) })}</p>}
      {availability.kind === "open" &&
        (confirming ? (
          <div className="site-confirm" role="group" aria-label={orderSectionsCopy("confirmLanded", lang)}>
            <p>{orderSectionsCopy("confirmLandedQuestion", lang)}</p>
            <div className="site-actions site-actions--inline">
              <Button variant="primary" size="lg" loading={busy} loadingText={orderSectionsCopy("submitting", lang)} onClick={() => void report()}>
                {orderSectionsCopy("confirmLanded", lang)}
              </Button>
              <Button size="lg" disabled={busy} onClick={() => setConfirming(false)}>
                {orderSectionsCopy("notYet", lang)}
              </Button>
            </div>
          </div>
        ) : (
          <>
            <p className="site-muted">{orderSectionsCopy("landingHint", lang)}</p>
            <div className="site-actions">
              <Button variant="primary" size="lg" block onClick={() => setConfirming(true)}>
                {orderSectionsCopy("landed", lang)}
              </Button>
            </div>
          </>
        ))}
    </Section>
  );
}

// ---- 事后加收 ----

function ExtraChargeItem({ token, order, charge, onChanged }: { token: string; order: SiteOrder; charge: SiteOrder["extra_charges"][number]; onChanged: Changed }) {
  const lang = useGuestLang();
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<Notice | null>(null);
  const [busy, setBusy] = useState(false);
  const submit = async (event: FormEvent): Promise<void> => {
    event.preventDefault();
    if (busy) return;
    if (reason.trim() === "") {
      setError(orderSectionsCopy("disputeReasonMissing", lang));
      return;
    }
    setError(null);
    setBusy(true);
    try {
      const envelope = await disputeSiteExtraCharge(token, charge.id, reason.trim());
      setOpen(false);
      setNotice({ kind: "success", text: orderSectionsCopy("disputeSent", lang) });
      onChanged(envelope);
    } catch (err) {
      setNotice({ kind: "danger", text: siteFailureText(err, orderSectionsCopy("actionDispute", lang), lang) });
    } finally {
      setBusy(false);
    }
  };
  return (
    <li className="site-charge">
      <div className="site-charge__head">
        <span className="site-charge__name">{extraTypeName(charge.type as ExtraChargeType, lang)}</span>
        <span className="site-charge__amount">{moneyText(charge.amount)}</span>
        <StatusBadge {...guestExtraStatusBadge(charge.status, lang)} />
      </div>
      {charge.description !== null && <p>{charge.description}</p>}
      {charge.dispute_open && <p className="site-muted">{orderSectionsCopy("disputeDeadline", lang, { time: local(order, charge.dispute_until, lang) })}</p>}
      <AlertSlot notice={notice} />
      {charge.dispute_open &&
        (open ? (
          <form className="site-form" noValidate onSubmit={(event) => void submit(event)}>
            <div className="field">
              <label className="field__label" htmlFor={`site-dispute-${charge.id}`}>
                {orderSectionsCopy("disputeReason", lang)}
              </label>
              <textarea
                id={`site-dispute-${charge.id}`}
                className="input textarea"
                rows={3}
                required
                maxLength={EXTRA_CHARGE_RULES.disputeReasonMax}
                aria-invalid={error !== null || undefined}
                aria-describedby={error !== null ? `site-dispute-${charge.id}-error site-dispute-${charge.id}-hint` : `site-dispute-${charge.id}-hint`}
                value={reason}
                onChange={(event) => {
                  setReason(event.target.value);
                  // 出错后实时重新校验（2.3）
                  if (error !== null) setError(event.target.value.trim() === "" ? orderSectionsCopy("disputeReasonMissing", lang) : null);
                }}
              />
              {error !== null && (
                <p className="field__error" id={`site-dispute-${charge.id}-error`}>
                  <Icon name="alert-triangle" className="field__error-icon" />
                  <span>{error}</span>
                </p>
              )}
              <p className="field__hint" id={`site-dispute-${charge.id}-hint`}>
                {orderSectionsCopy("disputeHint", lang)}
              </p>
            </div>
            <div className="site-actions site-actions--inline">
              <Button type="submit" variant="primary" size="lg" loading={busy} loadingText={orderSectionsCopy("submitting", lang)}>
                {orderSectionsCopy("submitDispute", lang)}
              </Button>
              <Button size="lg" disabled={busy} onClick={() => setOpen(false)}>
                {orderSectionsCopy("cancel", lang)}
              </Button>
            </div>
          </form>
        ) : (
          <Button size="lg" onClick={() => setOpen(true)}>
            {orderSectionsCopy("raiseDispute", lang)}
          </Button>
        ))}
    </li>
  );
}

export function ExtraChargesSection({ token, order, onChanged }: { token: string; order: SiteOrder; onChanged: Changed }) {
  const lang = useGuestLang();
  if (order.extra_charges.length === 0) return null;
  return (
    <Section id="site-charges-title" title={orderSectionsCopy("chargesTitle", lang)}>
      <p className="site-muted">{orderSectionsCopy("chargesIntro", lang)}</p>
      <ul className="site-charges">
        {order.extra_charges.map((charge) => (
          <ExtraChargeItem key={charge.id} token={token} order={order} charge={charge} onChanged={onChanged} />
        ))}
      </ul>
    </Section>
  );
}

// ---- 改单 ----

/** 能改单的状态：和后端一致，付款确认之后才能改（待付款的单改不了，要改就取消后重新下单）。 */
const CHANGEABLE = new Set<SiteOrder["status"]>(["confirmed", "assigned", "departed", "arrived", "rescue_pending"]);

interface ChangeForm {
  name: string;
  phone: string;
  email: string;
  flightNo: string;
  /** 国际 / 国内航班（M9E-28）：接机才有；以前的单、没选过为 "" */
  flightKind: FlightKind | "";
  pickupAddress: string;
  dropoffAddress: string;
  notes: string;
  passengers: string;
  luggage: string;
  date: string;
  time: string;
}

function formOf(order: SiteOrder): ChangeForm {
  return {
    name: order.passenger.name,
    phone: order.passenger.phone,
    email: order.passenger.email,
    flightNo: order.flight_no ?? "",
    flightKind: order.flight_kind ?? "",
    pickupAddress: order.pickup?.address ?? "",
    dropoffAddress: order.dropoff?.address ?? "",
    notes: order.notes ?? "",
    passengers: String(order.passengers),
    luggage: String(order.luggage),
    date: order.service_local.slice(0, 10),
    time: order.service_local.slice(11, 16),
  };
}

/** 乘车人按后端改单的口径规范化后再比（姓名、邮箱去首尾空白，电话去空格括号连字符点），只多了空白不算改动。 */
const passengerKey = (passenger: { name: string; phone: string; email: string }): string => JSON.stringify([passenger.name.trim(), normalizePhone(passenger.phone), passenger.email.trim()]);
const flightKey = (flightNo: string): string => (flightNo.trim() === "" ? "" : normalizeFlightNo(flightNo));

/** 点对点接机（M9E-28 Q5：下单时带了航班号的点对点单，2026-11-15 按推荐，审查建议 4）：订单页也能改航班号、航班类型。 */
const p2pArrival = (order: SiteOrder): boolean => order.category === "point_to_point" && (order.flight_no !== null || (order.free_wait_basis ?? null) !== null);
/** 订单页能改航班号的单：接送机，和点对点接机 */
const takesFlight = (order: SiteOrder): boolean => order.category === "airport_transfer" || p2pArrival(order);
/** 按航班定免费等待的单：接机、点对点接机 */
const flightArrival = (order: SiteOrder): boolean => (order.category === "airport_transfer" && order.direction === "pickup") || p2pArrival(order);
/** 改单表单里航班类型选项的提示（2026-11-15 审查建议 5）：仍按旧接口把商品设的值传给 `arrivalFreeWait`，M9E-31 起它不影响结果（只留作记录，和 book-new.ts 的说法一致），选项一律显示国际 90、国内 60 */
function quotedOf(order: SiteOrder): { free_wait_minutes: number | null } | null {
  const product = productFreeWait(order);
  if (order.free_wait_basis !== null && order.free_wait_basis !== undefined && order.free_wait_basis.base === null) return null;
  return product === null ? null : { free_wait_minutes: product.mode === "limited" ? product.minutes : null };
}
/** 派了司机以后免费等待不再变（ADR 0097 Q3） */
const dispatched = (order: SiteOrder): boolean => !(order.status === "pending_payment" || order.status === "confirmed") || order.driver !== null;

/** 只给改了的字段（ADR 0029：只给要改的）。比较前按后端同样的规则规范化：后端认为没改的，这里也不提交。 */
export function changeRequestOf(order: SiteOrder, form: ChangeForm, lang: GuestLang = "zh"): SiteChangeRequest | { error: string } {
  const before = formOf(order);
  const body: SiteChangeRequest = {};
  if (passengerKey(form) !== passengerKey(before)) body.passenger = { name: form.name.trim(), phone: form.phone.trim(), email: form.email.trim() };
  if (takesFlight(order) && flightKey(form.flightNo) !== flightKey(before.flightNo)) body.flight_no = form.flightNo.trim() === "" ? null : form.flightNo.trim();
  // 航班类型（M9E-28）：接机（含点对点接机、还带着航班号的）才能改；供应商同意时还没派司机的，按新的航班类型重新定免费等待
  if (flightArrival(order) && form.flightNo.trim() !== "" && form.flightKind !== "" && form.flightKind !== before.flightKind) body.flight_kind = form.flightKind;
  const ends = orderAddressEnds(order);
  if (ends.includes("pickup") && form.pickupAddress.trim() !== before.pickupAddress) {
    if (form.pickupAddress.trim() === "") return { error: orderSectionsCopy("errPickupEmpty", lang) };
    body.pickup_address = form.pickupAddress.trim();
  }
  if (ends.includes("dropoff") && form.dropoffAddress.trim() !== before.dropoffAddress) {
    if (form.dropoffAddress.trim() === "") return { error: orderSectionsCopy("errDropoffEmpty", lang) };
    body.dropoff_address = form.dropoffAddress.trim();
  }
  if (form.notes.trim() !== before.notes) body.notes = form.notes.trim() === "" ? null : form.notes.trim();
  if (form.passengers !== before.passengers) {
    if (!/^\d+$/.test(form.passengers) || Number(form.passengers) < 1) return { error: orderSectionsCopy("errPassengers", lang) };
    body.passengers = Number(form.passengers);
  }
  if (form.luggage !== before.luggage) {
    if (!/^\d+$/.test(form.luggage)) return { error: orderSectionsCopy("errLuggage", lang) };
    body.luggage = Number(form.luggage);
  }
  if (form.date !== before.date || form.time !== before.time) {
    const at = localDateTimeToInstant(`${form.date}T${form.time}`, order.timezone);
    if (at === null) return { error: orderSectionsCopy("errDateTime", lang) };
    body.service_time = at.toISOString();
  }
  return body;
}

type ChangeField = "name" | "phone" | "email" | "flightNo" | "flightKind" | "pickupAddress" | "dropoffAddress" | "date" | "time" | "passengers" | "luggage" | "notes";

/** 上车 / 下车两端的地址各对应表单里的哪一项。 */
const ADDRESS_FIELDS = { pickup: "pickupAddress", dropoff: "dropoffAddress" } as const;
export type ChangeErrors = Partial<Record<ChangeField, string>>;

/**
 * 修改订单的字段级校验（F12，同 2.3 的规则）：只查客人改过的字段——没改的照原样，不因为旧数据挡住别的修改。
 * 说法和下单页、询价页一致。
 */
export function validateChange(order: SiteOrder, form: ChangeForm, now: Date, lang: GuestLang = "zh"): ChangeErrors {
  const copy = (key: OrderSectionsTextKey): string => orderSectionsCopy(key, lang);
  const before = formOf(order);
  const arrival = order.category === "airport_transfer" && order.direction === "pickup";
  const changed = (field: keyof ChangeForm): boolean => form[field] !== before[field];
  const errors: ChangeErrors = {};
  if (changed("name") && form.name.trim() === "") errors.name = copy("errName");
  if (changed("phone") && !isInternationalPhone(form.phone.trim())) errors.phone = copy("errPhone");
  if (changed("email") && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) errors.email = copy("errEmail");
  if (takesFlight(order) && changed("flightNo")) {
    if (arrival && form.flightNo.trim() === "") errors.flightNo = copy("errFlightRequired");
    else if (form.flightNo.trim() !== "" && !isFlightNo(form.flightNo)) errors.flightNo = copy("errFlightFormat");
  }
  // 只查这一单有的地址（接送机是机场之外的那一端，点对点两端，包车上车点和下车点——旧单没有下车点）
  for (const end of orderAddressEnds(order)) {
    const field = ADDRESS_FIELDS[end];
    if (changed(field) && form[field].trim() === "") errors[field] = copy(end === "pickup" ? "errPickupAddress" : "errDropoffAddress");
  }
  if (changed("passengers") && (!/^\d+$/.test(form.passengers.trim()) || Number(form.passengers) < 1)) errors.passengers = copy("errPassengers");
  if (changed("luggage") && !/^\d+$/.test(form.luggage.trim())) errors.luggage = copy("errLuggage");
  if (changed("date") || changed("time")) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(form.date)) errors.date = copy("errDate");
    if (!/^\d{2}:\d{2}$/.test(form.time)) errors.time = copy("errTime");
    else if (errors.date === undefined) {
      if (localDateTimeToInstant(`${form.date}T${form.time}`, order.timezone) === null) errors.time = copy("errTimeMissing");
      else if (`${form.date}T${form.time}` <= localDateTimeIn(order.timezone, now)) errors.time = copy("errTimePassed");
    }
  }
  return errors;
}

/** 后端校验不通过时，能对上字段的标在字段下。 */
const CHANGE_SERVER_PATHS: Readonly<Record<string, ChangeField>> = {
  "/passenger/name": "name",
  "/passenger/phone": "phone",
  "/passenger/email": "email",
  "/flight_no": "flightNo",
  "/flight_kind": "flightKind",
  "/pickup_address": "pickupAddress",
  "/dropoff_address": "dropoffAddress",
  "/service_time": "time",
  "/passengers": "passengers",
  "/luggage": "luggage",
  "/notes": "notes",
};

/** 后端改单校验的简短说法（「必填」「太长了」「格式不对」），客人看不懂是哪一项、该怎么写。 */
const TERSE_SERVER_MESSAGES: ReadonlySet<string> = new Set(["必填", "太长了", "格式不对"]);

/**
 * 后端的字段错误换成客人能看懂、写清正确写法的说法（2.3）：按字段和 reason 给；后端给的已经是完整说法（如电话、航班号的格式）时照用。
 * 日文、英文不显示后端的中文说明（ADR 0113 第四节），只按 reason 给，对不上的说这一项没通过检查。
 */
export function guestChangeIssueText(field: ChangeField, issue: { reason?: string; message?: string }, lang: GuestLang = "zh"): string {
  const message = issue.message ?? "";
  if (lang === "zh" && message !== "" && !TERSE_SERVER_MESSAGES.has(message)) return message;
  const copy = (key: OrderSectionsTextKey, params: Readonly<Record<string, string | number>> = {}): string => orderSectionsCopy(key, lang, params);
  const address = (required: OrderSectionsTextKey) => ({ REQUIRED: copy(required), TOO_LONG: copy("errAddressTooLong", { max: ORDER_FIELD_LIMITS.addressMax }) });
  const byReason: Partial<Record<ChangeField, Partial<Record<string, string>>>> = {
    name: { REQUIRED: copy("errName"), TOO_LONG: copy("errNameTooLong", { max: ORDER_FIELD_LIMITS.nameMax }) },
    phone: { REQUIRED: copy("errPhoneRequired"), INVALID_FORMAT: copy("errPhone") },
    email: { REQUIRED: copy("errEmailRequired"), INVALID_FORMAT: copy("errEmail"), TOO_LONG: copy("errEmailTooLong", { max: ORDER_FIELD_LIMITS.emailMax }) },
    flightNo: { REQUIRED: copy("errFlightRequired"), INVALID_FORMAT: copy("errFlightFormat") },
    pickupAddress: address("errPickupAddress"),
    dropoffAddress: address("errDropoffAddress"),
    time: { REQUIRED: copy("errTime"), INVALID_FORMAT: copy("errTimeInvalid") },
    passengers: { REQUIRED: copy("errPassengersRequired"), INVALID_FORMAT: copy("errPassengers") },
    luggage: { INVALID_FORMAT: copy("errLuggage") },
    notes: { TOO_LONG: copy("errNotesTooLong", { max: ORDER_FIELD_LIMITS.notesMax }) },
  };
  const text = issue.reason === undefined ? undefined : byReason[field]?.[issue.reason];
  if (text !== undefined) return text;
  return copy("errFieldGeneric", { field: copy(`label.${field}`) });
}

/** 客人改了表单里的哪些项，各自对应哪个字段的后端错误要清掉（改日期也清掉标在时间下的用车时间错误）。 */
const CLEARS: Readonly<Record<keyof ChangeForm, readonly ChangeField[]>> = {
  name: ["name"],
  phone: ["phone"],
  email: ["email"],
  flightNo: ["flightNo"],
  flightKind: ["flightKind"],
  pickupAddress: ["pickupAddress"],
  dropoffAddress: ["dropoffAddress"],
  notes: ["notes"],
  passengers: ["passengers"],
  luggage: ["luggage"],
  date: ["date", "time"],
  time: ["time"],
};

export function ChangeSection({ token, order, onChanged }: { token: string; order: SiteOrder; onChanged: Changed }) {
  const lang = useGuestLang();
  const [form, setForm] = useState<ChangeForm | null>(null);
  const [errors, setErrors] = useState<ChangeErrors>({});
  // 后端标在字段下的错误：客人改了那一项才清掉，改别的项不动（前端校验管不到后端的判断，如邮箱域名不存在）
  const [serverErrors, setServerErrors] = useState<ChangeErrors>({});
  const [attempted, setAttempted] = useState(false);
  const [notice, setNotice] = useState<Notice | null>(null);
  const [busy, setBusy] = useState(false);
  const shown = order.changes.filter((change) => change.status !== "cancelled");
  const pendingChange = shown.some((change) => change.status === "awaiting_payment" || change.status === "pending_confirmation" || change.status === "adjusting");
  const lastDeclined = (() => {
    const last = [...shown].reverse().find((change) => change.fields.some((field) => !["passenger", "messaging", "notes"].includes(field)));
    return last?.status === "rejected" || last?.status === "expired";
  })();
  if (!CHANGEABLE.has(order.status) && shown.length === 0) return null;
  const transfer = order.category === "airport_transfer";
  const arrival = transfer && order.direction === "pickup";
  const labels = serviceTimeLabels(order.category, order.direction, lang);
  const set = (changes: Partial<ChangeForm>): void => {
    if (form === null) return;
    const next = { ...form, ...changes };
    setForm(next);
    // 提交过一次以后，改一项就重新校验（2.3「出错后该字段实时重新校验」）
    if (attempted) setErrors(validateChange(order, next, new Date(), lang));
    const cleared = (Object.keys(changes) as (keyof ChangeForm)[]).flatMap((key) => CLEARS[key]);
    setServerErrors((current) => Object.fromEntries(Object.entries(current).filter(([field]) => !cleared.includes(field as ChangeField))));
  };
  const openForm = (): void => {
    setForm(formOf(order));
    setErrors({});
    setServerErrors({});
    setAttempted(false);
    setNotice(null);
  };
  const fieldErrors = (field: ChangeField): string[] => {
    const message = errors[field] ?? serverErrors[field];
    return message === undefined ? [] : [message];
  };

  const submit = async (event: FormEvent): Promise<void> => {
    event.preventDefault();
    if (form === null || busy) return;
    const found = validateChange(order, form, new Date(), lang);
    setAttempted(true);
    setErrors(found);
    setServerErrors({});
    if (Object.keys(found).length > 0) {
      setNotice({ kind: "danger", text: orderSectionsCopy("formIncomplete", lang) });
      return;
    }
    const body = changeRequestOf(order, form, lang);
    if ("error" in body) {
      setNotice({ kind: "danger", text: body.error });
      return;
    }
    if (Object.keys(body).length === 0) {
      setNotice({ kind: "info", text: orderSectionsCopy("noChange", lang) });
      return;
    }
    setBusy(true);
    setNotice(null);
    try {
      const result = await changeSiteOrder(token, order.version, body);
      const status = result.change?.status;
      const contactChanged = "passenger" in body || "messaging" in body || "notes" in body;
      setForm(null);
      setNotice({
        kind: status === "applied" ? "success" : "info",
        text: orderSectionsCopy(status === "applied" ? "changeApplied" : status === "pending_confirmation" ? (contactChanged ? "changePendingContact" : "changePending") : "changeCharging", lang),
      });
      onChanged(result);
    } catch (err) {
      if (err instanceof ApiError && err.code === "NO_CHANGE") setNotice({ kind: "info", text: orderSectionsCopy("noChange", lang) });
      else if (err instanceof ApiError && err.code === "VERSION_CONFLICT") setNotice({ kind: "warning", text: orderSectionsCopy("versionConflict", lang) });
      else if (err instanceof ApiError && err.code === "CHANGE_IN_PROGRESS") setNotice({ kind: "warning", text: orderSectionsCopy("changeInProgress", lang) });
      else if (err instanceof ApiError && err.code === "VALIDATION_FAILED") {
        const mapped: ChangeErrors = {};
        if (err.details["reason"] === "SERVICE_TIME_PASSED") {
          // 提交途中用车时间刚好过去（后端 422）
          mapped.time = orderSectionsCopy("errTimePassed", lang);
        } else {
          const issues = Array.isArray(err.details["issues"]) ? (err.details["issues"] as { path?: string; reason?: string; message?: string }[]) : [];
          for (const issue of issues) {
            const field = CHANGE_SERVER_PATHS[issue.path ?? ""];
            if (field !== undefined) mapped[field] = guestChangeIssueText(field, issue, lang);
          }
        }
        setServerErrors(mapped);
        setNotice({ kind: "danger", text: orderSectionsCopy(Object.keys(mapped).length > 0 ? "serverFieldsFailed" : "serverRejected", lang) });
      } else if (err instanceof ApiError && err.code === "CHANGE_PAYMENT_DECLINED") setNotice({ kind: "danger", text: orderSectionsCopy("changeDeclined", lang) });
      else setNotice({ kind: "danger", text: siteFailureText(err, orderSectionsCopy("actionChange", lang), lang) });
    } finally {
      setBusy(false);
    }
  };

  return (
    <Section id="site-change-title" title={orderSectionsCopy("changeTitle", lang)}>
      <AlertSlot notice={notice} />
      {pendingChange && <Alert kind="warning">{orderSectionsCopy("pendingChangeAlert", lang)}</Alert>}
      {!pendingChange && lastDeclined && <Alert kind="info">{orderSectionsCopy(order.free_cancel_available ? "declinedFreeCancel" : (CANCELLABLE_STATUSES as readonly string[]).includes(order.status) ? "declinedPolicyCancel" : "declinedPlain", lang)}</Alert>}
      {shown.length > 0 && (
        <ul className="site-changes">
          {shown.map((change) => (
            <li key={change.id} className="site-changes__item">
              <span>{change.fields.map((field) => changeFieldName(field, lang)).join(orderSectionsCopy("fieldSeparator", lang))}</span>
              <StatusBadge {...guestChangeStatusBadge(change.status, lang)} />
              {change.price_difference !== null && change.price_difference.kind !== "none" && (
                <span className="site-muted">{orderSectionsCopy(change.price_difference.kind === "charge" ? "priceCharge" : "priceRefund", lang, { amount: moneyText(change.price_difference.amount) })}</span>
              )}
            </li>
          ))}
        </ul>
      )}
      {CHANGEABLE.has(order.status) &&
        (form === null ? (
          <>
            <p className="site-muted">{orderSectionsCopy(takesFlight(order) ? "changeIntroFlight" : "changeIntro", lang)}</p>
            <Button size="lg" onClick={openForm}>
              {orderSectionsCopy("openChange", lang)}
            </Button>
          </>
        ) : (
          <form className="site-form" noValidate onSubmit={(event) => void submit(event)}>
            <TextField label={orderSectionsCopy("riderName", lang)} size="lg" required autoComplete="name" maxLength={ORDER_FIELD_LIMITS.nameMax} value={form.name} errors={fieldErrors("name")} onChange={(event) => set({ name: event.target.value })} />
            <TextField label={orderSectionsCopy("phoneLabel", lang)} size="lg" required type="tel" inputMode="tel" autoComplete="tel" hint={orderSectionsCopy("phoneHint", lang)} value={form.phone} errors={fieldErrors("phone")} onChange={(event) => set({ phone: event.target.value })} />
            <TextField label={orderSectionsCopy("emailLabel", lang)} size="lg" required type="email" inputMode="email" autoCapitalize="none" spellCheck={false} autoComplete="email" value={form.email} errors={fieldErrors("email")} onChange={(event) => set({ email: event.target.value })} />
            {takesFlight(order) && <TextField label={orderSectionsCopy(arrival ? "flightLabel" : "flightOptional", lang)} size="lg" required={arrival} autoCapitalize="characters" hint={orderSectionsCopy(p2pArrival(order) ? "p2pFlightHint" : "flightHint", lang)} value={form.flightNo} errors={fieldErrors("flightNo")} onChange={(event) => set({ flightNo: event.target.value })} />}
            {flightArrival(order) && form.flightNo.trim() !== "" && (
              <FlightKindField
                name="change-flight-kind"
                value={form.flightKind}
                quoted={quotedOf(order)}
                errors={fieldErrors("flightKind")}
                onChange={(flightKind) => set({ flightKind })}
                {...(dispatched(order) ? { hint: orderSectionsCopy("flightKindDispatched", lang) } : {})}
              />
            )}
            {orderAddressEnds(order).map((end) => {
              const field = ADDRESS_FIELDS[end];
              return (
                <TextField
                  key={end}
                  label={addressLabel(end, lang)}
                  size="lg"
                  required
                  maxLength={ORDER_FIELD_LIMITS.addressMax}
                  value={form[field]}
                  errors={fieldErrors(field)}
                  onChange={(event) => set(field === "pickupAddress" ? { pickupAddress: event.target.value } : { dropoffAddress: event.target.value })}
                />
              );
            })}
            <div className="site-form__row">
              <TextField label={labels.date} size="lg" type="date" required value={form.date} errors={fieldErrors("date")} onChange={(event) => set({ date: event.target.value })} />
              <TextField label={labels.time} size="lg" type="time" required value={form.time} errors={fieldErrors("time")} onChange={(event) => set({ time: event.target.value })} />
            </div>
            <div className="site-form__row">
              <TextField label={orderSectionsCopy("passengersLabel", lang)} size="lg" type="number" inputMode="numeric" min={1} required value={form.passengers} errors={fieldErrors("passengers")} onChange={(event) => set({ passengers: event.target.value })} />
              <TextField label={orderSectionsCopy("luggageLabel", lang)} size="lg" type="number" inputMode="numeric" min={0} value={form.luggage} errors={fieldErrors("luggage")} onChange={(event) => set({ luggage: event.target.value })} />
            </div>
            <div className="field">
              <label className="field__label" htmlFor="site-change-notes">
                {orderSectionsCopy("notesLabel", lang)}
              </label>
              <textarea
                id="site-change-notes"
                className="input textarea"
                rows={3}
                maxLength={ORDER_FIELD_LIMITS.notesMax}
                aria-invalid={fieldErrors("notes").length > 0 || undefined}
                aria-describedby={fieldErrors("notes").length > 0 ? "site-change-notes-error site-change-notes-hint" : "site-change-notes-hint"}
                value={form.notes}
                onChange={(event) => set({ notes: event.target.value })}
              />
              {fieldErrors("notes").map((message) => (
                <p key={message} className="field__error" id="site-change-notes-error">
                  <Icon name="alert-triangle" className="field__error-icon" />
                  <span>{message}</span>
                </p>
              ))}
              <p className="field__hint" id="site-change-notes-hint">
                {orderSectionsCopy("notesMax", lang, { max: ORDER_FIELD_LIMITS.notesMax })}
              </p>
            </div>
            <div className="site-actions site-actions--inline">
              <Button type="submit" variant="primary" size="lg" loading={busy} loadingText={orderSectionsCopy("submitting", lang)}>
                {orderSectionsCopy("submitChange", lang)}
              </Button>
              <Button
                size="lg"
                disabled={busy}
                onClick={() => {
                  setForm(null);
                  setErrors({});
                  setServerErrors({});
                  setNotice(null);
                }}
              >
                {orderSectionsCopy("keepUnchanged", lang)}
              </Button>
            </div>
          </form>
        ))}
    </Section>
  );
}

// ---- 取消 ----

/** 能取消的状态：待付款的也能取消（不收费）。 */
const CANCELLABLE = new Set<SiteOrder["status"]>(["pending_payment", ...CHANGEABLE]);

function feeLine(fee: SiteCancelFee, lang: GuestLang): string {
  if (fee.stage === "unpaid") return orderSectionsCopy("feeUnpaid", lang);
  if (fee.fee === undefined || fee.refund === undefined) return "";
  if (fee.fee_bp === 0) return orderSectionsCopy("feeFree", lang, { refund: moneyText(fee.refund) });
  // 扣全额时不写「退还 0 JPY」（F7）
  if (/^0(\.0+)?$/.test(fee.refund.amount)) return orderSectionsCopy("feeNoRefund", lang, { fee: moneyText(fee.fee) });
  return orderSectionsCopy("feeSome", lang, { fee: moneyText(fee.fee), refund: moneyText(fee.refund) });
}

const REFUND_STATUSES = new Set(["pending", "succeeded", "failed"]);

function refundText(cancellation: NonNullable<SiteOrder["cancellation"]>, lang: GuestLang): string {
  const amount = moneyText(cancellation.refund);
  const status = cancellation.refund_status;
  if (status === null) return amount;
  return orderSectionsCopy("refundWithStatus", lang, { amount, status: REFUND_STATUSES.has(status) ? orderSectionsCopy(`refund.${status}` as OrderSectionsTextKey, lang) : "" });
}

export function CancelSection({ token, order, onChanged }: { token: string; order: SiteOrder; onChanged: Changed }) {
  const lang = useGuestLang();
  const [fee, setFee] = useState<{ reason: SiteCancelReason; quote: SiteCancelFee } | null>(null);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<Notice | null>(null);

  if (order.status === "cancelled") {
    const cancellation = order.cancellation;
    return (
      <Section id="site-cancel-title" title={orderSectionsCopy("cancelledTitle", lang)}>
        <AlertSlot notice={notice} />
        <dl className="site-facts">
          <Fact label={orderSectionsCopy("cancelReason", lang)}>{guestCancelReasonName(order.cancel_reason, lang) ?? orderSectionsCopy("cancelledFallback", lang)}</Fact>
          {cancellation !== null && cancellation.fee !== null && <Fact label={orderSectionsCopy("cancelFee", lang)}>{moneyText(cancellation.fee)}</Fact>}
          {cancellation !== null && <Fact label={orderSectionsCopy("refundFact", lang)}>{refundText(cancellation, lang)}</Fact>}
        </dl>
      </Section>
    );
  }
  if (!CANCELLABLE.has(order.status)) return null;

  const preview = async (reason: SiteCancelReason): Promise<void> => {
    if (busy) return;
    setBusy(true);
    setNotice(null);
    try {
      const quote = await getSiteCancelFee(token, reason);
      if (!quote.cancellable) setNotice({ kind: "warning", text: orderSectionsCopy("notCancellableOnline", lang) });
      else setFee({ reason, quote });
    } catch (err) {
      setNotice({ kind: "danger", text: siteFailureText(err, orderSectionsCopy("actionCancelFee", lang), lang) });
    } finally {
      setBusy(false);
    }
  };

  const cancel = async (): Promise<void> => {
    if (fee === null || busy) return;
    setBusy(true);
    try {
      const envelope = await cancelSiteOrder(token, fee.reason);
      setFee(null);
      setNotice({ kind: "success", text: orderSectionsCopy("cancelDone", lang) });
      onChanged(envelope);
    } catch (err) {
      setNotice({ kind: "danger", text: siteFailureText(err, orderSectionsCopy("actionCancel", lang), lang) });
    } finally {
      setBusy(false);
    }
  };

  return (
    <Section id="site-cancel-title" title={orderSectionsCopy("cancelTitle", lang)}>
      <AlertSlot notice={notice} />
      {order.cancel_policy !== null && <p>{orderSectionsCopy("cancelPolicy", lang, { policy: guestCancelPolicyText(order.cancel_policy.tiers, lang) })}</p>}
      {fee === null ? (
        <div className="site-actions site-actions--inline">
          <Button size="lg" loading={busy} loadingText={orderSectionsCopy("calculating", lang)} onClick={() => void preview("GUEST_REQUEST")}>
            {orderSectionsCopy("cancelOrder", lang)}
          </Button>
          {order.free_cancel_available && (
            <Button size="lg" disabled={busy} onClick={() => void preview("CHANGE_NOT_CONFIRMED")}>
              {orderSectionsCopy("freeCancelChange", lang)}
            </Button>
          )}
        </div>
      ) : (
        <div className="site-confirm" role="group" aria-label={orderSectionsCopy("confirmCancel", lang)}>
          <p>{feeLine(fee.quote, lang)}</p>
          <p>{orderSectionsCopy("cancelIrreversible", lang)}</p>
          <div className="site-actions site-actions--inline">
            <Button variant="danger" size="lg" loading={busy} loadingText={orderSectionsCopy("cancelling", lang)} onClick={() => void cancel()}>
              {orderSectionsCopy("confirmCancel", lang)}
            </Button>
            <Button size="lg" disabled={busy} onClick={() => setFee(null)}>
              {orderSectionsCopy("keepOrder", lang)}
            </Button>
          </div>
        </div>
      )}
    </Section>
  );
}

// ---- 需要帮助 ----

/**
 * 客服电话（5.10、F2 的结构）：登记了号码（配置 `support_phone`）才显示，没登记时整块不出现，
 * 也不放不能用的链接或按钮。号码原样显示，`tel:` 链接里只留 + 和数字。
 */
export function HelpSection({ order, phone }: { order: Pick<SiteOrder, "order_no">; phone: string | null }) {
  const lang = useGuestLang();
  if (phone === null || phone.trim() === "") return null;
  return (
    <Section id="site-help-title" title={orderSectionsCopy("helpTitle", lang)}>
      <p>{orderSectionsCopy("helpBody", lang)}</p>
      <div className="site-actions site-actions--inline">
        <a className="button button--secondary button--lg" href={`tel:${phone.replace(/[^+\d]/g, "")}`}>
          {orderSectionsCopy("callSupport", lang, { phone })}
        </a>
      </div>
      <p className="site-muted">{orderSectionsCopy("helpOrderNo", lang, { orderNo: order.order_no })}</p>
    </Section>
  );
}
