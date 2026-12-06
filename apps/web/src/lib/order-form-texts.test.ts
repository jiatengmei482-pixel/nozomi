/** 预订页表单规则的文案（M11-04：日文、英文已补齐）。 */
import assert from "node:assert/strict";
import { test } from "node:test";
import { ApiError } from "../api/client.ts";
import { tableIssues } from "./guest-texts.ts";
import { missingTripParts, validateManualQuoteContact } from "./manual-quote-form.ts";
import { ORDER_FORM_TEXTS, orderFormCopy } from "./order-form-texts.ts";
import { type OrderForm, orderFailureOf, validateOrderForm } from "./site-order-form.ts";

test("中文每个键都有；日文、英文已补齐，占位和中文一致", () => {
  assert.deepEqual(tableIssues({ name: "orderForm", file: "apps/web/src/lib/order-form-texts.ts", texts: ORDER_FORM_TEXTS, complete: true }), []);
});

const blank: OrderForm = { name: "", phone: "", email: "", flightNo: "", flightKind: "", pickupAddress: "", dropoffAddress: "", messagingApp: "", messagingHandle: "", notes: "", consent: false };

test("校验按界面语言说；不传语言照旧中文", () => {
  const trip = { transfer: true, arrival: true, ends: ["dropoff" as const] };
  assert.equal(validateOrderForm(blank, trip).name, "请填写乘车人姓名");
  const ja = validateOrderForm(blank, trip, "ja");
  assert.equal(ja.name, orderFormCopy("errName", "ja"));
  assert.equal(ja.dropoffAddress, orderFormCopy("errDropoffAddress", "ja"));
  assert.equal(validateManualQuoteContact({ email: "", whatsapp: "", website: "" }, "en").email, orderFormCopy("mqRequired", "en"));
  assert.deepEqual(missingTripParts({ category: "charter", cityId: null, pickup: null, dropoff: null, serviceLocal: null, passengers: 1, luggage: 0, packageHours: null }, "en"), ["Pickup location", "Charter hours", "Date and time"]);
});

test("下单被退回：中文照旧显示接口的说明；日文、英文不显示接口的中文原文", () => {
  const err = new ApiError(400, "VALIDATION_FAILED", "请求参数校验未通过", { issues: [{ path: "/passenger/name", message: "姓名太长了" }] }, null);
  const zh = orderFailureOf(err);
  assert.equal(zh.kind === "fields" && zh.errors.name, "姓名太长了");
  const en = orderFailureOf(err, "en");
  assert.equal(en.kind === "fields" && en.errors.name, orderFormCopy("fieldRejected", "en"));
  assert.equal(en.kind === "fields" && en.text, orderFormCopy("fieldsMarked", "en"));
  const expired = orderFailureOf(new ApiError(409, "QUOTE_EXPIRED", "", {}, null), "ja");
  assert.equal(expired.kind === "expired" && expired.text, orderFormCopy("quoteExpired", "ja"));
});
