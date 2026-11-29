/**
 * M12-06：接机订单显示集合地点和乘车处，经真实接口、真实 PostgreSQL；收款服务、邮件服务用替身。
 * - 官网订单页（`GET /site/v1/order` 的 `meeting_guide`）、司机页（`GET /driver/v1/trip` 的 `order.meeting_guide`）、
 *   客人的确认邮件和司机信息邮件，都列出机场和在用航站楼的集合地点、**已核实的**乘车处；待确认的乘车处哪里都不出现；
 * - 停用的航站楼不列；运营后台改了说明，订单页跟着变（不做快照）；
 * - 送机单不显示；
 * - 隔离：供应商 A 的司机链接看不到供应商 B 的单。
 * 测试数据全在本文件里经接口建出来，随测试 schema 一起删除。
 */
import { after, before, test } from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { type TestApi, createTestApi } from "./testing/api.ts";
import { assign, newDriver, newVehicle, seedOrder } from "./testing/dispatch.ts";
import { type FakeSmtp, decodedMailText, startFakeSmtp } from "./testing/fake-integrations.ts";
import { type Market, buildMarket, newChannel, ok, salesCredentials } from "./testing/market.ts";
import { tenantLogin } from "./testing/money.ts";
import { assertMatchesOpenApi } from "./testing/openapi.ts";
import { FakePaymentProvider, deliverWebhook } from "./testing/payments.ts";
import { type SiteApi, siteApi } from "./testing/site.ts";

const GUEST_EMAIL = "meeting.guide@example.com";

let api: TestApi;
let m: Market;
let pay: FakePaymentProvider;
let smtp: FakeSmtp;
let site: SiteApi;
let order: { id: string; orderNo: string; token: string };
const terminals: Record<string, string> = {};

async function patchPlace(id: string, body: Record<string, unknown>): Promise<any> {
  const current = await ok(api.call("GET", `/platform/v1/master/places/${id}`, { token: m.root }));
  api.clock.advance(1_000);
  return ok(api.call("PATCH", `/platform/v1/master/places/${id}`, { token: m.root, headers: { "if-match": `"${current.version}"` }, body }));
}

async function terminal(code: string, zh: string, body: Record<string, unknown>): Promise<string> {
  api.clock.advance(1_000);
  const created = await ok(api.call("POST", "/platform/v1/master/places", { token: m.root, body: { type: "terminal", code, parent_id: m.ids.narita, name: { zh }, location: { lng: 140.385, lat: 35.77 }, ...body } }), 201);
  return created.id;
}

before(async () => {
  pay = new FakePaymentProvider();
  smtp = await startFakeSmtp();
  api = await createTestApi({ payments: pay });
  m = await buildMarket(api);
  terminals["t1"] = await terminal("NRT-T1", "第 1 航站楼", { meeting_point: { zh: "1 楼到达大厅南口", ja: "1階到着ロビー南" }, pickup_point: { zh: "1 楼 18 号乘车处" }, pickup_point_confirmed: true });
  terminals["t2"] = await terminal("NRT-T2", "第 2 航站楼", { meeting_point: { zh: "1 楼到达大厅" }, pickup_point: { zh: "待车队确认的乘车处" } });
  terminals["t3"] = await terminal("NRT-T3", "第 3 航站楼", { meeting_point: { zh: "停用的航站楼" } });
  api.clock.advance(1_000);
  await ok(api.call("POST", `/platform/v1/master/places/${terminals["t3"]}/disable`, { token: m.root }));

  const channelId = (await newChannel(api, m.staff.cm1.token, { name: "NOZOMI 官网" })).id;
  const smtpEnv = { SMTP_HOST: smtp.host, SMTP_PORT: String(smtp.port), SMTP_ENCRYPTION: "none", SMTP_USERNAME: "mailer", SMTP_PASSWORD: "fake-smtp-password-Mg4", SMTP_FROM_NAME: "NOZOMI", SMTP_FROM_ADDRESS: "noreply@example.test" };
  site = await siteApi(api, (await salesCredentials(api, m, channelId)).clientId, pay, smtpEnv, { integrationSecretsTtlMs: 0 });

  api.clock.advance(1_000);
  const quotes = await site.call("POST", "/site/v1/quotes", { body: { city_id: m.ids.tokyo, airport_id: m.ids.narita, direction: "pickup", address: { lng: 139.7, lat: 35.6 }, service_local: "2026-10-20T10:00", passengers: 2, luggage: 1 } });
  assert.equal(quotes.status, 200, quotes.text);
  const quote = quotes.body.quotes.find((q: any) => q.vehicle_group.id === m.ids.biz7);
  assert.ok(quote, quotes.text);
  api.clock.advance(1_000);
  const created = await site.call("POST", "/site/v1/orders", {
    headers: { "idempotency-key": randomUUID() },
    body: { quote_id: quote.quote_id, passenger: { name: "王小明", phone: "+81 90-1234-5678", email: GUEST_EMAIL }, flight_no: "NH211", dropoff_address: "东京站八重洲口", save_payment_method: true },
  });
  assert.equal(created.status, 201, created.text);
  assertMatchesOpenApi("POST", "/site/v1/orders", created);
  order = { id: created.body.order.id, orderNo: created.body.order.order_no, token: created.body.link.token };

  const intent = pay.intentOf(order.id);
  assert.ok(intent);
  pay.pay(intent.id);
  const raw = pay.event("payment_intent.succeeded", pay.intentObject(intent.id), { created: api.clock.now() });
  const paid = await deliverWebhook(api.app, raw, pay.sign(raw, api.clock.now()));
  assert.equal(paid.status, 200, JSON.stringify(paid.body));
});
after(async () => {
  await site?.close();
  await smtp?.close();
  await api.close();
});

