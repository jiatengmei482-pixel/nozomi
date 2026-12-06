/**
 * 官网报不出价时的「留下联系方式、人工报价」和「通过 WhatsApp 联系我们」（M8-21，ADR 0076；规范 site-booking-v2.md 第 11 节）。
 * 新预订页（接送、包车、所有区域之外）和旧预订页报不出价时都用这一块。
 *
 * - 只有两个框：邮箱、WhatsApp，至少填一项；行程由页面自动带上。提交按钮旁写「提交即同意…」，不另加勾选框。
 * - 陷阱字段 `website`：人看不到、键盘到不了，机器人会填。
 * - 提交后一律显示同一句「已收到」（接口一律 202，不说明是不是重复）。
 * - WhatsApp 按钮：官网配置里有客服号码才显示，新标签页打开 wa.me，预先写好行程要点。
 */
import { type FormEvent, useId, useRef, useState } from "react";
import { submitSiteManualQuote } from "../../api/site.ts";
import { Alert } from "../../components/Alert.tsx";
import { Button } from "../../components/Button.tsx";
import { Icon } from "../../components/Icon.tsx";
import { TextField } from "../../components/TextField.tsx";
import { WhatsappLink } from "../../components/WhatsappLink.tsx";
import { useGuestLang } from "../../lib/guest-lang-context.tsx";
import {
  manualQuoteCopy,
  type ManualQuoteContact,
  type ManualQuoteErrors,
  type ManualQuoteTripDraft,
  emptyManualQuoteContact,
  manualQuoteFieldErrors,
  manualQuoteRequestOf,
  missingTripParts,
  supportWhatsappMessage,
  validateManualQuoteContact,
} from "../../lib/manual-quote-form.ts";
import type { TripManualQuoteLink } from "../../lib/trip-manual.ts";
import { siteFailureText } from "./SiteLayout.tsx";
import { bookFormCopy } from "./book-form-texts.ts";

/** 「通过 WhatsApp 联系我们」：没有设置客服号码时什么都不显示。 */
export function WhatsappButton({ supportWhatsapp, trip }: { supportWhatsapp: string | null; trip: ManualQuoteTripDraft }) {
  const lang = useGuestLang();
  if (supportWhatsapp === null || supportWhatsapp === "") return null;
  return (
    <WhatsappLink digits={supportWhatsapp} text={supportWhatsappMessage(trip, lang)} className="button button--secondary button--lg manual-quote__whatsapp" icon="message">
      <span>{bookFormCopy("whatsapp", lang)}</span>
    </WhatsappLink>
  );
}

/**
 * `tripLink`：行程报价页（M9T-09）转人工时带上行程单编号、方案和每天的地名（M9T-08），`trip` 是第一天的行程；其他页面不给，请求和以前一样。
 */
export function ManualQuoteBlock({ trip, supportWhatsapp, headingLevel = "h3", tripLink }: { trip: ManualQuoteTripDraft; supportWhatsapp: string | null; headingLevel?: "h2" | "h3" | "h4"; tripLink?: TripManualQuoteLink }) {
  const titleId = useId();
  const lang = useGuestLang();
  const [contact, setContact] = useState<ManualQuoteContact>(emptyManualQuoteContact);
  const [errors, setErrors] = useState<ManualQuoteErrors>({});
  const [problem, setProblem] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const emailRef = useRef<HTMLInputElement>(null);
  const whatsappRef = useRef<HTMLInputElement>(null);
  const Heading = headingLevel;
  const missing = missingTripParts(trip, lang);

  const update = (changes: Partial<ManualQuoteContact>): void => {
    setContact((value) => ({ ...value, ...changes }));
    setErrors((value) => {
      const next = { ...value };
      for (const key of Object.keys(changes)) delete next[key as keyof ManualQuoteErrors];
      // 填了任何一项，「至少填一项」那条也一起收起
      if (next.email === manualQuoteCopy("required", lang)) delete next.email;
      return next;
    });
  };

  const submit = async (event: FormEvent): Promise<void> => {
    event.preventDefault();
    if (busy) return;
    if (missing.length > 0) {
      setProblem(bookFormCopy("missing", lang, { parts: missing.join(bookFormCopy("listSeparator", lang)) }));
      return;
    }
    const found = validateManualQuoteContact(contact, lang);
    setErrors(found);
    if (Object.keys(found).length > 0) {
      setProblem(null);
      (found.email !== undefined ? emailRef.current : whatsappRef.current)?.focus();
      return;
    }
    const request = manualQuoteRequestOf(contact, trip);
    if (request === null) return;
    const body = tripLink === undefined ? request : { ...request, trip_id: tripLink.tripId, plan_kind: tripLink.planKind, trip_labels: tripLink.labels };
    setProblem(null);
    setBusy(true);
    try {
      await submitSiteManualQuote(body);
      setDone(true);
    } catch (err) {
      const fields = manualQuoteFieldErrors(err, lang);
      if (fields !== null) {
        setErrors(fields);
        (fields.email !== undefined ? emailRef.current : whatsappRef.current)?.focus();
      } else {
        const whatsapp = supportWhatsapp !== null && supportWhatsapp !== "";
        // 「正在做的事」只在中文的说法里用
        const failure = siteFailureText(err, bookFormCopy("submit", "zh"), lang);
        setProblem(whatsapp ? bookFormCopy("failureWhatsapp", lang, { failure }) : failure);
      }
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="manual-quote" aria-labelledby={titleId}>
      <Heading id={titleId} className="manual-quote__title">
        {bookFormCopy("title", lang)}
      </Heading>
      {done ? (
        <p className="manual-quote__done" role="status">
          <Icon name="check-circle" />
          <span>{manualQuoteCopy("success", lang)}</span>
        </p>
      ) : (
        <form className="manual-quote__form" noValidate onSubmit={(event) => void submit(event)}>
          <p className="site-muted">{bookFormCopy("intro", lang)}</p>
          <div role="alert">{problem !== null && <Alert kind="danger">{problem}</Alert>}</div>
          <div className="site-form__row">
            <TextField ref={emailRef} label={bookFormCopy("email", lang)} size="lg" type="email" autoComplete="email" inputMode="email" spellCheck={false} maxLength={400} value={contact.email} errors={errors.email ? [errors.email] : []} onChange={(event) => update({ email: event.target.value })} />
            <TextField ref={whatsappRef} label="WhatsApp" size="lg" type="tel" autoComplete="tel" inputMode="tel" maxLength={60} value={contact.whatsapp} errors={errors.whatsapp ? [errors.whatsapp] : []} hint={manualQuoteCopy("whatsappHint", lang)} onChange={(event) => update({ whatsapp: event.target.value })} />
          </div>
          <div className="manual-quote__trap" aria-hidden="true">
            <label>
              {bookFormCopy("trap", lang)}
              <input type="text" name="website" tabIndex={-1} autoComplete="off" value={contact.website} onChange={(event) => setContact((value) => ({ ...value, website: event.target.value }))} />
            </label>
          </div>
          <div className="manual-quote__actions">
            <Button type="submit" variant="primary" size="lg" loading={busy} loadingText={bookFormCopy("submitting", lang)}>
              {bookFormCopy("submit", lang)}
            </Button>
            <p className="manual-quote__consent">{manualQuoteCopy("consent", lang)}</p>
          </div>
        </form>
      )}
      <WhatsappButton supportWhatsapp={supportWhatsapp} trip={trip} />
    </section>
  );
}
