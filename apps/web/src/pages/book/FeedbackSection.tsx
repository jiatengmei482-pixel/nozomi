/**
 * 官网订单页的「投诉和反馈」（M4-03，ADR 0034；pages/site-booking.md 5.10）：客人凭订单链接提工单（投诉服务、修改订单、失物招领、其他），
 * 看到这一单已经提过的、处理状态、结论和赔付、平台给客人的回复。令牌和订单页一样只放在 Authorization 头里。
 * 服务结束超过 14 天的投诉，接口返回 `COMPLAINT_WINDOW_CLOSED`，这里写「已超过投诉时限」。
 * 司机未到（M11-13）：到了用车时间、司机还没到达时可报告「司机没有到」（第一次报告后台自动建一张投诉工单）；
 * 客人自己提的、还在处理的工单可以补充说明并上传交通费收据照片（先逐张上传，再在说明里引用）。
 */
import { type FormEvent, useCallback, useEffect, useRef, useState } from "react";
import { ApiError } from "../../api/client.ts";
import { EVIDENCE_FILE_RULES } from "@nozomi/domain";
import { SITE_TICKET_TYPES, type SiteOrder, type SiteTicket, type SiteTicketType, addSiteTicketMessage, createSiteTicket, listSiteTickets, reportSiteDriverMissing, uploadSiteReceipt } from "../../api/site.ts";
import { AlertSlot, type Notice } from "../../components/Alert.tsx";
import { Button } from "../../components/Button.tsx";
import { RadioGroup } from "../../components/FormFields.tsx";
import { Icon } from "../../components/Icon.tsx";
import { Skeleton } from "../../components/States.tsx";
import { StatusBadge } from "../../components/StatusBadge.tsx";
import { TextField } from "../../components/TextField.tsx";
import { moneyText } from "../../lib/dispatch-display.ts";
import type { GuestLang } from "../../lib/guest-lang.ts";
import { useGuestLang } from "../../lib/guest-lang-context.tsx";
import { guestInstantText, guestTicketBadge, guestTicketOutcome, guestTicketTypeHint, guestTicketTypeName } from "../../lib/site-display.ts";
import { siteFailureText } from "./SiteLayout.tsx";
import { feedbackCopy } from "./feedback-texts.ts";

const SUBJECT_MAX = 200;
const DESCRIPTION_MAX = 4000;
const isZero = (amount: string): boolean => /^0+(\.0+)?$/.test(amount);
/** 一次补充说明最多带几张收据照片（接口上限是 10 张，页面上 5 张够用） */
const MAX_RECEIPTS = 5;
/** 司机还没到达的状态：这时才能报告司机没有到（和接口一致） */
const DRIVER_MISSING_STATUSES: readonly string[] = ["confirmed", "assigned", "departed"];
/** 客人还能补充说明的工单状态（结案、已有结果的不能再补充，和接口一致） */
const FOLLOW_UP_STATUSES: readonly string[] = ["open", "awaiting_tenant", "in_progress"];
const ACCEPTED_IMAGES: readonly string[] = EVIDENCE_FILE_RULES.contentTypes;

function errorText(err: unknown, lang: GuestLang): string {
  if (err instanceof ApiError && err.code === "COMPLAINT_WINDOW_CLOSED") return feedbackCopy("windowClosed", lang);
  if (err instanceof ApiError && err.code === "TICKET_LIMIT_REACHED") return feedbackCopy("limitReached", lang);
  return siteFailureText(err, feedbackCopy("submit", lang), lang);
}

/** 赔付的一句话：补偿多少，其中退回银行卡多少、平台另付多少（工单的时效和赔付标准见 ADR 0034）。 */
function compensationText(c: NonNullable<SiteTicket["compensation"]>, lang: GuestLang): string {
  return [
    feedbackCopy("compensation", lang, { amount: moneyText(c.compensation) }),
    isZero(c.refund.amount) ? "" : feedbackCopy("compensationRefund", lang, { amount: moneyText(c.refund) }),
    isZero(c.other_payout.amount) ? "" : feedbackCopy(c.payout_status === "paid" ? "compensationPayoutPaid" : "compensationPayoutPending", lang, { amount: moneyText(c.other_payout) }),
    feedbackCopy("compensationEnd", lang),
  ].join("");
}

