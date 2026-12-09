/**
 * 端到端（M12-16）：供应商后台的商品列表、分步配置（基础信息、服务规则、价格三个页签、库存和导入、商品详情、上架检查）、价格总览，
 * 真实浏览器 → 前端 → 真实 API → 真实 PostgreSQL，不 mock 接口。
 * - 用例自己建供应商和一个上架的接送机商品（有服务规则、详情、一条价格），不靠库里已有的数据；
 * - 价格总览里「价格」列的图标是完整的 16px（长文字列的裁剪规则不给图标加内边距）；调价规则表单卡片标题顶上不留浏览器默认的外边距；
 *   价格日历的筛选桌面上说明和控件排一行；
 * - 商品列表、价格规则、调价规则三页四套配色过 axe；
 * - 设置了 E2E_SCREENSHOT_DIR 时逐页存下截图（「逛一圈」那条在改前的版本上也能跑，PR 描述里的改前 / 改后用这里的图）。
 */
import { type Page, expect, test } from "@playwright/test";
import { publishTransfer } from "./book-new-support.ts";
import { createSupplier, createWorld, expectAccessible } from "./catalog.ts";
import { loginAs, settleAnimations } from "./support.ts";

const PHONE = { width: 390, height: 844 };
const DESKTOP = { width: 1440, height: 900 };

async function shot(page: Page, name: string): Promise<void> {
  const dir = process.env["E2E_SCREENSHOT_DIR"];
  if (!dir) return;
  await settleAnimations(page);
  await page.screenshot({ path: `${dir}/m1216-${name}.png`, fullPage: true });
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
  await expect(page.locator(".skeleton, .entry-card__skeleton, [aria-busy='true']")).toHaveCount(0, { timeout: 15_000 });
}

function productPages(id: string): readonly (readonly [string, string])[] {
  return [
    ["products", "/products"],
    ["price-overview", "/price-rules"],
    ["new", "/products/new"],
    ["basic", `/products/${id}/basic`],
    ["service-rules", `/products/${id}/service-rules`],
    ["prices", `/products/${id}/prices`],
    ["adjust", `/products/${id}/prices/adjust`],
    ["adjust-new", `/products/${id}/prices/adjust/new`],
    ["calendar", `/products/${id}/prices/calendar`],
    ["inventory", `/products/${id}/inventory`],
    ["inventory-import", `/products/${id}/inventory/import`],
    ["content", `/products/${id}/content`],
    ["publish", `/products/${id}/publish`],
  ];
}

test.describe("供应商后台：商品、价格、库存", () => {
  test.use({ viewport: DESKTOP });
  test.setTimeout(600_000);

  test("逛一圈留图：每页中性亮桌面；商品列表、价格规则、库存四套配色；商品列表、价格规则、调价规则、库存手机", async ({ page: first, context, request }) => {
    const world = await createWorld(request);
    const supplier = await createSupplier(request, world);
    const productId = await publishTransfer(request, supplier, world);
    await loginAs(first, "tenant", supplier.tenant.adminEmail, supplier.tenant.password);
    // 每页开一个新标签（同一个登录）：一个标签里连着几十次整页截图，本机的浏览器会崩。登录记在 sessionStorage 里（每个标签各一份），抄给新标签
    const session = await first.evaluate(() => JSON.stringify(Object.entries(sessionStorage)));
    await context.addInitScript((entries) => {
      if (sessionStorage.length === 0) for (const [key, value] of JSON.parse(entries) as [string, string][]) sessionStorage.setItem(key, value);
    }, session);
    let page = first;
    /** 在新标签里打开 path，跑 then（等稳、截图）；出错（本机浏览器偶尔整页崩，崩时报的错不一样）换个新标签重来，最多 3 次 */
    const visit = async (path: string, then: (tab: Page) => Promise<void>, viewport = DESKTOP): Promise<void> => {
      for (let attempt = 1; ; attempt++) {
        const next = await context.newPage();
        await next.setViewportSize(viewport);
        await page.close().catch(() => undefined);
        page = next;
        try {
          await page.goto(path);
          await expect(page, "还在登录状态，到了要去的页面").toHaveURL((url) => url.pathname === path);
          await then(page);
          return;
        } catch (error) {
          // 真的有问题时三次都会失败，照样报出来
          if (attempt >= 3) throw error;
        }
      }
    };

    const pages = productPages(productId);
    for (const [name, path] of pages) {
      await visit(path, async (tab) => {
        await settled(tab);
        await shot(tab, `${name}-neutral-light-desktop`);
      });
    }
    for (const [name, path] of pages.filter(([name]) => ["products", "prices", "inventory"].includes(name))) {
      for (const [palette, scheme] of [["warm", "light"], ["neutral", "dark"], ["warm", "dark"]] as const) {
        await visit(path, async (tab) => {
          await usePalette(tab, palette, scheme);
          await settled(tab);
          await shot(tab, `${name}-${palette}-${scheme}-desktop`);
          await usePalette(tab, "neutral", "light");
        });
      }
    }
    for (const [name, path] of pages.filter(([name]) => ["products", "prices", "adjust", "inventory"].includes(name))) {
      await visit(
        path,
        async (tab) => {
          await settled(tab);
          await shot(tab, `${name}-neutral-light-phone`);
        },
        PHONE,
      );
    }
  });

  test("样式细节：价格总览图标完整、调价表单卡片标题不多留白、价格日历筛选一行；商品列表、价格规则、调价规则四套配色过 axe", async ({ page, request }) => {
    const world = await createWorld(request);
    const supplier = await createSupplier(request, world);
    const productId = await publishTransfer(request, supplier, world);
    await loginAs(page, "tenant", supplier.tenant.adminEmail, supplier.tenant.password);

    await page.goto("/price-rules");
    await settled(page);
    const icon = page.locator(".price-overview__price > .icon").first();
    expect(await icon.evaluate((node) => ({ width: node.getBoundingClientRect().width, padding: getComputedStyle(node).paddingTop }))).toEqual({ width: 16, padding: "0px" });

    await page.goto(`/products/${productId}/prices/adjust/new`);
    await settled(page);
    const titles = await page.locator(".adjust-form .card > .card__title").evaluateAll((nodes) => nodes.map((node) => getComputedStyle(node).marginTop));
    expect(titles.length).toBeGreaterThan(0);
    expect(new Set(titles)).toEqual(new Set(["0px"]));

    await page.goto(`/products/${productId}/prices/calendar`);
    await settled(page);
    const rows = await page.locator(".calendar-filters__item").evaluateAll((nodes) =>
      nodes.map((node) => {
        const [label, control] = [...node.children].map((child) => child.getBoundingClientRect());
        return label && control ? Math.abs(label.top + label.height / 2 - (control.top + control.height / 2)) < 2 : false;
      }),
    );
    expect(rows.length).toBeGreaterThan(0);
    expect(rows.every(Boolean), "说明和控件上下居中排一行").toBe(true);

    for (const path of ["/products", `/products/${productId}/prices`, `/products/${productId}/prices/adjust`]) {
      for (const [palette, scheme] of [["neutral", "light"], ["warm", "light"], ["neutral", "dark"], ["warm", "dark"]] as const) {
        await page.goto(path);
        await usePalette(page, palette, scheme);
        await settled(page);
        await expectAccessible(page, `${path} ${palette} ${scheme}`);
      }
    }
    await usePalette(page, "neutral", "light");
  });
});
