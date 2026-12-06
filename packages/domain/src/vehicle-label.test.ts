import { test } from "node:test";
import assert from "node:assert/strict";
import {
  MAX_SAMPLE_MODELS,
  VEHICLE_LABEL_TEXTS,
  normalizeSampleModels,
  pickLocalized,
  sampleModelFromText,
  sampleModelLanguage,
  sampleModelsIssues,
  vehicleLabel,
  vehicleLabelLines,
} from "./vehicle-label.ts";

const alphard = { sample_models: [{ en: "Toyota Alphard" }, { en: "Toyota Vellfire" }], combos: [{ passengers: 6, luggage: 4 }, { passengers: 5, luggage: 5 }] };
const en = (text: string) => ({ text, language: "en" as const });

test("4 项：代表车型取第一个；同级说明是「X, Y or similar」；最多乘客、最多行李各取组合里的最大值", () => {
  assert.deepEqual(vehicleLabel(alphard), {
    representative: en("Toyota Alphard"),
    models: [en("Toyota Alphard"), en("Toyota Vellfire")],
    similar: "Toyota Alphard, Toyota Vellfire or similar",
    maxPassengers: 6,
    maxLuggage: 5,
  });
});

test("只有一个代表车型：同级说明「X or similar」；首尾空白和取不到名字的项去掉", () => {
  assert.deepEqual(vehicleLabel({ sample_models: [{ en: "  Toyota Camry " }, { en: "" }, { zh: " " }], combos: [{ passengers: 4, luggage: 2 }] }), {
    representative: en("Toyota Camry"),
    models: [en("Toyota Camry")],
    similar: "Toyota Camry or similar",
    maxPassengers: 4,
    maxLuggage: 2,
  });
});

test("没填代表车型：①② 为空、不编造；组合为空（数据异常）时 ③④ 也为空", () => {
  assert.deepEqual(vehicleLabel({ sample_models: [], combos: [] }), { representative: null, models: [], similar: null, maxPassengers: null, maxLuggage: null });
});

test("按语言取车型名：要的语言有就用，没有回落中文，再回落任意一种（英文 → 日文 → 韩文）；带上实际取到的语言", () => {
  const both = { zh: "丰田埃尔法", ja: "トヨタ・アルファード", en: "Toyota Alphard" };
  assert.deepEqual(pickLocalized(both, "ja"), { text: "トヨタ・アルファード", language: "ja" });
  assert.deepEqual(pickLocalized(both, "en"), { text: "Toyota Alphard", language: "en" });
  assert.deepEqual(pickLocalized({ zh: "丰田埃尔法", en: "Toyota Alphard" }, "ja"), { text: "丰田埃尔法", language: "zh" });
  assert.deepEqual(pickLocalized({ en: "Toyota Alphard", ja: "アルファード" }, "zh"), { text: "Toyota Alphard", language: "en" });
  assert.deepEqual(pickLocalized({ ko: "토요타 알파드", ja: "アルファード" }, "en"), { text: "アルファード", language: "ja" });
  assert.deepEqual(pickLocalized({ ko: "토요타 알파드" }, "zh"), { text: "토요타 알파드", language: "ko" });
  assert.deepEqual(pickLocalized({ ja: "​", zh: "丰田埃尔法" }, "ja"), { text: "丰田埃尔法", language: "zh" }, "只有不可见字符的不算有");
  assert.equal(pickLocalized({}, "zh"), null);
  assert.deepEqual(pickLocalized(both), { text: "丰田埃尔法", language: "zh" }, "不传语言是中文");
});

test("同级说明里各个车型名按各自取到的语言，列表混着取到的语言也照样连起来", () => {
  const group = { sample_models: [{ zh: "丰田埃尔法", ja: "アルファード" }, { en: "Toyota Vellfire" }], combos: [{ passengers: 6, luggage: 4 }] };
  const label = vehicleLabel(group, "ja");
  assert.deepEqual(label.models, [{ text: "アルファード", language: "ja" }, en("Toyota Vellfire")]);
  assert.equal(label.similar, "アルファード, Toyota Vellfire or similar");
  assert.equal(vehicleLabel(group).similar, "丰田埃尔法, Toyota Vellfire or similar");
});

test("显示行：中文、日文、英文三套标签；空的项不出现；顺序固定；英文代表车型的标签是 e.g.", () => {
  assert.deepEqual(
    vehicleLabelLines(alphard).map(({ key, label, value }) => ({ key, label, value })),
    [
      { key: "representative", label: "代表车型", value: "Toyota Alphard" },
      { key: "similar", label: "同级车型", value: "Toyota Alphard, Toyota Vellfire or similar" },
      { key: "maxPassengers", label: "最多乘客", value: "6 人" },
      { key: "maxLuggage", label: "最多行李", value: "5 件" },
    ],
  );
  assert.deepEqual(vehicleLabelLines(alphard, "ja").map((line) => `${line.label}:${line.value}`), ["代表車種:Toyota Alphard", "同等クラスの車種:Toyota Alphard, Toyota Vellfire or similar", "最大乗車人数:6名", "最大荷物数:5個"]);
  assert.deepEqual(vehicleLabelLines(alphard, "en").map((line) => `${line.label} ${line.value}`)[0], "e.g. Toyota Alphard");
  assert.deepEqual(
    vehicleLabelLines({ sample_models: [], combos: [{ passengers: 1, luggage: 1 }] }, "en").map(({ label, value }) => ({ label, value })),
    [
      { label: "Max passengers", value: "1 passenger" },
      { label: "Max luggage", value: "1 bag" },
    ],
  );
  for (const language of ["zh", "ja", "en"] as const) assert.equal(Object.keys(VEHICLE_LABEL_TEXTS[language]).length, 7);
  assert.equal(VEHICLE_LABEL_TEXTS.en.representative, "e.g.");
  assert.deepEqual([VEHICLE_LABEL_TEXTS.zh.representative, VEHICLE_LABEL_TEXTS.ja.representative], ["代表车型", "代表車種"], "中文、日文不变");
});

