/**
 * 供应商后台「订单」（M3-02，ADR 0027）：订单列表（超时未派车标红、能筛「未派车」「超时未派车」）和订单详情（派车 / 改派、司机链接、履约时间点、落地时间、
 * 照片和联系记录、no-show 的 5 项证据、状态流水）。看：`order.read`；派车、司机链接、回传：`order.dispatch`（管理员、调度）。
 * M3-03（ADR 0029）：详情里另有这一单的取消阶梯和取消结果、客人的改单（24 小时内的改期要确认）、事后加收（提交、撤回、上传票据；`order.extra_charge`）。
 * 页面上没有对外价和加价比例（规则 4：接口里本来就没有），只有结算价。用车有关的时间按服务城市的当地时间显示（设计规范 04 第 4 节）。
 */
import { useConsoleLang } from "../../lib/console-lang-context.tsx";
import { type ConsoleLang, zhEn } from "../../lib/console-lang.ts";
import { CancellationSection, ChangesSection, ExtraChargesSection } from "./OrderMoneySections.tsx";
import { NO_SHOW_ITEM_NAMES, ORDER_STATUSES, type OrderStatus } from "@nozomi/domain";
import { type ReactNode, useEffect, useMemo, useState } from "react";
import { Link, useParams, useSearchParams } from "react-router";
import { ApiError } from "../../api/client.ts";
import {
  type Assignable,
  type AssignmentConflict,
  type DriverLinkEmail,
  type IssuedDriverLink,
  type ListPage,
  type TenantOrder,
  type TenantOrderDetail,
  assignOrder,
  getAssignable,
  getDriverLinkEmail,
  getOrder,
  listOrders,
  reissueDriverLink,
  resendDriverLinkEmail,
  revokeDriverLink,
} from "../../api/dispatch.ts";
import { usePortalSession } from "../../auth/PortalSession.tsx";
import { Alert } from "../../components/Alert.tsx";
import { AppShell, Page } from "../../components/AppShell.tsx";
import { Button } from "../../components/Button.tsx";
import { type Column, DataTable } from "../../components/DataTable.tsx";
import { Dialog } from "../../components/Dialog.tsx";
import { CopyButton, SelectField } from "../../components/FormFields.tsx";
import { Skeleton, StateBlock } from "../../components/States.tsx";
import { StatusBadge, orderStatusBadge } from "../../components/StatusBadge.tsx";
import { useToast } from "../../components/Toast.tsx";
import { OrderAddonsItem } from "../../components/OrderAddons.tsx";
import { OrderAreaPriceItems } from "../../components/OrderAreaPriceItems.tsx";
import { OrderStopsItem } from "../../components/TripStops.tsx";
import { OrderVehicleDetails } from "../../components/VehicleLabelFacts.tsx";
import { listTenantAddons } from "../../api/products.ts";
import { ORDER_LIST_PATH, directionName, driverLinkEmailNotice, driverLinkUrl, orderCategoryText, formatInZone, landingSourceName, moneyText, orderFreeWaitDetail, orderPath, routeText, serviceLocalText } from "../../lib/dispatch-display.ts";
import { failureText } from "../../lib/failure.ts";
import { formatLocalDateTime } from "../../lib/master-display.ts";
import { TENANT_TICKETS_PAGE, newTenantTicketPath } from "../../lib/order-center-display.ts";
import { ORDER_NO_EVENTS_TEXT } from "../../lib/order-money-display.ts";
import { useDocumentTitle } from "../../lib/use-document-title.ts";
import { tenantOrderNotificationsPath } from "../../lib/notification-display.ts";
import { useLoad } from "../../lib/use-load.ts";
import { useTenantCan } from "../../lib/use-master-access.ts";
import { EvidencePhoto } from "./EvidencePhoto.tsx";
import { DECLARABLE, DeclareUnableDialog, TenantRescueSection } from "../rescues/TenantRescuePages.tsx";

/** 落地时间的来源、客人未出现的自查项：英文（M13-04） */
const LANDING_SOURCE_EN = { guest: "customer confirmed “I have landed”", driver: "entered by the driver, with an arrivals board photo", scheduled: "scheduled arrival time" } as const;
const NO_SHOW_ITEM_EN = {
  arrived_on_time_nearby: "Tapped “Arrived” before free waiting began, within 300 m of the pickup point",
  contact_attempts: "At least 3 records of contacting the customer during free waiting",
  signboard_photo: "Photo holding the name sign at the pickup point (with system time)",
  leave_consented: "Tapped “Ask to leave” and support did not object within 10 minutes",
  submitted_in_time: "Submitted within 24 hours after the pickup time",
} as const;

const trailOf = (lang: ConsoleLang) => [{ label: zhEn(lang, "订单", "Orders"), to: ORDER_LIST_PATH }];
const noAccess = (lang: ConsoleLang) => <StateBlock tone="neutral" title={zhEn(lang, "你没有权限查看这里", "You do not have access to this page")} description={zhEn(lang, "需要的话，请联系你们的管理员开通。", "Ask your administrator to give you access if you need it.")} />;

function tableState(status: string): "ready" | "forbidden" | "error" | "loading" {
  return status === "ready" ? "ready" : status === "forbidden" ? "forbidden" : status === "error" ? "error" : "loading";
}

