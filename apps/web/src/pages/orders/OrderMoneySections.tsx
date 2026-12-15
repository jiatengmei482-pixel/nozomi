/**
 * 供应商订单详情里的取消、改单、事后加收（M3-03，ADR 0029）。规则 4：这里只有结算价一侧的金额（你报的、你应得的），没有客人付的。
 * - 取消规则：这一单适用的阶梯（下单时的平台政策，只读）；取消了的写出扣款比例和你应得的；
 * - 改单：客人改了什么（改前改后）；客人的修改申请：同意、标记调整中、拒绝（必填原因）（`order.dispatch`，ADR 0060）；
 * - 事后加收（`order.extra_charge`：管理员、调度、财务）：服务结束 24 小时内提交；48 小时异议期内可以撤回。包车一口价已含高速费、停车费（ADR 0070），
 *   类型里只有分界前下的包车单还有高速费、停车费（要附票据照片）。
 */
import { useState } from "react";
import { useConsoleLang } from "../../lib/console-lang-context.tsx";
import { zhEn } from "../../lib/console-lang.ts";
import type { TenantOrder } from "../../api/dispatch.ts";
import { type ChangeDecision, type ExtraCharge, type OrderChange, decideChange, submitExtraCharge, uploadReceipt, withdrawExtraCharge } from "../../api/order-money.ts";
import { ApiError } from "../../api/client.ts";
import { usePortalSession } from "../../auth/PortalSession.tsx";
import { Alert } from "../../components/Alert.tsx";
import { Button } from "../../components/Button.tsx";
import { Dialog } from "../../components/Dialog.tsx";
import { SelectField } from "../../components/FormFields.tsx";
import { StatusBadge } from "../../components/StatusBadge.tsx";
import { TextField } from "../../components/TextField.tsx";
import { useToast } from "../../components/Toast.tsx";
import { formatInZone, moneyText } from "../../lib/dispatch-display.ts";
import { failureText } from "../../lib/failure.ts";
import { changeFreeWaitPreview } from "../../lib/free-wait-display.ts";
import { CHANGE_FIELD_NAMES, REVIEW_REASON_NAMES, REVIEW_REASON_NAMES_EN, changeFieldName, changeStatusBadge, extraStatusBadge, amountToMinor, cancelReasonName, changeValueText, extraTypeName, extraTypesFor, levelName, receiptTypesOffered, tiersText } from "../../lib/order-money-display.ts";
import { type ExtraChargeType, extraChargeNeedsReceipt } from "@nozomi/domain";

export function CancellationSection({ order }: { order: TenantOrder }) {
  const lang = useConsoleLang();
  const tx = (zh: string, en: string): string => zhEn(lang, zh, en);
  return (
    <section className="card">
      <h2 className="card__title">{tx("取消规则", "Cancellation rules")}</h2>
      <dl className="details">
        <div className="details__item">
          <dt>{tx("这一单的取消阶梯", "Cancellation tiers for this order")}</dt>
          <dd>{order.cancel_policy === null ? tx("按平台现在的取消政策", "Per the platform’s current cancellation policy") : `${levelName(order.cancel_policy.level, lang)}${tx("：", ": ")}${tiersText(order.cancel_policy.tiers, lang)}`}</dd>
        </div>
        {order.cancellation !== null && (
          <>
            <div className="details__item">
              <dt>{tx("取消原因", "Cancellation reason")}</dt>
              <dd>{cancelReasonName(order.cancel_reason, lang)}</dd>
            </div>
            <div className="details__item">
              <dt>{tx("你应得", "Your share")}</dt>
              <dd>{tx(`${moneyText(order.cancellation.tenant_share)}（结算价 × ${order.cancellation.fee_bp / 100}%）`, `${moneyText(order.cancellation.tenant_share)} (settlement × ${order.cancellation.fee_bp / 100}%)`)}</dd>
            </div>
          </>
        )}
      </dl>
      <p className="field__hint">{tx("取消政策由平台按品类和车型级别统一规定；客人取消时按上面的阶梯扣款，你得结算价 × 同一比例。航班取消（有证明）、不可抗力、平台或供应商原因的取消不扣款。", "The platform sets the cancellation policy by service type and vehicle class. When a customer cancels, the fee follows the tiers above and you receive the settlement price × the same percentage. No fee for flight cancellations (with proof), force majeure, or cancellations caused by the platform or supplier.")}</p>
    </section>
  );
}

