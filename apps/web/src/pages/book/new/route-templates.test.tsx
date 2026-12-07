/**
 * 预订页「常用线路」（M9E-04，ADR 0116）的组件测试：包车标签列出当前城市已发布的线路（名称按语言、没有用中文），点一条预填上车点、经停点和停留、下车点，
 * 没选时间时填建议出发时间、选过的不改；之后照常询价（请求和手填同样的地点、停留一样，价格就是报价返回的），客人还能改停留。
 * 链接 `?route=`：切到包车、预填、列表是线路的城市；已下线（410）、没找到（404）、代码写法不对（不调接口）、读不出来，各说一句、不预填、不挡页面。
 * 城市没有线路时整块不出现；嵌入预订页（同一份组件）同样能选。接口用测试替身；真实后端由 e2e/site-booking-route-template.spec.ts 覆盖。
 */
import { afterEach, beforeEach, test } from "node:test";
import assert from "node:assert/strict";
import { cleanup, render, screen, waitFor, within } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { BrowserRouter, MemoryRouter } from "react-router";
import { App } from "../../../App.tsx";
import type { SiteCity, SiteConfig, SiteQuote, SiteQuoteResult, SiteRouteTemplate } from "../../../api/site.ts";
import { type ApiCall, apiError, assertAbsent, json, resetBrowser, stubApiWith } from "../../../testing/harness.tsx";
import { EmbedApp } from "../../embed/EmbedApp.tsx";
import { EMBED_FRAME } from "../../embed/EmbedFrame.tsx";
import { PAGE_LANGUAGE } from "../../../embed/widget-core.ts";

const originalMatchMedia = window.matchMedia;
const originalParent = EMBED_FRAME.parent;
const originalBrowser = PAGE_LANGUAGE.browser;
beforeEach(() => {
  window.matchMedia = ((query: string) => ({ matches: query.includes("min-width: 1024px"), media: query, onchange: null, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {}, dispatchEvent: () => false })) as typeof window.matchMedia;
});
afterEach(() => {
  cleanup();
  resetBrowser();
  window.matchMedia = originalMatchMedia;
  EMBED_FRAME.parent = originalParent;
  PAGE_LANGUAGE.browser = originalBrowser;
  history.replaceState(null, "", "/");
});

const SLOW = { timeout: 4000 };
const CITY_ID = "11111111-1111-4111-8111-111111111111";
const OTHER_CITY_ID = "11111111-1111-4111-8111-111111111112";
const city: SiteCity = { id: CITY_ID, code: "CTY-JP-TYO", name: { zh: "东京", ja: "東京", en: "Tokyo" }, timezone: "Asia/Tokyo", country_code: "JP", center: { lat: 35.6895, lng: 139.6917 }, categories: ["airport_transfer", "point_to_point", "charter"] };
const config: SiteConfig = { open: true, currency: "JPY", payments: null, support_phone: null, support_whatsapp: null, address_search: true, page_width: "standard", map_tiles: null };

const TOUR: SiteRouteTemplate = {
  code: "tokyo-day-tour",
  name: { zh: "东京一日游", ja: "東京日帰りツアー" },
  summary: { zh: "浅草、东京塔，一天看完", en: "Asakusa and Tokyo Tower in a day" },
  city_id: CITY_ID,
  pickup: { name: "新宿站", lat: 35.6896, lng: 139.7006 },
  waypoints: [
    { name: "浅草寺", lat: 35.7148, lng: 139.7967, stay_minutes: 60 },
    { name: "东京塔", lat: 35.6586, lng: 139.7454, stay_minutes: 90 },
  ],
  dropoff: { name: "银座", lat: 35.6717, lng: 139.765 },
  suggested_start: "09:30",
};
const NIGHT: SiteRouteTemplate = { ...TOUR, code: "tokyo-night", name: { zh: "东京夜景" }, summary: null, waypoints: [], suggested_start: null };
/** 线路的城市不是默认城市（链接打开时列表跟线路的城市） */
const FAR: SiteRouteTemplate = { ...TOUR, code: "osaka-tour", name: { zh: "大阪一日游" }, city_id: OTHER_CITY_ID, pickup: { name: "大阪站", lat: 34.7025, lng: 135.4959 }, dropoff: { name: "难波", lat: 34.6661, lng: 135.5008 }, waypoints: [{ name: "大阪城", lat: 34.6873, lng: 135.5262, stay_minutes: 120 }] };
const osaka: SiteCity = { ...city, id: OTHER_CITY_ID, code: "CTY-JP-OSA", name: { zh: "大阪" }, center: { lat: 34.6937, lng: 135.5023 } };

