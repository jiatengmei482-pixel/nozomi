/**
 * 端到端（M12-11）：后台的两套配色（中性 / 暖橙）× 亮暗两色，真实浏览器 → 前端 → 真实 API → 真实 PostgreSQL，不 mock 接口。
 * - 登录页、运营后台首页、供应商列表、新建供应商、供应商后台首页：四种组合都过 axe（含对比度），390 宽不横向滚动；
 * - 顶栏选「暖橙」后刷新还在；官网不跟着变（官网固定中性，方案第 6 节）；
 * - 登录页的品牌标识是 MoveGlobal。
 * 设置了 E2E_SCREENSHOT_DIR 时存下每种组合的截图（PR 描述里的改前 / 改后用这里的图）。
 */
import { type Page, expect, test } from "@playwright/test";
import { expectAccessible } from "./catalog.ts";
import { adminCredentials, createActiveTenant, expectNoHorizontalOverflow, loginAs, settleAnimations } from "./support.ts";

const PALETTES = ["neutral", "warm"] as const;
const SCHEMES = ["light", "dark"] as const;
const PHONE = { width: 390, height: 844 };
const DESKTOP = { width: 1440, height: 900 };

type Palette = (typeof PALETTES)[number];
type Scheme = (typeof SCHEMES)[number];

async function shot(page: Page, name: string): Promise<void> {
  const dir = process.env["E2E_SCREENSHOT_DIR"];
  if (!dir) return;
  await settleAnimations(page);
  await page.screenshot({ path: `${dir}/m1211-${name}.png`, fullPage: true });
}

/** 和用户在顶栏选的效果相同：存进浏览器，刷新后由 index.html 的内联脚本在首次绘制前套上。 */
async function usePalette(page: Page, palette: Palette, scheme: Scheme): Promise<void> {
  await page.evaluate((value) => {
    if (value === "warm") localStorage.setItem("nozomi.palette", value);
    else localStorage.removeItem("nozomi.palette");
  }, palette);
  await page.emulateMedia({ colorScheme: scheme });
  await page.reload();
}

async function everyCombination(page: Page, name: string, ready: () => Promise<void>): Promise<void> {
  for (const palette of PALETTES) {
    for (const scheme of SCHEMES) {
      await usePalette(page, palette, scheme);
      await ready();
      await expectAccessible(page, `${name}（${palette === "warm" ? "暖橙" : "中性"}·${scheme === "light" ? "亮色" : "暗色"}）`);
      await shot(page, `${name}-${palette}-${scheme}-desktop`);
    }
  }
  for (const palette of PALETTES) {
    await page.setViewportSize(PHONE);
    await usePalette(page, palette, "light");
    await ready();
    await expectNoHorizontalOverflow(page, `${name}（${palette}）`);
    await shot(page, `${name}-${palette}-light-phone`);
    await page.setViewportSize(DESKTOP);
  }
  await usePalette(page, "neutral", "light");
}

test.describe("后台两套配色", () => {
  test.use({ viewport: DESKTOP });
  test.setTimeout(240_000);

  test("供应商后台登录页：MoveGlobal 标识，两套配色 × 亮暗都可访问", async ({ page }) => {
    await page.goto("/login");
    const ready = async (): Promise<void> => {
      await expect(page.getByRole("heading", { name: "供应商后台" })).toBeVisible();
    };
    await ready();
    await shot(page, "login-before-desktop");
    await expect(page.getByRole("img", { name: "MoveGlobal" })).toBeVisible();
    await everyCombination(page, "login", ready);
  });

  test("运营后台：首页、供应商列表、新建供应商，两套配色 × 亮暗都可访问，手机不横向滚动", async ({ page }) => {
    const admin = adminCredentials();
    await loginAs(page, "platform", admin.email, admin.password);
    for (const [name, path, heading] of [
      ["platform-home", "/platform", "首页"],
      ["platform-tenants", "/platform/tenants", "供应商"],
      ["platform-tenant-new", "/platform/tenants/new", "新建供应商"],
    ] as const) {
      await page.goto(path);
      const ready = async (): Promise<void> => {
        await expect(page.getByRole("heading", { level: 1, name: heading })).toBeVisible();
        await expect(page.locator(".skeleton")).toHaveCount(0);
      };
      await ready();
      await shot(page, `${name}-before-desktop`);
      await everyCombination(page, name, ready);
    }
  });

  test("供应商后台首页：两套配色 × 亮暗都可访问", async ({ page, request }) => {
    const tenant = await createActiveTenant(request);
    await loginAs(page, "tenant", tenant.adminEmail, tenant.password);
    const ready = async (): Promise<void> => {
      await expect(page.getByRole("heading", { level: 1, name: "首页" })).toBeVisible();
      await expect(page.locator(".skeleton")).toHaveCount(0);
    };
    await shot(page, "tenant-home-before-desktop");
    await everyCombination(page, "tenant-home", ready);
  });

  test("顶栏选暖橙：刷新后还在，换回中性也记住；官网不跟着变", async ({ page }) => {
    const admin = adminCredentials();
    await loginAs(page, "platform", admin.email, admin.password);
    const root = page.locator("html");
    await expect(root).not.toHaveAttribute("data-palette", /.*/);

    await page.getByRole("button", { name: "配色" }).click();
    await page.getByRole("menuitemradio", { name: "暖橙" }).click();
    await expect(root).toHaveAttribute("data-palette", "warm");
    await page.reload();
    await expect(page.getByRole("heading", { level: 1, name: "首页" })).toBeVisible();
    await expect(root).toHaveAttribute("data-palette", "warm");

    await page.goto("/book");
    await expect(root).not.toHaveAttribute("data-palette", /.*/);

    await page.goto("/platform");
    await expect(root).toHaveAttribute("data-palette", "warm");
    await page.getByRole("button", { name: "配色" }).click();
    await page.getByRole("menuitemradio", { name: "中性" }).click();
    await expect(root).not.toHaveAttribute("data-palette", /.*/);
    await page.reload();
    await expect(page.getByRole("heading", { level: 1, name: "首页" })).toBeVisible();
    await expect(root).not.toHaveAttribute("data-palette", /.*/);
  });
});
