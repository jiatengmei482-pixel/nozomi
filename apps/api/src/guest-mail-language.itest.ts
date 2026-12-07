/**
 * M11-04 第 6 个 PR（ADR 0113 第 5 节）：客人邮件按下单时的语言发。连真实的 PostgreSQL 和本机的假 SMTP，收款用替身。
 * - 官网下单带 `lang`：ja / en 记进 `orders.guest_lang`，不带是 zh，别的值 400；
 * - 日文、英文订单付款后的客人确认邮件：发送记录的 locale 是 ja / en，主题正文是那种语言，链接带 `?lang=`、打得开，HTML 版标 lang；
 *   同一单给供应商的仍是中文（zh-CN）；查订单重发的订单链接也按订单的语言；
 * - 日文订单嵌进句子的变量（改动项目、修改没成功的原因和建议、用车提醒说明）也是日文、接得上句子；
 * - OTA（/sales/v1）下的单是 zh、不收 `lang`；以前的单（迁移前插的行没有这一列的值）按默认值是 zh；库的检查约束只认三种；供应商改不了这一列。
 */
import { after, before, beforeEach, test } from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { withTenantTx } from "./db/context.ts";
import { type TestApi, createTestApi } from "./testing/api.ts";
import { seedOrder } from "./testing/dispatch.ts";
import { type FakeSmtp, type FakeSmtpMessage, decodedMailHtml, decodedMailText, startFakeSmtp } from "./testing/fake-integrations.ts";
import { type Market, buildMarket, newChannel, salesCredentials } from "./testing/market.ts";
import { assertMatchesOpenApi } from "./testing/openapi.ts";
import { FakePaymentProvider, deliverWebhook } from "./testing/payments.ts";
import { type SalesFlow, salesFlow } from "./testing/sales-flow.ts";
import { type SiteApi, siteApi } from "./testing/site.ts";

const HOUR = 3_600_000;

let api: TestApi;
let m: Market;
let pay: FakePaymentProvider;
let smtp: FakeSmtp;
let site: SiteApi;
let other: SalesFlow;
let serviceClock = 0;
let ipClock = 0;

before(async () => {
  pay = new FakePaymentProvider();
  smtp = await startFakeSmtp();
  api = await createTestApi({ payments: pay });
  m = await buildMarket(api);
  const channelId = (await newChannel(api, m.staff.cm1.token, { name: "NOZOMI 官网" })).id;
  const client = await salesCredentials(api, m, channelId);
  const smtpEnv = { SMTP_HOST: smtp.host, SMTP_PORT: String(smtp.port), SMTP_ENCRYPTION: "none", SMTP_USERNAME: "mailer", SMTP_PASSWORD: "fake-smtp-password-Lg4", SMTP_FROM_NAME: "NOZOMI", SMTP_FROM_ADDRESS: "noreply@example.test" };
  site = await siteApi(api, client.clientId, pay, smtpEnv, { integrationSecretsTtlMs: 0 });
  other = await salesFlow(api, m, pay);
});

after(async () => {
  await site?.close();
  await smtp?.close();
  await api.close();
});

beforeEach(async () => {
  await api.db.owner.query("update notification_events set expanded_at = coalesce(expanded_at, now())");
  await api.db.owner.query("update notifications set status = 'expired', last_error_code = 'ORDER_STATE_CHANGED', lease_token = null, lease_until = null where status in ('pending', 'sending')");
  smtp.reset();
});

const nextIp = (): string => `198.51.100.${(ipClock++ % 200) + 1}`;

function nextService(): string {
  serviceClock += 1;
  const at = new Date(api.clock.now().getTime() + 10 * 24 * HOUR + serviceClock * HOUR);
  return new Date(at.getTime() + 9 * HOUR).toISOString().slice(0, 16);
}

