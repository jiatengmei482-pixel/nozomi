/**
 * 五个法律页的日文、英文（M11-04，ADR 0113；M11-11）：`?lang=ja` / `?lang=en` 打开时外框（标题、网页标题、读取中、读失败、重新读取）按语言，
 * 正文照搬 moveglobal.io 原站的日文，不翻，正文标 `lang="ja"`。中文页面由 legal-pages.test.tsx 覆盖。
 * 接口用测试替身。
 */
import { afterEach, test } from "node:test";
import assert from "node:assert/strict";
import { render, screen, within } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { MemoryRouter } from "react-router";
import { DEFAULT_CANCELLATION_POLICY, LEGAL_FIELD_KEYS } from "@nozomi/domain";
import { App } from "../../App.tsx";
import type { LegalFieldValues, SiteLegal } from "../../api/legal.ts";
import { apiError, json, resetBrowser, stubApiWith } from "../../testing/harness.tsx";

afterEach(resetBrowser);

const FILLED: LegalFieldValues = {
  ...(Object.fromEntries(LEGAL_FIELD_KEYS.map((key) => [key, null])) as LegalFieldValues),
  seller_name: "テスト販売株式会社",
  contact_email: "legal@example.com",
  mail_provider: "Test Mail Inc.",
};

const legal: SiteLegal = {
  fields: FILLED,
  complete: false,
  cancellation_policy: {
    version: 3,
    effective_at: null,
    rules: DEFAULT_CANCELLATION_POLICY.map((rule) => ({ category: rule.category, level: rule.level, tiers: rule.tiers.map((tier) => ({ min_hours_before: tier.minHoursBefore, fee_bp: tier.feeBp })) })),
  },
};

function open(path: string, respond: () => Response): void {
  stubApiWith((call) => {
    if (call.url.pathname === "/site/v1/config") return apiError(503, "SITE_NOT_OPEN", "官网暂未开放");
    if (call.method === "GET" && call.url.pathname === "/site/v1/legal") return respond();
    return null;
  });
  render(
    <MemoryRouter initialEntries={[path]}>
      <App />
    </MemoryRouter>,
  );
}

const TITLES = {
  ja: { tokushoho: "特定商取引法に基づく表示", cancellation: "キャンセル・返金規定", privacy: "プライバシーポリシー", personalInfo: "お客様の個人情報の取扱いについて", terms: "サービス利用規約" },
  en: {
    tokushoho: "Legal notice (Specified Commercial Transactions Act)",
    cancellation: "Cancellation policy",
    privacy: "Privacy policy",
    personalInfo: "Handling of Personal Information",
    terms: "Terms of Service",
  },
} as const;

/** 正文那一层：日文稿，单独标 lang="ja" */
const bodyOf = (): HTMLElement => {
  const body = screen.getByRole("article").querySelector(":scope > [lang='ja']");
  assert.ok(body instanceof HTMLElement, "正文单独标 lang=ja");
  return body;
};

