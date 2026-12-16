/**
 * 供应商后台「工单」（M4-03；接口 M4-02，ADR 0034；页面说明 docs/design/pages/platform-tickets.md 第 6 节）：
 * - 列表（`ticket.read`：管理员、调度、财务、只读）：和自己有关的工单（客人投诉、no-show 审核、履约失败、自己发起的失物和申诉）；
 * - 详情：工单、和平台的对话、判定、记下的应扣款项；`ticket.manage`（管理员、调度、财务）能回复、对不利的判定申诉（判定后 7 天内，一次）；
 * - 发起（`ticket.manage`）：从订单详情进来，就这一单登记失物招领或其他。
 * 规则 4：这里只显示接口给的——没有对外价、加价比例、客人那边的赔付金额、内部备注、平台员工是谁；页面不从别处拼。
 */
import { useConsoleLang } from "../../lib/console-lang-context.tsx";
import { zhEn } from "../../lib/console-lang.ts";
import { TICKET_STATUSES, type TicketStatus } from "@nozomi/domain";
import { type FormEvent, type ReactNode, useRef, useState } from "react";
import { Link, useNavigate, useParams, useSearchParams } from "react-router";
import { ApiError } from "../../api/client.ts";
import type { ListPage } from "../../api/dispatch.ts";
import { type TenantTicket, type TenantTicketDetail, createTenantTicket, getTenantTicket, listTenantTickets, replyTenantTicket } from "../../api/order-center.ts";
import { usePortalSession } from "../../auth/PortalSession.tsx";
import { Alert } from "../../components/Alert.tsx";
import { AppShell, Page } from "../../components/AppShell.tsx";
import { Button, LinkButton } from "../../components/Button.tsx";
import { type Column, CursorPagination, DataTable } from "../../components/DataTable.tsx";
import { Dialog } from "../../components/Dialog.tsx";
import { RadioGroup, SelectField } from "../../components/FormFields.tsx";
import { Icon } from "../../components/Icon.tsx";
import { Skeleton, StateBlock } from "../../components/States.tsx";
import { StatusBadge } from "../../components/StatusBadge.tsx";
import { TextAreaField } from "../../components/TextAreaField.tsx";
import { TextField } from "../../components/TextField.tsx";
import { useToast } from "../../components/Toast.tsx";
import { orderPath } from "../../lib/dispatch-display.ts";
import { apiErrorEnglish, failureText } from "../../lib/failure.ts";
import { formatLocalDateTime } from "../../lib/master-display.ts";
import { LIABLE_PARTY_NAMES, PRIORITY_BADGES, TENANT_TICKETS_PAGE, TICKET_SOURCE_NAMES, TICKET_SOURCE_NAMES_EN, TICKET_STATUS_BADGES, authorText, ticketStatusBadge, moneyLabel, outcomeName, tenantTicketPath, ticketTypeName } from "../../lib/order-center-display.ts";
import { DEDUCTIONS_PATH, deductionBasisText, deductionKindName, deductionStatusBadge } from "../../lib/rescue-display.ts";
import { pageSizeOf, useCursorPages } from "../../lib/use-cursor-pages.ts";
import { useDocumentTitle } from "../../lib/use-document-title.ts";
import { useLoad } from "../../lib/use-load.ts";
import { useTenantCan } from "../../lib/use-master-access.ts";
import { Detail, LocalTime, NO_ACCESS, tableStateOf, uuidOrNull } from "../platform/order-center-parts.tsx";

const NO_NAMES: ReadonlyMap<string, string> = new Map();

function statusFilterOf(value: string | null): "active" | "all" | TicketStatus {
  return value === "all" || (TICKET_STATUSES as readonly string[]).includes(value ?? "") ? (value as "all" | TicketStatus) : "active";
}

