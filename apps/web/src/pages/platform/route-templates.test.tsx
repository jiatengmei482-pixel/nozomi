/**
 * 运营后台「常用线路」（M9E-04，ADR 0116）的组件测试：列表（城市、状态筛选、状态标记）；新建提交的请求体；
 * 提交前的核对（中文名称、代码写法、经停点上限）和服务端校验问题落到对应的栏；修改带 If-Match、别人先保存（409）时给「重新加载」；
 * 发布、下线（先确认）；只读角色只能看；没有查看权限的看不到。接口用测试替身。
 */
import { afterEach, test } from "node:test";
import assert from "node:assert/strict";
import { screen, waitFor, within } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import type { RouteTemplate } from "../../api/route-templates.ts";
import { ME, openApp } from "../../testing/order-center-fixtures.tsx";
import { type ApiCall, apiError, assertAbsent, json, resetBrowser } from "../../testing/harness.tsx";

afterEach(resetBrowser);

const CITY = "c1c1c1c1-0000-4000-8000-000000000001";
const OSAKA = "c1c1c1c1-0000-4000-8000-000000000002";
const ID = "a7a7a7a7-0000-4000-8000-000000000001";
const LIST = "/platform/v1/route-templates";
const OPS = ["route_template.read", "route_template.manage", "order.read"];
const cityOf = (id: string, code: string, zh: string) => ({ id, code, name: { zh }, country_code: "JP", timezone: "Asia/Tokyo" });
const CITIES = [cityOf(CITY, "tokyo", "东京"), cityOf(OSAKA, "osaka", "大阪")];

const templateOf = (changes: Partial<RouteTemplate> = {}): RouteTemplate => ({
  id: ID,
  code: "tokyo-day-tour",
  name: { zh: "东京一日游", en: "Tokyo day tour" },
  summary: null,
  city_id: CITY,
  pickup: { name: "新宿站", lat: 35.690921, lng: 139.700258 },
  waypoints: [
    { name: "浅草寺", lat: 35.714765, lng: 139.796655, stay_minutes: 60 },
    { name: "东京塔", lat: 35.658581, lng: 139.745433, stay_minutes: 90 },
  ],
  dropoff: { name: "银座", lat: 35.671989, lng: 139.763965 },
  suggested_start: "09:00",
  sort_order: 10,
  status: "draft",
  version: 3,
  created_at: "2030-11-20T01:00:00.000Z",
  updated_at: "2030-11-21T01:00:00.000Z",
  created_by: { id: ME, name: "测试员工" },
  updated_by: { id: ME, name: "测试员工" },
  ...changes,
});

/** 城市选项（选城市、按城市筛选、显示城市名） */
function cities(call: ApiCall & { url: URL }): Response | null {
  if (call.method !== "GET" || call.url.pathname !== "/platform/v1/city-options") return null;
  const all = call.url.searchParams.get("include_disabled") === "true";
  return json(200, { items: CITIES.map((city) => (all ? { ...city, status: "active" } : city)) });
}

type Actor = ReturnType<typeof userEvent.setup>;

async function fillPoint(actor: Actor, nameLabel: string, coordinatesLabel: string, name: string, lat: string, lng: string, scope: HTMLElement = document.body): Promise<void> {
  await actor.type(within(scope).getByLabelText(nameLabel, { exact: false }), name);
  const coordinates = within(scope).getByRole("group", { name: coordinatesLabel });
  await actor.type(within(coordinates).getByLabelText(/^纬度/), lat);
  await actor.type(within(coordinates).getByLabelText(/^经度/), lng);
}

