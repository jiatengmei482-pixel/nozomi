/**
 * 官网订单页「司机没有到」和补充说明（M11-13）的组件测试：到了用车时间、司机还没到达才有按钮；报告后提示并列出后台建的工单；
 * 自己提的、还在处理的工单可以补充说明、上传收据照片（只收图片、5 MB 以内、最多 5 张），先逐张上传再引用；结案的、渠道代提的工单没有这个入口。接口用测试替身。
 */
import { afterEach, test } from "node:test";
import assert from "node:assert/strict";
import { render, screen, waitFor, within } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { MemoryRouter } from "react-router";
import { App } from "../../App.tsx";
import type { SiteConfig, SiteOrder, SiteOrderEnvelope, SiteTicket } from "../../api/site.ts";
import { type ApiCall, apiError, json, resetBrowser, stubApiWith } from "../../testing/harness.tsx";

afterEach(resetBrowser);

const TOKEN = `nzo_${"Q".repeat(20)}_${"a".repeat(22)}`;
const openConfig: SiteConfig = { open: true, currency: "JPY", payments: null, support_phone: null, support_whatsapp: null, address_search: false, page_width: "standard", map_tiles: null };
const tiers = [{ min_hours_before: 48, fee_bp: 0 }, { min_hours_before: 24, fee_bp: 5000 }, { min_hours_before: 0, fee_bp: 10000 }];
const landingOf = (scheduledAt: string, reported: string | null = null): NonNullable<SiteOrder["landing"]> => ({
  scheduled_at: scheduledAt,
  guest_reported_at: reported,
  driver_reported_at: null,
  landed_at: reported ?? scheduledAt,
  source: reported === null ? "scheduled" : "guest",
  disagreement: false,
  delay_minutes: 0,
  within_delay_allowance: true,
});

const orderOf = (changes: Partial<SiteOrder> = {}): SiteOrder => ({
  id: "44444444-4444-4444-8444-444444444444",
  order_no: "NZ20261026QAQA2345",
  status: "confirmed",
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
  dropoff: { lng: 139.7, lat: 35.6, address: "新宿站南口" },
  addons: [],
  driver_language: null,
  flight_no: "NH211",
  passenger: { name: "李四", phone: "+819087654321", email: "qa@example.com" },
  messaging: null,
  notes: null,
  free_wait_minutes: 90,
  created_at: "2026-10-26T01:00:00.000Z",
  confirmed_at: "2026-10-26T01:05:00.000Z",
  cancelled_at: null,
  cancel_reason: null,
  quote_id: "QT20261026ABCDEFGHIJ",
  channel_order_no: null,
  price: { total: { amount: "21780", currency: "JPY" }, fx: null },
  payment_status: "succeeded",
  payment_due_at: "2026-10-26T01:30:00.000Z",
  winning_tenant: null,
  driver: null,
  vehicle: null,
  landing: landingOf("2030-11-20T01:00:00.000Z"),
  cancel_policy: { version: 0, category: "airport_transfer", level: "business", tiers },
  cancellation: null,
  free_cancel_available: true,
  changes: [],
  extra_charges: [],
  version: 3,
  ...changes,
});
const envelopeOf = (order: SiteOrder = orderOf()): SiteOrderEnvelope => ({
  order,
  timeline: [{ from_status: null, to_status: "pending_payment", reason: null, occurred_at: order.created_at }],
  names: { city: { code: "CTY-JP-TYO", name: { zh: "东京" } }, place: { code: "NRT", name: { zh: "成田机场" }, type: "airport" }, vehicle_group: { code: "VG-BIZ-7", name: { zh: "商务 7 座" }, seats: 7, sample_models: [], combos: [{ passengers: 6, luggage: 4 }] } },
});

type Route = (call: ApiCall & { url: URL }) => Response | Promise<Response> | null;
const user = () => userEvent.setup({ applyAccept: false });

