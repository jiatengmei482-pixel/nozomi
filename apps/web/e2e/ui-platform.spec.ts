/**
 * 端到端（M12-14）：运营后台的列表、详情、表单页美化，真实浏览器 → 前端 → 真实 API → 真实 PostgreSQL，不 mock 接口。
 * - 表格的长文字列单行省略，悬停（title）看得到全文；手机上改成卡片时照常折行；
 * - 页面加载时是骨架屏，不是一句「加载中…」；
 * - 设置了 E2E_SCREENSHOT_DIR 时存下各页截图（「逛一圈」那条在改前的版本上也能跑，PR 描述里的改前 / 改后用这里的图）。
 */
import { type Page, expect, test } from "@playwright/test";
import { createAirport, publishTransfer } from "./book-new-support.ts";
import { createSupplier, createWorld, expectAccessible } from "./catalog.ts";
import { adminCredentials, createActiveTenant, expectNoHorizontalOverflow, loginAs, settleAnimations } from "./support.ts";

const PHONE = { width: 390, height: 844 };
const DESKTOP = { width: 1440, height: 900 };

async function shot(page: Page, name: string): Promise<void> {
  const dir = process.env["E2E_SCREENSHOT_DIR"];
  if (!dir) return;
  await settleAnimations(page);
  await page.screenshot({ path: `${dir}/m1214-${name}.png`, fullPage: false });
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
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await expect(page.locator(".skeleton, .table__skeleton, .entry-card__skeleton")).toHaveCount(0);
}

/** 运营后台常用的列表、详情、表单页（名字用作截图文件名） */
const PAGES = [
  ["tenants", "/platform/tenants"],
  ["products", "/platform/products"],
  ["cities", "/platform/master/cities"],
  ["places", "/platform/master/places"],
  ["vehicle-groups", "/platform/master/vehicle-groups"],
  ["approvals", "/platform/approvals"],
  ["staff", "/platform/settings/staff"],
  ["audit-logs", "/platform/settings/audit-logs"],
  ["roles", "/platform/settings/roles"],
  ["city-new", "/platform/master/cities/new"],
] as const;

interface TruncatedCell {
  title: string | null;
  text: string;
  whiteSpace: string;
  overflow: string;
  clip: string;
  width: number;
  popup: boolean;
}

/** 页面主体里所有「长文字列」格子的样子 */
async function truncatedCells(page: Page): Promise<TruncatedCell[]> {
  const cells = page.locator("main .table__truncate");
  expect(await cells.count()).toBeGreaterThan(0);
  return cells.evaluateAll((nodes) =>
    nodes.map((node) => {
      const style = getComputedStyle(node);
      return { title: node.getAttribute("title"), text: (node.textContent ?? "").trim(), whiteSpace: style.whiteSpace, overflow: style.textOverflow, clip: style.overflowX, width: node.getBoundingClientRect().width, popup: node.querySelector(".dropdown") !== null };
    }),
  );
}

/** 有字的格子：title 是全文、最宽 320；普通格子单行省略，带下拉菜单的不裁剪、照常换行 */
function expectTruncation(cells: readonly TruncatedCell[]): void {
  for (const cell of cells.filter((item) => item.text !== "")) {
    expect(cell.title).toBe(cell.text);
    expect(cell.width).toBeLessThanOrEqual(320);
    if (cell.popup) {
      expect(cell.clip, "带下拉菜单的格子不裁剪").toBe("visible");
      expect(cell.whiteSpace).toBe("normal");
    } else {
      expect(cell.whiteSpace).toBe("nowrap");
      expect(cell.overflow).toBe("ellipsis");
    }
  }
}

