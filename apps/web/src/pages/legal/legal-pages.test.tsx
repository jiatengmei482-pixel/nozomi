/**
 * 官网三份法律文案页面（M9E-24，ADR 0107）的组件测试：待补项有值显示值（多行保留换行、邮箱是 mailto、制定日写成日文日期），没值显示「未設定」；
 * キャンセルポリシー第 2 条的表按接口返回的取消政策生成（默认政策和改过的政策各一次，确认不是写死的）；读取中、读失败重试；页脚的三个链接。
 * 接口用测试替身；真实后端由 e2e/legal-pages.spec.ts 覆盖。
 */
import { afterEach, test } from "node:test";
import assert from "node:assert/strict";
import { render, screen, within } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { MemoryRouter } from "react-router";
import { type CancellationPolicy, DEFAULT_CANCELLATION_POLICY, LEGAL_FIELD_KEYS } from "@nozomi/domain";
import { App } from "../../App.tsx";
import type { LegalFieldValues, SiteLegal, SiteLegalPolicyRule } from "../../api/legal.ts";
import { apiError, json, resetBrowser, stubApiWith } from "../../testing/harness.tsx";

afterEach(resetBrowser);

const EMPTY = Object.fromEntries(LEGAL_FIELD_KEYS.map((key) => [key, null])) as LegalFieldValues;
const FILLED: LegalFieldValues = {
  seller_name: "テスト販売株式会社",
  japan_contact: "東京都千代田区テスト1-2-3\n03-0000-0000",
  contact_email: "legal@example.com",
  mail_provider: "テストメール社",
  mail_provider_country: "テスト国A",
  map_provider: "テスト地図社",
  map_provider_country: "テスト国B",
  server_provider: "テストサーバー社",
  server_provider_country: "テスト国C",
  published_on: "2026-12-01",
};

const rulesOf = (policy: CancellationPolicy): SiteLegalPolicyRule[] => policy.map((rule) => ({ category: rule.category, level: rule.level, tiers: rule.tiers.map((tier) => ({ min_hours_before: tier.minHoursBefore, fee_bp: tier.feeBp })) }));
const legalOf = (fields: LegalFieldValues, policy: CancellationPolicy = DEFAULT_CANCELLATION_POLICY): SiteLegal => ({
  fields,
  complete: Object.values(fields).every((value) => value !== null),
  cancellation_policy: { version: 3, effective_at: null, rules: rulesOf(policy) },
});

function open(path: string, legal: () => Response): void {
  stubApiWith((call) => {
    if (call.url.pathname === "/site/v1/config") return apiError(503, "SITE_NOT_OPEN", "官网暂未开放");
    if (call.method === "GET" && call.url.pathname === "/site/v1/legal") return legal();
    return null;
  });
  render(
    <MemoryRouter initialEntries={[path]}>
      <App />
    </MemoryRouter>,
  );
}

const unsetCount = (scope: HTMLElement = document.body): number => within(scope).queryAllByText("未設定").length;
const rowOf = (table: HTMLElement, header: string): HTMLElement => within(table).getByRole("rowheader", { name: header }).closest("tr") as HTMLElement;
const cellsOf = (row: HTMLElement): string[] => [...row.querySelectorAll("th, td")].map((cell) => cell.textContent ?? "");

