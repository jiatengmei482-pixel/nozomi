/**
 * 运营后台「功能区域」（M12-08）的组件测试：菜单、列表（类型、顶点数、状态、筛选）、新建（粘贴坐标 → 请求体）、
 * 编辑要带版本、停用、后端说图形不对时显示原因、只读角色没有新建和保存按钮。接口一律是测试替身（没有底图，用粘贴坐标）。
 */
import { afterEach, test } from "node:test";
import assert from "node:assert/strict";
import { render, screen, waitFor, within } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { MemoryRouter } from "react-router";
import { App } from "../../App.tsx";
import type { FunctionalArea } from "../../api/functional-areas.ts";
import { type ApiCall, apiError, assertAbsent, json, resetBrowser, signIn, stubApiWith } from "../../testing/harness.tsx";

afterEach(resetBrowser);

const stamps = { created_at: "2026-01-01T00:00:00.000Z", updated_at: "2026-01-02T03:04:00.000Z" };
const ID = "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa";
const RING: [number, number][] = [[140.38, 35.76], [140.39, 35.76], [140.39, 35.77], [140.38, 35.77], [140.38, 35.76]];
const editor = { id: "p1", name: "主数据小王" };

const area = (extra: Partial<FunctionalArea> = {}): FunctionalArea => ({
  id: ID,
  name: "成田 T1 上车区",
  kind: "pickup_zone",
  geometry: { type: "Polygon", coordinates: [RING] },
  status: "active",
  version: 3,
  created_at: "2026-11-29T01:00:00.000Z",
  updated_at: "2026-11-29T02:00:00.000Z",
  created_by: editor,
  updated_by: editor,
  ...extra,
});

type Route = (call: ApiCall & { url: URL }) => Response | Promise<Response> | null;

function open(path: string, role: string, routes: Route = () => null): ApiCall[] {
  signIn("platform", "platform-token");
  const calls = stubApiWith((call) => {
    const custom = routes(call);
    if (custom !== null) return custom;
    const at = call.url.pathname;
    if (at === "/platform/v1/auth/me") return json(200, { user: { id: "p1", email: "md@example.com", name: "主数据小王", role, role_name: role, status: "active", ...stamps }, permissions: [], must_change_password: false });
    if (at === "/platform/v1/map/config") return json(200, { tiles: null });
    if (at === "/platform/v1/functional-areas" && call.method === "GET") return json(200, { items: [area(), area({ id: "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb", name: "关西 T1", kind: "terminal", status: "disabled" })], truncated: false });
    if (at === `/platform/v1/functional-areas/${ID}` && call.method === "GET") return json(200, area());
    return null;
  });
  render(
    <MemoryRouter initialEntries={[path]}>
      <App />
    </MemoryRouter>,
  );
  return calls;
}

const user = () => userEvent.setup();

test("主数据菜单里有「功能区域」；列表写类型、顶点数、状态；筛选带进请求", async () => {
  const calls = open("/platform/master/functional-areas", "master_data");
  const region = await screen.findByRole("region", { name: "功能区域" });
  await within(region).findByText("关西 T1");
  const rows = within(region).getAllByRole("row");
  assert.match(rows[1]?.textContent ?? "", /成田 T1 上车区上车区4 个点启用/);
  assert.match(rows[2]?.textContent ?? "", /关西 T1航站楼4 个点已停用/);
  assert.ok(screen.getByRole("link", { name: "功能区域" }), "菜单");
  assert.ok(screen.getByRole("link", { name: "新建功能区域" }));
  await user().selectOptions(screen.getByLabelText("类型"), "terminal");
  await waitFor(() => assert.ok(calls.some((call) => call.method === "GET" && call.path.startsWith("/platform/v1/functional-areas?") && call.path.includes("kind=terminal"))));
});