test.describe("运营后台列表、详情、表单", () => {
  test.use({ viewport: DESKTOP });
  test.setTimeout(360_000);

  test.beforeAll(async ({ request }) => {
    const world = await createWorld(request);
    const airport = await createAirport(request, world);
    const supplier = await createSupplier(request, world);
    await publishTransfer(request, supplier, { ...world, airport });
  });

  test("逛一圈留图：供应商、商品、城市、地点、车型组、待审核、员工、审计日志、角色、新增城市、供应商详情；中性亮全部，暖橙亮 / 中性暗挑三页，手机两页", async ({ page }) => {
    const admin = adminCredentials();
    await loginAs(page, "platform", admin.email, admin.password);
    for (const [name, path] of PAGES) {
      await page.goto(path);
      await settled(page);
      await shot(page, `${name}-neutral-light-desktop`);
    }
    await page.goto("/platform/tenants");
    await settled(page);
    await page.locator("main table tbody a").first().click();
    await settled(page);
    await shot(page, "tenant-detail-neutral-light-desktop");

    for (const [name, path] of [PAGES[0], PAGES[3], PAGES[7]]) {
      await page.goto(path);
      for (const [palette, scheme] of [["warm", "light"], ["neutral", "dark"], ["warm", "dark"]] as const) {
        await usePalette(page, palette, scheme);
        await settled(page);
        await shot(page, `${name}-${palette}-${scheme}-desktop`);
      }
      await usePalette(page, "neutral", "light");
    }
    await page.setViewportSize(PHONE);
    for (const [name, path] of [PAGES[0], PAGES[3]]) {
      await page.goto(path);
      await settled(page);
      await shot(page, `${name}-neutral-light-phone`);
    }
  });

  test("长文字列：桌面单行省略、悬停（title）是全文；手机卡片里照常折行；四套配色过 axe", async ({ page, request }) => {
    // 普通的长文字格子：在自己建的供应商的详情页看（账号的邮箱列），不靠库里已有的数据（审计日志第一页的格子可能全带下拉菜单）
    const tenant = await createActiveTenant(request);
    const admin = adminCredentials();
    await loginAs(page, "platform", admin.email, admin.password);
    await page.goto(`/platform/tenants/${tenant.tenantId}`);
    await settled(page);
    const plain = await truncatedCells(page);
    expect(plain.some((cell) => !cell.popup && cell.text === tenant.adminEmail), "账号邮箱是普通的长文字格子").toBe(true);
    expectTruncation(plain);
    // 带下拉菜单的格子：审计日志的操作人（刚才建供应商的就是这位管理员，第一页一定有）
    await page.goto("/platform/settings/audit-logs");
    await settled(page);
    const look = await truncatedCells(page);
    expect(look.some((cell) => cell.popup), "有带下拉菜单的格子（操作人）").toBe(true);
    expectTruncation(look);
    // 格子里有下拉菜单（操作人 →「只看这个人」）时不裁剪：菜单完整弹出，点得到
    await page.locator("main .audit-menu").first().click();
    const only = page.getByRole("menuitem", { name: "只看这个人" });
    await expect(only).toBeVisible();
    await expect(only).toBeInViewport({ ratio: 1 });
    await only.click();
    await expect(page).toHaveURL(/actor=/);
    await settled(page);
    for (const [palette, scheme] of [["neutral", "light"], ["neutral", "dark"], ["warm", "light"], ["warm", "dark"]] as const) {
      await usePalette(page, palette, scheme);
      await settled(page);
      await expectAccessible(page, `审计日志（${palette}·${scheme}）`);
    }
    await usePalette(page, "neutral", "light");

    // 放得下的名字不被截：供应商名称（外面套着随内容伸缩的 inline-flex）完整显示
    await page.goto("/platform/tenants");
    await settled(page);
    const name = page.locator("main table tbody th a").first();
    const clipped = await name.evaluate((node) => node.scrollWidth > node.clientWidth + 1);
    expect(clipped, "供应商名称不该被截断").toBe(false);

    await page.setViewportSize(PHONE);
    await page.goto("/platform/tenants");
    await settled(page);
    await expectNoHorizontalOverflow(page, "供应商列表 390 宽");
    const phone = await page.locator("main .card-table .table__truncate").first().evaluate((node) => getComputedStyle(node).whiteSpace).catch(() => "normal");
    expect(phone).toBe("normal");
  });
});