function quoteOf(amount: number): SiteQuote {
  return {
    quote_id: "QT203011200000000001",
    expires_at: new Date(Date.now() + 30 * 60_000).toISOString(),
    service_date: "2030-11-20",
    urgent: false,
    includes_area_surcharge: false,
    vehicle_group: { id: "33333333-3333-4333-8333-333333333301", code: "VG-T1", name: { zh: "车型1" }, grade: "economy", seats: 7, sample_models: [], combos: [{ passengers: 6, luggage: 4 }] },
    package: { hours: 8, km: 150 },
    price: { total: { amount: String(amount), currency: "JPY" }, fx: null },
    free_wait_minutes: 0,
    cancel_policy: { category: "charter", level: "economy", tiers: [{ min_hours_before: 24, fee_bp: 0 }, { min_hours_before: 0, fee_bp: 10000 }] },
    available_addons: [],
    itinerary_warnings: null,
  };
}
/** 报价按总停留算（替身）：价格只来自报价，页面不自己算 */
const quoted = (body: Record<string, unknown>): SiteQuoteResult => {
  const stay = ((body["waypoints"] ?? []) as { stay_minutes: number }[]).reduce((sum, stop) => sum + stop.stay_minutes, 0);
  return { currency: "JPY", quotes: [quoteOf(70_000 + stay * 100)], unavailable: [], itinerary_route: { legs: [], drive_minutes: 0, stay_minutes: stay, total_minutes: stay, total_meters: 0 } };
};

type Routes = { list?: (cityId: string) => Response | null; one?: (code: string) => Response | null };
const defaults: Required<Routes> = {
  list: (cityId) => json(200, { items: [TOUR, NIGHT, FAR].filter((route) => route.city_id === cityId) }),
  one: (code) => {
    const found = [TOUR, NIGHT, FAR].find((route) => route.code === code);
    return found === undefined ? apiError(404, "NOT_FOUND", "x") : json(200, found);
  },
};

function stub(routes: Routes = {}, cities: SiteCity[] = [city]): ApiCall[] {
  const { list, one } = { ...defaults, ...routes };
  return stubApiWith((call) => {
    const path = call.url.pathname;
    if (path === "/site/v1/config") return json(200, config);
    if (path === "/site/v1/cities") return json(200, { items: cities });
    if (path === "/site/v1/route-templates") return list(call.url.searchParams.get("city_id") ?? "");
    if (path.startsWith("/site/v1/route-templates/")) return one(decodeURIComponent(path.slice("/site/v1/route-templates/".length)));
    if (path === "/site/v1/places/autocomplete") return json(200, { available: true, items: [] });
    if (path === "/site/v1/charter-packages") {
      const lat = Number((call.url.searchParams.get("pickup") ?? "").split(",")[0]);
      const at = lat < 35 ? osaka : city;
      return json(200, { city: { id: at.id, code: at.code, name: at.name, timezone: at.timezone }, items: [{ hours: 8 }] });
    }
    if (path === "/site/v1/itinerary-legs") return json(200, { available: false, legs: null });
    if (path === "/site/v1/fx/reference") return json(200, { available: false, from: "JPY", to: call.url.searchParams.get("to"), rate: null, as_of: null, reason: "NO_RATE" });
    if (call.method === "POST" && path === "/site/v1/quotes") return json(200, quoted(call.body as Record<string, unknown>));
    if (call.method === "POST" && path === "/site/v1/charter/order-suggestion") return json(200, { suggestion: null, reason: "NOT_ENOUGH_STOPS" });
    return null;
  });
}

function open(at: string, routes: Routes = {}, cities?: SiteCity[]): ApiCall[] {
  const calls = stub(routes, cities);
  render(
    <MemoryRouter initialEntries={[at]}>
      <App />
    </MemoryRouter>,
  );
  return calls;
}

