/**
 * M9E-04：常用线路（包车行程模板），经真实接口、真实 PostgreSQL。
 * - 运营新建、修改、发布、下线（If-Match），每次写审计；和现在一样不写；
 * - 客服、只读能看不能改；供应商的令牌、没登录进不来（没有租户接口）；供应商的库角色读不到这张表，平台角色也删不了；
 * - 版本对不上 409，没带版本 428；代码重复 409、不能改；校验不过 400（代码写法、经停点超过 25 个、停留不对、名称没有中文、城市不存在）；
 * - 官网只给这个城市已发布的；按代码打开：草稿 404、已下线 410、已发布 200。所有应答符合 openapi.yaml。
 * 测试数据全在本文件里经接口建出来，随测试 schema 一起删除。
 */
import { after, before, test } from "node:test";
import assert from "node:assert/strict";
import { withPlatformTx, withTenantTx } from "./db/context.ts";
import { type TestApi, createTestApi } from "./testing/api.ts";
import { type Staff, addStaff, ok } from "./testing/market.ts";
import { assertMatchesOpenApi } from "./testing/openapi.ts";

let api: TestApi;
let root: string;
let ops: Staff;
let cs: Staff;
let reader: Staff;
let tenantId: string;
let tenantToken: string;
let tokyo: string;
let osaka: string;

before(async () => {
  api = await createTestApi();
  root = await api.superAdminToken();
  ops = await addStaff(api, root, "rt-ops@platform.test", "operations");
  cs = await addStaff(api, root, "rt-cs@platform.test", "customer_service");
  reader = await addStaff(api, root, "rt-ro@platform.test", "readonly");
  const tenant = await api.tenantWithAdmin(root, "常用线路测试车队", "admin@rt-tenant.test");
  tenantId = tenant.tenantId;
  tenantToken = tenant.adminToken;
  const city = async (code: string, zh: string, center: { lng: number; lat: number }): Promise<string> =>
    (await ok(api.call("POST", "/platform/v1/master/cities", { token: root, body: { country_code: "JP", timezone: "Asia/Tokyo", code, name: { zh }, center } }), 201)).id;
  tokyo = await city("CTY-JP-TYO", "东京", { lng: 139.6917, lat: 35.6895 });
  osaka = await city("CTY-JP-OSA", "大阪", { lng: 135.5, lat: 34.7 });
});
after(() => api.close());

const tokyoDay = (code: string, extra: Record<string, unknown> = {}) => ({
  code,
  name: { zh: "东京一日游", ja: "東京日帰り" },
  summary: { zh: "新宿出发，浅草、东京塔，银座结束" },
  city_id: tokyo,
  pickup: { name: "新宿駅", lat: 35.6896, lng: 139.7006 },
  waypoints: [
    { name: "浅草寺", lat: 35.7148, lng: 139.7967, stay_minutes: 60 },
    { name: "東京タワー", lat: 35.6586, lng: 139.7454, stay_minutes: 60 },
  ],
  dropoff: { name: "銀座", lat: 35.6717, lng: 139.765 },
  suggested_start: "09:00",
  ...extra,
});

/** 修改要的整份内容（去掉代码和只读字段） */
const editable = (template: any) => ({
  name: template.name,
  summary: template.summary,
  city_id: template.city_id,
  pickup: template.pickup,
  waypoints: template.waypoints,
  dropoff: template.dropoff,
  suggested_start: template.suggested_start,
  sort_order: template.sort_order,
  status: template.status,
});

const call = (method: "GET" | "POST" | "PATCH", path: string, options: { token?: string; body?: unknown; version?: number } = {}) =>
  api.call(method, `/platform/v1/route-templates${path}`, {
    ...(options.token === undefined ? {} : { token: options.token }),
    ...(options.body === undefined ? {} : { body: options.body }),
    ...(options.version === undefined ? {} : { headers: { "if-match": `"${options.version}"` } }),
  });

const create = async (body: unknown) => {
  const res = await call("POST", "", { token: ops.token, body });
  assertMatchesOpenApi("POST", "/platform/v1/route-templates", res);
  assert.equal(res.status, 201, res.text);
  return res.body;
};

const auditRows = async (id: string): Promise<any[]> => (await api.db.owner.query("select action, before, after, actor_id from audit_logs where resource = 'route_template' and resource_id = $1 order by id", [id])).rows;

