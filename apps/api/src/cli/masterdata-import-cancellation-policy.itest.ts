/**
 * 按业主决定写入取消政策（M11-12，ADR 0114）：真的启动 `pnpm masterdata:import-cancellation-policy` 背后的入口文件，再从数据库和接口核对。
 * 旧的一版经真实接口的双人复核现场建（独立 schema，测试结束随之删除）。
 */
import { after, before, test } from "node:test";
import assert from "node:assert/strict";
import { fileURLToPath } from "node:url";
import { DEFAULT_CANCELLATION_POLICY } from "@nozomi/domain";
import { type TestApi, createTestApi } from "../testing/api.ts";
import { leakedSecrets, testEnv } from "../testing/fixtures.ts";
import { type Market, type Staff, addStaff, buildMarket, ok } from "../testing/market.ts";
import { platformLogin } from "../testing/money.ts";
import { exitWithin, startNode } from "../testing/process.ts";

const ENTRY = fileURLToPath(new URL("./masterdata-import-cancellation-policy.ts", import.meta.url));

let api: TestApi;
let m: Market;
let finance: Staff;

before(async () => {
  api = await createTestApi();
  m = await buildMarket(api);
  finance = await addStaff(api, m.root, "fin@platform.test", "finance");
});
after(() => api.close());

async function run(args: string[]): Promise<{ code: number | null | "timeout"; output: string }> {
  const running = startNode(ENTRY, testEnv(api.db.url), args);
  const code = await exitWithin(running, 30_000);
  if (code === "timeout") running.child.kill("SIGKILL");
  assert.deepEqual(leakedSecrets(running.output()), [], "输出里不能有密钥");
  assert.doesNotMatch(running.output(), /\n\s+at .+:\d+:\d+/, "不应把程序的调用栈打给用户");
  return { code, output: running.output() };
}

const asBody = (rules: typeof DEFAULT_CANCELLATION_POLICY) => rules.map((rule) => ({ category: rule.category, level: rule.level, tiers: rule.tiers.map((tier) => ({ min_hours_before: tier.minHoursBefore, fee_bp: tier.feeBp })) }));
/** 旧的三档：24 小时以上免费，6–24 小时 50%，6 小时内 100% */
const threeTiers = () => asBody(DEFAULT_CANCELLATION_POLICY).map((rule) => ({ ...rule, tiers: [{ min_hours_before: 24, fee_bp: 0 }, { min_hours_before: 6, fee_bp: 5000 }, { min_hours_before: 0, fee_bp: 10000 }] }));

async function versions(): Promise<{ version: number; source: string; approval_id: string | null; decision_note: string | null }[]> {
  return (await api.db.owner.query("select version, source, approval_id, decision_note from cancellation_policies order by version")).rows;
}

async function auditRows(): Promise<{ actor_type: string; source: string; after: any }[]> {
  return (await api.db.owner.query("select actor_type, source, after from audit_logs where resource = 'cancellation_policy' and action = 'update' order by occurred_at, id")).rows;
}

test("参数：不认识的参数（包括 --country）报用法，数据库不变", async () => {
  for (const args of [["--country", "JP"], ["--apply"]]) {
    const { code, output } = await run(args);
    assert.equal(code, 1, args.join(" "));
    assert.match(output, /用法：pnpm masterdata:import-cancellation-policy \[--dry-run\]/);
  }
  assert.deepEqual(await versions(), []);
});

test("还没人改过（版本 0）：试运行和写入都说不用写，什么都不写", async () => {
  for (const args of [["--dry-run"], []]) {
    const { code, output } = await run(args);
    assert.equal(code, 0, output);
    assert.match(output, /版本 0）.*不用写入/);
  }
  assert.deepEqual(await versions(), []);
  assert.deepEqual(await auditRows(), []);
});