for (const lang of ["ja", "en"] as const) {
  test(`${lang}：特定商取引法に基づく表示的外框按语言，正文照原站日文（公司信息固定）`, async () => {
    open(`/legal/tokushoho?lang=${lang}`, () => json(200, legal));
    const table = await screen.findByRole("region", { name: "特定商取引法に基づく表示" });
    assert.equal(screen.getByRole("heading", { level: 1 }).textContent, TITLES[lang].tokushoho);
    assert.equal(document.title, `${TITLES[lang].tokushoho}｜MoveGlobal`);
    assert.equal(screen.getByRole("article").getAttribute("lang"), lang);
    const body = bodyOf();
    assert.ok(body.contains(table));
    assert.ok(within(table).getByRole("rowheader", { name: "販売業者" }));
    assert.ok(within(table).getByText("MOVE GLOBAL Pte. Ltd."));
    assert.equal(within(table).getByRole("link", { name: "service@moveglobal.io" }).getAttribute("href"), "mailto:service@moveglobal.io");
    assert.equal(within(table).queryAllByText("未設定").length, 0);
  });

  test(`${lang}：キャンセル・返金規定的外框按语言，正文和按政策生成的表照日文稿`, async () => {
    open(`/legal/cancellation?lang=${lang}`, () => json(200, legal));
    const table = within(await screen.findByRole("region", { name: "キャンセル料" })).getByRole("table");
    assert.equal(screen.getByRole("heading", { level: 1 }).textContent, TITLES[lang].cancellation);
    assert.equal(document.title, `${TITLES[lang].cancellation}｜MoveGlobal`);
    assert.equal(screen.getByRole("article").getAttribute("lang"), lang);
    assert.ok(bodyOf().contains(table));
    assert.deepEqual([...table.querySelectorAll("thead th")].map((cell) => cell.textContent), ["サービス", "車種", "無料", "100%"]);
    assert.ok(screen.getByRole("heading", { level: 2, name: "ドライバー不着保証" }));
  });

  test(`${lang}：プライバシーポリシー的外框按语言，正文照原站日文；后台填的待补项不显示`, async () => {
    open(`/legal/privacy?lang=${lang}`, () => json(200, legal));
    const recaptcha = await screen.findByRole("region", { name: "reCAPTCHA" });
    assert.equal(screen.getByRole("heading", { level: 1 }).textContent, TITLES[lang].privacy);
    assert.equal(document.title, `${TITLES[lang].privacy}｜MoveGlobal`);
    assert.equal(screen.getByRole("article").getAttribute("lang"), lang);
    assert.ok(bodyOf().contains(recaptcha));
    assert.equal(within(bodyOf()).getByRole("link", { name: "お客様の個人情報の取扱いについて" }).getAttribute("href"), "/legal/personal-info");
    assert.doesNotMatch(document.body.textContent ?? "", /Test Mail Inc\.|テスト販売株式会社|未設定/);
  });

  test(`${lang}：お客様の個人情報の取扱いについて的外框按语言，正文照原站日文`, async () => {
    open(`/legal/personal-info?lang=${lang}`, () => json(200, legal));
    const contact = await screen.findByRole("region", { name: "個人情報に関するお問い合わせ窓口" });
    assert.equal(screen.getByRole("heading", { level: 1 }).textContent, TITLES[lang].personalInfo);
    assert.equal(document.title, `${TITLES[lang].personalInfo}｜MoveGlobal`);
    assert.equal(screen.getByRole("article").getAttribute("lang"), lang);
    assert.ok(bodyOf().contains(contact));
    assert.match(contact.textContent ?? "", /担当者：個人情報保護管理責任者　LU HONGSHENG/);
  });

  test(`${lang}：サービス利用規約的外框按语言，正文照原站日文`, async () => {
    open(`/legal/terms?lang=${lang}`, () => json(200, legal));
    const contact = await screen.findByRole("region", { name: "お問い合わせ" });
    assert.equal(screen.getByRole("heading", { level: 1 }).textContent, TITLES[lang].terms);
    assert.equal(document.title, `${TITLES[lang].terms}｜MoveGlobal`);
    assert.equal(screen.getByRole("article").getAttribute("lang"), lang);
    assert.ok(bodyOf().contains(contact));
    assert.ok(within(bodyOf()).getByRole("heading", { level: 2, name: "第 1 条（適用）" }));
    assert.equal(within(contact).getByRole("link", { name: "service@moveglobal.io" }).getAttribute("href"), "mailto:service@moveglobal.io");
  });

  test(`${lang}：页脚的五个链接按页面语言`, async () => {
    open(`/legal/terms?lang=${lang}`, () => json(200, legal));
    await screen.findByRole("region", { name: "お問い合わせ" });
    const footer = screen.getByRole("contentinfo");
    assert.deepEqual(
      within(footer).getAllByRole("link").map((link) => link.textContent).slice(0, 5),
      [TITLES[lang].tokushoho, TITLES[lang].cancellation, TITLES[lang].privacy, TITLES[lang].personalInfo, TITLES[lang].terms],
    );
  });
}

test("en：读取中、读失败、重新读取是英文；重新读取后显示正文", async () => {
  let failing = true;
  open("/legal/privacy?lang=en", () => (failing ? apiError(500, "INTERNAL", "boom") : json(200, legal)));
  const article = screen.getByRole("article");
  assert.ok(within(article).getByRole("status").textContent === "Loading");
  assert.ok(await within(article).findByText("Couldn't load this page"));
  assert.ok(within(article).getByText("Check your connection, then tap “Reload”."));
  failing = false;
  await userEvent.setup().click(within(article).getByRole("button", { name: "Reload" }));
  assert.ok(await screen.findByRole("region", { name: "reCAPTCHA" }));
});

test("ja：读失败的说明和按钮是日文", async () => {
  open("/legal/tokushoho?lang=ja", () => apiError(500, "INTERNAL", "boom"));
  const article = screen.getByRole("article");
  assert.ok(await within(article).findByText("内容を読み込めませんでした"));
  assert.ok(within(article).getByText("通信環境をご確認のうえ、「再読み込み」を押してください。"));
  assert.ok(within(article).getByRole("button", { name: "再読み込み" }));
});
