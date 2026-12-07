/**
 * 预订页 `/book` 的日文、英文（M11-04，ADR 0113）：`?lang=ja` / `?lang=en` 走完四步，顶栏、步骤名、地址框、车型标识、按钮、
 * 取消政策都是那种语言；城市、机场、车型组名按语言取（桩数据给了三语），页面上不剩中文。
 * 提交订单时请求体带页面语言 `lang`（M11-04，ADR 0113 第 5 节：订单记下它，客人邮件按它发）。
 * 接口用测试替身（浏览器只连 /site/v1）；中文页面由 book-new.test.tsx 覆盖。
 */
import { afterEach, test } from "node:test";
import assert from "node:assert/strict";
import { cleanup, render, screen, waitFor, within } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { MemoryRouter } from "react-router";
import { App } from "../../../App.tsx";
import type { SiteByPointsResult, SiteCity, SiteConfig, SiteQuote } from "../../../api/site.ts";
import { type ApiCall, apiError, assertAbsent, json, resetBrowser, stubApiWith } from "../../../testing/harness.tsx";

const originalMatchMedia = window.matchMedia;
afterEach(() => {
  cleanup();
  resetBrowser();
  window.matchMedia = originalMatchMedia;
});

/** 电脑宽度（≥ 1024px）。 */
function wideScreen(): void {
  window.matchMedia = ((query: string) => ({ matches: query.includes("min-width: 1024px"), media: query, onchange: null, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {}, dispatchEvent: () => false })) as typeof window.matchMedia;
}

const SLOW = { timeout: 3000 };
/** 简体中文才用的字（日文不用）：页面上出现就是漏了没翻 */
const SIMPLIFIED_ONLY = /[车订们这说请时钟经计约价费预选择长个为务门览没达乘线机场换题统]/;
const HAN = /[一-鿿]/;
const CITY_ID = "11111111-1111-4111-8111-111111111111";
const AIRPORT_ID = "22222222-2222-4222-8222-222222222222";
const CITY_NAME = { zh: "东京", ja: "東京", en: "Tokyo" };
const AIRPORT_NAME = { zh: "成田国际机场", ja: "成田国際空港", en: "Narita International Airport" };
const GROUP_NAME = { zh: "经济7座", ja: "エコノミー7人乗り", en: "Economy 7-seater" };
const city: SiteCity = { id: CITY_ID, code: "CTY-JP-TYO", name: CITY_NAME, timezone: "Asia/Tokyo", country_code: "JP", center: { lat: 35.6895, lng: 139.6917 }, categories: ["airport_transfer", "point_to_point", "charter"] };
const config: SiteConfig = { open: true, currency: "JPY", payments: null, support_phone: "+81 3-1234-5678", support_whatsapp: null, address_search: true, page_width: "standard", map_tiles: null };

const quote: SiteQuote = {
  quote_id: "QT203011200000000001",
  expires_at: new Date(Date.now() + 30 * 60_000).toISOString(),
  service_date: "2030-11-20",
  urgent: false,
  includes_area_surcharge: false,
  vehicle_group: { id: "33333333-3333-4333-8333-333333333301", code: "VG-T1", name: GROUP_NAME, grade: "economy", seats: 7, sample_models: [{ zh: "丰田诺亚", ja: "トヨタ・ノア", en: "Toyota Noah" }, { en: "Toyota Voxy" }], combos: [{ passengers: 6, luggage: 4 }] },
  package: null,
  price: { total: { amount: "19000", currency: "JPY" }, fx: null },
  free_wait_minutes: 60,
  cancel_policy: { category: "airport_transfer", level: "economy", tiers: [{ min_hours_before: 24, fee_bp: 0 }, { min_hours_before: 0, fee_bp: 10000 }] },
  available_addons: [],
  itinerary_warnings: null,
};

const result: SiteByPointsResult = {
  trip_type: "pickup",
  airport: { id: AIRPORT_ID, code: "NRT", name: AIRPORT_NAME, matched_by: "kind", distance_meters: 0, flight_scope: "international" },
  fallback_category: null,
  city: { id: CITY_ID, code: "CTY-JP-TYO", name: CITY_NAME, timezone: "Asia/Tokyo" },
  currency: "JPY",
  quotes: [quote],
  unavailable: [],
  expires_at: null,
  route: null,
};

const TOKEN = `nzo_${"a".repeat(43)}`;

