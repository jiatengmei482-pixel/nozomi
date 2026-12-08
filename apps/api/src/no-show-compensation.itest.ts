/**
 * M11-13 司机未到的赔付（运营一侧，ADR 0117）：全额退款 + 另找交通的费用 + 固定补偿 US$70。真实接口、真实 PostgreSQL，收款服务用替身。
 * - 固定补偿：赔付表的一项（默认 7000 美分），按判定时汇率中心的 USD 汇率换成订单币种、向上取整；汇率记进赔付记录；进线下打款（退款不能超过原来付的钱）；
 *   复核批准时用发起时记下的汇率；客人付美元时不换；没有 48 小时内的汇率 409 `FX_RATE_UNAVAILABLE`；
 * - 谁出：责任在供应商——固定补偿并进「赔付」应扣款项；责任在平台——供应商 0；
 * - 凭证：这一单没有客人上传的交通费凭证时，交通费不能批（409 `RECEIPT_REQUIRED`），只赔全额退款 + 固定补偿；
 * - 改固定补偿的金额走赔付表的双人复核；
 * - 规则 2 / 4：别的供应商看不到这张工单；这一单的供应商看不到客人那边的金额和汇率。
 * 汇率、订单、凭证都在测试里现场构造，随测试 schema 一起删除（规则 1）。
 */
import { after, before, test } from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { DEFAULT_COMPENSATION_TABLE } from "@nozomi/domain";
import { withTenantTx } from "./db/context.ts";
import { type TestApi, createTestApi } from "./testing/api.ts";
import { deniedByDatabase } from "./testing/db.ts";
import { DROPOFF, type Market, type Staff, addStaff, allKeys, buildMarket, newChannel, ok, salesCredentials } from "./testing/market.ts";
import { RECEIPT_JPEG, platformLogin, seedCentralRates, tenantLogin } from "./testing/money.ts";
import { assertMatchesOpenApi } from "./testing/openapi.ts";
import { FakePaymentProvider, deliverWebhook } from "./testing/payments.ts";
import { type SalesFlow, salesFlow } from "./testing/sales-flow.ts";
import { type SiteApi, siteApi } from "./testing/site.ts";

const HOUR = 3_600_000;
const DAY = 24 * HOUR;

let api: TestApi;
let m: Market;
let pay: FakePaymentProvider;
let site: SiteApi;
let flow: SalesFlow;
let ops2: Staff;
let finance: Staff;

before(async () => {
  pay = new FakePaymentProvider();
  api = await createTestApi({ payments: pay });
  m = await buildMarket(api);
  const siteChannel = (await newChannel(api, m.staff.cm1.token, { name: "官网" })).id;
  site = await siteApi(api, (await salesCredentials(api, m, siteChannel)).clientId, pay);
  flow = await salesFlow(api, m, pay);
  ops2 = await addStaff(api, m.root, "ops2@platform.test", "operations");
  finance = await addStaff(api, m.root, "finance@platform.test", "finance");
});
after(async () => {
  await site?.close();
  await api.close();
});

const iso = (ms: number): string => new Date(ms).toISOString().replace(/\.\d{3}Z$/, "Z");
const ops = (): Promise<string> => platformLogin(api, m.staff.operations.email);
const tokyoLocal = (ms: number): string => `${new Date(ms + 9 * HOUR).toISOString().slice(0, 10)}T10:00`;

interface SiteOrder {
  id: string;
  token: string;
  tenantId: string;
  sell: number;
  settlement: number;
}

