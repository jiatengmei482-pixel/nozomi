/**
 * M11-13 司机未到（客人一侧）：官网订单链接报告「司机没有到」、上传交通费凭证、在工单里补充说明并引用凭证。真实 PostgreSQL，收款服务用替身。
 * - 报告：用车时间前 409；第一次报告记下时间并给运营建一张客人的工单（投诉），重复报告不再建；
 * - 凭证：只认图片、按文件头判断，存为这一单的 guest_receipt；没付款的单不能传；运营和这一单的供应商看得到；
 * - 补充说明：只能引用这张单客人自己传的凭证（别的单的、供应商传的都不行）；别的单的链接看不到这张工单（404）；没有链接 401。
 */
import { after, before, test } from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { type TestApi, createTestApi } from "./testing/api.ts";
import { type Market, buildMarket, newChannel, salesCredentials } from "./testing/market.ts";
import { RECEIPT_JPEG, platformLogin } from "./testing/money.ts";
import { assertMatchesOpenApi } from "./testing/openapi.ts";
import { FakePaymentProvider, deliverWebhook } from "./testing/payments.ts";
import { type SiteApi, siteApi } from "./testing/site.ts";

let api: TestApi;
let m: Market;
let pay: FakePaymentProvider;
let site: SiteApi;

before(async () => {
  pay = new FakePaymentProvider();
  api = await createTestApi({ payments: pay });
  m = await buildMarket(api);
  const siteChannel = (await newChannel(api, m.staff.cm1.token, { name: "官网" })).id;
  site = await siteApi(api, (await salesCredentials(api, m, siteChannel)).clientId, pay);
});
after(async () => {
  await site?.close();
  await api.close();
});

/** 时刻 → 东京当地「YYYY-MM-DDT10:00」（日本没有夏令时，固定 +9 小时） */
const tokyoLocal = (ms: number): string => `${new Date(ms + 9 * 3_600_000).toISOString().slice(0, 10)}T10:00`;

/** 官网下一单（乙 商务 7 座中标）；`paid` 为 false 时不付款。返回订单编号、用车时间、订单链接令牌。 */
async function siteOrder(paid = true): Promise<{ id: string; serviceAt: number; token: string; tenantId: string }> {
  api.clock.advance(1_000);
  const quoted = await site.call("POST", "/site/v1/quotes", { body: { city_id: m.ids.tokyo, airport_id: m.ids.narita, direction: "pickup", address: { lng: 139.7, lat: 35.6 }, service_local: tokyoLocal(api.clock.now().getTime() + 3 * 86_400_000), passengers: 2, luggage: 1 } });
  assert.equal(quoted.status, 200, quoted.text);
  const quote = quoted.body.quotes.find((q: any) => q.vehicle_group.id === m.ids.biz7);
  api.clock.advance(1_000);
  const placed = await site.call("POST", "/site/v1/orders", { headers: { "idempotency-key": randomUUID() }, body: { quote_id: quote.quote_id, passenger: { name: "李四", phone: "+81 90-0000-1111", email: "guest@example.com" }, flight_no: "NH 211", dropoff_address: "东京站", save_payment_method: true } });
  assert.equal(placed.status, 201, placed.text);
  const orderId = placed.body.order.id as string;
  if (paid) {
    const intent = pay.intentOf(orderId);
    assert.ok(intent);
    pay.pay(intent.id);
    const raw = pay.event("payment_intent.succeeded", pay.intentObject(intent.id), { created: api.clock.now() });
    assert.equal((await deliverWebhook(api.app, raw, pay.sign(raw, api.clock.now()))).status, 200);
  }
  const row = (await api.db.owner.query("select service_at, tenant_id from orders where id = $1", [orderId])).rows[0];
  return { id: orderId, serviceAt: new Date(row.service_at).getTime(), token: placed.body.link.token as string, tenantId: row.tenant_id };
}

const upload = (token: string | undefined, body: Buffer, type = "image/jpeg") => site.call("POST", "/site/v1/order/files", { ...(token === undefined ? {} : { token }), headers: { "content-type": type }, body });

test("报告司机没到：用车时间前 409；到点后第一次记下并给运营建一张客人的投诉工单，重复报告不再建；没有链接 401", async () => {
  const order = await siteOrder();
  assert.equal((await site.call("POST", "/site/v1/order/driver-missing")).status, 401);
  const early = await site.call("POST", "/site/v1/order/driver-missing", { token: order.token });
  assert.deepEqual([early.status, early.body.error.code], [409, "DRIVER_MISSING_TOO_EARLY"]);

  api.clock.advance(order.serviceAt + 20 * 60_000 - api.clock.now().getTime());
  const first = await site.call("POST", "/site/v1/order/driver-missing", { token: order.token });
  assertMatchesOpenApi("POST", "/site/v1/order/driver-missing", first);
  assert.equal(first.status, 200, first.text);
  assert.equal(first.body.first_report, true);
  assert.deepEqual([first.body.ticket.type, first.body.ticket.source, first.body.ticket.status], ["complaint", "guest", "open"]);
  const again = await site.call("POST", "/site/v1/order/driver-missing", { token: order.token });
  assert.deepEqual([again.status, again.body.first_report, again.body.ticket], [200, false, null]);

  const tickets = (await api.db.owner.query("select type, source from tickets where order_id = $1", [order.id])).rows;
  assert.deepEqual(tickets, [{ type: "complaint", source: "guest" }], "只建了一张");
  const reported = (await api.db.owner.query("select driver_missing_reported_at from orders where id = $1", [order.id])).rows[0];
  assert.ok(reported.driver_missing_reported_at !== null);
  const list = await site.call("GET", "/site/v1/order/tickets", { token: order.token });
  assert.equal(list.body.items.length, 1, "客人在订单页看得到这张工单");
});