function open(at: string): ApiCall[] {
  wideScreen();
  const calls = stubApiWith((call) => {
    const path = call.url.pathname;
    if (path === "/site/v1/config") return json(200, config);
    if (path === "/site/v1/cities") return json(200, { items: [city] });
    if (path === "/site/v1/places/by-code") return call.url.searchParams.get("code") === "NRT" ? json(200, { id: AIRPORT_ID, type: "airport", code: "NRT", name: AIRPORT_NAME, address: null, location: { lat: 35.772, lng: 140.3929 } }) : apiError(404, "PLACE_NOT_FOUND", "x");
    if (path === "/site/v1/places/autocomplete") return json(200, { available: true, items: [] });
    if (call.method === "POST" && path === "/site/v1/quotes/by-points") return json(200, result);
    if (path === "/site/v1/fx/reference") return json(200, { available: false, from: "JPY", to: call.url.searchParams.get("to"), rate: null, as_of: null, reason: "NO_RATE" });
    if (path === "/site/v1/charter-packages") return json(200, { city: { id: CITY_ID, code: city.code, name: CITY_NAME, timezone: city.timezone }, items: [{ hours: 8 }] });
    if (call.method === "POST" && path === "/site/v1/orders") return json(201, { order: {}, timeline: [], names: {}, payment: null, link: { token: TOKEN, expires_at: "2030-12-01T00:00:00.000Z" } });
    if (call.method === "GET" && path === "/site/v1/order") return json(503, { error: { code: "SERVICE_UNAVAILABLE", message: "x" } });
    return null;
  });
  render(
    <MemoryRouter initialEntries={[at]}>
      <App />
    </MemoryRouter>,
  );
  return calls;
}

const LINK = "from=NRT&to=35.6905,139.6948&to_name=Keio%20Plaza%20Hotel&date=2030-11-20&time=14:30";

/** 页面上剩下的文字（含读屏说明、占位文字、标题）里有没有中文 */
function assertNoChinese(pattern: RegExp, where: string): void {
  const attributes = [...document.body.querySelectorAll("[aria-label], [placeholder], [title], [alt]")].flatMap((element) => ["aria-label", "placeholder", "title", "alt"].map((name) => element.getAttribute(name) ?? ""));
  const text = [document.title, document.body.textContent ?? "", ...attributes].join("\n");
  const found = text.match(new RegExp(`.{0,20}${pattern.source}.{0,20}`, "u"));
  assert.equal(found, null, `${where}：${found?.[0] ?? ""}`);
}

interface Copy {
  lang: "ja" | "en";
  nonChinese: RegExp;
  nav: string;
  steps: readonly string[];
  tabs: readonly string[];
  from: string;
  to: string;
  vehicle: string;
  labels: readonly string[];
  /** 代表车型按语言取（M11-05） */
  representative: string;
  choose: RegExp;
  nextContact: string;
  rider: string;
  email: string;
  phone: string;
  flightNo: string;
  international: RegExp;
  nextReview: string;
  review: string;
  cancel: string;
  title: string;
  consent: RegExp;
  goPay: string;
}

const COPIES: readonly Copy[] = [
  {
    lang: "ja",
    nonChinese: SIMPLIFIED_ONLY,
    nav: "予約の確認",
    steps: ["行程", "車種と料金", "乗客情報", "確認とお支払い"],
    tabs: ["地点間送迎", "貸切"],
    from: "出発地",
    to: "目的地",
    vehicle: GROUP_NAME.ja,
    labels: ["代表車種", "同等クラスの車種", "最大乗車人数", "最大荷物数"],
    representative: "トヨタ・ノア",
    choose: /^選択する/,
    nextContact: "次へ：乗客情報を入力",
    rider: "ご乗車の方のお名前",
    email: "メールアドレス",
    phone: "携帯電話番号（国番号を含む）",
    flightNo: "便名",
    international: /^国際線/,
    nextReview: "次へ：ご予約内容の確認",
    review: "ご予約内容の確認",
    cancel: "ご利用の 24 時間以上前のキャンセル：無料 / ご利用前 24 時間以内のキャンセル：全額",
    title: "配車を予約 · MoveGlobal 配車",
    consent: /^今回のお支払いに使うカードを保存し/,
    goPay: "お支払いへ →",
  },
  {
    lang: "en",
    nonChinese: HAN,
    nav: "Look up your order",
    steps: ["Trip", "Vehicle & price", "Passenger details", "Review & pay"],
    tabs: ["Point-to-point", "Charter"],
    from: "Origin",
    to: "Destination",
    vehicle: GROUP_NAME.en,
    labels: ["e.g.", "Similar models", "Max passengers", "Max luggage"],
    representative: "Toyota Noah",
    choose: /^Select/,
    nextContact: "Next: Enter passenger details",
    rider: "Passenger name",
    email: "Email",
    phone: "Mobile number (with country code)",
    flightNo: "Flight number",
    international: /^International flight/,
    nextReview: "Next: Review your order",
    review: "Review your order",
    cancel: "Cancel 24+ hours before pickup: free; Cancel within 24 hours of pickup: full fare charged",
    title: "Book a ride · MoveGlobal",
    consent: /^I agree to save the card/,
    goPay: "Go to payment →",
  },
];

