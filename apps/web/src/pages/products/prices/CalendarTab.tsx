/**
 * 「价格日历」页签（docs/design/pages/tenant-prices.md 第 6 节）：选一个组合，看这个月每一天的结算价；只看不改。
 * 在月历上选一段日期可以直接去新建调价规则。每一天的数来自接口（后端按 @nozomi/domain 的 tripPrice 算），页面不重算。
 * 一套标记两种排法：≥ 768px 是七列的格子，更窄时每天一行（样式在 products.css）。
 */
import { useConsoleLang } from "../../../lib/console-lang-context.tsx";
import { zhEn } from "../../../lib/console-lang.ts";
import { directionName, pricingModelName } from "../../../lib/price-form.ts";
import { PRICING_MODEL_NAMES, type TripDirection } from "@nozomi/domain";
import { type KeyboardEvent, type ReactNode, useEffect, useMemo, useRef, useState } from "react";
import { Link, useLocation, useSearchParams } from "react-router";
import { type CalendarDay, type PriceCalendar, getPriceCalendar, ruleAreaId } from "../../../api/prices.ts";
import { Alert } from "../../../components/Alert.tsx";
import { Button, IconButton, LinkButton } from "../../../components/Button.tsx";
import { Dialog } from "../../../components/Dialog.tsx";
import { Icon } from "../../../components/Icon.tsx";
import { StateBlock } from "../../../components/States.tsx";
import { StepLoadState } from "../StepLoadState.tsx";
import { stepText } from "../../../lib/adjust-form.ts";
import { displayName, shortName } from "../../../lib/master-display.ts";
import { TREND_NAMES, trendName, addMonths, cellView, clampMonth, daysInRange, exactTextMoney, isWholeText, monthDates, monthOf, monthRange, monthTitle, monthWeeks, moveDay, orderedRange, rangeMark, sameDayIn, segmentAt, spokenDate, weekdayName } from "../../../lib/price-calendar.ts";
import { moneyText } from "../../../lib/product-display.ts";
import { tidyTime } from "../../../lib/time-input.ts";
import { useLoad } from "../../../lib/use-load.ts";
import { isNarrowScreen as isNarrow, useScrollToToday } from "../../../lib/use-scroll-to-today.ts";
import type { PricesShared } from "./PricesStep.tsx";

/** 从日历去新建调价规则时带过去的内容（表单预先填好；保存或取消后回到日历）。 */
export interface CalendarHandoff {
  from: string;
  to: string;
  areaId: string;
  vehicleGroupId: string;
  direction: TripDirection | null;
  packageHours: number | null;
  /** 回日历的地址（原来的组合和月份） */
  back: string;
}

const WEEKDAYS_EN = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const MARK_EN = { start: "Start", end: "End" };
const SELECTED_EN = "Selected ";
const MONTHS_EN = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const shortDateEn = (date: string): string => `${MONTHS_EN[Number(date.slice(5, 7)) - 1] ?? ""} ${Number(date.slice(8))}`;
const daysEn = (days: number): string => `, ${days} ${days === 1 ? "day" : "days"}`;