const quoteBodies = (calls: ApiCall[]): Record<string, unknown>[] => calls.filter((call) => call.method === "POST" && call.path === "/site/v1/quotes").map((call) => call.body as Record<string, unknown>);
const value = (label: string | RegExp): string => (screen.getByRole("combobox", { name: label }) as HTMLInputElement).value;
const stops = (): string[] => screen.getAllByRole("combobox", { name: /^经停点 \d+$/ }).map((box) => (box as HTMLInputElement).value);
const stays = (): string[] => screen.getAllByLabelText(/^经停点 \d+ 停留时长/).map((select) => (select as HTMLSelectElement).value);
const routesSection = () => screen.getByRole("region", { name: "常用线路" });

test("包车标签列出当前城市已发布的线路：名称、简介、经停点个数、共停留、建议出发时间；区间标签不列", async () => {
  const calls = open("/book");
  await screen.findByRole("radio", { name: "包车" }, SLOW);
  assertAbsent(screen.queryByRole("region", { name: "常用线路" }));
  await userEvent.setup().click(screen.getByRole("radio", { name: "包车" }));
  const section = await screen.findByRole("region", { name: "常用线路" }, SLOW);
  const items = within(section).getAllByRole("listitem");
  assert.equal(items.length, 2);
  assert.match(items[0]?.textContent ?? "", /东京一日游.*浅草、东京塔，一天看完.*2 个经停点 · 共停留 2 小时 30 分 · 建议 09:30 出发/);
  assert.match(items[1]?.textContent ?? "", /东京夜景不经停/);
  assert.ok(within(section).getByRole("button", { name: "用这条线路：东京一日游" }));
  assert.deepEqual(
    calls.filter((call) => call.path.startsWith("/site/v1/route-templates")).map((call) => call.path),
    [`/site/v1/route-templates?city_id=${CITY_ID}`],
    "只读一次本城市的线路",
  );
  assert.equal(quoteBodies(calls).length, 0, "列线路不询价");
});

test("点一条线路：预填上车点、经停点和停留、下车点，没选时间时填建议出发时间；照常询价（按行程、和手填同样的地点停留），价格就是报价的；改停留重新询价", async () => {
  const user = userEvent.setup();
  const calls = open("/book?mode=charter&date=2030-11-20");
  const section = await screen.findByRole("region", { name: "常用线路" }, SLOW);
  assert.equal((screen.getByLabelText("上车时间（当地）") as HTMLInputElement).value, "");
  await user.click(within(section).getByRole("button", { name: "用这条线路：东京一日游" }));
  assert.equal(value("上车地点"), "新宿站");
  assert.equal(value("下车地点"), "银座");
  assert.deepEqual(stops(), ["浅草寺", "东京塔"]);
  assert.deepEqual(stays(), ["60", "90"]);
  assert.equal((screen.getByLabelText("上车时间（当地）") as HTMLInputElement).value, "09:30");
  assert.ok(await screen.findByText("已按「东京一日游」填好行程，可以继续修改，价格照常计算。"));
  await waitFor(() => assert.ok(quoteBodies(calls).length > 0), SLOW);
  assert.deepEqual(quoteBodies(calls).at(-1), {
    category: "charter",
    pickup: { lat: 35.6896, lng: 139.7006 },
    dropoff: { lat: 35.6717, lng: 139.765 },
    itinerary_pricing: true,
    waypoints: [
      { name: "浅草寺", lat: 35.7148, lng: 139.7967, stay_minutes: 60 },
      { name: "东京塔", lat: 35.6586, lng: 139.7454, stay_minutes: 90 },
    ],
    service_local: "2030-11-20T09:30",
    passengers: 2,
    luggage: 2,
  });
  await user.click(screen.getByRole("button", { name: "下一步：选择车型" }));
  const card = (await screen.findByRole("heading", { name: "车型1" }, SLOW)).closest("li") as HTMLElement;
  assert.match(card.textContent ?? "", /85,000 JPY/, "价格就是报价返回的（替身：70,000 + 停留 150 分钟 × 100）");

  // 客人还能改：第 2 个经停点停留改成 3 小时，重新询价
  await user.click(screen.getByRole("button", { name: "上一步" }));
  await user.selectOptions(screen.getByLabelText(/^经停点 2 停留时长/), "180");
  await waitFor(() => assert.deepEqual((quoteBodies(calls).at(-1)?.["waypoints"] as { stay_minutes: number }[]).map((stop) => stop.stay_minutes), [60, 180]), SLOW);
});

