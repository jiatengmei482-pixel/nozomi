/**
 * 通知中心（M4-08，ADR 0049）。
 * - 运营后台「通知记录」：状态、失败原因、手动重试（`notification.retry`：运营、客服）；邮件没配置时页面顶上说清楚。收件人打码，没有正文和令牌。
 * - 运营后台「通知模板」：按事件 × 接收方 × 语言 × 通道只读展示（模板是代码常量）。
 * - 供应商后台「设置 → 通知」：发给自己这家的记录、免打扰时段（改：`notification.manage`，管理员）。
 */
import { useConsoleLang } from "../../lib/console-lang-context.tsx";
import { type ConsoleLang, zhEn } from "../../lib/console-lang.ts";
import { DRIVER_LINK_DELIVERY_MODES, DRIVER_LINK_DELIVERY_NAMES, type DriverLinkDeliveryMode, NOTIFICATION_AUDIENCES, NOTIFICATION_EVENTS, NOTIFICATION_STATUSES, type NotificationAudience, type NotificationEvent, type NotificationStatus, NOTIFICATION_STATUS_NAMES, quietHoursIssue } from "@nozomi/domain";
import { type FormEvent, type ReactNode, useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router";
import { ApiError } from "../../api/client.ts";
import {
  type NotificationRow,
  type NotificationSettings,
  type NotificationTemplateRow,
  getNotificationSettings,
  listNotificationTemplates,
  listPlatformNotifications,
  listTenantNotifications,
  retryNotification,
  saveNotificationSettings,
} from "../../api/notifications.ts";
import { usePortalSession } from "../../auth/PortalSession.tsx";
import { Alert } from "../../components/Alert.tsx";
import { AppShell, Page } from "../../components/AppShell.tsx";
import { Button } from "../../components/Button.tsx";
import { type Column, DataTable } from "../../components/DataTable.tsx";
import { SelectField } from "../../components/FormFields.tsx";
import { StateBlock } from "../../components/States.tsx";
import { type BadgeSpec, StatusBadge } from "../../components/StatusBadge.tsx";
import { TextField } from "../../components/TextField.tsx";
import { useToast } from "../../components/Toast.tsx";
import { orderPath } from "../../lib/dispatch-display.ts";
import { failureText } from "../../lib/failure.ts";
import { formatLocalDateTime } from "../../lib/master-display.ts";
import { NOTIFICATION_STATUS_NAMES_EN, PLATFORM_NOTIFICATIONS_PATH, PLATFORM_NOTIFICATION_TEMPLATES_PATH, notificationAudienceName, notificationErrorText, notificationEventName, notificationLocaleName } from "../../lib/notification-display.ts";
import { platformOrderPath } from "../../lib/order-money-display.ts";
import { useDocumentTitle } from "../../lib/use-document-title.ts";
import { useLoad } from "../../lib/use-load.ts";
import { usePlatformCan, useTenantCan } from "../../lib/use-master-access.ts";

const NO_ACCESS = <StateBlock tone="neutral" title="你没有权限查看这里" description="需要的话，请联系你们的管理员开通。" />;
const PAGE_SIZE = 100;

const STATUS_BADGES: Readonly<Record<NotificationStatus, BadgeSpec>> = {
  pending: { tone: "info", label: NOTIFICATION_STATUS_NAMES.pending },
  sending: { tone: "info", label: NOTIFICATION_STATUS_NAMES.sending },
  sent: { tone: "success", label: NOTIFICATION_STATUS_NAMES.sent },
  failed: { tone: "danger", label: NOTIFICATION_STATUS_NAMES.failed },
  expired: { tone: "neutral", label: NOTIFICATION_STATUS_NAMES.expired },
};

function tableState(status: string): "ready" | "forbidden" | "error" | "loading" {
  return status === "ready" ? "ready" : status === "forbidden" ? "forbidden" : status === "error" ? "error" : "loading";
}

const oneOf = <T extends string>(values: readonly T[], value: string | null): T | null => (values as readonly string[]).includes(value ?? "") ? (value as T) : null;

function columns(extra: { orderLink: (id: string) => string; audience: boolean; retry?: (row: NotificationRow) => ReactNode; lang?: ConsoleLang }): Column<NotificationRow>[] {
  const lang = extra.lang ?? "zh";
  const tx = (zh: string, en: string): string => zhEn(lang, zh, en);
  return [
    { key: "time", header: tx("时间", "Time"), cell: (row) => <time dateTime={row.created_at}>{formatLocalDateTime(row.created_at)}</time> },
    { key: "event", header: tx("事件", "Event"), wrap: true, cell: (row) => notificationEventName(row.event, lang) },
    ...(extra.audience ? [{ key: "audience", header: "接收方", cell: (row: NotificationRow) => notificationAudienceName(row.audience) }] : []),
    { key: "recipient", header: tx("收件人", "Recipient"), wrap: true, cell: (row) => <span className="mono">{row.recipient}</span> },
    { key: "order", header: tx("订单", "Order"), cell: (row) => (row.order === null ? <span className="table__muted">—</span> : <Link className="link mono" to={extra.orderLink(row.order.id)}>{row.order.order_no ?? row.order.id.slice(0, 8)}</Link>) },
    { key: "status", header: tx("状态", "Status"), cell: (row) => <StatusBadge tone={STATUS_BADGES[row.status].tone} label={lang === "en" ? (NOTIFICATION_STATUS_NAMES_EN[row.status] ?? row.status) : STATUS_BADGES[row.status].label} /> },
    { key: "attempts", header: tx("尝试", "Attempts"), align: "end", cell: (row) => row.attempts },
    {
      key: "detail",
      header: tx("说明", "Details"),
      wrap: true,
      cell: (row) => (
        <span className="table__names">
          <span>{row.status === "sent" && row.sent_at !== null ? tx(`${formatLocalDateTime(row.sent_at)} 邮件服务器已接收`, `${formatLocalDateTime(row.sent_at)} accepted by the mail server`) : (notificationErrorText(row.last_error, lang) ?? "—")}</span>
          {row.status === "pending" && row.next_attempt_at !== null && row.last_error !== null && row.last_error.code !== "NOT_CONFIGURED" && <span className="table__other-names">{tx(`下次发送 ${formatLocalDateTime(row.next_attempt_at)}`, `Next attempt ${formatLocalDateTime(row.next_attempt_at)}`)}</span>}
          {row.status === "pending" && <span className="table__other-names">{tx(`过了 ${formatLocalDateTime(row.expires_at)} 不再发送`, `Not sent after ${formatLocalDateTime(row.expires_at)}`)}</span>}
        </span>
      ),
    },
    ...(extra.retry ? [{ key: "actions", header: tx("操作", "Actions"), cell: (row: NotificationRow) => extra.retry?.(row) }] : []),
  ];
}

const NO_ACCESS_EN = { title: "You do not have access to this page", description: "Ask your administrator to give you access if you need it." };

export function PlatformNotificationsPage() {
  const { portal, account, token, handleAuthFailure } = usePortalSession();
  useDocumentTitle(`通知记录 · NOZOMI ${portal.name}`);
  const canRead = usePlatformCan("notification.read");
  const canRetry = usePlatformCan("notification.retry");
  const toast = useToast();
  const [params, setParams] = useSearchParams();
  const statusParam = params.get("status");
  const status: NotificationStatus | "all" = statusParam === "all" || statusParam === null ? "all" : (oneOf(NOTIFICATION_STATUSES, statusParam) ?? "all");
  const event = oneOf(NOTIFICATION_EVENTS, params.get("event"));
  const audience = oneOf(NOTIFICATION_AUDIENCES, params.get("audience"));
  const orderId = params.get("order");
  const orderNo = params.get("order_no") ?? "";
  const [orderNoDraft, setOrderNoDraft] = useState(orderNo);
  useEffect(() => setOrderNoDraft(orderNo), [orderNo]);
  const key = `platform-notifications|${status}|${event}|${audience}|${orderId}|${orderNo}`;
  const { state, reload } = useLoad(key, canRead ? (t) => listPlatformNotifications(t, { limit: PAGE_SIZE, ...(status === "all" ? {} : { status }), ...(event === null ? {} : { event }), ...(audience === null ? {} : { audience }), ...(orderId === null ? {} : { order_id: orderId }), ...(orderNo === "" ? {} : { order_no: orderNo }) }) : null);
  const [retrying, setRetrying] = useState<string | null>(null);
  const shell = (content: ReactNode): ReactNode => (
    <AppShell pageName="通知记录" trail={[{ label: "通知中心" }]}>
      <Page title="通知记录">{content}</Page>
    </AppShell>
  );
  if (account.status === "ready" && !canRead) return shell(NO_ACCESS);
  const change = (name: string, value: string | null): void => {
    const next = new URLSearchParams(params);
    if (value === null || value === "") next.delete(name);
    else next.set(name, value);
    setParams(next, { replace: true });
  };
  const retry = async (row: NotificationRow): Promise<void> => {
    setRetrying(row.id);
    try {
      const { notification } = await retryNotification(token, row.id);
      toast(notification.status === "sent" ? "已发送：邮件服务器已接收" : `还是没有发出去：${notificationErrorText(notification.last_error) ?? "请稍后再试"}`);
      reload();
    } catch (err) {
      if (!handleAuthFailure(err)) toast(failureText(err, "重试"));
    } finally {
      setRetrying(null);
    }
  };
  const summary = state.data?.summary;
  return shell(
    <>
      <p className="page-intro">
        每一条通知的发送情况。「已发送」表示邮件服务器已接收，不等于已进收件箱。收件人已打码，这里不显示邮件内容。<Link className="link" to={PLATFORM_NOTIFICATION_TEMPLATES_PATH}>看通知模板</Link>
      </p>
      {summary !== undefined && !summary.mail_configured && (
        <Alert kind="warning">{`邮件发送还没有配置，所以现在一封都发不出去。下单、付款、派车不受影响；${summary.waiting > 0 ? `${summary.waiting} 条通知在等待，` : "通知会先留着，"}配好后自动发送，过了有效期的不再发送。请超级管理员在「系统设置 → 系统状态」填写。`}</Alert>
      )}
      {summary !== undefined && (summary.failed_events ?? 0) > 0 && <Alert kind="danger">{`有 ${summary.failed_events} 个通知事件内容有问题，没能生成发送记录，这些通知发不出去。请把这句话转给技术查服务日志（notification.expand_failed）。`}</Alert>}
      {orderId !== null && (
        <Alert kind="info">
          只看这一单的通知。<Button variant="text" size="sm" onClick={() => change("order", null)}>看全部</Button>
        </Alert>
      )}
      <div className="filter-bar">
        <SelectField inline label="状态" value={status} options={[{ value: "all", label: "全部" }, ...NOTIFICATION_STATUSES.map((value) => ({ value, label: NOTIFICATION_STATUS_NAMES[value] }))]} onChange={(value) => change("status", value === "all" ? null : value)} />
        <SelectField inline label="接收方" value={audience ?? ""} options={[{ value: "", label: "全部" }, ...NOTIFICATION_AUDIENCES.map((value: NotificationAudience) => ({ value, label: notificationAudienceName(value) }))]} onChange={(value) => change("audience", value)} />
        <SelectField inline label="事件" value={event ?? ""} options={[{ value: "", label: "全部" }, ...NOTIFICATION_EVENTS.map((value: NotificationEvent) => ({ value, label: notificationEventName(value) }))]} onChange={(value) => change("event", value)} />
        <form
          className="action-row"
          noValidate
          onSubmit={(submitted: FormEvent) => {
            submitted.preventDefault();
            change("order_no", orderNoDraft.trim());
          }}
        >
          <TextField label="订单号" value={orderNoDraft} onChange={(changed) => setOrderNoDraft(changed.target.value)} />
          <Button type="submit" variant="secondary">查找</Button>
        </form>
      </div>
      <DataTable
        label="通知记录"
        columns={columns({ orderLink: platformOrderPath, audience: true, ...(canRetry ? { retry: (row: NotificationRow) => (row.retryable ? <Button variant="text" size="sm" loading={retrying === row.id} loadingText="发送中…" onClick={() => void retry(row)}>重试</Button> : null) } : {}) })}
        rows={state.data?.items ?? []}
        rowKey={(row) => row.id}
        state={tableState(state.status)}
        onRetry={reload}
        empty={<StateBlock tone="neutral" title="没有通知记录" description="下单、派车等事情发生后，通知记录会显示在这里。" />}
      />
      {state.data !== null && state.data.total > state.data.items.length && <p className="field__hint">{`共 ${state.data.total} 条，这里显示最新的 ${state.data.items.length} 条；按订单号或状态筛选可以找到更早的。`}</p>}
    </>,
  );
}

export function NotificationTemplatesPage() {
  const { portal, account } = usePortalSession();
  useDocumentTitle(`通知模板 · NOZOMI ${portal.name}`);
  const canRead = usePlatformCan("notification.read");
  const { state, reload } = useLoad("notification-templates", canRead ? (t) => listNotificationTemplates(t) : null);
  const shell = (content: ReactNode): ReactNode => (
    <AppShell pageName="通知模板" trail={[{ label: "通知中心", to: PLATFORM_NOTIFICATIONS_PATH }]}>
      <Page title="通知模板">{content}</Page>
    </AppShell>
  );
  if (account.status === "ready" && !canRead) return shell(NO_ACCESS);
  const table: Column<NotificationTemplateRow>[] = [
    { key: "event", header: "事件", wrap: true, cell: (row) => notificationEventName(row.event) },
    { key: "audience", header: "接收方", cell: (row) => notificationAudienceName(row.audience) },
    { key: "locale", header: "语言", cell: (row) => notificationLocaleName(row.locale) },
    { key: "channel", header: "通道", cell: () => "邮件" },
    { key: "subject", header: "主题", wrap: true, cell: (row) => row.subject },
    { key: "body", header: "正文", wrap: true, cell: (row) => <span className="prewrap">{row.body}</span> },
  ];
  return shell(
    <>
      <p className="page-intro">{"按事件、接收方、语言、通道各一份。{{order_no}} 这样的写法是发送时才填的内容。模板现在由开发维护，这里只能看，要改文案请告诉开发。"}</p>
      <DataTable label="通知模板" columns={table} rows={state.data?.items ?? []} rowKey={(row) => `${row.event}|${row.audience}|${row.locale}|${row.channel}`} state={tableState(state.status)} onRetry={reload} empty={<StateBlock tone="neutral" title="没有模板" description="" />} />
    </>,
  );
}

/** 司机链接发送方式：英文（M13-06） */
const DELIVERY_EN = { auto: "Send automatically", manual: "Dispatcher sends manually" } as const;

function QuietHoursCard({ settings, canManage, onSaved }: { settings: NotificationSettings; canManage: boolean; onSaved(next: NotificationSettings): void }) {
  const lang = useConsoleLang();
  const tx = (zh: string, en: string): string => zhEn(lang, zh, en);
  const { token, handleAuthFailure } = usePortalSession();
  const toast = useToast();
  const [start, setStart] = useState(settings.quiet_hours?.start ?? "");
  const [end, setEnd] = useState(settings.quiet_hours?.end ?? "");
  const [problem, setProblem] = useState<string | null>(null);
  const [working, setWorking] = useState(false);
  const save = async (submitted: FormEvent): Promise<void> => {
    submitted.preventDefault();
    if ((start === "") !== (end === "")) {
      setProblem(tx("开始和结束要一起填；都留空就是不设免打扰", "Fill in both start and end, or leave both empty for no quiet hours"));
      return;
    }
    const hours = start === "" ? null : { start, end };
    const issue = hours === null ? null : quietHoursIssue(hours);
    if (issue !== null) {
      setProblem(issue === "SAME_TIME" ? tx("开始和结束不能是同一个时间", "Start and end cannot be the same time") : tx("时间要写成 22:00 这样", "Write times like 22:00"));
      return;
    }
    setProblem(null);
    setWorking(true);
    try {
      onSaved(await saveNotificationSettings(token, settings.version, hours));
      toast(tx("已保存", "Saved"));
    } catch (err) {
      if (handleAuthFailure(err)) return;
      setProblem(err instanceof ApiError && err.code === "VERSION_CONFLICT" ? tx("别人刚改过，请刷新页面后再改", "Someone else just changed this. Refresh the page and try again") : failureText(err, "保存", lang));
    } finally {
      setWorking(false);
    }
  };
  return (
    <section className="card">
      <h2 className="card__title">{tx("免打扰时段", "Quiet hours")}</h2>
      <p>{tx("这个时段里的通知邮件等时段结束后再发。用车当天的订单通知不受限制，照常马上发。时间是东京时间，可以跨午夜（如 22:00 到 07:00）。", "Notification emails in this period are sent after it ends. Notices about same-day orders are not held and go out right away. Times are Tokyo time and can cross midnight (e.g. 22:00 to 07:00).")}</p>
      <form className="form" noValidate onSubmit={(submitted) => void save(submitted)}>
        {problem !== null && <Alert kind="danger">{problem}</Alert>}
        <TextField label={tx("开始", "Start")} type="time" value={start} readOnly={!canManage} onChange={(changed) => setStart(changed.target.value)} />
        <TextField label={tx("结束", "End")} type="time" value={end} readOnly={!canManage} onChange={(changed) => setEnd(changed.target.value)} />
        {canManage ? (
          <div className="form__actions">
            <Button variant="primary" type="submit" loading={working} loadingText={tx("保存中…", "Saving…")}>{tx("保存", "Save")}</Button>
          </div>
        ) : (
          <p className="field__hint">{tx("只有管理员能改。", "Only administrators can change this.")}</p>
        )}
      </form>
    </section>
  );
}

function DriverLinkDeliveryCard({ settings, canManage, onSaved }: { settings: NotificationSettings; canManage: boolean; onSaved(next: NotificationSettings): void }) {
  const lang = useConsoleLang();
  const tx = (zh: string, en: string): string => zhEn(lang, zh, en);
  const { token, handleAuthFailure } = usePortalSession();
  const toast = useToast();
  const [mode, setMode] = useState<DriverLinkDeliveryMode>(settings.driver_link_delivery);
  const [problem, setProblem] = useState<string | null>(null);
  const [working, setWorking] = useState(false);
  const save = async (submitted: FormEvent): Promise<void> => {
    submitted.preventDefault();
    setProblem(null);
    setWorking(true);
    try {
      onSaved(await saveNotificationSettings(token, settings.version, settings.quiet_hours, mode));
      toast(tx("已保存", "Saved"));
    } catch (err) {
      if (handleAuthFailure(err)) return;
      setProblem(err instanceof ApiError && err.code === "VERSION_CONFLICT" ? tx("别人刚改过，请刷新页面后再改", "Someone else just changed this. Refresh the page and try again") : failureText(err, "保存", lang));
    } finally {
      setWorking(false);
    }
  };
  return (
    <section className="card">
      <h2 className="card__title">{tx("司机链接发送方式", "How driver links are sent")}</h2>
      <p>{tx("选「系统自动发送」时，派车或改派后系统把司机链接发到司机档案里的邮箱；司机没有邮箱时提示调度员手动发。不管选哪一种，调度员都能复制链接。", "With “Send automatically”, after dispatch or reassignment the system emails the driver link to the email in the driver's profile; if the driver has no email, the dispatcher is asked to send it manually. Either way, dispatchers can copy the link.")}</p>
      {canManage ? (
        <form className="form" noValidate onSubmit={(submitted) => void save(submitted)}>
          {problem !== null && <Alert kind="danger">{problem}</Alert>}
          <SelectField label={tx("发送方式", "Sending method")} value={mode} options={DRIVER_LINK_DELIVERY_MODES.map((value) => ({ value, label: lang === "en" ? DELIVERY_EN[value] : DRIVER_LINK_DELIVERY_NAMES[value] }))} onChange={(value) => setMode(value)} />
          <div className="form__actions">
            <Button variant="primary" type="submit" loading={working} loadingText={tx("保存中…", "Saving…")}>{tx("更新发送方式", "Update sending method")}</Button>
          </div>
        </form>
      ) : (
        <p className="field__hint">{lang === "en" ? `Currently “${DELIVERY_EN[settings.driver_link_delivery]}”. Only administrators can change this.` : `现在是「${DRIVER_LINK_DELIVERY_NAMES[settings.driver_link_delivery]}」。只有管理员能改。`}</p>
      )}
    </section>
  );
}

export function TenantNotificationsPage() {
  const lang = useConsoleLang();
  const tx = (zh: string, en: string): string => zhEn(lang, zh, en);
  const { portal, account } = usePortalSession();
  useDocumentTitle(tx(`通知 · NOZOMI ${portal.name}`, "Notifications · NOZOMI Supplier console"));
  const canRead = useTenantCan("notification.read");
  const canManage = useTenantCan("notification.manage");
  const [params, setParams] = useSearchParams();
  const orderId = params.get("order");
  const status = oneOf(NOTIFICATION_STATUSES, params.get("status"));
  const records = useLoad(`tenant-notifications|${orderId}|${status}`, canRead ? (t) => listTenantNotifications(t, { limit: PAGE_SIZE, ...(orderId === null ? {} : { order_id: orderId }), ...(status === null ? {} : { status }) }) : null);
  const settings = useLoad("tenant-notification-settings", canRead ? (t) => getNotificationSettings(t) : null);
  const shell = (content: ReactNode): ReactNode => (
    <AppShell pageName={tx("通知", "Notifications")} trail={[{ label: tx("设置", "Settings") }]}>
      <Page title={tx("通知", "Notifications")}>{content}</Page>
    </AppShell>
  );
  if (account.status === "ready" && !canRead) return shell(lang === "en" ? <StateBlock tone="neutral" title={NO_ACCESS_EN.title} description={NO_ACCESS_EN.description} /> : NO_ACCESS);
  return shell(
    <>
      <p className="page-intro">{tx("新订单、修改、取消、派车提醒等通知会发邮件给你们的管理员和调度。", "Notices such as new orders, changes, cancellations and dispatch reminders are emailed to your administrators and dispatchers.")}</p>
      {settings.state.status === "error" && <Alert kind="danger">{tx("免打扰设置没有读出来，请刷新页面再试。", "Could not load the quiet-hours setting. Refresh the page and try again.")}</Alert>}
      {settings.state.data !== null && <QuietHoursCard key={settings.state.data.version} settings={settings.state.data} canManage={canManage} onSaved={settings.set} />}
      {settings.state.data !== null && <DriverLinkDeliveryCard key={`driver-link-${settings.state.data.version}`} settings={settings.state.data} canManage={canManage} onSaved={settings.set} />}
      <section className="card">
        <div className="card__title-row">
          <h2 className="card__title">{tx("发送记录", "Sent log")}</h2>
        </div>
        <p>{tx("「已发送」表示邮件服务器已接收，不等于已进收件箱；没收到的话先看看垃圾邮件。", "“Sent” means accepted by the mail server, not necessarily delivered to the inbox. If you did not get it, check your spam folder.")}</p>
        {orderId !== null && (
          <Alert kind="info">
            {tx("只看这一单的通知。", "Showing notifications for this order only.")}<Button variant="text" size="sm" onClick={() => setParams({}, { replace: true })}>{tx("看全部", "Show all")}</Button>
          </Alert>
        )}
        <div className="filter-bar">
          <SelectField
            inline
            label={tx("状态", "Status")}
            value={status ?? "all"}
            options={[{ value: "all", label: tx("全部", "All") }, ...NOTIFICATION_STATUSES.map((value) => ({ value, label: lang === "en" ? (NOTIFICATION_STATUS_NAMES_EN[value] ?? value) : NOTIFICATION_STATUS_NAMES[value] }))]}
            onChange={(value) => {
              const next = new URLSearchParams(params);
              if (value === "all") next.delete("status");
              else next.set("status", value);
              setParams(next, { replace: true });
            }}
          />
        </div>
        <DataTable
          label={tx("发送记录", "Sent log")}
          columns={columns({ orderLink: orderPath, audience: false, lang })}
          rows={records.state.data?.items ?? []}
          rowKey={(row) => row.id}
          state={tableState(records.state.status)}
          onRetry={records.reload}
          empty={<StateBlock tone="neutral" title={tx("还没有发给你们的通知", "No notifications sent to you yet")} description={tx("有新订单等事情时，发送记录会显示在这里。", "When there is something like a new order, the sent log appears here.")} />}
        />
        {records.state.data !== null && records.state.data.total > records.state.data.items.length && <p className="field__hint">{tx(`共 ${records.state.data.total} 条，这里显示最新的 ${records.state.data.items.length} 条；按状态筛选或从订单进来可以找到更早的。`, `${records.state.data.total} in total; showing the latest ${records.state.data.items.length}. Filter by status or open from an order to find older ones.`)}</p>}
      </section>
    </>,
  );
}
