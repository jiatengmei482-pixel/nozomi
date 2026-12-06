/**
 * M11-05：迁移 0740 把车型组代表车型的旧写法（字符串）归到一种语言（ADR 0068「M11-05 实现」），连真实 PostgreSQL。
 * 先执行到 0730，用迁移账号摆几条旧写法的车型组，再执行 0740，核对：
 * - 含假名 → ja；含汉字没有假名 → zh；其余 → en；去掉首尾空白、顺序不变；
 * - 已经是多语言写法的项、空列表原样不动；版本号、更新时间不变；
 * - 新约束拦住字符串项、空对象、不认识的语言、全空的语言、超过 10 项。
 * 测试数据只在这个测试自己的 schema 里，结束整个删掉。
 */
import { after, before, test } from "node:test";
import assert from "node:assert/strict";
import { sampleModelLanguage } from "@nozomi/domain";
import { loadMigrationFiles, runMigrations } from "./db/migrate.ts";
import { type TestDatabase, createTestDatabase } from "./testing/db.ts";

let db: TestDatabase;
const CREATED = "2026-01-01T00:00:00Z";

async function insertGroup(code: string, seats: number, sampleModels: unknown): Promise<string> {
  const result = await db.owner.query<{ id: string }>(
    `insert into vehicle_groups (code, grade, seats, name, sample_models, power, combos, status, version, created_at, updated_at)
     values ($1, 'business', $2, '{"zh":"测试车型"}', $3::jsonb, 'fuel', '[{"passengers":1,"luggage":0}]', 'active', 3, $4, $4) returning id`,
    [code, seats, JSON.stringify(sampleModels), CREATED],
  );
  return result.rows[0]!.id;
}

const models = async (id: string): Promise<unknown> => (await db.owner.query("select sample_models from vehicle_groups where id = $1", [id])).rows[0].sample_models;

let ids: Record<string, string> = {};

before(async () => {
  db = await createTestDatabase();
  const files = await loadMigrationFiles();
  await runMigrations(db.owner, files.filter((file) => file.fileName < "0740"));
  ids = {
    mixed: await insertGroup("VG-MIG-7", 7, ["丰田埃尔法", "トヨタ・ヴェルファイア", "  Toyota Alphard ", "日産セレナ", "豐田", "丰田・埃尔法", "Mercedes-Benz V-Class"]),
    halfObject: await insertGroup("VG-MIG-6", 6, [{ ja: "アルファード", en: "Alphard" }, "Nissan Serena"]),
    empty: await insertGroup("VG-MIG-5", 5, []),
    blank: await insertGroup("VG-MIG-4", 4, ["Toyota Camry", "  "]),
  };
  await runMigrations(db.owner, files);
});

after(async () => {
  await db?.drop();
});

test("字符串归语言：含假名 → ja；含汉字没有假名 → zh；其余 → en；去掉首尾空白、顺序不变", async () => {
  assert.deepEqual(await models(ids["mixed"]!), [
    { zh: "丰田埃尔法" },
    { ja: "トヨタ・ヴェルファイア" },
    { en: "Toyota Alphard" },
    { ja: "日産セレナ" },
    { zh: "豐田" },
    { zh: "丰田・埃尔法" },
    { en: "Mercedes-Benz V-Class" },
  ]);
});

test("迁移和 domain 的 sampleModelLanguage 归得一样", async () => {
  const texts = ["丰田埃尔法", "トヨタ・ヴェルファイア", "Toyota Alphard", "日産セレナ", "豐田", "丰田・埃尔法", "Mercedes-Benz V-Class"];
  const stored = (await models(ids["mixed"]!)) as Record<string, string>[];
  assert.deepEqual(stored.map((item) => Object.keys(item)[0]), texts.map((text) => sampleModelLanguage(text)));
});

test("已经是多语言写法的项、空列表原样不动；空白项去掉；版本号、更新时间不变", async () => {
  assert.deepEqual(await models(ids["halfObject"]!), [{ ja: "アルファード", en: "Alphard" }, { en: "Nissan Serena" }]);
  assert.deepEqual(await models(ids["empty"]!), []);
  assert.deepEqual(await models(ids["blank"]!), [{ en: "Toyota Camry" }]);
  const rows = (await db.owner.query("select version, updated_at from vehicle_groups where id = any($1::uuid[])", [Object.values(ids)])).rows;
  for (const row of rows) assert.deepEqual([row.version, (row.updated_at as Date).toISOString()], [3, "2026-01-01T00:00:00.000Z"]);
});

test("新约束：每项是对象、只认 ja / zh / en / ko、值是文字、至少一种非空、最多 10 项", async () => {
  const bad: [string, unknown][] = [
    ["字符串项", ["Toyota Alphard"]],
    ["空对象", [{}]],
    ["不认识的语言", [{ fr: "Alphard" }]],
    ["值不是文字", [{ en: 1 }]],
    ["全是空串", [{ en: "", zh: "" }]],
    ["不是数组", { en: "Alphard" }],
    ["11 项", Array.from({ length: 11 }, (_, index) => ({ en: `Model ${index}` }))],
  ];
  for (const [label, value] of bad) {
    await assert.rejects(db.owner.query("update vehicle_groups set sample_models = $2::jsonb where id = $1", [ids["empty"], JSON.stringify(value)]), (err: { code?: string; constraint?: string }) => {
      assert.equal(err.code, "23514", label);
      assert.equal(err.constraint, "vehicle_groups_sample_models_localized", label);
      return true;
    });
  }
  const good = [{ zh: "丰田埃尔法", ja: "アルファード", en: "Toyota Alphard", ko: "토요타 알파드" }, { en: "x", zh: "" }, ...Array.from({ length: 8 }, (_, index) => ({ en: `Model ${index}` }))];
  await db.owner.query("update vehicle_groups set sample_models = $2::jsonb where id = $1", [ids["empty"], JSON.stringify(good)]);
  assert.deepEqual(await models(ids["empty"]!), good);
});
