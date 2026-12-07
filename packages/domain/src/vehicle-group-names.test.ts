import { test } from "node:test";
import assert from "node:assert/strict";
import { type VehicleGroupNameRow, planVehicleGroupNames, standardVehicleGroupName } from "./vehicle-group-names.ts";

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