/** 拒绝要写原因：只留在后台，不给客人看（ADR 0060）。 */
function RejectChangeDialog({ busy, problem, onClose, onSubmit }: { busy: boolean; problem: string | null; onClose(): void; onSubmit(note: string): void }) {
  const lang = useConsoleLang();
  const tx = (zh: string, en: string): string => zhEn(lang, zh, en);
  const [note, setNote] = useState("");
  const [missing, setMissing] = useState(false);
  return (
    <Dialog
      open
      title={tx("拒绝这次修改", "Decline this change")}
      size="form"
      busy={busy}
      onClose={onClose}
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            {tx("返回", "Back")}
          </Button>
          <Button
            variant="primary"
            loading={busy}
            onClick={() => {
              if (note.trim() === "") setMissing(true);
              else onSubmit(note.trim());
            }}
          >
            {tx("确认拒绝", "Decline")}
          </Button>
        </>
      }
    >
      {problem !== null && <Alert kind="danger">{problem}</Alert>}
      <p>{tx("拒绝后原预约不变，客人补过的差价退回，客人会收到结果邮件，可能免费取消。", "If you decline, the original booking stays as it is, any difference the customer paid is refunded, the customer gets an email about it, and they may cancel for free.")}</p>
      <TextField label={tx("拒绝原因", "Reason for declining")} required value={note} maxLength={500} hint={tx("只留在后台和操作记录里，不会给客人看。", "Kept only in the console and the activity log; the customer will not see it.")} errors={missing ? [tx("请写拒绝原因", "Enter a reason")] : []} onChange={(event) => setNote(event.target.value)} />
    </Dialog>
  );
}

const OPEN_CHANGE: readonly OrderChange["status"][] = ["pending_confirmation", "adjusting"];