const T1 = { code: "NRT-T1", name: { zh: "第 1 航站楼" }, terminal: true, meeting_point: { zh: "1 楼到达大厅南口", ja: "1階到着ロビー南" }, pickup_point: { zh: "1 楼 18 号乘车处" } };
const T2 = { code: "NRT-T2", name: { zh: "第 2 航站楼" }, terminal: true, meeting_point: { zh: "1 楼到达大厅" }, pickup_point: null };

async function guestGuide(): Promise<any[]> {
  const res = await site.call("GET", "/site/v1/order", { token: order.token });
  assertMatchesOpenApi("GET", "/site/v1/order", res);
  assert.equal(res.status, 200, res.text);
  assert.doesNotMatch(res.text, /停用的航站楼|pickup_point_confirmed/);
  return res.body.meeting_guide;
}

/** 中标的供应商派车，拿司机链接 */
async function dispatchedToken(): Promise<string> {
  const winner = (await api.db.owner.query<{ tenant_id: string }>("select tenant_id from orders where id = $1", [order.id])).rows[0]!.tenant_id;
  const side = winner === m.a.tenantId ? m.a : m.b;
  const who = { ...side, adminToken: await tenantLogin(api, side.adminEmail) };
  const res = await ok(assign(api, who, order.id, (await newDriver(api, who)).id, (await newVehicle(api, who, m.ids.biz7)).id));
  return res.driver_link.token;
}

test("官网订单页：列出在用航站楼的集合地点和已核实的乘车处；待确认的乘车处、停用的航站楼不出现", async () => {
  assert.deepEqual(await guestGuide(), [T1, T2]);
  const res = await site.call("GET", "/site/v1/order", { token: order.token });
  assert.doesNotMatch(res.text, /待车队确认/);
});

test("司机页和客人邮件（确认、司机信息）：同样的集合地点和已核实的乘车处", async () => {
  const token = await dispatchedToken();
  const trip = await api.call("GET", "/driver/v1/trip", { token });
  assertMatchesOpenApi("GET", "/driver/v1/trip", trip);
  assert.equal(trip.status, 200, trip.text);
  assert.deepEqual(trip.body.order.meeting_guide, [T1, T2]);
  assert.doesNotMatch(trip.text, /待车队确认|停用的航站楼/);

  await site.app.notificationJobs.tick();
  const guestMails = smtp.messages.filter((message) => message.to.includes(GUEST_EMAIL)).map((message) => decodedMailText(message.data)).filter((text) => text.includes(order.orderNo));
  const confirmed = guestMails.find((text) => text.includes("订单已确认"));
  const assigned = guestMails.find((text) => text.includes("已安排司机"));
  assert.ok(confirmed && assigned, guestMails.join("\n----\n"));
  for (const text of [confirmed, assigned]) {
    assert.ok(text.includes("\n集合地点：第 1 航站楼：1 楼到达大厅南口；第 2 航站楼：1 楼到达大厅\n乘车处：第 1 航站楼：1 楼 18 号乘车处\n"), text);
    assert.doesNotMatch(text, /待车队确认|停用的航站楼/);
  }
});

test("运营后台改了说明、核实了乘车处，订单页跟着变（不做快照）；全清掉以后是空数组", async () => {
  await patchPlace(terminals["t2"] as string, { pickup_point_confirmed: true });
  assert.deepEqual(await guestGuide(), [T1, { ...T2, pickup_point: { zh: "待车队确认的乘车处" } }]);
  await patchPlace(terminals["t2"] as string, { meeting_point: null, pickup_point: null });
  await patchPlace(terminals["t1"] as string, { meeting_point: null, pickup_point: null });
  assert.deepEqual(await guestGuide(), []);
});

test("送机单不显示集合地点；供应商 A 的司机链接看不到供应商 B 的单", async () => {
  await patchPlace(m.ids.narita, { meeting_point: { zh: "机场本身的说明" } });
  const tokenOf = async (side: "a" | "b", direction: "pickup" | "dropoff"): Promise<{ id: string; token: string }> => {
    const who = { ...m[side], adminToken: await tenantLogin(api, m[side].adminEmail) };
    const seeded = await seedOrder(api, m, side, { serviceAt: new Date(api.clock.now().getTime() + 3 * 3_600_000), direction });
    const res = await ok(assign(api, who, seeded.id, (await newDriver(api, who)).id, (await newVehicle(api, who, m.ids.biz7)).id));
    return { id: seeded.id, token: res.driver_link.token };
  };
  const dropoff = await tokenOf("a", "dropoff");
  const seen = await api.call("GET", "/driver/v1/trip", { token: dropoff.token });
  assert.equal(seen.status, 200, seen.text);
  assert.deepEqual(seen.body.order.meeting_guide, []);

  const pickupB = await tokenOf("b", "pickup");
  const own = await api.call("GET", "/driver/v1/trip", { token: pickupB.token });
  assert.deepEqual(own.body.order.meeting_guide, [{ code: "NRT", name: { zh: "成田机场" }, terminal: false, meeting_point: { zh: "机场本身的说明" }, pickup_point: null }]);
  const [, random] = pickupB.token.split(".") as [string, string];
  const crossed = await api.call("GET", "/driver/v1/trip", { token: `nzd_${m.a.tenantId.replaceAll("-", "")}.${random}` });
  assert.equal(crossed.status, 401);
  assert.doesNotMatch(crossed.text, /机场本身的说明/);
});
