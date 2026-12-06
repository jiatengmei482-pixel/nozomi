/**
 * 新预订页右侧栏（手机第 3 步顶部）的几块和「怎么联系你」（M8-04，ADR 0069「修正版 v2」「B15 / B16 → A」；规范 site-booking-v2.md 5、6）：
 * - 路线：谷歌静态地图（M8-10，后端出图；没开通时退回现有底图画折线）+「约 X 分钟 · Y 公里」；取不到路线不显示；
 * - 附加服务：报价给的这个车型能加的（`available_addons`），每项 − 0 +；改了数量页面带 `addons` 重新报价，这里只显示「合计差额」，不另算单价；
 * - 车费、合计（订单币种）、参考价「≈ 客人币种」（汇率不可用时不显示）、取消规则、去付款、支付方式（只有银行卡）；
 * - 「怎么联系你」：字段、校验、下单和旧下单页同一套（`lib/site-order-form.ts`）。
 * 页面上没有供应商、结算价、加价比例、附加服务单价。
 */
import { FX_CURRENCIES, MESSAGING_APPS, type MessagingApp, ORDER_FIELD_LIMITS } from "@nozomi/domain";
import type { FormEvent, ReactNode, Ref } from "react";
import type { SiteAddonOption, SiteFxReference, SiteMoney, SiteRoutePreview } from "../../../api/site.ts";
import { AlertSlot, type Notice } from "../../../components/Alert.tsx";
import { Button } from "../../../components/Button.tsx";
import { SelectField } from "../../../components/FormFields.tsx";
import { Icon } from "../../../components/Icon.tsx";
import { TextField } from "../../../components/TextField.tsx";
import { ADDON_QUANTITY, RIDER_NAME_MAX, RIDER_PHONE_MAX, type TripPoint, fxReferenceNote, lockedRouteSummaryText, referenceMoney, routeSummaryText } from "../../../lib/book-new.ts";
import { moneyText } from "../../../lib/dispatch-display.ts";
import { checkoutCopy } from "../../../lib/checkout-texts.ts";
import { useGuestLang } from "../../../lib/guest-lang-context.tsx";
import { displayName } from "../../../lib/master-display.ts";
import { orderFormCopy } from "../../../lib/order-form-texts.ts";
import { type OrderErrors, fieldHint, messagingName } from "../../../lib/site-order-form.ts";
import { SitePrice } from "../SitePrice.tsx";
import { bookPartsCopy } from "./book-parts-texts.ts";
import { RoutePicture } from "./StaticRouteMap.tsx";
import { Stepper } from "./TravellersField.tsx";

export const CONTACT_FORM_ID = "book-contact-form";

/**
 * 路线：谷歌静态地图（M8-10，后端出图）+「约 X 分钟 · Y 公里」；图出不来（含平台还没开通静态地图）只写字，
 * 不在非谷歌的底图上画谷歌的路线（M10-01）；取不到路线（null）整块不显示。
 */
export function RouteBlock({ route, from, to, lockedMeters = null }: { route: SiteRoutePreview | null; from: TripPoint; to: TripPoint; lockedMeters?: number | null }) {
  const lang = useGuestLang();
  if (route === null) return null;
  // 选了含公里数的车型（M8-13，规范 10.3）：公里数用报价锁定的路线、同一个取整（向上到 0.1 公里），和「公里数」那句话的 D 一样
  const text = lockedMeters === null ? routeSummaryText(route.minutes, route.meters, lang) : lockedRouteSummaryText(route.minutes, lockedMeters, lang);
  return (
    <div className="book-summary__block">
      <RoutePicture from={from} to={to} label={bookPartsCopy("routeMapAlt", lang, { from: from.name, to: to.name, summary: text })} />
      <p className="book-summary__route">
        <Icon name="clock" />
        <span>{text}</span>
      </p>
    </div>
  );
}

