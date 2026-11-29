/**
 * M12-08：功能区域（运营后台画的多边形：航站楼 / 上车区 / 其他），经真实接口、真实 PostgreSQL。
 * - 新建、列表、详情、改名称 / 类型 / 图形（If-Match）、停用、启用；每次改动写审计；和现在一样不写；
 * - 名称、图形不合格 400（带原因代码），版本对不上 409，没带版本 428，不存在 404；
 * - 权限：主数据员能改，只读角色只能看；供应商的令牌、没登录一律进不来（没有租户接口）。
 * 测试数据全在本文件里经接口建出来，随测试 schema 一起删除。
 */
import { after, before, test } from "node:test";
import assert from "node:assert/strict";
import { type TestApi, createTestApi } from "./testing/api.ts";
import { type Staff, addStaff, ok } from "./testing/market.ts";
import { assertMatchesOpenApi } from "./testing/openapi.ts";

let api: TestApi;
let manager: Staff;
let reader: Staff;
let tenantToken: string;

const SQUARE = [[140.38, 35.76], [140.39, 35.76], [140.39, 35.77], [140.38, 35.77], [140.38, 35.76]];
const TRIANGLE = [[140.381, 35.761], [140.389, 35.761], [140.385, 35.768]];

before(async () => {
  api = await createTestApi();
  const root = await api.superAdminToken();
  manager = await addStaff(api, root, "fa-md@platform.test", "master_data");
  reader = await addStaff(api, root, "fa-ro@platform.test", "readonly");
  const tenant = await api.tenantWithAdmin(root, "功能区域测试车队", "admin@fa-tenant.test");
  tenantToken = tenant.adminToken;
});
after(() => api.close());

const call = (method: "GET" | "POST" | "PATCH", path: string, options: { token?: string; body?: unknown; version?: number } = {}) =>
  api.call(method, `/platform/v1/functional-areas${path}`, {
    ...(options.token === undefined ? {} : { token: options.token }),
    ...(options.body === undefined ? {} : { body: options.body }),
    ...(options.version === undefined ? {} : { headers: { "if-match": `"${options.version}"` } }),
  });

const auditRows = async (id: string): Promise<any[]> => (await api.db.owner.query("select action, before, after, actor_id from audit_logs where resource = 'functional_area' and resource_id = $1 order by id", [id])).rows;

test("新建 → 列表、详情看得到；改名称、类型、图形要带版本；停用、启用；每一步写审计，和现在一样不写", async () => {
  api.clock.advance(1_000);
  const created = await call("POST", "", { token: manager.token, body: { name: "成田 T1 上车区", kind: "pickup_zone", geometry: { type: "Polygon", coordinates: [SQUARE] } } });
  assertMatchesOpenApi("POST", "/platform/v1/functional-areas", created);
  assert.equal(created.status, 201, created.text);
  const area = created.body;
  assert.deepEqual([area.name, area.kind, area.status, area.version, area.geometry], ["成田 T1 上车区", "pickup_zone", "active", 1, { type: "Polygon", coordinates: [SQUARE] }]);
  assert.deepEqual(area.created_by, { id: manager.id, name: "fa-md" });

  const listed = await call("GET", "", { token: reader.token });
  assertMatchesOpenApi("GET", "/platform/v1/functional-areas", listed);
  assert.equal(listed.status, 200, listed.text);
  assert.ok(listed.body.items.some((item: any) => item.id === area.id));
  assert.equal(listed.body.truncated, false);
  const one = await call("GET", `/${area.id}`, { token: reader.token });
  assertMatchesOpenApi("GET", "/platform/v1/functional-areas/{id}", one);
  assert.deepEqual(one.body, area);

  api.clock.advance(1_000);
  const patched = await call("PATCH", `/${area.id}`, { token: manager.token, version: 1, body: { name: "成田 T1", kind: "terminal", geometry: { type: "Polygon", coordinates: [TRIANGLE] } } });
  assertMatchesOpenApi("PATCH", "/platform/v1/functional-areas/{id}", patched);
  assert.equal(patched.status, 200, patched.text);
  assert.deepEqual([patched.body.name, patched.body.kind, patched.body.version, patched.body.geometry.coordinates[0]], ["成田 T1", "terminal", 2, [...TRIANGLE, TRIANGLE[0]]]);

  const same = await ok(call("PATCH", `/${area.id}`, { token: manager.token, version: 2, body: { name: "成田 T1" } }));
  assert.equal(same.version, 2, "和现在一样：不写、版本不变");

  const disabled = await call("POST", `/${area.id}/disable`, { token: manager.token });
  assertMatchesOpenApi("POST", "/platform/v1/functional-areas/{id}/disable", disabled);
  assert.deepEqual([disabled.body.status, disabled.body.version], ["disabled", 3]);
  assert.equal((await ok(call("POST", `/${area.id}/disable`, { token: manager.token }))).version, 3, "已经停用：不写");
  const activeOnly = await ok(call("GET", "?status=active", { token: reader.token }));
  assert.ok(!activeOnly.items.some((item: any) => item.id === area.id));
  const disabledOnly = await ok(call("GET", "?status=disabled&kind=terminal&q=t1", { token: reader.token }));
  assert.deepEqual(disabledOnly.items.map((item: any) => item.id), [area.id]);
  const enabled = await call("POST", `/${area.id}/enable`, { token: manager.token });
  assertMatchesOpenApi("POST", "/platform/v1/functional-areas/{id}/enable", enabled);
  assert.deepEqual([enabled.body.status, enabled.body.version], ["active", 4]);

  const rows = await auditRows(area.id);
  assert.deepEqual(rows.map((row) => row.action), ["create", "update", "disable", "enable"]);
  assert.ok(rows.every((row) => row.actor_id === manager.id));
  assert.deepEqual(rows[1].before.name, "成田 T1 上车区");
  assert.deepEqual([rows[1].after.name, rows[1].after.kind, rows[1].after.ring.length], ["成田 T1", "terminal", 3]);
  assert.deepEqual([rows[2].before, rows[2].after], [{ status: "active" }, { status: "disabled" }]);
});

