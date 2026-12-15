/**
 * 供应商后台「账单」（M4-03；接口 M5-01，ADR 0040；页面说明 docs/design/pages/finance.md 第 4 节）：
 * - 列表、详情（`statement.read`：管理员、财务、只读）：每月一张（一种币种一张），小计、明细、经过；
 * - 确认、提异议（`statement.confirm`：管理员、财务）：出账（或平台答复异议）后 7 天内；不确认也不提异议的，到期视为确认。
 * 规则 4：金额都是你们的结算币种（结算价、应得、应扣款项），没有对外价和加价比例；平台员工是谁、付款复核的说明不给供应商。
 */
import { useConsoleLang } from "../../lib/console-lang-context.tsx";
import { type ConsoleLang, zhEn } from "../../lib/console-lang.ts";
import { STATEMENT_STATUSES, type StatementStatus } from "@nozomi/domain";
import { type ReactNode, useState } from "react";
import { Link, useParams, useSearchParams } from "react-router";
import { ApiError } from "../../api/client.ts";
import { type TenantStatement, type TenantStatementDetail, confirmStatement, disputeStatement, getTenantStatement, listTenantStatements } from "../../api/billing.ts";
import { usePortalSession } from "../../auth/PortalSession.tsx";
import { Alert } from "../../components/Alert.tsx";
import { AppShell, Page } from "../../components/AppShell.tsx";
import { Button } from "../../components/Button.tsx";
import { type Column, DataTable } from "../../components/DataTable.tsx";
import { Dialog } from "../../components/Dialog.tsx";
import { SelectField } from "../../components/FormFields.tsx";
import { NoteDialog } from "../../components/NoteDialog.tsx";
import { Skeleton, StateBlock } from "../../components/States.tsx";
import { StatusBadge } from "../../components/StatusBadge.tsx";
import { useToast } from "../../components/Toast.tsx";
import { EVENT_NAMES, EVENT_NAMES_EN, TENANT_STATEMENTS_PAGE, statementStatusBadge, lineKindName, periodText, tenantStatementActions, tenantStatementPath } from "../../lib/billing-display.ts";
import { orderPath } from "../../lib/dispatch-display.ts";
import { failureText } from "../../lib/failure.ts";
import { formatLocalDateTime } from "../../lib/master-display.ts";
import { moneyLabel } from "../../lib/order-center-display.ts";
import { useDocumentTitle } from "../../lib/use-document-title.ts";
import { useLoad } from "../../lib/use-load.ts";
import { useTenantCan } from "../../lib/use-master-access.ts";
import { StatementLineTable } from "../platform/FinancePages.tsx";
import { TENANT_PAYOUT_ACCOUNTS_PAGE } from "../../lib/bank-file-display.ts";
import { Detail, LocalTime, NO_ACCESS, tableStateOf } from "../platform/order-center-parts.tsx";

const ACTOR_TEXT: Readonly<Record<"tenant_user" | "platform_user" | "system", string>> = { tenant_user: "你们", platform_user: "平台", system: "系统" };
const ACTOR_TEXT_EN: Readonly<Record<"tenant_user" | "platform_user" | "system", string>> = { tenant_user: "You", platform_user: "Platform", system: "System" };

function statementFailure(err: ApiError, lang: ConsoleLang): string | null {
  const tx = (zh: string, en: string): string => zhEn(lang, zh, en);
  if (err.code === "STATEMENT_CONFIRM_PERIOD_OVER") return tx("确认期已经过了，账单已视为确认，不能再提异议。有问题请联系平台的财务。", "The confirmation period is over; the statement is treated as confirmed and can no longer be disputed. Contact the platform's finance team if there is a problem.");
  if (err.code === "STATEMENT_STATE_INVALID") return tx("账单的状态刚变了（平台可能刚答复或作废了它）。关掉对话框后页面会刷新。", "The statement's status just changed (the platform may have replied or voided it). The page refreshes after you close this dialog.");
  return null;
}

