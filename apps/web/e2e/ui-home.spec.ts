/**
 * 端到端（M12-13）：两个后台的首页数字卡片，真实浏览器 → 前端 → 真实 API → 真实 PostgreSQL，不 mock 接口。
 * - 每张卡片标题左边一个浅色底圆角图标块，图标和侧栏同一模块的一样；
 * - 数字用系统字体加等宽数字（tabular-nums），不用 monospace 字体（M12-20）；提醒是药丸形；
 * - （跟进）第一个数字 30px 单独一行、说明在下面，其余数字 14px 小字在底部；同一行卡片等高；
 *   运营后台桌面 ≥ 1280 时右边 1/3 是待办列（名称 + 药丸数量，0 灰色），更窄时不显示；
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
async function cards(page: Page): Promise<{ title: string; tile: string | null; menu: string | null; font: { family: string; numeric: string } | null }[]> {
  return page.locator("main .entry-card").evaluateAll((nodes) =>
    nodes.map((node) => {
      const title = node.querySelector(".entry-card__title")?.textContent ?? "";
      const tile = node.querySelector(".entry-card__icon-tile svg")?.innerHTML ?? null;
      const menuItem = [...document.querySelectorAll(".sidebar--pinned .nav-item")].find((item) => item.textContent === title);
      const number = node.querySelector(".entry-card__count--primary dd") ?? node.querySelector(".entry-card__count dd");
      return { title, tile, menu: menuItem?.querySelector("svg")?.innerHTML ?? null, font: number ? { family: getComputedStyle(number).fontFamily, numeric: getComputedStyle(number).fontVariantNumeric } : null };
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

  test("运营后台首页：每张卡片都有图标块，图标和侧栏同一模块一样；数字用系统字体加等宽数字", async ({ page }) => {
    const admin = adminCredentials();
    await loginAs(page, "platform", admin.email, admin.password);
    await settled(page);
    // 各分区的卡片随各自的数量接口陆续出来，骨架屏没了不等于卡片都到齐了
    await expect.poll(() => page.locator("main .entry-card").count()).toBeGreaterThanOrEqual(10);
    const all = await cards(page);
    for (const card of all) {
      expect(card.tile, `${card.title} 的图标块`).not.toBeNull();
      if (card.menu !== null) expect(card.tile, `${card.title} 和侧栏同一个图标`).toBe(card.menu);
      if (card.font !== null) {
        expect(card.font.family, `${card.title} 的数字不用 monospace 字体`).not.toMatch(/mono/i);
        expect(card.font.numeric, `${card.title} 的数字等宽对齐`).toContain("tabular-nums");
      }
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

  test("大数字和底部小字；同一行卡片等高；运营后台桌面右侧待办列（0 灰色，点进去是对应页面），1024 宽时不显示", async ({ page }) => {
    const admin = adminCredentials();
    await loginAs(page, "platform", admin.email, admin.password);
    await settled(page);

    const supplier = page.locator("main .entry-card").filter({ has: page.getByRole("link", { name: "供应商", exact: true }) });
    const big = await supplier.locator(".entry-card__count--primary dd").evaluate((node) => ({ size: getComputedStyle(node).fontSize, weight: getComputedStyle(node).fontWeight }));
    expect(big).toEqual({ size: "30px", weight: "600" });
    const label = supplier.locator(".entry-card__count--primary dt");
    await expect(label).toHaveText("正常");
    expect(await label.evaluate((node) => getComputedStyle(node).fontSize)).toBe("12px");
    const numberBox = await supplier.locator(".entry-card__count--primary dd").boundingBox();
    const labelBox = await label.boundingBox();
    expect(labelBox?.y ?? 0, "说明在数字下面").toBeGreaterThanOrEqual((numberBox?.y ?? 0) + (numberBox?.height ?? 0) - 1);
    const minor = supplier.locator(".entry-card__minor-counts");
    await expect(minor).toContainText("已暂停");
    expect(await minor.locator("dd").first().evaluate((node) => getComputedStyle(node).fontSize)).toBe("14px");

    // 同一行（顶边相同）的卡片高度一样，只有文字的卡（赔付表、汇率）也一样
    const boxes = await page.locator("main .entry-card").evaluateAll((nodes) => nodes.map((node) => node.getBoundingClientRect()).map((box) => ({ top: Math.round(box.top), height: Math.round(box.height) })));
    const rows = new Map<number, number[]>();
    for (const box of boxes) rows.set(box.top, [...(rows.get(box.top) ?? []), box.height]);
    for (const [top, heights] of rows) expect(new Set(heights).size, `顶边 ${top} 这一行的卡片等高：${heights.join(", ")}`).toBe(1);

    const todo = page.getByRole("complementary", { name: "待办" });
    await expect(todo).toBeVisible();
    const grid = await page.locator(".home-layout__main").boundingBox();
    const aside = await todo.boundingBox();
    expect(aside?.x ?? 0, "待办在卡片右边").toBeGreaterThan((grid?.x ?? 0) + (grid?.width ?? 0));
    expect((aside?.width ?? 0) / ((grid?.width ?? 1) + (aside?.width ?? 0))).toBeGreaterThan(0.28);
    expect((aside?.width ?? 0) / ((grid?.width ?? 1) + (aside?.width ?? 0))).toBeLessThan(0.38);
    const names = await todo.locator(".home-todo__label").allTextContents();
    expect(names).toEqual(["待审核", "异常队列", "工单", "账单待确认"]);
    for (const pill of await todo.locator(".home-todo__count").all()) {
      const text = (await pill.textContent()) ?? "";
      const due = await pill.evaluate((node) => node.classList.contains("home-todo__count--due"));
      expect(due, `数量 ${text}`).toBe(text !== "0" && text !== "—");
    }
    await todo.getByRole("link").filter({ hasText: "账单待确认" }).click();
    await expect(page).toHaveURL(/\/platform\/finance\/statements\?status=issued$/);

    await page.goBack();
    await page.setViewportSize({ width: 1024, height: 900 });
    await settled(page);
    await expect(page.locator(".home-todo")).toBeHidden();
    await page.setViewportSize(DESKTOP);
  });
});