test("特定商取引法に基づく表記：照搬原站（M11-11）——开头一句、公司信息固定（不看后台待补项）、メールアドレス是 mailto；正文 lang=ja，标题按页面语言；官网没开放也能看", async () => {
  open("/legal/tokushoho", () => json(200, legalOf(EMPTY)));
  const table = await screen.findByRole("region", { name: "特定商取引法に基づく表記" });
  assert.equal(screen.getByRole("heading", { level: 1 }).textContent, "特定商交易法标示");
  assert.equal(document.title, "特定商交易法标示｜MoveGlobal");
  assert.equal(screen.getByRole("article").getAttribute("lang"), "zh-Hans", "外框（标题）是中文");
  assert.ok(screen.getByText("MOVE GLOBAL Pte. Ltd.では、「特定商取引に関する法律」第 11 条（通信販売についての広告）に基づき、以下の通り明示します。"));
  assert.deepEqual(
    [...table.querySelectorAll("tbody th")].map((cell) => cell.textContent),
    ["販売業者", "運営統括責任者", "所在地", "電話番号", "受付時間（サポート）", "メールアドレス", "サービスの提供形態", "販売価格", "販売価格以外に必要な費用", "支払方法と支払期限", "役務の提供時期", "キャンセル・変更ポリシー", "販売数量の制限"],
  );
  assert.deepEqual(cellsOf(rowOf(table, "販売業者")), ["販売業者", "MOVE GLOBAL Pte. Ltd."]);
  assert.deepEqual(cellsOf(rowOf(table, "運営統括責任者")), ["運営統括責任者", "LU HONGSHENG"]);
  assert.deepEqual(cellsOf(rowOf(table, "所在地")), ["所在地", "68 Circular Road, #02-01, Singapore 049422"]);
  assert.deepEqual(cellsOf(rowOf(table, "電話番号")), ["電話番号", "+65 3107 2664"]);
  assert.deepEqual(cellsOf(rowOf(table, "受付時間（サポート）")), ["受付時間（サポート）", "24/7"]);
  assert.equal(within(rowOf(table, "メールアドレス")).getByRole("link", { name: "service@moveglobal.io" }).getAttribute("href"), "mailto:service@moveglobal.io");
  const cancel = cellsOf(rowOf(table, "キャンセル・変更ポリシー"))[1] ?? "";
  assert.match(cancel, /^利用開始の 12 時間前までのキャンセル・変更は無料です。利用開始の 12 時間以内のキャンセルは、お支払い金額の 100% を申し受けます。/);
  assert.doesNotMatch(cancel, /12 時間以内のキャンセル・変更/, "12 小时内只对取消收费，改单不收（业主 2026-12-07）");
  assert.equal(unsetCount(), 0, "后台没填也不出现「未設定」");
  assert.doesNotMatch(document.body.textContent ?? "", /【|RELAX CAR SERVICE|Lucas|Hong Kong|\+852/, "旧稿的事业者信息不再出现");
});

test("プライバシーポリシー：开头的事业者名、第 4 条表格最后三行的事业者和所在国、第 7 条的邮箱、制定日都用待补项", async () => {
  open("/legal/privacy", () => json(200, legalOf(FILLED)));
  const table = await screen.findByRole("region", { name: "業務委託先・外部サービス" });
  assert.equal(document.title, "隐私政策｜MoveGlobal");
  assert.ok(screen.getByText((_, element) => element?.tagName === "P" && element.textContent === "テスト販売株式会社（以下「当社」）は、お客様の個人情報を以下のとおり取り扱います。"));
  assert.deepEqual(cellsOf(rowOf(table, "テストメール社")), ["テストメール社", "テスト国A", "予約確認等のメール送信", "メールアドレス、氏名、予約内容"]);
  assert.deepEqual(cellsOf(rowOf(table, "テスト地図社")), ["テスト地図社", "テスト国B", "画面上の地図表示", "お客様のブラウザから直接通信するため IP アドレス"]);
  assert.deepEqual(cellsOf(rowOf(table, "テストサーバー社")), ["テストサーバー社", "テスト国C", "システム・データの保管", "保存するすべての情報"]);
  assert.deepEqual(cellsOf(rowOf(table, "Anthropic, PBC")).slice(1, 2), ["米国"]);
  const contact = screen.getByRole("region", { name: "7. 開示・訂正・削除のご請求・お問い合わせ" });
  assert.equal(within(contact).getByRole("link", { name: "legal@example.com" }).getAttribute("href"), "mailto:legal@example.com");
  assert.match(screen.getByRole("region", { name: "8. 改定" }).textContent ?? "", /（制定日：2026年12月1日）$/);
  assert.equal(unsetCount(), 0);
});

