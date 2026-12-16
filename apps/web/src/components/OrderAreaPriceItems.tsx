/**
 * 订单详情「行程」卡片里的「用的价格」「计价方式」「公里数」「区域加价」「超公里 / 超时」（M9W-04）几项（M8-13，ADR 0073 第四部分；规范 platform-orders.md 3d；计价方式 M8-30b）。
 * 放在「车型」那一组后面；没有这些数的订单（旧单、没设含公里数、没有区域加价、接送机）一项都不出，页面其余照常。
 * - `audience="platform"`：结算价和对外价都写；
 * - `audience="tenant"`：只有结算价（规则 4）——用的是供应商接口给的数，里面本来就没有对外价。
 * 这些是说明，不和总价做加减。
 */
import { documentConsoleLang } from "../lib/console-lang.ts";
import type { PricingBasis } from "@nozomi/domain";
import type { ReactNode } from "react";
import {
  type OrderAreaSurchargeView,
  type OrderDistanceView,
  type OrderItineraryMoneyView,
  type OrderMileageView,
  type OrderPricingRoute,
  itineraryOverageLines,
  orderPricingBasisLines,
  platformDistanceLines,
  platformSurchargeLines,
  pricingRouteText,
  tenantDistanceLines,
  tenantSurchargeLines,
} from "../lib/order-area-price-display.ts";

function Item({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="details__item">
      <dt>{label}</dt>
      <dd>{children}</dd>
    </div>
  );
}

function Lines({ lines }: { lines: readonly string[] }) {
  return (
    <span className="details__lines">
      {lines.map((line) => (
        <span key={line}>{line}</span>
      ))}
    </span>
  );
}


/** 供应商后台选 English 时的文案（M13-14）。 */
const tx = (zh: string, en: string): string => (documentConsoleLang() === "en" ? en : zh);

export function OrderAreaPriceItems({
  audience,
  pricingRoute,
  distance,
  areaSurcharge,
  pricingBasis,
  mileage,
  itinerary,
}: {
  audience: "platform" | "tenant";
  pricingRoute: OrderPricingRoute | null | undefined;
  distance: OrderDistanceView | null | undefined;
  areaSurcharge: OrderAreaSurchargeView | null | undefined;
  /** 计价方式和计程明细（M8-30b，结算价）；一口价、旧接口没有 */
  pricingBasis?: PricingBasis | null | undefined;
  mileage?: OrderMileageView | null | undefined;
  /** 包车按行程计价的超公里、超时（M9W-04，结算价）；没按行程计价、旧接口没有 */
  itinerary?: OrderItineraryMoneyView | null | undefined;
}) {
  const route = pricingRouteText(pricingRoute);
  const basis = orderPricingBasisLines(audience, pricingBasis, mileage);
  const surcharge = audience === "platform" ? platformSurchargeLines(areaSurcharge) : tenantSurchargeLines(areaSurcharge);
  const platformKm = audience === "platform" ? platformDistanceLines(distance) : null;
  const tenantKm = audience === "tenant" ? tenantDistanceLines(distance) : null;
  const overage = itineraryOverageLines(audience, itinerary);
  return (
    <>
      {route !== null && <Item label={tx("用的价格", "Price used")}>{route}</Item>}
      {basis !== null && (
        <Item label={tx("计价方式", "Pricing method")}>
          <Lines lines={basis} />
        </Item>
      )}
      {platformKm !== null && (
        <Item label={tx("公里数", "Distance")}>
          <span className="details__lines">
            <span>{platformKm.summary}</span>
            <span className="price">{platformKm.perKm}</span>
            <span className="details__meters mono">{platformKm.meters}</span>
          </span>
        </Item>
      )}
      {tenantKm !== null && (
        <Item label={tx("公里数", "Distance")}>
          <span className="details__lines">
            <span>{tenantKm.summary}</span>
            <span className="details__meters mono">{tenantKm.meters}</span>
          </span>
        </Item>
      )}
      {surcharge !== null && (
        <Item label={tx("区域加价", "Area surcharges")}>
          <Lines lines={surcharge} />
        </Item>
      )}
      {overage !== null && (
        <Item label={tx("超公里 / 超时", "Extra distance / overtime")}>
          <Lines lines={overage} />
        </Item>
      )}
    </>
  );
}