function DispatchCell({ order }: { order: TenantOrder }) {
  const lang = useConsoleLang();
  const { dispatch } = order;
  if (dispatch.driver !== null && dispatch.vehicle !== null) {
    return (
      <span className="table__names">
        <span>{dispatch.driver.name}</span>
        <span className="table__other-names mono">{dispatch.vehicle.plate}</span>
      </span>
    );
  }
  if (order.status !== "confirmed") return <span className="table__muted">—</span>;
  return (
    <span className="table__names">
      {dispatch.overdue ? <StatusBadge tone="danger" label={zhEn(lang, "超时未派车", "Dispatch overdue")} /> : <StatusBadge tone="warning" label={zhEn(lang, "未派车", "Not dispatched")} />}
      <span className="table__other-names">{zhEn(lang, `截止 ${formatInZone(dispatch.due_at, order.timezone)}`, `Due ${formatInZone(dispatch.due_at, order.timezone)}`)}</span>
    </span>
  );
}

export function OrderListPage() {
  const { portal, account } = usePortalSession();
  const lang = useConsoleLang();
  const tx = (zh: string, en: string): string => zhEn(lang, zh, en);
  useDocumentTitle(tx(`订单 · NOZOMI ${portal.name}`, "Orders · NOZOMI Supplier console"));
  const canRead = useTenantCan("order.read");
  const [params, setParams] = useSearchParams();
  const statusParam = params.get("status");
  const status = (ORDER_STATUSES as readonly string[]).includes(statusParam ?? "") ? (statusParam as OrderStatus) : null;
  const dispatchParam = params.get("dispatch");
  const dispatch = dispatchParam === "unassigned" || dispatchParam === "overdue" ? dispatchParam : null;
  const changeOnly = params.get("change") === "pending";
  const key = `orders|${status ?? ""}|${dispatch ?? ""}|${changeOnly ? "change" : ""}`;
  const { state, reload } = useLoad<ListPage<TenantOrder>>(key, canRead ? (t) => listOrders(t, { limit: 100, ...(status ? { status } : {}), ...(dispatch ? { dispatch } : {}), ...(changeOnly ? { change: "pending" as const } : {}) }) : null);
  const overdue = useLoad<ListPage<TenantOrder>>("orders|overdue-count", canRead ? (t) => listOrders(t, { limit: 1, dispatch: "overdue" }) : null);
  const pendingChanges = useLoad<ListPage<TenantOrder>>("orders|change-count", canRead ? (t) => listOrders(t, { limit: 1, change: "pending" }) : null);

  if (account.status === "ready" && !canRead) {
    return (
      <AppShell pageName={tx("订单", "Orders")} trail={[]}>
        <Page title={tx("订单", "Orders")}>{noAccess(lang)}</Page>
      </AppShell>
    );
  }

  const set = (name: string, value: string | null): void => {
    const next = new URLSearchParams(params);
    if (value === null) next.delete(name);
    else next.set(name, value);
    setParams(next, { replace: true });
  };
  const rows = [...(state.data?.items ?? [])].sort((a, b) => Number(b.dispatch.overdue) - Number(a.dispatch.overdue));
  const columns: Column<TenantOrder>[] = [
    {
      key: "no",
      header: tx("订单号", "Order no."),
      cell: (row) => (
        <Link className="link mono" to={orderPath(row.id)}>
          {row.order_no}
        </Link>
      ),
    },
    { key: "time", header: tx("用车时间（当地）", "Pickup time (local)"), cell: (row) => <time dateTime={row.service_time}>{serviceLocalText(row)}</time> },
    { key: "route", header: tx("行程", "Trip"), wrap: true, cell: (row) => <span className="table__names"><span>{`${directionName(row, lang)}${row.flight_no ? ` · ${row.flight_no}` : ""}`}</span><span className="table__other-names">{routeText(row, undefined, lang)}</span></span> },
    { key: "passenger", header: tx("乘客", "Passenger"), cell: (row) => tx(`${row.passenger.name}（${row.passengers} 人）`, `${row.passenger.name} (${row.passengers} pax)`) },
    { key: "dispatch", header: tx("派车", "Dispatch"), cell: (row) => <DispatchCell order={row} /> },
    { key: "status", header: tx("状态", "Status"), cell: (row) => (
        <span className="table__names">
          <StatusBadge {...orderStatusBadge(row.status, lang)} />
          {row.pending_change && <StatusBadge tone="warning" label={tx("修改待确认", "Change pending")} />}
        </span>
      ) },
    { key: "settlement", header: tx("结算价", "Settlement"), align: "end", cell: (row) => moneyText(row.settlement.total) },
  ];
  const overdueCount = overdue.state.data?.total ?? 0;
  const pendingCount = pendingChanges.state.data?.total ?? 0;

  return (
    <AppShell pageName={tx("订单", "Orders")} trail={[]}>
      <Page title={tx("订单", "Orders")}>
        {overdueCount > 0 && dispatch !== "overdue" && (
          <Alert kind="danger">
            <span>{tx(`有 ${overdueCount} 张单过了派车截止时间还没派车。`, `${overdueCount} orders are past the dispatch deadline and still not dispatched.`)}</span>{" "}
            <button type="button" className="link" onClick={() => set("dispatch", "overdue")}>
              {tx("只看这些", "Show only these")}
            </button>
          </Alert>
        )}
        {pendingCount > 0 && !changeOnly && (
          <Alert kind="warning">
            <span>{tx(`有 ${pendingCount} 张单的客人申请了修改，等你处理。确认前原预约仍然有效。`, `${pendingCount} orders have customer change requests waiting for you. The original booking stays valid until you confirm.`)}</span>{" "}
            <button type="button" className="link" onClick={() => set("change", "pending")}>
              {tx("只看这些", "Show only these")}
            </button>
          </Alert>
        )}
        {changeOnly && (
          <Alert kind="info">
            <span>{tx("只看有修改申请的单。", "Showing only orders with change requests.")}</span>{" "}
            <button type="button" className="link" onClick={() => set("change", null)}>
              {tx("看全部", "Show all")}
            </button>
          </Alert>
        )}
        <p className="page-intro">{tx("付款后的订单都在这里，按用车时间排列；过了派车截止时间（用车前 24 小时，付款时已不足 24 小时的是付款后 2 小时）还没派车的排在最前面、标红。", "All paid orders are listed here by pickup time. Orders past the dispatch deadline (24 hours before pickup, or 2 hours after payment if paid less than 24 hours ahead) and not yet dispatched are shown first, in red.")}</p>
        <div className="filter-bar">
          <SelectField inline label={tx("派车", "Dispatch")} value={dispatch ?? "all"} options={[{ value: "all", label: tx("全部", "All") }, { value: "unassigned", label: tx("未派车", "Not dispatched") }, { value: "overdue", label: tx("超时未派车", "Dispatch overdue") }]} onChange={(value) => set("dispatch", value === "all" ? null : value)} />
          <SelectField inline label={tx("状态", "Status")} value={status ?? "all"} options={[{ value: "all", label: tx("全部", "All") }, ...ORDER_STATUSES.filter((value) => value !== "pending_payment").map((value) => ({ value, label: orderStatusBadge(value, lang).label }))]} onChange={(value) => set("status", value === "all" ? null : value)} />
        </div>
        <DataTable label={tx("订单", "Orders")} columns={columns} rows={rows} rowKey={(row) => row.id} state={tableState(state.status)} onRetry={reload} empty={<StateBlock tone="neutral" title={tx("没有符合条件的订单", "No matching orders")} description={tx("客人付款后，订单会自动出现在这里。", "Orders appear here automatically once customers pay.")} />} />
      </Page>
    </AppShell>
  );
}

