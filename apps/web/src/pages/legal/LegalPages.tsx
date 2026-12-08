/**
 * 官网的五个法律页（M9E-24，ADR 0107；M11-11）：特定商取引法に基づく表示、キャンセル・返金規定、プライバシーポリシー、
 * お客様の個人情報の取扱いについて、サービス利用規約。
 *
 * - 五页都照搬 moveglobal.io 原站（业主 2026-12-07，M11-11；正文在 legal-moveglobal-texts.ts），公司信息固定；
 * - 运营后台「官网设置 → 法律文案的待补项」（`GET /site/v1/legal` 的 fields）这些页面不再用；
 * - 取消页的キャンセル料表按接口返回的平台当前取消政策生成（domain `cancellationTableRows`），不写死；
 * - 正文里提到别的法律页（「お客様の個人情報の取扱いについて」「キャンセル・返金規定」「プライバシーポリシー」）做成站内链接；
 *   「外国にある第三者の個人情報の保護に関する情報等について」本站没有这一页，照原文写、不做链接；
 * - 官网没开放时也能读（接口不要登录、不看官网开没开）。官网的外观（SiteLayout），正文 `lang="ja"`。
 * - 外框（标题、读取中、读失败、重新读取）按界面语言（M11-04，ADR 0113）：中文、日文页面是日文，英文页面是英文；正文不翻。
 */
import { cancellationTableColumns, cancellationTableRows, feeLabelJa } from "@nozomi/domain";
import { type ReactNode, useCallback, useEffect, useState } from "react";
import { Link } from "react-router";
import { type SiteLegal, getSiteLegal, legalPolicyOf } from "../../api/legal.ts";
import { Button } from "../../components/Button.tsx";
import { ExternalLink } from "../../components/ExternalLink.tsx";
import { Skeleton, StateBlock } from "../../components/States.tsx";
import { EXTERNAL_LINKS } from "../../lib/external-links.ts";
import type { GuestLang } from "../../lib/guest-lang.ts";
import { useGuestLang } from "../../lib/guest-lang-context.tsx";
import { LEGAL_CANCELLATION_PATH, LEGAL_PERSONAL_INFO_PATH, LEGAL_PRIVACY_PATH, LEGAL_TERMS_PATH, LEGAL_TOKUSHOHO_PATH, legalLinksLang, legalPageLinks } from "../../lib/legal-display.ts";
import { useDocumentTitle } from "../../lib/use-document-title.ts";
import { SiteLayout } from "../book/SiteLayout.tsx";
import { LEGAL_CANCELLATION_TEXTS, LEGAL_COMMERCE_TEXTS, LEGAL_COMPANY_TEXTS, LEGAL_PAGE_NAME_TEXTS, LEGAL_PERSONAL_INFO_TEXTS, LEGAL_PRIVACY_TEXTS, LEGAL_TERMS_TEXTS } from "./legal-moveglobal-texts.ts";
import { legalPageCopy } from "./legal-page-texts.ts";

type LegalState = { kind: "loading" } | { kind: "failed" } | { kind: "ready"; legal: SiteLegal };

function useSiteLegal(): { state: LegalState; reload(): void } {
  const [state, setState] = useState<LegalState>({ kind: "loading" });
  const [round, setRound] = useState(0);
  useEffect(() => {
    let alive = true;
    setState({ kind: "loading" });
    getSiteLegal().then(
      (legal) => alive && setState({ kind: "ready", legal }),
      () => alive && setState({ kind: "failed" }),
    );
    return () => {
      alive = false;
    };
  }, [round]);
  const reload = useCallback(() => setRound((value) => value + 1), []);
  return { state, reload };
}

function titleOf(path: string, lang: GuestLang): string {
  return legalPageLinks(lang).find((page) => page.path === path)?.title ?? "";
}

/**
 * 五个页面共用的外壳：标题、读取中、读失败（重试）。读到以后才画正文。
 * 外框的 `lang` 跟外框文字（页面语言）；正文是日文稿，单独标 `lang="ja"`。
 */