test("列表：名称、代码、城市、行程、状态和排序号；只读角色没有「新建线路」；按城市、状态筛选时带上条件", async () => {
  const calls = openApp("/platform/route-templates", "platform", "readonly", (call) => cities(call) ?? (call.method === "GET" && call.url.pathname === LIST ? json(200, { items: [templateOf({ status: "published" }), templateOf({ id: "a7a7a7a7-0000-4000-8000-000000000002", code: "osaka-direct", name: { zh: "大阪直达" }, city_id: OSAKA, waypoints: [], status: "archived", sort_order: 20 })], truncated: false }) : null), ["route_template.read", "order.read"]);
  const table = await screen.findByRole("region", { name: "常用线路列表" });
  const link = await within(table).findByRole("link", { name: "东京一日游" });
  assert.equal(link.getAttribute("href"), `/platform/route-templates/${ID}`);
  assert.ok(within(table).getByText("tokyo-day-tour"));
  await waitFor(() => assert.ok(within(table).getByText("东京")));
  assert.ok(within(table).getByText("新宿站 → 2 个经停点 → 银座"));
  assert.ok(within(table).getByText("大阪直达"));
  assert.ok(within(table).getByText("大阪"));
  assert.ok(within(table).getByText("已发布"));
  assert.ok(within(table).getByText("已下线"));
  assert.ok(screen.getByText(/价格在客人询价时按现在的规则现算（含行程加价）/), "页面写明线路不存价格");
  assertAbsent(screen.queryByRole("link", { name: "新建线路" }));

  const actor = userEvent.setup();
  await actor.selectOptions(screen.getAllByRole("combobox", { name: /状态/ })[0] as HTMLSelectElement, "published");
  await waitFor(() => assert.ok(calls.some((call) => call.method === "GET" && call.path.startsWith(LIST) && new URL(call.path, "http://localhost").searchParams.get("status") === "published")));
  await actor.click(screen.getAllByRole("combobox", { name: /城市/ })[0] as HTMLElement);
  await actor.click(await screen.findByRole("option", { name: /大阪/ }));
  await waitFor(() => {
    const last = new URL(calls.filter((call) => call.path.startsWith(LIST)).at(-1)?.path ?? "", "http://localhost");
    assert.equal(last.searchParams.get("city_id"), OSAKA);
    assert.equal(last.searchParams.get("status"), "published");
  });
});

test("列表空着时，运营看到怎么新建", async () => {
  openApp("/platform/route-templates", "platform", "operations", (call) => cities(call) ?? (call.method === "GET" && call.url.pathname === LIST ? json(200, { items: [], truncated: false }) : null), OPS);
  assert.ok(await screen.findByText("还没有常用线路"));
  assert.ok(screen.getByText(/点「新建线路」/));
  assert.equal(screen.getByRole("link", { name: "新建线路" }).getAttribute("href"), "/platform/route-templates/new");
});

test("新建：填好后按请求体的写法提交（去首尾空格、空着的语言不带、状态是草稿），保存后到详情页", async () => {
  let created: RouteTemplate | null = null;
  const calls = openApp("/platform/route-templates/new", "platform", "operations", (call) => {
    const city = cities(call);
    if (city !== null) return city;
    if (call.method === "POST" && call.url.pathname === LIST) {
      created = templateOf({ name: { zh: "东京一日游" }, waypoints: [{ name: "浅草寺", lat: 35.714765, lng: 139.796655, stay_minutes: 90 }], suggested_start: null, sort_order: 5, version: 1 });
      return json(201, created);
    }
    if (call.method === "GET" && call.url.pathname === `${LIST}/${ID}`) return json(200, created);
    return null;
  }, OPS);
  const actor = userEvent.setup();
  await actor.type(await screen.findByLabelText("线路代码", { exact: false }), "tokyo-day-tour");
  await actor.type(screen.getByLabelText("名称（中文）", { exact: false }), "  东京一日游 ");
  await actor.click(screen.getByRole("combobox", { name: /^城市/ }));
  await actor.click(await screen.findByRole("option", { name: /东京/ }));
  await fillPoint(actor, "上车点名称", "上车点坐标", "新宿站", "35.690921", "139.700258");
  await actor.click(screen.getByRole("button", { name: "添加经停点" }));
  const stop = screen.getByRole("group", { name: "经停点 1" });
  await fillPoint(actor, "名称", "坐标", "浅草寺", "35.714765", "139.796655", stop);
  await actor.selectOptions(within(stop).getByLabelText(/^停留/), "90");
  await fillPoint(actor, "下车点名称", "下车点坐标", "银座", "35.671989", "139.763965");
  await actor.type(screen.getByLabelText("排序号", { exact: false }), "{Backspace}5");
  await actor.click(screen.getByRole("button", { name: "保存为草稿" }));

  await screen.findByRole("heading", { level: 1, name: "东京一日游" });
  assert.deepEqual(calls.find((call) => call.method === "POST")?.body, {
    code: "tokyo-day-tour",
    name: { zh: "东京一日游" },
    summary: null,
    city_id: CITY,
    pickup: { name: "新宿站", lat: 35.690921, lng: 139.700258 },
    waypoints: [{ name: "浅草寺", lat: 35.714765, lng: 139.796655, stay_minutes: 90 }],
    dropoff: { name: "银座", lat: 35.671989, lng: 139.763965 },
    suggested_start: null,
    sort_order: 5,
    status: "draft",
  });
  assert.ok(screen.getByText(/已新建「东京一日游」（草稿）/));
});

