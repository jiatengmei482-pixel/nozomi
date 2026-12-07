/**
 * 车型组日文、英文名导入（M11-05 补充）：真的启动 `pnpm masterdata:import-vehicle-group-names` 背后的入口文件，再从数据库核对结果。
 * 车型组都在测试里经平台接口现场建（独立 schema，测试结束随之删除）。
 */
import { after, before, test } from "node:test";
import assert from "node:assert/strict";
import { fileURLToPath } from "node:url";
import { type TestApi, createTestApi } from "../testing/api.ts";
import { leakedSecrets, testEnv } from "../testing/fixtures.ts";
import { exitWithin, startNode } from "../testing/process.ts";

const ENTRY = fileURLToPath(new URL("./masterdata-import-vehicle-group-names.ts", import.meta.url));

let api: TestApi;

before(async () => {
  api = await createTestApi();
  const root = await api.superAdminToken();
  const groups = [
    { code: "VG-ECO-7", grade: "economy", seats: 7, name: { zh: "经济 7 座" } },
    { code: "VG-BIZ-7", grade: "business", seats: 7, name: { zh: "商务7座", en: "Business Van" } },
    { code: "VG-LUX-4", grade: "luxury", seats: 4, name: { zh: "豪华 4 座", ja: "ラグジュアリー 4人乗り", en: "Luxury 4 Seater" } },
    { code: "VG-COM-5", grade: "comfort", seats: 5, name: { zh: "舒适 5 座（大行李）" } },
    // 车型写法（监工 2026-12-08 词表）
    { code: "VG-ECO-10", grade: "economy", seats: 10, name: { zh: "巴士10座" } },
  ];
  for (const group of groups) {
    const created = await api.call("POST", "/platform/v1/master/vehicle-groups", {
      token: root,
      body: { ...group, power: "fuel", combos: [{ passengers: group.seats - 1, luggage: 2 }], sample_models: [{ zh: "丰田埃尔法" }] },
    });
    assert.equal(created.status, 201, created.text);
  }
  await api.db.owner.query("update vehicle_groups set status = 'disabled' where code = 'VG-BIZ-7'");
});
after(async () => {
  await api.close();
});

async function run(args: string[]): Promise<{ code: number | null | "timeout"; output: string }> {
  const running = startNode(ENTRY, testEnv(api.db.url), args);
  const code = await exitWithin(running, 30_000);
  if (code === "timeout") running.child.kill("SIGKILL");
  assert.deepEqual(leakedSecrets(running.output()), [], "输出里不能有密钥");
  assert.doesNotMatch(running.output(), /\n\s+at .+:\d+:\d+/, "不应把程序的调用栈打给用户");
  return { code, output: running.output() };
}

async function groups(): Promise<Record<string, { name: Record<string, string>; sampleModels: unknown; status: string; version: number }>> {
  const rows = await api.db.owner.query("select code, name, sample_models, status, version from vehicle_groups order by code");
  return Object.fromEntries(rows.rows.map((row) => [row.code, { name: row.name, sampleModels: row.sample_models, status: row.status, version: row.version }]));
}

async function auditCount(): Promise<number> {
  return (await api.db.owner.query("select count(*)::int as n from audit_logs where resource = 'vehicle_group' and action = 'update'")).rows[0].n;
}

test("参数：不认识的参数（包括 --country）报用法", async () => {
  for (const args of [["--country", "JP"], ["--apply"]]) {
    const { code, output } = await run(args);
    assert.equal(code, 1, args.join(" "));
    assert.match(output, /用法：pnpm masterdata:import-vehicle-group-names \[--dry-run\]/);
  }
});

test("试运行：列出将要填的名称、不覆盖的和要人工填的，数据库不变", async () => {
  const before = await groups();
  const audits = await auditCount();
  const { code, output } = await run(["--dry-run"]);
  assert.equal(code, 0, output);
  assert.match(output, /试运行：下面是将要做的改动，数据库没有任何变化/);
  assert.match(output, /将给 3 个车型组填名称；日文、英文都已经有的 1 个/);
  assert.match(output, /VG-ECO-10「巴士10座」：日文「バス 10人乗り」；英文「Bus 10 Seater」/);
  assert.match(output, /VG-ECO-7「经济 7 座」：日文「エコノミー 7人乗り」；英文「Economy 7 Seater」/);
  assert.match(output, /VG-BIZ-7「商务7座」：日文「ビジネス 7人乗り」/);
  assert.match(output, /VG-BIZ-7 英文：库里是「Business Van」，词表是「Business 7 Seater」/);
  assert.match(output, /请在运营后台「主数据 → 车型组」手工填日文、英文名 1 个：\n {2}- VG-COM-5：「舒适 5 座（大行李）」/);
  assert.deepEqual(await groups(), before);
  assert.equal(await auditCount(), audits);
});

test("写入：只填空着的日文、英文，状态和代表车型不变，写审计；再运行一次什么都不做", async () => {
  const before = await groups();
  const audits = await auditCount();
  const first = await run([]);
  assert.equal(first.code, 0, first.output);
  assert.match(first.output, /写入完成。\n给 3 个车型组填了名称/);
  const after = await groups();
  assert.deepEqual(after["VG-ECO-7"]?.name, { zh: "经济 7 座", ja: "エコノミー 7人乗り", en: "Economy 7 Seater" });
  assert.deepEqual(after["VG-BIZ-7"]?.name, { zh: "商务7座", ja: "ビジネス 7人乗り", en: "Business Van" }, "已有的英文不改");
  assert.equal(after["VG-BIZ-7"]?.status, "disabled", "停用的照样补名称，状态不变");
  assert.equal(after["VG-ECO-7"]?.version, (before["VG-ECO-7"]?.version ?? 0) + 1);
  assert.deepEqual(after["VG-ECO-10"]?.name, { zh: "巴士10座", ja: "バス 10人乗り", en: "Bus 10 Seater" }, "车型写法照词表补");
  assert.deepEqual(after["VG-COM-5"], before["VG-COM-5"], "中文自定的不动");
  assert.deepEqual(after["VG-LUX-4"], before["VG-LUX-4"]);
  for (const code of Object.keys(after)) assert.deepEqual(after[code]?.sampleModels, before[code]?.sampleModels, `${code} 的代表车型不动`);
  assert.equal(await auditCount(), audits + 3);
  const log = await api.db.owner.query("select after from audit_logs where resource = 'vehicle_group' and action = 'update' order by occurred_at desc, id desc limit 3");
  assert.ok(log.rows.every((row) => row.after.name_source.source === "glossary"));

  const again = await run([]);
  assert.equal(again.code, 0, again.output);
  assert.match(again.output, /给 0 个车型组填了名称；日文、英文都已经有的 4 个/);
  assert.deepEqual(await groups(), after);
  assert.equal(await auditCount(), audits + 3);
});
