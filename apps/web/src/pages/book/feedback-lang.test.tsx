/**
 * 订单页「投诉和反馈」区块的日文、英文（M11-04，ADR 0113）：标题、已提交的反馈（编号、提交时间、补偿、回复）、必填提示、提交后的处理时限、
 * 超过投诉时限的说法、工单类型和处理状态按语言；提交时工单带上客人的语言；「司机没有到」和补充说明（M11-13）按语言。
 * 中文由 site-feedback.test.tsx、site-driver-missing.test.tsx 覆盖。接口用测试替身。
 */
import { afterEach, test } from "node:test";
import assert from "node:assert/strict";
import { render, screen, within } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import type { SiteOrder, SiteTicket } from "../../api/site.ts";
import type { GuestLang } from "../../lib/guest-lang.ts";
import { GuestLangProvider } from "../../lib/guest-lang-context.tsx";
import { type ApiCall, apiError, json, resetBrowser, stubApiWith } from "../../testing/harness.tsx";
import { FeedbackSection } from "./FeedbackSection.tsx";

afterEach(resetBrowser);

/** 简体中文才用的字（日文不用）：出现就是漏了没翻 */
const SIMPLIFIED_ONLY = /[车订们这说请时钟经计约价费预选择长个为务门览没达乘线机场换题统诉结处补偿赔]/;

const TOKEN = `nzo_${"Q".repeat(20)}_${"a".repeat(22)}`;
const order: Pick<SiteOrder, "id" | "timezone" | "status" | "confirmed_at" | "service_time"> = { id: "44444444-4444-4444-8444-444444444444", timezone: "Asia/Tokyo", status: "completed", confirmed_at: "2026-10-26T01:05:00.000Z", service_time: "2026-10-27T01:00:00.000Z" };
const yen = (amount: string) => ({ amount, currency: "JPY" });
const ticket: SiteTicket = {
  id: "t1",
  ticket_no: "TK20261026K3M9Q2",
  type: "complaint",
  source: "guest",
  subject: "Late driver",
  status: "decided",
  outcome: "upheld",
  decided_at: "2026-10-27T03:00:00.000Z",
  created_at: "2026-10-26T03:00:00.000Z",
  replies: [{ body: "Checked.", created_at: "2026-10-27T03:00:00.000Z" }],
  compensation: { scenario: "late_30_plus", compensation: yen("10890"), reimbursement: yen("0"), refund: yen("5000"), other_payout: yen("5890"), payout_status: "paid" },
};

function open(lang: GuestLang, route: (call: ApiCall & { url: URL }) => Response | null, shown: typeof order = order): void {
  stubApiWith(route);
  render(
    <GuestLangProvider lang={lang}>
      <FeedbackSection token={TOKEN} order={shown} />
    </GuestLangProvider>,
  );
}

const EXPECTED = {
  ja: {
    title: "苦情・ご意見",
    meta: /^受付番号 TK20261026K3M9Q2 · 10月26日\(月\) 12:00 送信/,
    compensation: "補償 10,890 JPY、うち 5,000 JPY はお支払いに使用されたカードへ返金、5,890 JPY は当社から別途お支払い（支払い済み）。",
    replies: "「Late driver」への当社からの回答",
    open: "苦情・ご意見を送る",
    submit: "送信する",
    required: ["お問い合わせの種類を選んでください", "何があったかをひとことで入力してください", "確認のため、詳細を入力してください"],
    windowClosed: /^苦情の受付期限を過ぎています。/,
    missingTitle: "ドライバーが来ない場合",
    missingButton: "ドライバーが来ない",
    missingDone: /^カスタマーサポートに連絡しました。/,
    followUpOpen: "追記・領収書のアップロード",
    followUpRequired: "追記する内容を入力してください",
    followUpSubmit: "送信する",
  },
  en: {
    title: "Complaints and feedback",
    meta: /^Ref\. TK20261026K3M9Q2 · Submitted /,
    compensation: "Compensation: 10,890 JPY, of which 5,000 JPY is refunded to your card, and 5,890 JPY is paid separately by us (paid).",
    replies: "Our replies to “Late driver”",
    open: "Send a complaint or feedback",
    submit: "Submit",
    required: ["Choose what it is about", "Describe the issue in one sentence", "Describe what happened so we can look into it"],
    windowClosed: /^The complaint period has ended:/,
    missingTitle: "Driver didn't show up?",
    missingButton: "My driver didn't show up",
    missingDone: /^We've notified our support team/,
    followUpOpen: "Add details or upload a receipt",
    followUpRequired: "Enter the details",
    followUpSubmit: "Send",
  },
} as const;

