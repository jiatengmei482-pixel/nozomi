import assert from "node:assert/strict";
import { test } from "node:test";
import { SERVICE_CATEGORIES } from "./master-data.ts";
import { TRIP_MODES, tripModeOf } from "./trip-mode.ts";

test("行程方式：接送机、点对点是 transfer（有没有行程明细都一样）；包车按行程计价是 charter_route，否则 charter_package", () => {
  assert.equal(tripModeOf("airport_transfer", false), "transfer");
  assert.equal(tripModeOf("point_to_point", false), "transfer");
  assert.equal(tripModeOf("point_to_point", true), "transfer");
  assert.equal(tripModeOf("charter", false), "charter_package");
  assert.equal(tripModeOf("charter", true), "charter_route");
});

test("每个品类都有行程方式，且都在 TRIP_MODES 里", () => {
  for (const category of SERVICE_CATEGORIES) for (const priced of [false, true]) assert.ok(TRIP_MODES.includes(tripModeOf(category, priced)));
});