/** 判定后还能申诉：对你们不利的判定才有期限（`appeal_until`），7 天内、还没申诉过。 */
function appealOpen(detail: TenantTicketDetail, now: Date): boolean {
  return detail.ticket.appeal_until !== null && detail.appeal === null && new Date(detail.ticket.appeal_until).getTime() >= now.getTime();
}

export function TenantTicketListPage() {
  const lang = useConsoleLang();
  const tx = (zh: string, en: string): string => zhEn(lang, zh, en);
  const { portal, account } = usePortalSession();
  useDocumentTitle(tx(`工单 · NOZOMI ${portal.name}`, "Tickets · NOZOMI Supplier console"));
  const canRead = useTenantCan("ticket.read");
  const [params, setParams] = useSearchParams();
  const status = statusFilterOf(params.get("status"));
  const orderId = uuidOrNull(params.get("order"));
  const pageSize = pageSizeOf(params.get("size"));
  const filterKey = JSON.stringify(["tenant-tickets", status, orderId, pageSize]);
  const pages = useCursorPages(filterKey);
  const { state, reload } = useLoad<ListPage<TenantTicket>>(`${filterKey}|${pages.cursor ?? ""}`, canRead ? (t) => listTenantTickets(t, { limit: pageSize, ...(status === "all" ? {} : { status }), ...(orderId === null ? {} : { order_id: orderId }), ...(pages.cursor === null ? {} : { cursor: pages.cursor }) }) : null);
  const shell = (content: ReactNode): ReactNode => (
    <AppShell pageName={tx("工单", "Tickets")}>
      <Page title={tx("工单", "Tickets")}>{content}</Page>
    </AppShell>
  );
  if (account.status === "ready" && !canRead) return shell(NO_ACCESS);
  const setParam = (changes: Record<string, string | null>): void => {
    const next = new URLSearchParams(params);
    for (const [key, value] of Object.entries(changes)) {
      if (value === null || value === "") next.delete(key);
      else next.set(key, value);
    }
    setParams(next, { replace: true });
  };
  const filtered = params.has("status") || orderId !== null;
  const clear = (): void => setParam({ status: null, order: null });
  const columns: Column<TenantTicket>[] = [
    {
      key: "no",
      header: tx("工单", "Tickets"),
      wrap: true,
      cell: (row) => (
        <span className="table__names">
          <Link className="link mono" to={tenantTicketPath(row.id)}>
            {row.ticket_no}
          </Link>
          <span className="table__muted" title={row.subject}>
            {row.subject}
          </span>
        </span>
      ),
    },
    { key: "type", header: tx("类型", "Type"), cell: (row) => <span className="tag">{ticketTypeName(row.type, lang)}</span> },
    {
      key: "status",
      header: tx("状态", "Status"),
      cell: (row) => {
        const priority = PRIORITY_BADGES[row.priority];
        const waiting = row.status === "awaiting_tenant" && row.tenant_replied_at === null;
        return (
          <span className="badge-row">
            <StatusBadge {...(waiting ? { tone: "warning" as const, label: tx("等你们回复", "Awaiting your reply") } : ticketStatusBadge(row.status, lang))} />
            {priority !== null && <StatusBadge tone={priority.tone} label={lang === "en" ? (row.priority === "urgent" ? "Urgent" : "High") : priority.label} />}
          </span>
        );
      },
    },
    { key: "order", header: tx("订单号", "Order no."), cardLabel: true, cell: (row) => <Link className="link mono" to={orderPath(row.order.id)}>{row.order.order_no}</Link> },
    { key: "due", header: tx("回复期限", "Reply by"), cardLabel: true, cell: (row) => (row.status === "awaiting_tenant" ? <LocalTime iso={row.tenant_reply_due_at} /> : "—") },
    { key: "created", header: tx("创建时间", "Created"), cell: (row) => <span className="table__muted"><LocalTime iso={row.created_at} /></span> },
  ];
  const empty = filtered ? (
    <StateBlock tone="neutral" title={tx("没有符合条件的工单", "No matching tickets")} description={tx("换个条件试试，或清空筛选。", "Try different filters, or clear them.")} action={<Button variant="secondary" onClick={clear}>{tx("清空筛选", "Clear filters")}</Button>} />
  ) : (
    <StateBlock tone="neutral" title={tx("还没有工单", "No tickets yet")} description={tx("客人投诉、no-show 审核、履约问题会以工单的形式出现在这里；平台征求你们意见时要在 24 小时内回复。失物招领可以在订单详情里发起。", "Customer complaints, no-show reviews and fulfilment issues appear here as tickets. When the platform asks for your view, reply within 24 hours. You can open a lost-and-found ticket from the order details.")} />
  );
  const data = state.data;
  return shell(
    <>
      <p className="page__lead">{tx("平台征求你们意见的工单要在 24 小时内回复并说明情况，超时视为认可。对你们不利的判定，判定后 7 天内可以申诉一次，由另一位平台员工复核。", "When the platform asks for your view on a ticket, reply with the facts within 24 hours; no reply counts as accepting. You can appeal a decision against you once within 7 days; another platform staff member reviews it.")}</p>
      <div className="filter-bar" role="search">
        <SelectField inline label={tx("状态", "Status")} value={status} options={(["active", "all", ...TICKET_STATUSES] as const).map((value) => ({ value, label: value === "active" ? tx("没有结论的", "Open") : value === "all" ? tx("全部", "All") : ticketStatusBadge(value, lang).label }))} onChange={(value) => setParam({ status: value === "active" ? null : value })} />
        {orderId !== null && (
          <span className="filter-chip">
            <span className="filter-chip__text">{tx("只看一张订单的", "Only one order")}</span>
            <button type="button" className="filter-chip__remove" aria-label={tx("去掉条件「只看一张订单的」", "Remove filter “Only one order”")} onClick={() => setParam({ order: null })}>
              <Icon name="x" />
            </button>
          </span>
        )}
        {filtered && (
          <Button variant="text" size="sm" onClick={clear}>
            {tx("清空筛选", "Clear filters")}
          </Button>
        )}
      </div>
      <div className="card-table">
        <DataTable label={tx("工单", "Tickets")} columns={columns} rows={data?.items ?? []} rowKey={(row) => row.id} state={tableStateOf(state.status, data !== null)} refreshing={state.status === "loading" && data !== null} onRetry={reload} empty={empty} />
      </div>
      <CursorPagination
        total={data ? data.total : null}
        pageSize={pageSize}
        onPageSizeChange={(size) => setParam({ size: size === 20 ? null : String(size) })}
        hasPrevious={pages.hasPrevious}
        hasNext={state.status === "ready" && state.data.next_cursor !== null}
        busy={state.status === "loading"}
        onPrevious={pages.previous}
        onNext={() => {
          const next = data?.next_cursor;
          if (next) pages.next(next);
        }}
      />
    </>,
  );
}