/** 官网下一单并付款（乙 商务 7 座中标，日元），把时钟拨到用车时间后 20 分钟，客人报告「司机没有到」——系统给运营建一张客人的投诉工单。 */
async function noShowSiteOrder(): Promise<SiteOrder & { ticketId: string }> {
  api.clock.advance(1_000);
  const quoted = await site.call("POST", "/site/v1/quotes", { body: { city_id: m.ids.tokyo, airport_id: m.ids.narita, direction: "pickup", address: { lng: 139.7, lat: 35.6 }, service_local: tokyoLocal(api.clock.now().getTime() + 3 * DAY), passengers: 2, luggage: 1 } });
  assert.equal(quoted.status, 200, quoted.text);
  const quote = quoted.body.quotes.find((q: any) => q.vehicle_group.id === m.ids.biz7);
  api.clock.advance(1_000);
  const placed = await site.call("POST", "/site/v1/orders", { headers: { "idempotency-key": randomUUID() }, body: { quote_id: quote.quote_id, passenger: { name: "李四", phone: "+81 90-0000-1111", email: "guest@example.com" }, flight_no: "NH 211", dropoff_address: "东京站", save_payment_method: true } });
  assert.equal(placed.status, 201, placed.text);
  const orderId = placed.body.order.id as string;
  const intent = pay.intentOf(orderId);
  assert.ok(intent);
  pay.pay(intent.id);
  const raw = pay.event("payment_intent.succeeded", pay.intentObject(intent.id), { created: api.clock.now() });
  assert.equal((await deliverWebhook(api.app, raw, pay.sign(raw, api.clock.now()))).status, 200);
  const row = (await api.db.owner.query("select o.service_at, o.tenant_id, o.settlement_minor, s.sell_minor, s.currency from orders o join order_sales s on s.order_id = o.id and s.supplier_tenant_id = o.tenant_id where o.id = $1", [orderId])).rows[0];
  assert.equal(row.currency, "JPY");
  api.clock.advance(new Date(row.service_at).getTime() + 20 * 60_000 - api.clock.now().getTime());
  const token = placed.body.link.token as string;
  const reported = await site.call("POST", "/site/v1/order/driver-missing", { token });
  assert.equal(reported.status, 200, reported.text);
  return { id: orderId, token, tenantId: row.tenant_id, sell: Number(row.sell_minor), settlement: Number(row.settlement_minor), ticketId: reported.body.ticket.id as string };
}

async function uploadGuestReceipt(token: string): Promise<string> {
  const res = await site.call("POST", "/site/v1/order/files", { token, headers: { "content-type": "image/jpeg" }, body: RECEIPT_JPEG });
  assert.equal(res.status, 201, res.text);
  return res.body.file.id as string;
}

async function quote(ticketId: string, body: unknown): Promise<any> {
  const res = await api.call("POST", `/platform/v1/tickets/${ticketId}/compensation-quote`, { token: await ops(), body });
  assertMatchesOpenApi("POST", "/platform/v1/tickets/{id}/compensation-quote", res);
  return res;
}

async function decide(ticketId: string, body: unknown, token?: string): Promise<any> {
  const res = await api.call("POST", `/platform/v1/tickets/${ticketId}/decide`, { token: token ?? (await ops()), body });
  assertMatchesOpenApi("POST", "/platform/v1/tickets/{id}/decide", res);
  return res;
}

/** 70 美元 × 汇率（十进制字符串）向上取整到日元：独立重算。 */
function ceilJpy(usdMinor: number, rate: string): number {
  const [whole = "0", frac = ""] = rate.split(".");
  const n = BigInt(usdMinor) * BigInt(whole + frac);
  const d = 100n * 10n ** BigInt(frac.length);
  return Number((n + d - 1n) / d);
}

/** 供应商能看到的应答里不该出现的东西（规则 4）：对外价、加价比例、汇率、客人那边的赔付。 */
const TENANT_FORBIDDEN = ["sell", "markup_bp", "fx", "fixed_fx", "refund", "manual_payout", "compensation", "fixed_compensation", "fixed_compensation_usd", "notes"];