async function quoteId(ip: string): Promise<string> {
  api.clock.advance(1_000);
  const quotes = await site.call("POST", "/site/v1/quotes", { ip, body: { category: "airport_transfer", city_id: m.ids.tokyo, airport_id: m.ids.narita, direction: "pickup", address: { lng: 139.7, lat: 35.6 }, service_local: nextService(), passengers: 2, luggage: 1 } });
  assert.equal(quotes.status, 200, quotes.text);
  const quote = quotes.body.quotes.find((row: any) => row.vehicle_group.id === m.ids.biz7);
  assert.ok(quote, quotes.text);
  return quote.quote_id;
}

/** 官网下单；`lang` 为 undefined 时请求体里没有这一项 */
async function order(email: string, lang?: unknown) {
  const ip = nextIp();
  const quote = await quoteId(ip);
  api.clock.advance(1_000);
  return site.call("POST", "/site/v1/orders", {
    ip,
    headers: { "idempotency-key": randomUUID() },
    body: { quote_id: quote, passenger: { name: "山田太郎", phone: "+81 90-1234-5678", email }, flight_no: "NH211", dropoff_address: "東京駅八重洲口", save_payment_method: true, ...(lang === undefined ? {} : { lang }) },
  });
}

async function placed(email: string, lang?: "zh" | "ja" | "en"): Promise<{ id: string; orderNo: string }> {
  const res = await order(email, lang);
  assert.equal(res.status, 201, res.text);
  assertMatchesOpenApi("POST", "/site/v1/orders", res);
  return { id: res.body.order.id, orderNo: res.body.order.order_no };
}

async function payFor(orderId: string): Promise<void> {
  const intent = pay.intentOf(orderId);
  assert.ok(intent);
  pay.pay(intent.id);
  const raw = pay.event("payment_intent.succeeded", pay.intentObject(intent.id), { created: api.clock.now() });
  const res = await deliverWebhook(api.app, raw, pay.sign(raw, api.clock.now()));
  assert.equal(res.status, 200, JSON.stringify(res.body));
}

const guestLangOf = async (orderId: string): Promise<string> => (await api.db.owner.query("select guest_lang from orders where id = $1 and status <> 'rescued'", [orderId])).rows[0]?.guest_lang;
const rowsOf = async (orderId: string): Promise<any[]> => (await api.db.owner.query("select * from notifications where order_id = $1 order by audience, recipient", [orderId])).rows;
const mailTo = (email: string): FakeSmtpMessage | undefined => smtp.messages.find((message) => message.to.includes(email));
/**
 * 邮件头里的主题：可能折成几行；有非 ASCII 字时是几段 RFC 2047 编码（B 或 Q），一个字可能被拆在两段之间——
 * 所以几段先按字节连起来再按 UTF-8 解（同 email-login-exposure.qa.itest.ts）。
 */
function subjectOf(message: FakeSmtpMessage): string {
  const head = message.data.split(/\r?\n\r?\n/)[0] ?? "";
  const line = (/^Subject: (.*(?:\r?\n[ \t].*)*)$/im.exec(head)?.[1] ?? "").replace(/\r?\n[ \t]+/g, " ");
  const parts = [...line.matchAll(/=\?UTF-8\?([BQ])\?([^?]*)\?=/gi)];
  if (parts.length === 0) return line;
  const bytes = parts.map(([, kind, text]) => ((kind as string).toUpperCase() === "B" ? Buffer.from(text as string, "base64").toString("latin1") : (text as string).replace(/_/g, " ").replace(/=([0-9A-F]{2})/gi, (_, hex: string) => String.fromCharCode(parseInt(hex, 16))))).join("");
  return Buffer.from(bytes, "latin1").toString("utf8");
}
const htmlLangOf = (message: FakeSmtpMessage): string | null => /<html lang="([^"]+)">/.exec(decodedMailHtml(message.data) ?? "")?.[1] ?? null;

