/**
 * ② 服务规则（docs/design/pages/tenant-products.md 第 5 节）：预订规则、加急预订、夜间加价、免费等待、取消规则（只读）、
 * 附加服务和司机语言、服务后加收的费用（只读）。时间都按城市当地时间；金额是结算价，子品牌的币种。
 * 表单怎么读、哪里写错了在 lib/service-rules-form.ts；范围和缺项问 @nozomi/domain。
 */
import { useConsoleLang } from "../../lib/console-lang-context.tsx";
import { zhEn } from "../../lib/console-lang.ts";
import { itineraryCopy } from "../../lib/itinerary-texts.ts";
import { PlatformPolicyLines } from "./PlatformPolicyLines.tsx";
import { CHARTER_SUPPLIER_PRICE_NOTE, DEFAULT_CHARTER_ITINERARY, type FreeWaitItem, type NightChargeUnit, PRODUCT_CATEGORY_NAMES, PRODUCT_LIMITS, SUGGESTED_CHARTER_ITINERARY, addonAllowsFirstFree, fixedFreeWaitMinutes, freeWaitItems, serviceRuleMissing } from "@nozomi/domain";
import { type ReactNode, useEffect, useMemo, useState } from "react";
import type { AddonOption } from "../../api/master-options.ts";
import { type Product, type ProductServiceRules, putServiceRules } from "../../api/products.ts";
import { usePortalSession } from "../../auth/PortalSession.tsx";
import { Alert } from "../../components/Alert.tsx";
import { Button, IconButton } from "../../components/Button.tsx";
import { FieldErrors } from "../../components/FormFields.tsx";
import { Icon } from "../../components/Icon.tsx";
import { StepLoadState } from "./StepLoadState.tsx";
import { StatusBadge } from "../../components/StatusBadge.tsx";
import { CHARGE_UNIT_NAMES, displayName, timeZoneLabel } from "../../lib/master-display.ts";
import { categoryName as categoryNameOf, checkReasons, languageName, moneyText, readAmount, tidyAmountDisplay } from "../../lib/product-display.ts";
import type { ServerIssue } from "../../lib/product-failure.ts";
import { FREE_WAIT_TEXTS } from "../../lib/free-wait-display.ts";
import { DRIVER_LANGUAGE_OPTIONS, type ItineraryField, type RulesForm, type RulesFormContext, defaultNightUnit, formFromRules, readRulesForm, rulePathTarget, tidyNumber } from "../../lib/service-rules-form.ts";
import { crossesMidnight, dateRangeReadback, leadTimeReadback, localToday, tidyDate, tidyTime, urgentSegments, windowReadback } from "../../lib/time-input.ts";
import { useLoad } from "../../lib/use-load.ts";
import { type StepController, StepShell } from "./StepShell.tsx";
import { type ProductFrame, type StepProblem, stepMissing } from "./frame.ts";

const NIGHT_UNITS: readonly { value: NightChargeUnit; label: string; hint: string }[] = [
  { value: "per_order", label: "按次", hint: "用车时间在夜间时段里，就加收一次这个金额。接送机一般用这种。" },
  { value: "per_hour", label: "按小时", hint: "按用车时间和夜间时段重叠的小时数加收。包车一般用这种。" },
];
const NIGHT_UNITS_EN: typeof NIGHT_UNITS = [
  { value: "per_order", label: "Per trip", hint: "Charged once when the service time falls in the night window. Usual for airport transfers." },
  { value: "per_hour", label: "Per hour", hint: "Charged for the hours the service overlaps the night window. Usual for charters." },
];
const UNIT_SUFFIX_EN: Readonly<Record<AddonOption["charge_unit"], string>> = { per_order: "", per_item: " / item", per_person: " / person", per_duration: " / hour" };
const INTRO_EN = { times: "Times on this page are in ", amounts: ". Amounts are settlement prices in ", end: "." };
const CHARTER_SUPPLIER_PRICE_NOTE_EN = "Charter prices must include highway tolls and parking: the customer pays one all-inclusive price, and tolls or parking can’t be charged after service. Time and distance beyond the package are still charged by the product rules.";
const UNIT_SUFFIX: Readonly<Record<AddonOption["charge_unit"], string>> = { per_order: "", per_item: " / 个", per_person: " / 人", per_duration: " / 小时" };

function Warning({ children }: { children: ReactNode }) {
  const lang = useConsoleLang();
  const tx = (zh: string, en: string): string => zhEn(lang, zh, en);
  return (
    <p className="field__hint field__hint--warning">
      <Icon name="alert-triangle" />
      <span>{children}</span>
    </p>
  );
}

const Star = () => (
  <span className="field__required" aria-hidden="true">
    {" *"}
  </span>
);

/**
 * 包车按行程计价（M9P-04，ADR 0091 第二节、0093 第二节第 4 小节；配置说明 docs/ops/charter-itinerary-buffer-2026-11-14.md 第二节）：
 * 经停点默认占用、整单缓冲、最低套餐三个输入框和「下车点行程加价」开关。建议值只用灰字写在说明里，不预填；在线下单上限这里不改。
 */