// ---- 详情 ----

function Detail({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="details__item">
      <dt>{label}</dt>
      <dd>{children}</dd>
    </div>
  );
}

const EMAIL_POLL_MS = 4_000;
const EMAIL_POLL_ROUNDS = 30;

/** 还在等邮件服务器的时候隔一会儿问一次（后台任务每 5 秒发一轮）；有结果或问够了就停。 */
function useDriverLinkEmail(orderId: string, initial: DriverLinkEmail | null): [DriverLinkEmail | null, (next: DriverLinkEmail) => void] {
  const { token } = usePortalSession();
  // 新前端先于新后端上线的那几分钟里应答没有这一项：当作没有状态，不影响派车和复制链接
  const [email, setEmail] = useState<DriverLinkEmail | null>(initial ?? null);
  const [rounds, setRounds] = useState(0);
  useEffect(() => {
    setEmail(initial ?? null);
    setRounds(0);
  }, [initial]);
  const waiting = email?.state === "pending" && rounds < EMAIL_POLL_ROUNDS;
  useEffect(() => {
    if (!waiting) return undefined;
    const timer = setTimeout(() => {
      setRounds((value) => value + 1);
      getDriverLinkEmail(token, orderId).then(
        (result) => setEmail(result.driver_link_email),
        () => undefined,
      );
    }, EMAIL_POLL_MS);
    return () => clearTimeout(timer);
  }, [waiting, rounds, token, orderId]);
  const set = (next: DriverLinkEmail): void => {
    setEmail(next);
    setRounds(0);
  };
  return [email, set];
}

function DriverLinkDialog({ link, email: initialEmail, orderId, onClose }: { link: IssuedDriverLink; email: DriverLinkEmail | null; orderId: string; onClose(): void }) {
  const lang = useConsoleLang();
  const tx = (zh: string, en: string): string => zhEn(lang, zh, en);
  const url = driverLinkUrl(window.location.origin, link.path);
  const [email] = useDriverLinkEmail(orderId, initialEmail);
  const notice = email === null ? null : driverLinkEmailNotice(email, lang);
  const mailed = email?.state === "sent" || (email?.state === "pending" && email.error_code === null);
  return (
    <Dialog
      open
      sealed
      title={tx("司机链接", "Driver link")}
      onClose={onClose}
      footer={
        <Button variant="primary" onClick={onClose}>
          {mailed ? tx("知道了", "Got it") : tx("我已发给司机", "I have sent it to the driver")}
        </Button>
      }
    >
      {notice !== null && <Alert kind={notice.kind}>{notice.text}</Alert>}
      <p>{mailed ? tx("需要的话也可以把下面的链接发给司机（LINE、短信都可以），两条链接都能用。", "You can also send the link below to the driver (by LINE or SMS) if needed; both links work. ") : tx("把这个链接发给司机（LINE、短信都可以）。", "Send this link to the driver (by LINE or SMS). ")}{tx("司机不需要账号，在手机上打开就能看这一单、回传出发 / 到达 / 接到 / 完成。", "The driver needs no account: opening it on a phone shows this order and lets them report departed / arrived / picked up / completed.")}</p>
      <Alert kind="warning">{tx("链接只在这里显示这一次；关掉后看不到了，需要时重新生成（旧的和邮件里的都会作废）。", "The link is shown only this once. After closing, you cannot see it again; generate a new one if needed (the old one and the one in the email will stop working).")}</Alert>
      <div className="field">
        <label className="field__label" htmlFor="driver-link">
          {tx("链接", "Link")}
        </label>
        <div className="field__control field__control--copy">
          <input className="input mono" id="driver-link" readOnly value={url} onFocus={(event) => event.target.select()} />
          <CopyButton text={url} label={tx("复制链接", "Copy link")} />
        </div>
        <p className="field__hint">{tx(`有效期到 ${formatLocalDateTime(link.expires_at)}（用车结束后 24 小时）`, `Valid until ${formatLocalDateTime(link.expires_at)} (24 hours after the ride ends)`)}</p>
      </div>
    </Dialog>
  );
}

