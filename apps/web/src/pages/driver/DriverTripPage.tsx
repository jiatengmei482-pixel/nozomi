/**
 * 司机 H5（M3-02，ADR 0027；需求「14. 补充功能 · 司机 H5」）：司机不需要账号，打开派车时生成的链接（`/driver#<令牌>`）看这一单、回传履约。
 *
 * - 令牌在 `#` 后面：不会发给服务器、不进访问日志；页面把它放进 `Authorization` 调 `/driver/v1/trip…`，不存进任何存储。
 * - 页面上**没有任何价格**（接口里本来就没有）。有乘客、电话、航班、上下车点（一键导航）、时间、附加服务、备注、调度电话。
 * - 按钮按顺序出现：出发 → 已到达上车点 → 接到客人 → 完成；点的时候带上手机的定位（不给定位也能点，只是到达时算不出距离）。出发后每分钟自动上报一次定位。
 * - 每一步有最早可以点的时间（ADR 0064：出发、到达用车前 24 小时，接到客人、完成用车前 3 小时）。还没到时按钮下面写明最早几点（当地时间）；
 *   按钮照样能点（以服务器的时间为准），太早时显示服务器给的说明。提示用 aria-describedby 关联到按钮；页面开着到了最早时间，提示自动去掉并刷新一次。
 * - 出错的说明放在页面顶部的播报区（AlertSlot，role="alert"），出现时焦点移过去。
 * - 接机：先拍到达屏再填实际落地时间（按城市当地时间填），提交后不能改。
 * - 客人没出现：记联系记录、拍举牌照片、免等结束后申请离开；5 项证据齐了才能提交（页面实时显示还差什么）。
 * - 版式（M6-04，docs/design/pages/driver.md）：关键信息大字加粗，「下一步」是框起来的整宽主按钮，样式在 styles/driver.css。
 * - 吸底按钮条（M6-08，driver.md 3b；业主 2026-11-13 决定）：「下一步」的主按钮和「还没到时间」提示固定在屏幕底部（只是 CSS 定位，DOM 位置不变，
 *   所以信息顺序、Tab 顺序、读屏名都照旧）。按钮条的实际高度由 lib/measured-length.ts 量出来写进 <html> 的 --driver-bar-height（字号放大、换行、提示出现都会变），
 *   样式表用它给页面底部留白、给滚动留边（scroll-padding-bottom），不挡最后一行和正在输入的框。包车「完成」缺分钟、公里时按钮旁写明原因。
 */
import { CHANGE_FIELD_NAMES } from "../../lib/order-money-display.ts";
import { DRIVER_ACTION_LABELS, EVIDENCE_FILE_RULES, displayStopNumber, localDateTimeToInstant } from "@nozomi/domain";
import { type ReactNode, useCallback, useEffect, useRef, useState } from "react";
import { useLocation } from "react-router";
import { ApiError } from "../../api/client.ts";
import {
  type DriverTrip,
  type FulfilmentEventType,
  type OrderFileKind,
  type ReportedLocation,
  driverContact,
  driverEvent,
  driverLanding,
  driverNoShow,
  driverPing,
  driverRequestLeave,
  getDriverTrip,
  uploadDriverFile,
} from "../../api/dispatch.ts";
import { Alert, AlertSlot } from "../../components/Alert.tsx";
import { AuthLayout } from "../../components/AuthLayout.tsx";
import { Button } from "../../components/Button.tsx";
import { ORDER_STATUS_BADGES, StatusBadge } from "../../components/StatusBadge.tsx";
import { TextField } from "../../components/TextField.tsx";
import { directionName, formatInZone, landingSourceName, orderFreeWaitDetail } from "../../lib/dispatch-display.ts";
import { displayName } from "../../lib/master-display.ts";
import { arriveByDeadlineText } from "../../lib/arrive-by-display.ts";
import { scenarioPackageLabel } from "../../lib/charter-airport-copy.ts";
import { durationText, orderItineraryText } from "../../lib/charter-itinerary.ts";
import { itineraryCopy } from "../../lib/itinerary-texts.ts";
import { useDocumentTitle } from "../../lib/use-document-title.ts";
import { useMeasuredHeight } from "../../lib/measured-length.ts";
import { MeetingGuideText } from "../../components/MeetingGuideText.tsx";
import { meetingGuideLines } from "../../lib/meeting-guide.ts";
import { meetingGuideCopy } from "@nozomi/domain";

