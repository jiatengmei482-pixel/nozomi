/**
 * 多日行程报价页 `/book/trip` 的日文、英文（M11-04，ADR 0113）：`?lang=ja` / `?lang=en` 打开，填一天行程、拿到报价结果，
 * 页面文字、读屏说明、占位文字、标题都是那种语言，不剩中文；AI 一句话带上页面语言，摘要按语言写。
 * 桩数据的地名、车型组、费用名给了三语。接口用测试替身（浏览器只连 /site/v1）；中文页面由 trip-new.test.tsx 覆盖。
 */
import { afterEach, test } from "node:test";
import assert from "node:assert/strict";
import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { MemoryRouter } from "react-router";
import { App } from "../../../App.tsx";
import type { SiteCity, SiteConfig, SiteTrip, SiteTripItinerary, SiteTripPlan } from "../../../api/site.ts";
import { type ApiCall, apiError, json, resetBrowser, stubApiWith } from "../../../testing/harness.tsx";

const originalMatchMedia = window.matchMedia;
afterEach(() => {
  resetBrowser();
  window.matchMedia = originalMatchMedia;
});

/** 电脑宽度（≥ 1024px）：两栏，右侧栏是每天的路线图 */
function wideScreen(): void {
  window.matchMedia = ((query: string) => ({ matches: query.includes("min-width: 1024px"), media: query, onchange: null, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {}, dispatchEvent: () => false })) as typeof window.matchMedia;
}

type Lang = "ja" | "en";
const SLOW = { timeout: 3000 };
/** 简体中文才用的字（日文不用）：页面上出现就是漏了没翻 */
const SIMPLIFIED_ONLY = /[车订们这说请时钟经计约价费预选择长个为务门览没达乘线机场换题统填写报删]/;
const HAN = /[一-鿿]/;
const CITY_ID = "11111111-1111-4111-8111-111111111111";
const AIRPORT_ID = "22222222-2222-4222-8222-222222222222";
const TRIP_ID = "Trip_0123456789-abcdefghijklmnopqrstuvwxyzA";
const HOTEL = { lat: 35.6905, lng: 139.6948 };
const AIRPORT = { lat: 35.772, lng: 140.3929 };
const CITY_NAME = { zh: "东京", ja: "東京", en: "Tokyo" };
const AIRPORT_NAME = { zh: "成田国际机场", ja: "成田国際空港", en: "Narita International Airport" };
const HOTEL_NAME = { zh: "京王广场酒店", ja: "京王プラザホテル", en: "Keio Plaza Hotel" };
const HOTEL_ADDRESS = { zh: "东京都新宿区西新宿 2-2-1", ja: "東京都新宿区西新宿 2-2-1", en: "2-2-1 Nishi-Shinjuku, Shinjuku, Tokyo" };
const GROUP_NAME = { zh: "豪华七座", ja: "プレミアム7人乗り", en: "Premium 7-seater" };
const FEE_NAME = { zh: "司机住宿（第 1 晚）", ja: "ドライバー宿泊費（1 泊目）", en: "Driver lodging (night 1)" };
const city: SiteCity = { id: CITY_ID, code: "CTY-JP-TYO", name: CITY_NAME, timezone: "Asia/Tokyo", country_code: "JP", center: { lat: 35.6895, lng: 139.6917 }, categories: ["airport_transfer", "point_to_point", "charter"] };
const config: SiteConfig = { open: true, currency: "JPY", payments: null, support_phone: null, support_whatsapp: null, address_search: true, page_width: "standard", map_tiles: null };

const ITINERARY: SiteTripItinerary = {
  schemaVersion: 1,
  party: { adults: 3, children: 0, luggage: 2 },
  preferences: { vehicleGroupIds: [], addons: [] },
  days: [{ date: "2030-11-20", items: [{ kind: "arrive_flight", place: AIRPORT, time: "14:30" }, { kind: "end", place: HOTEL }] }],
};

const segmentDay = (fees: SiteTripPlan["days"][number]["fees"]) => [
  {
    day_index: 0,
    date: "2030-11-20",
    segments: [{ segment_id: "s1", type: "airport_pickup" as const, start_local: "2030-11-20T14:30", end_local: "2030-11-20T16:00", amount: { amount: "30000", currency: "JPY" }, package_hours: null, other_vehicle: false, vehicle_group: null, price_breakdown: [], route: null }],
    fees,
  },
];

