/**
 * 推送给供应商的 Webhook（M3-02，ADR 0027）。
 * - 供应商后台「设置 → 调度对接（Webhook）」：接收地址、订阅的事件、推送 / 暂停；签名密钥只在新建和换密钥时显示一次；发送测试事件；投递记录（失败的可以手动重推）。
 *   看：`webhook.read`（管理员、调度、只读）；改、重推、测试：`webhook.manage`（管理员）。
 * - 运营后台「推送记录」：跨供应商看投递（默认只看最终失败的），手动重推（`order.resend`：运营、客服）。
 */
import { useConsoleLang } from "../../lib/console-lang-context.tsx";
import { type ConsoleLang, zhEn } from "../../lib/console-lang.ts";
import { type TenantWebhookEvent, type WebhookUrlIssue, webhookUrlIssue } from "@nozomi/domain";
import { type FormEvent, type ReactNode, useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router";
import { ApiError } from "../../api/client.ts";
import {
  type DeliveryStatus,
  type ListPage,
  type PlatformWebhookDelivery,
  type WebhookDelivery,
  type WebhookSettings,
  deleteWebhook,
  getWebhookSettings,
  listDeliveries,
  listPlatformDeliveries,
  retryDelivery,
  retryPlatformDelivery,
  rotateWebhookSecret,
  saveWebhook,
  sendWebhookTest,
} from "../../api/dispatch.ts";
import { usePortalSession } from "../../auth/PortalSession.tsx";
import { Alert } from "../../components/Alert.tsx";
import { AppShell, Page } from "../../components/AppShell.tsx";
import { Button } from "../../components/Button.tsx";
import { type Column, DataTable } from "../../components/DataTable.tsx";
import { Dialog } from "../../components/Dialog.tsx";
import { CheckboxGroup, CopyButton, SelectField } from "../../components/FormFields.tsx";
import { StateBlock } from "../../components/States.tsx";
import { StatusBadge, deliveryStatusBadge } from "../../components/StatusBadge.tsx";
import { TextField } from "../../components/TextField.tsx";
import { useToast } from "../../components/Toast.tsx";
import { durationText, orderPath, retryResultText, webhookErrorText, webhookEventName } from "../../lib/dispatch-display.ts";
import { failureText } from "../../lib/failure.ts";
import { formatLocalDateTime } from "../../lib/master-display.ts";
import { useDocumentTitle } from "../../lib/use-document-title.ts";
import { useLoad } from "../../lib/use-load.ts";
import { usePlatformCan, useTenantCan } from "../../lib/use-master-access.ts";

const DEFAULT_EVENTS: readonly TenantWebhookEvent[] = ["order.confirmed", "order.assigned", "order.status_changed", "order.changed", "order.cancelled"];

/** 接收地址的问题（和后端同一个校验 @nozomi/domain 的 webhookUrlIssue；保存时后端还会再查一次）。 */
const URL_ISSUE_TEXT_EN: Readonly<Record<WebhookUrlIssue, string>> = {
  INVALID_URL: "Not a valid URL",
  TOO_LONG: "The URL is too long (2048 characters maximum)",
  NOT_HTTPS: "Only URLs starting with https are accepted",
  HAS_CREDENTIALS: "The URL cannot contain a username or password",
  HAS_FRAGMENT: "The URL cannot contain #",
  FORBIDDEN_HOST: "Cannot push to internal networks, localhost or cloud metadata addresses. Use a publicly reachable URL",
};

const URL_ISSUE_TEXT: Readonly<Record<WebhookUrlIssue, string>> = {
  INVALID_URL: "不是合法的网址",
  TOO_LONG: "网址太长了（最多 2048 个字符）",
  NOT_HTTPS: "只接受 https 开头的地址",
  HAS_CREDENTIALS: "网址里不能带账号和密码",
  HAS_FRAGMENT: "网址里不能带 #",
  FORBIDDEN_HOST: "不能推送到内网、本机或云服务器的元数据地址，请填公网可以访问的地址",
};

const NO_ACCESS = <StateBlock tone="neutral" title="你没有权限查看这里" description="需要的话，请联系你们的管理员开通。" />;
const NO_ACCESS_EN_TEXT = { title: "You don’t have access to this page", description: "Ask your administrator for access if needed." };
const NO_ACCESS_EN = <StateBlock tone="neutral" title={NO_ACCESS_EN_TEXT.title} description={NO_ACCESS_EN_TEXT.description} />;

function tableState(status: string): "ready" | "forbidden" | "error" | "loading" {
  return status === "ready" ? "ready" : status === "forbidden" ? "forbidden" : status === "error" ? "error" : "loading";
}

/** 签名密钥：只显示这一次。 */
function SecretDialog({ secret, onClose }: { secret: string; onClose(): void }) {
  const lang = useConsoleLang();
  const tx = (zh: string, en: string): string => zhEn(lang, zh, en);
  return (
    <Dialog
      open
      sealed
      title={tx("签名密钥", "Signing secret")}
      onClose={onClose}
      footer={
        <Button variant="primary" onClick={onClose}>
          {tx("我已保存", "I have saved it")}
        </Button>
      }
    >
      <Alert kind="warning">{tx("签名密钥只在这里显示这一次。请马上复制到你们调度系统的设置里；关掉后只能换一把新的。", "The signing secret is shown only this once. Copy it into your dispatch system's settings now; after closing, you can only generate a new one.")}</Alert>
      <div className="field">
        <label className="field__label" htmlFor="webhook-secret">
          {tx("签名密钥", "Signing secret")}
        </label>
        <div className="field__control field__control--copy">
          <input className="input mono" id="webhook-secret" readOnly value={secret} onFocus={(event) => event.target.select()} />
          <CopyButton text={secret} label={tx("复制签名密钥", "Copy signing secret")} />
        </div>
        <p className="field__hint">{tx("验签：HMAC-SHA256(签名密钥, \"<X-Timestamp>.<请求体原文>\") 的十六进制，和请求头 X-Signature 里 v1= 后面的比较；时间戳相差超过 5 分钟的拒绝；同一个 X-Event-Id 只处理一次。", "Verification: compare the hex HMAC-SHA256(signing secret, \"<X-Timestamp>.<raw request body>\") with the value after v1= in the X-Signature header; reject timestamps more than 5 minutes off; process each X-Event-Id only once.")}</p>
      </div>
    </Dialog>
  );
}

function deliveryColumns(extra: { tenant?: boolean; retry?: (row: WebhookDelivery) => ReactNode; lang?: ConsoleLang }): Column<WebhookDelivery>[] {
  const lang = extra.lang ?? "zh";
  const tx = (zh: string, en: string): string => zhEn(lang, zh, en);
  return [
    { key: "time", header: tx("排队时间", "Queued at"), cell: (row) => <time dateTime={row.created_at}>{formatLocalDateTime(row.created_at)}</time> },
    ...(extra.tenant ? [{ key: "tenant", header: "供应商", cell: (row: WebhookDelivery) => (row as PlatformWebhookDelivery).tenant.name }] : []),
    { key: "event", header: tx("事件", "Event"), wrap: true, cell: (row) => <span className="table__names"><span>{webhookEventName(row.event_type, lang)}</span><span className="table__other-names mono">{row.event_id}</span></span> },
    { key: "order", header: tx("订单", "Order"), cell: (row) => (row.order_id === null ? <span className="table__muted">—</span> : extra.tenant ? <span className="mono">{row.order_id.slice(0, 8)}</span> : <Link className="link" to={orderPath(row.order_id)}>{tx("查看", "View")}</Link>) },
    { key: "status", header: tx("状态", "Status"), cell: (row) => <StatusBadge {...deliveryStatusBadge(row.status, lang)} /> },
    { key: "attempts", header: tx("尝试", "Attempts"), align: "end", cell: (row) => row.attempts },
    {
      key: "last",
      header: tx("最近一次", "Last attempt"),
      wrap: true,
      cell: (row) => (
        <span className="table__names">
          <span>{row.status === "succeeded" ? `HTTP ${row.last_status_code ?? "—"}` : webhookErrorText(row.last_error_code, row.last_status_code, lang)}</span>
          {row.status === "pending" && row.next_attempt_at !== null && <span className="table__other-names">{tx(`下次重试 ${formatLocalDateTime(row.next_attempt_at)}`, `Next retry ${formatLocalDateTime(row.next_attempt_at)}`)}</span>}
        </span>
      ),
    },
    ...(extra.retry ? [{ key: "actions", header: tx("操作", "Actions"), cell: (row: WebhookDelivery) => extra.retry?.(row) }] : []),
  ];
}

export function WebhookSettingsPage() {
  const lang = useConsoleLang();
  const tx = (zh: string, en: string): string => zhEn(lang, zh, en);
  const { portal, account, token, handleAuthFailure } = usePortalSession();
  useDocumentTitle(tx(`调度对接（Webhook）· NOZOMI ${portal.name}`, "Dispatch integration (webhook) · NOZOMI Supplier console"));
  const canRead = useTenantCan("webhook.read");
  const canManage = useTenantCan("webhook.manage");
  const toast = useToast();
  const settings = useLoad<WebhookSettings>("webhook-settings", canRead ? (t) => getWebhookSettings(t) : null);
  const [filter, setFilter] = useState<DeliveryStatus | "all">("all");
  const deliveries = useLoad<ListPage<WebhookDelivery>>(`webhook-deliveries|${filter}`, canRead ? (t) => listDeliveries(t, { limit: 100, ...(filter === "all" ? {} : { status: filter }) }) : null);
  const [url, setUrl] = useState("");
  const [events, setEvents] = useState<TenantWebhookEvent[]>([]);
  const [paused, setPaused] = useState(false);
  const [errors, setErrors] = useState<string[]>([]);
  const [problem, setProblem] = useState<string | null>(null);
  const [working, setWorking] = useState(false);
  const [secret, setSecret] = useState<string | null>(null);
  const current = settings.state.data?.webhook ?? null;

  const catalogue = settings.state.data?.events;
  useEffect(() => {
    if (current === null) {
      // 还没设置：默认订阅订单的事件（救援的两个等用上了再勾）
      if (catalogue !== undefined) setEvents(catalogue.map((entry) => entry.event).filter((event) => DEFAULT_EVENTS.includes(event)));
      return;
    }
    setUrl(current.url);
    setEvents(current.events);
    setPaused(current.status === "paused");
  }, [current, catalogue]);

  const shell = (content: ReactNode): ReactNode => (
    <AppShell pageName={tx("调度对接（Webhook）", "Dispatch integration (webhook)")} trail={[{ label: tx("设置", "Settings") }]}>
      <Page title={tx("调度对接（Webhook）", "Dispatch integration (webhook)")}>{content}</Page>
    </AppShell>
  );
  if (account.status === "ready" && !canRead) return shell(lang === "en" ? NO_ACCESS_EN : NO_ACCESS);
  const data = settings.state.data;

  const save = async (event: FormEvent): Promise<void> => {
    event.preventDefault();
    const issue = webhookUrlIssue(url.trim());
    if (issue !== null) return setErrors([(lang === "en" ? URL_ISSUE_TEXT_EN : URL_ISSUE_TEXT)[issue]]);
    if (events.length === 0) return setProblem(tx("至少订阅一个事件", "Subscribe to at least one event"));
    setErrors([]);
    setProblem(null);
    setWorking(true);
    try {
      const saved = await saveWebhook(token, current?.version ?? null, { url: url.trim(), events, status: paused ? "paused" : "active" });
      if (saved.secret !== null) setSecret(saved.secret);
      toast(tx("已保存 Webhook 设置", "Webhook settings saved"));
      settings.reload();
    } catch (err) {
      if (handleAuthFailure(err)) return;
      if (err instanceof ApiError && err.code === "VALIDATION_FAILED") setErrors(((err.details["issues"] as { message: string }[] | undefined) ?? []).map((issue) => issue.message));
      else if (err instanceof ApiError && err.code === "WEBHOOK_ENCRYPTION_NOT_CONFIGURED") setProblem(tx("平台还没有配置数据加密密钥，现在不能设置 Webhook。请联系平台。", "The platform has not configured the data encryption key yet, so webhooks cannot be set up now. Contact the platform."));
      else if (err instanceof ApiError && err.code === "VERSION_CONFLICT") setProblem(tx("设置刚被别人改过，请刷新后再改。", "Someone else just changed the settings. Refresh and try again."));
      else setProblem(failureText(err, "保存", lang));
    } finally {
      setWorking(false);
    }
  };
  const action = async (run: () => Promise<void>, verb: string): Promise<void> => {
    try {
      await run();
    } catch (err) {
      if (!handleAuthFailure(err)) toast(failureText(err, verb, lang));
    }
  };

  return shell(
    <>
      <p className="page-intro">{tx("有自己调度系统的话，在这里填接收地址：新订单、派车、履约状态变化会签名后推送过去。没有调度系统的不用设置，在「订单」里派车即可。", "If you have your own dispatch system, enter its receiving URL here: new orders, driver assignments and service status changes are signed and pushed to it. Without a dispatch system you don't need this; assign drivers under Orders.")}</p>
      {data !== null && data !== undefined && !data.encryption_configured && <Alert kind="warning">{tx("平台还没有配置数据加密密钥，暂时不能设置 Webhook。", "The platform has not configured the data encryption key yet, so webhooks cannot be set up for now.")}</Alert>}
      <section className="card">
        <h2 className="card__title">{tx("接收地址", "Receiving URL")}</h2>
        <form className="form" noValidate onSubmit={(event) => void save(event)}>
          {problem !== null && <Alert kind="danger">{problem}</Alert>}
          <TextField label={tx("接收地址", "Receiving URL")} type="url" value={url} readOnly={!canManage} errors={errors} hint={tx("你们调度系统接收推送的地址：只接受公网可以访问的 https 地址；不跟随重定向；5 秒内要回 2xx。", "The URL where your dispatch system receives pushes: public https URLs only; redirects are not followed; it must reply 2xx within 5 seconds.")} onChange={(event) => setUrl(event.target.value)} />
          <CheckboxGroup legend={tx("订阅的事件", "Subscribed events")} name="webhook-events" readOnly={!canManage} options={(data?.events ?? []).map((entry) => ({ value: entry.event, label: lang === "en" ? webhookEventName(entry.event, "en") : entry.name }))} value={events} onChange={setEvents} />
          <CheckboxGroup legend={tx("暂停", "Pause")} name="webhook-paused" readOnly={!canManage} options={[{ value: "paused", label: tx("暂停推送（暂停期间新事件不排队）", "Pause pushes (new events are not queued while paused)") }]} value={paused ? ["paused"] : []} onChange={(value) => setPaused(value.includes("paused"))} />
          {current !== null && <p className="field__hint">{tx(`签名密钥末 4 位：${current.secret_hint}（${formatLocalDateTime(current.secret_created_at)} 生成）`, `Signing secret ends in ${current.secret_hint} (generated ${formatLocalDateTime(current.secret_created_at)})`)}</p>}
          {data !== null && data !== undefined && (
            <p className="field__hint">{tx(`失败后按 ${data.rules.retry_delays_seconds.map((seconds) => durationText(seconds)).join("、")} 重试，共 ${data.rules.max_attempts} 次；仍失败的在下面的推送记录里标为「失败」，可以手动重推。`, `Failed pushes are retried after ${data.rules.retry_delays_seconds.map((seconds) => durationText(seconds, "en")).join(", ")}, ${data.rules.max_attempts} attempts in all; those that still fail are marked “Failed” in the delivery log below and can be resent manually.`)}</p>
          )}
          {canManage && (
            <div className="form__actions">
              <Button variant="primary" type="submit" loading={working} loadingText={tx("保存中…", "Saving…")} disabled={data?.encryption_configured === false}>
                {current === null ? tx("保存并生成签名密钥", "Save and generate signing secret") : tx("保存", "Save")}
              </Button>
              {current !== null && (
                <>
                  <Button variant="secondary" onClick={() => void action(async () => { const result = await sendWebhookTest(token); toast(result.delivery.status === "succeeded" ? tx("测试事件已送达", "Test event delivered") : tx(`测试事件没送到：${webhookErrorText(result.attempt.error_code, result.attempt.status_code)}`, `Test event not delivered: ${webhookErrorText(result.attempt.error_code, result.attempt.status_code, "en")}`)); deliveries.reload(); }, tx("发送", "Send"))}>
                    {tx("发送测试事件", "Send test event")}
                  </Button>
                  <Button variant="secondary" onClick={() => void action(async () => { const result = await rotateWebhookSecret(token); if (result.secret !== null) setSecret(result.secret); settings.reload(); }, tx("换密钥", "Generate new secret"))}>
                    {tx("换签名密钥", "Generate new signing secret")}
                  </Button>
                  <Button variant="text" onClick={() => void action(async () => { await deleteWebhook(token); toast(tx("已删除 Webhook 设置", "Webhook settings deleted")); setUrl(""); settings.reload(); }, tx("删除", "Delete"))}>
                    {tx("删除设置", "Delete settings")}
                  </Button>
                </>
              )}
            </div>
          )}
        </form>
      </section>

      <section className="card">
        <div className="card__title-row">
          <h2 className="card__title">{tx("推送记录", "Delivery log")}</h2>
          <SelectField<DeliveryStatus | "all"> inline label={tx("状态", "Status")} value={filter} options={[{ value: "all", label: tx("全部", "All") }, { value: "failed", label: tx("失败（等人工重推）", "Failed (waiting for manual resend)") }, { value: "pending", label: tx("等待投递", "Waiting to send") }, { value: "succeeded", label: tx("成功", "Succeeded") }]} onChange={(value) => setFilter(value)} />
        </div>
        <DataTable
          label={tx("推送记录", "Delivery log")}
          columns={deliveryColumns({
            lang,
            ...(canManage
              ? {
                  retry: (row: WebhookDelivery) =>
                    row.status !== "succeeded" && row.event_type !== "webhook.test" ? (
                      <Button variant="text" size="sm" onClick={() => void action(async () => { toast(retryResultText(await retryDelivery(token, row.id), lang)); deliveries.reload(); }, tx("重推", "Resend"))}>
                        {tx("重推", "Resend")}
                      </Button>
                    ) : null,
                }
              : {}),
          })}
          rows={deliveries.state.data?.items ?? []}
          rowKey={(row) => row.id}
          state={tableState(deliveries.state.status)}
          onRetry={deliveries.reload}
          empty={<StateBlock tone="neutral" title={tx("还没有推送记录", "No deliveries yet")} description={tx("设置好接收地址后，新订单、派车、履约状态变化会推送过去。", "Once the receiving URL is set, new orders, driver assignments and service status changes are pushed to it.")} />}
        />
      </section>
      {secret !== null && <SecretDialog secret={secret} onClose={() => setSecret(null)} />}
    </>,
  );
}

export function PlatformDeliveriesPage() {
  const { portal, account, token, handleAuthFailure } = usePortalSession();
  useDocumentTitle(`推送记录 · NOZOMI ${portal.name}`);
  const canRead = usePlatformCan("order.read");
  const canResend = usePlatformCan("order.resend");
  const toast = useToast();
  const [params, setParams] = useSearchParams();
  const statusParam = params.get("status");
  const status: DeliveryStatus | "all" = statusParam === "pending" || statusParam === "succeeded" || statusParam === "all" ? statusParam : "failed";
  const { state, reload } = useLoad<ListPage<PlatformWebhookDelivery>>(`platform-deliveries|${status}`, canRead ? (t) => listPlatformDeliveries(t, { limit: 100, ...(status === "all" ? {} : { status }) }) : null);
  const shell = (content: ReactNode): ReactNode => (
    <AppShell pageName="推送记录" trail={[{ label: "订单" }]}>
      <Page title="推送给供应商的 Webhook">{content}</Page>
    </AppShell>
  );
  if (account.status === "ready" && !canRead) return shell(NO_ACCESS);
  const retry = async (row: WebhookDelivery): Promise<void> => {
    try {
      toast(retryResultText(await retryPlatformDelivery(token, row.id)));
      reload();
    } catch (err) {
      if (!handleAuthFailure(err)) toast(failureText(err, "重推"));
    }
  };
  return shell(
    <>
      <p className="page-intro">重试 7 次（约 32 小时）仍然失败的推送是异常，默认只看这些。联系供应商确认接收地址恢复后，可以手动重推（同一个事件编号，对方按它去重）。</p>
      <div className="filter-bar">
        <SelectField inline label="状态" value={status} options={[{ value: "failed", label: "失败（等人工重推）" }, { value: "pending", label: "等待投递" }, { value: "succeeded", label: "成功" }, { value: "all", label: "全部" }]} onChange={(value) => setParams(value === "failed" ? {} : { status: value }, { replace: true })} />
      </div>
      <DataTable
        label="推送记录"
        columns={deliveryColumns({ tenant: true, ...(canResend ? { retry: (row: WebhookDelivery) => (row.status !== "succeeded" && row.event_type !== "webhook.test" ? <Button variant="text" size="sm" onClick={() => void retry(row)}>重推</Button> : null) } : {}) })}
        rows={state.data?.items ?? []}
        rowKey={(row) => row.id}
        state={tableState(state.status)}
        onRetry={reload}
        empty={<StateBlock tone="neutral" title={status === "failed" ? "没有失败的推送" : "没有推送记录"} description="供应商设置了 Webhook 后，推送记录会显示在这里。" />}
      />
    </>,
  );
}
