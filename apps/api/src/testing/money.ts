/**
 * 取消、改单、事后加收的集成测试共用的搭建（M3-03）：经真实接口下单付款（testing/sales-flow.ts）、派车并履约到完成、
 * 平台员工和供应商重新登录（测试里时钟一拨就是几天，令牌会过期）。数据都在测试里构造，测试结束随 schema 一起删除（规则 1）。
 */
import { TEST_PASSWORD, type TestApi } from "./api.ts";
import { assign, newDriver, newVehicle } from "./dispatch.ts";
import { type Market, ok } from "./market.ts";

/** 平台员工重新登录（令牌 8 小时过期）。 */
export async function platformLogin(api: TestApi, email: string): Promise<string> {
  return (await ok(api.platformLogin({ body: { email, password: TEST_PASSWORD } }))).access_token;
}

/** 供应商用户重新登录。 */
export async function tenantLogin(api: TestApi, email: string): Promise<string> {
  return (await ok(api.tenantLogin({ body: { email, password: TEST_PASSWORD } }))).access_token;
}

/**
 * 把测试时钟拨到这张单可以回传「接到客人」「完成」的时刻（用车前 3 小时，ADR 0064；M4-33 起供应商调度接口也受这个窗口限制）。
 * 时钟只往前走：已经过了就不动。
 */
export async function reachFulfilmentWindow(api: TestApi, orderId: string): Promise<void> {
  const row = (await api.db.owner.query<{ service_at: Date }>("select service_at from orders where id = $1", [orderId])).rows[0];
  if (row === undefined) throw new Error("没有这张单");
  const gap = row.service_at.getTime() - 3 * 3_600_000 - api.clock.now().getTime();
  if (gap > 0) api.clock.advance(gap);
}

/**
 * 市场里的令牌（平台超管、两家供应商的管理员、平台员工）全部重新登录，原地换掉。
 * 给拨过时钟（如 `reachFulfilmentWindow`）、之后还要用 `m.*` 里令牌的测试用：同一个文件后面的测试照常拿 `m.*` 就行。
 */
export async function reloginMarket(api: TestApi, m: Market): Promise<void> {
  m.root = await platformLogin(api, "root@platform.test");
  m.a.adminToken = await tenantLogin(api, m.a.adminEmail);
  m.b.adminToken = await tenantLogin(api, m.b.adminEmail);
  for (const staff of Object.values(m.staff)) staff.token = await platformLogin(api, staff.email);
}

/**
 * 派车、出发、到达、接到客人、完成（供应商调度接口）。
 * 派车在现在的时钟下做；回传前先把时钟拨进窗口（`reachFulfilmentWindow`），所以调用方手里拨之前拿的令牌可能已经过期，之后要用的重新登录。
 */
export async function completeOrder(api: TestApi, m: Market, side: "a" | "b", orderId: string, until: "assigned" | "in_service" | "completed" = "completed"): Promise<void> {
  const who = { ...m[side], adminToken: await tenantLogin(api, m[side].adminEmail) };
  await ok(assign(api, who, orderId, (await newDriver(api, who)).id, (await newVehicle(api, who, m.ids.biz7)).id));
  if (until === "assigned") return;
  await reachFulfilmentWindow(api, orderId);
  const token = await tenantLogin(api, m[side].adminEmail);
  for (const type of ["departed", "arrived", "picked_up"]) await ok(api.call("POST", `/tenant/v1/orders/${orderId}/events`, { token, body: { type } }));
  if (until === "in_service") return;
  await ok(api.call("POST", `/tenant/v1/orders/${orderId}/events`, { token, body: { type: "completed" } }));
}

/** 一张 JPEG（格式按开头的字节判断，内容是什么不重要）。 */
export const RECEIPT_JPEG = Buffer.concat([Buffer.from([0xff, 0xd8, 0xff, 0xe0]), Buffer.alloc(200, 7)]);

/** 供应商后台上传一张票据，返回照片编号。 */
export async function uploadReceipt(api: TestApi, token: string, orderId: string): Promise<string> {
  const res = await api.app.inject({ method: "POST", url: `/tenant/v1/orders/${orderId}/files?kind=receipt`, headers: { authorization: `Bearer ${token}`, "content-type": "image/jpeg" }, payload: RECEIPT_JPEG });
  if (res.statusCode !== 201) throw new Error(`上传票据失败：${res.statusCode} ${res.body}`);
  return (res.json() as { file: { id: string } }).file.id;
}

/**
 * 汇率中心写一批以美元为基准的汇率（测试里现场给的数，不是业务数据），取数时间默认是测试时钟的现在，并让汇率中心重新读。
 * 司机未到的固定补偿（M11-13）换成客人币种要用汇率中心 48 小时内的 USD 汇率。同一时刻再写一次就改成新给的汇率。
 */
export async function seedCentralRates(api: TestApi, rates: Readonly<Record<string, string>>, asOf: Date = api.clock.now()): Promise<void> {
  const fetchId = (await api.db.owner.query<{ id: string }>("insert into fx_fetches (started_at, finished_at, trigger, source, status, source_as_of) values ($1, $1, 'schedule', 'fx.test', 'accepted', $1) returning id", [asOf])).rows[0]?.id;
  for (const [quote, rate] of Object.entries(rates)) {
    await api.db.owner.query(
      "insert into fx_rates (base, quote, rate, as_of, fetched_at, source, fetch_id) values ('USD', $1, $2::numeric, $3, $3, 'fx.test', $4) on conflict (base, quote, as_of) do update set rate = excluded.rate, fetch_id = excluded.fetch_id",
      [quote, rate, asOf, fetchId],
    );
  }
  api.app.fxCenter.invalidate();
}

/** 给这一单记一张客人上传的交通费凭证（`guest_receipt`，M11-13；和官网订单链接上传的一样：没有司机链接、没有供应商用户）。返回照片编号。 */
export async function addGuestReceipt(api: TestApi, tenantId: string, orderId: string): Promise<string> {
  const row = await api.db.owner.query<{ id: string }>(
    "insert into order_files (tenant_id, order_id, kind, content_type, byte_size, sha256, data, uploaded_at) values ($1, $2, 'guest_receipt', 'image/jpeg', $3, repeat('b', 64), $4, $5) returning id",
    [tenantId, orderId, RECEIPT_JPEG.length, RECEIPT_JPEG, api.clock.now()],
  );
  return (row.rows[0] as { id: string }).id;
}