test("提交前核对：没填中文名称、代码写法不对、没选城市、坐标空着、经停点没选停留时都标在那一栏，不发请求", async () => {
  const calls = openApp("/platform/route-templates/new", "platform", "operations", (call) => cities(call), OPS);
  const actor = userEvent.setup();
  await actor.type(await screen.findByLabelText("线路代码", { exact: false }), "Tokyo Day");
  await actor.click(screen.getByRole("button", { name: "添加经停点" }));
  await actor.click(screen.getByRole("button", { name: "保存为草稿" }));
  assert.ok(await screen.findByText(/线路代码只能用小写英文字母、数字和连字符/));
  assert.ok(screen.getByText("请填中文名称"));
  assert.ok(screen.getByText("请选城市"));
  assert.ok(screen.getAllByText("请填地点名称").length >= 3, "上车点、经停点、下车点");
  assert.ok(screen.getAllByText(/请输入纬度/).length >= 3);
  assert.ok(within(screen.getByRole("group", { name: "经停点 1" })).getByText("请选停留时间"));
  assert.ok(screen.getByText("有几处要改，见标红的栏。"));
  assert.equal((screen.getByLabelText("名称（中文）", { exact: false }) as HTMLInputElement).getAttribute("aria-invalid"), "true");
  assert.equal(calls.filter((call) => call.method === "POST").length, 0);
});

test("服务端的校验问题落到对应的栏；代码被占用时标在代码栏", async () => {
  let attempt = 0;
  openApp("/platform/route-templates/new", "platform", "operations", (call) => {
    const city = cities(call);
    if (city !== null) return city;
    if (call.method !== "POST") return null;
    attempt += 1;
    return attempt === 1
      ? apiError(400, "VALIDATION_FAILED", "请求参数校验未通过", { location: "body", issues: [{ path: "/city_id", reason: "UNKNOWN_CITY", message: "城市不存在" }, { path: "/dropoff/name", reason: "OUT_OF_RANGE", message: "x" }] })
      : apiError(409, "ROUTE_TEMPLATE_CODE_TAKEN", "这个线路代码已经被别的线路用了，请换一个");
  }, OPS);
  const actor = userEvent.setup();
  await actor.type(await screen.findByLabelText("线路代码", { exact: false }), "tokyo-day-tour");
  await actor.type(screen.getByLabelText("名称（中文）", { exact: false }), "东京一日游");
  await actor.click(screen.getByRole("combobox", { name: /^城市/ }));
  await actor.click(await screen.findByRole("option", { name: /东京/ }));
  await fillPoint(actor, "上车点名称", "上车点坐标", "新宿站", "35.690921", "139.700258");
  await fillPoint(actor, "下车点名称", "下车点坐标", "银座", "35.671989", "139.763965");
  await actor.click(screen.getByRole("button", { name: "保存为草稿" }));
  assert.ok(await screen.findByText("这个城市不存在了，请重新选"));
  assert.ok(screen.getByText("地点名称最多 200 个字"));
  await actor.click(screen.getByRole("button", { name: "保存为草稿" }));
  assert.ok(await screen.findByText("这个线路代码已经被别的线路用了，请换一个"));
  assert.equal(screen.getByLabelText("线路代码", { exact: false }).getAttribute("aria-invalid"), "true");
  assert.equal((screen.getByLabelText("名称（中文）", { exact: false }) as HTMLInputElement).value, "东京一日游", "填的内容还在");
});