export function ChangesSection({ order, changes, canDecide, driverEmailState, onChanged }: { order: TenantOrder; changes: readonly OrderChange[]; canDecide: boolean; driverEmailState: string | null; onChanged(): void }) {
  const lang = useConsoleLang();
  const tx = (zh: string, en: string): string => zhEn(lang, zh, en);
  const { token, handleAuthFailure } = usePortalSession();
  const toast = useToast();
  const [busy, setBusy] = useState<string | null>(null);
  const [rejecting, setRejecting] = useState<OrderChange | null>(null);
  const [problem, setProblem] = useState<string | null>(null);
  if (changes.length === 0) return null;
  const DONE: Readonly<Record<ChangeDecision, string>> = lang === "en" ? { confirm: "Accepted. The order has been updated.", reject: "Declined: the original booking stays, and the customer has been told.", adjusting: "Marked as adjusting" } : { confirm: "已同意，订单已更新", reject: "已拒绝：原预约不变，已告诉客人", adjusting: "已标记调整中" };
  const NAMES: Readonly<Record<ChangeDecision, string>> = { confirm: "同意", reject: "拒绝", adjusting: "标记调整中" };
  const decide = async (change: OrderChange, decision: ChangeDecision, note: string | null): Promise<void> => {
    setBusy(change.id);
    setProblem(null);
    try {
      await decideChange(token, order.id, change.id, decision, note);
      toast(DONE[decision]);
      setRejecting(null);
    } catch (err) {
      if (handleAuthFailure(err)) return;
      if (err instanceof ApiError && err.code === "CHANGE_NOT_SERVICEABLE") toast(tx("新的那一天已经订满了：可以加库存后再同意，或者拒绝。修改申请还留着。", "The new date is fully booked: add inventory and then accept, or decline. The change request is still open."));
      else if (decision === "reject") setProblem(failureText(err, NAMES[decision], lang));
      else toast(failureText(err, NAMES[decision], lang));
    } finally {
      setBusy(null);
      onChanged();
    }
  };
  const hasDriver = order.dispatch.driver !== null;
  const driverWarning = driverEmailState === "no_email" ? tx("这位司机没有邮箱，系统通知不到，请电话联系。", "This driver has no email, so the system cannot notify them. Please call them.") : driverEmailState === "manual" ? tx("你们设置了手动发送，系统不会给司机发邮件，请自己通知司机。", "You chose to send notices manually, so the system will not email the driver. Please tell the driver yourself.") : tx("系统已发邮件告诉司机，确认前按原任务执行。", "The system has emailed the driver. Until you confirm, the original job stands.");
  return (
    <section className="card" id="order-changes">
      <h2 className="card__title">{tx("修改记录", "Change history")}</h2>
      <ul className="plain-list">
        {changes.map((change) => {
          const fields = Object.keys(change.after).filter((field) => field !== "service_local");
          const open = OPEN_CHANGE.includes(change.status);
          return (
            <li key={change.id}>
              <StatusBadge {...changeStatusBadge(change.status, lang)} />
              {` ${fields.map((field) => `${lang === "en" ? changeFieldName(field, lang) : (CHANGE_FIELD_NAMES[field] ?? field)}${tx("：", ": ")}${changeValueText(field, change.before[field], order.timezone, lang)} → ${changeValueText(field, change.after[field], order.timezone, lang)}`).join(tx("；", "; "))}`}
              {change.reschedule && tx(`；结算价 ${moneyText(change.settlement_before)} → ${moneyText(change.settlement_after)}`, `; settlement ${moneyText(change.settlement_before)} → ${moneyText(change.settlement_after)}`)}
              {change.decision_note !== null && tx(`；说明：${change.decision_note}`, `; note: ${change.decision_note}`)}
              {change.decided_by_platform && tx("（平台代为处理）", " (handled by the platform)")}
              {change.dispatch_conflict && <Alert kind="warning">{tx("原来派的司机或车辆在新的时段有别的单，请改派。", "The assigned driver or vehicle has another order in the new time slot. Please reassign.")}</Alert>}
              {open && hasDriver && <Alert kind="warning">{tx(`需调整司机：${driverWarning}`, `Driver needs updating: ${driverWarning}`)}</Alert>}
              {open && changeFreeWaitPreview(order, change.after, lang) !== null && <p className="field__hint">{changeFreeWaitPreview(order, change.after, lang)}</p>}
              {open && (
                <div className="form__actions">
                  <span className="field__hint">{tx(`请在 ${formatInZone(change.confirm_due_at, order.timezone)} 之前处理。确认前原预约仍然有效；超时按没确认处理，客人可能免费取消。`, `Please handle it by ${formatInZone(change.confirm_due_at, order.timezone)}. The original booking stays valid until you confirm; if time runs out it counts as not confirmed and the customer may cancel for free.`)}</span>
                  {canDecide && (
                    <>
                      <Button variant="primary" size="sm" loading={busy === change.id} onClick={() => void decide(change, "confirm", null)}>
                        {tx("同意", "Accept")}
                      </Button>
                      {change.status === "pending_confirmation" && (
                        <Button variant="secondary" size="sm" loading={busy === change.id} onClick={() => void decide(change, "adjusting", null)}>
                          {tx("调整中", "Adjusting")}
                        </Button>
                      )}
                      <Button
                        variant="text"
                        size="sm"
                        loading={busy === change.id}
                        onClick={() => {
                          setProblem(null);
                          setRejecting(change);
                        }}
                      >
                        {tx("拒绝", "Decline")}
                      </Button>
                    </>
                  )}
                </div>
              )}
            </li>
          );
        })}
      </ul>
      {rejecting !== null && <RejectChangeDialog busy={busy === rejecting.id} problem={problem} onClose={() => setRejecting(null)} onSubmit={(note) => void decide(rejecting, "reject", note)} />}
    </section>
  );
}