export function TenantStatementListPage() {
  const lang = useConsoleLang();
  const tx = (zh: string, en: string): string => zhEn(lang, zh, en);
  const { portal, account } = usePortalSession();
  useDocumentTitle(tx(`账单 · NOZOMI ${portal.name}`, "Statements · NOZOMI Supplier console"));
  const canRead = useTenantCan("statement.read");
  const [params, setParams] = useSearchParams();
  const statusParam = params.get("status");
  const status = (STATEMENT_STATUSES as readonly string[]).includes(statusParam ?? "") ? (statusParam as StatementStatus) : null;
  const { state, reload } = useLoad<{ items: TenantStatement[] }>(`tenant-statements|${status ?? ""}`, canRead ? (t) => listTenantStatements(t, status === null ? {} : { status }) : null);
  const shell = (content: ReactNode): ReactNode => (
    <AppShell pageName={tx("账单", "Statements")}>
      <Page title={tx("账单", "Statements")}>{content}</Page>
    </AppShell>
  );
  if (account.status === "ready" && !canRead) return shell(NO_ACCESS);
  const columns: Column<TenantStatement>[] = [
    { key: "no", header: tx("账单号", "Statement no."), cell: (row) => <Link className="link mono" to={tenantStatementPath(row.id)}>{row.statement_no}</Link> },
    { key: "period", header: tx("周期", "Period"), cell: (row) => periodText(row.period, lang) },
    { key: "status", header: tx("状态", "Status"), cell: (row) => <StatusBadge {...statementStatusBadge(row.status, lang)} /> },
    { key: "total", header: tx("合计（平台应付你们）", "Total (payable to you)"), align: "end", cardLabel: true, cell: (row) => <span className="amount">{moneyLabel(row.total)}</span> },
    { key: "confirm", header: tx("确认期截止", "Confirm by"), cardLabel: true, cell: (row) => (row.status === "issued" ? <LocalTime iso={row.confirm_due_at} /> : "—") },
    { key: "pay", header: tx("付款日", "Payment date"), cardLabel: true, cell: (row) => row.payout_on ?? row.pay_due_on },
  ];
  return shell(
    <>
      <p className="page__lead">{tx("每月 1 日起平台给你们出上个月的账（按订单的服务日期，城市当地日期）：已完成订单的结算价、客人未出现、有偿取消的应得、事后加收，减去违约金、救援差价、客人赔付等应扣款项。出账后 7 天内请核对并确认，有问题提异议；到期不处理视为确认。次月 20 日付款。", "From the 1st of each month the platform issues your statement for the previous month (by the orders’ service dates, local to the city): settlements for completed orders, customer no-shows, your share of paid cancellations and extra charges, minus penalties, rescue price differences, customer compensation and other deductions. Check and confirm within 7 days of issue, or dispute it if something is wrong; no action by the deadline counts as confirmed. Payment is on the 20th of the following month.")}</p>
      <p>
        <Link className="link" to={TENANT_PAYOUT_ACCOUNTS_PAGE}>
          {tx("收款账户", "Payout account")}
        </Link>
        {tx("：平台把钱付到这里，换账户也在这里提交。", ": the platform pays you here; to change accounts, submit it here too.")}
      </p>
      <div className="filter-bar" role="search">
        <SelectField inline label={tx("状态", "Status")} value={status ?? "all"} options={[{ value: "all", label: tx("全部", "All") }, ...STATEMENT_STATUSES.map((value) => ({ value, label: statementStatusBadge(value, lang).label }))]} onChange={(value) => setParams(value === "all" ? {} : { status: value }, { replace: true })} />
      </div>
      <div className="card-table">
        <DataTable
          label={tx("账单", "Statements")}
          columns={columns}
          rows={state.data?.items ?? []}
          rowKey={(row) => row.id}
          state={tableStateOf(state.status, state.data !== null)}
          onRetry={reload}
          empty={<StateBlock tone="neutral" title={status === null ? tx("还没有账单", "No statements yet") : tx("没有符合条件的账单", "No matching statements")} description={tx("有结案的订单（已完成、客人未出现、有偿取消）后，下个月 1 日起会出现这一期的账单。", "Once you have closed orders (completed, customer no-show, paid cancellation), the statement for that month appears from the 1st of the next month.")} />}
        />
      </div>
    </>,
  );
}

