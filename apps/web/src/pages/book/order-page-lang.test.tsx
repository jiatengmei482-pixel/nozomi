/**
 * 官网订单页 `/book/order` 的日文、英文（M11-04，ADR 0113）：`?lang=ja` / `?lang=en` 打开待付款、已确认（有司机车辆、我已落地、服务后的费用、
 * 改单记录、集合地点）、已取消的订单，状态、各区块、按钮、确认框、改单表单、读屏说明都是那种语言；城市、机场、航站楼、车型组名按语言取
 * （桩数据给了三语），Stripe 表单的语言对应；页面上不剩中文。客人自己填的姓名、地址是数据，测试里用拉丁字母写。
 * 接口和 Stripe.js 用测试替身；中文页面由 site.test.tsx、site-payment.test.tsx 等覆盖。
 */
import { afterEach, test } from "node:test";
import assert from "node:assert/strict";
import { cleanup, render, screen, within } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { MemoryRouter } from "react-router";
import { App } from "../../App.tsx";
import type { SiteConfig, SiteOrder, SiteOrderEnvelope } from "../../api/site.ts";
import { PaymentDriverContext, createStripePaymentDriver } from "../../lib/payment-driver.ts";
import { type FakeStripeJs, fakeStripeJs } from "../../testing/fake-stripe-js.ts";
import { json, resetBrowser, stubApiWith } from "../../testing/harness.tsx";

afterEach(() => {
  cleanup();
  resetBrowser();
});

const SLOW = { timeout: 3000 };
const TOKEN = `nzo_${"L".repeat(43)}`;
/** 简体中文才用的字（日文不用）：页面上出现就是漏了没翻 */
const SIMPLIFIED_ONLY = /[车订们这说请时钟经计约价费预选择长个为务门览没达乘线机场换题统]/;
const HAN = /[一-鿿]/;
const CITY_NAME = { zh: "东京", ja: "東京", en: "Tokyo" };
const AIRPORT_NAME = { zh: "成田国际机场", ja: "成田国際空港", en: "Narita International Airport" };
const GROUP_NAME = { zh: "经济7座", ja: "エコノミー7人乗り", en: "Economy 7-seater" };

const config: SiteConfig = { open: true, currency: "JPY", payments: { provider: "stripe", publishable_key: "pk_test_lang" }, support_phone: "+81 3-1234-5678", support_whatsapp: null, address_search: false, page_width: "standard", map_tiles: null };

const order = (changes: Partial<SiteOrder> = {}): SiteOrder => ({
  id: "44444444-4444-4444-8444-444444444499",
  order_no: "NZ20301120LANG0001",
  status: "pending_payment",
  category: "airport_transfer",
  city_id: "11111111-1111-4111-8111-111111111111",
  place_id: "22222222-2222-4222-8222-222222222222",
  direction: "pickup",
  vehicle_group_id: "33333333-3333-4333-8333-333333333333",
  package_hours: null,
  service_time: "2030-11-20T01:00:00.000Z",
  service_local: "2030-11-20T10:00",
  timezone: "Asia/Tokyo",
  service_date: "2030-11-20",
  urgent: false,
  passengers: 2,
  luggage: 1,
  pickup: null,
  dropoff: { lng: 139.7, lat: 35.6, address: "Keio Plaza Hotel" },
  addons: [],
  driver_language: null,
  flight_no: "NH211",
  passenger: { name: "Taro Yamada", phone: "+819012345678", email: "guest@example.com" },
  messaging: null,
  notes: null,
  free_wait_minutes: 90,
  flight_kind: "international",
  free_wait_basis: { flight_kind: "international", base: null, floor_minutes: 90 },
  created_at: "2030-10-26T01:00:00.000Z",
  confirmed_at: null,
  cancelled_at: null,
  cancel_reason: null,
  quote_id: "QT20301026ABCDEFGHIJ",
  channel_order_no: null,
  price: { total: { amount: "21780", currency: "JPY" }, fx: null },
  payment_status: "requires_payment_method",
  payment_due_at: "2030-10-26T01:30:00.000Z",
  winning_tenant: null,
  driver: null,
  vehicle: null,
  landing: { scheduled_at: "2030-11-20T01:00:00.000Z", guest_reported_at: null, driver_reported_at: null, landed_at: "2030-11-20T01:00:00.000Z", source: "scheduled", disagreement: false, delay_minutes: 0, within_delay_allowance: true },
  cancel_policy: { version: 1, category: "airport_transfer", level: "economy", tiers: [{ min_hours_before: 24, fee_bp: 0 }, { min_hours_before: 0, fee_bp: 10000 }] },
  cancellation: null,
  free_cancel_available: false,
  changes: [],
  extra_charges: [],
  version: 1,
  ...changes,
});

