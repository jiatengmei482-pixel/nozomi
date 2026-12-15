/**
 * ③ 价格规则（docs/design/pages/tenant-prices.md 第 2 节）：标题、说明行（币种、取整、时区）、三个页签。
 * 页签各有自己的地址，所以是一组链接，不是 tablist。价格规则和调价规则在这里取一次，三个页签共用。
 */
import { useConsoleLang } from "../../../lib/console-lang-context.tsx";
import { zhEn } from "../../../lib/console-lang.ts";
import { CURRENCIES, isCurrencyCode } from "@nozomi/domain";
import { type ReactNode, useEffect, useRef, useState } from "react";
import { Link } from "react-router";
import type { AdjustRules, PriceRules } from "../../../api/prices.ts";
import type { Product } from "../../../api/products.ts";
import { Button, LinkButton } from "../../../components/Button.tsx";
import { Icon } from "../../../components/Icon.tsx";
import { StateBlock } from "../../../components/States.tsx";
import { StepLoadState } from "../StepLoadState.tsx";
import { displayName } from "../../../lib/master-display.ts";
import { tableCoverage, isStationPlace } from "../../../lib/price-form.ts";
import { basePriceItems, rowFromRule } from "../../../lib/price-form.ts";
import { CURRENCY_NAMES, moneyText } from "../../../lib/product-display.ts";
import { WHOLE_PRODUCT_AREA, isLayeredCharter, wholePackageItems } from "../../../lib/charter-layers.ts";
import type { PriceTab } from "../../../lib/product-paths.ts";
import { useLoad } from "../../../lib/use-load.ts";
import { useTenantCan } from "../../../lib/use-master-access.ts";
import type { ProductFrame } from "../frame.ts";
import { StepTitle, useStepTitleFocus } from "../step-title.tsx";
import { AdjustRuleForm } from "./AdjustRuleForm.tsx";
import { AdjustRulesTab } from "./AdjustRulesTab.tsx";
import { CalendarTab } from "./CalendarTab.tsx";
import { PriceRulesTab } from "./PriceRulesTab.tsx";
import { RoundingUnitDialog } from "./RoundingUnitDialog.tsx";

export interface PricesShared {
  frame: ProductFrame;
  product: Product;
  prices: PriceRules;
  adjusts: AdjustRules | null;
  setPrices(next: PriceRules): void;
  reloadPrices(): void;
  setAdjusts(next: AdjustRules): void;
  reloadAdjusts(): void;
}

const PRICE_INFO_EN = { amounts: "All amounts are ", settlement: "settlement prices", currency: " in ", roundTo: "Adjusted settlement prices are rounded to ", roundHalf: "Adjusted settlement prices are rounded to ", dates: "· Dates use " };

