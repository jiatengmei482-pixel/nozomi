/**
 * 端到端（M12-17）：官网预订页、行程报价页、客人订单页、法律页、司机页，真实浏览器 → 前端 → 真实 API → 真实 PostgreSQL，不 mock 接口。
 * - 官网固定「中性 + 海军蓝页眉」，不跟后台的配色走（后台选了暖橙，到官网照样是中性，ui-palette.spec.ts 里测）；
 * - 用例自己经官网下一张接机单（虚构数据，付款直接在库里改成已确认）、派好车，客人订单页和司机页都用它；
 * - 顶栏下面的两个入口是页签：没选中的不带下划线，当前页底下一条 2px 指示条；顶栏控件和后台一样 36px 高；
 *   手机上「用车」在标志下面单独一行，320 宽三种语言都不横向滚动；订单页「修改订单」按内容宽；预订页、订单页亮暗过 axe；
 * - 设置了 E2E_SCREENSHOT_DIR 时逐页存下截图（「逛一圈」那条在改前的版本上也能跑，PR 描述里的改前 / 改后用这里的图）：
 *   预订页、订单页、条款页三种语言；预订页三种语言、订单页、司机页手机；预订页、订单页暗色。
 */
import { type Page, expect, test } from "@playwright/test";
import { expectAccessible } from "./catalog.ts";
import { dispatchedSiteOrder } from "./order-seed.ts";
import { issueSiteLink, settleAnimations, siteSourceAddress } from "./support.ts";

const PHONE = { width: 390, height: 844 };
const DESKTOP = { width: 1440, height: 900 };
const LANGS = ["zh", "ja", "en"] as const;

async function shot(page: Page, name: string): Promise<void> {
  const dir = process.env["E2E_SCREENSHOT_DIR"];
  if (!dir) return;
  await settleAnimations(page);
  await page.screenshot({ path: `${dir}/m1217-${name}.png`, fullPage: true });
}

async function settled(page: Page): Promise<void> {
  await expect(page.getByRole("heading", { level: 1 }).first()).toBeVisible();
  await expect(page.locator(".skeleton, [aria-busy='true']")).toHaveCount(0, { timeout: 15_000 });
}

/** `path` 加上语言参数（`#` 后面的令牌留在最后）。 */
function withLang(path: string, lang: string): string {
  const [base, hash] = path.split("#");
  return `${base}${base?.includes("?") ? "&" : "?"}lang=${lang}${hash === undefined ? "" : `#${hash}`}`;
}