export function CalendarTab({ shared }: { shared: PricesShared }) {
  const lang = useConsoleLang();
  const tx = (zh: string, en: string): string => zhEn(lang, zh, en);
  const { frame, product, prices, adjusts } = shared;
  const { price: pricePath } = frame.source.paths;
  const readOnly = frame.readOnly;
  const currency = prices.currency;
  const location = useLocation();
  const [params, setParams] = useSearchParams();
  const station = product.poi?.type === "station" || product.poi?.type === "exit";
  const directionNames = { pickup: directionName("pickup", station), dropoff: directionName("dropoff", station) };
  const airport = product.category === "airport_transfer";
  const charter = product.category === "charter";
  const areaIds = product.areas.map((area) => area.area_id);
  const groupIds = product.vehicle_groups.map((group) => group.vehicle_group_id);
  const packages = useMemo(() => [...new Set(prices.items.flatMap((item) => (item.package_hours === null ? [] : [item.package_hours])))].sort((x, y) => x - y), [prices.items]);

  // ───── 现在看的组合和月份（都写在网址里）─────
  const firstPriced = prices.items.find((item) => item.status === "enabled" && areaIds.includes(ruleAreaId(item)) && groupIds.includes(item.vehicle_group_id)) ?? prices.items.find((item) => areaIds.includes(ruleAreaId(item)) && groupIds.includes(item.vehicle_group_id));
  const wantedArea = params.get("area");
  const wantedGroup = params.get("vg");
  const unknown = (wantedArea !== null && !areaIds.includes(wantedArea)) || (wantedGroup !== null && !groupIds.includes(wantedGroup));
  const areaId = wantedArea !== null && !unknown ? wantedArea : (firstPriced?.area_id ?? areaIds[0] ?? "");
  const groupId = wantedGroup !== null && !unknown ? wantedGroup : (firstPriced?.vehicle_group_id ?? groupIds[0] ?? "");
  const direction: TripDirection | null = airport ? (params.get("dir") === "dropoff" ? "dropoff" : "pickup") : null;
  // 点对点：下车区域（17.5）。不选 = 同一区域（区域价）；选了 = 这条线路上客人的价（有线路价用线路价，没有退回区域价）
  const p2p = product.category === "point_to_point";
  const wantedTo = params.get("to");
  const toAreaId = p2p && wantedTo !== null && wantedTo !== areaId && areaIds.includes(wantedTo) ? wantedTo : null;
  const wantedPackage = Number(params.get("pkg"));
  const packageHours = charter ? (packages.includes(wantedPackage) ? wantedPackage : (packages[0] ?? null)) : null;
  const time = tidyTime(params.get("time") ?? "") ?? "10:00";
  const month = clampMonth(params.get("month"), prices.today);
  const range = monthRange(prices.today);
  const [timeText, setTimeText] = useState(time);
  const [replaced, setReplaced] = useState(false);

  const change = (changes: Record<string, string | null>): void => {
    const next = new URLSearchParams(params);
    for (const [key, value] of Object.entries(changes)) {
      if (value === null) next.delete(key);
      else next.set(key, value);
    }
    setParams(next, { replace: true, state: location.state });
  };
  // 网址里的组合已经不在这个商品里：换成默认的，并说明
  useEffect(() => {
    if (!unknown) return;
    setReplaced(true);
    const next = new URLSearchParams(params);
    next.delete("area");
    next.delete("vg");
    setParams(next, { replace: true });
  }, [unknown, params, setParams]);

  const areaName = (id: string): string => displayName(product.areas.find((area) => area.area_id === id)?.name).text;
  const groupName = (id: string): string => displayName(product.vehicle_groups.find((group) => group.vehicle_group_id === id)?.name).text;
  const variant = direction !== null ? directionNames[direction] : packageHours !== null ? tx(`${packageHours} 小时`, `${packageHours} h`) : null;
  const comboName = [toAreaId !== null ? `${areaName(areaId)} → ${areaName(toAreaId)}` : areaName(areaId), groupName(groupId), variant].filter((part) => part !== null).join(" · ");
  const hasPrices = prices.items.length > 0;
  const canLoad = hasPrices && areaId !== "" && groupId !== "" && (!charter || packageHours !== null);
  const dates = useMemo(() => monthDates(month), [month]);
  const weeks = useMemo(() => monthWeeks(month), [month]);
  const loaded = useLoad<PriceCalendar>(
    `calendar:${product.id}:${areaId}:${toAreaId}:${groupId}:${direction}:${packageHours}:${month}:${frame.version}:${prices.rounding_unit}`,
    canLoad ? (token) => getPriceCalendar(token, product.id, { area_id: areaId, ...(toAreaId !== null ? { to_area_id: toAreaId } : {}), vehicle_group_id: groupId, ...(direction !== null ? { direction } : {}), ...(packageHours !== null ? { package_hours: packageHours } : {}), from: dates[0] as string, to: dates.at(-1) as string }) : null,
  );
  const data = loaded.state.data;
  // 换了月份或组合、新的还没到时，手上的还是上一份：只用日期对得上的
  const byDate = useMemo(() => new Map((data?.days ?? []).map((day) => [day.date, day])), [data]);
  const stale = loaded.state.status === "loading" && data !== null;
  const today = prices.today;

  // ───── 焦点、选中的一段、看哪一天的明细 ─────
  const returned = (location.state as { selected?: { from?: unknown; to?: unknown } } | null)?.selected;
  const initial = typeof returned?.from === "string" && typeof returned.to === "string" && monthOf(returned.from) === month ? { from: returned.from, to: monthOf(returned.to) === month ? returned.to : (dates.at(-1) as string) } : null;
  const [anchor, setAnchor] = useState<string | null>(initial?.from ?? null);
  const [end, setEnd] = useState<string | null>(initial?.to ?? null);
  const [picked, setPicked] = useState<string | null>(initial?.from ?? null);
  const [focusDay, setFocusDay] = useState<string>(initial?.from ?? (monthOf(today) === month ? today : (dates[0] as string)));
  const [spaceStart, setSpaceStart] = useState(false);
  const [picking, setPicking] = useState<"off" | "start" | "end">("off");
  const [sheet, setSheet] = useState(false);
  const dragFrom = useRef<string | null>(null);
  const dragged = useRef(false);
  const grid = useRef<HTMLDivElement>(null);
  const selection = anchor !== null && end !== null && monthOf(anchor) === month && monthOf(end) === month ? orderedRange(anchor, end) : null;
  const shownDate = picked !== null && monthOf(picked) === month ? picked : monthOf(today) === month ? today : (dates[0] as string);
  const shownDay = byDate.get(shownDate) ?? null;
  const slotted = (adjusts?.items ?? []).some((rule) => rule.time_slot !== null);
  useScrollToToday(monthOf(today) === month ? `calendar-day-${today}` : null);

  useEffect(() => {
    const stop = (): void => {
      dragFrom.current = null;
    };
    window.addEventListener("mouseup", stop);
    return () => window.removeEventListener("mouseup", stop);
  }, []);

  const clearSelection = (): void => {
    setAnchor(null);
    setEnd(null);
    setSpaceStart(false);
    if (picking !== "off") setPicking("start");
  };
  const goMonth = (next: string, keepFocus = false): void => {
    if (next < range.first || next > range.last) return;
    change({ month: next === monthOf(today) ? null : next });
    setAnchor(null);
    setEnd(null);
    setPicked(null);
    setSpaceStart(false);
    const target = sameDayIn(next, focusDay);
    setFocusDay(target);
    if (keepFocus) requestAnimationFrame(() => document.getElementById(`calendar-day-${target}`)?.focus());
  };
  const focusOn = (date: string): void => {
    setFocusDay(date);
    document.getElementById(`calendar-day-${date}`)?.focus();
  };

  const onDayClick = (date: string, shift: boolean): void => {
    setFocusDay(date);
    if (dragged.current) {
      dragged.current = false;
      return;
    }
    if (picking === "start") {
      setAnchor(date);
      setEnd(date);
      return setPicking("end");
    }
    if (picking === "end") {
      setEnd(date);
      return setPicking("start");
    }
    if (shift && anchor !== null) return setEnd(date);
    setAnchor(date);
    setEnd(date);
    setPicked(date);
    setSpaceStart(false);
    if (isNarrow()) setSheet(true);
  };

  const onGridKey = (event: KeyboardEvent<HTMLDivElement>): void => {
    if (event.key === "PageUp" || event.key === "PageDown") {
      event.preventDefault();
      return goMonth(addMonths(month, event.key === "PageUp" ? -1 : 1), true);
    }
    if (event.key === "Escape" && selection !== null) {
      event.preventDefault();
      return clearSelection();
    }
    if (event.key === "Enter") {
      event.preventDefault();
      setPicked(focusDay);
      if (isNarrow()) setSheet(true);
      return;
    }
    if (event.key === " ") {
      event.preventDefault();
      if (spaceStart && anchor !== null) {
        setEnd(focusDay);
        return setSpaceStart(false);
      }
      setAnchor(focusDay);
      setEnd(focusDay);
      return setSpaceStart(true);
    }
    const next = moveDay(focusDay, event.key);
    if (!["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "Home", "End"].includes(event.key)) return;
    event.preventDefault();
    if (next === null) return;
    if (event.shiftKey) {
      if (anchor === null) setAnchor(focusDay);
      setEnd(next);
    }
    focusOn(next);
  };

  const tabPath = pricePath(product.id, "calendar");
  const handoff: CalendarHandoff | null = selection === null ? null : { ...selection, areaId, vehicleGroupId: groupId, direction, packageHours, back: `${tabPath}${location.search}` };

  if (!hasPrices) {
    return (
      <section className="card">
        <StateBlock tone="neutral" title={tx("还没有价格，日历上没有东西可看", "No prices yet, so the calendar has nothing to show")} description={tx("先到「价格规则」页签把价格填上，这里就会显示每一天的结算价。", "Fill in prices on the “Price rules” tab first; each day’s settlement price then shows here.")} action={<LinkButton variant="primary" to={pricePath(product.id)}>{readOnly ? tx("去看价格", "View prices") : tx("去填价格", "Fill in prices")}</LinkButton>} />
      </section>
    );
  }

  const select = (id: string, label: string, value: string, options: { value: string; label: string }[], onChange: (value: string) => void): ReactNode => (
    <label className="calendar-filters__item" htmlFor={id}>
      <span className="calendar-filters__label">{label}</span>
      <select className="input input--sm select" id={id} value={value} onChange={(event) => onChange(event.target.value)}>
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </label>
  );

  const priceRuleOf = (day: CalendarDay) => prices.items.find((item) => item.id === day.price_rule?.id) ?? null;
  const mileage = (data?.days ?? []).some((day) => day.price_rule?.pricing_model === "mileage_time");
  /** 设了含公里数的一口价：日历上是不超出时的价，写「起」（17.5） */
  const withKm = (day: CalendarDay | null): boolean => {
    const rule = day === null ? null : priceRuleOf(day);
    return rule !== null && rule.pricing_model === "fixed" && rule.included_km !== undefined && rule.included_km !== null;
  };
  const startsAt = (day: CalendarDay | null): boolean => day?.price_rule?.pricing_model === "mileage_time" || withKm(day);
  const kmNote = (data?.days ?? []).some(withKm);
  /** 只看今天和以后：整个月都已经过去时不提醒 */
  const ahead = (data?.days ?? []).filter((day) => day.date >= today);
  const allEmpty = data !== null && !stale && ahead.length > 0 && ahead.every((day) => day.segments.every((segment) => segment.final === null && segment.no_price_reason !== "NOT_POSITIVE" && segment.no_price_reason !== "OVER_LIMIT"));
  const rulesLink = (hash = ""): string => `${pricePath(product.id)}${hash}`;

  const detail = (day: CalendarDay | null, headingId: string): ReactNode => {
    if (day === null) return <p className="calendar-detail__loading">{loaded.state.status === "error" ? tx("没有加载出来。", "Couldn't load.") : tx("加载中…", "Loading…")}</p>;
    const segment = segmentAt(day, time);
    const unpriceable = segment?.no_price_reason === "NOT_POSITIVE" || segment?.no_price_reason === "OVER_LIMIT";
    const rule = priceRuleOf(day);
    const spans = prices.items.filter((item) => item.area_id === areaId && item.vehicle_group_id === groupId && item.package_hours === packageHours && (direction === null || item.direction === "both" || item.direction === direction)).map((item) => (item.valid_to === null ? tx(`${item.valid_from} 起`, `From ${item.valid_from}`) : tx(`${item.valid_from} 至 ${item.valid_to}`, `${item.valid_from} to ${item.valid_to}`)));
    return (
      <>
        <h4 className="calendar-detail__title" id={headingId}>
          <time dateTime={day.date}>{day.date}</time> {weekdayName(day.date)}
          {day.holiday && ` · ${displayName(day.holiday.name).text}`}
        </h4>
        {(segment === null || segment.final === null) && day.date < today ? (
          <>
            <p className="calendar-detail__final calendar-detail__final--past">{unpriceable ? tx("这一天算不出价", "No price can be calculated for this day") : tx("这一天没有价格", "No price for this day")}</p>
            <p className="calendar-detail__combo">{tx(`${time} 用车 · ${comboName}`, `Pickup at ${time} · ${comboName}`)}</p>
            <p>{tx("这一天已经过去了，不会再有客人订这一天，不用补价格。", "This day has passed; nobody can book it any more, so no price is needed.")}</p>
          </>
        ) : segment === null || segment.final === null ? (
          <>
            <p className="calendar-detail__final calendar-detail__final--none">{unpriceable ? tx("这一天算不出价", "No price can be calculated for this day") : tx("这一天没有价格", "No price for this day")}</p>
            <p className="calendar-detail__combo">{tx(`${time} 用车 · ${comboName}`, `Pickup at ${time} · ${comboName}`)}</p>
            {segment?.no_price_reason === "OVER_LIMIT" ? (
              <p>{tx("调价之后的结算价超过了上限，客人询价时报不出价。请检查价格或调价规则是不是多打了几个零。", "After adjustment the settlement price exceeds the limit, so requests can’t be quoted. Check the prices or adjustment rules for extra zeros.")}</p>
            ) : segment?.no_price_reason === "NOT_POSITIVE" ? (
              <p>{tx("调价规则把这一天的价调到了不大于 0，客人询价时报不出价。请把下调改小。", "An adjustment rule brings this day’s price to 0 or less, so requests can’t be quoted. Make the decrease smaller.")}</p>
            ) : segment?.no_price_reason === "RULE_DISABLED" ? (
              <p>{tx("这一天的价格现在是停用的。", "This day’s price is currently disabled.")}</p>
            ) : segment?.no_price_reason === "NOT_IN_EFFECT" ? (
              <p>{tx(`这个组合的价格在这一天不生效${spans.length > 0 ? `：现有的价格是 ${spans.slice(0, 3).join("、")}${spans.length > 3 ? " 等" : ""}` : ""}。`, `This combination’s prices aren’t in effect on this day${spans.length > 0 ? `: existing prices are ${spans.slice(0, 3).join(", ")}${spans.length > 3 ? " and more" : ""}` : ""}.`)}</p>
            ) : (
              <p>{tx("这个组合还没有价格，客人询价时报不出价。", "This combination has no price yet, so requests can’t be quoted.")}</p>
            )}
            <p className="calendar-detail__actions">
              {unpriceable ? (
                segment?.adjusts[0] && (
                  <Link className="link" to={pricePath(product.id, "adjust", `/${segment.adjusts[0].rule_id}`)}>
                    {readOnly ? tx("看这条规则", "View this rule") : tx("改这条规则", "Edit this rule")}
                  </Link>
                )
              ) : (
                <Link className="link" to={rulesLink(day.price_rule ? `#price-row-${day.price_rule.id}` : "")}>
                  {readOnly ? tx("去看价格", "View prices") : segment?.no_price_reason === "RULE_DISABLED" ? tx("去启用", "Enable it") : segment?.no_price_reason === "NOT_IN_EFFECT" ? tx("去改生效日期", "Change the dates") : tx("去填价格", "Fill in prices")}
                </Link>
              )}
            </p>
          </>
        ) : (
          <>
            <p className="calendar-detail__final">
              <span className="calendar-detail__final-label">{tx("结算价", "Settlement price")}</span> {moneyText(segment.final, currency)}
              {startsAt(day) && tx(" 起", " +")}
            </p>
            <p className="calendar-detail__combo">{tx(`${time} 用车 · ${comboName}`, `Pickup at ${time} · ${comboName}`)}</p>
            <dl className="calendar-detail__steps">
              <div className="calendar-detail__row">
                <dt>{tx("基础价", "Base price")}</dt>
                <dd>{segment.base === null ? "—" : exactTextMoney(segment.base, currency)}</dd>
              </div>
              {toAreaId !== null && day.route_rule !== undefined && day.route_rule !== null && (
                <div className="calendar-detail__row calendar-detail__row--sub">
                  <dt>{day.route_rule ? tx(`线路价 · ${areaName(areaId)} → ${areaName(toAreaId)}`, `Route price · ${areaName(areaId)} → ${areaName(toAreaId)}`) : tx("区域价（这条线路这个车型组没有线路价）", "Area price (no route price for this route and vehicle group)")}</dt>
                  <dd />
                </div>
              )}
              {day.price_rule && (
                <div className="calendar-detail__row calendar-detail__row--sub">
                  <dt>{tx(`${PRICING_MODEL_NAMES[day.price_rule.pricing_model]} · ${day.price_rule.valid_to === null ? `${day.price_rule.valid_from} 起一直有效` : `${day.price_rule.valid_from} 至 ${day.price_rule.valid_to}`}`, `${pricingModelName(day.price_rule.pricing_model)} · ${day.price_rule.valid_to === null ? `from ${day.price_rule.valid_from}, no end` : `${day.price_rule.valid_from} to ${day.price_rule.valid_to}`}`)}</dt>
                  <dd>
                    {rule !== null && (
                      <Link className="link" to={rulesLink(`#price-row-${rule.id}`)}>
                        {readOnly ? tx("看这条价格", "View this price") : tx("改这条价格", "Edit this price")}
                      </Link>
                    )}
                  </dd>
                </div>
              )}
              {segment.adjusts.map((adjust, index) => (
                <div key={adjust.rule_id} className="calendar-detail__rule">
                  <div className="calendar-detail__row">
                    <dt>{`${index + 1}　${adjust.name}`}</dt>
                    <dd>
                      <Link className="link" to={pricePath(product.id, "adjust", `/${adjust.rule_id}`)} aria-label={tx(`${readOnly ? "看这条规则" : "改这条规则"}：${adjust.name}`, `${readOnly ? "View this rule" : "Edit this rule"}: ${adjust.name}`)}>
                        {readOnly ? tx("看这条规则", "View this rule") : tx("改这条规则", "Edit this rule")}
                      </Link>
                    </dd>
                  </div>
                  {adjust.steps.map((step, at) => (
                    <div key={at} className="calendar-detail__row calendar-detail__row--sub">
                      <dt>{stepText(step, currency)}</dt>
                      <dd>
                        <span className="calendar-detail__delta">{exactTextMoney(step.delta, currency, true).replace(`${currency} `, "")}</span>
                        {exactTextMoney(step.after, currency)}
                        {!isWholeText(step.after) && <span className="adjust-trial__note">{tx("（还没取整）", "(not yet rounded)")}</span>}
                      </dd>
                    </div>
                  ))}
                </div>
              ))}
              <div className="calendar-detail__row calendar-detail__row--total">
                <dt>{prices.rounding_unit > 1 ? tx(`取整到 ${moneyText(prices.rounding_unit, currency)}`, `Rounded to ${moneyText(prices.rounding_unit, currency)}`) : tx("四舍五入", "Rounded to the nearest unit")}</dt>
                <dd>{moneyText(segment.final, currency)}</dd>
              </div>
            </dl>
          </>
        )}
        {day.segments.length > 1 && (
          <>
            <h5 className="calendar-detail__subtitle">{tx("这一天不同时段的价", "Prices for different times of this day")}</h5>
            <ul className="calendar-detail__segments">
              {day.segments.map((entry) => (
                <li key={entry.from}>
                  {entry === segment && <span className="calendar-detail__now">{tx("现在看的", "Showing")}</span>}
                  <span className="calendar-detail__span">{`${entry.from}–${entry.to}`}</span>
                  <span className="calendar-detail__amount">{entry.final === null ? tx("没有价格", "No price") : moneyText(entry.final, currency)}</span>
                  {entry.adjusts.length > 0 && <span className="calendar-detail__hit">{tx(`命中${entry.adjusts.map((adjust) => `「${adjust.name}」`).join("")}`, `Matched ${entry.adjusts.map((adjust) => `“${adjust.name}”`).join(" ")}`)}</span>}
                </li>
              ))}
            </ul>
          </>
        )}
      </>
    );
  };

  const cell = (date: string): ReactNode => {
    const day = byDate.get(date) ?? null;
    const view = day ? cellView(day, time) : null;
    const isToday = date === today;
    const inRange = selection !== null && date >= selection.from && date <= selection.to;
    const mark = rangeMark(selection, date);
    /** 已经过去的日子没有价格：只写文字，不用警告色（不可能再卖，提醒只是干扰；M1-14） */
    const past = date < today;
    const holiday = day?.holiday ? displayName(day.holiday.name).text : null;
    const from = startsAt(day) ? tx(" 起", " +") : "";
    const spoken =
      lang === "en"
        ? view === null
          ? `${spokenDate(date)}, ${loaded.state.status === "error" ? "couldn't load" : "loading"}`
          : `${spokenDate(date)}, ${holiday ? `${holiday}, ` : ""}${isToday ? "today, " : ""}${
              view.kind === "price" ? `settlement price ${moneyText(view.final ?? 0, currency)}${from}${view.trend ? `, ${trendName(view.trend)}` : ""}${view.rules.length > 0 ? `, matches ${view.rules[0]}${view.rules.length > 1 ? ` and ${view.rules.length - 1} more rules` : ""}` : ""}${view.split ? ", time-based" : ""}` : view.kind === "bad" ? "can't calculate" : `no price${view.disabled ? ", disabled" : ""}`
            }${mark ? `, selected ${mark === "起" ? "start" : "end"}` : inRange ? ", selected" : ""}`
        : view === null
        ? `${spokenDate(date)}，${loaded.state.status === "error" ? "没有加载出来" : "加载中"}`
        : `${spokenDate(date)}，${holiday ? `${holiday}，` : ""}${isToday ? "今天，" : ""}${
            view.kind === "price" ? `结算价 ${moneyText(view.final ?? 0, currency)}${from}${view.trend ? `，${TREND_NAMES[view.trend]}` : ""}${view.rules.length > 0 ? `，命中${view.rules[0]}${view.rules.length > 1 ? `等 ${view.rules.length} 条规则` : ""}` : ""}${view.split ? "，分时段" : ""}` : view.kind === "bad" ? "算不出价" : `没有价格${view.disabled ? "，已停用" : ""}`
          }${mark ? `，选中的${mark === "起" ? "起点" : "终点"}` : inRange ? "，已选" : ""}`;
    const classes = ["calendar__cell", inRange ? "calendar__cell--selected" : "", view && view.kind !== "price" && !past ? "calendar__cell--none" : "", past ? "calendar__cell--past" : "", isToday ? "calendar__cell--today" : "", date === shownDate ? "calendar__cell--shown" : ""].filter((name) => name !== "").join(" ");
    return (
      <div
        key={date}
        role="gridcell"
        id={`calendar-day-${date}`}
        className={classes}
        tabIndex={date === focusDay ? 0 : -1}
        aria-selected={inRange}
        aria-current={isToday ? "date" : undefined}
        aria-label={spoken}
        data-date={date}
        onMouseDown={(event) => {
          dragged.current = false;
          dragFrom.current = event.shiftKey || picking !== "off" ? null : date;
        }}
        onMouseEnter={(event) => {
          if (dragFrom.current === null || event.buttons !== 1 || dragFrom.current === date) return;
          dragged.current = true;
          setAnchor(dragFrom.current);
          setEnd(date);
        }}
        onClick={(event) => onDayClick(date, event.shiftKey)}
        onFocus={() => setFocusDay(date)}
      >
        <span className="calendar__day" aria-hidden="true">
          <span className="calendar__num">{Number(date.slice(8))}</span>
          <span className="calendar__weekday">{weekdayName(date)}</span>
          {isToday && <span className="calendar__today">{tx("今天", "Today")}</span>}
          {mark && <span className="calendar__mark">{lang === "en" ? (mark === "起" ? MARK_EN.start : MARK_EN.end) : mark}</span>}
          {holiday && <span className="calendar__holiday">{holiday}</span>}
        </span>
        <span className="calendar__price" aria-hidden="true">
          {view === null ? (
            <span className="calendar__skeleton" />
          ) : view.kind === "price" ? (
            <>
              <span className="calendar__currency">{`${currency} `}</span>
              {moneyText(view.final ?? 0, currency).slice(currency.length).trim()}
              {from}
            </>
          ) : past ? (
            <span className="calendar__flag calendar__flag--past">{view.kind === "bad" ? tx("算不出价", "Can't calculate") : tx("没有价格", "No price")}</span>
          ) : (
            <span className={view.kind === "bad" ? "calendar__flag calendar__flag--bad" : "calendar__flag"}>
              <Icon name={view.kind === "bad" ? "alert-circle" : "alert-triangle"} />
              {view.kind === "bad" ? tx("算不出价", "Can't calculate") : tx("没有价格", "No price")}
            </span>
          )}
        </span>
        <span className="calendar__rules" aria-hidden="true">
          {view?.disabled && tx("已停用", "Disabled")}
          {view && view.rules.length > 0 && (
            <>
              {view.kind === "price" && view.trend && <Icon name={view.trend === "up" ? "arrow-up" : view.trend === "down" ? "arrow-down" : "minus"} />}
              <span className="calendar__rule-name">{view.rules[0]}</span>
              {view.rules.length > 1 && <span className="calendar__more">{`+${view.rules.length - 1}`}</span>}
            </>
          )}
          {view?.split && <span className="tag calendar__split">{tx("分时段", "Time-based")}</span>}
        </span>
      </div>
    );
  };

  const weekTitle = (week: (string | null)[]): string => {
    const days = week.filter((date): date is string => date !== null);
    const first = days[0] as string;
    const last = days.at(-1) as string;
    if (lang === "en") return first === last ? shortDateEn(first) : `${shortDateEn(first)} – ${Number(last.slice(8))}`;
    return first === last ? `${Number(first.slice(5, 7))} 月 ${Number(first.slice(8))} 日` : `${Number(first.slice(5, 7))} 月 ${Number(first.slice(8))} 日 – ${Number(last.slice(8))} 日`;
  };

  return (
    <div className="calendar-tab">
      <div role="status" className="step__alerts">
        {replaced && <Alert kind="info">{tx(`原来看的那个组合已经不在这个商品里了，现在显示的是「${comboName}」。`, `The combination you were viewing is no longer in this product; now showing “${comboName}”.`)}</Alert>}
      </div>
      <div className="calendar-filters" role="group" aria-label={tx("看哪个组合", "Choose a combination")}>
        {select("calendar-area", tx("区域", "Area"), areaId, product.areas.map((area) => ({ value: area.area_id, label: shortName(displayName(area.name).text) })), (value) => change({ area: value, vg: groupId }))}
        {p2p && areaIds.length > 1 && select("calendar-to", tx("下车区域", "Drop-off area"), toAreaId ?? "", [{ value: "", label: tx("同一区域（区域价）", "Same area (area price)") }, ...product.areas.filter((area) => area.area_id !== areaId).map((area) => ({ value: area.area_id, label: tx(`到 ${shortName(displayName(area.name).text)}`, `To ${shortName(displayName(area.name).text)}`) }))], (value) => change({ to: value === "" ? null : value }))}
        {select("calendar-group", tx("车型组", "Vehicle group"), groupId, product.vehicle_groups.map((group) => ({ value: group.vehicle_group_id, label: shortName(displayName(group.name).text) })), (value) => change({ vg: value, area: areaId }))}
        {airport && select("calendar-direction", tx("方向", "Direction"), direction ?? "pickup", [{ value: "pickup", label: directionNames.pickup }, { value: "dropoff", label: directionNames.dropoff }], (value) => change({ dir: value === "pickup" ? null : value }))}
        {charter && packages.length > 0 && select("calendar-package", tx("套餐", "Package"), String(packageHours), packages.map((hours) => ({ value: String(hours), label: tx(`${hours} 小时`, `${hours} h`) })), (value) => change({ pkg: value }))}
        {slotted && (
          <label className="calendar-filters__item" htmlFor="calendar-time">
            <span className="calendar-filters__label">{tx("用车时间", "Pickup time")}</span>
            <input
              className="input input--sm input--mono calendar-filters__time"
              id="calendar-time"
              type="text"
              inputMode="numeric"
              autoComplete="off"
              aria-describedby="calendar-time-hint"
              value={timeText}
              onChange={(event) => setTimeText(event.target.value)}
              onBlur={() => {
                const tidy = tidyTime(timeText) ?? time;
                setTimeText(tidy);
                if (tidy !== time) change({ time: tidy === "10:00" ? null : tidy });
              }}
              onKeyDown={(event) => event.key === "Enter" && event.currentTarget.blur()}
            />
          </label>
        )}
      </div>
      {slotted && (
        <p className="field__hint" id="calendar-time-hint">
          {tx("有的调价规则只在某个时段生效。这里填几点，日历就显示几点用车的价。", "Some adjustment rules apply only at certain times. Enter a time and the calendar shows prices for pickups at that time.")}
        </p>
      )}
      <div className="calendar-month">
        <IconButton icon="chevron-left" label={tx("上个月", "Previous month")} tooltipAlign="start" disabled={month <= range.first} onClick={() => goMonth(addMonths(month, -1))} />
        <h3 className="calendar-month__title" aria-live="polite">
          {monthTitle(month)}
        </h3>
        <IconButton icon="chevron-right" label={tx("下个月", "Next month")} disabled={month >= range.last} onClick={() => goMonth(addMonths(month, 1))} />
        {month !== monthOf(today) && (
          <Button variant="text" size="sm" onClick={() => goMonth(monthOf(today))}>
            {tx("回到本月", "This month")}
          </Button>
        )}
        <Button
          size="sm"
          className="calendar-month__pick"
          aria-pressed={picking !== "off"}
          onClick={() => {
            setPicking(picking === "off" ? "start" : "off");
            setAnchor(null);
            setEnd(null);
          }}
        >
          {tx("选一段日期", "Select dates")}
        </Button>
        {!readOnly && <span className="calendar-month__tip">{tx("拖动或用键盘选一段日期，可以直接新建调价规则", "Drag or use the keyboard to select dates, then create an adjustment rule directly")}</span>}
      </div>
      {picking !== "off" && <p className="calendar-month__picking">{picking === "start" ? tx("点开始的那一天", "Click the first day") : tx("再点结束的那一天", "Click the last day")}</p>}
      {allEmpty && (
        <Alert kind="warning">
          <strong className="alert__title">{tx(`「${comboName}」这个月没有价格。`, `“${comboName}” has no prices this month.`)}</strong>
          <span className="alert__actions">
            <Link className="link" to={rulesLink()}>
              {readOnly ? tx("去看价格", "View prices") : tx("去填价格", "Fill in prices")}
            </Link>
          </span>
        </Alert>
      )}
      <div className="calendar-bar" role="status">
        {selection !== null && (
          <>
            <span className="calendar-bar__text">
              {lang === "en" ? (
                <>
                  {SELECTED_EN}
                  <strong>{selection.from === selection.to ? selection.from : `${selection.from} – ${selection.to}`}</strong>
                  {daysEn(daysInRange(selection.from, selection.to))}
                </>
              ) : (
                <>
                  已选 <strong>{selection.from === selection.to ? selection.from : `${selection.from} 至 ${selection.to}`}</strong>，共 {daysInRange(selection.from, selection.to)} 天
                </>
              )}
            </span>
            {!readOnly && handoff !== null && (
              <LinkButton variant="primary" size="sm" to={pricePath(product.id, "adjust", "/new")} state={{ calendar: handoff }}>
                {tx("新建调价规则", "New adjustment rule")}
              </LinkButton>
            )}
            <Button variant="text" size="sm" onClick={clearSelection}>
              {tx("取消选择", "Clear selection")}
            </Button>
          </>
        )}
      </div>
      {loaded.state.status !== "loading" && data === null ? (
        <section className="card">
          <StepLoadState status={loaded.state.status} reload={loaded.reload} lines={["long"]} />
        </section>
      ) : (
        <div className="calendar-layout">
          <div className={stale ? "calendar calendar--stale" : "calendar"} role="grid" aria-label={tx(`${monthTitle(month)}每一天的结算价`, `Settlement prices for each day of ${monthTitle(month)}`)} aria-busy={loaded.state.status === "loading"} ref={grid} onKeyDown={onGridKey}>
            <div role="row" className="calendar__head">
              {(lang === "en" ? WEEKDAYS_EN : ["周一", "周二", "周三", "周四", "周五", "周六", "周日"]).map((name) => (
                <span key={name} role="columnheader" className="calendar__head-cell">
                  {name}
                </span>
              ))}
            </div>
            {weeks.map((week, index) => (
              <div key={index} role="row" className="calendar__week">
                <span className="calendar__week-title" aria-hidden="true">
                  {weekTitle(week)}
                </span>
                {week.map((date, at) => (date === null ? <span key={`blank-${at}`} role="gridcell" className="calendar__blank" /> : cell(date)))}
              </div>
            ))}
          </div>
          <section className="card calendar-detail" aria-labelledby="calendar-detail-title" aria-live="polite">
            {detail(shownDay, "calendar-detail-title")}
          </section>
        </div>
      )}
      {kmNote && <p className="calendar-note">{tx("这个组合设了含公里数，日历上是不超出时的价。超出的公里数按每一单的路线算，加进一口价。", "This combination has included km; the calendar shows prices without extra km. Extra km are calculated per order from its route and added to the fixed price.")}</p>}
      {mileage && <p className="calendar-note">{tx("这个组合按里程和时长计价，日历上是不超出起步里程和起步时长时的价（起步价或最低消费）调完以后的数。按客人实际路线报价要等路线预估功能上线。", "This combination is priced by mileage and time; the calendar shows the adjusted price within the starting distance and time (starting price or minimum fare). Quoting by the customer’s actual route needs route estimates, coming later.")}</p>}
      <p className="calendar-note">{tx(`日历上是按价格规则和调价规则算出来的结算价，不含加急费、夜间加价和附加服务。日期是${product.city ? displayName(product.city.name).text : ""}当地的用车日期。`, `Calendar prices are settlement prices calculated from price rules and adjustment rules, excluding rush fees, night surcharges and extras. Dates are local pickup dates in ${product.city ? displayName(product.city.name).text : "the product’s city"}.`)}</p>
      <Dialog open={sheet} title={tx(`${shownDate} 的价`, `Prices on ${shownDate}`)} onClose={() => setSheet(false)} footer={<Button onClick={() => setSheet(false)}>{tx("关闭", "Close")}</Button>}>
        <div className="calendar-detail calendar-detail--sheet">{sheet && detail(shownDay, "calendar-sheet-title")}</div>
      </Dialog>
    </div>
  );
}