test("客人已经选了时间：选线路不改时间；再选另一条线路，地点、经停点整组换掉", async () => {
  const user = userEvent.setup();
  open("/book?mode=charter&date=2030-11-20&time=08:00");
  const section = await screen.findByRole("region", { name: "常用线路" }, SLOW);
  await user.click(within(section).getByRole("button", { name: "用这条线路：东京一日游" }));
  assert.equal((screen.getByLabelText("上车时间（当地）") as HTMLInputElement).value, "08:00");
  await user.click(within(routesSection()).getByRole("button", { name: "用这条线路：东京夜景" }));
  assert.equal(screen.queryAllByRole("combobox", { name: /^经停点 \d+$/ }).length, 0);
  assert.equal(value("上车地点"), "新宿站");
});

test("链接 ?route=：一打开就切到包车、预填线路（停在第 1 步）；列表是线路的城市", async () => {
  const calls = open("/book?route=osaka-tour&date=2030-11-20", {}, [city, osaka]);
  await waitFor(() => assert.equal(value("上车地点"), "大阪站"), SLOW);
  assert.equal((screen.getByRole("radio", { name: "包车" }) as HTMLInputElement).checked, true);
  assert.deepEqual(stops(), ["大阪城"]);
  assert.deepEqual(stays(), ["120"]);
  assert.equal(value("下车地点"), "难波");
  assert.equal((screen.getByLabelText("上车时间（当地）") as HTMLInputElement).value, "09:30");
  const section = await screen.findByRole("region", { name: "常用线路" }, SLOW);
  assert.deepEqual(within(section).getAllByRole("listitem").map((item) => item.querySelector(".route-templates__name")?.textContent), ["大阪一日游"]);
  assert.ok(calls.some((call) => call.path === "/site/v1/route-templates/osaka-tour"));
  assert.ok(screen.getByRole("heading", { name: "您的行程" }));
});

test("链接里的线路已下线（410）：说「这条线路已下线」，不预填，页面照常能填", async () => {
  open("/book?route=tokyo-day-tour", { one: () => apiError(410, "ROUTE_TEMPLATE_ARCHIVED", "这条线路已下线") });
  const alert = await screen.findByText("这条线路已下线。请选其他线路，或自己填写行程。", {}, SLOW);
  assert.ok(alert.closest('[role="alert"]'));
  assert.equal(value("上车地点"), "");
  assert.equal(screen.queryAllByRole("combobox", { name: /^经停点 \d+$/ }).length, 0);
  // 不挡：别的线路照样能选
  await userEvent.setup().click(within(await screen.findByRole("region", { name: "常用线路" }, SLOW)).getByRole("button", { name: "用这条线路：东京一日游" }));
  assert.equal(value("上车地点"), "新宿站");
});

test("链接里的线路没找到（404）、代码写法不对（不调接口）、读不出来（网络）：各说一句，不预填", async () => {
  const notFound = "没有找到这条线路，请检查链接是否完整；也可以选其他线路，或自己填写行程。";
  open("/book?route=no-such-route");
  await screen.findByText(notFound, {}, SLOW);
  assert.equal(value("上车地点"), "");
  cleanup();

  const calls = open("/book?route=Bad_Code!");
  await screen.findByText(notFound, {}, SLOW);
  await screen.findByRole("region", { name: "常用线路" }, SLOW);
  assert.equal(calls.filter((call) => call.path.startsWith("/site/v1/route-templates/")).length, 0, "写法不对不调接口");
  cleanup();

  open("/book?route=tokyo-day-tour", { one: () => null });
  await screen.findByText("线路暂时没有读出来，请稍后刷新页面重试；也可以自己填写行程。", {}, SLOW);
  assert.equal(value("上车地点"), "");
  assert.ok(screen.getByRole("button", { name: "下一步：选择车型" }));
});

test("城市没有已发布的线路、线路列表读不出来：整块不出现，不报错", async () => {
  open("/book?mode=charter", { list: () => json(200, { items: [] }) });
  await screen.findByRole("button", { name: "下一步：选择车型" }, SLOW);
  await new Promise((resolve) => setTimeout(resolve, 50));
  assertAbsent(screen.queryByRole("region", { name: "常用线路" }));
  cleanup();
  open("/book?mode=charter", { list: () => apiError(500, "INTERNAL", "x") });
  await screen.findByRole("button", { name: "下一步：选择车型" }, SLOW);
  await new Promise((resolve) => setTimeout(resolve, 50));
  assertAbsent(screen.queryByRole("region", { name: "常用线路" }));
  assertAbsent(screen.queryByText(/线路/));
});

