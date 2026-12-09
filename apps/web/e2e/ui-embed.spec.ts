/**
 * 端到端（M12-18）：嵌入预订组件（横条、卡片）、宿主页里的嵌入预订页、邮件外框，真实浏览器 → 前端 → 真实 API → 真实 PostgreSQL，不 mock 接口。
 * - 宿主页是本机的小服务器（白底、系统字体），组件和嵌入页从有假谷歌密钥的那一组主站加载；外观照旧「自动」：1280 宽横条、390 宽卡片；
 * - 邮件外框：用 domain 的 renderMailHtml 排一封虚构的邮件（正文、网址按钮、验证码），亮暗两色看海军蓝页眉和卡片；
 * - 设置了 E2E_SCREENSHOT_DIR 时逐张存下截图（「逛一圈」那条在改前的版本上也能跑，PR 描述里的改前 / 改后用这里的图）。
 */
import { createServer, type Server } from "node:http";
import type { AddressInfo } from "node:net";
import { renderMailHtml } from "@nozomi/domain";
import { type APIRequestContext, type Page, expect, test } from "@playwright/test";
import { E2E_WEB_PLACES_PORT } from "../playwright.config.ts";
import { createAirport, publishTransfer } from "./book-new-support.ts";
import { createSupplier, createWorld } from "./catalog.ts";
import { OWN_SITE_SOURCE, embedHostAsProduction, platformAdminHeaders, randomLetters, settleAnimations } from "./support.ts";

test.use(OWN_SITE_SOURCE);

/** 有假谷歌密钥的那一组主站：组件脚本和嵌入页从这里来 */
const SITE = `http://127.0.0.1:${E2E_WEB_PLACES_PORT}`;
const PHONE = { width: 390, height: 844 };
const DESKTOP = { width: 1280, height: 900 };

test.beforeEach(async ({ context }) => {
  await embedHostAsProduction(context, SITE);
});

async function shot(page: Page, name: string): Promise<void> {
  const dir = process.env["E2E_SCREENSHOT_DIR"];
  if (!dir) return;
  await settleAnimations(page);
  await page.screenshot({ path: `${dir}/m1218-${name}.png`, fullPage: true });
}

interface Host {
  server: Server;
  origin: string;
  key: string;
}

/** 宿主网站：/ 放查价组件（init + bookingUrl），/booking/ 放嵌入预订页（mountBooking）；白底、系统字体，不干扰组件 */
async function startHost(request: APIRequestContext): Promise<Host> {
  const host: Host = { server: createServer(), origin: "", key: "" };
  host.server.on("request", (incoming, response) => {
    const path = new URL(incoming.url ?? "/", "http://x").pathname;
    const head = `<!doctype html><html lang="zh"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>合作网站</title><style>body { margin: 0; font-family: system-ui, sans-serif; background: #ffffff; } main { padding: 24px; }</style></head><body><main><h1>合作网站</h1>`;
    const script = `<script src="${SITE}/embed/widget-v1.js"></script>`;
    const lang = `new URLSearchParams(location.search).get("lang") || undefined`;
    const html =
      path === "/"
        ? `${head}<div id="nozomi-booking"></div></main>${script}<script>NozomiBooking.init({ key: ${JSON.stringify(host.key)}, root: "#nozomi-booking", lang: ${lang}, services: ["transfer", "charter"], bookingUrl: location.origin + "/booking/" });</script></body></html>`
        : path === "/booking/"
          ? `${head}<div id="flow"></div></main>${script}<script>NozomiBooking.mountBooking({ key: ${JSON.stringify(host.key)}, root: "#flow", lang: ${lang} });</script></body></html>`
          : null;
    if (html === null) response.writeHead(404).end();
    else response.writeHead(200, { "content-type": "text/html; charset=utf-8", "cache-control": "no-store" }).end(html);
  });
  await new Promise<void>((resolve) => host.server.listen(0, resolve));
  host.origin = `http://localhost:${(host.server.address() as AddressInfo).port}`;
  const created = await request.post("/platform/v1/embed-keys", {
    headers: await platformAdminHeaders(request),
    data: { name: `界面截图宿主 ${randomLetters(4)}`, allowed_origins: [host.origin], default_lang: "zh", default_services: ["transfer", "charter"], allow_host_page: true },
  });
  expect(created.status(), await created.text()).toBe(201);
  host.key = ((await created.json()) as { key: string }).key;
  return host;
}

const dayAfterTomorrow = (): string => new Date(Date.now() + 2 * 86_400_000 + 9 * 3_600_000).toISOString().slice(0, 10);
const layoutOf = (page: Page): Promise<string | null> => page.evaluate(() => document.querySelector("#nozomi-booking")?.shadowRoot?.querySelector(".nzb-shell")?.getAttribute("data-layout") ?? null);