test("运营新建（默认草稿）→ 列表、详情看得到；改内容、发布、下线要带版本；每一步写审计，和现在一样不写", async () => {
  api.clock.advance(1_000);
  const created = await create(tokyoDay("tokyo-day-tour"));
  assert.deepEqual([created.code, created.status, created.version, created.sort_order, created.city_id], ["tokyo-day-tour", "draft", 1, 0, tokyo]);
  assert.deepEqual(created.waypoints.map((stop: any) => [stop.name, stop.stay_minutes]), [["浅草寺", 60], ["東京タワー", 60]]);
  assert.deepEqual(created.created_by, { id: ops.id, name: "rt-ops" });

  const listed = await call("GET", "", { token: reader.token });
  assertMatchesOpenApi("GET", "/platform/v1/route-templates", listed);
  assert.equal(listed.status, 200, listed.text);
  assert.ok(listed.body.items.some((item: any) => item.id === created.id));
  const one = await call("GET", `/${created.id}`, { token: cs.token });
  assertMatchesOpenApi("GET", "/platform/v1/route-templates/{id}", one);
  assert.deepEqual(one.body, created);

  api.clock.advance(1_000);
  const edited = await call("PATCH", `/${created.id}`, { token: ops.token, version: 1, body: { ...editable(created), name: { zh: "东京经典一日游", en: "Tokyo classic day tour" }, waypoints: [created.waypoints[0]], sort_order: 5 } });
  assertMatchesOpenApi("PATCH", "/platform/v1/route-templates/{id}", edited);
  assert.equal(edited.status, 200, edited.text);
  assert.deepEqual([edited.body.name, edited.body.waypoints.length, edited.body.sort_order, edited.body.version, edited.body.code], [{ zh: "东京经典一日游", en: "Tokyo classic day tour" }, 1, 5, 2, "tokyo-day-tour"]);

  const same = await ok(call("PATCH", `/${created.id}`, { token: ops.token, version: 2, body: editable(edited.body) }));
  assert.equal(same.version, 2, "和现在一样：不写、版本不变");

  const published = await ok(call("PATCH", `/${created.id}`, { token: ops.token, version: 2, body: { ...editable(edited.body), status: "published" } }));
  assert.deepEqual([published.status, published.version], ["published", 3]);
  const archived = await ok(call("PATCH", `/${created.id}`, { token: ops.token, version: 3, body: { ...editable(published), status: "archived" } }));
  assert.deepEqual([archived.status, archived.version], ["archived", 4]);
  const draftAgain = await ok(call("PATCH", `/${created.id}`, { token: ops.token, version: 4, body: { ...editable(archived), status: "draft" } }));
  assert.equal(draftAgain.status, "draft", "已下线也能改回草稿");

  const filtered = await ok(call("GET", `?city_id=${tokyo}&status=draft`, { token: reader.token }));
  assert.ok(filtered.items.some((item: any) => item.id === created.id));
  assert.deepEqual((await ok(call("GET", `?city_id=${osaka}`, { token: reader.token }))).items, []);
  assert.ok(!(await ok(call("GET", "?status=published", { token: reader.token }))).items.some((item: any) => item.id === created.id));

  const rows = await auditRows(created.id);
  assert.deepEqual(rows.map((row) => row.action), ["create", "update", "update", "update", "update"]);
  assert.ok(rows.every((row) => row.actor_id === ops.id));
  assert.equal(rows[0].before, null);
  assert.deepEqual([rows[0].after.code, rows[0].after.status, rows[0].after.waypoints.length], ["tokyo-day-tour", "draft", 2]);
  assert.deepEqual([rows[1].before.name, rows[1].after.name, rows[1].after.waypoints.length], [{ zh: "东京一日游", ja: "東京日帰り" }, { zh: "东京经典一日游", en: "Tokyo classic day tour" }, 1]);
  assert.deepEqual([rows[2].before.status, rows[2].after.status, rows[3].after.status], ["draft", "published", "archived"]);
});

