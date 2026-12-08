/**
 * 端到端（M12-13）：两个后台的首页数字卡片，真实浏览器 → 前端 → 真实 API → 真实 PostgreSQL，不 mock 接口。
 * - 每张卡片标题左边一个浅色底圆角图标块，图标和侧栏同一模块的一样；
 * - 数字用等宽字体；提醒是药丸形；
 * - 设置了 E2E_SCREENSHOT_DIR 时存下截图（「逛一圈」那条在改前的版本上也能跑，PR 描述里的改前 / 改后用这里的图）。
 * 四套配色 × 亮暗的 axe 在 ui-palette.spec.ts 里（同样这两个首页）。
 */
import { type Page, expect, test } from "@playwright/test";
import { adminCredentials, createActiveTenant, loginAs, settleAnimations } from "./support.ts";

const PHONE = { width: 390, height: 844 };
const DESKTOP = { width: 1440, height: 900 };

async function shot(page: Page, name: string): Promise<void> {
  const dir = process.env["E2E_SCREENSHOT_DIR"];
  if (!dir) return;
  await settleAnimations(page);
  await page.screenshot({ path: `${dir}/m1213-${name}.png`, fullPage: true });
}

async function usePalette(page: Page, palette: "neutral" | "warm", scheme: "light" | "dark"): Promise<void> {
  await page.evaluate((value) => {
    if (value === "warm") localStorage.setItem("nozomi.palette", value);
    else localStorage.removeItem("nozomi.palette");
  }, palette);
  await page.emulateMedia({ colorScheme: scheme });
  await page.reload();
}

async function settled(page: Page): Promise<void> {
  await expect(page.getByRole("heading", { level: 1, name: "首页" })).toBeVisible();
  await expect(page.locator(".skeleton, .entry-card__skeleton")).toHaveCount(0);
}

async function tour(page: Page, name: string): Promise<void> {
  for (const [palette, scheme] of [["neutral", "light"], ["warm", "light"], ["neutral", "dark"], ["warm", "dark"]] as const) {
    await usePalette(page, palette, scheme);
    await settled(page);
    await shot(page, `${name}-${palette}-${scheme}-desktop`);
  }
  await usePalette(page, "neutral", "light");
  await page.setViewportSize(PHONE);
  await settled(page);
  await shot(page, `${name}-neutral-light-phone`);
  await page.setViewportSize(DESKTOP);
}

/** 每张卡片：标题、图标块里图标的形状（和侧栏同名菜单项的图标逐笔比对）、第一个数字的字体。 */
async function cards(page: Page): Promise<{ title: string; tile: string | null; menu: string | null; font: string | null }[]> {
  return page.locator("main .entry-card").evaluateAll((nodes) =>
    nodes.map((node) => {
      const title = node.querySelector(".entry-card__title")?.textContent ?? "";
      const tile = node.querySelector(".entry-card__icon-tile svg")?.innerHTML ?? null;
      const menuItem = [...document.querySelectorAll(".sidebar--pinned .nav-item")].find((item) => item.textContent === title);
      const number = node.querySelector(".entry-card__count dd");
      return { title, tile, menu: menuItem?.querySelector("svg")?.innerHTML ?? null, font: number ? getComputedStyle(number).fontFamily : null };
    }),
  );
}

test.describe("首页数字卡片", () => {
  test.use({ viewport: DESKTOP });
  test.setTimeout(240_000);

  test("逛一圈留图：运营后台首页、供应商后台首页（有「还没有区域」的提醒）；四套配色桌面 + 手机", async ({ page, request }) => {
    const admin = adminCredentials();
    await loginAs(page, "platform", admin.email, admin.password);
    await tour(page, "platform-home");
    const tenant = await createActiveTenant(request);
    await page.context().clearCookies();
    await page.evaluate(() => sessionStorage.clear());
    await loginAs(page, "tenant", tenant.adminEmail, tenant.password);
    await tour(page, "tenant-home");
  });

  test("运营后台首页：每张卡片都有图标块，图标和侧栏同一模块一样；数字用等宽字体", async ({ page }) => {
    const admin = adminCredentials();
    await loginAs(page, "platform", admin.email, admin.password);
    await settled(page);
    const all = await cards(page);
    expect(all.length).toBeGreaterThanOrEqual(10);
    for (const card of all) {
      expect(card.tile, `${card.title} 的图标块`).not.toBeNull();
      if (card.menu !== null) expect(card.tile, `${card.title} 和侧栏同一个图标`).toBe(card.menu);
      if (card.font !== null) expect(card.font, `${card.title} 的数字`).toMatch(/mono/i);
    }
    const tile = page.locator("main .entry-card__icon-tile").first();
    const look = await tile.evaluate((node) => ({ width: node.getBoundingClientRect().width, radius: getComputedStyle(node).borderTopLeftRadius }));
    expect(look.width).toBe(36);
    expect(look.radius).not.toBe("0px");
  });

  test("供应商后台首页：图标块齐全；「还没有区域，先建一个」是药丸形的链接，点进去是新建区域", async ({ page, request }) => {
    const tenant = await createActiveTenant(request);
    await loginAs(page, "tenant", tenant.adminEmail, tenant.password);
    await settled(page);
    for (const card of await cards(page)) {
      expect(card.tile, `${card.title} 的图标块`).not.toBeNull();
      if (card.menu !== null) expect(card.tile, `${card.title} 和侧栏同一个图标`).toBe(card.menu);
    }
    const reminder = page.getByRole("link", { name: "还没有区域，先建一个" });
    const radius = await reminder.evaluate((node) => Number.parseFloat(getComputedStyle(node).borderTopLeftRadius));
    const height = (await reminder.boundingBox())?.height ?? 0;
    expect(radius * 2).toBeGreaterThanOrEqual(height - 1);
    await reminder.click();
    await expect(page).toHaveURL(/\/areas\/new$/);
  });
});