/** 订单详情里这一行：最新的发送状态和「重发邮件」。连点保护：发送中按钮不能点，后端还有限速。 */
function DriverLinkEmailRow({ orderId, initial, canResend, onResent }: { orderId: string; initial: DriverLinkEmail; canResend: boolean; onResent(): void }) {
  const lang = useConsoleLang();
  const tx = (zh: string, en: string): string => zhEn(lang, zh, en);
  const { token, handleAuthFailure } = usePortalSession();
  const toast = useToast();
  const [email, setEmail] = useDriverLinkEmail(orderId, initial);
  const [working, setWorking] = useState(false);
  if (email === null) return null;
  const notice = driverLinkEmailNotice(email, lang);
  const resend = async (): Promise<void> => {
    setWorking(true);
    try {
      setEmail((await resendDriverLinkEmail(token, orderId)).driver_link_email);
      toast(tx("已排队重发，现有的链接不受影响", "Queued for resending. The current link still works."));
      onResent();
    } catch (err) {
      if (handleAuthFailure(err)) return;
      if (err instanceof ApiError && err.code === "RATE_LIMITED") {
        const seconds = err.details["retry_after_seconds"];
        toast(lang === "en" ? `Too many requests. Try again in ${typeof seconds === "number" ? `${seconds} seconds` : "a moment"}.` : `发得太频繁了，请过 ${typeof seconds === "number" ? seconds : "一会儿"} 秒再试`);
      } else toast(failureText(err, "重发邮件", lang));
    } finally {
      setWorking(false);
    }
  };
  return (
    <>
      <Alert kind={notice.kind}>{notice.text}</Alert>
      {canResend && email.can_resend && (
        <div className="form__actions">
          <Button variant="secondary" size="sm" loading={working} loadingText={tx("排队中…", "Queuing…")} onClick={() => void resend()}>
            {tx("重发邮件", "Resend email")}
          </Button>
        </div>
      )}
    </>
  );
}

function conflictText(conflicts: readonly AssignmentConflict[], lang: ConsoleLang = "zh"): string {
  if (lang === "en") return conflicts.map((conflict) => `${conflict.resource === "driver" ? "the driver" : "the vehicle"} is on order ${conflict.order_no}`).join("; ");
  return conflicts.map((conflict) => `${conflict.resource === "driver" ? "司机" : "车辆"}在 ${conflict.order_no} 那一单`).join("；");
}