const confirmed = (): SiteOrder =>
  order({
    status: "assigned",
    confirmed_at: "2030-10-26T01:05:00.000Z",
    payment_status: "succeeded",
    winning_tenant: { name: "Sakura Kotsu" },
    driver: { name: "Ichiro Sato", languages: ["ja", "en"], phone: null },
    vehicle: { plate: "Shinagawa 300 a 12-34", model: "Toyota Alphard", color: "Black", vehicle_group_id: "33333333-3333-4333-8333-333333333333" },
    rider: { sign_name: "YAMADA", name: "Hanako Yamada", phone: "+819098765432" },
    notes: "Child seat please",
    changes: [
      { id: "c1", status: "applied", fields: ["passenger", "notes"], before: {}, after: {}, price_difference: null, confirm_due_at: null, requested_at: "2030-10-27T01:00:00.000Z", decided_at: "2030-10-27T01:00:00.000Z" },
      { id: "c2", status: "rejected", fields: ["service_time"], before: {}, after: {}, price_difference: { kind: "charge", amount: { amount: "3000", currency: "JPY" } }, confirm_due_at: null, requested_at: "2030-10-28T01:00:00.000Z", decided_at: "2030-10-28T02:00:00.000Z" },
    ],
    extra_charges: [{ id: "e1", type: "waiting", amount: { amount: "2000", currency: "JPY" }, description: "Waited 20 minutes", status: "in_window", submitted_at: "2030-11-20T05:00:00.000Z", dispute_until: "2030-11-22T05:00:00.000Z", dispute_open: true, disputed_at: null, charged_at: null }],
  });

const cancelledOrder = (): SiteOrder =>
  order({
    status: "cancelled",
    confirmed_at: "2030-10-26T01:05:00.000Z",
    cancelled_at: "2030-10-27T01:00:00.000Z",
    cancel_reason: "GUEST_REQUEST",
    payment_status: "succeeded",
    landing: null,
    cancellation: { reason: "GUEST_REQUEST", fee_bp: 5000, fee: { amount: "10890", currency: "JPY" }, refund: { amount: "10890", currency: "JPY" }, refund_status: "pending" },
  });

const envelope = (current: SiteOrder): SiteOrderEnvelope => ({
  order: current,
  timeline: [
    { from_status: null, to_status: "pending_payment", reason: null, occurred_at: "2030-10-26T01:00:00.000Z" },
    ...(current.status === "pending_payment" ? [] : [{ from_status: "pending_payment" as const, to_status: "confirmed" as const, reason: null, occurred_at: "2030-10-26T01:05:00.000Z" }]),
    ...(current.status === "assigned" ? [{ from_status: "confirmed" as const, to_status: "assigned" as const, reason: null, occurred_at: "2030-10-27T01:00:00.000Z" }] : []),
    ...(current.status === "cancelled" ? [{ from_status: "confirmed" as const, to_status: "cancelled" as const, reason: "GUEST_REQUEST", occurred_at: "2030-10-27T01:00:00.000Z" }] : []),
  ],
  names: {
    city: { code: "CTY-JP-TYO", name: CITY_NAME },
    place: { code: "NRT", name: AIRPORT_NAME, type: "airport" },
    vehicle_group: { code: "VG-T1", name: GROUP_NAME, seats: 7, sample_models: [{ en: "Toyota Noah" }], combos: [{ passengers: 6, luggage: 4 }] },
  },
  meeting_guide: [
    { code: "NRT-T1", name: { zh: "第1航站楼", ja: "第1ターミナル", en: "Terminal 1" }, terminal: true, meeting_point: { zh: "到达大厅出口", ja: "到着ロビー出口", en: "Arrivals hall exit" }, pickup_point: null },
    { code: "NRT-T2", name: { zh: "第2航站楼", ja: "第2ターミナル", en: "Terminal 2" }, terminal: true, meeting_point: { zh: "南出口", ja: "南出口", en: "South exit" }, pickup_point: { ja: "1番乗り場", en: "Stop 1" } },
  ],
});

function open(stripe: FakeStripeJs, current: SiteOrder, lang: "ja" | "en"): void {
  stubApiWith((call) => {
    const path = call.url.pathname;
    if (path === "/site/v1/config") return json(200, config);
    if (path === "/site/v1/order") return json(200, envelope(current));
    if (path === "/site/v1/order/payment") return json(200, { payment: { provider: "stripe", status: "requires_payment_method", client_secret: "pi_9_secret_9", publishable_key: "pk_test_lang" } });
    if (path === "/site/v1/order/tickets") return json(200, { items: [] });
    if (path === "/site/v1/order/cancel-fee") return json(200, { cancellable: true, stage: "paid", fee_bp: 0, paid: current.price.total, fee: { amount: "0", currency: "JPY" }, refund: current.price.total });
    return null;
  });
  render(
    <PaymentDriverContext.Provider value={createStripePaymentDriver(stripe.load)}>
      <MemoryRouter initialEntries={[{ pathname: "/book/order", search: `?lang=${lang}`, hash: `#${TOKEN}` }]}>
        <App />
      </MemoryRouter>
    </PaymentDriverContext.Provider>,
  );
}