function SubmitDialog({ order, onClose, onDone }: { order: TenantOrder; onClose(): void; onDone(): void }) {
  const lang = useConsoleLang();
  const tx = (zh: string, en: string): string => zhEn(lang, zh, en);
  const { token, handleAuthFailure } = usePortalSession();
  const types = extraTypesFor(order.category, order.created_at);
  const receiptTypes = receiptTypesOffered(types);
  const [type, setType] = useState<ExtraChargeType>(types[0] as ExtraChargeType);
  const [amount, setAmount] = useState("");
  const [description, setDescription] = useState("");
  const [files, setFiles] = useState<{ id: string; name: string }[]>([]);
  const [uploading, setUploading] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const currency = order.settlement.total.currency;
  const upload = async (list: FileList | null): Promise<void> => {
    if (list === null || list.length === 0) return;
    setUploading(true);
    setProblem(null);
    try {
      for (const file of [...list]) {
        const { file: saved } = await uploadReceipt(token, order.id, file);
        setFiles((current) => [...current, { id: saved.id, name: file.name }]);
      }
    } catch (err) {
      if (!handleAuthFailure(err)) setProblem(failureText(err, "上传票据", lang));
    } finally {
      setUploading(false);
    }
  };
  const submit = async (): Promise<void> => {
    const minor = amountToMinor(amount, currency);
    if (minor === null) {
      setProblem(tx(`金额写成大于 0 的数（${currency}），如 2000`, `Enter an amount greater than 0 (${currency}), e.g. 2000`));
      return;
    }
    if (extraChargeNeedsReceipt(type) && files.length === 0) {
      setProblem(tx("高速费、停车费要附票据照片", "Tolls and parking need a photo of the receipt"));
      return;
    }
    setBusy(true);
    setProblem(null);
    try {
      await submitExtraCharge(token, order.id, { type, amount: minor, description: description.trim() === "" ? null : description.trim(), file_ids: files.map((file) => file.id) });
      onDone();
    } catch (err) {
      if (!handleAuthFailure(err)) setProblem(failureText(err, "提交", lang));
    } finally {
      setBusy(false);
    }
  };
  return (
    <Dialog
      open
      title={tx("提交事后加收", "Submit an extra charge")}
      size="form"
      busy={busy || uploading}
      onClose={onClose}
      footer={
        <>
          <Button variant="text" onClick={onClose}>
            {tx("取消", "Cancel")}
          </Button>
          <Button variant="primary" loading={busy} onClick={() => void submit()}>
            {tx("提交", "Submit")}
          </Button>
        </>
      }
    >
      <SelectField
        label={tx("类型", "Type")}
        value={type}
        options={types.map((value) => ({ value, label: extraTypeName(value, lang) }))}
        {...(order.category === "charter" && !receiptTypes ? { hint: tx("包车一口价已含高速费、停车费，不能另收", "The charter flat price already includes tolls and parking, so they cannot be charged separately") } : {})}
        onChange={(value) => setType(value)}
      />
      <TextField label={tx(`金额（结算价，${currency}）`, `Amount (settlement, ${currency})`)} inputMode="decimal" value={amount} onChange={(event) => setAmount(event.target.value)} hint={tx("不能超过这一单的结算价；超过客人付的 50% 会转平台审核", "Cannot exceed this order’s settlement price; over 50% of what the customer paid goes to platform review")} />
      <TextField label={tx("说明", "Description")} value={description} maxLength={200} onChange={(event) => setDescription(event.target.value)} hint={tx("如「等了 40 分钟」「多去了一个地方」", "e.g. “waited 40 minutes”, “one extra stop”")} />
      <div className="field">
        <label className="field__label" htmlFor="receipt-input">
          {tx("票据照片", "Receipt photos")}
        </label>
        <input id="receipt-input" type="file" accept="image/jpeg,image/png,image/webp,image/heic" multiple disabled={uploading} onChange={(event) => void upload(event.target.files)} />
        <p className="field__hint">{files.length === 0 ? (receiptTypes ? tx("高速费、停车费必须附；其他类型没有凭证会转平台审核。", "Required for tolls and parking; other types without evidence go to platform review.") : tx("没有凭证会转平台审核。", "Without evidence, it goes to platform review.")) : tx(`已上传：${files.map((file) => file.name).join("、")}`, `Uploaded: ${files.map((file) => file.name).join(", ")}`)}</p>
      </div>
      {problem !== null && <Alert kind="danger">{problem}</Alert>}
    </Dialog>
  );
}