test("责任在供应商：试算 = 全额退款 + 交通费 + US$70（按汇率中心的 USD 汇率向上取整到日元）；没有凭证交通费 409；客人传了凭证后能批；赔付记录记下汇率，交通费和固定补偿进线下打款，供应商应扣款项含固定补偿", async () => {
  const order = await noShowSiteOrder();
  await seedCentralRates(api, { JPY: "155.123" });
  const fixed = ceilJpy(7000, "155.123");
  assert.equal(fixed, 10_859, "70 × 155.123 = 10,858.61 → 向上取整 10,859");

  // 没有凭证：交通费不能批（试算、判定都 409），只赔全额退款 + 固定补偿
  const refused = await quote(order.ticketId, { scenario: "driver_no_show", liable_party: "tenant", reimbursement_amount: 3000 });
  assert.deepEqual([refused.status, refused.body.error.code, refused.body.error.details.guest_receipts], [409, "RECEIPT_REQUIRED", 0], refused.text);
  const refusedDecision = await decide(order.ticketId, { outcome: "upheld", note: "司机未到", compensation: { scenario: "driver_no_show", liable_party: "tenant", reimbursement_amount: 3000 } });
  assert.equal(refusedDecision.body.error.code, "RECEIPT_REQUIRED");
  const bare = await quote(order.ticketId, { scenario: "driver_no_show", liable_party: "tenant" });
  assert.equal(bare.status, 200, bare.text);
  const q0 = bare.body.quote;
  assert.equal(q0.order_will_be_cancelled, true, "全额退款走按供应商原因取消");
  assert.deepEqual([q0.customer.compensation.amount, q0.customer.fixed_compensation.amount, q0.customer.reimbursement.amount, q0.customer.manual_payout.amount], [String(order.sell), String(fixed), "0", String(fixed)]);
  assert.deepEqual(q0.customer.fixed_compensation_usd, { amount: "70.00", currency: "USD" });
  assert.deepEqual([q0.customer.fixed_fx.from, q0.customer.fixed_fx.to, q0.customer.fixed_fx.rate], ["USD", "JPY", "155.123"]);
  assert.deepEqual([q0.tenant.ratio_amount.amount, q0.tenant.fixed_compensation.amount, q0.tenant.total.amount], [String(order.settlement), String(fixed), String(order.settlement + fixed)]);

  // 客人在订单页传了凭证：交通费能批
  await uploadGuestReceipt(order.token);
  const withReceipt = (await ok(quote(order.ticketId, { scenario: "driver_no_show", liable_party: "tenant", reimbursement_amount: 3000 }))).quote;
  assert.deepEqual([withReceipt.customer.reimbursement.amount, withReceipt.customer.manual_payout.amount, withReceipt.needs_review], ["3000", String(3000 + fixed), false]);

  const decided = await decide(order.ticketId, { outcome: "upheld", note: "司机未到，客人打车 3,000 日元", compensation: { scenario: "driver_no_show", liable_party: "tenant", reimbursement_amount: 3000 } });
  assert.equal(decided.status, 200, decided.text);
  const c = decided.body.compensation;
  assert.deepEqual([c.order_cancelled, c.refund.amount, c.fixed_compensation.amount, c.reimbursement.amount, c.manual_payout.amount, c.payout_status], [true, "0", String(fixed), "3000", String(3000 + fixed), "pending"]);
  assert.deepEqual([c.fixed_compensation_usd.amount, c.fixed_fx.rate, c.tenant_total.amount], ["70.00", "155.123", String(order.settlement + fixed + 3000)]);
  assert.deepEqual(pay.refundsOf(order.id).map((refund) => refund.amountMinor), [order.sell], "原来付的钱全额退回卡上；固定补偿和交通费不走退款");
  const stored = (await api.db.owner.query("select fixed_usd_minor, fixed_minor, fixed_fx, manual_payout_minor from ticket_compensations where ticket_id = $1", [order.ticketId])).rows[0];
  assert.deepEqual([Number(stored.fixed_usd_minor), Number(stored.fixed_minor), stored.fixed_fx.rate, stored.fixed_fx.from, Number(stored.manual_payout_minor)], [7000, fixed, "155.123", "USD", 3000 + fixed]);
  assert.deepEqual(decided.body.deductions.map((d: any) => [d.kind, d.amount.amount, d.basis.no_show_fixed_minor ?? null]), [["compensation", String(order.settlement + fixed), fixed], ["reimbursement", "3000", null]]);

  // 渠道（官网）看到另付的合计
  const guest = await site.call("GET", "/site/v1/order/tickets", { token: order.token });
  assert.equal(guest.body.items[0].compensation.other_payout.amount, String(3000 + fixed));

  // 财务付完登记
  const paid = await ok(api.call("POST", `/platform/v1/tickets/${order.ticketId}/payout`, { token: await platformLogin(api, finance.email), body: { reference: "WISE-20261208-001" } }));
  assert.equal(paid.compensation.payout_status, "paid");

  // 规则 4：这一单的供应商看得到工单和自己的应扣款项，看不到客人那边的金额、汇率
  const tenantView = await api.call("GET", `/tenant/v1/tickets/${order.ticketId}`, { token: await tenantLogin(api, m.b.adminEmail) });
  assert.equal(tenantView.status, 200, tenantView.text);
  const keys = allKeys(tenantView.body);
  for (const key of TENANT_FORBIDDEN) assert.ok(!keys.has(key), `供应商的工单详情里不该有 ${key}`);
  assert.ok(!JSON.stringify(tenantView.body).includes("155.123"), "供应商看不到判定用的汇率");
});