/** 两个方案：一车到底（挂了当天的费用，不能直接下单 →「提交预订，客服确认」）、每天最划算（单段 →「预订这个方案」）；另有报不出的一条 */
function quotedTrip(): SiteTrip {
  const base = { status: "quoted" as const, expired: false, fees: [], warnings: [] };
  return {
    trip_id: TRIP_ID,
    status: "quoted",
    currency: "JPY",
    readable_until: "2030-12-20T00:00:00.000Z",
    itinerary: ITINERARY,
    quoted_at: "2030-11-01T00:00:00.000Z",
    expires_at: "2030-11-01T00:30:00.000Z",
    plans: [
      {
        ...base,
        plan_id: "44444444-4444-4444-8444-444444444441",
        kind: "one_car",
        recommended: true,
        total: { amount: "42000", currency: "JPY" },
        vehicle_group: { id: "55555555-5555-4555-8555-555555555555", code: "VG-ALPHARD", name: GROUP_NAME, seats: 7 },
        days: segmentDay([{ type: "lodging", label: FEE_NAME, amount: { amount: "12000", currency: "JPY" } }]),
        warnings: [{ code: "SECOND_DRIVER", day_index: 0 }],
      },
      { ...base, plan_id: "44444444-4444-4444-8444-444444444442", kind: "daily_best", recommended: false, total: { amount: "30000", currency: "JPY" }, vehicle_group: null, days: segmentDay([]) },
    ],
    unquoted: [{ plan_kind: "daily_best", day_index: 0, reason: "SOLD_OUT" }],
    degraded: true,
    manual_quote_suggested: false,
  };
}

/** AI 一句话的解析结果：一天，日期是推算出来的，航班号没用上 */
const PARSED = {
  draft: {
    date: "2030-11-20",
    passengers: 3,
    luggage: 2,
    days: [
      {
        idle: false,
        time: "14:30",
        start: { query: "Narita", match: { status: "resolved", point: { name: AIRPORT_NAME.en, ...AIRPORT, kind: "airport" } }, kind: "airport" },
        stops: [],
        end: { query: "Keio Plaza", match: { status: "resolved", point: { name: HOTEL_NAME.en, address: HOTEL_ADDRESS.en, ...HOTEL, kind: "hotel" } }, kind: "hotel" },
        lodging_provided: false,
      },
    ],
  },
  missing: [],
  assumptions: [{ code: "DATE_FROM_RELATIVE", field: "date", value: "2030-11-20" }],
  unused: [{ code: "FLIGHT_NUMBER", value: "NH211" }],
  out_of_scope: [],
  texts: { summary: "服务端拼的文案（页面不用）" },
};

function open(at: string): ApiCall[] {
  wideScreen();
  const calls = stubApiWith((call) => {
    const path = call.url.pathname;
    const lang = (call.url.searchParams.get("lang") ?? "en") as Lang;
    if (path === "/site/v1/config") return json(200, config);
    if (path === "/site/v1/cities") return json(200, { items: [city] });
    if (path === "/site/v1/places/autocomplete") {
      const q = call.url.searchParams.get("q") ?? "";
      const airport = { source: "platform", id: AIRPORT_ID, name: AIRPORT_NAME[lang], address: "", location: AIRPORT, kind: "airport" };
      const hotel = { source: "google", id: "ChIJkeio", name: HOTEL_NAME[lang], address: HOTEL_ADDRESS[lang], location: null, kind: "other" };
      return json(200, { available: true, items: /Nar|成田/.test(q) ? [airport] : [hotel] });
    }
    if (path === "/site/v1/places/details") return json(200, { available: true, place: { id: "ChIJkeio", address: HOTEL_ADDRESS[lang], location: HOTEL, kind: "other" } });
    if (path === "/site/v1/itinerary-map") return apiError(503, "ROUTE_MAP_UNAVAILABLE", "x", { reason: "UNAVAILABLE" });
    if (call.method === "GET" && path === "/site/v1/trips/parse-status") return json(200, { available: true, max_chars: 500 });
    if (call.method === "POST" && path === "/site/v1/trips/parse") return json(200, PARSED);
    if (call.method === "POST" && path === "/site/v1/trips") return json(201, { trip_id: TRIP_ID, status: "draft", currency: "JPY", readable_until: "2030-12-20T00:00:00.000Z" });
    if (call.method === "POST" && path === `/site/v1/trips/${TRIP_ID}/quote`) return json(200, quotedTrip());
    if (call.method === "GET" && path === `/site/v1/trips/${TRIP_ID}`) return json(200, quotedTrip());
    return null;
  });
  render(
    <MemoryRouter initialEntries={[at]}>
      <App />
    </MemoryRouter>,
  );
  return calls;
}

