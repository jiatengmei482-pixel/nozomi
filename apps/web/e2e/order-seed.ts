/**
 * 端到端的订单准备（虚构数据，运行结束随 schema 删除）：
 * - `owner`：用迁移账号连本次运行的 schema（「已经付过款」的订单只能这样写进去）；
 * - `dispatchedOrder`：远期的已付款接机单，经真实接口派好司机和车，返回订单编号、订单号和司机链接（司机页、客人订单页都用它）。
 */
import { randomInt, randomUUID } from "node:crypto";
import { type APIRequestContext, expect } from "@playwright/test";
import { createPool } from "../../api/src/db/pool.ts";
import { publishTransfer } from "./book-new-support.ts";
import { CENTER, type Supplier, type World, createProductByApi, createSupplier, createWorld, post } from "./catalog.ts";

const HOUR = 3_600_000;

export async function owner<T>(run: (client: ReturnType<typeof createPool>) => Promise<T>): Promise<T> {
  const url = process.env["E2E_DATABASE_OWNER_URL"];
  if (!url) throw new Error("global-setup 没有准备好数据库连接");
  const client = createPool(url, { max: 1 });
  try {
    return await run(client);
  } finally {
    await client.end();
  }
}

/** 远期（`serviceAt`）的已付款接机单，经真实接口派车，返回司机链接。 */
export async function dispatchedOrder(request: APIRequestContext, serviceAt: number): Promise<{ orderId: string; orderNo: string; path: string }> {
  const world = await createWorld(request);
  const supplier = await createSupplier(request, world);
  const product = await createProductByApi(request, supplier, world, "airport_transfer");
  const local = new Date(serviceAt + 9 * HOUR).toISOString().slice(0, 16);
  const alphabet = "0123456789ABCDEFGHJKLMNPQRSTUVWXYZ";
  const orderNo = `NZ${new Date().toISOString().slice(0, 10).replaceAll("-", "")}${Array.from({ length: 8 }, () => alphabet[randomInt(alphabet.length)]).join("")}`;
  const orderId = await owner(async (db) => {
    const inserted = await db.query<{ id: string }>(
      `insert into orders (tenant_id, order_no, status, category, city_id, place_id, direction, product_id, product_version, vehicle_group_id, service_at, service_local, timezone, service_date,
                           urgent, passengers, luggage, dropoff, addons, flight_no, passenger, settlement_minor, settlement_currency, settlement, free_wait_minutes, inventory_held,
                           payment_due_at, confirmed_at, dispatch_due_at, created_at, updated_at)
       values ($1, $2, 'confirmed', 'airport_transfer', $3, $4, 'pickup', $5, 1, $6, $7, $8, 'Asia/Tokyo', $9, false, 2, 1, $10::jsonb, '[]'::jsonb, 'NH211', $11::jsonb, 20000, 'JPY', $12::jsonb, 90, false,
               now() + interval '30 minutes', now(), $7::timestamptz - interval '24 hours', now(), now()) returning id`,
      [
        supplier.tenant.tenantId, orderNo, world.city.id, world.airport.id, product.id, world.group.id, new Date(serviceAt), local, local.slice(0, 10),
        JSON.stringify({ lng: 139.76, lat: 35.68, address: "东京站八重洲口" }),
        JSON.stringify({ name: "王小明", phone: "+819012345678", email: "guest@e2e.example.com" }),
        JSON.stringify({ currency: "JPY", roundingUnit: 1, totalMinor: 20000, baseMinor: 20000, adjustMinor: 0, urgentMinor: 0, nightMinor: 0, addonsMinor: 0, driverLanguageMinor: 0 }),
      ],
    );
    return inserted.rows[0]?.id as string;
  });
  return { orderId, orderNo, path: await assignDriver(request, supplier, world, orderId) };
}

/** 给订单派司机和车（经真实的供应商接口），返回司机链接的路径（`/driver#令牌`）。 */
async function assignDriver(request: APIRequestContext, supplier: Supplier, world: World, orderId: string): Promise<string> {
  const headers = supplier.headers;
  const create = async <T>(path: string, data: unknown): Promise<T> => post<T>(request, { ...headers, "idempotency-key": randomUUID() }, path, data, path);
  const driver = await create<{ id: string }>("/tenant/v1/drivers", { name: "佐藤一郎", phone: `+8190${randomInt(10_000_000, 99_999_999)}`, languages: ["ja", "zh"], license_expires_on: "2035-01-01", driving_years: 12, gold: false });
  const vehicle = await create<{ id: string }>("/tenant/v1/vehicles", { plate: `品川 300 あ ${randomInt(1000, 9999)}`, vehicle_group_id: world.group.id, model: "丰田埃尔法", color: "黑", seats: 7, mileage_km: 30000, plate_type: "business", insurance_expires_on: "2035-01-01", inspection_expires_on: "2035-01-01" });
  const version = (await (await request.get(`/tenant/v1/orders/${orderId}`, { headers })).json()).order.version as number;
  const assigned = await request.post(`/tenant/v1/orders/${orderId}/assign`, { headers: { ...headers, "if-match": `"${version}"` }, data: { driver_id: driver.id, vehicle_id: vehicle.id } });
  expect(assigned.ok(), await assigned.text()).toBe(true);
  return ((await assigned.json()) as { driver_link: { path: string } }).driver_link.path;
}

/**
 * 官网渠道的已付款接机单（经真实的官网报价、下单接口；付款这一步用迁移账号直接改成已确认），派好司机和车。
 * 客人订单页要用它：查看链接挂在官网的销售记录上，直接写进库的订单没有这条记录。
 */
export async function dispatchedSiteOrder(request: APIRequestContext, daysAhead: number): Promise<{ orderId: string; orderNo: string; path: string }> {
  const world = await createWorld(request);
  const supplier = await createSupplier(request, world);
  await publishTransfer(request, supplier, world);
  const at = new Date(Date.now() + daysAhead * 86_400_000 + 9 * HOUR);
  const quoted = await request.post("/site/v1/quotes", {
    data: { city_id: world.city.id, airport_id: world.airport.id, direction: "pickup", address: { lat: CENTER.lat + 0.01, lng: CENTER.lng + 0.01 }, service_local: `${at.toISOString().slice(0, 10)}T10:00`, passengers: 2, luggage: 1 },
  });
  expect(quoted.status(), await quoted.text()).toBe(200);
  const quote = ((await quoted.json()) as { quotes: { quote_id: string; vehicle_group: { id: string } }[] }).quotes.find((item) => item.vehicle_group.id === world.group.id);
  expect(quote, "报出了这个车型组的价").toBeTruthy();
  const created = await request.post("/site/v1/orders", {
    headers: { "idempotency-key": randomUUID() },
    data: { quote_id: quote?.quote_id, passenger: { name: "虚构乘客", phone: "+81 90-0000-1234", email: `fictional.${randomUUID().slice(0, 8)}@e2e.example.com` }, flight_no: "NH211", dropoff_address: "虚构市虚构路一号", save_payment_method: true },
  });
  expect(created.status(), await created.text()).toBe(201);
  const order = ((await created.json()) as { order: { id: string; order_no: string } }).order;
  await owner(async (db) => {
    await db.query("update orders set status = 'confirmed', confirmed_at = now(), dispatch_due_at = service_at - interval '24 hours', updated_at = now() where id = $1", [order.id]);
  });
  return { orderId: order.id, orderNo: order.order_no, path: await assignDriver(request, supplier, world, order.id) };
}