test("两个人同时改：拿旧版本号的 409；没带 If-Match 428；不存在 404", async () => {
  const template = await create(tokyoDay("concurrent-edit"));
  const first = await ok(call("PATCH", `/${template.id}`, { token: ops.token, version: 1, body: { ...editable(template), sort_order: 1 } }));
  assert.equal(first.version, 2);
  const stale = await call("PATCH", `/${template.id}`, { token: root, version: 1, body: { ...editable(template), sort_order: 2 } });
  assertMatchesOpenApi("PATCH", "/platform/v1/route-templates/{id}", stale);
  assert.deepEqual([stale.status, stale.body.error.code, stale.body.error.details.current_version], [409, "VERSION_CONFLICT", 2]);
  const noVersion = await call("PATCH", `/${template.id}`, { token: ops.token, body: editable(template) });
  assertMatchesOpenApi("PATCH", "/platform/v1/route-templates/{id}", noVersion);
  assert.equal(noVersion.status, 428, noVersion.text);
  assert.equal((await ok(call("GET", `/${template.id}`, { token: reader.token }))).sort_order, 1, "被拒的修改没改到");
  const missing = await call("GET", "/00000000-0000-4000-8000-000000000000", { token: reader.token });
  assertMatchesOpenApi("GET", "/platform/v1/route-templates/{id}", missing);
  assert.equal(missing.status, 404);
  assert.equal((await call("PATCH", "/00000000-0000-4000-8000-000000000000", { token: ops.token, version: 1, body: editable(template) })).status, 404);
  assert.equal((await call("GET", "/not-a-uuid", { token: reader.token })).status, 404);
});

test("代码：重复 409 ROUTE_TEMPLATE_CODE_TAKEN；修改时带代码 400，代码不变", async () => {
  const template = await create(tokyoDay("unique-code"));
  const duplicate = await call("POST", "", { token: ops.token, body: tokyoDay("unique-code", { city_id: osaka }) });
  assertMatchesOpenApi("POST", "/platform/v1/route-templates", duplicate);
  assert.deepEqual([duplicate.status, duplicate.body.error.code], [409, "ROUTE_TEMPLATE_CODE_TAKEN"]);
  const renamed = await call("PATCH", `/${template.id}`, { token: ops.token, version: 1, body: { ...editable(template), code: "other-code" } });
  assert.equal(renamed.status, 400, renamed.text);
  assert.deepEqual(renamed.body.error.details.issues.map((issue: any) => issue.path), ["/"]);
  const after = await ok(call("GET", `/${template.id}`, { token: reader.token }));
  assert.deepEqual([after.code, after.version], ["unique-code", 1]);
});

test("校验不过 400（带原因代码）：代码写法、经停点超过 25 个、停留不对、名称没有中文或只有空白、建议出发时间、城市不存在", async () => {
  const bad = async (body: unknown): Promise<string[]> => {
    const res = await call("POST", "", { token: ops.token, body });
    assertMatchesOpenApi("POST", "/platform/v1/route-templates", res);
    assert.equal(res.status, 400, res.text);
    assert.equal(res.body.error.code, "VALIDATION_FAILED");
    return res.body.error.details.issues.map((issue: any) => `${issue.path}:${issue.reason ?? ""}`);
  };
  const stop = { name: "経由地", lat: 35.7, lng: 139.7, stay_minutes: 30 };
  assert.deepEqual(await bad(tokyoDay("Tokyo_Day")), ["/code:FORMAT"]);
  assert.deepEqual(await bad(tokyoDay("ab")), ["/code:OUT_OF_RANGE"]);
  assert.deepEqual(await bad(tokyoDay("too-many-stops", { waypoints: Array.from({ length: 26 }, () => stop) })), ["/waypoints:OUT_OF_RANGE"]);
  assert.deepEqual(await bad(tokyoDay("bad-stay", { waypoints: [{ ...stop, stay_minutes: 45 }, { ...stop, stay_minutes: 0 }, { ...stop, stay_minutes: 510 }] })), ["/waypoints/0/stay_minutes:OUT_OF_RANGE", "/waypoints/1/stay_minutes:OUT_OF_RANGE", "/waypoints/2/stay_minutes:OUT_OF_RANGE"]);
  assert.deepEqual(await bad(tokyoDay("blank-name", { name: { zh: "  " } })), ["/name/zh:BLANK"]);
  assert.deepEqual(await bad(tokyoDay("bad-start", { suggested_start: "9:00" })), ["/suggested_start:FORMAT"]);
  assert.deepEqual(await bad(tokyoDay("bad-point", { pickup: { name: "新宿", lat: 95, lng: 139.7 } })), ["/pickup/lat:OUT_OF_RANGE"]);
  assert.deepEqual(await bad(tokyoDay("unknown-city", { city_id: "00000000-0000-4000-8000-000000000000" })), ["/city_id:UNKNOWN_CITY"]);
  const noZh = await bad(tokyoDay("no-zh-name", { name: { ja: "東京日帰り" } }));
  assert.deepEqual(noZh.map((issue) => issue.split(":")[0]), ["/name/zh"]);
  assert.equal((await call("POST", "", { token: ops.token, body: tokyoDay("bad-status", { status: "deleted" }) })).status, 400);
  assert.equal((await call("POST", "", { token: ops.token, body: { ...tokyoDay("extra-key"), price: 10_000 } })).status, 400, "不收价格");
  assert.equal((await ok(call("GET", "?status=draft", { token: reader.token }))).items.filter((item: any) => ["too-many-stops", "bad-stay", "unknown-city"].includes(item.code)).length, 0, "一条都没存");

  const saved = await create(tokyoDay("max-stops", { waypoints: Array.from({ length: 25 }, () => stop) }));
  assert.equal(saved.waypoints.length, 25, "25 个经停点（和包车询价同一个上限）能存");
  const patched = await call("PATCH", `/${saved.id}`, { token: ops.token, version: 1, body: { ...editable(saved), waypoints: [...saved.waypoints, stop] } });
  assert.deepEqual([patched.status, patched.body.error.details.issues.map((issue: any) => issue.path)], [400, ["/waypoints"]]);
});