/** 页面上剩下的文字（含读屏说明、占位文字、标题）里有没有中文 */
function assertNoChinese(pattern: RegExp, where: string): void {
  const attributes = [...document.body.querySelectorAll("[aria-label], [placeholder], [title], [alt]")].flatMap((element) => ["aria-label", "placeholder", "title", "alt"].map((name) => element.getAttribute(name) ?? ""));
  const text = [document.title, document.body.textContent ?? "", ...attributes].join("\n");
  const found = text.match(new RegExp(`.{0,20}${pattern.source}.{0,20}`, "u"));
  assert.equal(found, null, `${where}：${found?.[0] ?? ""}`);
}

interface Copy {
  lang: Lang;
  nonChinese: RegExp;
  title: string;
  documentTitle: string;
  aiTitle: string;
  aiLabel: string;
  aiSubmit: string;
  steps: readonly string[];
  stepsLabel: string;
  date: string;
  time: RegExp;
  start: string;
  end: string;
  quote: string;
  timeError: string;
  result: string;
  oneCar: string;
  dailyBest: string;
  dayHeading: string;
  segment: string;
  vehicle: string;
  warning: string;
  unquoted: string;
  book: string;
  bookManual: string;
  aside: string;
  aiHeadline: string;
  aiDate: string;
  aiFlight: string;
}

const COPIES: readonly Copy[] = [
  {
    lang: "ja",
    nonChinese: SIMPLIFIED_ONLY,
    title: "複数日の行程見積もり",
    documentTitle: "複数日の行程見積もり · MoveGlobal 配車",
    aiTitle: "行程をひとことで入力",
    aiLabel: "行程の説明",
    aiSubmit: "自動で入力",
    steps: ["1行程の入力", "2見積もり結果"],
    stepsLabel: "行程見積もりの手順",
    date: "日付（現地）",
    time: /1 日目 乗車時刻/,
    start: "1 日目 乗車場所",
    end: "1 日目 最終降車場所",
    quote: "見積もりを見る",
    timeError: "乗車時刻を入力してください",
    result: "見積もり結果",
    oneCar: "1 台の車で全行程",
    dailyBest: "日ごとに最もお得な車",
    dayHeading: "1 日目 · 11月20日",
    segment: "空港お迎え",
    vehicle: `車種：${GROUP_NAME.ja}`,
    warning: "1 日目は利用時間が長いため、2 人目のドライバーを追加しました",
    unquoted: "このプランは現在お見積もりできません：予約がいっぱいです",
    book: "このプランを予約",
    bookManual: "予約を申し込む（スタッフが確認）",
    aside: "日ごとのルート",
    aiHeadline: "ご説明に沿って 1 日分の行程を入力しました。黄色の箇所を入力・確認してから「見積もりを見る」を押してください",
    aiDate: "1 日目の日付を 11月20日にしました",
    aiFlight: "便名 NH211：行程の見積もりには便名を使いません。ご予約時に備考に入力できます",
  },
  {
    lang: "en",
    nonChinese: HAN,
    title: "Multi-day trip quote",
    documentTitle: "Multi-day trip quote · MoveGlobal",
    aiTitle: "Describe your trip in one sentence",
    aiLabel: "Trip description",
    aiSubmit: "Fill it in for me",
    steps: ["1Enter trip", "2Quote"],
    stepsLabel: "Trip quote steps",
    date: "Date (local)",
    time: /Day 1 pickup time/,
    start: "Day 1 pickup location",
    end: "Day 1 final drop-off location",
    quote: "Get a quote",
    timeError: "Please enter the pickup time",
    result: "Quote",
    oneCar: "One car for the whole trip",
    dailyBest: "Best-value car each day",
    dayHeading: "Day 1 · Nov 20",
    segment: "Airport pickup",
    vehicle: `Vehicle: ${GROUP_NAME.en}`,
    warning: "Day 1 is long, so a second driver has been added",
    unquoted: "This plan can't be quoted right now: fully booked",
    book: "Book this plan",
    bookManual: "Request booking (our team confirms)",
    aside: "Daily routes",
    aiHeadline: "We've filled in a 1-day trip from your description. Please complete or check the fields highlighted in yellow, then tap \"Get a quote\"",
    aiDate: "Day 1 is set to Nov 20",
    aiFlight: "Flight number NH211: trip quotes don't use flight numbers. You can add it in the notes when you order",
  },
];

async function pickPlace(actor: ReturnType<typeof userEvent.setup>, label: string, query: string, option: RegExp): Promise<void> {
  const box = await screen.findByRole("combobox", { name: label });
  await actor.clear(box);
  await actor.type(box, query);
  await actor.click(await screen.findByRole("option", { name: option }, SLOW));
}