const PING_INTERVAL_MS = 60_000;
/** setTimeout 一次最多能等的毫秒数（再长会立刻触发）：更远的分几次等 */
const MAX_TIMER_MS = 2_147_483_647;
const NEXT_ACTION: Partial<Record<DriverTrip["order"]["status"], { type: FulfilmentEventType; label: string }>> = {
  assigned: { type: "departed", label: DRIVER_ACTION_LABELS.departed },
  departed: { type: "arrived", label: DRIVER_ACTION_LABELS.arrived },
  arrived: { type: "picked_up", label: DRIVER_ACTION_LABELS.picked_up },
  in_service: { type: "completed", label: DRIVER_ACTION_LABELS.completed },
};

/** 链接里 `#` 后面的令牌。 */
export function tokenFromHash(hash: string): string | null {
  const token = hash.replace(/^#/, "").trim();
  return /^nzd_[0-9a-f]{32}\.[A-Za-z0-9_-]{43}$/.test(token) ? token : null;
}

/** 手机的定位：8 秒内拿不到、或司机不给，就是 null（照样可以点按钮）。 */
function currentLocation(): Promise<ReportedLocation | null> {
  return new Promise((resolve) => {
    if (typeof navigator === "undefined" || !("geolocation" in navigator)) return resolve(null);
    navigator.geolocation.getCurrentPosition(
      (position) => resolve({ lng: Math.round(position.coords.longitude * 1e6) / 1e6, lat: Math.round(position.coords.latitude * 1e6) / 1e6, accuracy_m: Math.round(position.coords.accuracy) }),
      () => resolve(null),
      { enableHighAccuracy: true, timeout: 8_000, maximumAge: 30_000 },
    );
  });
}

/**
 * 「下车：…」那一行（M8-13，规范 driver.md 3a）：有下车地址写地址；接送机写机场；M8-15 之前的包车单没有下车点，
 * 写「没有指定（包车，按客人安排）」（不写「—」，司机会以为漏了）。
 */
export function dropoffText(order: Pick<DriverTrip["order"], "category" | "dropoff">, placeName: string | null): string {
  if (order.dropoff !== null) return order.dropoff.address;
  if (order.category === "charter") return "没有指定（包车，按客人安排）";
  return placeName ?? "—";
}

/** 导航：`geo:` 链接交给手机自带的地图应用（不链到站外网页：本站只允许 lib/external-links.ts 里登记的外链）。 */
export function mapLink(point: { lng: number; lat: number }): string {
  return `geo:${point.lat},${point.lng}?q=${point.lat},${point.lng}`;
}

function errorText(err: unknown): string {
  if (err instanceof ApiError) {
    if (err.code === "DRIVER_LINK_INVALID") return "链接无效或已过期，请联系调度重新发送。";
    if (err.code === "ORDER_STATE_INVALID") return "这一步现在不能做（可能已经有人点过了），页面已刷新。";
    if (err.code === "FULFILMENT_TOO_EARLY") return err.message || "还没到可以点这一步的时间。";
    if (err.code === "NO_SHOW_EVIDENCE_INCOMPLETE") return "证据还不齐，请看下面还差哪几项。";
    if (err.code === "FREE_WAIT_NOT_ENDED") return "免费等待还没结束，结束后才能申请离开。";
    if (err.code === "LANDING_ALREADY_REPORTED") return "落地时间已经提交过，不能修改。";
    if (err.code === "UNSUPPORTED_MEDIA_TYPE") return "只能上传 JPEG、PNG、WebP 或 HEIC 照片。";
    if (err.status === 413) return "照片太大了（最大 5 MB）。";
    if (err.message) return err.message;
  }
  return "网络连接失败，请检查网络后重试。";
}

function Section({ title, className, children }: { title: string; className?: string; children: ReactNode }) {
  return (
    <section className={className === undefined ? "driver-section" : `driver-section ${className}`}>
      <h2 className="driver-section__title">{title}</h2>
      {children}
    </section>
  );
}

function PhotoButton({ label, kind, disabled, onPicked }: { label: string; kind: OrderFileKind; disabled: boolean; onPicked(kind: OrderFileKind, file: File): void }) {
  return (
    <label className={`button button--secondary button--block${disabled ? " button--disabled" : ""}`}>
      {label}
      <input
        className="visually-hidden"
        type="file"
        accept="image/jpeg,image/png,image/webp,image/heic"
        capture="environment"
        disabled={disabled}
        onChange={(event) => {
          const file = event.target.files?.[0];
          event.target.value = "";
          if (file) onPicked(kind, file);
        }}
      />
    </label>
  );
}

export function DriverTripPage() {
  useDocumentTitle("司机 · NOZOMI");
  const location = useLocation();
  const token = tokenFromHash(location.hash);
  const [trip, setTrip] = useState<DriverTrip | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [problem, setProblem] = useState<string | null>(null);
  const [working, setWorking] = useState(false);
  const [landedAt, setLandedAt] = useState("");
  const [screenId, setScreenId] = useState<string | null>(null);
  const [actual, setActual] = useState({ minutes: "", km: "" });
  /** 页面开着时已经到了的「最早时间」：到点后不再提示「还没到时间」 */
  const [reachedAt, setReachedAt] = useState<string | null>(null);
  const problemRef = useRef<HTMLDivElement>(null);
  const [bar, setBar] = useState<HTMLDivElement | null>(null);

  const load = useCallback(async (): Promise<void> => {
    if (token === null) return;
    try {
      setTrip(await getDriverTrip(token));
      setLoadError(null);
    } catch (err) {
      setLoadError(errorText(err));
    }
  }, [token]);
  useEffect(() => {
    void load();
  }, [load]);

  // 出错的说明在页面顶部：出现时把焦点移过去（手机上按钮在下面，不移过去像是「点了没反应」），读屏由播报区读出
  useEffect(() => {
    if (problem !== null) problemRef.current?.focus();
  }, [problem]);

  // 下一步的最早时间一到，就去掉「还没到时间」并刷新一次（按服务器的时间算还差多久，不认手机时钟；不轮询）
  const earliestAt = trip?.next_event?.earliest_at ?? null;
  const serverTime = trip?.server_time ?? null;
  useEffect(() => {
    if (earliestAt === null || serverTime === null) return;
    // 只用手机时钟量「过了多久」（加载时离最早时间还差多少按服务器的时间算）
    const wait = Date.parse(earliestAt) - Date.parse(serverTime);
    if (!Number.isFinite(wait)) return;
    const deadline = Date.now() + wait;
    let timer: ReturnType<typeof setTimeout> | undefined;
    let waited = false;
    const arm = (): void => {
      const left = deadline - Date.now();
      if (left <= 0) {
        setReachedAt(earliestAt);
        if (waited) void load();
        return;
      }
      waited = true;
      timer = setTimeout(arm, Math.min(left, MAX_TIMER_MS));
    };
    arm();
    return () => clearTimeout(timer);
  }, [earliestAt, serverTime, load]);

  // 吸底按钮条的实际高度（driver.css 用它留白和留滚动边）；按钮条消失时去掉变量，页面底部照旧
  useMeasuredHeight(bar, "--driver-bar-height");

  const status = trip?.order.status;
  useEffect(() => {
    if (token === null || (status !== "departed" && status !== "arrived" && status !== "in_service")) return;
    const timer = setInterval(() => {
      void currentLocation().then((location) => (location === null ? undefined : driverPing(token, location).catch(() => undefined)));
    }, PING_INTERVAL_MS);
    return () => clearInterval(timer);
  }, [token, status]);

  if (token === null) {
    return (
      <AuthLayout className="driver-page">
        <h1 className="auth-card__title driver-title">链接不完整</h1>
        <p>请从调度发给你的消息里重新打开完整的链接。</p>
      </AuthLayout>
    );
  }
  if (trip === null) {
    return (
      <AuthLayout className="driver-page">
        <h1 className="auth-card__title driver-title">这一单</h1>
        {loadError === null && <p>加载中…</p>}
        <AlertSlot notice={loadError === null ? null : { kind: "danger", text: loadError }} />
      </AuthLayout>
    );
  }

  const run = async (work: () => Promise<DriverTrip | void>): Promise<void> => {
    setWorking(true);
    setProblem(null);
    try {
      const next = await work();
      if (next) setTrip(next);
    } catch (err) {
      setProblem(errorText(err));
      await load();
    } finally {
      setWorking(false);
    }
  };
  const { order } = trip;
  const zone = order.timezone;
  const next = NEXT_ACTION[order.status];
  const charterCompleting = next?.type === "completed" && order.category === "charter";
  /** 打开页面时（服务器的时间）还没到下一步最早可以点的时间 */
  const notYet = trip.next_event !== null && trip.next_event.type === next?.type && Date.parse(trip.server_time) < Date.parse(trip.next_event.earliest_at) && reachedAt !== trip.next_event.earliest_at ? trip.next_event : null;
  const placeName = order.place === null ? null : displayName(order.place.name).text;
  const meetingLines = meetingGuideLines(order.meeting_guide ?? [], "meeting_point");
  const pickupLines = meetingGuideLines(order.meeting_guide ?? [], "pickup_point");
  // 有经停点的包车（M9P-20）：上车、经停、下车都带编号，和官网、订单详情的行程列表一致
  const stopsNumbered = order.waypoints != null && order.waypoints.length > 0;
  const landingOpen = trip.landing !== null && trip.landing.driver_reported_at === null && ["assigned", "departed", "arrived", "in_service"].includes(order.status);

  const upload = (kind: OrderFileKind, file: File): void => {
    if (file.size > EVIDENCE_FILE_RULES.maxBytes) {
      setProblem("照片太大了（最大 5 MB），请换一张或降低相机的分辨率。");
      return;
    }
    void run(async () => {
      const saved = await uploadDriverFile(token, kind, file);
      if (kind === "arrival_screen") setScreenId(saved.file.id);
      return getDriverTrip(token);
    });
  };
  const act = (type: FulfilmentEventType): void =>
    void run(async () => {
      const location = await currentLocation();
      const body = type === "completed" && order.category === "charter" ? { type, location, actual: { minutes: Number(actual.minutes), km: Number(actual.km) } } : { type, location };
      return driverEvent(token, body);
    });
  const submitLanding = (): void => {
    const at = localDateTimeToInstant(landedAt, zone);
    if (at === null || screenId === null) {
      setProblem(screenId === null ? "请先拍一张到达屏的照片。" : "请填写落地时间。");
      return;
    }
    void run(() => driverLanding(token, { landed_at: at.toISOString(), file_id: screenId }));
  };

  const fieldsMissing = charterCompleting && (!/^\d+$/.test(actual.minutes) || !/^\d+$/.test(actual.km));
  const describedBy = [fieldsMissing ? "driver-next-fields" : null, notYet === null ? null : "driver-next-hint"].filter((id) => id !== null).join(" ");

  return (
    <AuthLayout className={next === undefined ? "driver-page" : "driver-page driver-page--bar"}>
      <h1 className="auth-card__title driver-title">{`${directionName(order)} · ${order.service_local.replace("T", " ")}`}</h1>
      <p className="driver-meta">
        <StatusBadge {...ORDER_STATUS_BADGES[order.status]} /> <span className="mono driver-meta__no">{order.order_no}</span>
      </p>
      <AlertSlot notice={problem === null ? null : { kind: "danger", text: problem }} focusRef={problemRef} />
      {trip.pending_change !== null && <Alert kind="warning">{`客人申请修改（${trip.pending_change.fields.map((field) => CHANGE_FIELD_NAMES[field] ?? field).join("、")}），调度正在确认。确认之前请按原任务执行。`}</Alert>}

      <Section title="客人">
        <p className="driver-key">{`${order.passenger.name} · ${order.passengers} 人 ${order.luggage} 件行李`}</p>
        <p>
          <a className="link driver-tel" href={`tel:${order.passenger.phone}`}>
            {order.passenger.phone}
          </a>
          {order.messaging && ` · ${order.messaging.app}：${order.messaging.handle}`}
        </p>
        {/* 乘车人和举牌姓名（M8-32）：为他人预订时实际乘车的是这一位；举牌按举牌姓名写 */}
        {order.rider?.name != null && (
          <p>
            {`乘车人：${order.rider.name}`}
            {order.rider.phone !== null && (
              <>
                {" · "}
                <a className="link driver-tel" href={`tel:${order.rider.phone}`}>
                  {order.rider.phone}
                </a>
              </>
            )}
          </p>
        )}
        {order.rider?.sign_name != null && <p className="driver-key">{`举牌：${order.rider.sign_name}`}</p>}
        {order.flight_no && <p className="driver-key">{`航班 ${order.flight_no}`}</p>}
        {order.notes && <p>{`备注：${order.notes}`}</p>}
        {order.addons.length > 0 && <p>{`附加服务：${order.addons.map((addon) => `${addon.name === null ? "—" : displayName(addon.name).text} × ${addon.quantity}`).join("、")}`}</p>}
        {order.driver_language && <p>{`客人要求的司机语言：${order.driver_language}`}</p>}
      </Section>

      <Section title="行程">
        {/* 包车机场开始 / 机场结束（M9P-22，ADR 0098）：司机一眼看到是机场接机还是送机 */}
        {order.charter_scenario != null && order.package_hours !== null && <p className="driver-key">{scenarioPackageLabel(order.charter_scenario, order.package_hours)}</p>}
        <p className="driver-key">{`${stopsNumbered ? "1 " : ""}上车：${order.pickup?.address ?? placeName ?? "—"}`}</p>
        {/* 接机：客人在哪里等、车在哪里上客（M12-06）；没有的不出这一行 */}
        {meetingLines.length > 0 && (
          <div className="driver-meeting">
            {`${meetingGuideCopy("meetingPoint")}：`}
            <MeetingGuideText lines={meetingLines} />
          </div>
        )}
        {pickupLines.length > 0 && (
          <div className="driver-meeting">
            {`${meetingGuideCopy("pickupPoint")}：`}
            <MeetingGuideText lines={pickupLines} />
          </div>
        )}
        {/* 包车经停点（M9W-03）：按顺序，名称、停留和导航；没有价格。编号同官网行程列表（M9P-20）：上车 = 1、经停依次、下车 = 最后 */}
        {order.waypoints != null && order.waypoints.length > 0 && (
          <ol className="trip-stops" aria-label="经停点">
            {order.waypoints.map((stop, index) => (
              <li key={`${index}-${stop.name}`} className="trip-stops__item trip-stops__item--stop">
                <span className="trip-stops__line">
                  <span className="trip-stops__label">
                    <span className="trip-stops__number">{displayStopNumber(index + 1)}</span> {itineraryCopy("stop")}
                  </span>
                  <span className="trip-stops__name driver-key">{stop.name}</span>
                </span>
                <span className="trip-stops__stay">{`停留 ${durationText(stop.stay_minutes)}`}</span>
                {/* 客人指定的到达时间（M9P-20 P3，最晚到达）：「须在 14:00 前到达」，跨午夜写「次日」 */}
                {arriveByDeadlineText(stop.arrive_by) !== null && <span className="trip-stops__deadline driver-key">{arriveByDeadlineText(stop.arrive_by)}</span>}
                <a className="link driver-nav" href={mapLink(stop)}>
                  {itineraryCopy("navigateTo", { number: displayStopNumber(index + 1) })}
                </a>
              </li>
            ))}
          </ol>
        )}
        <p className="driver-key">{`${stopsNumbered ? `${(order.waypoints?.length ?? 0) + 2} ` : ""}下车：${dropoffText(order, placeName)}`}</p>
        {orderItineraryText(order.itinerary) !== null && <p>{orderItineraryText(order.itinerary)}</p>}
        {order.pickup_point !== null && (
          <>
            <a className="button button--secondary button--block" href={mapLink(order.pickup_point)}>
              导航到上车点
            </a>
            <p className="field__hint">{`上车点坐标：${order.pickup_point.lat.toFixed(6)}, ${order.pickup_point.lng.toFixed(6)}`}</p>
          </>
        )}
        {order.category === "charter" && order.dropoff !== null && (
          <>
            <a className="link driver-nav" href={mapLink(order.dropoff)}>
              导航到下车点
            </a>
            <p className="field__hint">{`下车点坐标：${order.dropoff.lat.toFixed(6)}, ${order.dropoff.lng.toFixed(6)}`}</p>
          </>
        )}
        <p>{`免费等待：${orderFreeWaitDetail(order.free_wait_minutes, order.free_wait_basis)}，从 ${formatInZone(trip.free_wait.start, zone)} 起${trip.free_wait.end ? `，到 ${formatInZone(trip.free_wait.end, zone)}` : ""}`}</p>
        {trip.vehicle && <p>{`车辆：${trip.vehicle.plate} · ${trip.vehicle.model}`}</p>}
        {trip.dispatchers.map((dispatcher) => (
          <p key={dispatcher.phone}>
            {`调度 ${dispatcher.name}：`}
            <a className="link driver-tel" href={`tel:${dispatcher.phone}`}>
              {dispatcher.phone}
            </a>
          </p>
        ))}
      </Section>

      {next !== undefined && (
        <Section title="下一步" className="driver-section--next">
          {charterCompleting && (
            <>
              <TextField label="实际用了多少分钟" inputMode="numeric" value={actual.minutes} onChange={(event) => setActual((current) => ({ ...current, minutes: event.target.value.trim() }))} />
              <TextField label="实际跑了多少公里" inputMode="numeric" value={actual.km} onChange={(event) => setActual((current) => ({ ...current, km: event.target.value.trim() }))} />
            </>
          )}
          <div className="driver-next-bar" ref={setBar}>
            <Button variant="primary" size="lg" block loading={working} loadingText="提交中…" disabled={fieldsMissing} aria-describedby={describedBy === "" ? undefined : describedBy} onClick={() => act(next.type)}>
              {next.label}
            </Button>
            {fieldsMissing && (
              <p className="field__hint" id="driver-next-fields">
                先填实际用了多少分钟和公里数
              </p>
            )}
            {notYet !== null && <p className="field__hint driver-wait" id="driver-next-hint">{`还没到时间：最早 ${notYet.earliest_local}（${zone} 当地时间）才能点「${next.label}」。行程有变请联系调度。`}</p>}
          </div>
          <p className="field__hint">点按钮时会带上手机的定位（到达时用来核对是否在上车点 300 米内）。</p>
        </Section>
      )}

      {trip.landing !== null && (
        <Section title="航班落地">
          <p>{`现在按「${landingSourceName(trip.landing.source)}」算：${formatInZone(trip.landing.landed_at, zone)}`}</p>
          {landingOpen && (
            <>
              <PhotoButton label={screenId === null ? "① 拍到达屏（必须）" : "① 已拍到达屏，可以重拍"} kind="arrival_screen" disabled={working} onPicked={upload} />
              <TextField label={`② 实际落地时间（${zone} 当地时间）`} type="datetime-local" value={landedAt} onChange={(event) => setLandedAt(event.target.value)} />
              <Button variant="secondary" block loading={working} onClick={submitLanding} disabled={screenId === null || landedAt === ""}>
                提交落地时间（提交后不能改）
              </Button>
            </>
          )}
        </Section>
      )}

      {order.status === "arrived" && (
        <Section title="客人没出现时">
          <p className="field__hint">免费等待内至少联系客人 3 次，在上车点举牌拍照；免费等待结束后申请离开，客服 10 分钟内没有反对就可以提交。</p>
          <Button variant="secondary" block disabled={working} onClick={() => void run(() => driverContact(token, { method: "phone", note: null, file_id: null }))}>
            记一次：打了电话
          </Button>
          <PhotoButton label="记一次：即时通讯（拍截图）" kind="contact_screenshot" disabled={working} onPicked={(kind, file) => void run(async () => { const saved = await uploadDriverFile(token, kind, file); return driverContact(token, { method: "messaging", note: null, file_id: saved.file.id }); })} />
          <PhotoButton label="拍举牌照片" kind="signboard" disabled={working} onPicked={upload} />
          <Button variant="secondary" block disabled={working || !trip.free_wait.ended || trip.fulfilment.leave_requested_at !== null} onClick={() => void run(async () => driverRequestLeave(token, await currentLocation()))}>
            {trip.fulfilment.leave_requested_at === null ? "申请离开" : `已申请离开（${formatInZone(trip.fulfilment.leave_requested_at, zone)}）`}
          </Button>
          <ul className="plain-list driver-checklist">
            {trip.no_show.checklist.map((entry) => (
              <li key={entry.item} className={entry.ok ? "driver-checklist__item driver-checklist__item--ok" : "driver-checklist__item"}>{`${entry.ok ? "✓" : "✗"} ${entry.name ?? entry.item}`}</li>
            ))}
          </ul>
          <Button variant="danger" block disabled={working || !trip.no_show.complete} onClick={() => void run(async () => driverNoShow(token, await currentLocation()))}>
            提交「客人未出现」
          </Button>
        </Section>
      )}

      {trip.no_show.submitted_at !== null && <Alert kind="info">{`已提交「客人未出现」（${formatInZone(trip.no_show.submitted_at, zone)}），等平台审核。`}</Alert>}
      {(trip.contacts.length > 0 || trip.files.length > 0) && (
        <Section title="已记录">
          <ul className="plain-list">
            {trip.contacts.map((contact) => (
              <li key={contact.id}>{`${formatInZone(contact.occurred_at, zone)} ${contact.method === "phone" ? "打了电话" : "即时通讯"}`}</li>
            ))}
            {trip.files.map((file) => (
              <li key={file.id}>{`${formatInZone(file.uploaded_at, zone)} ${file.kind === "arrival_screen" ? "到达屏照片" : file.kind === "signboard" ? "举牌照片" : "联系截图"}`}</li>
            ))}
          </ul>
        </Section>
      )}
      <p className="field__hint driver-footnote">{`链接有效期到 ${formatInZone(trip.link.expires_at, zone)}（${zone}）。`}</p>
    </AuthLayout>
  );
}