function ItineraryCard({
  field,
  onChange,
  input,
  errors,
  locked,
  onPlatform,
  aboveAll,
  stored,
}: {
  field: ItineraryField;
  onChange: (changes: Partial<ItineraryField>) => void;
  input: (id: string, value: string, onChange: (value: string) => void, label: string, placeholder: string) => ReactNode;
  errors: (...targets: string[]) => string[];
  locked: boolean;
  onPlatform: boolean;
  aboveAll: { min_package_hours: number; longest_package_hours: number } | null;
  stored: number | null;
}) {
  const lang = useConsoleLang();
  const tx = (zh: string, en: string): string => zhEn(lang, zh, en);
  const suggested = SUGGESTED_CHARTER_ITINERARY;
  // 提醒按保存过的值：输入框改了还没保存时不提（保存应答会重新给）
  const showAbove = aboveAll !== null && stored === aboveAll.min_package_hours;
  return (
    <section className="card" id="itinerary" aria-labelledby="rules-itinerary-title">
      <h3 className="card__title" id="rules-itinerary-title">
        {tx("包车按行程计价", "Charter pricing by itinerary")}
      </h3>
      <div className="form">
        <p className="field__hint">{tx("客人填了经停点时，平台按「行驶时间 + 各经停停留 + 经停数 × 每站默认占用 + 整单缓冲」算预计用时，自动选够用的套餐。预计用时只用来选套餐，不直接算钱。", "When the customer enters stops, the platform estimates the duration as “driving time + time at each stop + number of stops × default time per stop + order buffer” and picks a long enough package automatically. The estimate only chooses the package; it isn't charged directly.")}</p>
        <div className="field">
          <label className="field__label" htmlFor="itinerary-stop-occupancy">
            {tx("经停点默认占用", "Default time per stop")}
          </label>
          <span className="affix affix--short">
            {input("itinerary-stop-occupancy", field.stopOccupancy, (stopOccupancy) => onChange({ stopOccupancy }), tx("经停点默认占用（分钟）", "Default time per stop (minutes)"), tx(`建议 ${suggested.stopOccupancyMinutes}`, `Suggested ${suggested.stopOccupancyMinutes}`))}
            <span className="affix__text">{tx("分钟", "min")}</span>
          </span>
          <FieldErrors id="itinerary-stop-occupancy-error" errors={errors("itinerary-stop-occupancy")} />
          <p className="field__hint">{tx(`每个经停点额外算的时间（停车、步行、上下车），和客人填的停留分开算。0 到 ${PRODUCT_LIMITS.maxStopOccupancyMinutes} 分钟，空着 = 0（不加）。`, `Extra time counted for each stop (parking, walking, getting in and out), separate from the stay the customer enters. 0 to ${PRODUCT_LIMITS.maxStopOccupancyMinutes} minutes; empty = 0 (none).`)}</p>
          <p className="field__hint">{tx(`建议 ${suggested.stopOccupancyMinutes} 分钟`, `Suggested ${suggested.stopOccupancyMinutes} minutes`)}</p>
        </div>
        <div className="field">
          <label className="field__label" htmlFor="itinerary-buffer">
            {tx("整单缓冲", "Order buffer")}
          </label>
          <span className="affix affix--short">
            {input("itinerary-buffer", field.buffer, (buffer) => onChange({ buffer }), tx("整单缓冲（分钟）", "Order buffer (minutes)"), tx(`建议 ${suggested.bufferMinutes}`, `Suggested ${suggested.bufferMinutes}`))}
            <span className="affix__text">{tx("分钟", "min")}</span>
          </span>
          <FieldErrors id="itinerary-buffer-error" errors={errors("itinerary-buffer")} />
          <p className="field__hint">{tx(`整单额外加的时间，给路上耽搁留余量。0 到 ${PRODUCT_LIMITS.maxBufferMinutes} 分钟，填 0 = 关闭。`, `Extra time added to the whole order to allow for delays. 0 to ${PRODUCT_LIMITS.maxBufferMinutes} minutes; 0 = off.`)}</p>
          <p className="field__hint">{tx(`建议 ${suggested.bufferMinutes} 分钟，填 0 关闭`, `Suggested ${suggested.bufferMinutes} minutes; 0 turns it off`)}</p>
        </div>
        <div className="field">
          <label className="field__label" htmlFor="itinerary-min-package">
            {tx("最低套餐（选填）", "Minimum package (optional)")}
          </label>
          <span className="affix affix--short">
            {input("itinerary-min-package", field.minPackage, (minPackage) => onChange({ minPackage }), tx("最低套餐（小时）", "Minimum package (hours)"), tx("不限", "No minimum"))}
            <span className="affix__text">{tx("小时", "h")}</span>
          </span>
          <FieldErrors id="itinerary-min-package-error" errors={errors("itinerary-min-package")} />
          <p className="field__hint">{onPlatform ? "这个商品最短卖几小时，空着 = 不限。设了以后比它短的套餐不再报价，客人自选时长也选不到。" : tx("这个商品最短卖几小时，留空 = 不限。设了以后比它短的套餐不再报价，客人自选时长也选不到。", "The shortest this product sells, in hours; empty = no minimum. Once set, shorter packages no longer quote and customers can't choose them.")}</p>
          <p className="field__hint">{tx(`可设为 ${suggested.minPackageHours} 小时`, `Can be set to ${suggested.minPackageHours} hours`)}</p>
          {showAbove && <Warning>{tx(`最低套餐 ${aboveAll.min_package_hours} 小时比这个商品所有启用的套餐都长（最长 ${aboveAll.longest_package_hours} 小时），这个商品将报不出价。`, `The minimum package of ${aboveAll.min_package_hours} hours is longer than every active package of this product (longest ${aboveAll.longest_package_hours} hours), so this product won't be able to quote.`)}</Warning>}
        </div>
        <div className="field">
          <label className="field__label" htmlFor="itinerary-warn-minutes">
            {tx("超限提醒：预计用时", "Over-limit reminder: estimated duration")}
          </label>
          <span className="affix affix--short">
            {input("itinerary-warn-minutes", field.warnMinutes, (warnMinutes) => onChange({ warnMinutes }), tx("超限提醒：预计用时（分钟）", "Over-limit reminder: estimated duration (minutes)"), String(DEFAULT_CHARTER_ITINERARY.warnMinutes))}
            <span className="affix__text">{tx("分钟", "min")}</span>
          </span>
          <FieldErrors id="itinerary-warn-minutes-error" errors={errors("itinerary-warn-minutes")} />
          <p className="field__hint">{tx(`预计用时超过它时，在客人的行程时间表下方提醒缩减行程，客人仍可下单。${PRODUCT_LIMITS.minWarnMinutes} 到 ${PRODUCT_LIMITS.maxWarnMinutes} 分钟，默认 ${DEFAULT_CHARTER_ITINERARY.warnMinutes}（12 小时）。`, `Reminds below the customer’s timetable to shorten the trip when the estimated duration exceeds this; the customer can still order. ${PRODUCT_LIMITS.minWarnMinutes} to ${PRODUCT_LIMITS.maxWarnMinutes} minutes, default ${DEFAULT_CHARTER_ITINERARY.warnMinutes} (12 hours).`)}</p>
        </div>
        <div className="field">
          <label className="field__label" htmlFor="itinerary-warn-km">
            {tx("超限提醒：全程", "Over-limit reminder: total distance")}
          </label>
          <span className="affix affix--short">
            {input("itinerary-warn-km", field.warnKm, (warnKm) => onChange({ warnKm }), tx("超限提醒：全程（公里）", "Over-limit reminder: total distance (km)"), String(DEFAULT_CHARTER_ITINERARY.warnKm))}
            <span className="affix__text">{tx("公里", "km")}</span>
          </span>
          <FieldErrors id="itinerary-warn-km-error" errors={errors("itinerary-warn-km")} />
          <p className="field__hint">{tx(`全程超过它时提醒（会产生较多超公里费），客人仍可下单。${PRODUCT_LIMITS.minWarnKm} 到 ${PRODUCT_LIMITS.maxWarnKm} 公里，默认 ${DEFAULT_CHARTER_ITINERARY.warnKm}。`, `Reminds when the total distance exceeds this (likely large extra-distance fees); the customer can still order. ${PRODUCT_LIMITS.minWarnKm} to ${PRODUCT_LIMITS.maxWarnKm} km, default ${DEFAULT_CHARTER_ITINERARY.warnKm}.`)}</p>
        </div>
        <fieldset className="field fieldset" id="itinerary-dropoff">
          <legend className="field__label">{tx("下车点行程加价", "Drop-off itinerary surcharge")}</legend>
          <label className="choice">
            <input type="checkbox" id="itinerary-dropoff-toggle" checked={field.dropoffSurcharge} disabled={locked} aria-describedby="itinerary-dropoff-hint" onChange={(event) => onChange({ dropoffSurcharge: event.target.checked })} />
            <span className="choice__text">{tx("收下车点行程加价", "Charge drop-off itinerary surcharge")}</span>
          </label>
          <p className="field__hint" id="itinerary-dropoff-hint">
            {tx("没有市外经停时，下车点所在行程区域收一次行程加价。默认开。", "Without stops outside the city, the itinerary area where the drop-off is charges the itinerary surcharge once. On by default.")}
          </p>
        </fieldset>
        <fieldset className="field fieldset" id="itinerary-suggest">
          <legend className="field__label">{itineraryCopy("rulesSuggestLegend", {}, lang)}</legend>
          <label className="choice">
            <input type="checkbox" id="itinerary-suggest-toggle" checked={field.suggestStopOrder} disabled={locked} aria-describedby="itinerary-suggest-hint" onChange={(event) => onChange({ suggestStopOrder: event.target.checked })} />
            <span className="choice__text">{itineraryCopy("rulesSuggestLabel", {}, lang)}</span>
          </label>
          <p className="field__hint" id="itinerary-suggest-hint">
            {itineraryCopy("rulesSuggestHint", {}, lang)}
          </p>
        </fieldset>
      </div>
    </section>
  );
}