test("官网下单：lang=ja / en 记进订单，不带是 zh；不认识的语言 400（不建单）", async () => {
  for (const lang of ["ja", "en", "zh"] as const) {
    const created = await placed(`guest.lang.${lang}.${randomUUID().slice(0, 6)}@example.com`, lang);
    assert.equal(await guestLangOf(created.id), lang, lang);
  }
  const plain = await placed(`guest.lang.none.${randomUUID().slice(0, 6)}@example.com`);
  assert.equal(await guestLangOf(plain.id), "zh", "不带 lang 按中文");
  const before = (await api.db.owner.query("select count(*)::int as n from orders")).rows[0].n;
  for (const bad of ["fr", "JA", "zh-CN", "", 1, null]) {
    const res = await order(`guest.lang.bad@example.com`, bad);
    assert.equal(res.status, 400, `${JSON.stringify(bad)}：${res.text}`);
    assert.equal(res.body.error.code, "VALIDATION_FAILED");
    assertMatchesOpenApi("POST", "/site/v1/orders", res);
  }
  assert.equal((await api.db.owner.query("select count(*)::int as n from orders")).rows[0].n, before, "错的语言不建单");
});

test("日文订单：付款后客人确认邮件的记录 locale 是 ja、主题正文是日文、链接带 lang=ja 且打得开、HTML 标 ja；同一单给供应商的是中文 zh-CN", async () => {
  const email = `guest.ja.${randomUUID().slice(0, 6)}@example.com`;
  const created = await placed(email, "ja");
  await payFor(created.id);
  await site.app.notificationJobs.tick();
  const rows = await rowsOf(created.id);
  const guest = rows.find((row) => row.audience === "guest" && row.event === "order.confirmed");
  assert.ok(guest, JSON.stringify(rows.map((row) => [row.audience, row.event])));
  assert.deepEqual([guest.locale, guest.status], ["ja", "sent"]);
  const tenantRows = rows.filter((row) => row.audience === "tenant");
  assert.ok(tenantRows.length >= 1);
  assert.ok(tenantRows.every((row) => row.locale === "zh-CN"), JSON.stringify(tenantRows.map((row) => row.locale)));

  const mail = mailTo(email);
  assert.ok(mail, "客人没收到邮件");
  assert.equal(subjectOf(mail), `【MoveGlobal】ご予約が確定しました：${created.orderNo}`);
  const text = decodedMailText(mail.data).replace(/\r\n/g, "\n");
  assert.match(text, /^山田太郎 様\n\nお支払いを確認し、ご予約が確定しました。/);
  assert.match(text, new RegExp(`\\n予約番号：${created.orderNo}\\n`));
  assert.match(text, /\nご利用日時：\d{4}年\d{1,2}月\d{1,2}日\([日月火水木金土]\) \d{2}:\d{2}（現地時間）\n/);
  assert.match(text, /\nお支払い金額：JPY [\d,]+/);
  assert.match(text, /\n料金について：/);
  assert.doesNotMatch(text, /订单|用车|司机|查看和管理/, "没有中文模板的字");
  const url = /https?:\/\/[^\s]+\/book\/order\?lang=ja#(nzo_[A-Za-z0-9_-]{43})/.exec(text);
  assert.ok(url, text);
  const opened = await site.call("GET", "/site/v1/order", { token: url[1] as string, ip: nextIp() });
  assert.equal(opened.status, 200, opened.text);
  assert.equal(opened.body.order.order_no, created.orderNo);
  assert.equal(htmlLangOf(mail), "ja");

  const tenantMail = smtp.messages.find((message) => !message.to.includes(email));
  assert.ok(tenantMail, "供应商没收到");
  assert.match(subjectOf(tenantMail), /^新订单：/);
  assert.match(decodedMailText(tenantMail.data), /你有一张新订单/);
  assert.equal(htmlLangOf(tenantMail), "zh-Hans");
});