export function PricesStep({ frame, product, rest }: { frame: ProductFrame; product: Product; rest: readonly string[] }) {
  const lang = useConsoleLang();
  const tx = (zh: string, en: string): string => zhEn(lang, zh, en);
  const prices = useLoad<PriceRules>(`price-rules:${product.id}`, (token) => frame.source.priceRules(token, product.id));
  const adjusts = useLoad<AdjustRules>(`adjust-rules:${product.id}`, (token) => frame.source.adjustRules(token, product.id));
  const { step: productPath, price: pricePath } = frame.source.paths;
  const heading = useRef<HTMLHeadingElement>(null);
  const marksFocus = frame.source.portal === "tenant";
  const focusTitle = useStepTitleFocus(marksFocus);
  const canSetRounding = useTenantCan("brand.manage") && !frame.readOnly;
  const [rounding, setRounding] = useState(false);
  const tab: PriceTab = rest[0] === "adjust" ? "adjust" : rest[0] === "calendar" && frame.source.priceTabs.includes("calendar") ? "calendar" : "rules";
  // 换页时外壳会把焦点交给正文（<main>）；这里晚一帧再把焦点放到这一步的标题上，读屏读到的是标题。不滚动：手机上日历可能已经滚到今天
  useEffect(() => {
    const frameId = requestAnimationFrame(() => focusTitle(heading.current, undefined, { preventScroll: true }));
    return () => cancelAnimationFrame(frameId);
  }, []);
  const syncVersion = frame.syncVersion;
  const loadedVersion = prices.state.data?.version ?? null;
  useEffect(() => {
    if (loadedVersion !== null) syncVersion(loadedVersion);
  }, [loadedVersion, syncVersion]);

  const data = prices.state.data;
  const currency = data?.currency ?? product.brand?.currency ?? "";
  const digits = isCurrencyCode(currency) ? CURRENCIES[currency].minorDigits : 0;
  const station = isStationPlace(product.poi?.type);
  // 迁移过三层区域的包车（M9P-07）：套餐价按车型组 × 套餐填一次，缺价按「整个商品」算
  const layered = data !== null && isLayeredCharter(product.category, data);
  const missing = data
    ? tableCoverage((layered ? wholePackageItems(data.items) : basePriceItems(data.items)).map((item) => rowFromRule(item, currency)), { category: product.category, currency, today: data.today, station }, layered ? [WHOLE_PRODUCT_AREA] : product.areas.map((area) => area.area_id), product.vehicle_groups.map((group) => group.vehicle_group_id)).missing
    : 0;
  const enabledAdjusts = (adjusts.state.data?.items ?? []).filter((rule) => rule.status === "enabled" && !rule.ended).length;

  const allTabs: { key: PriceTab; name: string; extra?: ReactNode }[] = [
    {
      key: "rules",
      name: tx("价格规则", "Price rules"),
      ...(missing > 0
        ? {
            extra: (
              <span className="price-tabs__missing">
                <Icon name="alert-triangle" />
                {tx(`缺 ${missing}`, `${missing} missing`)}
              </span>
            ),
          }
        : {}),
    },
    { key: "adjust", name: tx("调价规则", "Adjustments"), ...(enabledAdjusts > 0 ? { extra: <span className="price-tabs__count">{enabledAdjusts}</span> } : {}) },
    { key: "calendar", name: tx("价格日历", "Price calendar") },
  ];
  const tabs = allTabs.filter((entry) => frame.source.priceTabs.includes(entry.key));

  let body: ReactNode;
  if (data === null) {
    body = (
      <section className="card">
        <StepLoadState status={prices.state.status} reload={prices.reload} lines={["long", "control", "control", "control"]} />
      </section>
    );
  } else if (product.areas.length === 0 || product.vehicle_groups.length === 0) {
    const lacks = product.areas.length === 0 && product.vehicle_groups.length === 0 ? tx("服务区域和车型组", "service areas and vehicle groups") : product.areas.length === 0 ? tx("服务区域", "service areas") : tx("车型组", "vehicle groups");
    body = (
      <section className="card">
        <StateBlock
          tone="neutral"
          title={tx("先选服务区域和车型组", "Choose service areas and vehicle groups first")}
          description={tx(`价格是按「区域 × 车型组」一格一格设的。这个商品还没有选${lacks}。`, `Prices are set cell by cell as “area × vehicle group”. This product has no ${lacks} yet.`)}
          action={
            <LinkButton variant="primary" to={productPath(product.id, "basic", product.areas.length === 0 ? "areas" : "vehicle-groups")}>
              {frame.readOnly ? tx("去第 ① 步看", "View step ①") : tx("去第 ① 步选", "Choose in step ①")}
            </LinkButton>
          }
        />
      </section>
    );
  } else {
    const shared: PricesShared = { frame, product, prices: data, adjusts: adjusts.state.data, setPrices: prices.set, reloadPrices: prices.reload, setAdjusts: adjusts.set, reloadAdjusts: adjusts.reload };
    if (tab === "adjust" && rest.length > 1) body = <AdjustRuleForm key={rest[1]} shared={shared} ruleId={rest[1] === "new" ? null : (rest[1] ?? null)} />;
    else if (tab === "adjust") body = <AdjustRulesTab shared={shared} loadStatus={adjusts.state.status} />;
    else if (tab === "calendar") body = <CalendarTab shared={shared} />;
    else body = <PriceRulesTab shared={shared} />;
  }

  return (
    <div className="step">
      <StepTitle ref={heading} enabled={marksFocus}>
        {tx("③ 价格规则", "③ Price rules")}
      </StepTitle>
      {data === null ? (
        <p className="price-info" aria-hidden="true">
          <span className="step-nav__status step-nav__status--loading" />
        </p>
      ) : (
        <p className="price-info">
          {lang === "en" ? (
            <>
              {PRICE_INFO_EN.amounts}<strong>{PRICE_INFO_EN.settlement}</strong>{PRICE_INFO_EN.currency}<strong>{currency}</strong>
              {digits === 0 ? ` (no decimals)` : ` (up to ${digits} decimal places)`} · {data.rounding_unit > 1 ? PRICE_INFO_EN.roundTo : PRICE_INFO_EN.roundHalf}
            </>
          ) : (
            <>
              金额都是<strong>结算价</strong>，币种 <strong>{currency}</strong>
              {digits === 0 ? `（${CURRENCY_NAMES[currency] ?? `${currency} `}没有小数）` : `（最多 ${digits} 位小数）`} · {data.rounding_unit > 1 ? "调价后的结算价取整到 " : "调价后的结算价四舍五入到 "}
            </>
          )}
          <span className="price-info__keep">
            <strong>{moneyText(data.rounding_unit, currency)}</strong>
            {canSetRounding && product.brand && (
              <Button variant="text" size="sm" onClick={() => setRounding(true)} aria-label={tx("修改取整单位", "Change rounding unit")}>
                {tx("修改", "Change")}
              </Button>
            )}
          </span>{" "}
          {lang === "en" ? (
            <>
              {PRICE_INFO_EN.dates}<strong>{`${product.city ? displayName(product.city.name, "en").text : ""} local time`}</strong>
            </>
          ) : (
            <>
              · 日期按<strong>{`${product.city ? displayName(product.city.name).text : ""}当地时间`}</strong>
            </>
          )}
        </p>
      )}
      <nav className="price-tabs" aria-label={tx("价格规则的分区", "Price rule sections")}>
        {tabs.map((entry) => (
          <Link key={entry.key} className={entry.key === tab ? "price-tabs__tab price-tabs__tab--current" : "price-tabs__tab"} to={pricePath(product.id, entry.key)} aria-current={entry.key === tab ? "page" : undefined}>
            {entry.name}
            {entry.extra}
          </Link>
        ))}
      </nav>
      {body}
      {data !== null && product.brand && (
        <RoundingUnitDialog
          open={rounding}
          productId={product.id}
          brandId={product.brand.id}
          brandName={product.brand.name}
          currency={currency}
          current={data.rounding_unit}
          onClose={() => setRounding(false)}
          onSaved={() => {
            prices.reload();
            adjusts.reload();
          }}
        />
      )}
    </div>
  );
}