for (const copy of COPIES) {
  test(`?lang=${copy.lang} 第 1 步：顶栏、步骤名、标签、地址框都是这种语言，没有中文`, async () => {
    open(`/book?lang=${copy.lang}`);
    const from = await screen.findByRole("combobox", { name: copy.from }, SLOW);
    assert.ok(from);
    assert.ok(screen.getByRole("combobox", { name: copy.to }));
    assert.ok(screen.getAllByRole("link", { name: copy.nav }).length >= 1);
    const steps = screen.getByRole("list", { name: copy.lang === "ja" ? "予約の手順" : "Booking steps" });
    for (const name of copy.steps) assert.ok(within(steps).getByText(name), name);
    for (const name of copy.tabs) assert.ok(screen.getByRole("radio", { name }), name);
    assert.equal(document.title, copy.title);
    assertAbsent(screen.queryByText("区间"));
    assertNoChinese(copy.nonChinese, "第 1 步");
  });

  test(`?lang=${copy.lang} 走到第 4 步：车型标识、按钮、城市和机场名、取消政策都是这种语言，没有中文；提交订单时请求体带 lang: "${copy.lang}"`, async () => {
    const calls = open(`/book?lang=${copy.lang}&${LINK}`);
    const actor = userEvent.setup();
    const heading = await screen.findByRole("heading", { name: copy.vehicle }, SLOW);
    const card = heading.closest("li") as HTMLElement;
    for (const label of copy.labels) assert.ok(within(card).getByText(label), label);
    const representative = within(card).getByText(copy.labels[0] ?? "", { selector: "dt" }).nextElementSibling;
    assert.equal(representative?.textContent, copy.representative, "代表车型按语言取（M11-05）");
    assert.equal(representative?.getAttribute("lang"), copy.lang, "按取到的语言标 lang");
    assertNoChinese(copy.nonChinese, "第 2 步");

    await actor.click(within(card).getByRole("button", { name: copy.choose }));
    await actor.click(screen.getByRole("button", { name: copy.nextContact }));
    await actor.type(await screen.findByLabelText(copy.rider), "Taro Yamada");
    await actor.type(screen.getByLabelText(copy.email), "guest@example.com");
    await actor.type(screen.getByLabelText(copy.phone), "+81 90 1234 5678");
    await actor.type(screen.getByLabelText(copy.flightNo), "NH211");
    await actor.click(screen.getByRole("radio", { name: copy.international }));
    assertNoChinese(copy.nonChinese, "第 3 步");

    await actor.click(screen.getByRole("button", { name: copy.nextReview }));
    const review = await screen.findByRole("region", { name: copy.review });
    assert.ok(within(review).getByText(copy.cancel));
    assert.ok(within(review).getAllByText(AIRPORT_NAME[copy.lang]).length >= 1, "机场名按语言");
    assert.ok(within(review).getAllByText(copy.vehicle).length >= 1, "车型组名按语言");
    assertNoChinese(copy.nonChinese, "第 4 步");

    await actor.click(screen.getByRole("checkbox", { name: copy.consent }));
    await actor.click(screen.getByRole("button", { name: copy.goPay }));
    await waitFor(() => assert.equal(calls.filter((call) => call.method === "POST" && call.path === "/site/v1/orders").length, 1));
    const order = calls.find((call) => call.method === "POST" && call.path === "/site/v1/orders");
    assert.equal((order?.body as { lang?: string }).lang, copy.lang, "下单请求带页面语言（M11-04）");
  });
}