const ticketOf = (changes: Partial<SiteTicket> = {}): SiteTicket => ({
  id: "t1",
  ticket_no: "TK20261026K3M9Q2",
  type: "complaint",
  source: "guest",
  subject: "司机迟到了 40 分钟",
  status: "in_progress",
  outcome: null,
  decided_at: null,
  created_at: "2026-10-26T03:00:00.000Z",
  replies: [],
  compensation: null,
  ...changes,
});

function open(order: SiteOrder, route: Route): ApiCall[] {
  const calls = stubApiWith((call) => {
    if (call.url.pathname === "/site/v1/config") return json(200, openConfig);
    if (call.method === "GET" && call.url.pathname === "/site/v1/order") return json(200, envelopeOf(order));
    return route(call);
  });
  render(
    <MemoryRouter initialEntries={[{ pathname: "/book/order", hash: `#${TOKEN}` }]}>
      <App />
    </MemoryRouter>,
  );
  return calls;
}

const section = async (): Promise<HTMLElement> => (await screen.findByRole("heading", { level: 2, name: "投诉和反馈" })).closest("section") as HTMLElement;
const PAST = "2026-01-10T01:00:00.000Z";
const photo = (name: string, bytes = 4, type = "image/jpeg"): File => new File([new Uint8Array(bytes)], name, { type });

test("还没到用车时间、司机已经到了、服务已结束：都没有「司机没有到」", async () => {
  for (const order of [orderOf(), orderOf({ service_time: PAST, status: "arrived" }), orderOf({ service_time: PAST, status: "completed" })]) {
    open(order, (call) => (call.method === "GET" && call.url.pathname === "/site/v1/order/tickets" ? json(200, { items: [] }) : null));
    const block = await section();
    assert.equal(within(block).queryByRole("button", { name: "司机没有到" }), null, order.status);
    resetBrowser();
  }
});

test("到了用车时间、司机还没到：报告后提示已通知客服、按钮收起，后台建的工单出现在列表里", async () => {
  const calls = open(orderOf({ service_time: PAST, status: "assigned" }), (call) => {
    if (call.method === "GET" && call.url.pathname === "/site/v1/order/tickets") return json(200, { items: [] });
    if (call.method === "POST" && call.url.pathname === "/site/v1/order/driver-missing") return json(200, { first_report: true, ticket: ticketOf({ id: "t9", subject: "客人报告司机没有到", status: "open" }) });
    return null;
  });
  const u = user();
  const block = await section();
  assert.ok(within(block).getByRole("heading", { level: 3, name: "司机没有到？" }));
  assert.match(block.textContent ?? "", /补偿 US\$70/);
  await u.click(within(block).getByRole("button", { name: "司机没有到" }));
  await within(block).findByText(/已通知客服，我们会马上联系司机/);
  assert.equal(within(block).queryByRole("button", { name: "司机没有到" }), null);
  assert.ok(within(block).getByText("投诉服务：客人报告司机没有到"));
  const posted = calls.find((call) => call.method === "POST" && call.path.endsWith("/site/v1/order/driver-missing"));
  assert.equal(posted?.headers["authorization"], `Bearer ${TOKEN}`);
});

test("已经报告过：说正在处理，不重复列工单；接口出错时说失败、按钮还在", async () => {
  let fail = true;
  open(orderOf({ service_time: PAST, status: "departed" }), (call) => {
    if (call.method === "GET" && call.url.pathname === "/site/v1/order/tickets") return json(200, { items: [] });
    if (call.method === "POST" && call.url.pathname === "/site/v1/order/driver-missing") {
      if (fail) {
        fail = false;
        return apiError(503, "SERVICE_UNAVAILABLE", "暂时不可用");
      }
      return json(200, { first_report: false, ticket: null });
    }
    return null;
  });
  const u = user();
  const block = await section();
  await u.click(within(block).getByRole("button", { name: "司机没有到" }));
  await waitFor(() => assert.ok(within(block).getAllByRole("alert").length > 0));
  assert.ok(within(block).getByRole("button", { name: "司机没有到" }));
  await u.click(within(block).getByRole("button", { name: "司机没有到" }));
  await within(block).findByText("已经通知过客服了，我们正在处理。");
  assert.equal(within(block).queryByRole("list", { name: "已提交的反馈" }), null);
});