export function ServiceRulesStep({ frame, product }: { frame: ProductFrame; product: Product }) {
  const lang = useConsoleLang();
  const tx = (zh: string, en: string): string => zhEn(lang, zh, en);
  const { readOnly } = frame;
  /** 运营后台只读查看：说明文字不对供应商说「你」，不教怎么填（M1-13） */
  const onPlatform = frame.source.portal === "platform";
  const { token } = usePortalSession();
  const loaded = useLoad<ProductServiceRules>(`service-rules:${product.id}`, (authToken) => frame.source.serviceRules(authToken, product.id));
  const catalog = useLoad<AddonOption[]>(`${frame.source.portal}-addons`, frame.source.addons);
  const data = loaded.state.data;
  const category = product.category;
  const station = product.poi?.type === "station";
  const items = freeWaitItems(category);

  const context: RulesFormContext = useMemo(
    () => ({
      category,
      pickupPlace: product.poi ? { type: product.poi.type, flightScope: product.poi.flight_scope } : null,
      currency: data?.currency ?? product.brand?.currency ?? null,
      minimums: data?.free_wait_minimums ?? { pickup: null, dropoff: null, general: null },
      addonNames: Object.fromEntries((catalog.state.data ?? []).map((addon) => [addon.id, displayName(addon.name).text])),
      firstFreeAllowed: Object.fromEntries((catalog.state.data ?? []).map((addon) => [addon.id, addonAllowsFirstFree(addon.charge_unit)])),
    }),
    [category, product.poi, product.brand?.currency, data, catalog.state.data],
  );
  const [form, setForm] = useState<RulesForm | null>(null);
  const [baseline, setBaseline] = useState("");
  const [adopted, setAdopted] = useState<ProductServiceRules | null>(null);
  const [server, setServer] = useState<Record<string, string[]>>({});
  const syncVersion = frame.syncVersion;
  useEffect(() => {
    if (data === null || data === adopted) return;
    const next = formFromRules(data.rules, context);
    setForm(next);
    setBaseline(JSON.stringify(readRulesForm(next, context).body));
    setAdopted(data);
    setServer({});
    syncVersion(data.version);
  }, [data]);

  const reading = useMemo(() => (form ? readRulesForm(form, context) : null), [form, context]);
  const currency = context.currency ?? "";

  if (form === null || reading === null || data === null) {
    return (
      <div className="step">
        <h2 className="step__title">{tx("② 服务规则", "② Service rules")}</h2>
        <section className="card">
          <StepLoadState status={loaded.state.status} reload={loaded.reload} lines={["medium", "control", "control", "long"]} />
        </section>
      </div>
    );
  }

  const set = (changes: Partial<RulesForm>): void => {
    setForm({ ...form, ...changes });
    setServer({});
  };
  const gaps = checkReasons({ key: "service_rules", required: true, passed: false, issues: serviceRuleMissing(reading.rules, context).map((issue) => ({ ...issue, message: "" })) }, { category, brandName: "", cityName: "", placeName: null, station });
  const neverSavedWait = items.some((item) => data.rules.free_wait[item] === null);
  // 包车的免费等待由平台固定为 0（需求「免费等待与 no-show」表）；以前存下的别的值只做说明
  const fixedWait = fixedFreeWaitMinutes(category);
  const storedWait = data.rules.free_wait.general;
  const legacyWait = fixedWait === null || storedWait === null || (storedWait.mode === "limited" && storedWait.minutes === fixedWait) ? null : storedWait.mode === "unlimited" ? tx("不限时", "Unlimited") : tx(`${storedWait.minutes} 分钟`, `${storedWait.minutes} min`);

  const dirty = JSON.stringify(reading.body) !== baseline;
  const controller: StepController & { pending: boolean } = {
    dirty,
    // 免费等待是页面替用户填好的建议值（包车以前存的非 0 值换成了 0）：没动过不算「有修改」，但点保存要真的存下来
    pending: neverSavedWait || legacyWait !== null,
    missing: stepMissing(frame, "service_rules", dirty, { count: gaps.length, anchor: gaps[0]?.anchor ?? null }),
    validate: () => reading.problems,
    submit: async () => {
      const saved = await putServiceRules(token, product.id, frame.version, reading.body);
      loaded.set(saved);
      frame.saved(saved.version);
      return product.id;
    },
    placeServerIssues: (issues: ServerIssue[]): StepProblem[] => {
      const errors: Record<string, string[]> = {};
      const found: StepProblem[] = [];
      for (const issue of issues) {
        let target = rulePathTarget(issue.path);
        let text = lang === "en" && /[一-鿿]/.test(issue.message) ? "This item doesn’t meet the requirements" : issue.message;
        if (issue.reason === "ADDON_DISABLED" || issue.reason === "ADDON_NOT_APPLICABLE" || issue.reason === "UNKNOWN_ADDON") {
          const addon = reading.body.addons[Number(/\/addons\/(\d+)/.exec(issue.path)?.[1] ?? -1)];
          text = tx(`「${addon ? (context.addonNames[addon.addon_id] ?? "") : ""}」平台已停用或不再适用，请取消勾选。`, `“${addon ? (context.addonNames[addon.addon_id] ?? "") : ""}” was disabled by the platform or no longer applies; unselect it.`);
          target = addon ? `addon-${addon.addon_id}` : "addons";
        } else if (issue.reason === "BELOW_PLATFORM_MINIMUM") text = tx(`不能少于平台规定的 ${String(issue.detail["min"] ?? "")} 分钟`, `Can't be less than the platform minimum of ${String(issue.detail["min"] ?? "")} minutes`);
        errors[target] = [...(errors[target] ?? []), text];
        found.push({ text, target });
      }
      setServer(errors);
      if (found.some((problem) => problem.target.startsWith("addon"))) catalog.reload();
      return found;
    },
    reload: loaded.reload,
  };

  const leadText = tidyNumber(form.leadTime);
  const lead = /^\d+$/.test(leadText) && Number(leadText) <= PRODUCT_LIMITS.maxLeadTimeHours ? Number(leadText) : null;
  const serviceReadback = form.allDay ? tx("全天 24 小时", "24 hours") : windowReadback(tidyTime(form.serviceStart) ?? "", tidyTime(form.serviceEnd) ?? "");
  const nightReadback = windowReadback(tidyTime(form.nightStart) ?? "", tidyTime(form.nightEnd) ?? "");
  // 下单有效期已经过了：不拦保存，只提醒（按城市当地的今天比）
  const cityToday = product.city ? localToday(product.city.timezone) : null;
  const saleEnd = form.saleMode === "range" ? tidyDate(form.saleTo) : null;
  const saleExpired = cityToday !== null && saleEnd !== null && saleEnd < cityToday;
  const saleReadback = form.saleMode === "range" ? dateRangeReadback(tidyDate(form.saleFrom), tidyDate(form.saleTo)) : null;
  const segments = lead !== null && lead > 0 ? urgentSegments(lead, reading.rules.urgent.tiers) : [];
  const applicable = (catalog.state.data ?? []).filter((addon) => (addon.status === "active" && addon.categories.includes(category)) || form.addons[addon.id]?.enabled === true).sort((x, y) => x.code.localeCompare(y.code));
  const waitNames: Readonly<Record<FreeWaitItem, string>> = { pickup: station ? tx("接站", "Station pickup") : tx("接机", "Airport pickup"), dropoff: station ? tx("送站", "Station drop-off") : tx("送机", "Airport drop-off"), general: tx("上车点", "Pickup point") };
  const waitHelp = (item: FreeWaitItem): string => {
    const minimum = context.minimums[item];
    const least = minimum === null ? "" : tx(`平台规定最少 ${minimum} 分钟`, `Platform minimum ${minimum} minutes`);
    const from = item === "pickup" ? (station ? tx("从列车计划到达时间起算。", "Counted from the train's scheduled arrival.") : tx("从航班实际落地起算。", "Counted from the flight's actual landing.")) : tx("从约定的上车时间起算。", "Counted from the agreed pickup time.");
    return `${least === "" ? "" : `${least}，`}${from}`;
  };

  return (
    <StepShell
      frame={frame}
      slug="service-rules"
      title={tx("② 服务规则", "② Service rules")}
      next={{ slug: "prices", label: tx("保存并下一步", "Save and next") }}
      controller={controller}
      intro={
        <Alert kind="info">
          <span>
            {lang === "en" ? (
              <>
                {INTRO_EN.times}<strong>{`${product.city ? displayName(product.city.name, "en").text : ""} local time`}</strong>
                {product.city ? ` (${timeZoneLabel(product.city.timezone)})` : ""}{INTRO_EN.amounts}<strong>{currency}</strong>{INTRO_EN.end}
              </>
            ) : (
              <>
                这一页的时间都按<strong>{`${product.city ? displayName(product.city.name).text : ""}当地时间`}</strong>
                {product.city ? `（${timeZoneLabel(product.city.timezone)}）` : ""}{onPlatform ? "显示和计算" : "填写和计算"}。金额都是结算价，币种 <strong>{currency}</strong>。
              </>
            )}
          </span>
        </Alert>
      }
    >
      {({ busy, attempted, hint }) => {
        const locked = busy || readOnly;
        const errors = (...targets: string[]): string[] => [...(attempted ? reading.problems.filter((problem) => targets.includes(problem.target)).map((problem) => problem.text.replace(/^[^：]*：/, "")) : []), ...targets.flatMap((target) => server[target] ?? [])];
        const bad = (target: string): true | undefined => (errors(target).length > 0 ? true : undefined);
        const missingHint = (anchor: string): ReactNode => (hint === anchor && gaps.some((gap) => gap.anchor === anchor) ? <Warning>{tx("上架前要填这一项。", "Fill this in before listing.")}</Warning> : null);
        const text = (id: string, value: string, onChange: (value: string) => void, extra: { label: string; placeholder?: string; tidy?: (value: string) => string | null; mode?: "numeric" | "decimal"; mono?: boolean; readOnly?: boolean } ) => (
          <input
            className={extra.mono === false ? "input" : "input input--mono"}
            id={id}
            type="text"
            inputMode={extra.mode ?? "numeric"}
            autoComplete="off"
            aria-label={extra.label}
            aria-invalid={bad(id)}
            placeholder={extra.placeholder}
            readOnly={locked || extra.readOnly === true}
            value={value}
            onChange={(event) => onChange(event.target.value)}
            onBlur={() => {
              const tidy = extra.tidy?.(value) ?? null;
              if (tidy !== null && tidy !== value) onChange(tidy);
            }}
          />
        );
        const money = (id: string, value: string, onChange: (value: string) => void, label: string, suffix: string) => (
          <span className="affix">
            {text(id, value, onChange, { label, mode: "decimal", tidy: (raw) => tidyAmountDisplay(raw, context.currency) })}
            <span className="affix__text">{suffix}</span>
          </span>
        );
        const windowFields = (ids: [string, string], start: string, end: string, onStart: (value: string) => void, onEnd: (value: string) => void, name: string, examples: [string, string], fixed: boolean) => (
          <div className="range">
            <label className="range__cell">
              <span className="range__label">{tx("从", "From")}</span>
              {text(ids[0], fixed ? "00:00" : start, onStart, { label: tx(`${name}从`, `${name} from`), placeholder: examples[0], tidy: tidyTime, readOnly: fixed })}
            </label>
            <label className="range__cell">
              <span className="range__label">{tx("到", "To")}</span>
              <span className="affix">
                {!fixed && crossesMidnight(tidyTime(start) ?? "", tidyTime(end) ?? "") && <span className="affix__text">{tx("次日", "next day")}</span>}
                {text(ids[1], fixed ? "24:00" : end, onEnd, { label: tx(`${name}到`, `${name} to`), placeholder: examples[1], tidy: tidyTime, readOnly: fixed })}
              </span>
            </label>
          </div>
        );
        return (
          <>
            <section className="card" aria-labelledby="rules-booking-title">
              <h3 className="card__title" id="rules-booking-title">
                {tx("预订规则", "Booking rules")}
              </h3>
              <div className="form">
                <fieldset className="field fieldset" id="sale-period">
                  <legend className="field__label">{tx("下单有效期", "Booking period")}</legend>
                  <div className="choices">
                    {(["any", "range"] as const).map((mode) => (
                      <label key={mode} className="choice">
                        <input type="radio" name="sale-mode" checked={form.saleMode === mode} disabled={locked} onChange={() => set({ saleMode: mode })} />
                        <span className="choice__text">{mode === "any" ? tx("不限", "Any time") : tx("指定日期", "Specific dates")}</span>
                      </label>
                    ))}
                  </div>
                  {form.saleMode === "range" && (
                    <div className="range">
                      <label className="range__cell">
                        <span className="range__label">{tx("从", "From")}</span>
                        {text("sale-from", form.saleFrom, (saleFrom) => set({ saleFrom }), { label: tx("下单有效期从", "Booking period from"), placeholder: tx("年-月-日", "YYYY-MM-DD"), tidy: tidyDate })}
                      </label>
                      <label className="range__cell">
                        <span className="range__label">{tx("到", "To")}</span>
                        {text("sale-to", form.saleTo, (saleTo) => set({ saleTo }), { label: tx("下单有效期到", "Booking period to"), placeholder: tx("年-月-日", "YYYY-MM-DD"), tidy: tidyDate })}
                      </label>
                    </div>
                  )}
                  <FieldErrors id="sale-period-error" errors={errors("sale-from", "sale-to")} />
                  {saleExpired && <Warning>{tx(`下单有效期已经过了（到 ${tidyDate(form.saleTo)} 为止），客人现在下不了单。要继续卖，请把结束日期改晚，或改成不限。`, `The booking period has ended (until ${tidyDate(form.saleTo)}), so customers can't order now. To keep selling, move the end date later or change it to any time.`)}</Warning>}
                  <p className="field__hint" aria-live="polite">
                    {saleReadback ?? (form.saleMode === "range" ? tx("日期写成 2026-01-31 这样；两格都留空 = 不限。", "Write dates like 2026-01-31; leave both empty = any time.") : "")}
                  </p>
                  <p className="field__hint">{tx("在这段日期里下的单才接（看的是客人下单那一天，不是用车那一天，两端都含）。不限 = 一直可以下单。", "Only orders placed within these dates are accepted (by the day the customer orders, not the service day; both ends included). Any time = orders can always be placed.")}</p>
                </fieldset>

                <fieldset className="field fieldset" id="service-time">
                  <legend className="field__label">
                    {tx("服务时间", "Service hours")}
                    <Star />
                  </legend>
                  {windowFields(["service-time-start", "service-time-end"], form.serviceStart, form.serviceEnd, (serviceStart) => set({ serviceStart }), (serviceEnd) => set({ serviceEnd }), tx("服务时间", "Service hours"), ["08:00", "22:00"], form.allDay)}
                  <label className="choice">
                    <input type="checkbox" checked={form.allDay} disabled={locked} onChange={(event) => set({ allDay: event.target.checked })} />
                    <span className="choice__text">{tx("全天 24 小时", "24 hours")}</span>
                  </label>
                  <FieldErrors id="service-time-error" errors={errors("service-time-start", "service-time-end")} />
                  <p className="field__hint readback" aria-live="polite">
                    {serviceReadback ?? ""}
                  </p>
                  {missingHint("service-time")}
                  <p className="field__hint">{tx("每天几点到几点可以用车。用车时间在这个时段里才报价，两端都算在内。结束比开始早就是到第二天。", "Hours of the day when service is available. Only service times within this window quote; both ends included. An end earlier than the start means the next day.")}</p>
                </fieldset>

                <div className="field" id="lead-time">
                  <label className="field__label" htmlFor="lead-time-input">
                    {tx("提前预订时长", "Booking lead time")}
                    <Star />
                  </label>
                  <span className="affix affix--short">
                    {text("lead-time-input", form.leadTime, (leadTime) => set({ leadTime }), { label: tx("提前预订时长（小时）", "Booking lead time (hours)") })}
                    <span className="affix__text">{tx("小时", "h")}</span>
                  </span>
                  <FieldErrors id="lead-time-error" errors={errors("lead-time-input")} />
                  {lead !== null && leadTimeReadback(lead) !== null && <p className="field__hint readback">{leadTimeReadback(lead)}</p>}
                  {missingHint("lead-time")}
                  <p className="field__hint">{onPlatform ? "至少提前多久下单。例如 24：" : tx("至少提前多久下单。例如填 24：", "How far in advance orders must be placed. E.g. 24:")}用车前 24 小时以内就不能订了（开了加急预订的除外）。0 = 随时可以订。</p>
                </div>

                <div className="field">
                  <label className="field__label" htmlFor="note">
                    {tx("备注（选填）", "Notes (optional)")}
                  </label>
                  <textarea className="input textarea" id="note" rows={3} readOnly={locked} aria-invalid={bad("note")} value={form.note} onChange={(event) => set({ note: event.target.value })} />
                  <FieldErrors id="note-error" errors={errors("note")} />
                  <p className="field__hint">{onPlatform ? "预订规则的补充说明，是供应商给自己人写的备忘。" : tx("预订规则的补充说明，给自己人看的备忘。", "Extra notes on booking rules, an internal memo.")}</p>
                </div>
              </div>
            </section>

            <section className="card" id="urgent" aria-labelledby="rules-urgent-title">
              <h3 className="card__title" id="rules-urgent-title">
                {tx("加急预订", "Urgent booking")}
              </h3>
              <div className="form">
                <label className="choice">
                  <input type="checkbox" id="urgent-toggle" checked={form.urgent} disabled={locked} aria-expanded={form.urgent} aria-controls="urgent-body" onChange={(event) => set({ urgent: event.target.checked, tiers: event.target.checked && form.tiers.length === 0 ? [{ hours: "", amount: "" }] : form.tiers })} />
                  <span className="choice__text">{tx("允许加急预订", "Allow urgent bookings")}</span>
                </label>
                <p className="field__hint">{tx("提前预订时长以内下单 = 加急。例如提前预订时长填 24：用车前 24 小时以内下的单都算加急，按下面的阶梯加收加急费。不开启：不足提前预订时长的一律不报价。", "Orders within the booking lead time = urgent. E.g. with a lead time of 24: orders within 24 hours of service count as urgent and pay the urgent surcharge by the tiers below. Off: anything within the lead time doesn't quote.")}</p>
                {lead === 0 && <p className="field__hint field__hint--info">{tx("提前预订时长是 0，客人随时可以订，用不到加急预订。", "The booking lead time is 0, so customers can book any time and urgent booking isn’t used.")}</p>}
                {!form.urgent && data.rules.urgent.enabled && <p className="field__hint field__hint--info">{tx("保存后，这里填的内容会清除。", "After saving, what you entered here will be cleared.")}</p>}
                {missingHint("urgent")}
                {form.urgent && (
                  <div className="form" id="urgent-body">
                    <div className="field">
                      <label className="field__label" htmlFor="urgent-quota">
                        {tx("每日加急库存", "Daily urgent quota")}
                      </label>
                      <span className="affix affix--short">
                        {text("urgent-quota", form.quota, (quota) => set({ quota }), { label: tx("每日加急库存", "Daily urgent quota"), placeholder: tx("不限", "Unlimited") })}
                        <span className="affix__text">{tx("单 / 天", "orders / day")}</span>
                      </span>
                      <FieldErrors id="urgent-quota-error" errors={errors("urgent-quota")} />
                      <p className="field__hint">{onPlatform ? "空着 = 不限。" : tx("留空 = 不限。加急单最容易来不及派车，建议填一个你们一天接得住的数。", "Empty = unlimited. Urgent orders are the hardest to dispatch in time; we suggest a number you can handle per day.")}</p>
                    </div>
                    <fieldset className="field fieldset">
                      <legend className="field__label">
                        {tx("加急阶梯", "Urgent tiers")}
                        <Star />
                      </legend>
                      {form.tiers.map((tier, index) => {
                        const change = (changes: Partial<RulesForm["tiers"][number]>): void => set({ tiers: form.tiers.map((row, at) => (at === index ? { ...row, ...changes } : row)) });
                        return (
                          <div key={index} className="prow prow--pair">
                            <label className="prow__cell">
                              <span className="prow__label">{tx("提前不足（小时）", "Less than (hours)")}</span>
                              {text(`tier-${index}-hours`, tier.hours, (hours) => change({ hours }), { label: tx(`第 ${index + 1} 档：提前不足多少小时`, `Tier ${index + 1}: less than how many hours in advance`) })}
                            </label>
                            <label className="prow__cell">
                              <span className="prow__label">{tx(`加收（${currency}）`, `Surcharge (${currency})`)}</span>
                              {text(`tier-${index}-amount`, tier.amount, (amount) => change({ amount }), { label: tx(`第 ${index + 1} 档：加收的金额`, `Tier ${index + 1}: surcharge amount`), mode: "decimal" })}
                            </label>
                            {!readOnly && <IconButton icon="x" label={tx(`删除第 ${index + 1} 档`, `Delete tier ${index + 1}`)} disabled={busy} onClick={() => set({ tiers: form.tiers.filter((_, at) => at !== index) })} />}
                            <FieldErrors id={`tier-${index}-error`} errors={errors(`tier-${index}-hours`, `tier-${index}-amount`)} />
                          </div>
                        );
                      })}
                      {lead !== null && lead >= 1 && form.tiers.some((tier) => /^\d+$/.test(tidyNumber(tier.hours)) && Number(tidyNumber(tier.hours)) > lead) && (
                        <p className="field__hint field__hint--info" id="urgent-lead-time-hint">
                          {tx(`加急阶梯的小时数不能超过提前预订时长（现在是 ${lead} 小时）。想让用车前更早下的单也算加急，请先把提前预订时长改大。`, `Urgent tier hours can't exceed the booking lead time (now ${lead} hours). To count earlier orders as urgent too, increase the booking lead time first.`)}{" "}
                          <a
                            className="link"
                            href="#lead-time-input"
                            onClick={(event) => {
                              event.preventDefault();
                              const input = document.getElementById("lead-time-input");
                              input?.scrollIntoView?.({ block: "center" });
                              input?.focus();
                            }}
                          >
                            {tx("去修改提前预订时长", "Edit booking lead time")}
                          </a>
                        </p>
                      )}
                      {!readOnly && (
                        <div>
                          <Button size="sm" disabled={busy || form.tiers.length >= PRODUCT_LIMITS.maxUrgentTiers} onClick={() => set({ tiers: [...form.tiers, { hours: "", amount: "" }] })}>
                            <Icon name="plus" />
                            {tx("添加一档", "Add tier")}
                          </Button>
                        </div>
                      )}
                      <div className="readback" aria-live="polite">
                        {lead === null ? (
                          <p className="field__hint">{tx("先填上面的提前预订时长，这里会算出每一段怎么收。", "Enter the booking lead time above first; how each range is charged will be calculated here.")}</p>
                        ) : (
                          lead > 0 && (
                            <>
                              <p className="field__hint">{tx(`提前预订时长是 ${lead} 小时。`, `The booking lead time is ${lead} hours.`)}</p>
                              <ul className="readback__list">
                                {segments.map((segment) => {
                                  const range = segment.from === 0 ? tx(`提前不足 ${segment.to} 小时下单`, `Ordered less than ${segment.to} hours ahead`) : tx(`提前 ${segment.from} 到 ${segment.to} 小时下单`, `Ordered ${segment.from} to ${segment.to} hours ahead`);
                                  return segment.tier ? (
                                    <li key={segment.to}>{tx(`${range}：加收 ${moneyText(segment.tier.surchargeMinor, context.currency)}`, `${range}: surcharge ${moneyText(segment.tier.surchargeMinor, context.currency)}`)}</li>
                                  ) : (
                                    <li key={segment.to} className="readback__gap">
                                      <Icon name="alert-triangle" />
                                      <span>
                                        {`${range}：`}
                                        <strong>{tx("不接", "Not accepted")}</strong>
                                        {onPlatform ? "（不在任何一档里）。" : tx(`（不在任何一档里）。要接这一段，请加一档「提前不足 ${lead} 小时」`, ` (not in any tier). To accept this range, add a tier “less than ${lead} hours”.`)}
                                      </span>
                                    </li>
                                  );
                                })}
                              </ul>
                            </>
                          )
                        )}
                      </div>
                    </fieldset>
                  </div>
                )}
              </div>
            </section>

            <section className="card" id="night" aria-labelledby="rules-night-title">
              <h3 className="card__title" id="rules-night-title">
                {tx("夜间加价", "Night surcharge")}
              </h3>
              <div className="form">
                <label className="choice">
                  <input type="checkbox" id="night-toggle" checked={form.night} disabled={locked} aria-expanded={form.night} aria-controls="night-body" onChange={(event) => set({ night: event.target.checked, nightUnit: form.nightUnit ?? defaultNightUnit(category) })} />
                  <span className="choice__text">{tx("收夜间加价", "Charge night surcharge")}</span>
                </label>
                <p className="field__hint">{onPlatform ? "用车时间落在夜间时段里时，在结算价上另加一笔。" : tx("用车时间落在夜间时段里时，在结算价上另加一笔。不勾 = 不收。", "When the service time falls in the night window, an extra amount is added to the settlement price. Unchecked = none.")}</p>
                {!form.night && data.rules.night.enabled && <p className="field__hint field__hint--info">{tx("保存后，这里填的内容会清除。", "After saving, what you entered here will be cleared.")}</p>}
                {missingHint("night")}
                {form.night && (
                  <div className="form" id="night-body">
                    <fieldset className="field fieldset">
                      <legend className="field__label">
                        {tx("夜间时段", "Night window")}
                        <Star />
                      </legend>
                      {windowFields(["night-start", "night-end"], form.nightStart, form.nightEnd, (nightStart) => set({ nightStart }), (nightEnd) => set({ nightEnd }), tx("夜间时段", "Night window"), ["22:00", "06:00"], false)}
                      <FieldErrors id="night-window-error" errors={errors("night-start", "night-end")} />
                      <p className="field__hint readback" aria-live="polite">
                        {nightReadback ?? ""}
                      </p>
                    </fieldset>
                    <fieldset className="field fieldset">
                      <legend className="field__label">
                        {tx("计费方式", "Charging method")}
                        <Star />
                      </legend>
                      <div className="choices choices--stacked">
                        {(lang === "en" ? NIGHT_UNITS_EN : NIGHT_UNITS).map((unit) => (
                          <label key={unit.value} className="choice">
                            <input type="radio" name="night-unit" checked={form.nightUnit === unit.value} disabled={locked} onChange={() => set({ nightUnit: unit.value })} />
                            <span className="choice__text">
                              {unit.label}
                              <span className="choice__hint">{unit.hint}</span>
                            </span>
                          </label>
                        ))}
                      </div>
                    </fieldset>
                    <div className="field">
                      <label className="field__label" htmlFor="night-amount">
                        {tx("金额", "Amount")}
                        <Star />
                      </label>
                      {money("night-amount", form.nightAmount, (nightAmount) => set({ nightAmount }), tx("夜间加价的金额", "Night surcharge amount"), form.nightUnit === "per_hour" ? tx(`${currency} / 小时`, `${currency} / hour`) : currency)}
                      <FieldErrors id="night-amount-error" errors={errors("night-amount")} />
                    </div>
                  </div>
                )}
              </div>
            </section>

            <section className="card" id="free-wait" aria-labelledby="rules-wait-title">
              <h3 className="card__title" id="rules-wait-title">
                {tx("免费等待", "Free waiting")}
              </h3>
              <div className="form">
                {fixedWait !== null ? (
                  <div className="field">
                    <p className="field__label">{waitNames.general}</p>
                    <p>
                      <strong>{tx(`${fixedWait} 分钟`, `${fixedWait} min`)}</strong>
                      <span className="tag">{tx("平台统一 · 不能修改", "Platform standard · fixed")}</span>
                    </p>
                    <p className="field__hint">{tx(`包车不另外免费等待：从约定的开始时间起就计入套餐时长（平台规定，${onPlatform ? "所有供应商相同" : "这里不用设置"}）。`, `Charters have no separate free waiting: the package time starts from the agreed start time (platform rule, ${onPlatform ? "所有供应商相同" : "nothing to set here"}).`)}</p>
                    {legacyWait !== null && <p className="field__hint field__hint--info">{tx(`以前存的是「${legacyWait}」，报价时已经按 ${fixedWait} 分钟算；${readOnly ? "供应商下次保存这一步时会改成 0。" : "保存这一步时会改成 0。"}`, `Previously saved as “${legacyWait}”; quotes already use ${fixedWait} minutes. ${readOnly ? "It becomes 0 the next time the supplier saves this step." : "It becomes 0 when you save this step."}`)}</p>}
                  </div>
                ) : (
                  <>
                <p className="field__hint">{tx("司机到了以后免费等客人多久。", "How long the driver waits for the customer for free after arriving. ")}{onPlatform ? "平台规定了最少要等多久，供应商可以设得更长，不能更短。" : tx("平台规定了最少要等多久，你可以设得更长，不能更短。", "The platform sets a minimum waiting time; you can set it longer, not shorter.")}</p>
                {neverSavedWait && !readOnly && <p className="field__hint field__hint--info">{tx("下面是按平台规定的最少时间替你填好的，确认后点保存才会存下来。", "Below is pre-filled with the platform minimum; check it and click Save to store it.")}</p>}
                {items.map((item) => {
                  const field = form.wait[item];
                  const change = (changes: Partial<RulesForm["wait"][FreeWaitItem]>): void => set({ wait: { ...form.wait, [item]: { ...field, ...changes } } });
                  // 机场接机的免费等待由平台按航班统一定（国际 90、国内 60，M9E-31）：只读显示，表单里的值照旧随保存提交（满足「保存过」的要求），报价和下单不用它
                  if (item === "pickup" && category === "airport_transfer" && !station) {
                    return (
                      <div key={item} className="field">
                        <p className="field__label">{waitNames[item]}</p>
                        <p>
                          <strong>{tx(FREE_WAIT_TEXTS.airportFixedValue, "International flights 90 minutes, domestic flights 60 minutes")}</strong>
                          <span className="tag">{tx(FREE_WAIT_TEXTS.airportFixedTag, "Platform standard · fixed")}</span>
                        </p>
                        <p className="field__hint">{tx(FREE_WAIT_TEXTS.airportFixedHint(onPlatform), "Free waiting for airport pickups is set by the platform from the customer’s flight (the same for all airports and suppliers), counted from landing.")}</p>
                      </div>
                    );
                  }
                  return (
                    <fieldset key={item} className="field fieldset">
                      <legend className="field__label">
                        {waitNames[item]}
                        <Star />
                      </legend>
                      <div className="choices choices--stacked">
                        <label className="choice choice--inline">
                          <input type="radio" name={`wait-${item}`} checked={field.mode === "limited"} disabled={locked} aria-label={tx(`${waitNames[item]}：等若干分钟`, `${waitNames[item]}: wait some minutes`)} onChange={() => change({ mode: "limited" })} />
                          <span className="choice__text choice__text--row">
                            {tx("等", "Wait")}
                            <span className="affix affix--tiny">{text(`wait-${item}-minutes`, field.minutes, (minutes) => change({ minutes, mode: "limited" }), { label: tx(`${waitNames[item]}免费等待的分钟数`, `${waitNames[item]} free waiting minutes`) })}</span>
                            {tx("分钟", "min")}
                          </span>
                        </label>
                        <label className="choice">
                          <input type="radio" name={`wait-${item}`} checked={field.mode === "unlimited"} disabled={locked} onChange={() => change({ mode: "unlimited" })} />
                          <span className="choice__text">
                            {tx("不限时", "Unlimited")}
                            <span className="choice__hint">{tx("一直等到客人出现，不收等待费。", "Wait until the customer shows up, with no waiting fee.")}</span>
                          </span>
                        </label>
                      </div>
                      <FieldErrors id={`wait-${item}-error`} errors={errors(`wait-${item}-minutes`)} />
                      <p className="field__hint">
                        {waitHelp(item)}
                      </p>
                    </fieldset>
                  );
                })}
                  </>
                )}
                {missingHint("free-wait")}
              </div>
            </section>

            {form.itinerary !== null && (
              <ItineraryCard
                field={form.itinerary}
                onChange={(changes) => set({ itinerary: { ...(form.itinerary as ItineraryField), ...changes } })}
                input={(id, value, onChange, label, placeholder) => text(id, value, onChange, { label, placeholder })}
                errors={errors}
                locked={locked}
                onPlatform={onPlatform}
                aboveAll={data.min_package_above_all ?? null}
                stored={data.rules.charter_itinerary?.min_package_hours ?? null}
              />
            )}

            <section className="card" aria-labelledby="rules-cancel-title">
              <div className="card__title-row">
                <h3 className="card__title" id="rules-cancel-title">
                  {tx("取消规则", "Cancellation rules")}
                </h3>
                <span className="tag">{tx("平台统一 · 不能修改", "Platform standard · fixed")}</span>
              </div>
              <p>{tx("客人付款前不知道订单会给哪家供应商，所以取消规则由平台按品类和车型级别统一规定，", "Customers don’t know which supplier gets the order before paying, so the platform sets cancellation rules by category and vehicle level: ")}{onPlatform ? "所有供应商相同。" : tx("所有供应商相同，这里不用设置。", "the same for all suppliers; nothing to set here.")}</p>
              <PlatformPolicyLines category={category} portal={onPlatform ? "platform" : "tenant"} />
            </section>

            <section className="card" id="addons" aria-labelledby="rules-addons-title">
              <h3 className="card__title" id="rules-addons-title">
                {tx("附加服务", "Extras")}
              </h3>
              <div className="form">
                <p className="field__hint">{onPlatform ? "客人下单时可以加选的服务，是供应商从平台的目录里选的。单价是结算价；0 = 免费提供。" : tx("客人下单时可以加选的服务，从平台的目录里选你能提供的。单价是结算价；填 0 = 免费提供。", "Services customers can add when ordering; choose the ones you can provide from the platform catalogue. Prices are settlement prices; 0 = free.")}</p>
                {catalog.state.data === null ? (
                  catalog.state.status === "loading" ? (
                    <p className="field__hint">{tx("正在加载附加服务…", "Loading extras…")}</p>
                  ) : (
                    <p className="field__hint">
                      {tx("附加服务没有加载出来。", "Extras could not be loaded. ")}
                      <Button variant="text" size="sm" onClick={catalog.reload}>
                        {tx("重试", "Try again")}
                      </Button>
                    </p>
                  )
                ) : applicable.length === 0 ? (
                  <p className="field__hint">{tx(`平台还没有适用于${PRODUCT_CATEGORY_NAMES[category]}的附加服务。`, `The platform has no extras for ${categoryNameOf(category, "en").toLowerCase()} yet.`)}</p>
                ) : (
                  <ul className="addon-list">
                    {applicable.map((addon) => {
                      const field = form.addons[addon.id] ?? { enabled: false, price: "", firstFree: false };
                      const change = (changes: Partial<typeof field>): void => set({ addons: { ...form.addons, [addon.id]: { ...field, ...changes } } });
                      const name = displayName(addon.name).text;
                      const stale = addon.status !== "active" ? tx("平台已停用", "Disabled by platform") : !addon.categories.includes(category) ? tx("不再适用", "No longer applies") : null;
                      const price = readAmount(field.price, context.currency);
                      const free = price.ok && price.minor === 0;
                      const description = displayName(addon.description).text;
                      return (
                        <li key={addon.id} className="addon" id={`addon-${addon.id}`}>
                          <label className="choice addon__name">
                            <input type="checkbox" checked={field.enabled} disabled={locked} onChange={(event) => change({ enabled: event.target.checked })} />
                            <span className="choice__text">
                              {name}
                              {description !== "" && Object.keys(addon.description).length > 0 && <span className="choice__hint">{description}</span>}
                            </span>
                          </label>
                          <span className="tag">{lang === "en" ? ({ per_order: "Per order", per_item: "Per item", per_person: "Per person", per_duration: "Per duration" } as const)[addon.charge_unit] : CHARGE_UNIT_NAMES[addon.charge_unit]}</span>
                          {stale !== null && <StatusBadge tone="neutral" label={stale} />}
                          {field.enabled && (
                            <span className="addon__price">
                              <span className="prow__label">{tx("单价", "Price")}</span>
                              {money(`addon-${addon.id}-price`, field.price, (value) => change({ price: value }), tx(`${name}的单价`, `${name} price`), `${currency}${(lang === "en" ? UNIT_SUFFIX_EN : UNIT_SUFFIX)[addon.charge_unit]}`)}
                              {free && <span className="tag">{tx("免费提供", "Free")}</span>}
                            </span>
                          )}
                          {field.enabled && addonAllowsFirstFree(addon.charge_unit) && (
                            <label className="choice addon__extra">
                              <input type="checkbox" checked={field.firstFree && !free} disabled={locked || free} onChange={(event) => change({ firstFree: event.target.checked })} />
                              <span className="choice__text">
                                {tx("第一个免费", "First one free")}
                                <span className="choice__hint">{tx("客人加选的第一个不收钱，从第二个起按单价收。", "The first one the customer adds is free; from the second on, the price applies.")}</span>
                              </span>
                            </label>
                          )}
                          <span className="addon__notes">
                            <FieldErrors id={`addon-${addon.id}-error`} errors={errors(`addon-${addon.id}-price`, `addon-${addon.id}`)} />
                            {stale !== null && field.enabled && <Warning>{tx("上架前请取消勾选。", "Unselect before listing.")}</Warning>}
                          </span>
                        </li>
                      );
                    })}
                  </ul>
                )}
                <FieldErrors id="addons-error" errors={server["addons"] ?? []} />
                {category === "charter" && <p className="field__hint">{tx(`包车的超时费、超公里费在「价格规则」里设置。${CHARTER_SUPPLIER_PRICE_NOTE}`, `Charter overtime and extra-distance fees are set in “Price rules”. ${CHARTER_SUPPLIER_PRICE_NOTE_EN}`)}</p>}

                <fieldset className="field fieldset addon-languages">
                  <legend className="field__label">{tx("司机语言", "Driver languages")}</legend>
                  <p className="field__hint">{onPlatform ? "客人可以指定司机会说的语言。单价 0 = 这种语言免费提供；一行都没有 = 不提供指定语言。" : tx("客人可以指定司机会说的语言。把你们能提供的语言加上并填单价；填 0 = 这种语言免费提供。一行都不加 = 不提供指定语言。", "Customers can ask for a driver who speaks a language. Add the languages you can provide and their prices; 0 = free. No rows = no language option.")}</p>
                  {form.languages.map((row, index) => {
                    const change = (changes: Partial<RulesForm["languages"][number]>): void => set({ languages: form.languages.map((entry, at) => (at === index ? { ...entry, ...changes } : entry)) });
                    return (
                      <div key={index} className="prow prow--pair">
                        {readOnly ? (
                          <div className="prow__cell">
                            <span className="prow__label">{tx("语言", "Language")}</span>
                            <span id={`language-${index}-select`}>{(lang === "en" ? DRIVER_LANGUAGE_OPTIONS.map((option) => ({ ...option, label: languageName(option.value, "en") })) : DRIVER_LANGUAGE_OPTIONS).find((option) => option.value === row.language)?.label ?? (row.language === "" ? "—" : row.language)}</span>
                          </div>
                        ) : (
                          <label className="prow__cell">
                            <span className="prow__label">{tx("语言", "Language")}</span>
                            <select className="input select" id={`language-${index}-select`} aria-label={tx(`第 ${index + 1} 行：语言`, `Row ${index + 1}: language`)} aria-invalid={bad(`language-${index}-select`)} disabled={locked} value={row.language} onChange={(event) => change({ language: event.target.value })}>
                              <option value="">{tx("请选择", "Choose")}</option>
                              {DRIVER_LANGUAGE_OPTIONS.map((option) => (
                                <option key={option.value} value={option.value}>
                                  {languageName(option.value, lang)}
                                </option>
                              ))}
                            </select>
                          </label>
                        )}
                        <label className="prow__cell">
                          <span className="prow__label">{tx(`单价（${currency}）`, `Price (${currency})`)}</span>
                          {text(`language-${index}-price`, row.price, (value) => change({ price: value }), { label: tx(`第 ${index + 1} 行：单价`, `Row ${index + 1}: price`), mode: "decimal" })}
                        </label>
                        {!readOnly && <IconButton icon="x" label={tx(`删除第 ${index + 1} 行语言`, `Delete language row ${index + 1}`)} disabled={busy} onClick={() => set({ languages: form.languages.filter((_, at) => at !== index) })} />}
                        <FieldErrors id={`language-${index}-error`} errors={errors(`language-${index}-select`, `language-${index}-price`)} />
                      </div>
                    );
                  })}
                  {!readOnly && (
                    <div>
                      <Button size="sm" disabled={busy || form.languages.length >= DRIVER_LANGUAGE_OPTIONS.length} onClick={() => set({ languages: [...form.languages, { language: "", price: "" }] })}>
                        <Icon name="plus" />
                        {tx("添加语言", "Add language")}
                      </Button>
                      {form.languages.length >= DRIVER_LANGUAGE_OPTIONS.length && <span className="field__hint">{tx(" 都加上了", " All added")}</span>}
                    </div>
                  )}
                </fieldset>
              </div>
            </section>

            <section className="card" aria-labelledby="rules-after-title">
              <div className="card__title-row">
                <h3 className="card__title" id="rules-after-title">
                  {tx("服务后加收的费用", "Fees charged after service")}
                </h3>
                <span className="tag">{tx("平台统一 · 不能修改", "Platform standard · fixed")}</span>
              </div>
              <p>
                {lang === "en" ? "Fees known only after service, such as overtime and extra distance, are submitted on the order by you within 24 hours after service; the platform charges them online to the payment method saved at booking, and the customer has 48 hours to dispute. " : `超时、超公里等服务后才知道的费用，由${onPlatform ? "供应商" : "你们"}在服务结束后` }{tx(" 24 小时内在订单里提交，平台从客人下单时保存的支付方式里线上补款；客人有 48 小时可以提出异议。", "")}<strong>{tx("平台的订单不收现金。", "Platform orders don’t take cash.")}</strong>
              </p>
            </section>
          </>
        );
      }}
    </StepShell>
  );
}