test("后台存过旧的三档：试运行只列出、不写；写入追加一版（来源业主决定、写明依据、没有复核人），审计日志记系统 / 命令行；再跑不重复写；接口和新单按新的一版", async () => {
  const ops = await platformLogin(api, m.staff.operations.email);
  const requested = await ok(api.call("POST", "/platform/v1/cancellation-policy/changes", { token: ops, body: { rules: threeTiers() } }), 202);
  await ok(api.call("POST", `/platform/v1/approvals/${requested.approval.id}/approve`, { token: await platformLogin(api, finance.email), body: {} }));
  assert.deepEqual((await versions()).map((row) => [row.version, row.source]), [[1, "approval"]]);

  const dry = await run(["--dry-run"]);
  assert.equal(dry.code, 0, dry.output);
  assert.match(dry.output, /试运行/);
  assert.match(dry.output, /当前第 1 版/);
  assert.match(dry.output, /接送机 · 经济：用车前 ≥ 24 小时 0%，≥ 6 小时 50%，≥ 0 小时 100%/);
  assert.match(dry.output, /将写入第 2 版（全部 15 条）/);
  assert.match(dry.output, /全部品类 · 全部车型：用车前 ≥ 12 小时 0%，≥ 0 小时 100%/);
  assert.equal((await versions()).length, 1, "试运行不写");

  // 写入前在后台发起一个基于第 1 版的修改：写入后它批准时是「已过时」
  const pending = await ok(api.call("POST", "/platform/v1/cancellation-policy/changes", { token: ops, body: { rules: asBody(DEFAULT_CANCELLATION_POLICY).map((rule) => ({ ...rule, tiers: [{ min_hours_before: 48, fee_bp: 0 }, { min_hours_before: 0, fee_bp: 10000 }] })) } }), 202);

  const applied = await run([]);
  assert.equal(applied.code, 0, applied.output);
  assert.match(applied.output, /已写入第 2 版/);
  const rows = await versions();
  assert.deepEqual(rows.map((row) => [row.version, row.source, row.approval_id]), [[1, "approval", rows[0]?.approval_id], [2, "owner_decision", null]]);
  assert.match(rows[1]?.decision_note ?? "", /业主 2026-12-07 决定/);
  const audit = await auditRows();
  assert.equal(audit.length, 2);
  assert.deepEqual([audit[1]?.actor_type, audit[1]?.source, audit[1]?.after.version, audit[1]?.after.source], ["system", "cli", 2, "owner_decision"]);

  const policy = (await ok(api.call("GET", "/tenant/v1/cancellation-policy", { token: m.a.adminToken }))).policy;
  assert.equal(policy.version, 2);
  assert.deepEqual(policy.rules, asBody(DEFAULT_CANCELLATION_POLICY));

  const stale = await api.call("POST", `/platform/v1/approvals/${pending.approval.id}/approve`, { token: await platformLogin(api, finance.email), body: {} });
  assert.equal(stale.body.error?.code, "APPROVAL_STALE", stale.text);

  const again = await run([]);
  assert.equal(again.code, 0, again.output);
  assert.match(again.output, /当前的第 2 版已经是新政策.*不用写入/);
  assert.equal((await versions()).length, 2, "再跑不重复写");
});

test("数据库约束：复核来的一版仍要两个人；业主决定的一版必须写依据、不能带复核人", async () => {
  const someone = (await api.db.owner.query("select id from platform_users limit 1")).rows[0].id;
  const rules = JSON.stringify(asBody(DEFAULT_CANCELLATION_POLICY));
  await assert.rejects(api.db.owner.query("insert into cancellation_policies (version, rules, created_at) values (90, $1::jsonb, now())", [rules]), /cancellation_policies_source/, "来源默认 approval，没有复核人不行");
  await assert.rejects(api.db.owner.query("insert into cancellation_policies (version, rules, source, created_at) values (91, $1::jsonb, 'owner_decision', now())", [rules]), /cancellation_policies_source/, "业主决定要写依据");
  await assert.rejects(api.db.owner.query("insert into cancellation_policies (version, rules, source, decision_note, requested_by, created_at) values (92, $1::jsonb, 'owner_decision', '依据', $2, now())", [rules, someone]), /cancellation_policies_source/, "业主决定不能带复核人");
  await assert.rejects(api.db.owner.query("insert into cancellation_policies (version, rules, source, decision_note, created_at) values (93, $1::jsonb, 'other', '依据', now())", [rules]), /cancellation_policies_source/);
});