function LegalShell({ path, children }: { path: string; children(legal: SiteLegal): ReactNode }) {
  const lang = useGuestLang();
  const title = titleOf(path, lang);
  useDocumentTitle(`${title}｜MoveGlobal`);
  const { state, reload } = useSiteLegal();
  return (
    <SiteLayout attribution={false}>
      <article className="legal" lang={legalLinksLang(lang)} aria-labelledby="legal-title">
        <h1 className="site__title" id="legal-title">
          {title}
        </h1>
        {state.kind === "loading" && <Skeleton lines={["long", "long", "medium", "long", "short"]} label={legalPageCopy("loading", lang)} />}
        {state.kind === "failed" && (
          <StateBlock
            title={legalPageCopy("failedTitle", lang)}
            description={legalPageCopy("failedBody", lang)}
            action={
              <Button variant="secondary" size="lg" onClick={reload}>
                {legalPageCopy("reload", lang)}
              </Button>
            }
          />
        )}
        {state.kind === "ready" && <div className="legal" lang="ja">{children(state.legal)}</div>}
      </article>
    </SiteLayout>
  );
}

/** 表格的容器：只在自己里面横向滚动，键盘能滚（02-components.md 第 5 节） */
function TableBox({ label, wide = false, children }: { label: string; wide?: boolean; children: ReactNode }) {
  return (
    <div className="table-wrap">
      <div className="table-scroll" role="region" aria-label={label} tabIndex={0}>
        <table className={wide ? "table legal-table legal-table--wide" : "table legal-table"}>{children}</table>
      </div>
    </div>
  );
}

function Section({ id, heading, children }: { id: string; heading: string; children: ReactNode }) {
  return (
    <section className="legal-section" aria-labelledby={id}>
      <h2 className="legal-section__title" id={id}>
        {heading}
      </h2>
      {children}
    </section>
  );
}

/** 两列的「項目 / 内容」表（特商法页、运营者信息） */
function ItemTable({ label, rows }: { label: string; rows: readonly (readonly [string, ReactNode])[] }) {
  return (
    <TableBox label={label}>
      <thead>
        <tr>
          <th scope="col">{LEGAL_COMMERCE_TEXTS.itemHeader}</th>
          <th scope="col">{LEGAL_COMMERCE_TEXTS.contentHeader}</th>
        </tr>
      </thead>
      <tbody>
        {rows.map(([item, content]) => (
          <tr key={item}>
            <th scope="row">{item}</th>
            <td>{content}</td>
          </tr>
        ))}
      </tbody>
    </TableBox>
  );
}

function MailLink() {
  return (
    <a className="link legal-break" href={`mailto:${LEGAL_COMPANY_TEXTS.email}`}>
      {LEGAL_COMPANY_TEXTS.email}
    </a>
  );
}

// ---- 特定商取引法に基づく表示（原站 /ja/commerce/，M11-11） ----

export function TokushohoPage() {
  const t = LEGAL_COMMERCE_TEXTS;
  const c = LEGAL_COMPANY_TEXTS;
  const rows: (readonly [string, ReactNode])[] = [
    [t.sellerLabel, c.seller],
    [t.managerLabel, c.manager],
    [t.addressLabel, c.address],
    [t.phoneLabel, c.phone],
    [t.hoursLabel, c.hours],
    [t.emailLabel, <MailLink />],
    [t.serviceLabel, t.service],
    [t.priceLabel, t.price],
    [t.extraLabel, t.extra],
    [t.paymentLabel, t.payment],
    [t.deliveryLabel, t.delivery],
    [t.cancelLabel, t.cancel],
    [t.limitLabel, t.limit],
  ];
  return (
    <LegalShell path={LEGAL_TOKUSHOHO_PATH}>
      {() => (
        <>
          <p>{t.intro}</p>
          <ItemTable label={t.tableLabel} rows={rows} />
        </>
      )}
    </LegalShell>
  );
}

// ---- キャンセル・返金規定（原站 /ja/cancellation/，M11-11） ----