function AssignDialog({ order, onClose, onAssigned }: { order: TenantOrder; onClose(): void; onAssigned(result: { order: TenantOrder; link: IssuedDriverLink | null; email: DriverLinkEmail | null }): void }) {
  const lang = useConsoleLang();
  const tx = (zh: string, en: string): string => zhEn(lang, zh, en);
  const { token, handleAuthFailure } = usePortalSession();
  const { state } = useLoad<Assignable>(`assignable|${order.id}|${order.version}`, (t) => getAssignable(t, order.id));
  const [driverId, setDriverId] = useState(order.dispatch.driver?.id ?? "");
  const [vehicleId, setVehicleId] = useState(order.dispatch.vehicle?.id ?? "");
  const [problem, setProblem] = useState<string | null>(null);
  const [confirming, setConfirming] = useState<AssignmentConflict[] | null>(null);
  const [working, setWorking] = useState(false);
  const data = state.data;
  const driver = data?.drivers.find((entry) => entry.driver.id === driverId) ?? null;
  const vehicle = data?.vehicles.find((entry) => entry.vehicle.id === vehicleId) ?? null;
  const warnings = [...(driver?.conflicts ?? []), ...(vehicle?.conflicts ?? [])];

  const submit = async (confirmConflicts: boolean): Promise<void> => {
    if (driverId === "" || vehicleId === "") {
      setProblem(tx("请选择司机和车辆", "Choose a driver and a vehicle"));
      return;
    }
    setWorking(true);
    setProblem(null);
    try {
      const result = await assignOrder(token, order.id, order.version, { driver_id: driverId, vehicle_id: vehicleId, confirm_conflicts: confirmConflicts });
      onAssigned({ order: result.order, link: result.driver_link, email: result.driver_link_email });
    } catch (err) {
      if (handleAuthFailure(err)) return;
      if (err instanceof ApiError && err.code === "ASSIGNMENT_CONFLICT") setConfirming((err.details["conflicts"] as AssignmentConflict[] | undefined) ?? []);
      else if (err instanceof ApiError && err.code === "ASSIGNMENT_MISMATCH") setProblem(lang === "en" ? "This driver or vehicle cannot take this order (check their status, vehicle class and seats)." : ((err.details["issues"] as { message: string }[] | undefined) ?? []).map((issue) => issue.message).join("；"));
      else if (err instanceof ApiError && err.code === "VERSION_CONFLICT") setProblem(tx("这张单刚被别人派过或改过，请关掉后刷新再派。", "Someone else just dispatched or changed this order. Close this, refresh and try again."));
      else if (err instanceof ApiError && err.code === "ORDER_STATE_INVALID") setProblem(tx("这张单现在的状态不能派车或改派（司机已到达上车点之后不能改派）。", "This order cannot be dispatched or reassigned in its current status (no reassignment after the driver has arrived)."));
      else setProblem(failureText(err, "派车", lang));
    } finally {
      setWorking(false);
    }
  };

  const optionLabel = (name: string, entry: { assignable: boolean; issues: { message: string }[]; conflicts: AssignmentConflict[] }): string =>
    lang === "en"
      ? `${name}${entry.assignable ? "" : " (cannot assign)"}${entry.conflicts.length > 0 ? " (has another order at this time)" : ""}`
      : `${name}${entry.assignable ? "" : `（不能派：${entry.issues.map((issue) => issue.message).join("、")}）`}${entry.conflicts.length > 0 ? "（同一时段有别的单）" : ""}`;

  return (
    <Dialog
      open
      title={order.dispatch.driver === null ? tx("派车", "Dispatch") : tx("改派", "Reassign")}
      subtitle={order.order_no}
      size="form"
      busy={working}
      dismissOnBackdrop={false}
      onClose={onClose}
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={working}>
            {tx("取消", "Cancel")}
          </Button>
          {confirming === null ? (
            <Button variant="primary" loading={working} loadingText={tx("派车中…", "Dispatching…")} onClick={() => void submit(false)} disabled={state.status !== "ready"}>
              {tx("确定派车", "Dispatch")}
            </Button>
          ) : (
            <Button variant="primary" loading={working} loadingText={tx("派车中…", "Dispatching…")} onClick={() => void submit(true)}>
              {tx("仍然派车", "Dispatch anyway")}
            </Button>
          )}
        </>
      }
    >
      {state.status === "loading" && <p className="table__muted">{tx("正在取可派的司机和车辆…", "Loading available drivers and vehicles…")}</p>}
      {state.status === "error" && <Alert kind="danger">{tx("可派的司机和车辆没取到，请关掉后重试。", "Could not load available drivers and vehicles. Close this and try again.")}</Alert>}
      {problem !== null && <Alert kind="danger">{problem}</Alert>}
      {confirming !== null && <Alert kind="warning">{tx(`同一时段已有别的单：${conflictText(confirming)}。确认没问题就点「仍然派车」。`, `There is another order at the same time: ${conflictText(confirming, lang)}. If that is fine, click “Dispatch anyway”.`)}</Alert>}
      {data !== null && data !== undefined && (
        <div className="form">
          {data.drivers.length === 0 && <Alert kind="info">{tx("还没有在职的司机，请先到「车队 → 司机」登记。", "No active drivers yet. Add one under Fleet → Drivers first.")}</Alert>}
          {data.vehicles.length === 0 && <Alert kind="info">{tx("还没有可用的车辆，请先到「车队 → 车辆」登记。", "No available vehicles yet. Add one under Fleet → Vehicles first.")}</Alert>}
          <SelectField label={tx("司机", "Driver")} value={driverId} options={[{ value: "", label: tx("请选择", "Choose") }, ...data.drivers.map((entry) => ({ value: entry.driver.id, label: optionLabel(lang === "en" ? `${entry.driver.name} (${entry.driver.languages.join("/")})` : `${entry.driver.name}（${entry.driver.languages.join("/")}）`, entry) }))]} onChange={(value) => { setDriverId(value); setConfirming(null); }} />
          <SelectField label={tx("车辆", "Vehicle")} value={vehicleId} options={[{ value: "", label: tx("请选择", "Choose") }, ...data.vehicles.map((entry) => ({ value: entry.vehicle.id, label: optionLabel(`${entry.vehicle.plate} · ${entry.vehicle.model}`, entry) }))]} onChange={(value) => { setVehicleId(value); setConfirming(null); }} />
          {warnings.length > 0 && confirming === null && <p className="field__hint field__hint--warning">{tx(`提示：${conflictText(warnings)}，时间有重叠。`, `Note: ${conflictText(warnings, lang)}; the times overlap.`)}</p>}
          <p className="field__hint">{tx("只能派同级或更高级的车型组（升级不加价）；派车后旧的司机链接（包括邮件里的）作废，会给新司机生成一个。", "You can only assign the same or a higher vehicle class (upgrades are free). After dispatching, the old driver link (including the one in the email) stops working and a new one is generated for the new driver.")}</p>
        </div>
      )}
    </Dialog>
  );
}