test("上传凭证：只认图片（按文件头）、5 MB 以内、付过款的单；存为 guest_receipt，运营和这一单的供应商看得到", async () => {
  const unpaid = await siteOrder(false);
  const refused = await upload(unpaid.token, RECEIPT_JPEG);
  assert.deepEqual([refused.status, refused.body.error.code], [409, "ORDER_STATE_INVALID"]);

  const order = await siteOrder();
  assert.equal((await upload(undefined, RECEIPT_JPEG)).status, 401);
  const fake = await upload(order.token, Buffer.from("not an image at all"));
  assert.deepEqual([fake.status, fake.body.error.code], [415, "UNSUPPORTED_MEDIA_TYPE"]);
  const mismatch = await upload(order.token, RECEIPT_JPEG, "image/png");
  assert.equal(mismatch.status, 415, "声明的类型和文件头不一致");
  const big = await upload(order.token, Buffer.concat([RECEIPT_JPEG, Buffer.alloc(5 * 1024 * 1024)]));
  assert.equal(big.status, 413);

  const ok = await upload(order.token, RECEIPT_JPEG);
  assertMatchesOpenApi("POST", "/site/v1/order/files", ok);
  assert.equal(ok.status, 201, ok.text);
  assert.deepEqual([ok.body.file.kind, ok.body.file.content_type, ok.body.file.byte_size], ["guest_receipt", "image/jpeg", RECEIPT_JPEG.length]);
  const stored = (await api.db.owner.query("select tenant_id, kind, link_id, uploaded_by from order_files where id = $1", [ok.body.file.id])).rows[0];
  assert.deepEqual(stored, { tenant_id: order.tenantId, kind: "guest_receipt", link_id: null, uploaded_by: null });

  // 数据库约束：客人的凭证不能带司机链接或供应商用户；别的照片仍要二选一
  const someUser = (await api.db.owner.query("select id from tenant_users where tenant_id = $1 limit 1", [order.tenantId])).rows[0].id;
  await assert.rejects(api.db.owner.query("insert into order_files (tenant_id, order_id, kind, content_type, byte_size, sha256, data, uploaded_at, uploaded_by) values ($1, $2, 'guest_receipt', 'image/jpeg', 1, repeat('a', 64), '\\x01', now(), $3)", [order.tenantId, order.id, someUser]), /order_files_uploader/);
  await assert.rejects(api.db.owner.query("insert into order_files (tenant_id, order_id, kind, content_type, byte_size, sha256, data, uploaded_at) values ($1, $2, 'receipt', 'image/jpeg', 1, repeat('a', 64), '\\x01', now())", [order.tenantId, order.id]), /order_files_uploader/);
});

test("补充说明：引用这张单客人自己传的凭证；别的单的、供应商传的不行；别的单的链接看不到这张工单；运营看得到客人的说明和凭证", async () => {
  const order = await siteOrder();
  const other = await siteOrder();
  api.clock.advance(Math.max(order.serviceAt, other.serviceAt) + 20 * 60_000 - api.clock.now().getTime());
  const reported = await site.call("POST", "/site/v1/order/driver-missing", { token: order.token });
  const ticketId = reported.body.ticket.id as string;
  const mine = (await upload(order.token, RECEIPT_JPEG)).body.file.id as string;
  const theirs = (await upload(other.token, RECEIPT_JPEG)).body.file.id as string;

  const url = `/site/v1/order/tickets/${ticketId}/messages`;
  assert.equal((await site.call("POST", url, { body: { body: "x" } })).status, 401);
  assert.equal((await site.call("POST", url, { token: other.token, body: { body: "x" } })).status, 404, "别的单的链接当作不存在");
  const foreign = await site.call("POST", url, { token: order.token, body: { body: "出租车 8,000 日元", file_ids: [theirs] } });
  assert.deepEqual([foreign.status, foreign.body.error.details.issues?.[0]?.reason ?? foreign.body.error.code], [400, "FILE_NOT_FOUND"]);

  const sent = await site.call("POST", url, { token: order.token, body: { body: "司机没来，打车去了酒店，出租车 8,000 日元，收据见附件", file_ids: [mine] } });
  assertMatchesOpenApi("POST", "/site/v1/order/tickets/{id}/messages", sent);
  assert.equal(sent.status, 201, sent.text);
  const messages = (await api.db.owner.query("select author_type, author_id, body, file_ids from ticket_messages where ticket_id = $1", [ticketId])).rows;
  assert.deepEqual(messages.map((row) => [row.author_type, row.author_id, row.file_ids]), [["guest", null, [mine]]]);

  const detail = await api.call("GET", `/platform/v1/tickets/${ticketId}`, { token: await platformLogin(api, m.staff.operations.email) });
  assert.equal(detail.status, 200, detail.text);
  assert.match(JSON.stringify(detail.body), new RegExp(mine), "运营看得到客人引用的凭证");
});
