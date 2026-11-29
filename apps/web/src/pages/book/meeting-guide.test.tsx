/**
 * M12-06：接机订单的集合地点、乘车处显示在官网订单页（行程一节）和司机页。
 * 只有一条时直接写说明，多航站楼时每条前面写航站楼；没有的不出这一项；说明按 中文 → 英语 → 日语 取。
 */
import { afterEach, test } from "node:test";
import assert from "node:assert/strict";
import { cleanup, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { App } from "../../App.tsx";
import type { DriverTrip } from "../../api/dispatch.ts";
import type { MeetingGuideEntry, SiteOrder, SiteOrderNames } from "../../api/site.ts";
import { assertAbsent, json, resetBrowser, stubApiWith } from "../../testing/harness.tsx";
import { TripSection } from "./OrderSections.tsx";

afterEach(() => {
  cleanup();
  resetBrowser();
});

const LINK_TOKEN = `nzd_${"a".repeat(32)}.${"B".repeat(43)}`;
const order = (changes: Partial<SiteOrder> = {}): SiteOrder => ({
  id: "44444444-4444-4444-8444-444444444444",
  order_no: "NZ20261026ABCD2345",
  status: "pending_payment",
  category: "airport_transfer",
  city_id: "11111111-1111-4111-8111-111111111111",
  place_id: "22222222-2222-4222-8222-222222222222",
  direction: "pickup",
  vehicle_group_id: "33333333-3333-4333-8333-333333333333",
  package_hours: null,
  service_time: "2026-11-20T01:00:00.000Z",
  service_local: "2026-11-20T10:00",
  timezone: "Asia/Tokyo",
  service_date: "2026-11-20",
  urgent: false,
  passengers: 2,
  luggage: 1,
  pickup: null,
  dropoff: { lng: 139.7, lat: 35.6, address: "东京站八重洲口" },
  addons: [],
  driver_language: null,
  flight_no: "NH211",
  passenger: { name: "王小明", phone: "+819012345678", email: "guest@example.com" },
  messaging: null,
  notes: null,
  free_wait_minutes: 90,
  created_at: "2026-10-26T01:00:00.000Z",
  confirmed_at: null,
  cancelled_at: null,
  cancel_reason: null,
  quote_id: "QT20261026ABCDEFGHIJ",
  channel_order_no: null,
  price: { total: { amount: "21780", currency: "JPY" }, fx: null },
  payment_status: "requires_payment_method",
  payment_due_at: "2026-10-26T01:30:00.000Z",
  winning_tenant: null,
  driver: null,
  vehicle: null,
  landing: null,
  cancel_policy: null,
  cancellation: null,
  free_cancel_available: false,
  changes: [],
  extra_charges: [],
  version: 1,
  ...changes,
});
const names: SiteOrderNames = { city: { code: "CTY-JP-TYO", name: { zh: "东京" } }, place: { code: "NRT", name: { zh: "成田机场" }, type: "airport" }, vehicle_group: { code: "VG-BIZ-7", name: { zh: "商务 7 座" }, seats: 7, sample_models: [], combos: [{ passengers: 6, luggage: 4 }] } };
const tripOf = (changes: Partial<DriverTrip> = {}): DriverTrip => ({
  next_event: { type: "departed", earliest_at: "2026-10-19T01:00:00.000Z", earliest_local: "2026-10-19 10:00" },
  pending_change: null,
  order: { order_no: "NZ20261007ABCDEFGH", status: "assigned", status_name: "已派车", category: "airport_transfer", direction: "pickup", service_time: "2026-10-20T01:00:00.000Z", service_local: "2026-10-20T10:00", timezone: "Asia/Tokyo", package_hours: null, passengers: 2, luggage: 1, flight_no: "NH211", passenger: { name: "王小明", phone: "+819012345678" }, messaging: null, notes: "举牌写王先生", place: { name: { zh: "成田机场" }, code: "NRT", lng: 140.3887, lat: 35.7686 }, pickup: null, dropoff: { lng: 139.76, lat: 35.68, address: "东京站八重洲口" }, pickup_point: { lng: 140.3887, lat: 35.7686 }, addons: [], driver_language: null, free_wait_minutes: 90 },
  driver: { name: "佐藤一郎" },
  vehicle: { plate: "品川 300 あ 12-34", model: "丰田埃尔法", color: "黑" },
  dispatchers: [{ name: "调度", phone: "0312345678" }],
  fulfilment: { departed_at: null, arrived_at: null, arrival_distance_m: null, picked_up_at: null, completed_at: null, leave_requested_at: null },
  landing: { scheduled_at: "2026-10-20T01:00:00.000Z", guest_reported_at: null, driver_reported_at: null, driver_photo_file_id: null, landed_at: "2026-10-20T01:00:00.000Z", source: "scheduled", disagreement: false, delay_minutes: 0, within_delay_allowance: true },
  free_wait: { start: "2026-10-20T01:00:00.000Z", end: "2026-10-20T02:30:00.000Z", ended: false },
  contacts: [],
  files: [],
  no_show: { checklist: [{ item: "arrived_on_time_nearby", ok: true, name: "按时到达" }, { item: "contact_attempts", ok: false, name: "联系 3 次" }], complete: false, leave_consent_at: null, submitted_at: null },
  link: { expires_at: "2026-10-21T01:00:00.000Z" },
  server_time: "2026-10-20T00:00:00.000Z",
  ...changes,
});

const TERMINALS: MeetingGuideEntry[] = [
  { code: "NRT-T1", name: { zh: "第 1 航站楼" }, terminal: true, meeting_point: { zh: "1 楼到达大厅南口", ja: "1階到着ロビー南" }, pickup_point: { zh: "1 楼 18 号乘车处" } },
  { code: "NRT-T2", name: { zh: "第 2 航站楼" }, terminal: true, meeting_point: { ja: "1階到着ロビー" }, pickup_point: null },
];
const AIRPORT: MeetingGuideEntry[] = [{ code: "UKB", name: { zh: "神户机场" }, terminal: false, meeting_point: { zh: "到达大厅出口" }, pickup_point: null }];

const factOf = (label: string): string | null => {
  const term = screen.queryAllByText(label, { selector: "dt" })[0];
  return term?.nextElementSibling?.textContent ?? null;
};

test("官网订单页：多航站楼每条写航站楼名称，没有中文用日文；只有一条时直接写；没有时不出这一项", () => {
  render(
    <MemoryRouter>
      <TripSection order={order()} names={names} guide={TERMINALS} />
    </MemoryRouter>,
  );
  assert.equal(factOf("集合地点"), "第 1 航站楼：1 楼到达大厅南口第 2 航站楼：1階到着ロビー");
  assert.equal(factOf("乘车处"), "第 1 航站楼：1 楼 18 号乘车处");
  assert.equal(screen.getByText("1階到着ロビー").getAttribute("lang"), "ja");

  cleanup();
  render(
    <MemoryRouter>
      <TripSection order={order()} names={names} guide={AIRPORT} />
    </MemoryRouter>,
  );
  assert.equal(factOf("集合地点"), "到达大厅出口");
  assert.equal(factOf("乘车处"), null);

  cleanup();
  render(
    <MemoryRouter>
      <TripSection order={order({ direction: "dropoff" })} names={names} />
    </MemoryRouter>,
  );
  assert.equal(factOf("集合地点"), null);
});

async function openDriver(trip: DriverTrip): Promise<void> {
  stubApiWith((call) => (call.url.pathname === "/driver/v1/trip" && call.method === "GET" ? json(200, trip) : null));
  render(
    <MemoryRouter initialEntries={[{ pathname: "/driver", hash: `#${LINK_TOKEN}` }]}>
      <App />
    </MemoryRouter>,
  );
  await screen.findByText(/王小明/);
}

test("司机页：上车下面写集合地点和乘车处；以前的单、没有说明的单不出这两行", async () => {
  await openDriver(tripOf({ order: { ...tripOf().order, meeting_guide: TERMINALS } }));
  const text = document.body.textContent ?? "";
  assert.ok(text.includes("集合地点：第 1 航站楼：1 楼到达大厅南口第 2 航站楼：1階到着ロビー"), text);
  assert.ok(text.includes("乘车处：第 1 航站楼：1 楼 18 号乘车处"), text);

  cleanup();
  await openDriver(tripOf());
  assertAbsent(screen.queryByText(/集合地点：/));
  assertAbsent(screen.queryByText(/乘车处：/));
});
