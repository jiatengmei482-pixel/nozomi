/**
 * 法律文案（M9E-24，ADR 0107）的端到端测试：真实浏览器 → 前端 → 真实 API → 真实 PostgreSQL。
 * - 五个页面（特定商取引法に基づく表示、キャンセル・返金規定、プライバシーポリシー、お客様の個人情報の取扱いについて、サービス利用規約）：不登录就能看；
 *   360 / 400 宽不横向滚动；亮暗两色 axe 无问题；キャンセル・返金規定的表和 `GET /site/v1/legal` 返回的取消政策一致（行数、列数），页脚五个链接能互相跳，
 *   正文里提到别的法律页的地方能跳（M11-11）。
 * - 「法律文案的待补项」已停用（ADR 0118），后台不再能填，没有对应用例。
 */
import { type Page, expect, test } from "@playwright/test";
import { expectAccessible } from "./catalog.ts";
import { OWN_SITE_SOURCE, VIEWPORTS, expectNoHorizontalOverflow, snapshot } from "./support.ts";

test.use(OWN_SITE_SOURCE);

async function checkPage(page: Page, what: string, shot: string): Promise<void> {
  const viewport = page.viewportSize() ?? VIEWPORTS.desktop;
  for (const size of [VIEWPORTS.phone360, VIEWPORTS.phone400]) {
    await page.setViewportSize(size);
    await expectNoHorizontalOverflow(page, `${what}（${size.width}px）`);
  }
  for (const scheme of ["light", "dark"] as const) {
    await page.emulateMedia({ colorScheme: scheme });
    await expectAccessible(page, `${what}（${scheme === "light" ? "亮色" : "暗色"}）`);
    await snapshot(page, `${shot}-${scheme}`);
  }
  await page.emulateMedia({ colorScheme: "light" });
  await page.setViewportSize(viewport);
}

test("五个法律页：不登录就能看，手机宽不横向滚动、亮暗两色无障碍；取消费表按后台的取消政策生成；页脚和正文里的链接互相能跳", async ({ page, request }) => {
  const legal = (await (await request.get("/site/v1/legal")).json()) as { cancellation_policy: { rules: { tiers: { fee_bp: number }[] }[] } };
  const fees = new Set(legal.cancellation_policy.rules.flatMap((rule) => rule.tiers.map((tier) => tier.fee_bp)));

  await page.goto("/legal/tokushoho");
  await expect(page.getByRole("heading", { level: 1, name: "特定商交易法标示" })).toBeVisible();
  await expect(page).toHaveTitle("特定商交易法标示｜MoveGlobal");
  await expect(page.getByRole("region", { name: "特定商取引法に基づく表示", exact: true }).getByRole("rowheader", { name: "運営統括責任者" })).toBeVisible();
  await checkPage(page, "特定商取引法に基づく表示", "m9e24-tokushoho");

  await page.getByRole("navigation", { name: "法律文案" }).getByRole("link", { name: "取消政策" }).click();
  await expect(page).toHaveURL(/\/legal\/cancellation$/);
  const table = page.getByRole("region", { name: "キャンセル料", exact: true }).getByRole("table");
  await expect(table.locator("thead th")).toHaveCount(2 + fees.size);
  await expect(table.locator("thead th").nth(2)).toHaveText(fees.has(0) ? "無料" : /%$/);
  await expect(page.getByRole("heading", { level: 2, name: "ドライバー不着保証" })).toBeVisible();
  await expect(page.getByRole("region", { name: "運営者情報", exact: true }).first().getByText("LU HONGSHENG")).toBeVisible();
  await checkPage(page, "キャンセル・返金規定", "m9e24-cancellation");

  await page.getByRole("navigation", { name: "法律文案" }).getByRole("link", { name: "隐私政策" }).click();
  await expect(page).toHaveURL(/\/legal\/privacy$/);
  await expect(page.getByRole("region", { name: "reCAPTCHA", exact: true })).toBeVisible();
  await checkPage(page, "プライバシーポリシー", "m9e24-privacy");

  await page.getByRole("article").getByRole("link", { name: "お客様の個人情報の取扱いについて" }).click();
  await expect(page).toHaveURL(/\/legal\/personal-info$/);
  await expect(page.getByRole("heading", { level: 1, name: "个人信息处理说明" })).toBeVisible();
  await expect(page.getByRole("region", { name: "個人情報に関するお問い合わせ窓口", exact: true }).getByText("+65 3107 2664", { exact: false })).toBeVisible();
  await checkPage(page, "お客様の個人情報の取扱いについて", "m11-11-personal-info");

  await page.getByRole("navigation", { name: "法律文案" }).getByRole("link", { name: "服务条款" }).click();
  await expect(page).toHaveURL(/\/legal\/terms$/);
  await expect(page).toHaveTitle("服务条款｜MoveGlobal");
  await expect(page.getByRole("heading", { level: 2, name: "第 11 条（規約の変更）" })).toBeVisible();
  await checkPage(page, "サービス利用規約", "m11-11-terms");

  await page.getByRole("region", { name: "第 6 条（変更・キャンセル）", exact: true }).getByRole("link", { name: "キャンセル・返金規定" }).click();
  await expect(page).toHaveURL(/\/legal\/cancellation$/);
  await expect(page.getByRole("navigation", { name: "法律文案" }).getByRole("link")).toHaveText(["特定商交易法标示", "取消政策", "隐私政策", "个人信息处理说明", "服务条款"]);
});