test("修改：代码只读；带 If-Match 整份提交（不带代码）；别人先保存了（409）说明并给「重新加载」，点了取回最新内容", async () => {
  let current = templateOf();
  let gets = 0;
  const calls = openApp(`/platform/route-templates/${ID}`, "platform", "operations", (call) => {
    const city = cities(call);
    if (city !== null) return city;
    if (call.method === "GET" && call.url.pathname === `${LIST}/${ID}`) {
      gets += 1;
      return json(200, current);
    }
    if (call.method === "PATCH") {
      current = templateOf({ name: { zh: "东京一日游（别人改的）" }, version: 4 });
      return apiError(409, "VERSION_CONFLICT", "版本对不上");
    }
    return null;
  }, OPS);
  const actor = userEvent.setup();
  await screen.findByRole("heading", { level: 1, name: "东京一日游" });
  await actor.click(screen.getByRole("button", { name: "修改" }));
  const form = screen.getByRole("region", { name: "修改线路" });
  assertAbsent(within(form).queryByRole("textbox", { name: /线路代码/ }));
  assert.ok(within(form).getByText("tokyo-day-tour"), "代码只读显示");
  assert.equal((within(form).getByLabelText("名称（英文，选填）") as HTMLInputElement).value, "Tokyo day tour");
  assert.equal(within(form).getAllByRole("group", { name: /^经停点 \d$/ }).length, 2);
  // 把第二个经停点挪到前面
  await actor.click(within(form).getByRole("button", { name: "上移经停点 2" }));
  await actor.click(within(form).getByRole("button", { name: "保存" }));
  assert.ok(await within(form).findByText(/这条线路刚被别人保存过，你的修改没有存上/));
  const patch = calls.find((call) => call.method === "PATCH");
  assert.equal(patch?.headers?.["if-match"], '"3"');
  assert.deepEqual(patch?.body, {
    name: { zh: "东京一日游", en: "Tokyo day tour" },
    summary: null,
    city_id: CITY,
    pickup: { name: "新宿站", lat: 35.690921, lng: 139.700258 },
    waypoints: [
      { name: "东京塔", lat: 35.658581, lng: 139.745433, stay_minutes: 90 },
      { name: "浅草寺", lat: 35.714765, lng: 139.796655, stay_minutes: 60 },
    ],
    dropoff: { name: "银座", lat: 35.671989, lng: 139.763965 },
    suggested_start: "09:00",
    sort_order: 10,
    status: "draft",
  });
  const before = gets;
  await actor.click(within(form).getByRole("button", { name: "重新加载" }));
  await screen.findByRole("heading", { level: 1, name: "东京一日游（别人改的）" });
  assert.ok(gets > before);
  assertAbsent(screen.queryByRole("region", { name: "修改线路" }));
});