test("新建：填名称、选类型、粘贴坐标，保存时请求体是闭合的多边形；保存后进编辑页", async () => {
  const calls = open("/platform/master/functional-areas/new", "master_data", (call) => (call.url.pathname === "/platform/v1/functional-areas" && call.method === "POST" ? json(201, area({ version: 1 })) : null));
  await screen.findByRole("heading", { level: 1, name: "新建功能区域" });
  assert.ok(await screen.findByText(/这个环境没有配置地图底图/));
  const actor = user();
  await actor.click(screen.getByRole("button", { name: "保存" }));
  assert.ok(await screen.findByText("请先画出图形。"));
  await actor.type(screen.getByLabelText("名称"), "成田 T1 上车区");
  await actor.selectOptions(screen.getByLabelText("类型"), "pickup_zone");
  await actor.click(screen.getByLabelText(/或粘贴坐标/));
  await actor.paste("35.76, 140.38\n35.76, 140.39\n35.77, 140.39\n35.77, 140.38");
  await actor.click(screen.getByRole("button", { name: "用这些坐标" }));
  await waitFor(() => assert.ok(screen.queryByText("4 个点"), document.querySelector("main")?.textContent ?? ""));
  await actor.click(screen.getByRole("button", { name: "保存" }));
  await waitFor(() => assert.ok(calls.some((call) => call.method === "POST")));
  assert.deepEqual(calls.find((call) => call.method === "POST")?.body, { name: "成田 T1 上车区", kind: "pickup_zone", geometry: { type: "Polygon", coordinates: [RING] } });
  await screen.findByRole("heading", { level: 1, name: "成田 T1 上车区" });
});

test("编辑：改名带版本号；后端说边交叉时显示在图形下面；停用走接口", async () => {
  let saves = 0;
  const calls = open(`/platform/master/functional-areas/${ID}`, "master_data", (call) => {
    if (call.method === "PATCH") {
      saves += 1;
      return saves === 1 ? apiError(400, "VALIDATION_FAILED", "请求参数校验未通过", { location: "body", issues: [{ path: "/geometry", reason: "SELF_INTERSECTION", message: "有两条边交叉了", detail: { a: 1, b: 3 } }] }) : json(200, area({ name: "成田 T1", version: 4 }));
    }
    if (call.method === "POST" && call.url.pathname.endsWith("/disable")) return json(200, area({ name: "成田 T1", version: 5, status: "disabled" }));
    return null;
  });
  await screen.findByRole("heading", { level: 1, name: "成田 T1 上车区" });
  const actor = user();
  const name = screen.getByLabelText("名称");
  await actor.clear(name);
  await actor.type(name, "成田 T1");
  await actor.click(screen.getByRole("button", { name: "保存" }));
  assert.ok(await screen.findByText(/第 1–2 个点之间的边，和第 3–4 个点之间的边交叉了/));
  await actor.click(screen.getByRole("button", { name: "保存" }));
  await screen.findByRole("heading", { level: 1, name: "成田 T1" });
  const patch = calls.filter((call) => call.method === "PATCH");
  assert.equal(patch[0]?.headers["if-match"], '"3"');
  assert.deepEqual(patch[1]?.body, { name: "成田 T1", kind: "pickup_zone", geometry: { type: "Polygon", coordinates: [RING] } });
  await actor.click(screen.getByRole("button", { name: "停用" }));
  assert.ok(await screen.findByRole("button", { name: "启用" }));
  assert.ok(calls.some((call) => call.method === "POST" && call.path === `/platform/v1/functional-areas/${ID}/disable`));
});

test("只读角色：看得到列表和详情，没有新建、保存、停用", async () => {
  open("/platform/master/functional-areas", "readonly");
  await screen.findByRole("region", { name: "功能区域" });
  assertAbsent(screen.queryByRole("link", { name: "新建功能区域" }));
  resetBrowser();
  open(`/platform/master/functional-areas/${ID}`, "readonly");
  await screen.findByRole("heading", { level: 1, name: "成田 T1 上车区" });
  assert.ok(screen.getByText("你只有查看权限，不能修改。"));
  assertAbsent(screen.queryByRole("button", { name: "保存" }));
  assertAbsent(screen.queryByRole("button", { name: "停用" }));
});