test("日文订单：嵌进句子的变量（改动的项目、修改没成功的原因和建议、用车提醒的说明）是日文、接得上句子、没有「。。」", async () => {
  const email = `guest.ja.vars.${randomUUID().slice(0, 6)}@example.com`;
  const created = await placed(email, "ja");
  await payFor(created.id);
  await site.app.notificationJobs.tick();
  const tenantId = (await api.db.owner.query("select tenant_id from orders where id = $1", [created.id])).rows[0].tenant_id as string;
  const events: Array<[string, Record<string, unknown>]> = [
    ["order.changed", { fields: ["flight_no", "passengers"] }],
    ["order.change_declined", { fields: ["service_time"], advice: "policy" }],
    ["order.change_declined", { fields: ["luggage"], advice: "payment_failed" }],
    ["order.service_reminder", {}],
  ];
  const texts: string[] = [];
  for (const [event, data] of events) {
    smtp.reset();
    if (event === "order.service_reminder") {
      // 用车提醒走真实的扫描：把用车时间挪到 23 小时后（同 notifications.itest.ts 的提醒用例）
      const serviceAt = (await api.db.owner.query<{ service_at: Date }>("select service_at from orders where id = $1", [created.id])).rows[0]!.service_at;
      const hoursLeft = (serviceAt.getTime() - api.clock.now().getTime()) / HOUR;
      await api.db.owner.query("update orders set service_at = service_at - make_interval(secs => $2::double precision), confirmed_at = confirmed_at - interval '30 days' where id = $1", [created.id, (hoursLeft - 23) * 3600]);
      assert.ok((await site.app.notificationJobs.sweepReminders()) >= 1);
    } else {
      await api.db.owner.query("insert into notification_events (tenant_id, event, order_id, dedupe_key, data, occurred_at) values ($1, $2, $3, $4, $5, $6)", [tenantId, event, created.id, `ja-vars:${randomUUID()}`, JSON.stringify(data), api.clock.now()]);
    }
    await site.app.notificationJobs.tick();
    const mail = mailTo(email);
    assert.ok(mail, `${event} 没发给客人`);
    const text = decodedMailText(mail.data).replace(/\r\n/g, "\n");
    assert.doesNotMatch(text, /。。|订单|用车|司机|修改|没有|确认|航班|行李/, `${event} 里有中文或「。。」：\n${text}`);
    texts.push(text);
  }
  const [changed, declinedPolicy, declinedPayment, reminder] = texts as [string, string, string, string];
  assert.match(changed, /\n\nご予約の変更が反映されました。変更した項目：便名、人数。\n\n/);
  assert.match(declinedPolicy, /\n\n申し訳ございません。ご依頼の変更（ご利用日時）は確認が取れなかったため、反映されませんでした。ご予約は元のご予約のとおりです。変更時に差額をお支払いいただいた場合は、同じお支払い方法に返金します。ご利用にならない場合は、キャンセルポリシーに沿ってご予約ページからキャンセルできます。\n\n/);
  assert.match(declinedPayment, /\n\n申し訳ございません。ご依頼の変更（荷物）は保存済みのお支払い方法で差額をお支払いいただけなかったため、反映されませんでした。ご予約は元のご予約のとおりです。/);
  assert.match(reminder, /\n\nまもなくご利用日時です。ドライバーは便の到着時刻に合わせて到着口でお待ちします。\n\n/);
});

