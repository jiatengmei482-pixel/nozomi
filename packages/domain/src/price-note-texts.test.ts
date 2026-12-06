import { test } from "node:test";
import assert from "node:assert/strict";
import { CHARTER_ITINERARY_OVERAGE_TEXTS, CHARTER_OVERAGE_TEXTS, fixedPriceFeeNote } from "./fixed-price-includes.ts";
import { DISTANCE_ONLY_FEE_NOTES, pricingBasisFeeNote, pricingBasisNote } from "./distance-price.ts";
import { AREA_SURCHARGE_NOTE, areaSurchargeNote, includedKmNote } from "./included-km.ts";
import { PRICE_NOTE_TEXTS, type PriceNoteTextKey } from "./price-note-texts.ts";

const placeholders = (text: string): string => [...text.matchAll(/\{(\w+)\}/g)].map((match) => match[1]).sort().join(",");
const keys = Object.keys(PRICE_NOTE_TEXTS.zh) as PriceNoteTextKey[];

test("计价说明的表：日文、英文每一条都有，不多不少，占位和中文一致", () => {
  for (const lang of ["ja", "en"] as const) {
    assert.deepEqual(Object.keys(PRICE_NOTE_TEXTS[lang]).sort(), [...keys].sort(), lang);
    for (const key of keys) {
      const text = PRICE_NOTE_TEXTS[lang][key] ?? "";
      assert.notEqual(text.trim(), "", `${lang}.${key}`);
      assert.equal(placeholders(text), placeholders(PRICE_NOTE_TEXTS.zh[key]), `${lang}.${key}`);
    }
  }
});

test("不传语言照旧中文（确认邮件的说法不变）", () => {
  const facts = { includedKm: 30, routeMeters: 34_200, overKm: 5, overKmPerKmMinor: 330, currency: "JPY" as const };
  assert.equal(includedKmNote(facts), "含 30 公里，本次路线约 34.2 公里，超出 5 公里 × 330 JPY（已含在一口价里）");
  assert.equal(pricingBasisNote("distance_only"), "按里程计价");
  assert.equal(pricingBasisNote("one_price_outside_km"), "含里程费");
  assert.equal(areaSurchargeNote(), AREA_SURCHARGE_NOTE);
});

test("日文、英文：数字、金额照填，不出现中文", () => {
  const facts = { includedKm: 1200, routeMeters: 1_234_501, overKm: 35, overKmPerKmMinor: 330, currency: "JPY" as const };
  const han = /公里|里程|区域|已含/;
  for (const lang of ["ja", "en"] as const) {
    const text = includedKmNote(facts, lang);
    assert.match(text, /1,200/);
    assert.match(text, /1,234\.6/);
    assert.match(text, /330 JPY/);
    assert.doesNotMatch(text, han, text);
    assert.doesNotMatch(includedKmNote({ ...facts, overKm: 0 }, lang), han);
    assert.doesNotMatch(includedKmNote({ ...facts, overKmPerKmMinor: 0 }, lang), han);
    assert.doesNotMatch(pricingBasisNote("distance_only", lang) ?? "", han);
    assert.doesNotMatch(areaSurchargeNote(lang), han);
  }
  assert.equal(pricingBasisNote("one_price", "en"), null);
  assert.equal(pricingBasisNote(null, "ja"), null);
});

test("已有三语的费用说明：日文、英文都齐", () => {
  for (const lang of ["ja", "en"] as const) {
    for (const table of [CHARTER_OVERAGE_TEXTS, CHARTER_ITINERARY_OVERAGE_TEXTS, DISTANCE_ONLY_FEE_NOTES]) assert.notEqual(table[lang].trim(), "");
    assert.equal(pricingBasisFeeNote("distance_only", lang), DISTANCE_ONLY_FEE_NOTES[lang]);
    assert.match(fixedPriceFeeNote("charter", lang), new RegExp(CHARTER_OVERAGE_TEXTS[lang].slice(0, 10)));
  }
});
