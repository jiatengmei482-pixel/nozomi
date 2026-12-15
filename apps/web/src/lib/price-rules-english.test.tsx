/**
 * 商品价格规则选 English 时（M13-12、M13-13，ADR 0120）：价格页用到的说明文字函数按 `<html lang>` 出英文，
 * 而且 `TenantLangRoot` 在第一次渲染前就把 `<html lang>` 换好，切换语言后的第一次渲染不会还是中文。
 */
import { afterEach, test } from "node:test";
import assert from "node:assert/strict";
import { render, screen } from "@testing-library/react";
import { resetBrowser } from "../testing/harness.tsx";
import { cycleText, slotReadback, slotText, stepText, travelText, tripDirectionsText, weekdayLabel } from "./adjust-form.ts";
import { SURCHARGE_FIELD_NAMES, surchargeSentence } from "./area-surcharge.ts";
import { charterAirportText } from "./charter-airport-copy.ts";
import { LAYER_FIELD_NAMES, LAYER_TEXT, migrationDiffText, missingCellsText } from "./charter-layers.ts";
import { TenantLangRoot } from "./console-lang-context.tsx";
import { CONSOLE_LANG_STORAGE_KEY } from "./console-lang-store.ts";
import { documentConsoleLang } from "./console-lang.ts";
import { trendName } from "./price-calendar.ts";
import { directionName, pricingModelName } from "./price-form.ts";

const HAN = /[㐀-鿿]/u;

afterEach(() => {
  document.documentElement.lang = "";
  resetBrowser();
});

test("<html lang> 是 en 时：区域加价、三层区域、机场套餐的后台文字是英文", () => {
  document.documentElement.lang = "en";
  const texts = [
    SURCHARGE_FIELD_NAMES.pickup,
    SURCHARGE_FIELD_NAMES.waypoint,
    surchargeSentence("Fuji", 0, 300000, "JPY", 500000),
    surchargeSentence("Fuji", 100000, 0, "JPY"),
    LAYER_TEXT.itineraryTitle,
    LAYER_TEXT.baseAreaRow,
    LAYER_FIELD_NAMES.amount,
    missingCellsText(3),
    migrationDiffText(2),
    charterAirportText("tenant.charterAirport.prices.lead"),
    charterAirportText("tenant.charterAirport.fixBelow", { count: 2 }),
    charterAirportText("order.charterScenario.included"),
  ];
  for (const text of texts) assert.doesNotMatch(text, HAN, text);
  assert.equal(missingCellsText(3), "3 empty cells");
});

test("没有选 English 时照旧是中文；客人页面的机场套餐文字不跟后台语言走", () => {
  assert.equal(SURCHARGE_FIELD_NAMES.pickup, "上车加价");
  assert.equal(missingCellsText(3), "3 格没填");
  document.documentElement.lang = "en";
  assert.match(charterAirportText("charter.scenario.airportStart", { airport: "成田机场", hours: 5 }), HAN);
});

test("TenantLangRoot：存着 English 时第一次渲染就是英文，卸载后 <html lang> 换回原来的值", () => {
  document.documentElement.lang = "zh-Hans";
  localStorage.setItem(CONSOLE_LANG_STORAGE_KEY, "en");
  const Probe = () => <p>{documentConsoleLang()}</p>;
  const view = render(
    <TenantLangRoot>
      <Probe />
    </TenantLangRoot>,
  );
  assert.ok(screen.getByText("en"));
  view.unmount();
  assert.equal(document.documentElement.lang, "zh-Hans");
});

test("<html lang> 是 en 时：调价规则、价格日历、计价方式和方向的文字是英文（M13-13）", () => {
  document.documentElement.lang = "en";
  const texts = [
    stepText({ type: "percent", value: 2000 }, "JPY"),
    stepText({ type: "amount", value: -100000 }, "JPY"),
    travelText("2026-12-01", null),
    travelText(null, null),
    cycleText({ type: "daily" }),
    cycleText({ type: "weekly", weekdays: [6, 7] }),
    cycleText({ type: "dates", dates: ["2026-12-24", "2026-12-25"] }),
    slotText(null),
    slotText({ start: "22:00", end: "06:00" }),
    slotReadback({ type: "weekly", weekdays: [5] }, { start: "22:00", end: "06:00" }) ?? "",
    tripDirectionsText(["pickup"], false),
    tripDirectionsText(["pickup", "dropoff"], true),
    directionName("both", false),
    pricingModelName("charter_package"),
    trendName("same"),
  ];
  for (const text of texts) assert.doesNotMatch(text, HAN, text);
  assert.equal(weekdayLabel(6), "Sat");
  assert.equal(slotReadback({ type: "weekly", weekdays: [5] }, { start: "22:00", end: "06:00" }), "Fri 22:00–Sat 06:00");
});

test("没有选 English 时调价规则的文字照旧是中文（M13-13）", () => {
  assert.equal(cycleText({ type: "weekly", weekdays: [6, 7] }), "每周六、周日");
  assert.equal(slotReadback({ type: "weekly", weekdays: [7] }, { start: "22:00", end: "06:00" }), "周日 22:00–周一 06:00");
  assert.equal(pricingModelName("fixed"), "固定一口价");
});
