import { test } from "node:test";
import assert from "node:assert/strict";
import { CHARTER_AIRPORT_COPY, CHARTER_AIRPORT_TEXTS, type CharterAirportCopyKey, charterAirportText, quoteScenario, scenarioPackageLabel } from "./charter-airport-copy.ts";
import { tableIssues } from "./guest-texts.ts";
import { breakdownLines } from "./charter-itinerary.ts";

const yen = (amount: number) => ({ amount: String(amount), currency: "JPY" });
const NARITA = { kind: "airport_start" as const, airport_id: "nrt", airport_name: "成田机场" };

test("机场套餐文案（ADR 0098 第三节第 5 小节）：中文全有，变量替换", () => {
  assert.equal(charterAirportText("book.notes.flightHint"), "如需司机知道航班号，请填在这里");
  assert.equal(scenarioPackageLabel(NARITA, 5), "成田机场接机 + 5 小时包车");
  assert.equal(scenarioPackageLabel({ kind: "airport_end", airport_name: "羽田机场" }, 5), "5 小时包车 + 羽田机场送机");
  for (const text of Object.values(CHARTER_AIRPORT_COPY)) assert.match(text, /[一-鿿]/);
});

test("客人看到的（charter.*、book.*）日文、英文有译文；后台的只有中文，取不到时用中文（M11-04）", () => {
  assert.deepEqual(tableIssues({ name: "charterAirport", file: "apps/web/src/lib/charter-airport-copy.ts", texts: CHARTER_AIRPORT_TEXTS, complete: false }), []);
  const guestKeys = (Object.keys(CHARTER_AIRPORT_COPY) as CharterAirportCopyKey[]).filter((key) => key.startsWith("charter.") || key.startsWith("book."));
  for (const lang of ["ja", "en"] as const) {
    for (const key of guestKeys) assert.ok(CHARTER_AIRPORT_TEXTS[lang][key], `${lang} 缺 ${key}`);
  }
  assert.equal(charterAirportText("book.notes.flightHint", {}, "ja"), "ドライバーに便名を伝えたい場合は、ここに入力してください");
  assert.equal(charterAirportText("book.notes.flightHint", {}, "en"), "If you'd like the driver to know your flight number, enter it here");
  assert.equal(scenarioPackageLabel(NARITA, 5, "en"), "成田机场 pickup + 5-hour charter", "机场名走数据，不在这里翻译");
  assert.equal(scenarioPackageLabel({ kind: "airport_end", airport_name: "羽田空港" }, 4, "ja"), "4 時間貸切 + 羽田空港お送り");
  assert.equal(charterAirportText("tenant.charterAirport.save", {}, "en"), "保存机场套餐", "后台文案只有中文");
});

test("明细套餐行显示场景名；单独定价时没有上车加价那一行（接口本来就不给）；没有场景时照旧", () => {
  const own = { price: { total: yen(49_500), fx: null }, price_breakdown: [{ kind: "base" as const, amount: yen(49_500), area_name: null, stop_seqs: null, scenario: NARITA }] };
  assert.deepEqual(breakdownLines(own, 5)?.map((line) => [line.label, line.amount]), [["成田机场接机 + 5 小时包车", "49,500 JPY"]]);
  assert.deepEqual(quoteScenario(own), NARITA);
  const plain = { price: { total: yen(36_300), fx: null }, price_breakdown: [{ kind: "base" as const, amount: yen(36_300), area_name: null, stop_seqs: null }] };
  assert.equal(breakdownLines(plain, 5)?.[0]?.label, "包车套餐 5 小时");
  assert.equal(quoteScenario(plain), null);
});
