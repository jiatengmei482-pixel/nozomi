/**
 * 法律文案（M9E-24，ADR 0107）的端到端测试：真实浏览器 → 前端 → 真实 API → 真实 PostgreSQL。
 * - 三个页面（特定商取引法に基づく表記、キャンセルポリシー、プライバシーポリシー）：不登录就能看；360 / 400 宽不横向滚动；亮暗两色 axe 无问题；
 *   キャンセルポリシー的表和 `GET /site/v1/legal` 返回的取消政策一致（行数、列数），页脚三个链接能互相跳。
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

test("三份法律文案：不登录就能看，手机宽不横向滚动、亮暗两色无障碍；取消费表按后台的取消政策生成；页脚的链接互相能跳", async ({ page, request }) => {
  const legal = (await (await request.get("/site/v1/legal")).json()) as { cancellation_policy: { rules: { tiers: { fee_bp: number }[] }[] } };
  const fees = new Set(legal.cancellation_policy.rules.flatMap((rule) => rule.tiers.map((tier) => tier.fee_bp)));

  await page.goto("/legal/tokushoho");
  await expect(page.getByRole("heading", { level: 1, name: "特定商交易法标示" })).toBeVisible();
  await expect(page).toHaveTitle("特定商交易法标示｜MoveGlobal");
  await expect(page.getByRole("region", { name: "特定商取引法に基づく表記", exact: true }).getByRole("rowheader", { name: "運営統括責任者" })).toBeVisible();
  await checkPage(page, "特定商取引法に基づく表記", "m9e24-tokushoho");

  await page.getByRole("navigation", { name: "法律文案" }).getByRole("link", { name: "取消政策" }).click();
  await expect(page).toHaveURL(/\/legal\/cancellation$/);
  const table = page.getByRole("region", { name: "キャンセル料", exact: true }).getByRole("table");
  await expect(table.locator("thead th")).toHaveCount(2 + fees.size);
  await expect(table.locator("thead th").nth(2)).toHaveText(fees.has(0) ? "無料" : /%$/);
  await expect(page.getByRole("heading", { level: 2, name: "ドライバー不着保証" })).toBeVisible();
  await expect(page.getByRole("region", { name: "運営者情報", exact: true }).first().getByText("LU HONGSHENG")).toBeVisible();
  await checkPage(page, "キャンセルポリシー", "m9e24-cancellation");

  await page.getByRole("navigation", { name: "法律文案" }).getByRole("link", { name: "隐私政策" }).click();
  await expect(page).toHaveURL(/\/legal\/privacy$/);
  await expect(page.getByRole("region", { name: "業務委託先・外部サービス", exact: true })).toBeVisible();
  await checkPage(page, "プライバシーポリシー", "m9e24-privacy");
});