test("经停点到 25 个就不能再加；表单写明上限", async () => {
  const waypoints = Array.from({ length: 25 }, (_, index) => ({ name: `经停 ${index + 1}`, lat: 35.6, lng: 139.7, stay_minutes: 30 }));
  openApp(`/platform/route-templates/${ID}`, "platform", "operations", (call) => cities(call) ?? (call.method === "GET" && call.url.pathname === `${LIST}/${ID}` ? json(200, templateOf({ waypoints })) : null), OPS);
  const actor = userEvent.setup();
  await screen.findByRole("heading", { level: 1, name: "东京一日游" });
  await actor.click(screen.getByRole("button", { name: "修改" }));
  assert.ok(screen.getByText("经停点（25 / 25）"));
  const add = screen.getByRole("button", { name: "添加经停点" });
  assert.equal((add as HTMLButtonElement).disabled, true);
  assert.ok(screen.getByText("已经有 25 个经停点，不能再加了。"));
  await actor.click(screen.getByRole("button", { name: "删除经停点 25" }));
  assert.equal((screen.getByRole("button", { name: "添加经停点" }) as HTMLButtonElement).disabled, false);
  assert.ok(screen.getByText("经停点（24 / 25）"));
});

test("发布不用确认；下线先在页面里确认，都带版本号、其余原样", async () => {
  let current = templateOf();
  const calls = openApp(`/platform/route-templates/${ID}`, "platform", "operations", (call) => {
    const city = cities(call);
    if (city !== null) return city;
    if (call.method === "GET" && call.url.pathname === `${LIST}/${ID}`) return json(200, current);
    if (call.method === "PATCH") {
      current = templateOf({ status: (call.body as { status: RouteTemplate["status"] }).status, version: current.version + 1 });
      return json(200, current);
    }
    return null;
  }, OPS);
  const actor = userEvent.setup();
  await screen.findByRole("heading", { level: 1, name: "东京一日游" });
  assert.ok(screen.getByText("草稿"));
  assertAbsent(screen.queryByRole("button", { name: "下线" }));
  await actor.click(screen.getByRole("button", { name: "发布" }));
  await screen.findByText(/已发布「东京一日游」/);
  const published = calls.filter((call) => call.method === "PATCH").at(-1);
  assert.equal(published?.headers?.["if-match"], '"3"');
  assert.equal((published?.body as { status: string }).status, "published");
  assert.equal((published?.body as { pickup: { name: string } }).pickup.name, "新宿站");

  await actor.click(await screen.findByRole("button", { name: "下线" }));
  const dialog = await screen.findByRole("dialog", { name: "下线「东京一日游」？" });
  assert.equal(calls.filter((call) => call.method === "PATCH").length, 1, "点「下线」先确认，不直接改");
  await actor.click(within(dialog).getByRole("button", { name: "下线" }));
  await screen.findByText(/已下线「东京一日游」/);
  const archived = calls.filter((call) => call.method === "PATCH").at(-1);
  assert.equal(archived?.headers?.["if-match"], '"4"');
  assert.equal((archived?.body as { status: string }).status, "archived");
  assert.ok(screen.getByRole("button", { name: "重新发布" }));
  assert.ok(screen.getByRole("button", { name: "改回草稿" }));
});

test("只读角色（只读、客服）看得到详情，没有修改、发布按钮", async () => {
  for (const role of ["readonly", "customer_service"]) {
    openApp(`/platform/route-templates/${ID}`, "platform", role, (call) => cities(call) ?? (call.method === "GET" && call.url.pathname === `${LIST}/${ID}` ? json(200, templateOf({ status: "published" })) : null), ["route_template.read", "order.read"]);
    await screen.findByRole("heading", { level: 1, name: "东京一日游" });
    assert.ok(screen.getByText("经停 1：浅草寺（停留 1 小时）"), role);
    assert.ok(screen.getByText("经停 2：东京塔（停留 1 小时 30 分）"), role);
    for (const name of ["修改", "下线", "改回草稿", "发布"]) assertAbsent(screen.queryByRole("button", { name }));
    resetBrowser();
  }
});

test("没有 route_template.read 的角色看到无权限说明，菜单里也没有常用线路，不请求列表", async () => {
  const calls = openApp("/platform/route-templates", "platform", "finance", () => null, ["order.read"]);
  await waitFor(() => assert.ok(screen.getByText("你没有权限查看这里")));
  assertAbsent(screen.queryByRole("link", { name: "常用线路" }));
  assert.equal(calls.filter((call) => call.path.startsWith(LIST)).length, 0);
});