test("显示行的 parts：车型名带实际取到的语言（给页面标 lang），「, 」和人数件数跟界面语言，「or similar」是英文", () => {
  const group = { sample_models: [{ zh: "丰田埃尔法", ja: "アルファード" }, { zh: "丰田威尔法" }], combos: [{ passengers: 6, luggage: 4 }] };
  const lines = vehicleLabelLines(group, "ja");
  assert.deepEqual(lines[0]?.parts, [{ text: "アルファード", language: "ja" }]);
  assert.deepEqual(lines[1]?.parts, [
    { text: "アルファード", language: "ja" },
    { text: ", ", language: null },
    { text: "丰田威尔法", language: "zh" },
    { text: " or similar", language: "en" },
  ]);
  assert.deepEqual(lines[2]?.parts, [{ text: "6名", language: null }]);
  for (const line of lines) assert.equal(line.value, line.parts.map((part) => part.text).join(""));
});

test("行李尺寸（ADR 0069 B13）：三语原文，只是说明文字，不进 4 项显示行", () => {
  assert.deepEqual([VEHICLE_LABEL_TEXTS.zh.luggageBasis, VEHICLE_LABEL_TEXTS.ja.luggageBasis, VEHICLE_LABEL_TEXTS.en.luggageBasis], ["行李按 28 寸行李箱计", "28インチのスーツケース換算", "based on 28-inch suitcases"]);
  assert.ok(vehicleLabelLines(alphard).every((line) => !line.value.includes("28")));
});

test("旧写法（一个字符串）归语言：含假名 → ja；含汉字没有假名 → zh；其余 → en", () => {
  const cases: [string, "ja" | "zh" | "en"][] = [
    ["トヨタ アルファード", "ja"],
    ["日産セレナ", "ja"],
    ["ﾄﾖﾀ", "ja"],
    ["丰田埃尔法", "zh"],
    ["豐田埃爾法", "zh"],
    ["丰田・埃尔法", "zh"],
    ["丰田 Alphard", "zh"],
    ["Toyota Alphard", "en"],
    ["Toyota Noah / Voxy", "en"],
    ["Mercedes-Benz V-Class", "en"],
    ["", "en"],
  ];
  for (const [text, language] of cases) assert.equal(sampleModelLanguage(text), language, text);
  assert.deepEqual(sampleModelFromText("  丰田埃尔法 "), { zh: "丰田埃尔法" });
  assert.deepEqual(normalizeSampleModels(["Toyota Alphard", { ja: " アルファード ", zh: "丰田埃尔法" }]), [{ en: "Toyota Alphard" }, { zh: "丰田埃尔法", ja: "アルファード" }]);
});

test("校验：每项按语言写、只认 ja / zh / en / ko、至少一种、每种 1～100 个字、最多 10 项；旧写法的字符串只在兼容时收", () => {
  assert.deepEqual(sampleModelsIssues([{ zh: "丰田埃尔法", ja: "アルファード", en: "Toyota Alphard" }, { ko: "토요타" }]), []);
  assert.deepEqual(sampleModelsIssues([]), []);
  assert.deepEqual(sampleModelsIssues(["丰田埃尔法"], { acceptText: true }), []);
  assert.deepEqual(sampleModelsIssues(["丰田埃尔法"]).map((issue) => issue.path), [[0]]);
  assert.deepEqual(sampleModelsIssues("丰田埃尔法").map((issue) => issue.path), [[]]);
  assert.deepEqual(sampleModelsIssues(Array.from({ length: MAX_SAMPLE_MODELS }, () => ({ en: "x" }))), []);
  assert.deepEqual(sampleModelsIssues(Array.from({ length: MAX_SAMPLE_MODELS + 1 }, () => ({ en: "x" }))), [{ path: [], message: "最多 10 个代表车型" }]);
  assert.deepEqual(sampleModelsIssues([{}]), [{ path: [0], message: "至少填写一种语言的车型名" }]);
  assert.deepEqual(sampleModelsIssues([{ fr: "Alphard" }]).map((issue) => issue.path), [[0, "fr"]]);
  assert.deepEqual(sampleModelsIssues([{ zh: "  " }]), [{ path: [0, "zh"], message: "不能只有空白或不可见字符" }]);
  assert.deepEqual(sampleModelsIssues([{ zh: "​" }]).map((issue) => issue.path), [[0, "zh"]]);
  assert.deepEqual(sampleModelsIssues([{ en: 1 }]), [{ path: [0, "en"], message: "要填文字" }]);
  assert.deepEqual(sampleModelsIssues([{ en: "x".repeat(100) }]), []);
  assert.deepEqual(sampleModelsIssues([{ en: "x".repeat(101) }]), [{ path: [0, "en"], message: "最多 100 个字" }]);
  assert.deepEqual(sampleModelsIssues(["x".repeat(101)], { acceptText: true }), [{ path: [0], message: "最多 100 个字" }]);
  assert.deepEqual(sampleModelsIssues([" "], { acceptText: true }).map((issue) => issue.path), [[0]]);
  assert.deepEqual(sampleModelsIssues([null, ["a"]], { acceptText: true }).map((issue) => issue.path), [[0], [1]]);
});
