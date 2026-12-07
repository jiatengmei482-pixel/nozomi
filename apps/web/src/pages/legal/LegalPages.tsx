/**
 * 官网的三份法律文案（M9E-24，ADR 0107）：特定商取引法に基づく表示、キャンセル・返金規定、プライバシーポリシー。
 *
 * - 特商法页、取消页照搬 moveglobal.io 原站（业主 2026-12-07，M11-11；正文在 legal-moveglobal-texts.ts），公司信息固定；
 * - プライバシーポリシー的正文仍是业主 2026-11-23 确认的日文稿（docs/legal/ja-2026-11-23.md），等原站原文到了再换（M11-11 第二步）；
 * - プライバシーポリシー里【 】的待补项从 `GET /site/v1/legal` 读（运营后台「官网设置 → 法律文案的待补项」填），没填的显示「未設定」；
 * - 取消页的キャンセル料表按接口返回的平台当前取消政策生成（domain `cancellationTableRows`），不写死；
 * - 官网没开放时也能读（接口不要登录、不看官网开没开）。官网的外观（SiteLayout），正文 `lang="ja"`。
 * - 外框（标题、读取中、读失败、重新读取）按界面语言（M11-04，ADR 0113）：中文、日文页面是日文，英文页面是英文；正文不翻。
 */
import { LEGAL_UNSET_TEXT, type LegalFieldKey, cancellationTableColumns, cancellationTableRows, feeLabelJa, legalDateJa } from "@nozomi/domain";
import { type ReactNode, useCallback, useEffect, useState } from "react";
import { type LegalFieldValues, type SiteLegal, getSiteLegal, legalPolicyOf } from "../../api/legal.ts";
import { Button } from "../../components/Button.tsx";
import { Skeleton, StateBlock } from "../../components/States.tsx";
import type { GuestLang } from "../../lib/guest-lang.ts";
import { useGuestLang } from "../../lib/guest-lang-context.tsx";
import { LEGAL_CANCELLATION_PATH, LEGAL_PRIVACY_PATH, LEGAL_TOKUSHOHO_PATH, legalLinksLang, legalPageLinks } from "../../lib/legal-display.ts";
import { useDocumentTitle } from "../../lib/use-document-title.ts";
import { SiteLayout } from "../book/SiteLayout.tsx";
import { LEGAL_CANCELLATION_TEXTS, LEGAL_COMMERCE_TEXTS, LEGAL_COMPANY_TEXTS } from "./legal-moveglobal-texts.ts";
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
 * 三个页面共用的外壳：标题、读取中、读失败（重试）。读到以后才画正文。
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

/** 没填的待补项：「未設定」（警示色的底，带文字，不只靠颜色）。 */
function Unset() {
  return <span className="legal-unset">{LEGAL_UNSET_TEXT}</span>;
}