export function ExtraChargesSection({ order, charges, canSubmit, onChanged }: { order: TenantOrder; charges: readonly ExtraCharge[]; canSubmit: boolean; onChanged(): void }) {
  const lang = useConsoleLang();
  const tx = (zh: string, en: string): string => zhEn(lang, zh, en);
  const { token, handleAuthFailure } = usePortalSession();
  const toast = useToast();
  const [open, setOpen] = useState(false);
  const completed = order.status === "completed";
  if (!completed && charges.length === 0) return null;
  const withdraw = async (charge: ExtraCharge): Promise<void> => {
    try {
      await withdrawExtraCharge(token, order.id, charge.id);
      toast(tx("已撤回", "Withdrawn"));
    } catch (err) {
      if (!handleAuthFailure(err)) toast(failureText(err, "撤回", lang));
    }
    onChanged();
  };
  return (
    <section className="card">
      <div className="card__title-row">
        <h2 className="card__title">{tx("事后加收", "Extra charges")}</h2>
        {completed && canSubmit && (
          <Button variant="secondary" onClick={() => setOpen(true)}>
            {tx("提交加收", "Submit extra charge")}
          </Button>
        )}
      </div>
      {charges.length === 0 ? (
        <p className="table__muted">{tx("没有加收。服务结束 24 小时内可以提交超时、等待、加停靠点等费用（平台订单不收现金）。", "No extra charges. Within 24 hours after the service ends you can submit charges such as overtime, waiting or extra stops (no cash is collected on platform orders).")}</p>
      ) : (
        <ul className="plain-list">
          {charges.map((charge) => (
            <li key={charge.id}>
              <StatusBadge {...extraStatusBadge(charge.status, lang)} />
              {` ${extraTypeName(charge.type, lang)} ${moneyText(charge.approved_amount ?? charge.amount)}`}
              {charge.approved_amount !== null && charge.approved_amount.amount !== charge.amount.amount && tx(`（你报的 ${moneyText(charge.amount)}，平台通过了这么多）`, ` (you submitted ${moneyText(charge.amount)}; the platform approved this amount)`)}
              {charge.description && ` · ${charge.description}`}
              {charge.status === "in_window" && tx(` · 客人可以在 ${formatInZone(charge.dispute_until, order.timezone)} 之前提异议，之后自动扣款`, ` · the customer can dispute it until ${formatInZone(charge.dispute_until, order.timezone)}; after that it is charged automatically`)}
              {charge.review_reasons.length > 0 && charge.status !== "charged" && ` · ${charge.review_reasons.map((reason) => (lang === "en" ? REVIEW_REASON_NAMES_EN : REVIEW_REASON_NAMES)[reason] ?? reason).join(tx("、", ", "))}`}
              {charge.dispute_reason && tx(` · 客人的异议：${charge.dispute_reason}`, ` · customer’s objection: ${charge.dispute_reason}`)}
              {charge.status === "in_window" && canSubmit && (
                <Button variant="text" size="sm" onClick={() => void withdraw(charge)}>
                  {tx("撤回", "Withdraw")}
                </Button>
              )}
            </li>
          ))}
        </ul>
      )}
      {open && (
        <SubmitDialog
          order={order}
          onClose={() => setOpen(false)}
          onDone={() => {
            setOpen(false);
            toast(tx("已提交：客人有 48 小时异议期，之后自动扣款", "Submitted. The customer has 48 hours to dispute it; after that it is charged automatically."));
            onChanged();
          }}
        />
      )}
    </section>
  );
}