test("规则 2：别的供应商读不到、回复不了这张司机未到的工单，数据库层面读不到赔付记录（固定补偿、汇率）", async () => {
  const order = await noShowSiteOrder();
  await seedCentralRates(api, { JPY: "150" });
  assert.equal((await decide(order.ticketId, { outcome: "upheld", note: "司机未到", compensation: { scenario: "driver_no_show", liable_party: "tenant" } })).status, 200);
  assert.equal(order.tenantId, m.b.tenantId);
  const other = await tenantLogin(api, m.a.adminEmail);
  assert.equal((await api.call("GET", `/tenant/v1/tickets/${order.ticketId}`, { token: other })).status, 404);
  assert.equal((await api.call("POST", `/tenant/v1/tickets/${order.ticketId}/messages`, { token: other, body: { body: "不是我的单", file_ids: [] } })).status, 404);
  const listed = await ok(api.call("GET", "/tenant/v1/tickets", { token: other }));
  assert.ok(!listed.items.some((item: any) => item.id === order.ticketId));
  for (const tenantId of [m.a.tenantId, m.b.tenantId]) {
    await assert.rejects(withTenantTx(api.db.pool, tenantId, (db) => db.query("select fixed_minor, fixed_fx from ticket_compensations")), deniedByDatabase);
  }
  const deductions = await withTenantTx(api.db.pool, m.a.tenantId, (db) => db.query("select id from tenant_deductions where ticket_id = $1", [order.ticketId]));
  assert.equal(deductions.rowCount, 0, "甲看不到乙的应扣款项");
});