/** 申诉：写清楚为什么不同意；建一张「供应商申诉」工单，由另一位平台员工复核。 */
function AppealDialog({ detail, onClose, onDone }: { detail: TenantTicketDetail; onClose(): void; onDone(created: TenantTicketDetail): void }) {
  const lang = useConsoleLang();
  const tx = (zh: string, en: string): string => zhEn(lang, zh, en);
  const { token, handleAuthFailure } = usePortalSession();
  const [reason, setReason] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [problem, setProblem] = useState<{ text: string; final: boolean } | null>(null);
  const [busy, setBusy] = useState(false);
  const field = useRef<HTMLTextAreaElement>(null);
  const submit = async (): Promise<void> => {
    if (reason.trim() === "") {
      setError(tx("请写为什么不同意这个判定，附上能说明情况的事实", "Explain why you disagree with this decision, with facts that support it"));
      field.current?.focus();
      return;
    }
    setBusy(true);
    setProblem(null);
    try {
      onDone(await createTenantTicket(token, { type: "tenant_appeal", order_id: null, parent_ticket_id: detail.ticket.id, subject: tx(`对工单 ${detail.ticket.ticket_no} 的判定申诉`, `Appeal against the decision on ticket ${detail.ticket.ticket_no}`), description: reason.trim() }));
    } catch (err) {
      if (handleAuthFailure(err)) return;
      const final = err instanceof ApiError && err.status >= 400 && err.status < 500 && err.status !== 429 && err.code !== "VALIDATION_FAILED";
      setProblem({ text: final ? failureText(err, "申诉", lang) : tx(`${failureText(err, "申诉", lang)}你写的内容还在。`, `${failureText(err, "申诉", lang)} What you wrote is still here.`), final });
    } finally {
      setBusy(false);
    }
  };
  return (
    <Dialog
      open
      title={tx("对这个判定申诉", "Appeal this decision")}
      size="form"
      busy={busy}
      dismissOnBackdrop={false}
      onClose={onClose}
      footer={
        <>
          <Button variant="text" data-autofocus={problem?.final ? true : undefined} disabled={busy} onClick={onClose}>
            {problem?.final ? tx("知道了", "Got it") : tx("取消", "Cancel")}
          </Button>
          {!problem?.final && (
            <Button variant="primary" loading={busy} loadingText={tx("提交中…", "Submitting…")} onClick={() => void submit()}>
              {tx("提交申诉", "Submit appeal")}
            </Button>
          )}
        </>
      }
    >
      <div role="alert">{problem !== null && <Alert kind="danger">{problem.text}</Alert>}</div>
      {!problem?.final && (
        <>
          <p>{tx(`每张判定只能申诉一次（判定后 7 天内，到 ${formatLocalDateTime(detail.ticket.appeal_until ?? "")}）。由另一位平台员工复核；申诉成立的，这张工单记下的应扣款项全部免除、评分里的记录撤销。`, `Each decision can be appealed once (within 7 days, until ${formatLocalDateTime(detail.ticket.appeal_until ?? "")}). Another platform staff member reviews it; if the appeal succeeds, all deductions recorded on this ticket are waived and the record is removed from your score.`)}</p>
          <TextAreaField ref={field} label={tx("为什么不同意", "Why you disagree")} required maxLength={4000} rows={5} value={reason} readOnly={busy} errors={error === null ? [] : [error]} onChange={(event) => setReason(event.target.value)} hint={tx("如「司机 10:02 已到达，见到达屏照片和定位；客人 10:40 才出现」", "E.g. “Driver arrived at 10:02, see arrivals board photo and location; customer appeared at 10:40”")} />
        </>
      )}
    </Dialog>
  );
}