/** 按平台当前的取消政策生成的表和每一行的「ちょうど…とします」（ADR 0107、ADR 0114） */
function CancellationFees({ legal }: { legal: SiteLegal }) {
  const t = LEGAL_CANCELLATION_TEXTS;
  const policy = legalPolicyOf(legal.cancellation_policy.rules);
  const columns = cancellationTableColumns(policy);
  const rows = cancellationTableRows(policy);
  return (
    <>
      <p>{t.feeCaption}</p>
      <TableBox label={t.feeTableLabel} wide>
        <thead>
          <tr>
            <th scope="col">{t.serviceHeader}</th>
            <th scope="col">{t.vehicleHeader}</th>
            {columns.map((fee) => (
              <th key={fee} scope="col">
                {feeLabelJa(fee)}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={`${row.categories.join(",")}|${row.levels.join(",")}`}>
              <th scope="row">{row.serviceLabel}</th>
              <td>{row.vehicleLabel}</td>
              {row.cells.map((cell, index) => (
                <td key={columns[index]}>{cell ?? "—"}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </TableBox>
      {rows.some((row) => row.boundaryNote !== null) && (
        <ul className="legal-list">
          {rows.flatMap((row) => (row.boundaryNote === null ? [] : [<li key={`${row.serviceLabel}|${row.vehicleLabel}`}>{`${row.serviceLabel}（${row.vehicleLabel}）：${row.boundaryNote}。`}</li>]))}
        </ul>
      )}
    </>
  );
}

export function CancellationPolicyLegalPage() {
  const t = LEGAL_CANCELLATION_TEXTS;
  const c = LEGAL_COMPANY_TEXTS;
  const operator: (readonly [string, ReactNode])[] = [
    [t.operatorLabel, c.seller],
    [t.managerLabel, c.manager],
    [t.serviceNameLabel, c.serviceName],
    [t.addressLabel, c.address],
    [t.phoneLabel, c.phone],
    [t.emailLabel, <MailLink />],
    [t.hoursLabel, c.hours],
  ];
  return (
    <LegalShell path={LEGAL_CANCELLATION_PATH}>
      {(legal) => (
        <>
          <p>{t.intro}</p>
          <Section id="cancel-waiting" heading={t.waitingHeading}>
            <p>{t.waiting}</p>
          </Section>
          <Section id="cancel-flight" heading={t.flightHeading}>
            <p>{t.flight}</p>
          </Section>
          <Section id="cancel-no-show" heading={t.noShowHeading}>
            <p>{t.noShow}</p>
          </Section>
          <Section id="cancel-self" heading={t.selfHeading}>
            <p>{t.self}</p>
            <CancellationFees legal={legal} />
          </Section>
          <Section id="cancel-operator" heading={t.operatorHeading}>
            <ItemTable label={t.operatorTableLabel} rows={operator} />
          </Section>
          <p>{t.closing}</p>
        </>
      )}
    </LegalShell>
  );
}

// ---- 正文里提到别的法律页：站内链接（M11-11） ----

function PageLink({ to, children }: { to: string; children: string }) {
  return (
    <Link className="link" to={to}>
      {children}
    </Link>
  );
}

// ---- プライバシーポリシー（原站 /ja/privacy/，M11-11） ----

export function PrivacyPolicyPage() {
  const t = LEGAL_PRIVACY_TEXTS;
  return (
    <LegalShell path={LEGAL_PRIVACY_PATH}>
      {() => (
        <>
          <p>
            {t.introLead}
            <PageLink to={LEGAL_PERSONAL_INFO_PATH}>{LEGAL_PAGE_NAME_TEXTS.personalInfo}</PageLink>
            {t.introTail}
          </p>
          <Section id="privacy-recaptcha" heading={t.recaptchaHeading}>
            <p>{t.recaptcha1}</p>
            <p>{t.recaptcha2}</p>
            <p>{t.recaptcha3}</p>
            <p>
              {t.recaptcha4}{" "}
              <ExternalLink to="googlePrivacy">
                <span className="legal-break">{EXTERNAL_LINKS.googlePrivacy}</span>
              </ExternalLink>
            </p>
            <p>{t.recaptcha5}</p>
          </Section>
          <Section id="privacy-analytics" heading={t.analyticsHeading}>
            <p>{t.analytics1}</p>
            <p>{t.analytics2}</p>
            <p>{t.analytics3}</p>
            <p>{t.analytics4}</p>
          </Section>
        </>
      )}
    </LegalShell>
  );
}

// ---- お客様の個人情報の取扱いについて（原站 /ja/personal-info/，M11-11） ----

export function PersonalInfoPage() {
  const t = LEGAL_PERSONAL_INFO_TEXTS;
  const c = LEGAL_COMPANY_TEXTS;
  return (
    <LegalShell path={LEGAL_PERSONAL_INFO_PATH}>
      {() => (
        <>
          <p>{t.intro}</p>
          <Section id="personal-info-1" heading={t.s1Heading}>
            <p>{t.s1p1}</p>
            <p>{t.s1p2}</p>
          </Section>
          <Section id="personal-info-2" heading={t.s2Heading}>
            <p>{t.s2p1}</p>
            <p>{t.s2p2}</p>
          </Section>
          <Section id="personal-info-3" heading={t.s3Heading}>
            <p>{t.s3p1}</p>
          </Section>
          <Section id="personal-info-4" heading={t.s4Heading}>
            <p>{t.s4p1}</p>
          </Section>
          <Section id="personal-info-5" heading={t.s5Heading}>
            <p>{t.s5p1}</p>
            <ul className="legal-list">
              <li>{t.s5item1}</li>
              <li>{t.s5item2}</li>
            </ul>
            <p>{t.s5p2}</p>
          </Section>
          <Section id="personal-info-6" heading={t.s6Heading}>
            <p>{t.s6p1}</p>
          </Section>
          <Section id="personal-info-7" heading={t.s7Heading}>
            <p>{t.s7p1}</p>
            <ul className="legal-list">
              <li>{t.s7item1}</li>
              <li>{t.s7item2}</li>
              <li>{t.s7item3}</li>
            </ul>
          </Section>
          <Section id="personal-info-8" heading={t.s8Heading}>
            <p>{t.s8p1}</p>
            <section className="legal-section" aria-labelledby="personal-info-contact">
              <h3 className="legal-section__subtitle" id="personal-info-contact">
                {t.contactHeading}
              </h3>
              <p>{c.address}</p>
              <p>
                {t.contactPersonLabel}
                {c.manager}
              </p>
              <p>
                {t.contactPhoneLabel}
                {c.phone}
              </p>
              <p>
                {t.contactHoursLabel}
                {c.hours}
              </p>
            </section>
          </Section>
          <Section id="personal-info-9" heading={t.s9Heading}>
            <p>{t.s9p1}</p>
          </Section>
          <Section id="personal-info-10" heading={t.s10Heading}>
            <p>{t.s10p1}</p>
          </Section>
          <Section id="personal-info-11" heading={t.s11Heading}>
            <p>{t.s11p1}</p>
          </Section>
          <Section id="personal-info-12" heading={t.s12Heading}>
            <p>{t.s12p1}</p>
          </Section>
        </>
      )}
    </LegalShell>
  );
}

// ---- サービス利用規約（原站 /ja/terms/，M11-11） ----

export function TermsPage() {
  const t = LEGAL_TERMS_TEXTS;
  const c = LEGAL_COMPANY_TEXTS;
  const names = LEGAL_PAGE_NAME_TEXTS;
  const articles: readonly (readonly [string, ReactNode])[] = [
    [t.a1Heading, t.a1],
    [t.a2Heading, t.a2],
    [t.a3Heading, t.a3],
    [t.a4Heading, t.a4],
    [t.a5Heading, t.a5],
    [
      t.a6Heading,
      <>
        {t.a6Lead}
        <PageLink to={LEGAL_CANCELLATION_PATH}>{names.cancellation}</PageLink>
        {t.a6Tail}
      </>,
    ],
    [t.a7Heading, t.a7],
    [t.a8Heading, t.a8],
    [
      t.a9Heading,
      <>
        {t.a9Lead}
        <PageLink to={LEGAL_PRIVACY_PATH}>{names.privacy}</PageLink>
        {t.a9Middle}
        <PageLink to={LEGAL_PERSONAL_INFO_PATH}>{names.personalInfo}</PageLink>
        {t.a9Tail}
      </>,
    ],
    [t.a10Heading, t.a10],
    [t.a11Heading, t.a11],
  ];
  return (
    <LegalShell path={LEGAL_TERMS_PATH}>
      {() => (
        <>
          <p>{c.seller}</p>
          <p>{t.intro}</p>
          {articles.map(([heading, body], index) => (
            <Section key={heading} id={`terms-${index + 1}`} heading={heading}>
              <p>{body}</p>
            </Section>
          ))}
          <Section id="terms-contact" heading={t.contactHeading}>
            <p>{c.seller}</p>
            <p>
              {t.addressLabel}
              {c.address}
            </p>
            <p>
              {t.phoneLabel}
              {c.phone}
              {t.emailLabel}
              <MailLink />
            </p>
          </Section>
        </>
      )}
    </LegalShell>
  );
}