test("责任在平台：客人照样拿全额退款 + US$70，供应商 0、没有应扣款项、不计履约失败；复核批准时用发起时记下的汇率，不按批准那一刻的", async () => {
  const order = await noShowSiteOrder();
  await seedCentralRates(api, { JPY: "150" });
  await uploadGuestReceipt(order.token);
  const claimed = Math.ceil(order.sell / 2);
  const pending = await decide(order.ticketId, { outcome: "upheld", note: "平台把航班号录错，司机没去", compensation: { scenario: "driver_no_show", liable_party: "platform", reimbursement_amount: claimed } });
  assert.equal(pending.status, 202, "交通费达到对外价 50%，要复核");
  assert.equal(pending.body.approval.payload.fixed_fx.rate, "150");
  assert.equal(pending.body.approval.payload.customer_fixed_compensation_minor, 10_500);
  // 复核期间汇率中心换了一批：批准时仍按发起时的 150 算
  api.clock.advance(HOUR);
  await seedCentralRates(api, { JPY: "160" });
  await ok(api.call("POST", `/platform/v1/approvals/${pending.body.approval.id}/approve`, { token: await platformLogin(api, ops2.email), body: {} }));
  const done = await ok(api.call("GET", `/platform/v1/tickets/${order.ticketId}`, { token: await ops() }));
  assert.deepEqual([done.compensation.liable_party, done.compensation.fixed_compensation.amount, done.compensation.manual_payout.amount, done.compensation.tenant_total.amount], ["platform", "10500", String(claimed + 10_500), "0"]);
  assert.deepEqual(done.deductions, []);
  const events = await api.db.owner.query("select 1 from tenant_performance_events where order_id = $1 and kind = 'failure'", [order.id]);
  assert.equal(events.rowCount, 0);
});

test("客人付美元：固定补偿就是 US$70，不用换算（fixed_fx 为空）；汇率中心没有 48 小时内的汇率时，日元的单试算司机未到 409 FX_RATE_UNAVAILABLE，什么都不写", async () => {
  await seedCentralRates(api, { JPY: "150" });
  const token = await flow.token();
  const quoted = await ok(api.call("POST", "/sales/v1/quotes", { token, body: { city_id: m.ids.tokyo, category: "airport_transfer", place_id: m.ids.narita, direction: "pickup", dropoff: DROPOFF, service_time: iso(api.clock.now().getTime() + 3 * DAY), passengers: 2, luggage: 1, currency: "USD", vehicle_group_ids: [m.ids.biz7] } }));
  const offer = quoted.quotes.find((q: any) => q.vehicle_group_id === m.ids.biz7);
  const created = await ok(api.call("POST", "/sales/v1/orders", { token, headers: { "idempotency-key": randomUUID() }, body: { quote_id: offer.quote_id, passenger: { name: "Smith", phone: "+1 415 555 0100", email: "guest@example.com" }, flight_no: "UA 837", dropoff_address: "Tokyo Station", save_payment_method: true } }), 201);
  const intent = pay.intentOf(created.order.id);
  assert.ok(intent);
  pay.pay(intent.id);
  const raw = pay.event("payment_intent.succeeded", pay.intentObject(intent.id), { created: api.clock.now() });
  assert.equal((await deliverWebhook(api.app, raw, pay.sign(raw, api.clock.now()))).status, 200);
  const ticket = await ok(api.call("POST", "/platform/v1/tickets", { token: await ops(), body: { type: "fulfilment_failure", order_id: created.order.id, subject: "司机没来", description: "客人自己打车" } }), 201);
  const usd = (await ok(quote(ticket.ticket.id, { scenario: "driver_no_show", liable_party: "tenant" }))).quote;
  assert.deepEqual([usd.customer.fixed_compensation, usd.customer.fixed_fx], [{ amount: "70.00", currency: "USD" }, null]);
  assert.equal(usd.customer.manual_payout.amount, "70.00");

  // 汇率中心的汇率过了 48 小时：日元的单换算不了固定补偿
  const order = await noShowSiteOrder();
  api.clock.advance(49 * HOUR);
  const stale = await quote(order.ticketId, { scenario: "driver_no_show", liable_party: "tenant" });
  assert.deepEqual([stale.status, stale.body.error.code], [409, "FX_RATE_UNAVAILABLE"], stale.text);
  const decided = await decide(order.ticketId, { outcome: "upheld", note: "司机未到", compensation: { scenario: "driver_no_show", liable_party: "tenant" } });
  assert.deepEqual([decided.status, decided.body.error.code], [409, "FX_RATE_UNAVAILABLE"]);
  assert.equal((await api.db.owner.query("select 1 from ticket_compensations where ticket_id = $1", [order.ticketId])).rowCount, 0);
  assert.equal(pay.refundsOf(order.id).length, 0);
});