/** 附加服务（选填）：每项 − 0 +；按单计的最多 1 个。 */
export function AddonsBlock({ options, quantities, onChange }: { options: readonly SiteAddonOption[]; quantities: Readonly<Record<string, number>>; onChange(id: string, quantity: number): void }) {
  const lang = useGuestLang();
  if (options.length === 0) return null;
  return (
    <section className="book-summary__block book-addons" aria-labelledby="book-addons-title">
      <h3 id="book-addons-title" className="book-new__subtitle">
        {bookPartsCopy("addonsTitle", lang)}
      </h3>
      {options.map((option) => {
        const name = displayName(option.name, lang);
        return <Stepper key={option.id} label={name.text} value={quantities[option.id] ?? 0} min={0} max={option.charge_unit === "per_order" ? ADDON_QUANTITY.perOrderMax : ADDON_QUANTITY.max} onChange={(quantity) => onChange(option.id, quantity)} />;
      })}
    </section>
  );
}

export type PricedState = { kind: "ready"; total: SiteMoney; difference: SiteMoney | null } | { kind: "loading" } | { kind: "unavailable" } | { kind: "failed"; message: string };

/** 车费、附加服务（合计差额）、合计、参考价。 */
export function PriceBlock({
  fare,
  priced,
  currency,
  onCurrency,
  reference,
  basisNote = null,
  kmNote = null,
}: {
  fare: SiteMoney;
  priced: PricedState;
  currency: string;
  onCurrency(currency: string): void;
  reference: SiteFxReference | null;
  /** 计价说明（M8-19 含区域加价、M8-30b 含里程费 / 按里程计价，`sitePriceBasisNote`）：车费后面说一句，不写金额；没有为 null */
  basisNote?: string | null;
  /** 含公里数那一句（M8-13，规范 10.3）：车费下面一行；没设为 null */
  kmNote?: string | null;
}) {
  const lang = useGuestLang();
  const approx = priced.kind === "ready" && reference !== null && reference.to !== priced.total.currency ? referenceMoney(priced.total, reference) : null;
  return (
    <div className="book-summary__block">
      <dl className="book-prices">
        <div className="book-prices__row">
          <dt>{bookPartsCopy("fare", lang)}</dt>
          <dd>
            {moneyText(fare)}
            {basisNote !== null && <span className="book-prices__surcharge">{basisNote}</span>}
          </dd>
        </div>
        {kmNote !== null && (
          <div className="book-prices__row book-prices__row--note">
            <dt className="visually-hidden">{bookPartsCopy("kmLabel", lang)}</dt>
            <dd>{kmNote}</dd>
          </div>
        )}
        {priced.kind === "ready" && priced.difference !== null && (
          <div className="book-prices__row">
            <dt>{bookPartsCopy("addonsDifference", lang)}</dt>
            <dd>+{moneyText(priced.difference)}</dd>
          </div>
        )}
        <div className="book-prices__row book-prices__row--total">
          <dt>{bookPartsCopy("total", lang)}</dt>
          <dd>
            {priced.kind === "ready" && <SitePrice text={moneyText(priced.total)} size="lg" />}
            {priced.kind === "loading" && <span className="site-muted">{bookPartsCopy("recalculating", lang)}</span>}
            {priced.kind === "unavailable" && <span>{bookPartsCopy("addonsUnavailable", lang)}</span>}
            {priced.kind === "failed" && <span>{priced.message}</span>}
          </dd>
        </div>
      </dl>
      {approx !== null && (
        <p className="book-prices__approx">
          ≈ {moneyText(approx)}
          <span className="book-prices__note">{fxReferenceNote(lang)}</span>
        </p>
      )}
      <SelectField label={bookPartsCopy("fxCurrency", lang)} value={currency} options={FX_CURRENCIES.map((code) => ({ value: code, label: code }))} hint={bookPartsCopy("fxHint", lang)} onChange={onCurrency} />
    </div>
  );
}

/** 「去付款 →」（用 form 属性提交第 4 步的表单）；报价过期时换成「重新查询价格」。电脑在页面最下面，手机在底部按钮条里（M9E-32） */
export function PayButton({ busy, expired, onRequote, block = false }: { busy: boolean; expired: boolean; onRequote(): void; block?: boolean }) {
  const lang = useGuestLang();
  return expired ? (
    <Button variant="primary" size="lg" block={block} onClick={onRequote}>
      {bookPartsCopy("requote", lang)}
    </Button>
  ) : (
    <Button type="submit" form={CONTACT_FORM_ID} variant="primary" size="lg" block={block} loading={busy} loadingText={bookPartsCopy("submitting", lang)}>
      {bookPartsCopy("goPay", lang)}
    </Button>
  );
}