/** 选照片：只收图片、每张 5 MB 以内、最多 MAX_RECEIPTS 张；不合格的说明原因，不加进去。 */
function checkReceipts(current: readonly File[], picked: readonly File[], lang: GuestLang): { files: File[]; problem: string | null } {
  const files = [...current];
  let problem: string | null = null;
  for (const file of picked) {
    if (!ACCEPTED_IMAGES.includes(file.type)) problem = feedbackCopy("fileNotImage", lang, { name: file.name });
    else if (file.size > EVIDENCE_FILE_RULES.maxBytes) problem = feedbackCopy("fileTooLarge", lang, { name: file.name });
    else if (files.length >= MAX_RECEIPTS) problem = feedbackCopy("tooManyFiles", lang);
    else files.push(file);
  }
  return { files, problem };
}

function FollowUpForm({ token, ticket, onSent }: { token: string; ticket: SiteTicket; onSent(items: SiteTicket[]): void }) {
  const lang = useGuestLang();
  const [open, setOpen] = useState(false);
  const [body, setBody] = useState("");
  const [files, setFiles] = useState<File[]>([]);
  const [bodyError, setBodyError] = useState<string | null>(null);
  const [notice, setNotice] = useState<Notice | null>(null);
  const [busy, setBusy] = useState(false);
  const opener = useRef<HTMLButtonElement>(null);
  const base = `site-followup-${ticket.id}`;

  const submit = async (event: FormEvent): Promise<void> => {
    event.preventDefault();
    if (busy) return;
    if (body.trim() === "") {
      setBodyError(feedbackCopy("followUpRequired", lang));
      return;
    }
    setBusy(true);
    setNotice(null);
    try {
      const fileIds: string[] = [];
      for (const file of files) fileIds.push((await uploadSiteReceipt(token, file)).file.id);
      const { items } = await addSiteTicketMessage(token, ticket.id, { body: body.trim(), file_ids: fileIds });
      setOpen(false);
      setBody("");
      setFiles([]);
      setNotice({ kind: "success", text: feedbackCopy("followUpSent", lang) });
      onSent(items);
      opener.current?.focus();
    } catch (err) {
      setNotice({ kind: "danger", text: siteFailureText(err, feedbackCopy("followUpSubmit", lang), lang) });
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <AlertSlot notice={notice} />
      {open ? (
        <form className="site-form" noValidate aria-label={feedbackCopy("followUpOpen", lang)} onSubmit={(event) => void submit(event)}>
          <div className="field">
            <label className="field__label" htmlFor={`${base}-body`}>
              {feedbackCopy("followUpLabel", lang)}
            </label>
            <textarea
              id={`${base}-body`}
              className="input textarea"
              rows={3}
              required
              maxLength={DESCRIPTION_MAX}
              aria-invalid={bodyError !== null || undefined}
              aria-describedby={bodyError !== null ? `${base}-body-error ${base}-body-hint` : `${base}-body-hint`}
              value={body}
              onChange={(event) => {
                setBody(event.target.value);
                if (event.target.value.trim() !== "") setBodyError(null);
              }}
            />
            {bodyError !== null && (
              <p className="field__error" id={`${base}-body-error`}>
                <Icon name="alert-triangle" className="field__error-icon" />
                <span>{bodyError}</span>
              </p>
            )}
            <p className="field__hint" id={`${base}-body-hint`}>
              {feedbackCopy("followUpHint", lang)}
            </p>
          </div>
          <div className="field">
            <label className="field__label" htmlFor={`${base}-files`}>
              {feedbackCopy("filesLabel", lang)}
            </label>
            <input
              id={`${base}-files`}
              type="file"
              accept={ACCEPTED_IMAGES.join(",")}
              multiple
              disabled={busy}
              aria-describedby={`${base}-files-hint`}
              onChange={(event) => {
                const checked = checkReceipts(files, [...(event.target.files ?? [])], lang);
                setFiles(checked.files);
                setNotice(checked.problem === null ? null : { kind: "danger", text: checked.problem });
                event.target.value = "";
              }}
            />
            <p className="field__hint" id={`${base}-files-hint`}>
              {feedbackCopy("filesHint", lang)}
            </p>
            {files.length > 0 && (
              <ul className="site-files">
                {files.map((file, index) => (
                  <li key={`${file.name}-${index}`}>
                    <span>{file.name}</span>
                    <Button variant="text" disabled={busy} aria-label={feedbackCopy("removeFile", lang, { name: file.name })} onClick={() => setFiles((current) => current.filter((_, i) => i !== index))}>
                      <Icon name="x" />
                    </Button>
                  </li>
                ))}
              </ul>
            )}
          </div>
          <div className="site-actions site-actions--inline">
            <Button type="submit" variant="primary" loading={busy} loadingText={feedbackCopy("followUpSending", lang)}>
              {feedbackCopy("followUpSubmit", lang)}
            </Button>
            <Button disabled={busy} onClick={() => setOpen(false)}>
              {feedbackCopy("cancel", lang)}
            </Button>
          </div>
        </form>
      ) : (
        <div className="site-actions site-actions--inline">
          <Button
            ref={opener}
            onClick={() => {
              setOpen(true);
              setNotice(null);
            }}
          >
            {feedbackCopy("followUpOpen", lang)}
          </Button>
        </div>
      )}
    </>
  );
}

function TicketItem({ ticket, timeZone, token, onSent }: { ticket: SiteTicket; timeZone: string; token: string; onSent(items: SiteTicket[]): void }) {
  const lang = useGuestLang();
  const outcome = guestTicketOutcome(ticket.type, ticket.outcome, lang);
  const c = ticket.compensation;
  return (
    <li className="site-charge">
      <div className="site-charge__head">
        <span className="site-charge__name">{feedbackCopy("itemName", lang, { type: guestTicketTypeName(ticket.type, lang) ?? feedbackCopy("typeFallback", lang), subject: ticket.subject })}</span>
        <StatusBadge {...guestTicketBadge(ticket.status, lang)} />
      </div>
      <p className="site-muted">{feedbackCopy("itemMeta", lang, { ticketNo: ticket.ticket_no, time: guestInstantText(ticket.created_at, timeZone, new Date(), lang) })}</p>
      {outcome !== null && <p>{outcome}</p>}
      {c !== null && <p>{compensationText(c, lang)}</p>}
      {ticket.replies.length > 0 && (
        <ol className="site-replies" aria-label={feedbackCopy("repliesLabel", lang, { subject: ticket.subject })}>
          {ticket.replies.map((reply, index) => (
            <li key={`${reply.created_at}-${index}`} className="site-reply">
              <span className="site-muted">{feedbackCopy("replyMeta", lang, { time: guestInstantText(reply.created_at, timeZone, new Date(), lang) })}</span>
              <p className="site-reply__body">{reply.body}</p>
            </li>
          ))}
        </ol>
      )}
      {ticket.source === "guest" && FOLLOW_UP_STATUSES.includes(ticket.status) && <FollowUpForm token={token} ticket={ticket} onSent={onSent} />}
    </li>
  );
}

/** 「司机没有到」：到了用车时间、司机还没到达时显示；报告过一次后按钮收起，提示去工单里补充收据。 */
function DriverMissingBlock({ token, onTicket }: { token: string; onTicket(ticket: SiteTicket): void }) {
  const lang = useGuestLang();
  const [notice, setNotice] = useState<Notice | null>(null);
  const [reported, setReported] = useState(false);
  const [busy, setBusy] = useState(false);
  const report = async (): Promise<void> => {
    if (busy) return;
    setBusy(true);
    setNotice(null);
    try {
      const result = await reportSiteDriverMissing(token);
      setReported(true);
      setNotice({ kind: "success", text: feedbackCopy(result.first_report ? "driverMissingDone" : "driverMissingAgain", lang) });
      if (result.ticket !== null) onTicket(result.ticket);
    } catch (err) {
      setNotice({ kind: "danger", text: siteFailureText(err, feedbackCopy("driverMissingButton", lang), lang) });
    } finally {
      setBusy(false);
    }
  };
  return (
    <div className="site-driver-missing" role="group" aria-labelledby="site-driver-missing-title">
      <h3 id="site-driver-missing-title" className="site-section__subtitle">
        {feedbackCopy("driverMissingTitle", lang)}
      </h3>
      <p className="site-muted">{feedbackCopy("driverMissingIntro", lang)}</p>
      <AlertSlot notice={notice} />
      {!reported && (
        <div className="site-actions site-actions--inline">
          <Button variant="primary" size="lg" loading={busy} loadingText={feedbackCopy("driverMissingSending", lang)} onClick={() => void report()}>
            {feedbackCopy("driverMissingButton", lang)}
          </Button>
        </div>
      )}
    </div>
  );
}

export function FeedbackSection({ token, order, now = new Date() }: { token: string; order: Pick<SiteOrder, "id" | "timezone" | "status" | "confirmed_at" | "service_time">; now?: Date }) {
  const lang = useGuestLang();
  const [tickets, setTickets] = useState<SiteTicket[] | null>(null);
  const [loadFailed, setLoadFailed] = useState(false);
  const [open, setOpen] = useState(false);
  const [type, setType] = useState<SiteTicketType | null>(null);
  const [subject, setSubject] = useState("");
  const [description, setDescription] = useState("");
  const [errors, setErrors] = useState<{ type?: string; subject?: string; description?: string }>({});
  const [notice, setNotice] = useState<Notice | null>(null);
  const [busy, setBusy] = useState(false);
  const opener = useRef<HTMLButtonElement>(null);

  const load = useCallback(() => {
    setLoadFailed(false);
    listSiteTickets(token).then(
      (result) => setTickets(result.items),
      () => setLoadFailed(true),
    );
  }, [token]);
  // 没付过款的单（待付款、没付款就取消）不能建工单，也就没有可看的：不去取（M4-10）
  const confirmed = order.confirmed_at !== null;
  useEffect(() => {
    if (confirmed) load();
  }, [confirmed, load]);

  const submit = async (event: FormEvent): Promise<void> => {
    event.preventDefault();
    if (busy) return;
    const found: typeof errors = {};
    if (type === null) found.type = feedbackCopy("typeRequired", lang);
    if (subject.trim() === "") found.subject = feedbackCopy("subjectRequired", lang);
    if (description.trim() === "") found.description = feedbackCopy("descriptionRequired", lang);
    setErrors(found);
    if (Object.keys(found).length > 0 || type === null) return;
    setBusy(true);
    setNotice(null);
    try {
      const { ticket } = await createSiteTicket(token, { type, subject: subject.trim(), description: description.trim(), language: lang });
      setOpen(false);
      setType(null);
      setSubject("");
      setDescription("");
      setNotice({ kind: "success", text: feedbackCopy("submitted", lang, { ticketNo: ticket.ticket_no }) });
      setTickets((current) => [...(current ?? []), ticket]);
      opener.current?.focus();
    } catch (err) {
      setNotice({ kind: "danger", text: errorText(err, lang) });
    } finally {
      setBusy(false);
    }
  };

  // 和运营后台的「新建工单」一致：订单确认过（付过款）才有投诉和反馈；没付款就取消的单后端也拒绝建（409 NOT_CONFIRMED）
  if (!confirmed) return null;
  const driverMissing = DRIVER_MISSING_STATUSES.includes(order.status) && now.getTime() >= Date.parse(order.service_time);
  return (
    <section className="site-section" aria-labelledby="site-feedback-title">
      <h2 id="site-feedback-title" className="site-section__title">
        {feedbackCopy("title", lang)}
      </h2>
      <p className="site-muted">{feedbackCopy("intro", lang)}</p>
      {driverMissing && <DriverMissingBlock token={token} onTicket={(ticket) => setTickets((current) => [...(current ?? []), ticket])} />}
      {tickets === null && !loadFailed && <Skeleton lines={["medium"]} label={feedbackCopy("loading", lang)} />}
      {loadFailed && (
        <p className="site-muted">
          {feedbackCopy("loadFailed", lang)}
          <Button variant="text" onClick={load}>
            {feedbackCopy("retry", lang)}
          </Button>
        </p>
      )}
      {tickets !== null && tickets.length > 0 && (
        <ul className="site-charges" aria-label={feedbackCopy("listLabel", lang)}>
          {tickets.map((ticket) => (
            <TicketItem key={ticket.id} ticket={ticket} timeZone={order.timezone} token={token} onSent={setTickets} />
          ))}
        </ul>
      )}
      <AlertSlot notice={notice} />
      {open ? (
        <form className="site-form" noValidate onSubmit={(event) => void submit(event)}>
          <RadioGroup legend={feedbackCopy("typeLegend", lang)} name="site-feedback-type" required value={type} options={SITE_TICKET_TYPES.map((value) => ({ value, label: guestTicketTypeName(value, lang) ?? value, hint: guestTicketTypeHint(value, lang) ?? "" }))} errors={errors.type ? [errors.type] : []} onChange={(value) => setType(value)} />
          <TextField label={feedbackCopy("subjectLabel", lang)} size="lg" required maxLength={SUBJECT_MAX} value={subject} errors={errors.subject ? [errors.subject] : []} onChange={(event) => setSubject(event.target.value)} hint={feedbackCopy("subjectHint", lang)} />
          <div className="field">
            <label className="field__label" htmlFor="site-feedback-description">
              {feedbackCopy("descriptionLabel", lang)}
            </label>
            <textarea
              id="site-feedback-description"
              className="input textarea"
              rows={4}
              required
              maxLength={DESCRIPTION_MAX}
              aria-invalid={errors.description !== undefined || undefined}
              aria-describedby={errors.description !== undefined ? "site-feedback-description-error site-feedback-description-hint" : "site-feedback-description-hint"}
              value={description}
              onChange={(event) => {
                setDescription(event.target.value);
                if (errors.description !== undefined && event.target.value.trim() !== "") setErrors(({ description: _cleared, ...rest }) => rest);
              }}
            />
            {errors.description !== undefined && (
              <p className="field__error" id="site-feedback-description-error">
                <Icon name="alert-triangle" className="field__error-icon" />
                <span>{errors.description}</span>
              </p>
            )}
            <p className="field__hint" id="site-feedback-description-hint">
              {feedbackCopy("descriptionHint", lang)}
            </p>
          </div>
          <div className="site-actions site-actions--inline">
            <Button type="submit" variant="primary" size="lg" loading={busy} loadingText={feedbackCopy("submitting", lang)}>
              {feedbackCopy("submit", lang)}
            </Button>
            <Button size="lg" disabled={busy} onClick={() => setOpen(false)}>
              {feedbackCopy("cancel", lang)}
            </Button>
          </div>
        </form>
      ) : (
        <div className="site-actions site-actions--inline">
          <Button
            ref={opener}
            size="lg"
            onClick={() => {
              setOpen(true);
              setNotice(null);
            }}
          >
            {feedbackCopy("open", lang)}
          </Button>
        </div>
      )}
    </section>
  );
}