for (const lang of ["ja", "en"] as const) {
  const want = EXPECTED[lang];

  test(`${lang}：已提交的反馈（编号、提交时间、补偿、回复）按语言写`, async () => {
    open(lang, (call) => (call.method === "GET" && call.url.pathname === "/site/v1/order/tickets" ? json(200, { items: [ticket] }) : null));
    const block = screen.getByRole("heading", { level: 2, name: want.title }).closest("section") as HTMLElement;
    const replies = await within(block).findByRole("list", { name: want.replies });
    assert.ok(within(replies).getByText("Checked."));
    assert.match(within(block).getByText(want.meta).textContent ?? "", want.meta);
    assert.ok(within(block).getByText(want.compensation));
    assert.doesNotMatch(block.textContent ?? "", SIMPLIFIED_ONLY, "工单类型、处理状态、结论也按语言");
  });

  test(`${lang}：必填提示、超过投诉时限按语言写；工单带上客人的语言`, async () => {
    const bodies: unknown[] = [];
    open(lang, (call) => {
      if (call.method === "GET" && call.url.pathname === "/site/v1/order/tickets") return json(200, { items: [] });
      if (call.method === "POST" && call.url.pathname === "/site/v1/order/tickets") {
        bodies.push(call.body);
        return apiError(409, "COMPLAINT_WINDOW_CLOSED", "closed");
      }
      return null;
    });
    const user = userEvent.setup();
    await user.click(await screen.findByRole("button", { name: want.open }));
    await user.click(screen.getByRole("button", { name: want.submit }));
    for (const text of want.required) assert.ok(screen.getByText(text));
    assert.doesNotMatch(document.body.textContent ?? "", SIMPLIFIED_ONLY, "表单里的类型名称和提示也按语言");
    await user.click(screen.getAllByRole("radio")[0] as HTMLElement);
    await user.type(screen.getAllByRole("textbox")[0] as HTMLElement, "Late driver");
    await user.type(screen.getAllByRole("textbox")[1] as HTMLElement, "40 min late.");
    await user.click(screen.getByRole("button", { name: want.submit }));
    assert.match((await screen.findByText(want.windowClosed)).textContent ?? "", want.windowClosed);
    assert.equal((bodies[0] as { language: string }).language, lang);
  });

  test(`${lang}：「司机没有到」、补充说明的按钮、提示按语言写`, async () => {
    open(
      lang,
      (call) => {
        if (call.method === "GET" && call.url.pathname === "/site/v1/order/tickets") return json(200, { items: [{ ...ticket, status: "in_progress", outcome: null, compensation: null, replies: [] }] });
        if (call.method === "POST" && call.url.pathname === "/site/v1/order/driver-missing") return json(200, { first_report: true, ticket: null });
        return null;
      },
      { ...order, status: "assigned" },
    );
    const user = userEvent.setup();
    assert.ok(screen.getByRole("heading", { level: 3, name: want.missingTitle }));
    await user.click(screen.getByRole("button", { name: want.missingButton }));
    assert.match((await screen.findByText(want.missingDone)).textContent ?? "", want.missingDone);
    await user.click(screen.getByRole("button", { name: want.followUpOpen }));
    await user.click(screen.getByRole("button", { name: want.followUpSubmit }));
    assert.ok(screen.getByText(want.followUpRequired));
    assert.doesNotMatch(document.body.textContent ?? "", SIMPLIFIED_ONLY);
  });
}