test("プライバシーポリシー：都没填时 9 处显示「未設定」（开头、表格六格、第 7 条、制定日）", async () => {
  open("/legal/privacy", () => json(200, legalOf(EMPTY)));
  const table = await screen.findByRole("region", { name: "業務委託先・外部サービス" });
  assert.equal(unsetCount(table), 6);
  assert.equal(unsetCount(screen.getByRole("region", { name: "7. 開示・訂正・削除のご請求・お問い合わせ" })), 1);
  assert.equal(unsetCount(screen.getByRole("region", { name: "8. 改定" })), 1);
  assert.equal(unsetCount(), 9);
});

test("キャンセルポリシー（默认政策）：第 2 条的表正好是稿子里的三行，列是「無料 / 50% / 100%」；按行写「ちょうど…とします」；不显示开发用的标注", async () => {
  open("/legal/cancellation", () => json(200, legalOf(EMPTY)));
  const region = await screen.findByRole("region", { name: "キャンセル料" });
  const table = within(region).getByRole("table");
  assert.deepEqual([...table.querySelectorAll("thead th")].map((cell) => cell.textContent), ["サービス", "車種", "無料", "50%", "100%"]);
  assert.deepEqual(
    [...table.querySelectorAll("tbody tr")].map((row) => cellsOf(row as HTMLElement)),
    [
      ["空港送迎・地点間送迎", "エコノミー・コンフォート", "24 時間前まで", "24 時間前〜6 時間前", "6 時間前以降"],
      ["空港送迎・地点間送迎", "ビジネス・ラグジュアリー・マイクロバス（10 名以上）", "48 時間前まで", "48 時間前〜24 時間前", "24 時間前以降"],
      ["貸切（チャーター）", "全車種", "48 時間前まで", "48 時間前〜24 時間前", "24 時間前以降"],
    ],
  );
  const section = screen.getByRole("region", { name: "お客様ご自身によるキャンセル" });
  assert.deepEqual(
    within(section).getAllByRole("listitem").map((item) => item.textContent),
    [
      "空港送迎・地点間送迎（エコノミー・コンフォート）：ちょうど 24 時間前は無料、ちょうど 6 時間前は 50% とします。",
      "空港送迎・地点間送迎（ビジネス・ラグジュアリー・マイクロバス（10 名以上））：ちょうど 48 時間前は無料、ちょうど 24 時間前は 50% とします。",
      "貸切（チャーター）（全車種）：ちょうど 48 時間前は無料、ちょうど 24 時間前は 50% とします。",
    ],
  );
  assert.ok(within(section).getByText("（ご利用日時までの時間に応じ、ご予約総額に対する割合）"));
  assert.doesNotMatch(document.body.textContent ?? "", /後台|【/);
  assert.equal(document.title, "取消政策｜MoveGlobal");
  // 照搬原站（M11-11）：开头一句、四节、运营者信息、结尾一句
  assert.ok(screen.getByText(/^以下の規定は、フライトの変更、ドライバーの不着、お客様ご自身によるキャンセルなどの場合の取り扱いを定めるものです。/));
  assert.deepEqual(
    screen.getAllByRole("heading", { level: 2 }).map((heading) => heading.textContent),
    ["無料待機", "フライトの欠航・日程変更", "ドライバー不着保証", "お客様ご自身によるキャンセル", "運営者情報"],
  );
  assert.ok(within(screen.getByRole("region", { name: "ドライバー不着保証" })).getByText(/別途 US\$70 の補償をお支払いします。$/));
  assert.ok(within(screen.getByRole("region", { name: "無料待機" })).getByText(/国際線 90 分、国内線 60 分/));
  const operator = within(screen.getAllByRole("region", { name: "運営者情報" })[0] as HTMLElement).getByRole("table");
  assert.deepEqual(
    [...operator.querySelectorAll("tbody tr")].map((row) => cellsOf(row as HTMLElement)),
    [
      ["運営者", "MOVE GLOBAL Pte. Ltd."],
      ["運営統括責任者", "LU HONGSHENG"],
      ["サービス名", "MOVE GLOBAL"],
      ["所在地", "68 Circular Road, #02-01, Singapore 049422"],
      ["お問い合わせ電話番号", "+65 3107 2664"],
      ["お問い合わせメール", "service@moveglobal.io"],
      ["受付時間", "24/7"],
    ],
  );
  assert.ok(screen.getByText(/^このページは、サービスの計画と理解にお役立ていただくためのものです。/));
});

