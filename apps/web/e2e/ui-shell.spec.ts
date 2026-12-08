/**
 * 端到端（M12-12）：后台外壳美化，真实浏览器 → 前端 → 真实 API → 真实 PostgreSQL，不 mock 接口。
 * - 侧栏每一项都有 16px 线性图标；当前项是选中底色 + 选中色文字 + 左侧 2px 指示条；展开分组的子项有竖向引导线；
 * - 顶栏「收起菜单」把侧栏收成图标栏，刷新后还在，菜单项的名字照样读得出；「展开菜单」复原；
 * - 原生下拉框和输入框同高（36px）、同圆角，带自己画的下箭头；分页的次按钮不可用时保留白底描边；
 * - 空状态标题上方有圆形浅底图标；
 * - 四种配色 × 亮暗、收起状态都过 axe，390 宽不横向滚动。
 * 设置了 E2E_SCREENSHOT_DIR 时存下截图（PR 描述里的改前 / 改后用这里的图；「逛一圈」那条在改前的版本上也能跑）。
 */
import { type Page, expect, test } from "@playwright/test";
import { expectAccessible } from "./catalog.ts";
import { adminCredentials, createActiveTenant, expectNoHorizontalOverflow, loginAs, settleAnimations } from "./support.ts";

const PHONE = { width: 390, height: 844 };
const DESKTOP = { width: 1440, height: 900 };

async function shot(page: Page, name: string, fullPage = true): Promise<void> {
  const dir = process.env["E2E_SCREENSHOT_DIR"];
  if (!dir) return;
  await settleAnimations(page);
  await page.screenshot({ path: `${dir}/m1212-${name}.png`, fullPage });
}

async function usePalette(page: Page, palette: "neutral" | "warm", scheme: "light" | "dark"): Promise<void> {
  await page.evaluate((value) => {
    if (value === "warm") localStorage.setItem("nozomi.palette", value);
    else localStorage.removeItem("nozomi.palette");
  }, palette);
  await page.emulateMedia({ colorScheme: scheme });
  await page.reload();
}

async function settled(page: Page, heading: string): Promise<void> {
  await expect(page.getByRole("heading", { level: 1, name: heading })).toBeVisible();
  await expect(page.locator(".skeleton")).toHaveCount(0);
}

const pinned = (page: Page) => page.locator(".sidebar--pinned");

