/**
 * 端到端：常用线路预填预订页（M9E-04，ADR 0116；需求 03 R21「价格和客人手填同样的地点、停留一样」）。
 * 真实浏览器 → 前端 → 真实 API（`/platform/v1`、`/site/v1`）→ 真实 PostgreSQL，不改应答。城市、区域、包车商品见 charter-support.ts，另上架 4 小时（40,000，含 80 公里）、
 * 10 小时（90,000，含 200 公里）两档；本用例在商品区域里建一个车站当经停点。这个 API 没配谷歌路线，两段路线预先写进路线缓存（同 site-booking-package-upgrade.spec.ts），用例结束删掉。
 *
 * 流程：平台经接口建一条已发布的线路（上车点 → 车站停 1 小时 → 下车点，建议 10:00 出发）→ 打开 `/book?route=<代码>`：切到包车、预填地点和停留、时间 10:00，
 * 「常用线路」列出这条 → 亮暗 axe、400 宽不横向滚动 → 停留改成 5 小时 → 报价（服务器自动选 8 小时）→
 * 另开一页手填同样的上下车点、经停点和停留 → 报价相同（R21）→ 平台把线路下线 → 再打开链接说「这条线路已下线」、不预填。
 */
import { type Page, type Route, expect, test } from "@playwright/test";
import { type LatLng, routeCacheKey } from "@nozomi/domain";
import { withPlatformTx } from "../../api/src/db/context.ts";
import { createPool } from "../../api/src/db/pool.ts";
import { E2E_WEB_STRIPE_PORT } from "../playwright.config.ts";
import { tomorrowInTokyo } from "./book-new-support.ts";
import { expectAccessible } from "./catalog.ts";
import { charterWorld, linkPoint } from "./charter-support.ts";
import { platformAdminHeaders, randomLetters } from "./support.ts";

const SITE = `http://127.0.0.1:${E2E_WEB_STRIPE_PORT}`;

async function asPlatform<T>(run: (query: (text: string, values: unknown[]) => Promise<unknown>) => Promise<T>): Promise<T> {
  const url = process.env["E2E_DATABASE_URL"];
  if (!url) throw new Error("global-setup 没有交出本次运行的数据库连接串");
  const pool = createPool(url, { max: 1 });
  try {
    return await withPlatformTx(pool, (tx) => run((text, values) => tx.query(text, values)));
  } finally {
    await pool.end();
  }
}

/** 本用例写进路线缓存的键（结束时删掉） */
const seeded: string[] = [];
test.afterAll(async () => {
  if (seeded.length > 0) await asPlatform((query) => query("delete from route_estimates where cache_key = any($1::text[])", [seeded]));
});
async function seedLeg(from: LatLng, to: LatLng): Promise<void> {
  const key = routeCacheKey(from, to);
  seeded.push(key.key);
  await asPlatform((query) => query("insert into route_estimates (cache_key, distance_meters, duration_seconds, fetched_at, expires_at) values ($1, 6800, 1080, now(), now() + interval '7 days') on conflict (cache_key) do update set failure_code = null, distance_meters = 6800, duration_seconds = 1080, expires_at = excluded.expires_at", [key.key]));
}

async function expectBothThemes(page: Page, what: string): Promise<void> {
  for (const scheme of ["light", "dark"] as const) {
    await page.emulateMedia({ colorScheme: scheme });
    await expectAccessible(page, `${what}（${scheme === "light" ? "亮色" : "暗色"}）`);
  }
  await page.emulateMedia({ colorScheme: "light" });
}

/** 400 宽不横向滚动（量完回到原来的宽度） */
async function expectNoOverflowAt400(page: Page, what: string): Promise<void> {
  const viewport = page.viewportSize() ?? { width: 1280, height: 900 };
  await page.setViewportSize({ width: 400, height: 844 });
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  expect(overflow, `${what}：400px 宽横向溢出`).toBe(0);
  await page.setViewportSize(viewport);
}