test("权限：客服、只读能看不能改；供应商的令牌、没登录进不来，也没有租户接口；被拒的请求不写审计", async () => {
  const template = await create(tokyoDay("permission-check"));
  for (const who of [cs, reader]) {
    const created = await call("POST", "", { token: who.token, body: tokyoDay(`denied-${who.id.slice(0, 8)}`) });
    assertMatchesOpenApi("POST", "/platform/v1/route-templates", created);
    assert.equal(created.status, 403, created.text);
    const patched = await call("PATCH", `/${template.id}`, { token: who.token, version: 1, body: { ...editable(template), status: "published" } });
    assertMatchesOpenApi("PATCH", "/platform/v1/route-templates/{id}", patched);
    assert.equal(patched.status, 403, patched.text);
    assert.equal((await call("GET", `/${template.id}`, { token: who.token })).status, 200);
  }
  for (const token of [tenantToken, undefined]) {
    const as = token === undefined ? {} : { token };
    for (const res of [await call("GET", "", as), await call("GET", `/${template.id}`, as), await call("POST", "", { ...as, body: tokyoDay("tenant-made") }), await call("PATCH", `/${template.id}`, { ...as, version: 1, body: editable(template) })]) {
      assert.equal(res.status, 401, res.text);
      assert.doesNotMatch(res.text, /东京一日游/);
    }
  }
  assert.equal((await api.call("GET", "/tenant/v1/route-templates", { token: tenantToken })).status, 404, "没有租户接口");
  assert.equal((await ok(call("GET", `/${template.id}`, { token: reader.token }))).status, "draft", "没被改");
  assert.deepEqual((await auditRows(template.id)).map((row) => row.action), ["create"]);
});

test("库权限：供应商的库角色读不到、改不了这张表；平台角色也删不了（下线是改状态）", async () => {
  await create(tokyoDay("db-grants"));
  await assert.rejects(withTenantTx(api.db.pool, tenantId, (db) => db.query("select code from route_templates")), { code: "42501" });
  await assert.rejects(withTenantTx(api.db.pool, tenantId, (db) => db.query("update route_templates set status = 'published'")), { code: "42501" });
  await assert.rejects(withPlatformTx(api.db.pool, (db) => db.query("delete from route_templates where code = 'db-grants'")), { code: "42501" });
  const count = await api.db.owner.query("select count(*)::int as n from route_templates where code = 'db-grants'");
  assert.equal(count.rows[0].n, 1);
  // 库里的检查约束兜底：绕过接口也存不进停留不对、经停点超过 25 个、名称没有中文、地点缺名称或坐标写法不对的线路
  const row = (await api.db.owner.query("select id from route_templates where code = 'db-grants'")).rows[0];
  await assert.rejects(api.db.owner.query(`update route_templates set waypoints = '[{"name":"x","lat":35,"lng":139,"stay_minutes":10}]'::jsonb where id = $1`, [row.id]), { code: "23514" });
  await assert.rejects(api.db.owner.query(`update route_templates set waypoints = (select jsonb_agg('{"name":"x","lat":35,"lng":139,"stay_minutes":30}'::jsonb) from generate_series(1, 26)) where id = $1`, [row.id]), { code: "23514" });
  await assert.rejects(api.db.owner.query("update route_templates set name = '{\"ja\":\"東京\"}'::jsonb where id = $1", [row.id]), { code: "23514" });
  await assert.rejects(api.db.owner.query(`update route_templates set pickup = '{"lat":35,"lng":139}'::jsonb where id = $1`, [row.id]), { code: "23514" });
  await assert.rejects(api.db.owner.query(`update route_templates set dropoff = '{"name":"x","lat":"35","lng":139}'::jsonb where id = $1`, [row.id]), { code: "23514" });
  await assert.rejects(api.db.owner.query(`update route_templates set waypoints = '{}'::jsonb where id = $1`, [row.id]), { code: "23514" });
});