/** 支付方式和去付款；`button` 为 false（手机，按钮在底部按钮条里）时只写支付方式。 */
export function PayBlock({ busy, expired, onRequote, button = true }: { busy: boolean; expired: boolean; onRequote(): void; button?: boolean }) {
  // 按钮放在最后（业主验收意见 2026-11-16）：支付方式写在按钮上面，按钮下面不再有内容
  const lang = useGuestLang();
  return (
    <div className="book-summary__block book-pay">
      <p className="book-pay__methods">
        <span>{bookPartsCopy("payMethods", lang)}</span>
        <span className="book-pay__method">
          <Icon name="credit-card" />
          {bookPartsCopy("card", lang)}
        </span>
      </p>
      {button && <PayButton busy={busy} expired={expired} onRequote={onRequote} block />}
    </div>
  );
}

export interface ContactForm {
  name: string;
  phone: string;
  email: string;
  messagingApp: MessagingApp | "";
  messagingHandle: string;
  notes: string;
  /** 接机的举牌姓名（选填，M8-27）：没改过时跟着乘车人的名字（`signEdited` 为假），下单时作为订单的 `sign_name` 单独提交（M8-32） */
  signName: string;
  signEdited: boolean;
  /** 为他人预订（M8-27）：联系人（收确认邮件的）是预订人，另填乘车人姓名和电话 / WhatsApp，下单时作为订单的 `passenger_name` / `passenger_phone` 单独提交（M8-32） */
  forOther: boolean;
  riderName: string;
  riderPhone: string;
  consent: boolean;
}

export const emptyContact = (): ContactForm => ({ name: "", phone: "", email: "", messagingApp: "", messagingHandle: "", notes: "", signName: "", signEdited: false, forOther: false, riderName: "", riderPhone: "", consent: false });

/**
 * 第 3 步「乘客信息」（M8-27；字段和校验沿用 M8-04 的「怎么联系你」）：乘车人姓名、邮箱、手机号（含国家码）、
 * 接机的航班号和举牌姓名（`extra`）、即时通讯（选填）、给司机的备注（选填）。同意保存银行卡在第 4 步付款前。
 */