/** 记下浏览器发出的包车询价（照常转给真实后端） */
async function recordQuotes(page: Page): Promise<Record<string, unknown>[]> {
  const bodies: Record<string, unknown>[] = [];
  await page.route(`${SITE}/site/v1/quotes`, async (route: Route) => {
    bodies.push(route.request().postDataJSON() as Record<string, unknown>);
    return route.continue();
  });
  return bodies;
}

/** 询价里决定价格的部分：上下车点、经停点和停留、时间、人数（地点名称、来源这些不影响价格） */
const priced = (body: Record<string, unknown> | undefined) => ({
  pickup: body?.["pickup"],
  dropoff: body?.["dropoff"],
  waypoints: ((body?.["waypoints"] ?? []) as { lat: number; lng: number; stay_minutes: number }[]).map(({ lat, lng, stay_minutes }) => ({ lat, lng, stay_minutes })),
  itinerary_pricing: body?.["itinerary_pricing"],
  package_hours: body?.["package_hours"],
  service_local: body?.["service_local"],
  passengers: body?.["passengers"],
  luggage: body?.["luggage"],
});

test("常用线路：链接打开预填 → 改停留 → 报价和手填同样的地点、停留一样（R21）；下线后链接说「这条线路已下线」；亮暗 axe、400 宽不横向滚动", async ({ page, request }) => {
  test.setTimeout(180_000);
  const trip = await charterWorld(request, { packages: [{ hours: 4, price: 40_000, km: 80 }, { hours: 10, price: 90_000, km: 200 }] });
  const admin = await platformAdminHeaders(request);
  const tag = randomLetters(4);
  const stopName = `景点${tag}`;
  const stopAt = { lat: Number((trip.center.lat + 0.02).toFixed(6)), lng: Number((trip.center.lng - 0.01).toFixed(6)) };
  const made = await request.post("/platform/v1/master/places", { headers: admin, data: { type: "station", code: `STN-JP-${randomLetters(6)}`, city_id: trip.cityId, category: "rail", name: { zh: stopName }, location: stopAt } });
  expect(made.status(), await made.text()).toBe(201);
  await seedLeg(trip.pickup, stopAt);
  await seedLeg(stopAt, trip.nearby);

  // 平台建一条已发布的线路（不带价格）
  const code = `e2e-tour-${randomLetters(6).toLowerCase()}`;
  const routeName = `一日游${tag}`;
  const content = {
    name: { zh: routeName },
    summary: { zh: "上车酒店出发，景点停留，市内下车" },
    city_id: trip.cityId,
    pickup: { name: "上车酒店", ...trip.pickup },
    waypoints: [{ name: stopName, ...stopAt, stay_minutes: 60 }],
    dropoff: { name: "市内下车点", ...trip.nearby },
    suggested_start: "10:00",
    sort_order: 0,
    status: "published",
  };
  const created = await request.post("/platform/v1/route-templates", { headers: admin, data: { code, ...content } });
  expect(created.status(), await created.text()).toBe(201);
  const template = (await created.json()) as { id: string; version: number };

  const date = tomorrowInTokyo();
  await page.setExtraHTTPHeaders({ "x-forwarded-for": `192.0.2.${1 + Math.floor(Math.random() * 250)}` });
  const fromRoute = await recordQuotes(page);
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto(`${SITE}/book?route=${code}&date=${date}`);

  await expect(page.getByRole("combobox", { name: "上车地点" })).toHaveValue("上车酒店");
  // 包车（有包车才有的「添加经停点」；测试库里的城市只开包车时页面不显示标签）
  await expect(page.getByRole("button", { name: "添加经停点" })).toBeVisible();
  await expect(page.getByRole("combobox", { name: "经停点 1", exact: true })).toHaveValue(stopName);
  const stay = page.getByLabel("经停点 1 停留时长");
  await expect(stay).toHaveValue("60");
  await expect(page.getByRole("combobox", { name: "下车地点" })).toHaveValue("市内下车点");
  await expect(page.getByLabel("上车时间（当地）")).toHaveValue("10:00");
  await expect(page.getByRole("status").filter({ hasText: `已按「${routeName}」填好行程` })).toBeVisible();
  const routes = page.getByRole("region", { name: "常用线路" });
  await expect(routes.getByRole("button", { name: `用这条线路：${routeName}` })).toBeVisible();
  await expect(routes).toContainText("1 个经停点 · 共停留 1 小时 · 建议 10:00 出发");
  await expectBothThemes(page, "新预订页包车第 1 步（常用线路预填）");
  await expectNoOverflowAt400(page, "新预订页包车第 1 步（常用线路预填）");

  // 客人改停留：1 小时 → 5 小时（预计 5 小时 36 分，服务器自动选 8 小时）
  await stay.selectOption("300");
  await expect.poll(() => (fromRoute.at(-1)?.["waypoints"] as { stay_minutes: number }[] | undefined)?.[0]?.stay_minutes).toBe(300);
  await page.getByRole("button", { name: "下一步：选择车型" }).click();
  const card = page.getByRole("listitem").filter({ has: page.getByRole("heading", { name: trip.groupName }) });
  await expect(card).toContainText("77,000 JPY");
  const routePrice = (await card.textContent())?.match(/[\d,]+ JPY/)?.[0];
  expect(fromRoute.at(-1)).toMatchObject({ category: "charter", itinerary_pricing: true, service_local: `${date}T10:00` });

  // 手填同样的上下车点、经停点和停留：报价一样（R21）
  const hand = await page.context().newPage();
  await hand.setExtraHTTPHeaders({ "x-forwarded-for": `192.0.2.${1 + Math.floor(Math.random() * 250)}` });
  const byHand = await recordQuotes(hand);
  await hand.setViewportSize({ width: 1280, height: 900 });
  await hand.goto(`${SITE}/book?mode=charter&${linkPoint("from", trip.pickup, "上车酒店")}&${linkPoint("to", trip.nearby, "市内下车点")}&date=${date}&time=10:00`);
  await hand.getByRole("button", { name: "添加经停点" }).click();
  const box = hand.getByRole("combobox", { name: "经停点 1", exact: true });
  await box.fill(stopName);
  await hand.getByRole("listbox", { name: "经停点 1的候选" }).getByRole("option", { name: new RegExp(stopName) }).click();
  await expect(box).toHaveValue(stopName);
  await hand.getByLabel("经停点 1 停留时长").selectOption("300");
  await expect.poll(() => (byHand.at(-1)?.["waypoints"] as { stay_minutes: number }[] | undefined)?.[0]?.stay_minutes).toBe(300);
  await hand.getByRole("button", { name: "下一步：选择车型" }).click();
  const handCard = hand.getByRole("listitem").filter({ has: hand.getByRole("heading", { name: trip.groupName }) });
  await expect(handCard).toContainText("JPY");
  expect((await handCard.textContent())?.match(/[\d,]+ JPY/)?.[0], "手填的报价和线路预填的一样").toBe(routePrice);
  expect(priced(byHand.at(-1)), "决定价格的询价内容一样").toEqual(priced(fromRoute.at(-1)));
  await hand.close();

  // 平台下线这条线路：再打开链接说「这条线路已下线」，不预填，页面照常能填
  const archived = await request.patch(`/platform/v1/route-templates/${template.id}`, { headers: { ...admin, "if-match": `"${template.version}"` }, data: { ...content, status: "archived" } });
  expect(archived.status(), await archived.text()).toBe(200);
  await page.goto(`${SITE}/book?route=${code}&date=${date}`);
  await expect(page.getByRole("alert").filter({ hasText: "这条线路已下线" })).toBeVisible();
  await expect(page.getByRole("combobox", { name: "上车地点" })).toHaveValue("");
  await expect(page.getByRole("button", { name: "添加经停点" })).toBeVisible();
});