export function TenantTicketDetailPage() {
  const lang = useConsoleLang();
  const tx = (zh: string, en: string): string => zhEn(lang, zh, en);
  const { id = "" } = useParams();
  const { portal, account, token, handleAuthFailure } = usePortalSession();
  const canRead = useTenantCan("ticket.read");
  const canManage = useTenantCan("ticket.manage");
  const canOrders = useTenantCan("order.read");
  const toast = useToast();
  const navigate = useNavigate();
  const { state, reload, set } = useLoad<TenantTicketDetail>(`tenant-ticket|${id}`, canRead ? (t) => getTenantTicket(t, id) : null);
  const [reply, setReply] = useState("");
  const [replyError, setReplyError] = useState<string | null>(null);
  const [sending, setSending] = useState(false);
  const [appealing, setAppealing] = useState(false);
  const detail = state.data;
  const title = detail === null || detail === undefined ? tx("工单", "Tickets") : tx(`工单 ${detail.ticket.ticket_no}`, `Ticket ${detail.ticket.ticket_no}`);
  useDocumentTitle(`${title} · NOZOMI ${portal.name}`);
  const shell = (content: ReactNode): ReactNode => (
    <AppShell pageName={title} trail={[{ label: tx("工单", "Tickets"), to: TENANT_TICKETS_PAGE }]}>
      <Page title={title}>{content}</Page>
    </AppShell>
  );
  if (account.status === "ready" && !canRead) return shell(NO_ACCESS);
  if (state.status === "not-found") return shell(<StateBlock tone="neutral" title={tx("找不到这张工单", "Ticket not found")} description={tx("可能是链接写错了，或这张工单和你们无关。", "The link may be wrong, or this ticket is not related to you.")} />);
  if (detail === null || detail === undefined) {
    return shell(state.status === "error" ? <StateBlock title={tx("加载失败", "Could not load")} description={tx("请检查网络后重试。", "Check your network and try again.")} action={<Button variant="secondary" onClick={reload}>{tx("重试", "Try again")}</Button>} /> : <Skeleton lines={["medium", "long", "long"]} />);
  }
  const { ticket } = detail;
  const active = ticket.status === "open" || ticket.status === "awaiting_tenant" || ticket.status === "in_progress";
  const waiting = ticket.status === "awaiting_tenant" && ticket.tenant_replied_at === null;
  const send = async (event: FormEvent): Promise<void> => {
    event.preventDefault();
    if (reply.trim() === "") {
      setReplyError(tx("请写回复的内容", "Enter your reply"));
      return;
    }
    setSending(true);
    setReplyError(null);
    try {
      set(await replyTenantTicket(token, ticket.id, reply.trim()));
      setReply("");
      toast(tx("已回复平台", "Reply sent to the platform"));
    } catch (err) {
      if (!handleAuthFailure(err)) setReplyError(err instanceof ApiError && err.status < 500 && err.code !== "VALIDATION_FAILED" ? (lang === "en" ? apiErrorEnglish(err) : err.message) : tx(`${failureText(err, "回复", lang)}你写的内容还在。`, `${failureText(err, "回复", lang)} What you wrote is still here.`));
    } finally {
      setSending(false);
    }
  };
  return shell(
    <>
      {waiting && (
        <Alert kind="warning">
          <strong className="alert__title">{tx("平台在等你们回复", "The platform is waiting for your reply")}</strong>
          <span>{tx(`请在 ${formatLocalDateTime(ticket.tenant_reply_due_at ?? "")} 之前回复并说明情况；超时视为认可。`, `Reply with the facts by ${formatLocalDateTime(ticket.tenant_reply_due_at ?? "")}; no reply counts as accepting.`)}</span>
        </Alert>
      )}
      {appealOpen(detail, new Date()) && (
        <Alert kind="info">
          <strong className="alert__title">{tx("这个判定对你们不利，可以申诉一次", "This decision is against you; you can appeal once")}</strong>
          <span>{tx(`判定后 7 天内（到 ${formatLocalDateTime(ticket.appeal_until ?? "")}）。`, `Within 7 days of the decision (until ${formatLocalDateTime(ticket.appeal_until ?? "")}).`)}</span>
        </Alert>
      )}
      <div className="detail-layout">
        <div className="detail-layout__main">
          <section className="card" aria-labelledby="tenant-ticket-summary">
            <div className="card__title-row">
              <h2 className="card__title" id="tenant-ticket-summary">
                {ticket.subject}
              </h2>
              <StatusBadge {...(waiting ? { tone: "warning" as const, label: tx("等你们回复", "Awaiting your reply") } : ticketStatusBadge(ticket.status, lang))} />
            </div>
            <p className="prewrap">{ticket.description}</p>
            <dl className="details">
              <Detail label={tx("类型", "Type")}>{ticketTypeName(ticket.type, lang)}</Detail>
              <Detail label={tx("谁提出的", "Raised by")}>{(lang === "en" ? TICKET_SOURCE_NAMES_EN : TICKET_SOURCE_NAMES)[ticket.source]}</Detail>
              <Detail label={tx("订单", "Order")}>{canOrders ? <Link className="link mono" to={orderPath(ticket.order.id)}>{ticket.order.order_no}</Link> : <span className="mono">{ticket.order.order_no}</span>}</Detail>
              <Detail label={tx("创建时间", "Created")}>
                <LocalTime iso={ticket.created_at} />
              </Detail>
              {ticket.parent_ticket_id !== null && (
                <Detail label={tx("申诉的是", "Appealing")}>
                  <Link className="link" to={tenantTicketPath(ticket.parent_ticket_id)}>
                    {tx("原来的工单", "Original ticket")}
                  </Link>
                </Detail>
              )}
            </dl>
          </section>
          <section className="card" aria-labelledby="tenant-ticket-messages">
            <h2 className="card__title" id="tenant-ticket-messages">
              {tx("和平台的对话", "Conversation with the platform")}
            </h2>
            {detail.messages.length === 0 ? (
              <p className="table__muted">{tx("还没有对话。", "No messages yet.")}</p>
            ) : (
              <ol className="thread">
                {detail.messages.map((message) => (
                  <li key={message.id} className="thread__item">
                    <span className="thread__meta">
                      <span>{authorText(message, NO_NAMES, "tenant", lang)}</span>
                      <LocalTime iso={message.created_at} />
                    </span>
                    <p className="thread__body">{message.body}</p>
                  </li>
                ))}
              </ol>
            )}
            {canManage && active && (
              <form className="form" onSubmit={(event) => void send(event)} noValidate>
                <TextAreaField label={tx("回复平台", "Reply to the platform")} maxLength={4000} rows={4} value={reply} readOnly={sending} errors={replyError === null ? [] : [replyError]} onChange={(event) => setReply(event.target.value)} hint={tx("说明当时的情况；司机的到达屏、举牌、联系记录照片在订单详情的「证据」里，平台看得到。", "Describe what happened. The driver’s arrivals board, name sign and contact photos are under “Evidence” in the order details, and the platform can see them.")} />
                <div className="action-row">
                  <Button type="submit" variant="primary" loading={sending} loadingText={tx("发送中…", "Sending…")}>
                    {tx("回复", "Reply")}
                  </Button>
                </div>
              </form>
            )}
            {!canManage && active && <p className="table__muted">{tx("你可以查看，但没有回复工单的权限。", "You can view this ticket but do not have permission to reply.")}</p>}
          </section>
        </div>
        <aside className="detail-layout__aside" aria-label={tx("判定", "Decision")}>
          <section className="card" aria-labelledby="tenant-ticket-decision">
            <h2 className="card__title" id="tenant-ticket-decision">
              {tx("判定", "Decision")}
            </h2>
            {ticket.outcome === null ? (
              <p className="table__muted">{tx("还没有判定。", "No decision yet.")}</p>
            ) : (
              <dl className="details">
                <Detail label={tx("结论", "Outcome")}>{outcomeName(ticket.type, ticket.outcome, lang)}</Detail>
                {ticket.liable_party !== null && <Detail label={tx("责任方", "Liable party")}>{ticket.liable_party === "tenant" ? tx("你们", "You") : tx(LIABLE_PARTY_NAMES.platform, "Platform")}</Detail>}
                <Detail label={tx("判定时间", "Decided at")}>
                  <LocalTime iso={ticket.decided_at} />
                </Detail>
                {ticket.decision_note !== null && (
                  <Detail label={tx("说明", "Notes")}>
                    <span className="prewrap">{ticket.decision_note}</span>
                  </Detail>
                )}
                {ticket.appeal_until !== null && (
                  <Detail label={tx("可以申诉到", "Appeal until")}>
                    <LocalTime iso={ticket.appeal_until} />
                  </Detail>
                )}
              </dl>
            )}
            {detail.appeal !== null && (
              <p>
                {tx("已申诉：", "Appealed: ")}
                <Link className="link mono" to={tenantTicketPath(detail.appeal.id)}>
                  {detail.appeal.ticket_no}
                </Link>
                {lang === "en" ? ` (${ticketStatusBadge(detail.appeal.status, lang).label}${detail.appeal.outcome === null ? "" : `, ${outcomeName("tenant_appeal", detail.appeal.outcome, lang)}`})` : `（${TICKET_STATUS_BADGES[detail.appeal.status].label}${detail.appeal.outcome === null ? "" : `，${outcomeName("tenant_appeal", detail.appeal.outcome)}`}）`}
              </p>
            )}
            {canManage && appealOpen(detail, new Date()) && (
              <div className="action-row">
                <Button onClick={() => setAppealing(true)}>{tx("申诉", "Appeal")}</Button>
              </div>
            )}
          </section>
          {detail.deductions.length > 0 && (
            <section className="card" aria-labelledby="tenant-ticket-deductions">
              <h2 className="card__title" id="tenant-ticket-deductions">
                {tx("你们承担的款项", "Amounts you bear")}
              </h2>
              <ul className="plain-list">
                {detail.deductions.map((deduction) => (
                  <li key={deduction.id}>
                    <span className="badge-row">
                      <span>{`${deductionKindName(deduction.kind, lang)} ${moneyLabel(deduction.amount)}`}</span>
                      <StatusBadge {...deductionStatusBadge(deduction.status, lang)} />
                    </span>
                    <span className="table__muted">{`${deductionBasisText(deduction.kind, deduction.basis, deduction.amount.currency, lang)}${deduction.waive_reason ? tx(`；免除说明：${deduction.waive_reason}`, `; waiver note: ${deduction.waive_reason}`) : ""}`}</span>
                  </li>
                ))}
              </ul>
              <p className="table__muted">
                {tx("在账单里扣。全部款项见", "Deducted in your statements. See all items in")}
                <Link className="link" to={DEDUCTIONS_PATH}>
                  {tx("违约金与扣款", "Penalties and deductions")}
                </Link>
                。
              </p>
            </section>
          )}
        </aside>
      </div>
      {appealing && (
        <AppealDialog
          detail={detail}
          onClose={() => {
            setAppealing(false);
            reload();
          }}
          onDone={(created) => {
            setAppealing(false);
            toast(tx(`已提交申诉「${created.ticket.ticket_no}」`, `Appeal ${created.ticket.ticket_no} submitted`));
            void navigate(tenantTicketPath(created.ticket.id));
          }}
        />
      )}
    </>,
  );
}

