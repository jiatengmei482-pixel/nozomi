/**
 * 官网五个法律页（M9E-24，ADR 0107；M11-11 照搬 moveglobal.io 原站）的组件测试：正文照原站、公司信息固定、不用后台的待补项（填没填都不显示、没有「未設定」）；
 * 正文里提到别的法律页的地方是站内链接；キャンセル料的表按接口返回的取消政策生成（默认政策和改过的政策各一次，确认不是写死的）；读取中、读失败重试；页脚的五个链接。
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

test("特定商取引法に基づく表示：照搬原站（M11-11）——开头一句、公司信息固定（不看后台待补项）、メールアドレス是 mailto；正文 lang=ja，标题按页面语言；官网没开放也能看", async () => {
  open("/legal/tokushoho", () => json(200, legalOf(EMPTY)));
  const table = await screen.findByRole("region", { name: "特定商取引法に基づく表示" });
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

const linkOf = (scope: HTMLElement, name: string): string | null => within(scope).getByRole("link", { name }).getAttribute("href");

test("プライバシーポリシー：照搬原站 /ja/privacy/（M11-11）——开头一句链到个人信息页、reCAPTCHA 和アクセス解析两节；不再用后台的待补项（填了也不显示、没填也没有「未設定」）；没有「参考訳」那一句", async () => {
  open("/legal/privacy", () => json(200, legalOf(FILLED)));
  const recaptcha = await screen.findByRole("region", { name: "reCAPTCHA" });
  assert.equal(document.title, "隐私政策｜MoveGlobal");
  assert.equal(screen.getByRole("heading", { level: 1 }).textContent, "隐私政策");
  const intro = screen.getByText((_, element) => element?.tagName === "P" && (element.textContent ?? "").startsWith("MOVE GLOBAL Pte. Ltd.（以下「当社」といいます。）が運営する本ウェブサイト"));
  assert.equal(
    intro.textContent,
    "MOVE GLOBAL Pte. Ltd.（以下「当社」といいます。）が運営する本ウェブサイトにおける reCAPTCHA の利用およびアクセス解析について、以下のとおりご説明します。個人情報の取扱いの詳細は「お客様の個人情報の取扱いについて」をご覧ください。",
  );
  assert.equal(linkOf(intro, "お客様の個人情報の取扱いについて"), "/legal/personal-info");
  assert.deepEqual(
    screen.getAllByRole("heading", { level: 2 }).map((heading) => heading.textContent),
    ["reCAPTCHA", "アクセス解析"],
  );
  assert.equal(within(recaptcha).getAllByRole("paragraph").length, 5);
  const google = within(recaptcha).getByRole("link", { name: /^https:\/\/policies\.google\.com\/privacy\?hl=ja/ });
  assert.equal(google.getAttribute("href"), "https://policies.google.com/privacy?hl=ja");
  assert.equal(google.getAttribute("target"), "_blank", "站外链接在新标签页打开（ExternalLink）");
  assert.equal(google.getAttribute("rel"), "noopener noreferrer");
  assert.ok(within(recaptcha).getByText(/^このホームページはインターネット上のフォームへ投稿されるスパムなどから/));
  const analytics = screen.getByRole("region", { name: "アクセス解析" });
  assert.equal(within(analytics).getAllByRole("paragraph").length, 4);
  assert.ok(within(analytics).getByText(/（GDPR 第 6 条第 1 項 \(f\)）/));
  assert.ok(within(analytics).getByText(/^収集されたデータは、当社のウェブサイトホスティングプロバイダーと共有され、処理されます。$/));
  const text = document.body.textContent ?? "";
  assert.doesNotMatch(text, /テスト販売株式会社|legal@example\.com|テストメール社|未設定|参考訳|英語の原文/);
});

test("お客様の個人情報の取扱いについて：照搬原站 /ja/personal-info/（M11-11）——12 节、第 5 条和第 7 条的列表、第 8 条的问询窗口用固定的公司信息；「外国にある第三者…」本站没有这一页，不做链接", async () => {
  open("/legal/personal-info", () => json(200, legalOf(EMPTY)));
  const contact = await screen.findByRole("region", { name: "個人情報に関するお問い合わせ窓口" });
  assert.equal(screen.getByRole("heading", { level: 1 }).textContent, "个人信息处理说明");
  assert.equal(document.title, "个人信息处理说明｜MoveGlobal");
  assert.ok(screen.getByText("MOVE GLOBAL Pte. Ltd.（以下「当社」といいます。）は、お客様の個人情報を以下のとおり取り扱います。"));
  assert.deepEqual(
    screen.getAllByRole("heading", { level: 2 }).map((heading) => heading.textContent),
    [
      "1. 個人情報の取得・利用について",
      "2. 個人情報の利用目的について",
      "3. 個人情報の第三者への提供について",
      "4. 個人情報の委託について",
      "5. 外国にある第三者への個人情報の提供等について",
      "6. 個人情報の共同利用について",
      "7. 個人情報の管理について",
      "8. お客様からの問い合わせについて",
      "9. ホームページのセキュリティについて",
      "10. 個人関連情報の取得・利用について",
      "11. ホームページの準拠法について",
      "12. 管轄裁判所について",
    ],
  );
  assert.deepEqual(
    within(contact).getAllByRole("paragraph").map((line) => line.textContent),
    ["68 Circular Road, #02-01, Singapore 049422", "担当者：個人情報保護管理責任者　LU HONGSHENG", "電話：+65 3107 2664", "営業時間：24/7"],
  );
  assert.ok(screen.getByRole("region", { name: "8. お客様からの問い合わせについて" }).contains(contact));
  const foreign = screen.getByRole("region", { name: "5. 外国にある第三者への個人情報の提供等について" });
  assert.deepEqual(
    within(foreign).getAllByRole("listitem").map((item) => item.textContent),
    [
      "提供先たる国又は地域：ウェブサイトや電子メール等の電磁的方法によりお客様にお知らせいたします",
      "当該国又は地域における個人情報の保護に関する制度等：当社ホームページの「外国にある第三者の個人情報の保護に関する情報等について」をご参照ください。",
    ],
  );
  assert.equal(within(foreign).queryAllByRole("link").length, 0);
  assert.equal(within(screen.getByRole("region", { name: "7. 個人情報の管理について" })).getAllByRole("listitem").length, 3);
  assert.ok(screen.getByText(/一部サイトで個人関連情報（Cookie 等）を使用しております。/));
  assert.ok(screen.getByText(/^個人情報の取扱いに関する紛議が生じ仲裁及び訴訟にて解決する場合は、東京簡易裁判所又は東京地方裁判所を第一審の管轄裁判所といたします。$/));
  assert.doesNotMatch(document.body.textContent ?? "", /未設定|参考訳/);
});

test("サービス利用規約：照搬原站 /ja/terms/（M11-11）——第 1 条到第 11 条；第 6 条链到取消页、第 9 条链到隐私政策和个人信息页；お問い合わせ用固定的公司信息", async () => {
  open("/legal/terms", () => json(200, legalOf(EMPTY)));
  const contact = await screen.findByRole("region", { name: "お問い合わせ" });
  assert.equal(screen.getByRole("heading", { level: 1 }).textContent, "服务条款");
  assert.equal(document.title, "服务条款｜MoveGlobal");
  assert.ok(screen.getByText(/^本規約は、MOVE GLOBAL Pte\. Ltd\.（以下「当社」といいます。）が当サイトで提供する空港送迎・貸切車両等の予約サービス/));
  assert.deepEqual(
    screen.getAllByRole("heading", { level: 2 }).map((heading) => heading.textContent),
    ["第 1 条（適用）", "第 2 条（当社の役割）", "第 3 条（予約の成立）", "第 4 条（料金と支払い）", "第 5 条（無料待機時間）", "第 6 条（変更・キャンセル）", "第 7 条（お客様の義務）", "第 8 条（責任）", "第 9 条（個人情報）", "第 10 条（準拠法）", "第 11 条（規約の変更）", "お問い合わせ"],
  );
  assert.ok(within(screen.getByRole("region", { name: "第 5 条（無料待機時間）" })).getByText(/国際線は 90 分、国内線は 60 分まで無料でお待ちします。/));
  const cancel = screen.getByRole("region", { name: "第 6 条（変更・キャンセル）" });
  assert.match(cancel.textContent ?? "", /当サイトの「キャンセル・返金規定」及び予約確認ページに記載する条件によります。/);
  assert.equal(linkOf(cancel, "キャンセル・返金規定"), "/legal/cancellation");
  const privacy = screen.getByRole("region", { name: "第 9 条（個人情報）" });
  assert.equal(privacy.textContent, "第 9 条（個人情報）当社は、お客様の個人情報を当サイトの「プライバシーポリシー」及び「お客様の個人情報の取扱いについて」に従って取り扱います。");
  assert.equal(linkOf(privacy, "プライバシーポリシー"), "/legal/privacy");
  assert.equal(linkOf(privacy, "お客様の個人情報の取扱いについて"), "/legal/personal-info");
  assert.deepEqual(
    within(contact).getAllByRole("paragraph").map((line) => line.textContent),
    ["MOVE GLOBAL Pte. Ltd.", "所在地: 68 Circular Road, #02-01, Singapore 049422", "TEL: +65 3107 2664　E-mail: service@moveglobal.io"],
  );
  assert.equal(linkOf(contact, "service@moveglobal.io"), "mailto:service@moveglobal.io");
  assert.doesNotMatch(document.body.textContent ?? "", /未設定|参考訳/);
});

test("正文里的站内链接能跳：利用規約第 9 条 → 个人信息页", async () => {
  open("/legal/terms", () => json(200, legalOf(EMPTY)));
  const privacy = await screen.findByRole("region", { name: "第 9 条（個人情報）" });
  await userEvent.setup().click(within(privacy).getByRole("link", { name: "お客様の個人情報の取扱いについて" }));
  assert.ok(await screen.findByRole("region", { name: "個人情報に関するお問い合わせ窓口" }));
  assert.equal(screen.getByRole("heading", { level: 1 }).textContent, "个人信息处理说明");
});

test("キャンセル・返金規定（默认政策，业主 2026-12-07）：第 2 条的表是一行「全サービス × 全車種」，列是「無料 / 100%」；写「ちょうど 12 時間前は無料とします」；不显示开发用的标注", async () => {
  open("/legal/cancellation", () => json(200, legalOf(EMPTY)));
  const region = await screen.findByRole("region", { name: "キャンセル料" });
  const table = within(region).getByRole("table");
  assert.deepEqual([...table.querySelectorAll("thead th")].map((cell) => cell.textContent), ["サービス", "車種", "無料", "100%"]);
  assert.deepEqual(
    [...table.querySelectorAll("tbody tr")].map((row) => cellsOf(row as HTMLElement)),
    [["空港送迎・地点間送迎・貸切（チャーター）", "全車種", "12 時間前まで", "12 時間前以降"]],
  );
  const section = screen.getByRole("region", { name: "お客様ご自身によるキャンセル" });
  assert.deepEqual(
    within(section).getAllByRole("listitem").map((item) => item.textContent),
    ["空港送迎・地点間送迎・貸切（チャーター）（全車種）：ちょうど 12 時間前は無料とします。"],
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

test("キャンセル・返金規定（改过的政策）：列、行、格子、「ちょうど」那几句都跟着接口返回的政策变；这一行没有的档显示「—」", async () => {
  // 2026-12-07 以前的三档（按车型分组）为底，再改包车和经济 / 舒适
  const tiered = (free: number, half: number) => [{ minHoursBefore: free, feeBp: 0 }, { minHoursBefore: half, feeBp: 5000 }, { minHoursBefore: 0, feeBp: 10000 }];
  const changed: CancellationPolicy = DEFAULT_CANCELLATION_POLICY.map((rule) => {
    if (rule.category === "charter") return { ...rule, tiers: [{ minHoursBefore: 72, feeBp: 0 }, { minHoursBefore: 12, feeBp: 2500 }, { minHoursBefore: 0, feeBp: 10000 }] };
    if (rule.level === "economy" || rule.level === "comfort") return { ...rule, tiers: [{ minHoursBefore: 24, feeBp: 0 }, { minHoursBefore: 0, feeBp: 10000 }] };
    return { ...rule, tiers: tiered(48, 24) };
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
  assert.ok(await screen.findByRole("region", { name: "特定商取引法に基づく表示" }));
  assert.equal(attempts, 2);
});

test("主站页脚：五个法律页的链接（站内地址，中文页面写中文名称）", async () => {
  open("/legal/privacy", () => json(200, legalOf(FILLED)));
  await screen.findByRole("region", { name: "reCAPTCHA" });
  const footer = within(screen.getByRole("navigation", { name: "法律文案" }));
  assert.deepEqual(
    footer.getAllByRole("link").map((link) => [link.textContent, link.getAttribute("href")]),
    [
      ["特定商交易法标示", "/legal/tokushoho"],
      ["取消政策", "/legal/cancellation"],
      ["隐私政策", "/legal/privacy"],
      ["个人信息处理说明", "/legal/personal-info"],
      ["服务条款", "/legal/terms"],
    ],
  );
  assert.equal(screen.getByRole("navigation", { name: "法律文案" }).closest("footer")?.className, "site__footer");
});