for (const copy of COPIES) {
  test(`?lang=${copy.lang}：填一天行程、拿到报价结果，页面文字、读屏说明、占位文字、标题都没有中文`, { timeout: 30_000 }, async () => {
    open(`/book/trip?lang=${copy.lang}`);
    const actor = userEvent.setup();
    assert.ok(await screen.findByRole("heading", { name: copy.title, level: 1 }, SLOW));
    assert.ok(await screen.findByRole("heading", { name: copy.aiTitle, level: 2 }, SLOW));
    assert.ok(screen.getByLabelText(copy.aiLabel));
    const steps = screen.getByRole("list", { name: copy.stepsLabel });
    assert.deepEqual(within(steps).getAllByRole("listitem").map((item) => item.textContent), copy.steps);
    const date = (await screen.findByLabelText(copy.date, {}, SLOW)) as HTMLInputElement;
    await waitFor(() => assert.match(date.value, /^\d{4}-\d{2}-\d{2}$/), SLOW);
    assert.equal(document.title, copy.documentTitle);
    assertNoChinese(copy.nonChinese, "第 1 步");

    // 没填就点：问题写在各自下面，也是这种语言
    await actor.click(screen.getByRole("button", { name: copy.quote }));
    assert.ok(await screen.findByText(copy.timeError, {}, SLOW));
    assertNoChinese(copy.nonChinese, "第 1 步的检查");

    await actor.clear(date);
    await actor.type(date, "2030-11-20");
    await actor.type(screen.getByLabelText(copy.time), "14:30");
    await pickPlace(actor, copy.start, copy.lang === "ja" ? "成田" : "Narita", new RegExp(AIRPORT_NAME[copy.lang]));
    await pickPlace(actor, copy.end, "Keio", new RegExp(HOTEL_NAME[copy.lang]));
    assert.ok(within(screen.getByRole("complementary", { name: copy.aside })).getByRole("figure"));
    assertNoChinese(copy.nonChinese, "第 1 步填好");

    await actor.click(screen.getByRole("button", { name: copy.quote }));
    assert.ok(await screen.findByRole("heading", { name: copy.result, level: 2 }, SLOW));
    const oneCar = await screen.findByRole("listitem", { name: copy.oneCar }, SLOW);
    assert.ok(within(oneCar).getByRole("heading", { name: copy.dayHeading }));
    assert.ok(within(oneCar).getByText(copy.segment));
    assert.ok(within(oneCar).getByText(copy.vehicle));
    assert.ok(within(oneCar).getByText(FEE_NAME[copy.lang]));
    assert.ok(within(oneCar).getByText(copy.warning));
    assert.ok(within(oneCar).getByText("42,000 JPY"));
    assert.ok(within(oneCar).getByRole("button", { name: copy.bookManual }));
    const dailyBest = screen.getByRole("listitem", { name: copy.dailyBest });
    assert.ok(within(dailyBest).getByRole("button", { name: copy.book }));
    assert.ok(screen.getByText(copy.unquoted));
    assertNoChinese(copy.nonChinese, "第 2 步");
  });

  test(`?lang=${copy.lang}：AI 一句话带上页面语言，摘要按这种语言写（不用服务端的 texts）`, { timeout: 30_000 }, async () => {
    const calls = open(`/book/trip?lang=${copy.lang}`);
    const actor = userEvent.setup();
    const box = (await screen.findByLabelText(copy.aiLabel, {}, SLOW)) as HTMLTextAreaElement;
    const date = (await screen.findByLabelText(copy.date, {}, SLOW)) as HTMLInputElement;
    await waitFor(() => assert.match(date.value, /^\d{4}-\d{2}-\d{2}$/), SLOW);
    fireEvent.change(box, { target: { value: "Pick up at Narita NH211 to Keio Plaza Hotel, 3 people 2 bags" } });
    await actor.click(screen.getByRole("button", { name: copy.aiSubmit }));
    await waitFor(() => assert.ok(document.querySelector(".trip-ai-summary")), SLOW);
    const summary = document.querySelector(".trip-ai-summary") as HTMLElement;
    assert.deepEqual(calls.find((call) => call.method === "POST" && call.path === "/site/v1/trips/parse")?.body, { text: "Pick up at Narita NH211 to Keio Plaza Hotel, 3 people 2 bags", lang: copy.lang });
    assert.ok(within(summary).getByText(copy.aiHeadline));
    assert.ok(within(summary).getByText(copy.aiDate));
    assert.ok(within(summary).getByText(copy.aiFlight));
    assertNoChinese(copy.nonChinese, "AI 整理后");
  });
}