test("英文订单：确认邮件是英文，链接带 lang=en；查订单重发的订单链接邮件也是英文", async () => {
  const email = `guest.en.${randomUUID().slice(0, 6)}@example.com`;
  const created = await placed(email, "en");
  await payFor(created.id);
  await site.app.notificationJobs.tick();
  const mail = mailTo(email);
  assert.ok(mail);
  assert.equal(subjectOf(mail), `[MoveGlobal] Booking confirmed: ${created.orderNo}`);
  const text = decodedMailText(mail.data).replace(/\r\n/g, "\n");
  assert.match(text, /^Hello 山田太郎,\n\nWe have received your payment/);
  assert.match(text, /\nPickup time: (Sun|Mon|Tue|Wed|Thu|Fri|Sat), [A-Z][a-z]{2} \d{1,2}, \d{4}, \d{2}:\d{2} \(local time\)\n/);
  assert.match(text, /\/book\/order\?lang=en#nzo_/);
  assert.equal(htmlLangOf(mail), "en");

  smtp.reset();
  const lookup = await site.call("POST", "/site/v1/orders/lookup", { ip: nextIp(), body: { order_no: created.orderNo, email } });
  assert.equal(lookup.status, 202, lookup.text);
  await site.app.backgroundIdle();
  await site.app.notificationJobs.tick();
  const row = (await rowsOf(created.id)).find((item) => item.event === "order.view_link");
  assert.equal(row?.locale, "en");
  const link = mailTo(email);
  assert.ok(link);
  assert.equal(subjectOf(link), `[MoveGlobal] Your order link: ${created.orderNo}`);
  assert.match(decodedMailText(link.data), /\/book\/order\?lang=en#nzo_/);
});

test("中文订单照旧：locale zh-CN、中文模板，链接带 lang=zh；HTML 标 zh-Hans", async () => {
  const email = `guest.zh.${randomUUID().slice(0, 6)}@example.com`;
  const created = await placed(email);
  await payFor(created.id);
  await site.app.notificationJobs.tick();
  const guest = (await rowsOf(created.id)).find((row) => row.audience === "guest");
  assert.equal(guest?.locale, "zh-CN");
  const mail = mailTo(email);
  assert.ok(mail);
  assert.equal(subjectOf(mail), `【MoveGlobal】预订已确认：${created.orderNo}`);
  const text = decodedMailText(mail.data).replace(/\r\n/g, "\n");
  assert.match(text, /\n用车时间：\d{4}-\d{2}-\d{2} \d{2}:\d{2}（当地时间）\n/, "中文的时间写法不变");
  assert.match(text, /\/book\/order\?lang=zh#nzo_/);
  assert.equal(htmlLangOf(mail), "zh-Hans");
});

test("OTA 下的单是 zh，/sales/v1 下单不收 lang；没有客人邮件（客人由渠道通知），供应商的是 zh-CN", async () => {
  const created = await other.paidOrder({ serviceTime: new Date(api.clock.now().getTime() + 300 * HOUR).toISOString() });
  assert.equal(await guestLangOf(created.id), "zh");
  await site.app.notificationJobs.tick();
  const rows = await rowsOf(created.id);
  assert.ok(rows.length >= 1);
  assert.ok(rows.every((row) => row.audience === "tenant" && row.locale === "zh-CN"), JSON.stringify(rows.map((row) => [row.audience, row.locale])));
  const rejected = await api.call("POST", "/sales/v1/orders", { token: await other.token(), headers: { "idempotency-key": randomUUID() }, body: { quote_id: "QT20261007AAAAAAAAAA", passenger: { name: "山田太郎", phone: "+81 90-1234-5678", email: "ota.guest@example.com" }, lang: "ja" } });
  assert.equal(rejected.status, 400, rejected.text);
  assert.match(rejected.text, /lang/, "OTA 接口没有 lang 这一项（监工 2026-12-06）");
});

test("以前的单（插入时没写这一列）按默认值是 zh；库只认 zh / ja / en；供应商改不了客人语言", async () => {
  const seeded = await seedOrder(api, m, "a", { serviceAt: new Date(api.clock.now().getTime() + 400 * HOUR) });
  assert.equal(await guestLangOf(seeded.id), "zh");
  await assert.rejects(api.db.owner.query("update orders set guest_lang = 'fr' where id = $1", [seeded.id]), (err: unknown) => (err as { code?: string }).code === "23514");
  await assert.rejects(api.db.owner.query("update orders set guest_lang = null where id = $1", [seeded.id]), (err: unknown) => (err as { code?: string }).code === "23502");
  await assert.rejects(withTenantTx(api.db.pool, m.a.tenantId, (db) => db.query("update orders set guest_lang = 'en' where tenant_id = $1 and id = $2", [m.a.tenantId, seeded.id])));
  assert.equal(await guestLangOf(seeded.id), "zh");
});