test.describe("官网和司机页", () => {
  test.use({ viewport: DESKTOP, extraHTTPHeaders: { "x-forwarded-for": siteSourceAddress() } });
  test.setTimeout(600_000);

  test("逛一圈留图：预订页、订单页、条款页三种语言；预订页三种语言、订单页、司机页手机；预订页、订单页暗色", async ({ context, request }) => {
    const order = await dispatchedSiteOrder(request, 5);
    const token = await issueSiteLink(order.orderNo);
    const orderPath = `/book/order#${token}`;
    let page: Page | null = null;
    /** 每页开一个新标签：一个标签里连着很多次整页截图，本机的浏览器会崩；出错换个新标签重来，最多 3 次 */
    const visit = async (path: string, then: (tab: Page) => Promise<void>, options: { viewport?: { width: number; height: number }; scheme?: "light" | "dark" } = {}): Promise<void> => {
      for (let attempt = 1; ; attempt++) {
        const next = await context.newPage();
        await next.setViewportSize(options.viewport ?? DESKTOP);
        await next.emulateMedia({ colorScheme: options.scheme ?? "light" });
        await page?.close().catch(() => undefined);
        page = next;
        try {
          await page.goto(path);
          await then(page);
          return;
        } catch (error) {
          // 真的有问题时三次都会失败，照样报出来
          if (attempt >= 3) throw error;
        }
      }
    };
    const take = (name: string) => async (tab: Page): Promise<void> => {
      await settled(tab);
      await shot(tab, name);
    };

    for (const lang of LANGS) {
      await visit(withLang("/book", lang), take(`book-${lang}-light-desktop`));
      await visit(withLang(orderPath, lang), take(`order-${lang}-light-desktop`));
      await visit(withLang("/legal/terms", lang), take(`terms-${lang}-light-desktop`));
    }
    await visit(withLang("/book/trip", "zh"), take("trip-zh-light-desktop"));
    await visit(withLang("/legal/tokushoho", "zh"), take("tokushoho-zh-light-desktop"));
    await visit(order.path, take("driver-zh-light-desktop"));
    for (const lang of LANGS) await visit(withLang("/book", lang), take(`book-${lang}-light-phone`), { viewport: PHONE });
    await visit(withLang(orderPath, "zh"), take("order-zh-light-phone"), { viewport: PHONE });
    await visit(order.path, take("driver-zh-light-phone"), { viewport: PHONE });
    for (const [name, path] of [["book", "/book"], ["order", orderPath]] as const) {
      await visit(withLang(path, "zh"), take(`${name}-zh-dark-desktop`), { scheme: "dark" });
    }
  });

  test("样式细节：入口页签、顶栏控件 36px、手机上服务名单独一行且 320 宽不横向滚动、修改订单按内容宽；预订页和订单页亮暗过 axe", async ({ page, request }) => {
    const order = await dispatchedSiteOrder(request, 5);
    const orderPath = `/book/order#${await issueSiteLink(order.orderNo)}`;

    await page.goto(withLang("/book", "zh"));
    await settled(page);
    const tabs = await page.locator(".site__nav-link").evaluateAll((nodes) =>
      nodes.map((node) => ({ current: node.hasAttribute("aria-current"), underline: getComputedStyle(node).textDecorationLine, bar: getComputedStyle(node).borderBottomWidth, barColor: getComputedStyle(node).borderBottomColor })),
    );
    expect(tabs).toHaveLength(2);
    for (const tab of tabs) expect(tab.underline, "入口不带下划线").toBe("none");
    const current = tabs.find((tab) => tab.current);
    const other = tabs.find((tab) => !tab.current);
    expect(current?.bar).toBe("2px");
    expect(current?.barColor, "当前页的指示条看得见").not.toBe(other?.barColor);
    expect(await page.locator(".site__lang-button").evaluate((node) => node.getBoundingClientRect().height)).toBe(36);

    for (const lang of LANGS) {
      await page.setViewportSize(PHONE);
      await page.goto(withLang("/book", lang));
      await settled(page);
      const brand = await page.locator(".site__brand").evaluate((node) => {
        const logo = node.querySelector(".brand")?.getBoundingClientRect();
        const service = node.querySelector(".site__brand-service")?.getBoundingClientRect();
        return { below: logo && service ? service.top >= logo.bottom - 1 : false, divider: node.querySelector(".site__brand-service") ? getComputedStyle(node.querySelector(".site__brand-service") as Element).borderLeftWidth : "" };
      });
      expect(brand, `${lang} 手机上服务名在标志下面、不带竖线`).toEqual({ below: true, divider: "0px" });
      await page.setViewportSize({ width: 320, height: 720 });
      expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth), `${lang} 320 宽不横向滚动`).toBeLessThanOrEqual(0);
    }

    await page.setViewportSize(DESKTOP);
    await page.goto(withLang(orderPath, "zh"));
    await settled(page);
    const change = page.locator(".site-section > .button").first();
    const widths = await change.evaluate((node) => ({ button: node.getBoundingClientRect().width, section: (node.parentElement as Element).getBoundingClientRect().width }));
    expect(widths.button, "「修改订单」按内容宽").toBeLessThan(widths.section / 2);

    for (const [path, what] of [[withLang("/book", "zh"), "预订页"], [withLang(orderPath, "zh"), "订单页"]] as const) {
      for (const scheme of ["light", "dark"] as const) {
        await page.emulateMedia({ colorScheme: scheme });
        await page.goto(path);
        await page.reload();
        await settled(page);
        await expectAccessible(page, `${what} ${scheme}`);
      }
    }
  });
});