test("补充说明：说明必填；不是图片、超过 5 MB 的照片不收；先逐张上传再引用；发出后列表更新", async () => {
  const sent: unknown[] = [];
  let uploads = 0;
  const calls = open(orderOf({ service_time: PAST, status: "completed" }), (call) => {
    if (call.method === "GET" && call.url.pathname === "/site/v1/order/tickets") return json(200, { items: [ticketOf({ status: "in_progress" })] });
    if (call.method === "POST" && call.url.pathname === "/site/v1/order/files") {
      uploads += 1;
      return json(201, { file: { id: `f${uploads}`, kind: "guest_receipt", content_type: "image/jpeg", byte_size: 4, uploaded_at: PAST } });
    }
    if (call.method === "POST" && call.url.pathname === "/site/v1/order/tickets/t1/messages") {
      sent.push(call.body);
      return json(201, { items: [ticketOf({ status: "in_progress", replies: [{ body: "收到，我们核实后补偿。", created_at: PAST }] })] });
    }
    return null;
  });
  const u = user();
  const block = await section();
  await u.click(await within(block).findByRole("button", { name: "补充说明或上传收据" }));
  const form = within(block).getByRole("form", { name: "补充说明或上传收据" });
  await u.click(within(form).getByRole("button", { name: "发送" }));
  assert.ok(within(form).getByText("请写补充说明"));
  assert.equal(sent.length, 0);

  const input = within(form).getByLabelText(/收据照片/) as HTMLInputElement;
  await u.upload(input, photo("说明.pdf", 4, "application/pdf"));
  await within(block).findByText("「说明.pdf」不是照片，请上传 JPEG、PNG、WebP 或 HEIC。");
  await u.upload(input, photo("太大.jpg", 5 * 1024 * 1024 + 1));
  await within(block).findByText("「太大.jpg」超过 5 MB，请换一张。");
  await u.upload(input, [photo("出租车.jpg"), photo("多余.jpg")]);
  await u.click(within(form).getByRole("button", { name: "移除「多余.jpg」" }));
  assert.ok(within(form).getByText("出租车.jpg"));
  assert.equal(within(form).queryByText("多余.jpg"), null);

  await u.type(within(form).getByLabelText("补充说明"), "打车去酒店 8,000 日元");
  await u.click(within(form).getByRole("button", { name: "发送" }));
  await within(block).findByText("已发送，客服会在这里答复。");
  assert.equal(uploads, 1, "只传了留下的那一张");
  assert.deepEqual(sent, [{ body: "打车去酒店 8,000 日元", file_ids: ["f1"] }]);
  assert.ok(within(block).getByText("收到，我们核实后补偿。"));
  const upload = calls.find((call) => call.path.endsWith("/site/v1/order/files"));
  assert.ok(upload !== undefined && !upload.path.includes(TOKEN.slice(4)), "令牌不进地址");
});

test("最多 5 张照片；结案的工单、渠道代提的工单没有补充说明", async () => {
  open(orderOf({ service_time: PAST, status: "completed" }), (call) =>
    call.method === "GET" && call.url.pathname === "/site/v1/order/tickets"
      ? json(200, { items: [ticketOf({ id: "a", status: "open" }), ticketOf({ id: "b", subject: "已结案", status: "closed" }), ticketOf({ id: "c", subject: "渠道代提的", source: "channel", status: "open" })] })
      : null,
  );
  const u = user();
  const block = await section();
  const buttons = await within(block).findAllByRole("button", { name: "补充说明或上传收据" });
  assert.equal(buttons.length, 1);
  await u.click(buttons[0] as HTMLElement);
  const form = within(block).getByRole("form", { name: "补充说明或上传收据" });
  await u.upload(within(form).getByLabelText(/收据照片/), [1, 2, 3, 4, 5, 6].map((n) => photo(`${n}.jpg`)));
  await within(block).findByText("最多上传 5 张照片。");
  assert.equal(within(form).getAllByRole("button", { name: /^移除/ }).length, 5);
});