/** 确认账单：确认后等平台付款复核，不能再提异议。 */
function ConfirmDialog({ statement, onClose, onDone }: { statement: TenantStatementDetail; onClose(): void; onDone(next: TenantStatementDetail): void }) {
  const lang = useConsoleLang();
  const tx = (zh: string, en: string): string => zhEn(lang, zh, en);
  const { token, handleAuthFailure } = usePortalSession();
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<{ text: string; final: boolean } | null>(null);
  const submit = async (): Promise<void> => {
    setBusy(true);
    setProblem(null);
    try {
      onDone((await confirmStatement(token, statement.id)).statement);
    } catch (err) {
      if (handleAuthFailure(err)) return;
      const final = err instanceof ApiError && err.status < 500 && err.status !== 429;
      setProblem({ text: (err instanceof ApiError ? statementFailure(err, lang) : null) ?? failureText(err, "确认", lang), final });
    } finally {
      setBusy(false);
    }
  };
  return (
    <Dialog
      open
      title={tx("确认这张账单？", "Confirm this statement?")}
      busy={busy}
      onClose={onClose}
      footer={
        <>
          <Button variant="text" disabled={busy} onClick={onClose}>
            {problem?.final ? tx("知道了", "Got it") : tx("取消", "Cancel")}
          </Button>
          {!problem?.final && (
            <Button variant="primary" loading={busy} loadingText={tx("确认中…", "Confirming…")} onClick={() => void submit()}>
              {tx("确认账单", "Confirm statement")}
            </Button>
          )}
        </>
      }
    >
      <div role="alert">{problem !== null && <Alert kind="danger">{problem.text}</Alert>}</div>
      <p>{tx(`${periodText(statement.period)}：合计 ${moneyLabel(statement.total)}，${statement.line_count} 条明细。`, `${periodText(statement.period, "en")}: total ${moneyLabel(statement.total)}, ${statement.line_count} line items.`)}</p>
      <p>{tx("确认后平台的财务做付款复核，按付款日付款；确认后不能再提异议。", "After you confirm, the platform's finance team reviews the payment and pays on the payment date. You cannot dispute it after confirming.")}</p>
    </Dialog>
  );
}