test("日文、英文：线路名称、简介按界面语言取，没有这种语言用中文（标 lang）；固定文案是那种语言", async () => {
  open("/book?mode=charter&lang=ja");
  const section = await screen.findByRole("region", { name: "定番ルート" }, SLOW);
  const [tour, night] = within(section).getAllByRole("listitem");
  const tourName = tour?.querySelector(".route-templates__name");
  assert.equal(tourName?.textContent, "東京日帰りツアー");
  assert.equal(tourName?.getAttribute("lang"), "ja");
  assert.match(tour?.textContent ?? "", /経由地 2 か所 · 合計滞在 2 時間 30 分 · おすすめ出発時刻 09:30/);
  // 简介没有日文：用中文
  const summary = within(tour as HTMLElement).getByText("浅草、东京塔，一天看完");
  assert.equal(summary.getAttribute("lang"), "zh-Hans");
  const nightName = night?.querySelector(".route-templates__name");
  assert.equal(nightName?.textContent, "东京夜景");
  assert.equal(nightName?.getAttribute("lang"), "zh-Hans");
  await userEvent.setup().click(within(section).getByRole("button", { name: "このルートを使う：東京日帰りツアー" }));
  assert.ok(await screen.findByText("「東京日帰りツアー」の行程を入力しました。引き続き変更でき、料金は通常どおり計算します。"));
  cleanup();

  open("/book?mode=charter&lang=en");
  const english = await screen.findByRole("region", { name: "Popular routes" }, SLOW);
  assert.ok(within(english).getByText("Asakusa and Tokyo Tower in a day"));
  assert.ok(within(english).getByRole("button", { name: "Use this route: 东京一日游" }));
  cleanup();

  open("/book?route=tokyo-night&lang=en", { one: () => apiError(410, "ROUTE_TEMPLATE_ARCHIVED", "x") });
  assert.ok(await screen.findByText("This route is no longer available. Choose another route or enter your itinerary yourself.", {}, SLOW));
});

test("嵌入预订页（同一份组件）：包车草稿打开后（停在第 1 步）同样列出线路，点一条预填", async () => {
  const DRAFT = "D".repeat(43);
  const HOST = "https://partner.example";
  EMBED_FRAME.parent = () => ({ postMessage: () => undefined }) as unknown as Window;
  PAGE_LANGUAGE.browser = () => [];
  const draftBody = { v: 1, tab: "charter", service_local: "2030-11-20T10:00", pickup: { name: "京王广场酒店", lat: 35.6905, lng: 139.6948 }, dropoff: { name: "东京站", lat: 35.6812, lng: 139.7671 }, waypoints: [], package_hours: null, passengers: 2, luggage: 1, lang: "zh" };
  const routes = stub();
  const respond = globalThis.fetch;
  globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => (String(input).startsWith(`/site/v1/booking-drafts/${DRAFT}`) ? json(200, { draft: draftBody, expires_at: "2030-11-20T00:00:00Z", source_matches: true }) : respond(input, init))) as typeof fetch;
  history.replaceState(null, "", `/embed/book?draft=${DRAFT}&key=nze_${"A".repeat(32)}&host=${encodeURIComponent(HOST)}&lang=zh#ch=${"0".repeat(32)}`);
  render(
    <BrowserRouter>
      <EmbedApp />
    </BrowserRouter>,
  );
  const section = await screen.findByRole("region", { name: "常用线路" }, SLOW);
  await waitFor(() => assert.equal(value("上车地点"), "京王广场酒店"), SLOW);
  await userEvent.setup().click(within(section).getByRole("button", { name: "用这条线路：东京一日游" }));
  assert.equal(value("上车地点"), "新宿站");
  assert.deepEqual(stops(), ["浅草寺", "东京塔"]);
  assert.equal((screen.getByLabelText("上车时间（当地）") as HTMLInputElement).value, "10:00", "草稿带了时间：不改");
  assert.ok(routes.some((call) => call.path === `/site/v1/route-templates?city_id=${CITY_ID}`));
});