export function ContactSection({
  form,
  errors,
  notice,
  onChange,
  onSubmit,
  extra,
  actions,
  headingRef,
  riderErrors = {},
  notesHint,
}: {
  form: ContactForm;
  errors: OrderErrors;
  notice: Notice | null;
  onChange(changes: Partial<ContactForm>): void;
  onSubmit(event: FormEvent): void;
  /** 接机的航班号、举牌姓名 */
  extra?: ReactNode;
  /** 「下一步：核对订单」 */
  actions?: ReactNode;
  headingRef?: Ref<HTMLHeadingElement>;
  /** 为他人预订时乘车人两栏的校验结果 */
  riderErrors?: Partial<Record<"riderName" | "riderPhone", string>>;
  /** 备注框下面的提示（包车机场场景：「如需司机知道航班号，请填在这里」，ADR 0098 第三节第 6 小节） */
  notesHint?: string;
}) {
  const lang = useGuestLang();
  return (
    <section aria-labelledby="book-contact-title" className="site-section book-new__contact">
      <h2 id="book-contact-title" className="site-section__title" tabIndex={-1} ref={headingRef}>
        {checkoutCopy("passengerTitle", {}, lang)}
      </h2>
      <form className="site-form" noValidate onSubmit={onSubmit}>
        <AlertSlot notice={notice} />
        <fieldset className="book-mode">
          <legend className="visually-hidden">{bookPartsCopy("bookFor", lang)}</legend>
          {([false, true] as const).map((forOther) => (
            <label key={String(forOther)} className={form.forOther === forOther ? "book-mode__option book-mode__option--checked" : "book-mode__option"}>
              <input type="radio" name="book-for" className="book-mode__input" checked={form.forOther === forOther} onChange={() => onChange({ forOther })} />
              {bookPartsCopy(forOther ? "forOther" : "forSelf", lang)}
            </label>
          ))}
        </fieldset>
        <TextField label={bookPartsCopy(form.forOther ? "bookerName" : "riderName", lang)} size="lg" required autoComplete="name" value={form.name} errors={errors.name ? [errors.name] : []} onChange={(event) => onChange({ name: event.target.value })} />
        <TextField label={bookPartsCopy("email", lang)} size="lg" required type="email" autoComplete="email" inputMode="email" autoCapitalize="none" spellCheck={false} value={form.email} errors={errors.email ? [errors.email] : []} hint={fieldHint("email", lang)} onChange={(event) => onChange({ email: event.target.value })} />
        <TextField label={bookPartsCopy("phone", lang)} size="lg" required type="tel" autoComplete="tel" inputMode="tel" value={form.phone} errors={errors.phone ? [errors.phone] : []} hint={fieldHint("phone", lang)} onChange={(event) => onChange({ phone: event.target.value })} />
        {form.forOther && (
          <div className="site-form__row">
            <TextField label={bookPartsCopy("riderName", lang)} size="lg" required maxLength={RIDER_NAME_MAX} value={form.riderName} errors={riderErrors.riderName ? [riderErrors.riderName] : []} hint={bookPartsCopy("riderNameHint", lang)} onChange={(event) => onChange({ riderName: event.target.value })} />
            <TextField label={bookPartsCopy("riderPhone", lang)} size="lg" required type="tel" inputMode="tel" maxLength={RIDER_PHONE_MAX} value={form.riderPhone} errors={riderErrors.riderPhone ? [riderErrors.riderPhone] : []} hint={bookPartsCopy("riderPhoneHint", lang)} onChange={(event) => onChange({ riderPhone: event.target.value })} />
          </div>
        )}
        {extra}
        <div className="site-form__row">
          <SelectField<MessagingApp | "">
            label={bookPartsCopy("messagingApp", lang)}
            placeholder={bookPartsCopy("messagingNone", lang)}
            value={form.messagingApp}
            options={MESSAGING_APPS.map((app) => ({ value: app, label: messagingName(app, lang) }))}
            onChange={(messagingApp) => onChange({ messagingApp })}
          />
          <TextField label={bookPartsCopy("messagingHandle", lang)} size="lg" disabled={form.messagingApp === ""} value={form.messagingHandle} errors={errors.messagingHandle ? [errors.messagingHandle] : []} onChange={(event) => onChange({ messagingHandle: event.target.value })} />
        </div>
        <div className="field">
          <label className="field__label" htmlFor="book-notes">
            {bookPartsCopy("notes", lang)}
          </label>
          <textarea id="book-notes" className="input textarea" rows={3} maxLength={ORDER_FIELD_LIMITS.notesMax} value={form.notes} aria-invalid={errors.notes ? true : undefined} aria-describedby={[errors.notes ? "book-notes-error" : null, notesHint !== undefined ? "book-notes-hint" : null].filter((id) => id !== null).join(" ") || undefined} onChange={(event) => onChange({ notes: event.target.value })} />
          {notesHint !== undefined && (
            <p className="field__hint" id="book-notes-hint">
              {notesHint}
            </p>
          )}
          {errors.notes && (
            <p className="field__error" id="book-notes-error">
              <Icon name="alert-triangle" className="field__error-icon" />
              <span>{errors.notes}</span>
            </p>
          )}
        </div>
        {actions}
      </form>
    </section>
  );
}

/** 第 4 步付款前：同意保存银行卡（文字和说明同旧下单页）。 */
export function ConsentField({ checked, error, onChange }: { checked: boolean; error: string | undefined; onChange(checked: boolean): void }) {
  const lang = useGuestLang();
  return (
    <div className="field">
      <label className="choice site-consent">
        <input type="checkbox" checked={checked} aria-invalid={error !== undefined ? true : undefined} aria-describedby={error !== undefined ? "book-consent-error book-consent-help" : "book-consent-help"} onChange={(event) => onChange(event.target.checked)} />
        <span className="choice__text">{orderFormCopy("consent", lang)}</span>
      </label>
      <p className="field__hint" id="book-consent-help">
        {orderFormCopy("consentHelp", lang)}
      </p>
      {error !== undefined && (
        <p className="field__error" id="book-consent-error">
          <Icon name="alert-triangle" className="field__error-icon" />
          <span>{error}</span>
        </p>
      )}
    </div>
  );
}