const TENANT_CREATE_TYPES = ["lost_and_found", "other"] as const;

/** 就一张订单发起工单：失物招领、其他（申诉在要申诉的那张工单里点）。 */
export function TenantTicketNewPage() {
  const lang = useConsoleLang();
  const tx = (zh: string, en: string): string => zhEn(lang, zh, en);
  const { portal, account, token, handleAuthFailure } = usePortalSession();
  useDocumentTitle(tx(`发起工单 · NOZOMI ${portal.name}`, "Open a ticket · NOZOMI Supplier console"));
  const canManage = useTenantCan("ticket.manage");
  const navigate = useNavigate();
  const toast = useToast();
  const [params] = useSearchParams();
  const orderId = uuidOrNull(params.get("order"));
  const [type, setType] = useState<(typeof TENANT_CREATE_TYPES)[number] | null>(null);
  const [subject, setSubject] = useState("");
  const [description, setDescription] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [problem, setProblem] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const shell = (content: ReactNode): ReactNode => (
    <AppShell pageName={tx("发起工单", "Open a ticket")} trail={[{ label: tx("工单", "Tickets"), to: TENANT_TICKETS_PAGE }]}>
      <Page title={tx("发起工单", "Open a ticket")} width="form">
        {content}
      </Page>
    </AppShell>
  );
  if (account.status === "ready" && !canManage) return shell(NO_ACCESS);
  if (orderId === null) return shell(<StateBlock tone="neutral" title={tx("请从订单详情发起", "Open it from the order details")} description={tx("工单要绑定一张订单：在订单详情里点「就这一单发起工单」。要对平台的判定申诉，在那张工单里点「申诉」。", "A ticket belongs to an order: in the order details, click “Open a ticket about this order”. To appeal a platform decision, click “Appeal” in that ticket.")} action={<LinkButton variant="secondary" to="/orders">{tx("去订单", "Go to orders")}</LinkButton>} />);
  const submit = async (event: FormEvent): Promise<void> => {
    event.preventDefault();
    const found: Record<string, string> = {};
    if (type === null) found["type"] = tx("请选择类型", "Choose a type");
    if (subject.trim() === "") found["subject"] = tx("请写标题", "Enter a title");
    if (description.trim() === "") found["description"] = tx("请写清楚是什么事", "Describe what happened");
    setErrors(found);
    if (Object.keys(found).length > 0 || type === null) return;
    setBusy(true);
    setProblem(null);
    try {
      const created = await createTenantTicket(token, { type, order_id: orderId, parent_ticket_id: null, subject: subject.trim(), description: description.trim() });
      toast(tx(`已发起工单「${created.ticket.ticket_no}」`, `Ticket ${created.ticket.ticket_no} opened`));
      void navigate(tenantTicketPath(created.ticket.id));
    } catch (err) {
      if (!handleAuthFailure(err)) setProblem(err instanceof ApiError && err.status === 404 ? tx("找不到这张订单，或它不是你们的。", "Order not found, or it is not yours.") : err instanceof ApiError && err.status < 500 && err.code !== "VALIDATION_FAILED" ? err.message : tx(`${failureText(err, "发起工单", lang)}你填写的内容还在。`, `${failureText(err, "发起工单", lang)} What you entered is still here.`));
    } finally {
      setBusy(false);
    }
  };
  return shell(
    <form className="form" onSubmit={(event) => void submit(event)} noValidate>
      <div role="alert">{problem !== null && <Alert kind="danger">{problem}</Alert>}</div>
      <p>
        {tx("订单：", "Order: ")}
        <Link className="link" to={orderPath(orderId)}>
          {tx("回到订单详情", "Back to order details")}
        </Link>
      </p>
      <RadioGroup
        legend={tx("类型", "Type")}
        name="tenant-ticket-type"
        required
        value={type}
        options={[
          { value: "lost_and_found", label: ticketTypeName("lost_and_found", lang), hint: tx("客人把东西落在车上：写清楚是什么、现在在哪、怎么归还", "The customer left something in the vehicle: say what it is, where it is now and how it will be returned") },
          { value: "other", label: ticketTypeName("other", lang), hint: tx("需要平台跟进的其他事", "Anything else the platform needs to follow up") },
        ]}
        errors={errors["type"] ? [errors["type"]] : []}
        onChange={(value) => setType(value)}
      />
      <TextField label={tx("标题", "Title")} required maxLength={200} value={subject} errors={errors["subject"] ? [errors["subject"]] : []} onChange={(event) => setSubject(event.target.value)} />
      <TextAreaField label={tx("说明", "Notes")} required maxLength={4000} rows={5} value={description} errors={errors["description"] ? [errors["description"]] : []} onChange={(event) => setDescription(event.target.value)} />
      <div className="form__actions">
        <LinkButton variant="text" to={orderPath(orderId)}>
          {tx("取消", "Cancel")}
        </LinkButton>
        <Button type="submit" variant="primary" loading={busy} loadingText={tx("提交中…", "Submitting…")}>
          {tx("发起工单", "Open a ticket")}
        </Button>
      </div>
    </form>,
  );
}