test("官网：列表只给这个城市已发布的（按排序号、建立时间），没有编号和谁建谁改；按代码打开：已发布 200、草稿和不存在 404、已下线 410", async () => {
  const publish = async (code: string, extra: Record<string, unknown> = {}) => {
    api.clock.advance(1_000);
    return create(tokyoDay(code, { status: "published", ...extra }));
  };
  const second = await publish("site-second", { sort_order: 2 });
  const first = await publish("site-first", { sort_order: 1 });
  const sameOrderLater = await publish("site-second-later", { sort_order: 2, summary: null, suggested_start: null, waypoints: [] });
  await create(tokyoDay("site-draft"));
  const archived = await publish("site-archived");
  await ok(call("PATCH", `/${archived.id}`, { token: ops.token, version: 1, body: { ...editable(archived), status: "archived" } }));
  await publish("site-osaka", { city_id: osaka, pickup: { name: "大阪駅", lat: 34.7025, lng: 135.4959 }, waypoints: [], dropoff: { name: "なんば", lat: 34.6659, lng: 135.5013 } });

  const listed = await api.call("GET", `/site/v1/route-templates?city_id=${tokyo}`, { ip: "198.51.100.40" });
  assertMatchesOpenApi("GET", "/site/v1/route-templates", listed);
  assert.equal(listed.status, 200, listed.text);
  const codes = listed.body.items.map((item: any) => item.code);
  assert.deepEqual(codes.filter((code: string) => code.startsWith("site-")), ["site-first", "site-second", "site-second-later"]);
  assert.ok(!codes.includes("site-draft") && !codes.includes("site-archived") && !codes.includes("site-osaka"));
  const item = listed.body.items.find((entry: any) => entry.code === "site-first");
  assert.deepEqual(Object.keys(item).sort(), ["city_id", "code", "dropoff", "name", "pickup", "suggested_start", "summary", "waypoints"]);
  assert.deepEqual([item.pickup, item.waypoints, item.dropoff, item.suggested_start], [first.pickup, first.waypoints, first.dropoff, "09:00"]);
  assert.doesNotMatch(listed.text, new RegExp(`${ops.id}|${first.id}|${second.id}|${sameOrderLater.id}`));

  const osakaOnly = await ok(api.call("GET", `/site/v1/route-templates?city_id=${osaka}`, { ip: "198.51.100.40" }));
  assert.deepEqual(osakaOnly.items.map((entry: any) => entry.code), ["site-osaka"]);
  const noCity = await api.call("GET", "/site/v1/route-templates", { ip: "198.51.100.40" });
  assertMatchesOpenApi("GET", "/site/v1/route-templates", noCity);
  assert.equal(noCity.status, 400);

  const open = async (code: string) => {
    const res = await api.call("GET", `/site/v1/route-templates/${encodeURIComponent(code)}`, { ip: "198.51.100.41" });
    assertMatchesOpenApi("GET", "/site/v1/route-templates/{code}", res);
    return res;
  };
  const shown = await open("site-first");
  assert.equal(shown.status, 200, shown.text);
  assert.deepEqual(shown.body, item);
  for (const code of ["site-draft", "no-such-route", "Not_A_Code"]) {
    const res = await open(code);
    assert.deepEqual([res.status, res.body.error.code], [404, "NOT_FOUND"], code);
  }
  const gone = await open("site-archived");
  assert.deepEqual([gone.status, gone.body.error.code, gone.body.error.message], [410, "ROUTE_TEMPLATE_ARCHIVED", "这条线路已下线"]);
});
