/**
 * 订单的「行程方式」（M9E-05，需求 03 第二部分 F1–F3；#288 受阻 4 项设计 ③ 的最小做法）：由订单已有的数据算出，不另存。
 * - 接送机、点对点：`transfer`；
 * - 包车按套餐时长：`charter_package`；
 * - 包车按行程计价（下单时锁定了全程、总时长，即结算明细里有 `itinerary`）：`charter_route`。
 * 只是给订单分类的说法，不参与报价、比价、结算。
 */
import type { ServiceCategory } from "./master-data.ts";

export const TRIP_MODES = ["transfer", "charter_package", "charter_route"] as const;
export type TripMode = (typeof TRIP_MODES)[number];

export function tripModeOf(category: ServiceCategory, itineraryPriced: boolean): TripMode {
  if (category !== "charter") return "transfer";
  return itineraryPriced ? "charter_route" : "charter_package";
}
