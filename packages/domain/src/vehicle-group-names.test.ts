import { test } from "node:test";
import assert from "node:assert/strict";
import { type VehicleGroupNameRow, kindVehicleGroupName, planVehicleGroupNames, standardVehicleGroupName } from "./vehicle-group-names.ts";

const group = (code: string, grade: VehicleGroupNameRow["grade"], seats: number, name: VehicleGroupNameRow["name"]): VehicleGroupNameRow => ({ id: `id-${code}`, code, grade, seats, name });

test("词表写法：四个等级、日文和英文与数字之间的空格", () => {
  assert.deepEqual(standardVehicleGroupName("economy", 7), { zh: "经济 7 座", ja: "エコノミー 7人乗り", en: "Economy 7 Seater" });
  assert.deepEqual(standardVehicleGroupName("comfort", 5), { zh: "舒适 5 座", ja: "コンフォート 5人乗り", en: "Comfort 5 Seater" });
  assert.deepEqual(standardVehicleGroupName("business", 7), { zh: "商务 7 座", ja: "ビジネス 7人乗り", en: "Business 7 Seater" });
  assert.deepEqual(standardVehicleGroupName("luxury", 4), { zh: "豪华 4 座", ja: "ラグジュアリー 4人乗り", en: "Luxury 4 Seater" });
});

test("只给中文是标准写法的补空着的日文、英文；空格可有可无；已有的不改", () => {
  const plan = planVehicleGroupNames([
    group("VG-ECO-7", "economy", 7, { zh: "经济7座" }),
    group("VG-BIZ-7", "business", 7, { zh: "商务 7 座", en: "Business 7 Seater" }),
    group("VG-LUX-4", "luxury", 4, { zh: "豪华 4 座", ja: "ラグジュアリー 4人乗り", en: "Luxury 4 Seater" }),
  ]);
  assert.deepEqual(plan.fills, [
    { id: "id-VG-BIZ-7", code: "VG-BIZ-7", languages: ["ja"], before: { zh: "商务 7 座", en: "Business 7 Seater" }, after: { zh: "商务 7 座", en: "Business 7 Seater", ja: "ビジネス 7人乗り" } },
    { id: "id-VG-ECO-7", code: "VG-ECO-7", languages: ["ja", "en"], before: { zh: "经济7座" }, after: { zh: "经济7座", ja: "エコノミー 7人乗り", en: "Economy 7 Seater" } },
  ]);
  assert.deepEqual(plan.unchanged, ["VG-LUX-4"]);
  assert.deepEqual(plan.keptFilled, []);
  assert.deepEqual(plan.manual, []);
});

test("中文自定、等级或座位数对不上、没有中文：交给人工，不填", () => {
  const plan = planVehicleGroupNames([
    group("VG-ECO-7", "economy", 7, { zh: "经济 7 座（大行李）" }),
    group("VG-COM-5", "comfort", 5, { zh: "舒适 7 座" }),
    group("VG-BIZ-4", "business", 4, { en: "Business 4 Seater" }),
  ]);
  assert.deepEqual(plan.fills, []);
  assert.deepEqual(plan.manual, [
    { code: "VG-BIZ-4", zh: null },
    { code: "VG-COM-5", zh: "舒适 7 座" },
    { code: "VG-ECO-7", zh: "经济 7 座（大行李）" },
  ]);
});

test("已有的日文、英文和词表不一样：不覆盖，列出来；只填另一种空着的", () => {
  const plan = planVehicleGroupNames([group("VG-ECO-7", "economy", 7, { zh: "经济 7 座", en: "Economy Van (7)", ja: " " })]);
  assert.deepEqual(plan.keptFilled, [{ code: "VG-ECO-7", language: "en", current: "Economy Van (7)", incoming: "Economy 7 Seater" }]);
  assert.deepEqual(plan.fills.map((fill) => [fill.languages, fill.after]), [[["ja"], { zh: "经济 7 座", en: "Economy Van (7)", ja: "エコノミー 7人乗り" }]]);
});

test("车型写法（监工 2026-12-08 词表）：巴士、MPV、轿车、电动车、豪华电动 MPV、尊享、SUV，空格可有可无", () => {
  const cases: [string, number, string, string][] = [
    ["巴士10座", 10, "バス 10人乗り", "Bus 10 Seater"],
    ["巴士 53 座", 53, "バス 53人乗り", "Bus 53 Seater"],
    ["经济MPV7座", 7, "エコノミー MPV 7人乗り", "Economy MPV 7 Seater"],
    ["舒适 MPV 7 座", 7, "コンフォート MPV 7人乗り", "Comfort MPV 7 Seater"],
    ["经济轿车5座", 5, "エコノミー セダン 5人乗り", "Economy Sedan 5 Seater"],
    ["舒适轿车5座", 5, "コンフォート セダン 5人乗り", "Comfort Sedan 5 Seater"],
    ["电动车5座", 5, "EV 5人乗り", "EV 5 Seater"],
    ["豪华电动MPV7座", 7, "ラグジュアリー EV MPV 7人乗り", "Luxury EV MPV 7 Seater"],
    ["尊享7座", 7, "VIP 7人乗り", "VIP 7 Seater"],
    ["SUV5座", 5, "SUV 5人乗り", "SUV 5 Seater"],
  ];
  for (const [zh, seats, ja, en] of cases) assert.deepEqual(kindVehicleGroupName(zh, seats), { ja, en }, zh);
});

test("车型写法套不上：座位数和车型组不一致、词表里没有的车型、带括号的自定名，都是 null", () => {
  assert.equal(kindVehicleGroupName("巴士10座", 12), null);
  assert.equal(kindVehicleGroupName("房车6座", 6), null);
  assert.equal(kindVehicleGroupName("巴士 10 座（大行李）", 10), null);
  assert.equal(kindVehicleGroupName("经济 7 座", 7), null);
});

test("按车型写法补空着的日文、英文；已有的和词表不一样时不覆盖、列出来；套不上的交给人工", () => {
  const plan = planVehicleGroupNames([
    group("VG-BUS-10", "economy", 10, { zh: "巴士10座" }),
    group("VG-SUV-5", "comfort", 5, { zh: "SUV5座", en: "SUV (5)" }),
    group("VG-VAN-6", "economy", 6, { zh: "房车6座" }),
  ]);
  assert.deepEqual(plan.fills.map((fill) => [fill.code, fill.languages, fill.after]), [
    ["VG-BUS-10", ["ja", "en"], { zh: "巴士10座", ja: "バス 10人乗り", en: "Bus 10 Seater" }],
    ["VG-SUV-5", ["ja"], { zh: "SUV5座", en: "SUV (5)", ja: "SUV 5人乗り" }],
  ]);
  assert.deepEqual(plan.keptFilled, [{ code: "VG-SUV-5", language: "en", current: "SUV (5)", incoming: "SUV 5 Seater" }]);
  assert.deepEqual(plan.manual, [{ code: "VG-VAN-6", zh: "房车6座" }]);
});