/** 页面上剩下的文字（含读屏说明、占位文字、标题）里有没有中文；Stripe.js 假实现自己画的表单（`data-fake-stripe`）不算 */
function assertNoChinese(pattern: RegExp, where: string): void {
  const page = document.body.cloneNode(true) as HTMLElement;
  for (const fake of page.querySelectorAll("[data-fake-stripe]")) fake.remove();
  const attributes = [...page.querySelectorAll("[aria-label], [placeholder], [title], [alt]")].flatMap((element) => ["aria-label", "placeholder", "title", "alt"].map((name) => element.getAttribute(name) ?? ""));
  const text = [document.title, page.textContent ?? "", ...attributes].join("\n");
  const found = text.match(new RegExp(`.{0,20}${pattern.source}.{0,20}`, "u"));
  assert.equal(found, null, `${where}：${found?.[0] ?? ""}`);
}

interface Copy {
  lang: "ja" | "en";
  nonChinese: RegExp;
  pay: string;
  confirmPay: string;
  pending: string;
  assigned: string;
  cancelled: string;
  driverPhoneLater: string;
  changeOrder: string;
  keepUnchanged: string;
  cancelOrder: string;
  confirmCancel: string;
  airportPickup: string;
  terminal: string;
  refund: string;
}

const COPIES: readonly Copy[] = [
  {
    lang: "ja",
    nonChinese: SIMPLIFIED_ONLY,
    pay: "21,780 JPY を支払う",
    confirmPay: "お支払いを確定",
    pending: "お支払い待ち",
    assigned: "配車済み",
    cancelled: "キャンセル済み",
    driverPhoneLater: "ご利用の 24 時間前に表示されます",
    changeOrder: "ご予約を変更",
    keepUnchanged: "変更しない",
    cancelOrder: "ご予約をキャンセル",
    confirmCancel: "キャンセルを確定",
    airportPickup: "成田国際空港（NRT） → Keio Plaza Hotel",
    terminal: "第1ターミナル：",
    refund: "10,890 JPY（返金処理中・数日で反映されます）",
  },
  {
    lang: "en",
    nonChinese: HAN,
    pay: "Pay 21,780 JPY",
    confirmPay: "Confirm payment",
    pending: "Awaiting payment",
    assigned: "Driver assigned",
    cancelled: "Cancelled",
    driverPhoneLater: "Shown 24 hours before pickup",
    changeOrder: "Change order",
    keepUnchanged: "Don't change",
    cancelOrder: "Cancel order",
    confirmCancel: "Confirm cancellation",
    airportPickup: "Narita International Airport (NRT) → Keio Plaza Hotel",
    terminal: "Terminal 1:",
    refund: "10,890 JPY (Refund in progress, arrives within a few days)",
  },
];

for (const copy of COPIES) {
  test(`?lang=${copy.lang}：待付款的订单——状态、付款区块、页面内确认付款都是这种语言，Stripe 表单也是`, async () => {
    const stripe = fakeStripeJs();
    open(stripe, order(), copy.lang);
    const pay = await screen.findByRole("button", { name: copy.pay }, SLOW);
    assert.deepEqual(stripe.calls.stripe, [{ publishableKey: "pk_test_lang", locale: copy.lang }]);
    assert.equal(stripe.calls.elements[0]?.locale, copy.lang);
    assert.ok(screen.getByText(copy.pending));
    assert.match(document.title, /NZ20301120LANG0001/);
    assertNoChinese(copy.nonChinese, "待付款");
    await userEvent.setup().click(pay);
    const group = await screen.findByRole("group", { name: copy.confirmPay });
    assert.ok(within(group).getByRole("button", { name: copy.confirmPay }));
    assertNoChinese(copy.nonChinese, "确认付款");
  });

  test(`?lang=${copy.lang}：已派车的订单——行程、集合地点、司机和车辆、进度、服务后的费用、改单记录和表单、取消确认都是这种语言`, async () => {
    const stripe = fakeStripeJs();
    open(stripe, confirmed(), copy.lang);
    await screen.findByText(copy.assigned, {}, SLOW);
    assert.ok(screen.getByText(copy.airportPickup));
    assert.ok(screen.getByText(copy.terminal));
    assert.ok(screen.getByText(copy.driverPhoneLater));
    assert.equal(stripe.calls.stripe.length, 0, "已付款的单不挂付款表单");
    assertNoChinese(copy.nonChinese, "已派车");

    const actor = userEvent.setup();
    await actor.click(screen.getByRole("button", { name: copy.changeOrder }));
    assertNoChinese(copy.nonChinese, "改单表单");
    await actor.click(screen.getByRole("button", { name: copy.keepUnchanged }));

    await actor.click(screen.getByRole("button", { name: copy.cancelOrder }));
    const group = await screen.findByRole("group", { name: copy.confirmCancel });
    assert.ok(within(group).getByRole("button", { name: copy.confirmCancel }));
    assertNoChinese(copy.nonChinese, "取消确认");
  });

  test(`?lang=${copy.lang}：已取消的订单——取消原因、取消费、退款状态都是这种语言`, async () => {
    const stripe = fakeStripeJs();
    open(stripe, cancelledOrder(), copy.lang);
    await screen.findByText(copy.cancelled, {}, SLOW);
    assert.ok(screen.getByText(copy.refund));
    assertNoChinese(copy.nonChinese, "已取消");
  });
}
