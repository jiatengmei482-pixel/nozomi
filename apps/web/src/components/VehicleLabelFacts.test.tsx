/**
 * 车型标识的代表车型按客人页面的语言取（M11-05，ADR 0068「M11-05 实现」）：要的语言有就用、没有回落中文、再回落任意一种；
 * 值上的 `lang` 按实际取到的语言标（以前固定标 en，ADR 0068 验收问题 2）。
 */
import { afterEach, test } from "node:test";
import assert from "node:assert/strict";
import { cleanup, render } from "@testing-library/react";
import type { GuestLang } from "@nozomi/domain/guest-ui-language";
import type { SampleModel } from "@nozomi/domain";
import { GuestLangProvider } from "../lib/guest-lang-context.tsx";
import { VehicleLabelFacts, VehicleSimilarText } from "./VehicleLabelFacts.tsx";

afterEach(cleanup);

const COMBOS = [{ passengers: 6, luggage: 4 }];

function facts(lang: GuestLang, models: SampleModel[]): Map<string, HTMLElement> {
  const { container } = render(
    <GuestLangProvider lang={lang}>
      <VehicleLabelFacts group={{ sample_models: models, combos: COMBOS }} />
    </GuestLangProvider>,
  );
  return new Map([...container.querySelectorAll("dt")].map((dt) => [dt.textContent ?? "", dt.nextElementSibling as HTMLElement]));
}

test("日文页面：代表车型取日文名、标 lang=ja；同级车型里日文名、英文的 or similar 各自标", () => {
  const values = facts("ja", [{ zh: "丰田埃尔法", ja: "トヨタ・アルファード", en: "Toyota Alphard" }]);
  assert.equal(values.get("代表車種")?.textContent, "トヨタ・アルファード");
  assert.equal(values.get("代表車種")?.getAttribute("lang"), "ja");
  const similar = values.get("同等クラスの車種");
  assert.equal(similar?.textContent, "トヨタ・アルファード or similar");
  assert.deepEqual([...(similar?.querySelectorAll("span[lang]") ?? [])].map((node) => node.getAttribute("lang")), ["ja", "en"], "日文车型名和英文的 or similar 各自标");
  assert.equal(values.get("最大乗車人数")?.getAttribute("lang"), null, "人数不是车型名，不标 lang");
});

test("日文页面、没有日文名：回落中文，标 lang=zh-Hans；没有中文时回落英文，标 en", () => {
  const values = facts("ja", [{ zh: "丰田埃尔法", en: "Toyota Alphard" }]);
  assert.equal(values.get("代表車種")?.textContent, "丰田埃尔法");
  assert.equal(values.get("代表車種")?.getAttribute("lang"), "zh-Hans");
  cleanup();
  const english = facts("ja", [{ en: "Toyota Alphard" }]);
  assert.equal(english.get("代表車種")?.textContent, "Toyota Alphard");
  assert.equal(english.get("代表車種")?.getAttribute("lang"), "en");
  assert.equal(english.get("同等クラスの車種")?.getAttribute("lang"), "en", "整句都是英文时整项标 en");
});

test("英文页面：代表车型的标签是 e.g.，连起来读是「e.g. Toyota Alphard」", () => {
  const values = facts("en", [{ zh: "丰田埃尔法", en: "Toyota Alphard" }, { ja: "日産セレナ" }]);
  assert.equal(values.get("e.g.")?.textContent, "Toyota Alphard");
  assert.equal(values.get("e.g.")?.getAttribute("lang"), "en");
  assert.equal(values.get("Similar models")?.textContent, "Toyota Alphard, 日産セレナ or similar");
  assert.deepEqual([...(values.get("Similar models")?.querySelectorAll("span[lang]") ?? [])].map((node) => `${node.getAttribute("lang")}:${node.textContent}`), ["en:Toyota Alphard", "ja:日産セレナ", "en: or similar"]);
});

test("中文页面（后台没有外层语言也是中文）：取中文名、标 zh-Hans", () => {
  const { container } = render(<VehicleLabelFacts group={{ sample_models: [{ zh: "丰田埃尔法", ja: "トヨタ・アルファード" }], combos: COMBOS }} />);
  const dd = container.querySelector("dd");
  assert.equal(dd?.textContent, "丰田埃尔法");
  assert.equal(dd?.getAttribute("lang"), "zh-Hans");
});

test("后台车型组列表的同级车型：按中文取，各车型名标取到的语言；没填是「—」", () => {
  const { container } = render(<VehicleSimilarText group={{ sample_models: [{ zh: "丰田埃尔法", en: "Toyota Alphard" }, { en: "Toyota Vellfire" }], combos: COMBOS }} />);
  assert.equal(container.textContent, "丰田埃尔法, Toyota Vellfire or similar");
  assert.deepEqual([...container.querySelectorAll("span[lang]")].map((node) => node.getAttribute("lang")), ["zh-Hans", "en", "en"]);
  cleanup();
  assert.equal(render(<VehicleSimilarText group={{ sample_models: [], combos: COMBOS }} />).container.textContent, "—");
});