/** 一项待补项：有值显示值，没值显示「未設定」。邮箱做成 mailto 链接，多行的保留换行，日期写成「YYYY年M月D日」。 */
function Field({ fields, name }: { fields: LegalFieldValues; name: LegalFieldKey }) {
  const value = fields[name];
  if (value === null) return <Unset />;
  if (name === "contact_email") {
    return (
      <a className="link legal-break" href={`mailto:${value}`}>
        {value}
      </a>
    );
  }
  if (name === "japan_contact") return <span className="legal-multiline">{value}</span>;
  if (name === "published_on") return <>{legalDateJa(value)}</>;
  return <span className="legal-break">{value}</span>;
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

// ---- プライバシーポリシー ----

export function PrivacyPolicyPage() {
  return (
    <LegalShell path={LEGAL_PRIVACY_PATH}>
      {({ fields }) => {
        const vendors: [ReactNode, ReactNode, string, string][] = [
          ["Stripe, Inc.（日本：Stripe Japan 株式会社）", "米国・日本", "決済・返金・カード保存", "氏名、メール、電話、予約番号、金額"],
          ["Google LLC（Google Maps Platform）", "米国", "住所検索、距離・所要時間の計算", "入力された住所・位置情報（当社サーバーから送信し、お客様の IP アドレスは送りません）"],
          ["Anthropic, PBC", "米国", "AI による行程の整理（ご利用の場合のみ）", "入力された行程の文章（メール・電話番号等は伏せ字にして送信し、原文は保存しません）"],
          [<Field fields={fields} name="mail_provider" />, <Field fields={fields} name="mail_provider_country" />, "予約確認等のメール送信", "メールアドレス、氏名、予約内容"],
          [<Field fields={fields} name="map_provider" />, <Field fields={fields} name="map_provider_country" />, "画面上の地図表示", "お客様のブラウザから直接通信するため IP アドレス"],
          [<Field fields={fields} name="server_provider" />, <Field fields={fields} name="server_provider_country" />, "システム・データの保管", "保存するすべての情報"],
        ];
        return (
          <>
            <p>
              <Field fields={fields} name="seller_name" />
              （以下「当社」）は、お客様の個人情報を以下のとおり取り扱います。
            </p>
            <Section id="privacy-1" heading="1. 取得する情報">
              <ul className="legal-list">
                <li>ご予約者の氏名、電話番号、メールアドレス</li>
                <li>ご乗車の方の氏名、電話番号、ネームボードの表記（任意）</li>
                <li>メッセージアプリのアカウント（WhatsApp、LINE、WeChat、KakaoTalk のいずれか、任意）</li>
                <li>航空便名、乗降場所（住所・ホテル名・位置情報）、ご利用日時、人数、荷物数、オプション、ご要望</li>
                <li>旅行予約サイト経由のご予約では、同サイトから上記の情報を受け取ります</li>
              </ul>
              <p>カード番号は決済代行事業者（Stripe）が直接お預かりし、当社は取得・保存しません。</p>
            </Section>
            <Section id="privacy-2" heading="2. 利用目的">
              <p>ご予約の受付・配車・運行、料金の請求・返金、ご予約に関するご連絡、お問い合わせへの対応のために利用します。広告・マーケティングには利用しません。</p>
            </Section>
            <Section id="privacy-3" heading="3. 運行事業者への提供">
              <p>お支払い完了後、配車を担当する運行事業者に、配車に必要な情報（ご乗車の方の氏名・電話番号、航空便名、乗降場所等）を提供し、同社が担当ドライバーに伝えます。</p>
            </Section>
            <Section id="privacy-4" heading="4. 業務委託先・外部サービス">
              <p>以下の事業者に、必要な範囲で情報を提供します。一部は日本国外に所在します。</p>
              <TableBox label="業務委託先・外部サービス" wide>
                <thead>
                  <tr>
                    <th scope="col">事業者</th>
                    <th scope="col">所在国</th>
                    <th scope="col">目的</th>
                    <th scope="col">提供する情報</th>
                  </tr>
                </thead>
                <tbody>
                  {vendors.map(([vendor, country, purpose, info]) => (
                    <tr key={purpose}>
                      <th scope="row">{vendor}</th>
                      <td>{country}</td>
                      <td>{purpose}</td>
                      <td>{info}</td>
                    </tr>
                  ))}
                </tbody>
              </TableBox>
            </Section>
            <Section id="privacy-5" heading="5. 安全管理と保存期間">
              <p>氏名・電話番号・メールアドレス等は暗号化して保存し、閲覧は記録します。ご利用完了から 180 日後に、氏名・電話番号・メールアドレスを自動的に復元できない形で消去します。</p>
            </Section>
            <Section id="privacy-6" heading="6. Cookie">
              <p>広告・アクセス解析用の Cookie は使用しません。表示設定（明るい／暗い）と決済手続き中の一時情報のみ、お客様のブラウザに保存します。</p>
            </Section>
            <Section id="privacy-7" heading="7. 開示・訂正・削除のご請求・お問い合わせ">
              <p>
                <Field fields={fields} name="contact_email" />
                までご連絡ください。ご本人確認のうえ、法令に従い対応します。
              </p>
            </Section>
            <Section id="privacy-8" heading="8. 改定">
              <p>
                本ポリシーを変更する場合は、本ページでお知らせします。（制定日：
                <Field fields={fields} name="published_on" />）
              </p>
            </Section>
          </>
        );
      }}
    </LegalShell>
  );
}