test("改固定补偿的金额走赔付表的双人复核：运营发起、财务批准后之后的判定按新金额；不填这一项沿用现在的；超出范围 400", async () => {
  const read = async () => (await ok(api.call("GET", "/platform/v1/compensation-table", { token: await ops() }))).compensation_table;
  const before = await read();
  assert.equal(before.no_show_fixed_usd_minor, DEFAULT_COMPENSATION_TABLE.noShowFixedUsdMinor);
  const base = { customer_bp: Object.fromEntries(before.scenarios.map((s: any) => [s.scenario, s.customer_bp])), minimum_jpy: before.minimum_jpy, reimbursement_cap_bp: before.reimbursement_cap_bp, review_at_or_above_sell_bp: before.review_at_or_above_sell_bp };

  const tooBig = await api.call("POST", "/platform/v1/compensation-table/changes", { token: await ops(), body: { ...base, no_show_fixed_usd_minor: 100_001 } });
  assert.deepEqual([tooBig.status, tooBig.body.error.code, tooBig.body.error.details.issues[0].path], [400, "VALIDATION_FAILED", "/no_show_fixed_usd_minor"]);
  const unchanged = await api.call("POST", "/platform/v1/compensation-table/changes", { token: await ops(), body: base });
  assert.deepEqual([unchanged.status, unchanged.body.error.details.issues[0].reason], [400, "UNCHANGED"], "不填 = 沿用现在的，和现在一样");

  const requested = await api.call("POST", "/platform/v1/compensation-table/changes", { token: await ops(), body: { ...base, no_show_fixed_usd_minor: 8000, note: "业主调整固定补偿" } });
  assertMatchesOpenApi("POST", "/platform/v1/compensation-table/changes", requested);
  assert.equal(requested.status, 202, requested.text);
  assert.match(requested.body.approval.summary, /70\.00 美元 → 80\.00 美元/);
  assert.equal((await read()).no_show_fixed_usd_minor, 7000, "批准前不生效");
  assert.equal((await api.call("POST", `/platform/v1/approvals/${requested.body.approval.id}/approve`, { token: await ops(), body: {} })).body.error.code, "APPROVAL_SELF_REVIEW");
  await ok(api.call("POST", `/platform/v1/approvals/${requested.body.approval.id}/approve`, { token: await platformLogin(api, finance.email), body: {} }));
  const changed = await api.call("GET", "/platform/v1/compensation-table", { token: await ops() });
  assertMatchesOpenApi("GET", "/platform/v1/compensation-table", changed);
  assert.equal(changed.body.compensation_table.no_show_fixed_usd_minor, 8000);

  const order = await noShowSiteOrder();
  await seedCentralRates(api, { JPY: "150" });
  const q = (await ok(quote(order.ticketId, { scenario: "driver_no_show", liable_party: "tenant" }))).quote;
  assert.deepEqual([q.customer.fixed_compensation_usd.amount, q.customer.fixed_compensation.amount], ["80.00", "12000"]);

  // 改别的、不填固定补偿：沿用 80；再改回 70，免得影响别的用例
  const other = await ok(api.call("POST", "/platform/v1/compensation-table/changes", { token: await ops(), body: { ...base, minimum_jpy: 600 } }), 202);
  assert.equal(other.approval.payload.rules.no_show_fixed_usd_minor, 8000);
  await ok(api.call("POST", `/platform/v1/approvals/${other.approval.id}/reject`, { token: await platformLogin(api, finance.email), body: { note: "不改" } }));
  const back = await ok(api.call("POST", "/platform/v1/compensation-table/changes", { token: await ops(), body: { ...base, no_show_fixed_usd_minor: 7000 } }), 202);
  await ok(api.call("POST", `/platform/v1/approvals/${back.approval.id}/approve`, { token: await platformLogin(api, finance.email), body: {} }));
  assert.equal((await read()).no_show_fixed_usd_minor, 7000);
});