export function TenantStatementDetailPage() {
  const lang = useConsoleLang();
  const tx = (zh: string, en: string): string => zhEn(lang, zh, en);
  const { id = "" } = useParams();
  const { portal, account, token } = usePortalSession();
  const canRead = useTenantCan("statement.read");
  const canConfirm = useTenantCan("statement.confirm");
  const canOrders = useTenantCan("order.read");
  const toast = useToast();
  const { state, reload, set } = useLoad<{ statement: TenantStatementDetail }>(`tenant-statement|${id}`, canRead ? (t) => getTenantStatement(t, id) : null);
  const [dialog, setDialog] = useState<"confirm" | "dispute" | null>(null);
  const statement = state.data?.statement ?? null;
  const title = statement === null ? tx("账单", "Statements") : tx(`账单 ${statement.statement_no}`, `Statement ${statement.statement_no}`);
  useDocumentTitle(tx(`${title} · NOZOMI ${portal.name}`, `${title} · NOZOMI Supplier console`));
  const shell = (content: ReactNode): ReactNode => (
    <AppShell pageName={title} trail={[{ label: tx("账单", "Statements"), to: TENANT_STATEMENTS_PAGE }]}>
      <Page title={title}>{content}</Page>
    </AppShell>
  );
  if (account.status === "ready" && !canRead) return shell(NO_ACCESS);
  if (state.status === "not-found") return shell(<StateBlock tone="neutral" title={tx("找不到这张账单", "Statement not found")} description={tx("可能是链接写错了。", "The link may be wrong.")} />);
  if (statement === null) {
    return shell(state.status === "error" ? <StateBlock title={tx("加载失败", "Could not load")} description={tx("请检查网络后重试。", "Check your network and try again.")} action={<Button variant="secondary" onClick={reload}>{tx("重试", "Try again")}</Button>} /> : <Skeleton lines={["medium", "long", "long"]} />);
  }
  const actions = tenantStatementActions(statement.status);
  const lines = statement.status === "void" ? statement.lines : statement.lines.filter((line) => !line.voided);
  return shell(
    <>
      {statement.status === "issued" && (
        <Alert kind="info">
          <strong className="alert__title">{tx("请核对并确认", "Please check and confirm")}</strong>
          <span>{tx(`${formatLocalDateTime(statement.confirm_due_at)} 之前确认或提异议；到期不处理视为确认。`, `Confirm or dispute by ${formatLocalDateTime(statement.confirm_due_at)}; no action by then counts as confirmed.`)}</span>
        </Alert>
      )}
      {statement.status === "disputed" && (
        <Alert kind="warning">
          <strong className="alert__title">{tx("你们提了异议，等平台答复", "You disputed this; waiting for the platform's reply")}</strong>
          <span className="prewrap">{statement.dispute_reason ?? ""}</span>
        </Alert>
      )}
      {statement.status === "void" && <Alert kind="info">{tx(`这张账单已作废：${statement.void_reason ?? ""}。平台按现在的数据重出了这一期的账单，请看账单列表。`, `This statement was voided: ${statement.void_reason ?? ""}. The platform reissued this period from current data; see the statement list.`)}</Alert>}
      <section className="card" aria-labelledby="tenant-statement-summary">
        <div className="card__title-row">
          <h2 className="card__title" id="tenant-statement-summary">
            {periodText(statement.period, lang)}
          </h2>
          <StatusBadge {...statementStatusBadge(statement.status, lang)} />
        </div>
        <dl className="details">
          <Detail label={tx("合计（平台应付你们）", "Total (payable to you)")}>
            <strong className="amount">{moneyLabel(statement.total)}</strong>
          </Detail>
          <Detail label={tx("币种", "Currency")}>{statement.currency}</Detail>
          <Detail label={tx("出账时间", "Issued at")}>
            <LocalTime iso={statement.issued_at} />
          </Detail>
          <Detail label={tx("确认", "Confirmation")}>{statement.confirmed_at === null ? "—" : <>{statement.confirmed_by_type === "system" ? tx("确认期满，视为确认 · ", "Confirmation period ended, treated as confirmed · ") : tx("你们确认 · ", "Confirmed by you · ")}<LocalTime iso={statement.confirmed_at} /></>}</Detail>
          <Detail label={tx("应付日", "Payable on")}>{statement.pay_due_on}</Detail>
          <Detail label={tx("付款日", "Payment date")}>{statement.payout_on ?? "—"}</Detail>
          {statement.bank_reference !== null && <Detail label={tx("银行流水号", "Bank reference")}><span className="mono">{statement.bank_reference}</span></Detail>}
        </dl>
        {canConfirm && (actions.confirm || actions.dispute) && (
          <div className="action-row">
            {actions.confirm && (
              <Button variant="primary" onClick={() => setDialog("confirm")}>
                {tx("确认账单", "Confirm statement")}
              </Button>
            )}
            {actions.dispute && <Button onClick={() => setDialog("dispute")}>{tx("提异议", "Dispute")}</Button>}
          </div>
        )}
        {!canConfirm && (actions.confirm || actions.dispute) && <p className="table__muted">{tx("你可以查看，但没有确认账单的权限（管理员、财务可以）。", "You can view this statement but cannot confirm it (administrators and finance can).")}</p>}
      </section>

      <section className="card" aria-labelledby="tenant-statement-subtotals">
        <h2 className="card__title" id="tenant-statement-subtotals">
          {tx("小计", "Subtotals")}
        </h2>
        <dl className="details">
          {statement.summary.map((entry) => (
            <Detail key={entry.kind} label={tx(`${lineKindName(entry.kind)}（${entry.count} 条）`, `${lineKindName(entry.kind, "en")} (${entry.count})`)}>
              <span className="amount">{moneyLabel(entry.amount)}</span>
            </Detail>
          ))}
        </dl>
      </section>

      <section className="card" aria-labelledby="tenant-statement-lines">
        <h2 className="card__title" id="tenant-statement-lines">
          {tx("明细", "Line items")}
        </h2>
        <p className="table__muted">{tx("正数是平台付给你们的，负数是从应付里扣的。服务日期是城市当地日期；「往期调整」是上一期出账时还没结案、这一期补上的。", "Positive amounts are paid to you; negative amounts are deducted from what you are owed. Service dates are local dates of the city. “Prior-period adjustment” means it was not closed when the last statement was issued and is added in this one.")}</p>
        <StatementLineTable lines={lines} lang={lang} {...(canOrders ? { orderHref: orderPath } : {})} />
      </section>

      <section className="card" aria-labelledby="tenant-statement-events">
        <h2 className="card__title" id="tenant-statement-events">
          {tx("经过", "History")}
        </h2>
        <ol className="thread">
          {statement.events.map((event, index) => (
            <li key={`${event.at}-${index}`} className="thread__item">
              <span className="thread__meta">
                <span>{lang === "en" ? `${EVENT_NAMES_EN[event.action]} · ${ACTOR_TEXT_EN[event.actor_type]}` : `${EVENT_NAMES[event.action]} · ${ACTOR_TEXT[event.actor_type]}`}</span>
                <LocalTime iso={event.at} />
              </span>
              {event.note !== null && <p className="thread__body">{event.note}</p>}
            </li>
          ))}
        </ol>
      </section>

      {dialog === "confirm" && (
        <ConfirmDialog
          statement={statement}
          onClose={() => {
            setDialog(null);
            reload();
          }}
          onDone={(next) => {
            set({ statement: next });
            setDialog(null);
            toast(tx("已确认账单", "Statement confirmed"));
          }}
        />
      )}
      {dialog === "dispute" && (
        <NoteDialog
          title={tx("对这张账单提异议", "Dispute this statement")}
          intro={<p>{tx("平台的财务会核对并答复；答复后账单回到「待确认」，再给 7 天确认。有异议的账单不会到期自动确认。", "The platform’s finance team will check and reply. After the reply, the statement goes back to “To confirm” with another 7 days to confirm. Disputed statements are not confirmed automatically.")}</p>}
          label={tx("哪里不对", "What is wrong")}
          missing={tx("请写清楚哪一条不对、应该是多少", "Say which line is wrong and what it should be")}
          hint={tx("如「订单 NZ… 的停车费 JPY 1,500 没有算进来」", "e.g. “The JPY 1,500 parking fee on order NZ… is missing”")}
          maxLength={500}
          confirmText={tx("提交异议", "Submit dispute")}
          busyText={tx("提交中…", "Submitting…")}
          action={tx("提交", "Submit")}
          describe={(err) => statementFailure(err, lang)}
          onClose={() => {
            setDialog(null);
            reload();
          }}
          onSubmit={async (reason) => {
            set({ statement: (await disputeStatement(token, statement.id, reason)).statement });
            setDialog(null);
            toast(tx("已提交异议，等平台答复", "Dispute submitted; waiting for the platform's reply"));
          }}
        />
      )}
    </>,
  );
}
