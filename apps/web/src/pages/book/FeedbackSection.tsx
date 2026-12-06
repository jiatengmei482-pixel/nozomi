/**
 * 官网订单页的「投诉和反馈」（M4-03，ADR 0034；pages/site-booking.md 5.10）：客人凭订单链接提工单（投诉服务、修改订单、失物招领、其他），
 * 看到这一单已经提过的、处理状态、结论和赔付、平台给客人的回复。令牌和订单页一样只放在 Authorization 头里。
 * 服务结束超过 14 天的投诉，接口返回 `COMPLAINT_WINDOW_CLOSED`，这里写「已超过投诉时限」。
 */
import { type FormEvent, useCallback, useEffect, useRef, useState } from "react";
import { ApiError } from "../../api/client.ts";
import { SITE_TICKET_TYPES, type SiteOrder, type SiteTicket, type SiteTicketType, createSiteTicket, listSiteTickets } from "../../api/site.ts";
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

function TicketItem({ ticket, timeZone }: { ticket: SiteTicket; timeZone: string }) {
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
    </li>
  );
}

export function FeedbackSection({ token, order }: { token: string; order: Pick<SiteOrder, "id" | "timezone" | "status" | "confirmed_at"> }) {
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
  return (
    <section className="site-section" aria-labelledby="site-feedback-title">
      <h2 id="site-feedback-title" className="site-section__title">
        {feedbackCopy("title", lang)}
      </h2>
      <p className="site-muted">{feedbackCopy("intro", lang)}</p>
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
            <TicketItem key={ticket.id} ticket={ticket} timeZone={order.timezone} />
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
