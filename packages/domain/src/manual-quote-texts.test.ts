import { test } from "node:test";
import assert from "node:assert/strict";
import { manualQuoteWhatsappText } from "./manual-quote.ts";
import { MANUAL_QUOTE_TEXTS, type ManualQuoteTextKey } from "./manual-quote-texts.ts";

const placeholders = (text: string): string => [...text.matchAll(/\{(\w+)\}/g)].map((match) => match[1]).sort().join(",");
const keys = Object.keys(MANUAL_QUOTE_TEXTS.zh) as ManualQuoteTextKey[];

test("WhatsApp 预写那句的表：日文、英文每一条都有，不多不少，占位和中文一致", () => {
  for (const lang of ["ja", "en"] as const) {
    assert.deepEqual(Object.keys(MANUAL_QUOTE_TEXTS[lang]).sort(), [...keys].sort(), lang);
    for (const key of keys) {
      const text = MANUAL_QUOTE_TEXTS[lang][key] ?? "";
      assert.notEqual(text.trim(), "", `${lang}.${key}`);
      assert.equal(placeholders(text), placeholders(MANUAL_QUOTE_TEXTS.zh[key]), `${lang}.${key}`);
    }
  }
});

test("日文、英文：地点、时间、人数照填，不出现中文的说法", () => {
  const trip = { category: "charter" as const, serviceLocal: "2026-12-01T09:30", passengers: 2, packageHours: 8, pickup: { name: "Shinjuku" }, dropoff: null };
  assert.equal(manualQuoteWhatsappText(trip, "ja"), "こんにちは。配車の見積もりをお願いします：貸切 8 時間、Shinjuku、2026-12-01 09:30、2 名。");
  assert.equal(manualQuoteWhatsappText({ ...trip, category: "point_to_point", dropoff: { name: "Narita" } }, "en"), "Hello, I'd like a quote for a ride: Point-to-point, Shinjuku → Narita, 2026-12-01 09:30, passengers: 2.");
  assert.equal(manualQuoteWhatsappText(trip), "您好，我想咨询用车报价：包车 8 小时，Shinjuku，2026-12-01 09:30，2 人。");
});
