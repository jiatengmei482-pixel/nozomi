import assert from "node:assert/strict";
import { test } from "node:test";
import { EXTRA_CHARGE_TYPE_NAMES, EXTRA_CHARGE_TYPES } from "@nozomi/domain";
import { orderItineraryText } from "./charter-itinerary.ts";
import { dispatchedFreeWaitNote } from "./free-wait-display.ts";
import { tableIssues } from "./guest-texts.ts";
import { CHANGE_FIELD_NAMES, changeFieldName, extraTypeName } from "./order-money-display.ts";
import { ORDER_DISPLAY_TEXTS } from "./order-display-texts.ts";
import { GUEST_STATUS_BADGES, guestCancelReasonName, guestStatusBadge, guestTicketBadge, guestTicketOutcome, guestTicketTypeName, orderFreeWaitText, timelineName } from "./site-display.ts";

const SIMPLIFIED_ONLY = /[车订们这说请时钟经计约价费预选择长个为务门览没达乘线机场换题统]/;
const HAN = /[一-鿿]/;

test("订单页小规则的文案表：日文、英文齐全，占位和中文一致", () => {
  assert.deepEqual(tableIssues({ name: "orderDisplay", file: "apps/web/src/lib/order-display-texts.ts", texts: ORDER_DISPLAY_TEXTS, complete: true }), []);
});

test("日文不用简体字，英文没有汉字", () => {
  for (const [key, text] of Object.entries(ORDER_DISPLAY_TEXTS.ja)) assert.doesNotMatch(text ?? "", SIMPLIFIED_ONLY, `ja.${key}`);
  for (const [key, text] of Object.entries(ORDER_DISPLAY_TEXTS.en)) assert.doesNotMatch(text ?? "", HAN, `en.${key}`);
});

test("加收类型的中文和 domain 的名字一致（后台照旧用 domain 的）", () => {
  for (const type of EXTRA_CHARGE_TYPES) {
    assert.equal(ORDER_DISPLAY_TEXTS.zh[`extraType.${type}`], EXTRA_CHARGE_TYPE_NAMES[type], type);
    assert.equal(extraTypeName(type), EXTRA_CHARGE_TYPE_NAMES[type]);
  }
  assert.equal(extraTypeName("waiting", "en"), "Paid waiting");
});

test("不传语言是中文（后台、司机页、嵌入页不变），传了按语言", () => {
  assert.deepEqual(GUEST_STATUS_BADGES.pending_payment, { tone: "warning", label: "待付款" });
  assert.deepEqual(guestStatusBadge("pending_payment", "ja"), { tone: "warning", label: "お支払い待ち" });
  assert.equal(guestStatusBadge("confirmed", "en").label, "Confirmed");
  assert.equal(timelineName("cancelled", "en"), "Order cancelled");
  assert.equal(guestCancelReasonName("GUEST_REQUEST"), "您取消了订单");
  assert.equal(guestCancelReasonName("NOT_A_REASON", "ja"), null);
  assert.equal(guestCancelReasonName(null), null);
  assert.equal(CHANGE_FIELD_NAMES["service_time"], "用车时间");
  assert.equal(changeFieldName("service_time", "en"), "Pickup time");
  assert.equal(changeFieldName("something_new", "en"), "something_new");
  assert.equal(guestTicketTypeName("complaint", "en"), "Service complaint");
  assert.equal(guestTicketTypeName("unknown"), null);
  assert.deepEqual(guestTicketBadge("decided", "ja"), { tone: "success", label: "結果あり" });
  assert.equal(guestTicketOutcome("complaint", "rejected", "en"), "After checking, the complaint was not upheld");
});

test("免费等待：派单后的注明、航班类型按语言写，中文不变", () => {
  const basis = { flight_kind: "international" as const, base: null, floor_minutes: 90 };
  assert.equal(dispatchedFreeWaitNote({ free_wait_minutes: 90, free_wait_basis: basis, dispatched: true }), "按派单时的国际航班锁定 90 分钟");
  assert.equal(dispatchedFreeWaitNote({ free_wait_minutes: 90, free_wait_basis: basis, dispatched: true }, "en"), "Locked at 90 min for the international flight at dispatch");
  const order = { status: "confirmed", free_wait_minutes: 90, category: "airport_transfer" as const, direction: "pickup" as const, driver: null, free_wait_basis: basis };
  assert.match(orderFreeWaitText(order), / · 国际航班$/);
  assert.match(orderFreeWaitText(order, "en"), / · International flight$/);
  assert.doesNotMatch(orderFreeWaitText(order, "ja"), SIMPLIFIED_ONLY);
});

test("包车行程的全程和预计用时：中文不变，日文、英文整句", () => {
  const itinerary = { route_meters: 254_000, route_minutes: 450, package_km: 200, package_minutes: 480, over_meters: 54_000, overtime_minutes: 0 };
  assert.equal(orderItineraryText(itinerary), "全程约 254 公里，预计 7 小时 30 分（含停留）");
  assert.doesNotMatch(orderItineraryText(itinerary, "en") ?? "", HAN);
  assert.doesNotMatch(orderItineraryText(itinerary, "ja") ?? "", SIMPLIFIED_ONLY);
  assert.equal(orderItineraryText(null, "en"), null);
});