test("キャンセルポリシー（改过的政策）：列、行、格子、「ちょうど」那几句都跟着接口返回的政策变；这一行没有的档显示「—」", async () => {
  const changed: CancellationPolicy = DEFAULT_CANCELLATION_POLICY.map((rule) => {
    if (rule.category === "charter") return { ...rule, tiers: [{ minHoursBefore: 72, feeBp: 0 }, { minHoursBefore: 12, feeBp: 2500 }, { minHoursBefore: 0, feeBp: 10000 }] };
    if (rule.level === "economy" || rule.level === "comfort") return { ...rule, tiers: [{ minHoursBefore: 24, feeBp: 0 }, { minHoursBefore: 0, feeBp: 10000 }] };
    return rule;
  });
  open("/legal/cancellation", () => json(200, legalOf(FILLED, changed)));
  const table = within(await screen.findByRole("region", { name: "キャンセル料" })).getByRole("table");
  assert.deepEqual([...table.querySelectorAll("thead th")].map((cell) => cell.textContent), ["サービス", "車種", "無料", "25%", "50%", "100%"]);
  assert.deepEqual(
    [...table.querySelectorAll("tbody tr")].map((row) => cellsOf(row as HTMLElement)),
    [
      ["空港送迎・地点間送迎", "エコノミー・コンフォート", "24 時間前まで", "—", "—", "24 時間前以降"],
      ["空港送迎・地点間送迎", "ビジネス・ラグジュアリー・マイクロバス（10 名以上）", "48 時間前まで", "—", "48 時間前〜24 時間前", "24 時間前以降"],
      ["貸切（チャーター）", "全車種", "72 時間前まで", "72 時間前〜12 時間前", "—", "12 時間前以降"],
    ],
  );
  const notes = within(screen.getByRole("region", { name: "お客様ご自身によるキャンセル" })).getAllByRole("listitem").map((item) => item.textContent);
  assert.deepEqual(notes, [
    "空港送迎・地点間送迎（エコノミー・コンフォート）：ちょうど 24 時間前は無料とします。",
    "空港送迎・地点間送迎（ビジネス・ラグジュアリー・マイクロバス（10 名以上））：ちょうど 48 時間前は無料、ちょうど 24 時間前は 50% とします。",
    "貸切（チャーター）（全車種）：ちょうど 72 時間前は無料、ちょうど 12 時間前は 25% とします。",
  ]);
});

test("读取中有「正在加载」；读不出来说怎么办、点「重新加载」重新读，读到后显示正文", async () => {
  let attempts = 0;
  open("/legal/tokushoho", () => {
    attempts += 1;
    return attempts === 1 ? apiError(500, "INTERNAL_ERROR", "x") : json(200, legalOf(FILLED));
  });
  assert.ok(screen.getByText("正在加载"));
  assert.ok(await screen.findByRole("heading", { name: "内容加载失败" }));
  assert.ok(screen.getByText("请检查网络后点「重新加载」。"));
  await userEvent.setup().click(screen.getByRole("button", { name: "重新加载" }));
  assert.ok(await screen.findByRole("region", { name: "特定商取引法に基づく表記" }));
  assert.equal(attempts, 2);
});

test("主站页脚：三份法律文案的链接（站内地址，日文名称）", async () => {
  open("/legal/privacy", () => json(200, legalOf(FILLED)));
  await screen.findByRole("region", { name: "業務委託先・外部サービス" });
  const footer = within(screen.getByRole("navigation", { name: "法律文案" }));
  assert.deepEqual(
    footer.getAllByRole("link").map((link) => [link.textContent, link.getAttribute("href")]),
    [
      ["特定商交易法标示", "/legal/tokushoho"],
      ["取消政策", "/legal/cancellation"],
      ["隐私政策", "/legal/privacy"],
    ],
  );
  assert.equal(screen.getByRole("navigation", { name: "法律文案" }).closest("footer")?.className, "site__footer");
});