export function OrderDetailPage() {
  const { id = "" } = useParams();
  const { portal, account, token, handleAuthFailure } = usePortalSession();
  const canRead = useTenantCan("order.read");
  const canDispatch = useTenantCan("order.dispatch");
  const canExtraCharge = useTenantCan("order.extra_charge");
  const canSeeTickets = useTenantCan("ticket.read");
  const canSeeNotifications = useTenantCan("notification.read");
  const canManageTickets = useTenantCan("ticket.manage");
  const toast = useToast();
  const { state, reload } = useLoad<TenantOrderDetail>(`order|${id}`, canRead ? (t) => getOrder(t, id) : null);
  const [assigning, setAssigning] = useState(false);
  const [declaring, setDeclaring] = useState(false);
  const [link, setLink] = useState<{ link: IssuedDriverLink; email: DriverLinkEmail | null } | null>(null);
  const detail = state.data;
  const lang = useConsoleLang();
  const tx = (zh: string, en: string): string => zhEn(lang, zh, en);
  useDocumentTitle(tx(`${detail?.order.order_no ?? "订单"} · NOZOMI ${portal.name}`, `${detail?.order.order_no ?? "Order"} · NOZOMI Supplier console`));
  const timeZone = detail?.order.timezone ?? "UTC";
  const checklist = useMemo(() => detail?.records.no_show_claim?.checklist ?? [], [detail]);

  const shell = (content: ReactNode, title = tx("订单详情", "Order details")): ReactNode => (
    <AppShell pageName={title} trail={trailOf(lang)}>
      <Page title={title}>{content}</Page>
    </AppShell>
  );
  if (account.status === "ready" && !canRead) return shell(noAccess(lang));
  if (state.status === "not-found") return shell(<StateBlock tone="neutral" title={tx("订单不存在", "Order not found")} description={tx("可能是链接写错了，或这张单不属于你们。", "The link may be wrong, or this order does not belong to you.")} />);
  if (state.status === "error" && detail === null) return shell(<StateBlock tone="danger" title={tx("订单没取到", "Could not load the order")} description={tx("请检查网络后刷新。", "Check your network and refresh.")} />);
  if (detail === null || detail === undefined) return shell(<Skeleton lines={["medium", "long", "long", "short"]} />);
  const { order, records, events } = detail;
  const at = (iso: string | null): ReactNode => (iso === null ? "—" : <time dateTime={iso}>{formatInZone(iso, timeZone)}</time>);
  const linkActions = order.dispatch.driver !== null && canDispatch;

  const reissue = async (): Promise<void> => {
    try {
      const issued = await reissueDriverLink(token, order.id);
      setLink({ link: issued.driver_link, email: issued.driver_link_email });
      reload();
    } catch (err) {
      if (!handleAuthFailure(err)) toast(failureText(err, "生成链接", lang));
    }
  };
  const revoke = async (): Promise<void> => {
    try {
      await revokeDriverLink(token, order.id);
      toast(tx("已吊销司机链接", "Driver link revoked"));
      reload();
    } catch (err) {
      if (!handleAuthFailure(err)) toast(failureText(err, "吊销", lang));
    }
  };
  const assignable = canDispatch && ["confirmed", "assigned", "departed"].includes(order.status);

  return shell(
    <>
      {order.status === "rescue_pending" && <Alert kind="danger">{tx("这一单已进入救援改派：平台正在安排别的供应商，你们不能再派车或回传。", "This order is in rescue reassignment: the platform is arranging another supplier, so you can no longer dispatch or report on it.")}</Alert>}
      {order.status === "rescued" && <Alert kind="info">{tx("这一单已转给救援供应商，只能查看。违约金和差价见下面的「救援改派」。", "This order has moved to a rescue supplier and is view-only. See “Rescue reassignment” below for penalties and price differences.")}</Alert>}
      {order.dispatch.overdue && <Alert kind="danger">{tx(`已过派车截止时间（${formatInZone(order.dispatch.due_at, timeZone)}）还没派车。用车前 6 小时（${formatInZone(order.dispatch.escalation_at, timeZone)}）仍未派车会进入救援改派。`, `Past the dispatch deadline (${formatInZone(order.dispatch.due_at, timeZone)}) and still not dispatched. If it is still not dispatched 6 hours before pickup (${formatInZone(order.dispatch.escalation_at, timeZone)}), it goes to rescue reassignment.`)}</Alert>}
      <section className="card">
        <div className="card__title-row">
          <h2 className="card__title">{tx("行程", "Trip")}</h2>
          <StatusBadge {...orderStatusBadge(order.status, lang)} />
        </div>
        <dl className="details">
          <Detail label={tx("订单号", "Order no.")}><span className="mono">{order.order_no}</span></Detail>
          <Detail label={tx(`用车时间（当地，${order.timezone}）`, `Pickup time (local, ${order.timezone})`)}><time dateTime={order.service_time}>{serviceLocalText(order)}</time></Detail>
          <Detail label={tx("品类", "Type")}>{orderCategoryText(order, lang)}</Detail>
          <Detail label={tx("行程", "Trip")}>{routeText(order, undefined, lang)}</Detail>
          <OrderStopsItem order={order} />
          {order.flight_no && <Detail label={tx("航班号", "Flight no.")}><span className="mono">{order.flight_no}</span></Detail>}
          <OrderVehicleDetails group={detail.vehicle_group} />
          <OrderAreaPriceItems audience="tenant" pricingRoute={detail.pricing_route} distance={order.settlement.distance} areaSurcharge={detail.area_surcharge} pricingBasis={detail.pricing_basis} mileage={detail.mileage} itinerary={order.settlement.itinerary} />
          <OrderAddonsItem addons={order.addons} cacheKey="tenant-addons-catalog" load={listTenantAddons} />
          <Detail label={order.rider?.name != null ? tx("联系人（预订人）", "Contact (booker)") : tx("乘客", "Passenger")}>{tx(`${order.passenger.name} · ${order.passenger.phone} · ${order.passengers} 人 ${order.luggage} 件行李`, `${order.passenger.name} · ${order.passenger.phone} · ${order.passengers} pax, ${order.luggage} bags`)}</Detail>
          {order.rider?.name != null && <Detail label={tx("乘车人", "Rider")}>{order.rider.phone === null ? order.rider.name : `${order.rider.name} · ${order.rider.phone}`}</Detail>}
          {order.rider?.sign_name != null && <Detail label={tx("举牌姓名", "Name on sign")}>{order.rider.sign_name}</Detail>}
          {order.messaging && <Detail label={tx("即时通讯", "Messaging")}>{tx(`${order.messaging.app}：${order.messaging.handle}`, `${order.messaging.app}: ${order.messaging.handle}`)}</Detail>}
          {order.notes && <Detail label={tx("备注", "Notes")}>{order.notes}</Detail>}
          <Detail label={tx("免费等待", "Free waiting")}>{orderFreeWaitDetail(order.free_wait_minutes, order.free_wait_basis, lang)}</Detail>
          <Detail label={tx("结算价", "Settlement")}><span className="price price--sm"><span className="price__amount">{moneyText(order.settlement.total)}</span></span></Detail>
        </dl>
        {canDispatch && DECLARABLE.includes(order.status) && (
          <div className="form__actions">
            <Button variant="text" onClick={() => setDeclaring(true)}>
              {tx("声明无法履约", "Declare unable to fulfil")}
            </Button>
          </div>
        )}
      </section>

      <section className="card">
        <div className="card__title-row">
          <h2 className="card__title">{tx("派车", "Dispatch")}</h2>
          {assignable && (
            <Button variant={order.dispatch.driver === null ? "primary" : "secondary"} onClick={() => setAssigning(true)}>
              {order.dispatch.driver === null ? tx("派车", "Dispatch") : tx("改派", "Reassign")}
            </Button>
          )}
        </div>
        <dl className="details">
          <Detail label={tx("派车截止", "Dispatch deadline")}>{at(order.dispatch.due_at)}</Detail>
          <Detail label={tx("司机", "Driver")}>{order.dispatch.driver === null ? tx("未派", "Not assigned") : `${order.dispatch.driver.name} · ${order.dispatch.driver.phone}`}</Detail>
          <Detail label={tx("车辆", "Vehicle")}>{order.dispatch.vehicle === null ? tx("未派", "Not assigned") : `${order.dispatch.vehicle.plate} · ${order.dispatch.vehicle.model}${order.dispatch.vehicle.is_new ? tx("（新车）", " (new vehicle)") : ""}`}</Detail>
          <Detail label={tx("司机链接", "Driver link")}>
            {records.driver_link === null ? (
              tx("没有有效的链接", "No valid link")
            ) : (
              <span>{lang === "en" ? `${records.driver_link.status === "active" ? "Valid" : "Expired"}, until ${formatLocalDateTime(records.driver_link.expires_at)}${records.driver_link.last_used_at ? `; last opened by the driver ${formatLocalDateTime(records.driver_link.last_used_at)}` : "; not opened by the driver yet"}` : `${records.driver_link.status === "active" ? "有效" : "已过期"}，到 ${formatLocalDateTime(records.driver_link.expires_at)}${records.driver_link.last_used_at ? `；司机最近打开 ${formatLocalDateTime(records.driver_link.last_used_at)}` : "；司机还没打开过"}`}</span>
            )}
          </Detail>
        </dl>
        {order.dispatch.driver !== null && <DriverLinkEmailRow orderId={order.id} initial={detail.driver_link_email} canResend={canDispatch} onResent={reload} />}
        {linkActions && (
          <div className="form__actions">
            <Button variant="secondary" size="sm" onClick={() => void reissue()}>
              {tx("重新生成司机链接", "Generate a new driver link")}
            </Button>
            {records.driver_link !== null && (
              <Button variant="text" size="sm" onClick={() => void revoke()}>
                {tx("吊销链接", "Revoke link")}
              </Button>
            )}
          </div>
        )}
      </section>

      <section className="card">
        <h2 className="card__title">{tx("履约（当地时间）", "Fulfilment (local time)")}</h2>
        <dl className="details">
          <Detail label={tx("司机出发", "Driver departed")}>{at(order.fulfilment.departed_at)}</Detail>
          <Detail label={tx("到达上车点", "Arrived at pickup")}>
            {at(order.fulfilment.arrived_at)}
            {order.fulfilment.arrival_distance_m !== null && (lang === "en" ? ` (${order.fulfilment.arrival_distance_m} m from the pickup point${order.fulfilment.arrival_within_range ? "" : ", more than 300 m"})` : `（距上车点 ${order.fulfilment.arrival_distance_m} 米${order.fulfilment.arrival_within_range ? "" : "，超过 300 米"}）`)}
          </Detail>
          <Detail label={tx("接到客人", "Picked up")}>{at(order.fulfilment.picked_up_at)}</Detail>
          <Detail label={tx("完成", "Completed")}>{at(order.fulfilment.completed_at)}{order.fulfilment.actual_minutes !== null && (lang === "en" ? ` (actual ${order.fulfilment.actual_minutes} min, ${order.fulfilment.actual_km ?? "—"} km)` : `（实际 ${order.fulfilment.actual_minutes} 分钟、${order.fulfilment.actual_km ?? "—"} 公里）`)}</Detail>
          {order.fulfilment.leave_requested_at && <Detail label={tx("申请离开", "Asked to leave")}>{at(order.fulfilment.leave_requested_at)}</Detail>}
        </dl>
      </section>

      {order.landing !== null && (
        <section className="card">
          <h2 className="card__title">{tx("落地时间（当地时间）", "Landing time (local time)")}</h2>
          <dl className="details">
            <Detail label={tx("实际落地", "Actual landing")}>{at(order.landing.landed_at)}{lang === "en" ? ` (${LANDING_SOURCE_EN[order.landing.source]})` : `（${landingSourceName(order.landing.source)}）`}</Detail>
            <Detail label={tx("计划到达", "Scheduled arrival")}>{at(order.landing.scheduled_at)}</Detail>
            <Detail label={tx("客人确认", "Confirmed by customer")}>{at(order.landing.guest_reported_at)}</Detail>
            <Detail label={tx("司机填写", "Entered by driver")}>{at(order.landing.driver_reported_at)}</Detail>
            <Detail label={tx("延误", "Delay")}>{order.landing.delay_minutes === 0 ? tx("没有延误", "No delay") : lang === "en" ? `${order.landing.delay_minutes} minutes${order.landing.within_delay_allowance ? " (within 6 hours: pickup moves later at no extra charge)" : " (more than 6 hours)"}` : `${order.landing.delay_minutes} 分钟${order.landing.within_delay_allowance ? "（6 小时内，顺延接机、不加收）" : "（超过 6 小时）"}`}</Detail>
          </dl>
          <p className="field__hint">{tx("取证规则：客人点「我已落地」优先；没有则取司机填写的（必须拍到达屏）；都没有取计划到达时间。两边都有、不一致时取较晚者。提交后不能改。", "How it is decided: the customer’s “I have landed” comes first; otherwise the driver’s entry (with a photo of the arrivals board); otherwise the scheduled arrival. If both exist and differ, the later one is used. It cannot be changed once submitted.")}</p>
        </section>
      )}

      {(records.files.length > 0 || records.contacts.length > 0 || records.no_show_claim !== null) && (
        <section className="card">
          <h2 className="card__title">{tx("证据", "Evidence")}</h2>
          {records.files.length > 0 && (
            <div className="evidence-grid">
              {records.files.map((file) => (
                <EvidencePhoto key={file.id} orderId={order.id} file={file} timeZone={timeZone} />
              ))}
            </div>
          )}
          {records.contacts.length > 0 && (
            <ul className="plain-list">
              {records.contacts.map((contact) => (
                <li key={contact.id}>{`${formatInZone(contact.occurred_at, timeZone)} ${contact.method === "phone" ? tx("打电话", "Phone call") : tx("即时通讯", "Messaging")}${contact.note ? `${tx("：", ": ")}${contact.note}` : ""}`}</li>
              ))}
            </ul>
          )}
          {records.no_show_claim !== null && (
            <>
              <h3 className="card__subtitle">{tx(`客人未出现：${formatInZone(records.no_show_claim.submitted_at, timeZone)} 提交，等平台审核`, `Customer no-show: submitted ${formatInZone(records.no_show_claim.submitted_at, timeZone)}, awaiting platform review`)}</h3>
              <ul className="plain-list">
                {checklist.map((entry) => (
                  <li key={entry.item}>{`${entry.ok ? "✓" : "✗"} ${lang === "en" ? NO_SHOW_ITEM_EN[entry.item] : NO_SHOW_ITEM_NAMES[entry.item]}`}</li>
                ))}
              </ul>
            </>
          )}
        </section>
      )}

      {order.pending_change && <Alert kind="warning">{tx("修改待确认：客人申请了修改，确认前原预约仍然有效。请到下面的「修改记录」处理。", "Change pending: the customer asked for a change. The original booking stays valid until you confirm. Handle it under “Change history” below.")}</Alert>}
      <TenantRescueSection rescue={detail.rescue} />
      <ChangesSection order={order} changes={detail.changes} canDecide={canDispatch} driverEmailState={detail.driver_link_email?.state ?? null} onChanged={reload} />
      <ExtraChargesSection order={order} charges={detail.extra_charges} canSubmit={canExtraCharge} onChanged={reload} />
      <CancellationSection order={order} />

      {canSeeNotifications && (
        <section className="card" aria-labelledby="order-notifications">
          <h2 className="card__title" id="order-notifications">
            {tx("通知", "Notifications")}
          </h2>
          <div className="action-row">
            <Link className="link" to={tenantOrderNotificationsPath(order.id)}>
              {tx("看这一单发给我们的通知", "See notifications sent to us about this order")}
            </Link>
          </div>
        </section>
      )}

      {canSeeTickets && (
        <section className="card" aria-labelledby="order-tickets">
          <h2 className="card__title" id="order-tickets">
            {tx("工单", "Tickets")}
          </h2>
          <p>{tx("客人投诉、no-show 审核等和这一单有关的工单；平台征求你们意见时要在 24 小时内回复。", "Tickets about this order, such as complaints and no-show reviews. When the platform asks for your view, reply within 24 hours.")}</p>
          <div className="action-row">
            <Link className="link" to={`${TENANT_TICKETS_PAGE}?order=${encodeURIComponent(order.id)}&status=all`}>
              {tx("看这一单的工单", "See tickets for this order")}
            </Link>
            {canManageTickets && (
              <Link className="link" to={newTenantTicketPath({ order: order.id })}>
                {tx("就这一单发起工单（失物招领、其他）", "Open a ticket about this order (lost and found, other)")}
              </Link>
            )}
          </div>
        </section>
      )}

      <section className="card">
        <h2 className="card__title">{tx("状态流水", "Status history")}</h2>
        {events.length === 0 && <p className="table__muted">{ORDER_NO_EVENTS_TEXT}</p>}
        <ul className="plain-list">
          {events.map((event, index) => (
            <li key={`${event.occurred_at}-${index}`}>
              <time dateTime={event.occurred_at}>{formatLocalDateTime(event.occurred_at)}</time>
              {` ${event.from_status === null ? "" : `${orderStatusBadge(event.from_status, lang).label} → `}${orderStatusBadge(event.to_status, lang).label}`}
              {event.source === "platform_proxy" && (
                <>
                  {" "}
                  <span className="tag">{tx("平台代传", "Reported by platform")}</span>
                  <span className="table__muted">{tx(` 系统记录 ${event.recorded_at === null ? "—" : formatLocalDateTime(event.recorded_at)}`, ` recorded ${event.recorded_at === null ? "—" : formatLocalDateTime(event.recorded_at)}`)}</span>
                </>
              )}
            </li>
          ))}
        </ul>
        <p className="field__hint">{tx("这一栏的时间按你的本地时区显示。", "Times in this section are shown in your local time zone.")}</p>
      </section>

      {assigning && (
        <AssignDialog
          order={order}
          onClose={() => setAssigning(false)}
          onAssigned={(result) => {
            setAssigning(false);
            toast(order.dispatch.driver === null ? tx("已派车", "Dispatched") : tx("已改派", "Reassigned"));
            if (result.link !== null) setLink({ link: result.link, email: result.email });
            reload();
          }}
        />
      )}
      {link !== null && <DriverLinkDialog link={link.link} email={link.email} orderId={order.id} onClose={() => setLink(null)} />}
      {declaring && (
        <DeclareUnableDialog
          order={order}
          onClose={() => setDeclaring(false)}
          onDone={(text) => {
            setDeclaring(false);
            toast(text);
            reload();
          }}
        />
      )}
    </>,
    tx(`订单 ${order.order_no}`, `Order ${order.order_no}`),
  );
}