test.describe("后台外壳", () => {
  test.use({ viewport: DESKTOP });
  test.setTimeout(300_000);

  test("逛一圈留图：运营后台账单（分组展开、子项是当前页）、供应商列表（下拉框、分页）、供应商后台订单（空状态）；中性亮、暖橙亮、中性暗，手机加抽屉", async ({ page, request }) => {
    const admin = adminCredentials();
    await loginAs(page, "platform", admin.email, admin.password);
    for (const [name, path, heading] of [
      ["platform-statements", "/platform/finance/statements", "账单"],
      ["platform-tenants", "/platform/tenants", "供应商"],
    ] as const) {
      await page.goto(path);
      for (const [palette, scheme] of [["neutral", "light"], ["warm", "light"], ["neutral", "dark"], ["warm", "dark"]] as const) {
        await usePalette(page, palette, scheme);
        await settled(page, heading);
        await shot(page, `${name}-${palette}-${scheme}-desktop`, false);
      }
      await usePalette(page, "neutral", "light");
      await page.setViewportSize(PHONE);
      await settled(page, heading);
      await shot(page, `${name}-neutral-light-phone`, false);
      await page.getByRole("button", { name: "打开菜单" }).click();
      await expect(page.locator(".sidebar--drawer")).toBeVisible();
      await shot(page, `${name}-neutral-light-phone-drawer`, false);
      await page.keyboard.press("Escape");
      await page.setViewportSize(DESKTOP);
    }

    const tenant = await createActiveTenant(request);
    await page.context().clearCookies();
    await page.evaluate(() => sessionStorage.clear());
    await loginAs(page, "tenant", tenant.adminEmail, tenant.password);
    await page.goto("/orders");
    for (const [palette, scheme] of [["neutral", "light"], ["warm", "light"], ["neutral", "dark"]] as const) {
      await usePalette(page, palette, scheme);
      await settled(page, "订单");
      await shot(page, `tenant-orders-${palette}-${scheme}-desktop`, false);
    }
    await usePalette(page, "neutral", "light");
    await page.setViewportSize(PHONE);
    await settled(page, "订单");
    await shot(page, "tenant-orders-neutral-light-phone", false);
  });

  test("侧栏：每一项都有 16px 图标；当前子项是选中底色 + 选中色文字 + 2px 指示条，所在分组展开、子项有引导线；顶栏写当前页名字", async ({ page }) => {
    const admin = adminCredentials();
    await loginAs(page, "platform", admin.email, admin.password);
    await page.goto("/platform/finance/statements");
    await settled(page, "账单");

    const items = pinned(page).locator(".nav-item");
    const count = await items.count();
    expect(count).toBeGreaterThan(20);
    for (let index = 0; index < count; index += 1) {
      const box = await items.nth(index).locator("svg.icon").first().boundingBox();
      expect(box?.width, `第 ${index + 1} 项的图标`).toBe(16);
    }

    const current = pinned(page).getByRole("link", { name: "账单" });
    await expect(current).toHaveAttribute("aria-current", "page");
    const look = await current.evaluate((node) => {
      const tokens = getComputedStyle(document.documentElement);
      const probe = (value: string): string => {
        const span = document.createElement("span");
        span.style.color = value;
        document.body.append(span);
        const color = getComputedStyle(span).color;
        span.remove();
        return color;
      };
      const style = getComputedStyle(node);
      const bar = getComputedStyle(node, "::before");
      return {
        background: style.backgroundColor,
        selected: probe(tokens.getPropertyValue("--color-bg-selected")),
        color: style.color,
        link: probe(tokens.getPropertyValue("--color-text-link")),
        barWidth: bar.width,
        guide: getComputedStyle(node.closest(".sidebar__list--children") as Element, "::before").borderLeftWidth,
      };
    });
    expect(look.background).toBe(look.selected);
    expect(look.color).toBe(look.link);
    expect(look.barWidth).toBe("2px");
    expect(look.guide).toBe("1px");
    await expect(pinned(page).getByRole("button", { name: "财务结算" })).toHaveAttribute("aria-expanded", "true");
    await expect(page.getByRole("navigation", { name: "当前位置" }).locator('[aria-current="page"]')).toHaveText("账单");
  });

  test("收起菜单：侧栏收成 56px 图标栏，名字照样读得出、悬停有提示；刷新后还收着；展开菜单复原；收起时四种配色都过 axe", async ({ page }) => {
    const admin = adminCredentials();
    await loginAs(page, "platform", admin.email, admin.password);
    await page.goto("/platform/finance/statements");
    await settled(page, "账单");
    expect((await pinned(page).boundingBox())?.width).toBe(232);

    await page.getByRole("button", { name: "收起菜单" }).click();
    await expect.poll(async () => (await pinned(page).boundingBox())?.width).toBe(56);
    const statements = pinned(page).getByRole("link", { name: "账单" });
    await expect(statements).toHaveAttribute("title", "账单");
    await expect(statements).toHaveAttribute("aria-current", "page");
    await expect(pinned(page).getByRole("link", { name: "供应商", exact: true })).toBeVisible();
    await shot(page, "platform-statements-railed-neutral-light-desktop", false);

    await page.reload();
    await settled(page, "账单");
    await expect.poll(async () => (await pinned(page).boundingBox())?.width).toBe(56);
    await expect(page.getByRole("button", { name: "展开菜单" })).toBeVisible();
    expect(await page.evaluate(() => localStorage.getItem("nozomi.sidebar"))).toBe("collapsed");
    for (const [palette, scheme] of [["neutral", "light"], ["neutral", "dark"], ["warm", "light"], ["warm", "dark"]] as const) {
      await usePalette(page, palette, scheme);
      await settled(page, "账单");
      await expectAccessible(page, `收起的侧栏（${palette}·${scheme}）`);
    }
    await usePalette(page, "warm", "dark");
    await settled(page, "账单");
    await shot(page, "platform-statements-railed-warm-dark-desktop", false);
    await usePalette(page, "neutral", "light");

    await page.setViewportSize(PHONE);
    await settled(page, "账单");
    await expect(page.getByRole("button", { name: "展开菜单" })).toBeHidden();
    await page.getByRole("button", { name: "打开菜单" }).click();
    await expect(page.locator(".sidebar--drawer").getByText("账单", { exact: true })).toBeVisible();
    await page.keyboard.press("Escape");
    await expectNoHorizontalOverflow(page, "收起状态下的手机宽度");
    await page.setViewportSize(DESKTOP);

    await page.getByRole("button", { name: "展开菜单" }).click();
    await expect.poll(async () => (await pinned(page).boundingBox())?.width).toBe(232);
    await expect(pinned(page).getByRole("link", { name: "账单" })).not.toHaveAttribute("title", /.*/);
    expect(await page.evaluate(() => localStorage.getItem("nozomi.sidebar"))).toBeNull();
  });

  test("下拉框和输入框一样高（36px）、同圆角同边框，带自己画的箭头；分页不可用的次按钮保留白底描边；空状态上方有圆形浅底图标", async ({ page, request }) => {
    const admin = adminCredentials();
    await loginAs(page, "platform", admin.email, admin.password);
    await page.goto("/platform/tenants");
    await settled(page, "供应商");
    const select = page.locator("main select.input").first();
    const input = page.locator("main input.input").first();
    const [selectLook, inputLook] = await Promise.all([select, input].map((node) => node.evaluate((element) => {
      const style = getComputedStyle(element);
      return { height: element.getBoundingClientRect().height, radius: style.borderTopLeftRadius, border: style.borderTopWidth, appearance: style.appearance, image: style.backgroundImage };
    })));
    expect(selectLook?.height).toBe(36);
    expect(selectLook?.height).toBe(inputLook?.height);
    expect(selectLook?.radius).toBe(inputLook?.radius);
    expect(selectLook?.border).toBe(inputLook?.border);
    expect(selectLook?.appearance).toBe("none");
    expect(selectLook?.image).toContain("linear-gradient");

    const previous = page.getByRole("navigation", { name: "分页" }).getByRole("button", { name: "上一页" });
    await expect(previous).toBeDisabled();
    const look = await previous.evaluate((node) => {
      const surface = document.createElement("span");
      surface.style.color = getComputedStyle(document.documentElement).getPropertyValue("--color-bg-surface");
      document.body.append(surface);
      const expected = getComputedStyle(surface).color;
      surface.remove();
      const style = getComputedStyle(node);
      return { background: style.backgroundColor, expected, border: style.borderTopColor };
    });
    expect(look.background).toBe(look.expected);
    expect(look.border).not.toBe("rgba(0, 0, 0, 0)");

    const tenant = await createActiveTenant(request);
    await page.context().clearCookies();
    await page.evaluate(() => sessionStorage.clear());
    await loginAs(page, "tenant", tenant.adminEmail, tenant.password);
    await page.goto("/orders");
    await settled(page, "订单");
    const badge = page.locator("main .state-block__badge").first();
    await expect(badge).toBeVisible();
    expect(await badge.evaluate((node) => getComputedStyle(node).borderRadius)).not.toBe("0px");
    await expect(badge.locator("svg.icon")).toHaveCount(1);
  });
});