test("名称、图形不合格 400（带原因代码）；版本对不上 409，没带版本 428；不存在 404", async () => {
  const bad = async (body: unknown): Promise<any[]> => {
    const res = await call("POST", "", { token: manager.token, body });
    assertMatchesOpenApi("POST", "/platform/v1/functional-areas", res);
    assert.equal(res.status, 400, res.text);
    return res.body.error.details.issues.map((issue: any) => [issue.path, issue.reason ?? null]);
  };
  const polygon = { type: "Polygon", coordinates: [SQUARE] };
  assert.deepEqual(await bad({ name: "  ", kind: "other", geometry: polygon }), [["/name", "BLANK"]]);
  assert.deepEqual(await bad({ name: " T1", kind: "other", geometry: polygon }), [["/name", "UNTRIMMED"]]);
  assert.deepEqual(await bad({ name: "字".repeat(101), kind: "other", geometry: polygon }), [["/name", "TOO_LONG"]]);
  assert.deepEqual(await bad({ name: "带洞", kind: "other", geometry: { type: "Polygon", coordinates: [SQUARE, TRIANGLE] } }), [["/geometry", "HAS_HOLES"]]);
  assert.deepEqual(await bad({ name: "交叉", kind: "other", geometry: { type: "Polygon", coordinates: [[[140.1, 35.1], [140.2, 35.2], [140.2, 35.1], [140.1, 35.2]]] } }), [["/geometry", "SELF_INTERSECTION"]]);
  assert.deepEqual(await bad({ name: "两个点", kind: "other", geometry: { type: "Polygon", coordinates: [[[140.1, 35.1], [140.2, 35.1]]] } }), [["/geometry", "TOO_FEW_POINTS"]]);
  assert.equal((await call("POST", "", { token: manager.token, body: { name: "类型不对", kind: "airport", geometry: polygon } })).status, 400);

  const area = await ok(call("POST", "", { token: manager.token, body: { name: "其他区域", kind: "other", geometry: polygon } }), 201);
  const stale = await call("PATCH", `/${area.id}`, { token: manager.token, version: 9, body: { name: "新名" } });
  assertMatchesOpenApi("PATCH", "/platform/v1/functional-areas/{id}", stale);
  assert.deepEqual([stale.status, stale.body.error.code], [409, "VERSION_CONFLICT"]);
  const noVersion = await call("PATCH", `/${area.id}`, { token: manager.token, body: { name: "新名" } });
  assert.equal(noVersion.status, 428, noVersion.text);
  const empty = await call("PATCH", `/${area.id}`, { token: manager.token, version: 1, body: {} });
  assert.equal(empty.status, 400, empty.text);
  const missing = await call("GET", "/00000000-0000-4000-8000-000000000000", { token: reader.token });
  assertMatchesOpenApi("GET", "/platform/v1/functional-areas/{id}", missing);
  assert.equal(missing.status, 404);
  assert.equal((await call("POST", "/not-a-uuid/disable", { token: manager.token })).status, 404);
  assert.equal((await ok(call("GET", `/${area.id}`, { token: reader.token }))).name, "其他区域", "没改成");
});

test("权限：只读角色能看不能改；供应商的令牌、没登录进不来", async () => {
  const area = await ok(call("POST", "", { token: manager.token, body: { name: "权限测试", kind: "other", geometry: { type: "Polygon", coordinates: [SQUARE] } } }), 201);
  assert.equal((await call("POST", "", { token: reader.token, body: { name: "只读", kind: "other", geometry: { type: "Polygon", coordinates: [SQUARE] } } })).status, 403);
  assert.equal((await call("PATCH", `/${area.id}`, { token: reader.token, version: 1, body: { name: "只读改" } })).status, 403);
  assert.equal((await call("POST", `/${area.id}/disable`, { token: reader.token })).status, 403);
  for (const token of [tenantToken, undefined]) {
    for (const res of [await call("GET", "", token === undefined ? {} : { token }), await call("GET", `/${area.id}`, token === undefined ? {} : { token }), await call("POST", `/${area.id}/disable`, token === undefined ? {} : { token })]) {
      assert.equal(res.status, 401, res.text);
      assert.doesNotMatch(res.text, /权限测试/);
    }
  }
  assert.equal((await api.call("GET", "/tenant/v1/functional-areas", { token: tenantToken })).status, 404, "没有租户接口");
  const rows = await auditRows(area.id);
  assert.deepEqual(rows.map((row) => row.action), ["create"], "被拒绝的请求不写审计");
});
