/**
 * 端到端（M12-15）：供应商后台的区域、地图、订单、财务、车队、设置页，真实浏览器 → 前端 → 真实 API → 真实 PostgreSQL，不 mock 接口。
 * - 用例自己建供应商（带一个区域、一个司机、一辆车），不靠库里已有的数据；
 * - 履约评分的「比价用的分」是 30px 大数字（系统字体加等宽数字，M12-20 起不用 monospace 字体）；区域列表的筛选 1440 宽时排一行；卡片里说明文字和下面的表单隔开；区域地图左栏搜索框和下拉同高；
 * - 区域、订单、司机三页四套配色过 axe；
 * - 设置了 E2E_SCREENSHOT_DIR 时逐页存下截图（「逛一圈」那条在改前的版本上也能跑，PR 描述里的改前 / 改后用这里的图）；
 */
import { randomInt } from "node:crypto";
import { type Page, expect, test } from "@playwright/test";
import { createSupplier, createWorld, expectAccessible } from "./catalog.ts";
import { loginAs, seedDefaultScore, settleAnimations } from "./support.ts";

const PHONE = { width: 390, height: 844 };
const DESKTOP = { width: 1440, height: 900 };

async function shot(page: Page, name: string): Promise<void> {
  const dir = process.env["E2E_SCREENSHOT_DIR"];
  if (!dir) return;
  await settleAnimations(page);
  await page.screenshot({ path: `${dir}/m1215-${name}.png`, fullPage: true });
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

test.describe("供应商后台：区域、地图、订单、财务、车队、设置", () => {
  test.use({ viewport: DESKTOP });
  test.setTimeout(600_000);

  test("逛一圈留图：每页中性亮桌面；区域、订单、司机、账单挑出来四套配色，区域、订单、司机、企业信息手机", async ({ page: first, context, request }) => {
    const world = await createWorld(request);
    const supplier = await createSupplier(request, world);
    const created = await request.post("/tenant/v1/drivers", { headers: { ...supplier.headers, "idempotency-key": crypto.randomUUID() }, data: { name: "虚构司机", phone: `+8190${randomInt(10_000_000, 99_999_999)}`, languages: ["ja"], license_expires_on: "2035-01-01" } });
    expect(created.ok(), await created.text()).toBe(true);
    const vehicle = await request.post("/tenant/v1/vehicles", { headers: { ...supplier.headers, "idempotency-key": crypto.randomUUID() }, data: { plate: `品川 300 あ ${randomInt(1000, 9999)}`, vehicle_group_id: world.group.id, model: "虚构车型", color: "黑", seats: 7, mileage_km: 12_000, plate_type: "business", insurance_expires_on: "2035-01-01", inspection_expires_on: "2035-01-01" } });
    expect(vehicle.ok(), await vehicle.text()).toBe(true);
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

    const pages: readonly (readonly [string, string])[] = [
      ["areas", "/areas"],
      ["area-edit", `/areas/${supplier.area.id}`],
      ["area-map", "/areas/map"],
      ["area-new", "/areas/new"],
      ["orders", "/orders"],
      ["rescue-offers", "/rescue-offers"],
      ["deductions", "/deductions"],
      ["tickets", "/tickets"],
      ["statements", "/statements"],
      ["payout-accounts", "/statements/payout-accounts"],
      ["drivers", "/fleet/drivers"],
      ["vehicles", "/fleet/vehicles"],
      ["company", "/company"],
      ["performance", "/performance"],
      ["settings-company", "/settings/company"],
      ["settings-webhook", "/settings/webhook"],
      ["settings-notifications", "/settings/notifications"],
    ];
    for (const [name, path] of pages) {
      await visit(path, async (tab) => {
        await settled(tab);
        await shot(tab, `${name}-neutral-light-desktop`);
      });
    }
    for (const [name, path] of pages.filter(([name]) => ["areas", "orders", "drivers", "statements"].includes(name))) {
      for (const [palette, scheme] of [["warm", "light"], ["neutral", "dark"], ["warm", "dark"]] as const) {
        await visit(path, async (tab) => {
          await usePalette(tab, palette, scheme);
          await settled(tab);
          await shot(tab, `${name}-${palette}-${scheme}-desktop`);
          await usePalette(tab, "neutral", "light");
        });
      }
    }
    for (const [name, path] of pages.filter(([name]) => ["areas", "orders", "drivers", "settings-company"].includes(name))) {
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

  test("样式细节：评分大数字、筛选一行、卡片说明和表单隔开、地图左栏控件同高；三页四套配色过 axe", async ({ page, request }) => {
    const world = await createWorld(request);
    const supplier = await createSupplier(request, world);
    await seedDefaultScore(supplier.tenant.tenantId);
    await loginAs(page, "tenant", supplier.tenant.adminEmail, supplier.tenant.password);

    await page.goto("/performance");
    await settled(page);
    const score = page.locator(".score-summary__value");
    await expect(score).toBeVisible();
    await shot(page, "performance-score-neutral-light-desktop");
    expect(await score.evaluate((node) => ({ size: getComputedStyle(node).fontSize, mono: /mono/i.test(getComputedStyle(node).fontFamily), tabular: getComputedStyle(node).fontVariantNumeric.includes("tabular-nums") }))).toEqual({ size: "30px", mono: false, tabular: true });

    await page.goto("/areas");
    await settled(page);
    const tops = await page.locator("main .filter-bar").first().locator(".search-box, .filter-bar__conditions > .field--inline").evaluateAll((nodes) => nodes.map((node) => Math.round(node.getBoundingClientRect().top)));
    expect(tops.length).toBeGreaterThanOrEqual(5);
    expect(new Set(tops).size, `搜索框和四个下拉在同一行：${tops.join(", ")}`).toBe(1);

    await page.goto("/settings/notifications");
    await settled(page);
    const gap = await page
      .locator("main .card")
      .first()
      .evaluate((card) => {
        const intro = card.querySelector(":scope > p");
        const form = card.querySelector(":scope > p + .form");
        return intro && form ? form.getBoundingClientRect().top - intro.getBoundingClientRect().bottom : -1;
      });
    expect(gap, "说明文字和表单之间留出 space-4").toBeGreaterThanOrEqual(16);

    await page.goto("/areas/map");
    await settled(page);
    const search = await page.locator("#area-overview-q").boundingBox();
    const select = await page.locator(".area-overview__tools select").first().boundingBox();
    expect(Math.round(search?.height ?? 0)).toBe(Math.round(select?.height ?? -1));

    for (const path of ["/areas", "/orders", "/fleet/drivers"]) {
      for (const [palette, scheme] of [["neutral", "light"], ["warm", "light"], ["neutral", "dark"], ["warm", "dark"]] as const) {
        await page.goto(path);
        await usePalette(page, palette, scheme);
        await settled(page);
        await expectAccessible(page, `${path}（${palette}·${scheme}）`);
      }
    }
    await usePalette(page, "neutral", "light");
  });
});
