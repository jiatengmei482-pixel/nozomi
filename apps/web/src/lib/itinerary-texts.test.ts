import assert from "node:assert/strict";
import { test } from "node:test";
import { tableIssues } from "./guest-texts.ts";
import { ITINERARY_TEXTS, itineraryCopy } from "./itinerary-texts.ts";

test("行程地图的文案按键取：中文齐全，日文、英文已补齐（M11-04），占位和中文一致；占位按参数替换", () => {
  for (const [key, text] of Object.entries(ITINERARY_TEXTS.zh)) assert.ok(typeof text === "string" && text.length > 0, `中文缺 ${key}`);
  assert.deepEqual(tableIssues({ name: "itinerary", file: "apps/web/src/lib/itinerary-texts.ts", texts: ITINERARY_TEXTS, complete: true }), []);
  assert.equal(itineraryCopy("updating"), "路线更新中");
  assert.equal(itineraryCopy("updating", {}, "ja"), "ルートを更新中");
  assert.equal(itineraryCopy("updating", {}, "en"), "Updating route");
  assert.equal(itineraryCopy("unavailableStop", { number: 3, name: "河口湖" }), "3 号点「河口湖」");
  assert.equal(itineraryCopy("legFailure", { leg: 2, from: 2, fromName: "五合目", to: 3, toName: "新宿站" }), "第 2 段（2「五合目」→ 3「新宿站」）");
  assert.equal(itineraryCopy("mapAlt", {}), "路线图：{chain}", "没给的占位原样留着");
});