/** 一封虚构的邮件（不是真实客人的数据）：几段正文、一行网址（排成按钮）、一行验证码 */
const SAMPLE_MAIL = {
  subject: "【虚构】订单已确认",
  text: ["虚构乘客 您好：", "", "您的订单 NZ20261209SAMPLE01 已确认。用车时间：12月15日 10:00（当地时间）。", "", "查看订单：", "https://book.example.test/book/order#sample-token", "", "验证码：", "123456", "", "如有疑问请回复本邮件。"].join("\n"),
};

test.describe("嵌入组件、嵌入预订页、邮件外框", () => {
  test.setTimeout(300_000);

  test("逛一圈留图：组件横条三种语言、卡片手机；嵌入预订页电脑和手机；邮件亮暗", async ({ page, request }) => {
    const world = await createWorld(request);
    const airport = await createAirport(request, world);
    await publishTransfer(request, await createSupplier(request, world), { ...world, airport });
    const host = await startHost(request);
    try {
      await page.setViewportSize(DESKTOP);
      for (const lang of ["zh", "ja", "en"] as const) {
        await page.goto(`${host.origin}/?lang=${lang}`);
        await expect.poll(() => layoutOf(page)).toBe("bar");
        await shot(page, `widget-bar-${lang}-desktop`);
      }
      await page.setViewportSize(PHONE);
      await page.goto(`${host.origin}/?lang=zh`);
      await expect.poll(() => layoutOf(page)).toBe("card");
      await shot(page, "widget-card-zh-phone");

      await page.setViewportSize(DESKTOP);
      await page.goto(`${host.origin}/?lang=zh`);
      const from = page.getByRole("combobox", { name: "出发地" });
      await from.fill(airport.name);
      await page.getByRole("listbox", { name: "出发地的候选" }).getByRole("option", { name: new RegExp(airport.name) }).click();
      const to = page.getByRole("combobox", { name: "目的地" });
      await to.fill("東京駅");
      const details = page.waitForResponse((res) => new URL(res.url()).pathname === "/embed/v1/places/details");
      await page.getByRole("listbox", { name: "目的地的候选" }).getByRole("option", { name: /東京駅/ }).first().click();
      expect((await details).status()).toBe(200);
      await expect(to).toHaveValue(/東京駅/);
      await page.getByLabel("日期").fill(dayAfterTomorrow());
      await page.getByRole("button", { name: "查询价格" }).click();
      await expect.poll(() => page.url()).toBe(`${host.origin}/booking/`);
      const frame = page.frameLocator('iframe[title="MoveGlobal 用车预订"]');
      await expect(frame.getByText("本预订由 MoveGlobal 提供并收款。")).toBeVisible();
      await expect(frame.getByText("東京駅").first()).toBeVisible();
      await expect(frame.locator(".skeleton, [aria-busy='true']")).toHaveCount(0, { timeout: 15_000 });
      await shot(page, "embed-book-zh-desktop");
      await page.setViewportSize(PHONE);
      await expect(frame.getByText("本预订由 MoveGlobal 提供并收款。")).toBeVisible();
      await shot(page, "embed-book-zh-phone");
    } finally {
      await new Promise((resolve) => host.server.close(resolve));
    }

    for (const scheme of ["light", "dark"] as const) {
      await page.setViewportSize({ width: 720, height: 900 });
      await page.emulateMedia({ colorScheme: scheme });
      await page.setContent(renderMailHtml(SAMPLE_MAIL));
      await shot(page, `mail-${scheme}`);
    }
  });

  test("细节：外观自动照旧（1280 横条、320 卡片）；横条的日期用主色，不再是绿色；手机卡片不横向滚动", async ({ page, request }) => {
    const host = await startHost(request);
    try {
      await page.setViewportSize(DESKTOP);
      await page.goto(`${host.origin}/?lang=zh`);
      await expect.poll(() => layoutOf(page)).toBe("bar");
      const colors = await page.evaluate(() => {
        const root = document.querySelector("#nozomi-booking")?.shadowRoot;
        const date = root?.querySelector(".nzb-date");
        const shell = root?.querySelector(".nzb-shell");
        if (!date || !shell) return null;
        const probe = document.createElement("span");
        probe.style.color = getComputedStyle(shell).getPropertyValue("--nzb-ink");
        shell.append(probe);
        const ink = getComputedStyle(probe).color;
        probe.remove();
        return { date: getComputedStyle(date).color, ink };
      });
      expect(colors).not.toBeNull();
      expect(colors?.date).toBe(colors?.ink);
      expect(colors?.date).toBe("rgb(11, 26, 44)");

      await page.setViewportSize({ width: 320, height: 700 });
      await page.goto(`${host.origin}/?lang=ja`);
      await expect.poll(() => layoutOf(page)).toBe("card");
      expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(0);
    } finally {
      await new Promise((resolve) => host.server.close(resolve));
    }
  });
});
