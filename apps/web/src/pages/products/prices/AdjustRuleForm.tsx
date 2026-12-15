/**
 * 新建 / 编辑一条调价规则（docs/design/pages/tenant-prices.md 5.3–5.6、5.8）。
 * 五张卡片：名称 → 什么时候 → 对哪些 → 怎么调 → 这条规则的意思（读回来的话和试算）。
 * 表单怎么读、读回来的话在 lib/adjust-form.ts；每一步怎么算、取整、调完是不是不大于 0、是不是调得很多，都问 @nozomi/domain。
 */
import { useConsoleLang } from "../../../lib/console-lang-context.tsx";
import { zhEn } from "../../../lib/console-lang.ts";
import { type ExactAmount, PRICE_LIMITS, type PriceRule, addDays, adjustRuleCoversPrice, adjustRuleIsUnusual, adjustRuleNonPositivePrices, applyAdjustRules, applyAdjustSteps, basePrice, compareExact, exactFromMinor, weekdayOf } from "@nozomi/domain";
import { type ReactNode, useEffect, useMemo, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router";
import { ApiError } from "../../../api/client.ts";
import { type AdjustRuleBody, type AdjustRuleInput, type Holidays, createAdjustRule, updateAdjustRule } from "../../../api/prices.ts";
import { usePortalSession } from "../../../auth/PortalSession.tsx";
import { Alert } from "../../../components/Alert.tsx";
import { Button, IconButton, LinkButton } from "../../../components/Button.tsx";
import { Dialog } from "../../../components/Dialog.tsx";
import { FieldErrors } from "../../../components/FormFields.tsx";
import { Icon } from "../../../components/Icon.tsx";
import { Skeleton, StateBlock } from "../../../components/States.tsx";
import { StatusBadge } from "../../../components/StatusBadge.tsx";
import { useToast } from "../../../components/Toast.tsx";
import {
  type AdjustForm,
  type AdjustProblem,
  type CycleType,
  type StepForm,
  WEEKDAY_NAMES,
  cycleText,
  weekdayLabel,
  emptyAdjustForm,
  exactMoneyText,
  formFromAdjustRule,
  isWholeMinor,
  reachWarning,
  readAdjustForm,
  slotReadback,
  slotText,
  stepText,
  travelText,
  tripDirectionsText,
} from "../../../lib/adjust-form.ts";
import { countryName, displayName, shortName } from "../../../lib/master-display.ts";
import { type PriceContext, activePriceRules, directionName, isStationPlace } from "../../../lib/price-form.ts";
import { moneyText, readAmount, tidyAmountDisplay } from "../../../lib/product-display.ts";
import { productForbiddenText, saveFailureText, serverIssues } from "../../../lib/product-failure.ts";
import { tidyDate, tidyTime } from "../../../lib/time-input.ts";
import { useLeaveGuard } from "../../../lib/use-leave-guard.ts";
import { useLoad } from "../../../lib/use-load.ts";
import { focusAnchor } from "../frame.ts";
import { clearStepChange, inputSourceOf, markStepChange } from "../step-title.tsx";
import { nonPositiveCount, resultTooLarge, tooLargeText } from "./AdjustRulesTab.tsx";
import type { CalendarHandoff } from "./CalendarTab.tsx";
import type { PricesShared } from "./PricesStep.tsx";

const CYCLES: readonly { value: CycleType; label: string; hint: string }[] = [
  { value: "daily", label: "每天", hint: "出行日期里的每一天。" },
  { value: "weekly", label: "每周的某几天", hint: "出行日期里的每个周几。" },
  { value: "dates", label: "指定日期", hint: "一天一天挑，不连续也行。" },
  { value: "holidays", label: "节假日", hint: "平台登记的节假日，出行日期里遇到就算。" },
];
const CYCLES_EN: readonly { value: CycleType; label: string; hint: string }[] = [
  { value: "daily", label: "Every day", hint: "Every day within the travel dates." },
  { value: "weekly", label: "Certain weekdays", hint: "The chosen weekdays within the travel dates." },
  { value: "dates", label: "Specific dates", hint: "Pick day by day; they don’t have to be consecutive." },
  { value: "holidays", label: "Holidays", hint: "Holidays registered by the platform, whenever they fall within the travel dates." },
];
const SENTENCE_EN = { base: "on the base price, ", then: ", then " };

/** 后端 400 里的路径 → 页面上的元素。 */
function serverTarget(path: string): string {
  const step = /^\/steps\/(\d+)/.exec(path);
  if (step) return `adjust-step-${step[1]}-value`;
  if (path.startsWith("/name")) return "adjust-name";
  if (path.startsWith("/travel_from")) return "adjust-from";
  if (path.startsWith("/travel_to")) return "adjust-to";
  if (path.startsWith("/cycle/weekdays")) return "adjust-weekdays";
  if (path.startsWith("/cycle/dates")) return "adjust-date-add";
  if (path.startsWith("/cycle/countries")) return "adjust-countries";
  if (path.startsWith("/time_slot/start")) return "adjust-slot-start";
  if (path.startsWith("/time_slot")) return "adjust-slot-end";
  if (path.startsWith("/area_ids")) return "adjust-areas";
  if (path.startsWith("/vehicle_group_ids")) return "adjust-groups";
  if (path.startsWith("/package_hours")) return "adjust-packages";
  return "";
}

interface Trial {
  key: string;
  label: string;
  base: ExactAmount;
}

export function AdjustRuleForm({ shared, ruleId }: { shared: PricesShared; ruleId: string | null }) {
  const lang = useConsoleLang();
  const tx = (zh: string, en: string): string => zhEn(lang, zh, en);
  const { frame, product, prices, adjusts } = shared;
  const { price: pricePath } = frame.source.paths;
  const { token, handleAuthFailure } = usePortalSession();
  const toast = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const readOnly = frame.readOnly;
  const currency = prices.currency;
  const station = isStationPlace(product.poi?.type);
  const published = product.status === "published";
  const listPath = pricePath(product.id, "adjust");
  const context: PriceContext = { category: product.category, currency, today: prices.today, station };
  const copyId = typeof (location.state as { copyRule?: unknown } | null)?.copyRule === "string" ? (location.state as { copyRule: string }).copyRule : null;
  const source = adjusts?.items.find((rule) => rule.id === (ruleId ?? copyId)) ?? null;
  // 从价格日历选了一段日期过来的：预先填好日期和适用范围，保存或取消后回日历
  const passed = (location.state as { calendar?: CalendarHandoff } | null)?.calendar;
  const handoff = ruleId === null && passed && typeof passed.from === "string" && typeof passed.to === "string" && typeof passed.back === "string" ? passed : null;
  const returnPath = handoff?.back ?? listPath;
  const [handoffNote, setHandoffNote] = useState(handoff !== null);

  const [form, setForm] = useState<AdjustForm | null>(null);
  const [initial, setInitial] = useState("");
  const [attempted, setAttempted] = useState(false);
  const [serverProblems, setServerProblems] = useState<AdjustProblem[]>([]);
  const [notice, setNotice] = useState<{ kind: "danger" | "warning"; title?: string; text: string } | null>(null);
  const [conflict, setConflict] = useState(false);
  const [gone, setGone] = useState(false);
  const [saving, setSaving] = useState(false);
  const [unusual, setUnusual] = useState<{ label: string; from: string; to: string; change: string } | null>(null);
  const [leaving, setLeaving] = useState<string | null>(null);
  const [dateText, setDateText] = useState("");
  const [dateNote, setDateNote] = useState("");
  const [trialKey, setTrialKey] = useState("");
  const [customBase, setCustomBase] = useState("");
  const [shown, setShown] = useState<AdjustForm | null>(null);
  const sent = useRef<{ payload: string; key: string } | null>(null);
  const heading = useRef<HTMLHeadingElement>(null);

  // 取到规则列表后填一次表单（新建：空表单或照抄的那一条）
  const ready = adjusts !== null;
  useEffect(() => {
    if (!ready || form !== null) return;
    let start: AdjustForm;
    if (ruleId !== null) {
      if (source === null) return;
      start = formFromAdjustRule(source, currency);
    } else if (source !== null) start = { ...formFromAdjustRule(source, currency), name: tx(`${source.name}（复制）`, `${source.name} (copy)`).slice(0, PRICE_LIMITS.maxAdjustNameLength), enabled: false };
    else if (handoff !== null) {
      start = { ...emptyAdjustForm(prices.today), from: handoff.from, to: handoff.to, areaMode: "some", areaIds: [handoff.areaId], groupMode: "some", groupIds: [handoff.vehicleGroupId], direction: handoff.direction ?? "both", packageMode: handoff.packageHours === null ? "all" : "some", packages: handoff.packageHours === null ? [] : [handoff.packageHours] };
    } else start = emptyAdjustForm(prices.today);
    setForm(start);
    setShown(start);
    setInitial(ruleId === null && handoff === null ? JSON.stringify(emptyAdjustForm(prices.today)) : JSON.stringify(start));
    requestAnimationFrame(() => heading.current?.focus());
  }, [ready, form, ruleId, source, currency, prices.today, handoff]);

  // 「这条规则的意思」在输入停下 500ms 后更新
  useEffect(() => {
    if (form === null) return;
    const timer = setTimeout(() => setShown(form), 500);
    return () => clearTimeout(timer);
  }, [form]);

  const holidayFrom = (form && form.cycle !== "dates" ? tidyDate(form.from) : null) ?? prices.today;
  const holidayStart = holidayFrom < prices.today ? prices.today : holidayFrom;
  const holidayTo = (form && form.to.trim() !== "" ? tidyDate(form.to) : null) ?? addDays(holidayStart, 365);
  const holidays = useLoad<Holidays>(`holidays:${holidayStart}:${holidayTo}`, form?.cycle === "holidays" || form === null ? (session) => frame.source.holidays(session, { from: holidayStart, to: holidayTo >= holidayStart ? holidayTo : holidayStart }) : null);

  const dirty = form !== null && JSON.stringify(form) !== initial;
  useLeaveGuard(dirty && !saving && !readOnly, setLeaving);

  const active = useMemo(() => activePriceRules(prices.items, context), [prices.items, prices.today, currency]);
  const areaIds = product.areas.map((area) => area.area_id);
  const groupIds = product.vehicle_groups.map((group) => group.vehicle_group_id);
  const packages = useMemo(() => [...new Set(prices.items.flatMap((item) => (item.package_hours === null ? [] : [item.package_hours])))].sort((x, y) => x - y), [prices.items]);

  const back = (
    <Link className="link adjust-form__back" to={returnPath}>
      {handoff !== null ? tx("‹ 回到价格日历", "‹ Back to the price calendar") : tx("‹ 回到调价规则", "‹ Back to adjustment rules")}
    </Link>
  );

  if (readOnly && ruleId === null) {
    return (
      <section className="card">
        <StateBlock tone="neutral" title={frame.source.portal === "platform" ? tx("运营后台不能新建调价规则", "The platform console can't create adjustment rules") : tx("你没有权限查看这里", "You don't have permission to view this")} description={frame.source.portal === "platform" ? tx("运营后台只能查看供应商的商品，不能修改。要改的话，请联系供应商在供应商后台新建。", "The platform console can only view suppliers’ products, not change them. To change one, ask the supplier to create it in the supplier console.") : tx("新建调价规则需要修改商品的权限。需要的话，请联系你们的管理员开通。", "Creating adjustment rules needs permission to edit products. Ask your administrator if you need access.")} action={<LinkButton to={listPath}>回到调价规则</LinkButton>} />
      </section>
    );
  }
  if (!ready) {
    return (
      <section className="card">
        <Skeleton lines={["long", "control", "control", "control"]} />
      </section>
    );
  }
  if (ruleId !== null && source === null && form === null) {
    return (
      <section className="card">
        <StateBlock title={tx("找不到这条调价规则", "Adjustment rule not found")} description={tx("它可能已被别人删除。", "Someone may have deleted it.")} action={<LinkButton to={listPath}>回到调价规则</LinkButton>} />
      </section>
    );
  }
  if (form === null || shown === null) return null;

  const areaName = (id: string): string => {
    const area = product.areas.find((entry) => entry.area_id === id);
    return area ? displayName(area.name).text : tx("一个旧的区域", "An old area");
  };
  const groupName = (id: string): string => {
    const group = product.vehicle_groups.find((entry) => entry.vehicle_group_id === id);
    return group ? displayName(group.name).text : tx("一个旧的车型组", "An old vehicle group");
  };
  const staleAreas = form.areaIds.filter((id) => !areaIds.includes(id));
  const staleGroups = form.groupIds.filter((id) => !groupIds.includes(id));
  /** 提交的是去掉了「已不在这个商品里」的那一份 */
  const effective = (value: AdjustForm): AdjustForm => ({ ...value, areaIds: value.areaIds.filter((id) => areaIds.includes(id)), groupIds: value.groupIds.filter((id) => groupIds.includes(id)) });
  const reading = readAdjustForm(effective(form), context);
  const problems = attempted ? reading.problems : [];
  const allProblems = [...problems, ...serverProblems];
  const errors = (...targets: string[]): string[] => allProblems.filter((problem) => targets.includes(problem.target)).map((problem) => problem.text.replace(/^[^：]*：/, ""));
  const bad = (...targets: string[]): true | undefined => (errors(...targets).length > 0 ? true : undefined);
  const change = (changes: Partial<AdjustForm>): void => {
    setForm({ ...form, ...changes });
    setServerProblems([]);
  };
  const locked = saving || readOnly;

  // ───── 试算 ─────
  const scope = { areaIds: form.areaMode === "some" ? form.areaIds : [], vehicleGroupIds: form.groupMode === "some" ? form.groupIds : [], directions: product.category === "airport_transfer" && form.direction !== "both" ? [form.direction] : [], packageHours: product.category === "charter" && form.packageMode === "some" ? form.packages : [] };
  const covered = active.filter((entry) => adjustRuleCoversPrice(scope, entry.rule));
  const priceLabel = (rule: PriceRule): string => {
    const extra = rule.direction !== null ? directionName(rule.direction, station) : rule.packageHours !== null ? tx(`${rule.packageHours} 小时`, `${rule.packageHours} h`) : null;
    return [shortName(rule.areaId === null ? tx("整个商品", "Whole product") : areaName(rule.areaId)), shortName(groupName(rule.vehicleGroupId)), extra].filter((part) => part !== null).join(" · ");
  };
  const trials: Trial[] = covered.slice(0, 20).map((entry) => ({ key: entry.body.id, label: priceLabel(entry.rule), base: basePrice(entry.rule.pricing, {}, entry.rule.packageHours) }));
  const chosen = trialKey === "custom" ? null : (trials.find((trial) => trial.key === trialKey) ?? trials[0] ?? null);
  const custom = readAmount(customBase, currency);
  const customAmount = chosen === null && customBase.trim() !== "" && custom.ok && custom.minor > 0 ? exactFromMinor(custom.minor) : null;
  const trialBase = chosen?.base ?? customAmount;

  const shownReading = readAdjustForm(effective(shown), context);
  const stepsReady = shownReading.steps.length === shown.steps.length && shown.steps.length > 0;
  const result = trialBase !== null && stepsReady ? applyAdjustRules(trialBase, [{ steps: shownReading.steps }], prices.rounding_unit) : null;
  const warning = shownReading.rule && shownReading.rule.status === "enabled" ? reachWarning(shownReading.rule, active.map((entry) => entry.rule)) : null;

  // ───── 节假日 ─────
  const holidayData = holidays.state.data;
  const knownCountries = holidayData?.countries.map((entry) => entry.country_code) ?? [];
  const homeCountry = product.city?.country_code ?? null;
  const countryOptions = [...new Set([...knownCountries, ...form.countries])];
  const matchedHolidays = (holidayData?.items ?? []).filter((item) => form.countries.includes(item.country_code) && item.date >= holidayStart && item.date <= holidayTo).sort((x, y) => x.date.localeCompare(y.date));
  const countryLabel = (code: string): string => countryName(code) ?? code;
  const weekdayName = (date: string): string => weekdayLabel(weekdayOf(date), lang);

  const chooseCycle = (cycle: CycleType): void => {
    if (cycle === "holidays" && form.countries.length === 0 && homeCountry !== null && knownCountries.includes(homeCountry)) return change({ cycle, countries: [homeCountry] });
    change({ cycle });
  };

  const addDate = (): void => {
    const date = tidyDate(dateText);
    if (dateText.trim() === "") return;
    if (date === null) return setDateNote(tx("这不是一个日期，请按 2026-10-08 的格式填写", "Not a date; use the format 2026-10-08"));
    if (form.dates.includes(date)) return setDateNote(tx(`${date} 已经在里面了`, `${date} is already in the list`));
    if (form.dates.length >= PRICE_LIMITS.maxAdjustDates) return setDateNote(tx(`最多 ${PRICE_LIMITS.maxAdjustDates} 个日期`, `At most ${PRICE_LIMITS.maxAdjustDates} dates`));
    change({ dates: [...form.dates, date].sort() });
    setDateText("");
    setDateNote("");
  };

  const changeStep = (index: number, changes: Partial<StepForm>): void => change({ steps: form.steps.map((step, at) => (at === index ? { ...step, ...changes } : step)) });
  const moveStep = (index: number, delta: -1 | 1): void => {
    const steps = [...form.steps];
    const to = index + delta;
    if (to < 0 || to >= steps.length) return;
    steps.splice(to, 0, ...steps.splice(index, 1));
    change({ steps });
    requestAnimationFrame(() => focusAnchor(`adjust-step-${to}-value`));
  };

  // ───── 保存 ─────
  const send = async (input: AdjustRuleInput): Promise<void> => {
    setSaving(true);
    setNotice(null);
    try {
      let saved: { version: number; adjust_rule: AdjustRuleBody };
      if (ruleId === null) {
        const payload = JSON.stringify(input);
        if (sent.current?.payload !== payload) sent.current = { payload, key: crypto.randomUUID() };
        saved = await createAdjustRule(token, product.id, frame.version, input, sent.current.key);
      } else saved = await updateAdjustRule(token, product.id, ruleId, frame.version, input);
      if (adjusts !== null) shared.setAdjusts({ ...adjusts, version: saved.version, items: ruleId === null ? [...adjusts.items, saved.adjust_rule] : adjusts.items.map((rule) => (rule.id === ruleId ? saved.adjust_rule : rule)) });
      frame.saved(saved.version);
      toast(ruleId === null ? tx(`已新建调价规则「${input.name}」`, `Created adjustment rule “${input.name}”`) : tx(`已保存「${input.name}」`, `Saved “${input.name}”`));
      setUnusual(null);
      void navigate(returnPath, { state: handoff !== null ? { selected: { from: handoff.from, to: handoff.to } } : { savedRule: saved.adjust_rule.id } });
    } catch (err) {
      setUnusual(null);
      if (handleAuthFailure(err)) return;
      const count = nonPositiveCount(err);
      if (count !== null) setNotice({ kind: "danger", title: tx("不能保存。", "Can't save."), text: tx(`按适用范围内的${count > 0 ? ` ${count} 条` : ""}价格算，调完不大于 0。请把下调改小、缩小适用范围，或先不勾「启用」。`, `By the ${count > 0 ? `${count} ` : ""}prices in scope, the result would be 0 or less. Make the decrease smaller, narrow the scope, or untick “Active” for now.`) });
      else if (resultTooLarge(err)) setNotice({ kind: "danger", title: tx("不能保存。", "Can't save."), text: tooLargeText() });
      else if (!(err instanceof ApiError)) setNotice({ kind: "danger", text: saveFailureText(err, tx("保存", "save"), true) });
      else if (err.code === "VALIDATION_FAILED") {
        const placed = serverIssues(err).flatMap((issue) => {
          const target = serverTarget(issue.path);
          return target === "" ? [] : [{ target, text: issue.reason === "AREA_NOT_IN_PRODUCT" ? tx("区域：有的区域已经不在这个商品里，请重新选", "Areas: some areas are no longer in this product; choose again") : issue.reason === "VEHICLE_GROUP_NOT_IN_PRODUCT" ? tx("车型组：有的车型组已经不在这个商品里，请重新选", "Vehicle groups: some vehicle groups are no longer in this product; choose again") : issue.message }];
        });
        if (placed.length > 0) {
          setServerProblems(placed);
          const first = placed[0];
          if (first) requestAnimationFrame(() => focusAnchor(first.target));
        } else setNotice({ kind: "danger", text: tx("提交的内容不符合要求，请检查后重试。", "The submission doesn't meet the requirements. Check it and try again.") });
      } else if (err.code === "VERSION_CONFLICT") setConflict(true);
      else if (err.code === "CONCURRENT_UPDATE") setNotice({ kind: "warning", text: tx("同时有其他人在修改相关的数据，这次没有保存成功。请再点一次保存。", "Someone else is changing related data at the same time, so this wasn't saved. Click Save again.") });
      else if (err.code === "PUBLISH_CHECK_FAILED") setNotice({ kind: "danger", title: tx("没有保存。", "Not saved."), text: tx("这个商品已上架，改成这样就不满足上架的条件了。", "This product is listed; this change would make it fail the listing checks.") });
      else if (err.status === 403) setNotice({ kind: "danger", text: productForbiddenText() });
      else if (err.status === 404) setGone(true);
      else setNotice({ kind: "danger", text: saveFailureText(err, tx("保存", "save"), true) });
    } finally {
      setSaving(false);
    }
  };

  const save = (): void => {
    if (saving || conflict || gone) return;
    setAttempted(true);
    setNotice(null);
    setServerProblems([]);
    const first = reading.problems[0];
    if (first || reading.input === null || reading.rule === null) {
      if (first) requestAnimationFrame(() => focusAnchor(first.target));
      return;
    }
    const rule = reading.rule;
    const activeRules = active.map((entry) => entry.rule);
    if (rule.status === "enabled") {
      const nonPositive = adjustRuleNonPositivePrices(rule, activeRules);
      const worst = nonPositive[0] === undefined ? undefined : active[nonPositive[0]];
      if (worst) {
        return setNotice({
          kind: "danger",
          title: tx("不能保存。", "Can't save."),
          text: tx(`按「${priceLabel(worst.rule)}」的价格 ${exactMoneyText(basePrice(worst.rule.pricing, {}, worst.rule.packageHours), currency)} 算，调完不大于 0${nonPositive.length > 1 ? `；另有 ${nonPositive.length - 1} 条价格也是这样` : ""}。请把下调改小、缩小适用范围，或先不勾「启用」。`, `By the price of “${priceLabel(worst.rule)}”, ${exactMoneyText(basePrice(worst.rule.pricing, {}, worst.rule.packageHours), currency)}, the result would be 0 or less${nonPositive.length > 1 ? `; ${nonPositive.length - 1} more prices too` : ""}. Make the decrease smaller, narrow the scope, or untick “Active” for now.`),
        });
      }
    }
    const candidates: { label: string; base: ExactAmount }[] = [...active.filter((entry) => adjustRuleCoversPrice(rule, entry.rule)).map((entry) => ({ label: tx(`「${priceLabel(entry.rule)}」的价格`, `the price of “${priceLabel(entry.rule)}”`), base: basePrice(entry.rule.pricing, {}, entry.rule.packageHours) })), ...(customAmount !== null ? [{ label: tx("试算里填的那个数", "the number entered in the trial"), base: customAmount }] : [])];
    const odd = candidates.find((candidate) => adjustRuleIsUnusual(rule, [candidate.base]));
    if (odd) {
      const after = applyAdjustSteps(odd.base, rule.steps).result;
      const up = compareExact(after, odd.base) > 0;
      const diff = applyAdjustRules(odd.base, [{ steps: rule.steps }], 1);
      const delta = diff.adjustMinor;
      return setUnusual({ label: odd.label, from: exactMoneyText(odd.base, currency), to: exactMoneyText(after, currency), change: delta === null ? "" : tx(`${up ? "上调" : "下调"}了约 ${moneyText(Math.abs(delta), currency)}`, `${up ? "up" : "down"} about ${moneyText(Math.abs(delta), currency)}`) });
    }
    void send(reading.input);
  };

  const cancel = (): void => {
    if (dirty) setLeaving(returnPath);
    else void navigate(returnPath, handoff !== null ? { state: { selected: { from: handoff.from, to: handoff.to } } } : {});
  };

  // ───── 读回来的话 ─────
  const gap = (what: string): ReactNode => <span className="adjust-meaning__gap">{tx(`（还没有填${what}）`, `(${what} not filled yet)`)}</span>;
  const sentence = (): ReactNode => {
    const value = effective(shown);
    const fromDate = value.from.trim() === "" ? null : tidyDate(value.from);
    const toDate = value.to.trim() === "" ? null : tidyDate(value.to);
    const when: ReactNode[] = [];
    if (value.cycle === "dates") when.push(value.dates.length > 0 ? cycleText({ type: "dates", dates: value.dates }) : gap(tx("日期", "dates")));
    else {
      when.push(travelText(fromDate, toDate), tx("，", ", "));
      if (value.cycle === "weekly") when.push(value.weekdays.length > 0 ? cycleText({ type: "weekly", weekdays: value.weekdays }) : gap(tx("周几", "weekdays")));
      else if (value.cycle === "holidays") when.push(value.countries.length > 0 ? cycleText({ type: "holidays", countries: value.countries }) : gap(tx("哪国的节假日", "which country’s holidays")));
      else when.push(tx("每天", "every day"));
    }
    const start = tidyTime(value.slotStart);
    const end = value.slotEnd.trim() === "24:00" ? "24:00" : tidyTime(value.slotEnd);
    const slot = value.slotMode === "all" ? tx("全天", "all day") : start !== null && end !== null ? slotText({ start, end }) : gap(tx("时段", "time window"));
    const whom: ReactNode[] = [value.areaMode === "all" ? tx("全部区域", "all areas") : value.areaIds.length > 0 ? value.areaIds.map(areaName).join(tx("、", ", ")) : gap(tx("区域", "areas")), tx("、", "; "), value.groupMode === "all" ? tx("全部车型组", "all vehicle groups") : value.groupIds.length > 0 ? value.groupIds.map(groupName).join(tx("、", ", ")) : gap(tx("车型组", "vehicle groups"))];
    if (product.category === "airport_transfer") whom.push(tx("、", "; "), tripDirectionsText(value.direction === "both" ? [] : [value.direction], station));
    if (product.category === "charter") whom.push(tx("、", "; "), value.packageMode === "all" ? tx("全部套餐", "all packages") : value.packages.length > 0 ? value.packages.map((hours) => tx(`${hours} 小时`, `${hours} h`)).join(tx("、", ", ")) : gap(tx("套餐", "packages")));
    if (lang === "en") {
      return (
        <>
          {when.map((part, index) => (
            <span key={`w${index}`}>{part}</span>
          ))}
          {", "}
          {slot}
          {"; "}
          {whom.map((part, index) => (
            <span key={`s${index}`}>{part}</span>
          ))}
          {": "}
          {SENTENCE_EN.base}
          {stepsReady
            ? shownReading.steps.map((step, index) => (
                <span key={index}>
                  {index > 0 && SENTENCE_EN.then}
                  <strong>{stepText(step, currency)}</strong>
                </span>
              ))
            : gap("how to adjust")}
          {"."}
        </>
      );
    }
    return (
      <>
        {when.map((part, index) => (
          <span key={`w${index}`}>{part}</span>
        ))}
        、{slot}；
        {whom.map((part, index) => (
          <span key={`s${index}`}>{part}</span>
        ))}
        ：在基础价上
        {stepsReady
          ? shownReading.steps.map((step, index) => (
              <span key={index}>
                {index > 0 && "，再"}
                <strong>{stepText(step, currency)}</strong>
              </span>
            ))
          : gap(tx("怎么调", "how to adjust"))}
        。
      </>
    );
  };

  const slotStart = tidyTime(form.slotStart);
  const slotEnd = form.slotEnd.trim() === "24:00" ? "24:00" : tidyTime(form.slotEnd);
  const cycleForReadback = form.cycle === "weekly" ? { type: "weekly" as const, weekdays: form.weekdays } : form.cycle === "dates" ? { type: "dates" as const, dates: form.dates } : form.cycle === "holidays" ? { type: "holidays" as const, countries: form.countries } : { type: "daily" as const };
  const slotLine = form.slotMode === "slot" && slotStart !== null && slotEnd !== null ? slotReadback(cycleForReadback, { start: slotStart, end: slotEnd }) : null;
  const cityName = product.city ? displayName(product.city.name).text : "";

  const input = (id: string, value: string, onChange: (value: string) => void, extra: { label: string; placeholder?: string; tidy?: (value: string) => string | null; mode?: "numeric" | "decimal" | "text"; mono?: boolean; describedBy?: string; maxLength?: number }) => (
    <input
      className={extra.mono === false ? "input" : "input input--mono"}
      id={id}
      type="text"
      inputMode={extra.mode ?? "numeric"}
      autoComplete="off"
      aria-label={extra.label}
      aria-invalid={bad(id)}
      aria-describedby={extra.describedBy}
      placeholder={extra.placeholder}
      maxLength={extra.maxLength}
      readOnly={saving}
      value={value}
      onChange={(event) => onChange(event.target.value)}
      onBlur={() => {
        const tidy = extra.tidy?.(value) ?? null;
        if (tidy !== null && tidy !== value) onChange(tidy);
      }}
    />
  );
  const modeRadios = <T extends string>(name: string, legend: string, value: T, options: readonly { value: T; label: string; hint?: string }[], onChange: (value: T) => void, stacked = false) => (
    <div className={stacked ? "choices choices--stacked" : "choices"} role="radiogroup" aria-label={legend}>
      {options.map((option) => (
        <label key={option.value} className="choice">
          <input type="radio" name={name} value={option.value} checked={option.value === value} disabled={saving || (option.value === "holidays" && holidayData !== null && countryOptions.length === 0)} onChange={() => onChange(option.value)} />
          <span className="choice__text">
            {option.label}
            {option.hint && <span className="choice__hint">{option.value === "holidays" && holidayData !== null && countryOptions.length === 0 ? tx("平台还没有登记节假日，暂时不能选。可以先用「指定日期」。", "The platform hasn't registered holidays yet, so they can't be chosen for now. You can use “Specific dates” instead.") : option.hint}</span>}
          </span>
        </label>
      ))}
    </div>
  );
  const checks = (id: string, legend: string, options: readonly { value: string; label: string; stale?: boolean; badge?: string }[], value: readonly string[], onChange: (value: string[]) => void) => (
    <div className="choices adjust-form__checks" id={id} role="group" aria-label={legend}>
      {options.map((option) => (
        <label key={option.value} className="choice">
          <input type="checkbox" checked={value.includes(option.value)} disabled={saving} onChange={(event) => onChange(event.target.checked ? [...value, option.value] : value.filter((entry) => entry !== option.value))} />
          <span className="choice__text">
            {option.label}
            {option.badge && <StatusBadge tone="neutral" label={option.badge} />}
          </span>
        </label>
      ))}
    </div>
  );
  const warn = (text: string): ReactNode => (
    <p className="adjust-warning">
      <Icon name="alert-triangle" />
      {text}
    </p>
  );

  const title = ruleId === null ? tx("新建调价规则", "New adjustment rule") : (source?.name ?? form.name);

  // ───── 最后一张卡片：两种角色都有 ─────
  const meaning = (
    <section className="card" aria-labelledby="adjust-meaning-title">
      <h4 className="card__title" id="adjust-meaning-title">
        {tx("这条规则的意思", "What this rule means")}
      </h4>
      <div aria-live="polite" className="adjust-meaning">
        <p className="adjust-meaning__sentence">{sentence()}</p>
        <div className="adjust-trial__pick">
          <label className="field__label" htmlFor="adjust-trial-price">
            {tx("用哪个价来算", "Price to calculate with")}
          </label>
          <select className="input select" id="adjust-trial-price" value={chosen?.key ?? "custom"} onChange={(event) => setTrialKey(event.target.value)}>
            {trials.map((trial) => {
              const entry = covered.find((candidate) => candidate.body.id === trial.key);
              return (
                <option key={trial.key} value={trial.key}>
                  {tx(`${trial.label}　${exactMoneyText(trial.base, currency)}${entry?.rule.pricing.model === "mileage_time" ? "（不超出起步时）" : ""}`, `${trial.label}  ${exactMoneyText(trial.base, currency)}${entry?.rule.pricing.model === "mileage_time" ? " (within the starting distance and time)" : ""}`)}
                </option>
              );
            })}
            <option value="custom">{tx("自己填一个数", "Enter a number")}</option>
          </select>
          {chosen === null && (
            <span className="affix">
              <input className="input input--mono" id="adjust-trial-base" type="text" inputMode="decimal" autoComplete="off" aria-label={tx("用来试算的基础价", "Base price for the trial")} aria-invalid={customBase.trim() !== "" && customAmount === null ? true : undefined} value={customBase} onChange={(event) => setCustomBase(event.target.value)} />
              <span className="affix__text">{currency}</span>
            </span>
          )}
        </div>
        {trialBase === null ? (
          <p className="adjust-trial__empty">{tx("填一个基础价，这里会一步一步算给你看。", "Enter a base price and the calculation is shown step by step here.")}</p>
        ) : result === null ? (
          <p className="adjust-trial__empty">{tx("把「怎么调」的每一步填好，这里会一步一步算给你看。", "Fill in each step under “How to adjust” and the calculation is shown step by step here.")}</p>
        ) : (
          <>
            <div className="adjust-trial__scroll" tabIndex={0} role="region" aria-label={tx("试算", "Trial")}>
              <table className="table adjust-trial">
                <thead>
                  <tr>
                    <th scope="col">
                      <span className="visually-hidden">{tx("步骤", "Step")}</span>
                    </th>
                    <th scope="col" className="adjust-trial__amount">
                      {tx("变化", "Change")}
                    </th>
                    <th scope="col" className="adjust-trial__amount">
                      {tx("算完是", "Result")}
                    </th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <th scope="row">{tx("基础价", "Base price")}</th>
                    <td />
                    <td className="adjust-trial__amount">{exactMoneyText(result.base, currency)}</td>
                  </tr>
                  {result.adjusts[0]?.steps.map((step, index) => (
                    <tr key={index}>
                      <th scope="row">{tx(`第 ${index + 1} 步　${stepText(step.step, currency)}`, `Step ${index + 1}  ${stepText(step.step, currency)}`)}</th>
                      <td className="adjust-trial__amount">{exactMoneyText(step.delta, currency, true).replace(`${currency} `, "")}</td>
                      <td className="adjust-trial__amount">
                        {exactMoneyText(step.after, currency)}
                        {!isWholeMinor(step.after) && <span className="adjust-trial__note">{tx("（还没取整）", "(not yet rounded)")}</span>}
                      </td>
                    </tr>
                  ))}
                  <tr className={result.finalMinor === null ? "adjust-trial__final adjust-trial__final--bad" : "adjust-trial__final"}>
                    <th scope="row">{prices.rounding_unit > 1 ? tx(`四舍五入、取整到 ${moneyText(prices.rounding_unit, currency)}`, `Rounded to ${moneyText(prices.rounding_unit, currency)}`) : tx("四舍五入", "Rounded to the nearest unit")}</th>
                    <td />
                    <td className="adjust-trial__amount">
                      {result.finalMinor === null ? (
                        <>
                          <Icon name="alert-circle" />
                          {tx("不大于 0", "0 or less")}
                        </>
                      ) : (
                        moneyText(result.finalMinor, currency)
                      )}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
            {result.finalMinor === null ? (
              <p className="adjust-trial__bad">{tx("按这个价算下来不大于 0，这样的规则保存不了。请把下调改小。", "With this price the result is 0 or less; such a rule can't be saved. Make the decrease smaller.")}</p>
            ) : (
              <p className="adjust-trial__summary">
                {tx(`这条规则单独生效时：${exactMoneyText(result.base, currency)} → ${moneyText(result.finalMinor, currency)}，${result.adjustMinor === 0 ? "和基础价一样" : `比基础价${(result.adjustMinor ?? 0) > 0 ? "高" : "低"} ${moneyText(Math.abs(result.adjustMinor ?? 0), currency)}`}。`, `With this rule alone: ${exactMoneyText(result.base, currency)} → ${moneyText(result.finalMinor, currency)}, ${result.adjustMinor === 0 ? "same as the base price" : `${moneyText(Math.abs(result.adjustMinor ?? 0), currency)} ${(result.adjustMinor ?? 0) > 0 ? "above" : "below"} the base price`}.`)}
                <br />
                {tx("同一天还命中别的调价规则的话，会接着往下算，最后才取整。", "If other adjustment rules match the same day, they continue from here, and rounding happens last.")}
              </p>
            )}
          </>
        )}
        {warning !== null && warn(warning)}
      </div>
    </section>
  );

  if (readOnly) {
    const value = effective(form);
    return (
      <div className="adjust-form">
        <div className="adjust-form__head">
          {back}
          <h3 className="adjust-form__title" ref={heading} tabIndex={-1}>
            {title}
          </h3>
        </div>
        <section className="card">
          <dl className="details">
            <dt>{tx("名称", "Name")}</dt>
            <dd>{form.name}</dd>
            <dt>{tx("启用", "Active")}</dt>
            <dd>{form.enabled ? tx("已启用", "Enabled") : tx("已停用", "Disabled")}</dd>
            <dt>{tx("出行日期", "Travel dates")}</dt>
            <dd>{reading.rule ? (reading.rule.cycle.type === "dates" ? cycleText(reading.rule.cycle) : travelText(reading.rule.travelFrom, reading.rule.travelTo)) : "—"}</dd>
            <dt>{tx("周期", "Cycle")}</dt>
            <dd>{reading.rule ? cycleText(reading.rule.cycle) : "—"}</dd>
            <dt>{tx("时段", "Time window")}</dt>
            <dd>{reading.rule ? slotText(reading.rule.timeSlot) : "—"}</dd>
            <dt>{tx("区域", "Areas")}</dt>
            <dd>{value.areaMode === "all" ? tx("全部区域", "All areas") : value.areaIds.map(areaName).join(tx("、", ", "))}</dd>
            <dt>{tx("车型组", "Vehicle groups")}</dt>
            <dd>{value.groupMode === "all" ? tx("全部车型组", "All vehicle groups") : value.groupIds.map(groupName).join(tx("、", ", "))}</dd>
            {product.category === "airport_transfer" && (
              <>
                <dt>{tx("方向", "Direction")}</dt>
                <dd>{tripDirectionsText(value.direction === "both" ? [] : [value.direction], station)}</dd>
              </>
            )}
            {product.category === "charter" && (
              <>
                <dt>{tx("套餐", "Packages")}</dt>
                <dd>{value.packageMode === "all" ? tx("全部套餐", "All packages") : value.packages.map((hours) => tx(`${hours} 小时`, `${hours} h`)).join(tx("、", ", "))}</dd>
              </>
            )}
            <dt>{tx("怎么调", "How to adjust")}</dt>
            <dd>
              {reading.steps.map((step, index) => (
                <span key={index} className="adjust-table__line">{tx(`第 ${index + 1} 步：${stepText(step, currency)}`, `Step ${index + 1}: ${stepText(step, currency)}`)}</span>
              ))}
            </dd>
          </dl>
        </section>
        {meaning}
        <div>
          <LinkButton to={listPath}>{tx("回到调价规则", "Back to adjustment rules")}</LinkButton>
        </div>
      </div>
    );
  }

  return (
    <form
      className="adjust-form"
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        save();
      }}
    >
      <div className="adjust-form__head">
        {back}
        <h3 className="adjust-form__title" ref={heading} tabIndex={-1}>
          {title}
        </h3>
      </div>
      <div role="alert" className="step__alerts">
        {allProblems.length > 0 && (
          <Alert kind="danger">
            <strong className="alert__title">{tx(`有 ${allProblems.length} 处需要修改`, `${allProblems.length} item(s) to fix`)}</strong>
            <span className="error-summary__list">
              {allProblems.map((problem, index) => (
                <button key={index} type="button" className="link error-summary__item" onClick={() => focusAnchor(problem.target)}>
                  {problem.text}
                </button>
              ))}
            </span>
          </Alert>
        )}
        {gone && (
          <Alert kind="danger">
            <span>{tx("找不到这条调价规则，它可能已被别人删除。", "This adjustment rule can't be found; someone may have deleted it.")}</span>
            <span className="alert__actions">
              <Link className="link" to={listPath}>
                {tx("回到调价规则", "Back to adjustment rules")}
              </Link>
            </span>
          </Alert>
        )}
        {conflict && (
          <Alert kind="warning">
            <strong className="alert__title">{tx("这个商品刚被别人修改过，你的修改还没有保存。", "Someone just changed this product; your changes aren’t saved yet.")}</strong>
            <span>{tx("点下面的按钮载入最新的内容，你在这里填的会留着。", "Click the button below to load the latest content; what you entered here is kept.")}</span>
            <span className="alert__actions">
              <Button
                size="sm"
                onClick={() => {
                  frame.refresh();
                  shared.reloadPrices();
                  shared.reloadAdjusts();
                  setConflict(false);
                  heading.current?.focus();
                }}
              >
                {tx("载入最新内容，保留我的修改", "Load latest content and keep my changes")}
              </Button>
            </span>
          </Alert>
        )}
        {notice && (
          <Alert kind={notice.kind}>
            {notice.title && <strong className="alert__title">{notice.title}</strong>}
            <span>{notice.text}</span>
          </Alert>
        )}
      </div>

      {handoff !== null && handoffNote && (
        <div className="adjust-form__handoff" role="status">
          <Alert kind="info">
            <span>{tx(`已按你在日历上选的填好了日期和适用范围（${[areaName(handoff.areaId), groupName(handoff.vehicleGroupId), handoff.direction !== null ? tripDirectionsText([handoff.direction], station).replace(/^只/, "") : handoff.packageHours !== null ? `${handoff.packageHours} 小时` : null].filter((part) => part !== null).join(" · ")}）。想对全部区域或车型组都调，把下面的「对哪些」改成「全部」。`, `Dates and scope were filled from your calendar selection (${[areaName(handoff.areaId), groupName(handoff.vehicleGroupId), handoff.direction !== null ? directionName(handoff.direction, station) : handoff.packageHours !== null ? `${handoff.packageHours} h` : null].filter((part) => part !== null).join(" · ")}). To adjust all areas or vehicle groups, change “Applies to” below to “All”.`)}</span>
            <span className="alert__actions">
              <Button variant="text" size="sm" onClick={() => setHandoffNote(false)}>
                {tx("知道了", "Got it")}
              </Button>
            </span>
          </Alert>
        </div>
      )}

      <section className="card" aria-labelledby="adjust-name-title">
        <h4 className="card__title" id="adjust-name-title">
          {tx("名称", "Name")}
        </h4>
        <div className="form">
          <div className="field">
            <label className="field__label" htmlFor="adjust-name">
              {tx("名称", "Name")}
              <span className="field__required" aria-hidden="true">
                {" *"}
              </span>
            </label>
            {input("adjust-name", form.name, (name) => change({ name }), { label: tx("名称", "Name"), mode: "text", mono: false, maxLength: PRICE_LIMITS.maxAdjustNameLength, describedBy: "adjust-name-hint" })}
            <FieldErrors id="adjust-name-error" errors={errors("adjust-name")} />
            <p className="field__hint" id="adjust-name-hint">
              {tx("给自己人看的名字，会显示在价格日历上。例如「国庆旺季」「周末夜间」。", "A name for your team, shown on the price calendar, e.g. “Golden Week peak” or “Weekend nights”.")}
            </p>
          </div>
          <div className="field">
            <label className="choice">
              <input type="checkbox" id="adjust-enabled" checked={form.enabled} disabled={saving} onChange={(event) => change({ enabled: event.target.checked })} />
              <span className="choice__text">
                {ruleId === null ? tx("保存后启用", "Enable after saving") : tx("启用这条规则", "Enable this rule")}
                <span className="choice__hint">{tx("不勾 = 先存着，不参与报价。", "Unticked = saved but not used for quotes.")}</span>
              </span>
            </label>
          </div>
        </div>
      </section>

      <section className="card" aria-labelledby="adjust-when-title">
        <h4 className="card__title" id="adjust-when-title">
          {tx("什么时候", "When")}
        </h4>
        <p className="step__intro">{tx(`下面三项同时满足的用车时间，才会被这条规则调价。都按${cityName}当地时间。`, `Only pickup times that meet all three conditions below are adjusted by this rule. All in ${cityName} local time.`)}</p>
        <div className="form">
          {form.cycle !== "dates" && (
            <fieldset className="field fieldset">
              <legend className="field__label">{tx("出行日期", "Travel dates")}</legend>
              <div className="range">
                <label className="range__cell">
                  <span className="range__label">{tx("从", "From")}</span>
                  {input("adjust-from", form.from, (from) => change({ from }), { label: tx("出行日期从", "Travel dates from"), placeholder: tx("不限", "Any"), tidy: tidyDate })}
                </label>
                <label className="range__cell">
                  <span className="range__label">{tx("到", "To")}</span>
                  {input("adjust-to", form.to, (to) => change({ to }), { label: tx("出行日期到", "Travel dates to"), placeholder: tx("一直有效", "No end"), tidy: tidyDate })}
                </label>
              </div>
              <FieldErrors id="adjust-travel-error" errors={errors("adjust-from", "adjust-to")} />
              <p className="field__hint">{tx("看的是用车日期，两头都算在内。「从」留空 = 不限开始；「到」留空 = 一直有效。", "Based on the pickup date, both ends inclusive. Empty “From” = no start limit; empty “To” = no end.")}</p>
            </fieldset>
          )}
          <fieldset className="field fieldset">
            <legend className="field__label">
              {tx("周期", "Cycle")}
              <span className="field__required" aria-hidden="true">
                {" *"}
              </span>
            </legend>
            {modeRadios("adjust-cycle", tx("周期", "Cycle"), form.cycle, lang === "en" ? CYCLES_EN : CYCLES, chooseCycle, true)}
            {form.cycle === "weekly" && (
              <div className="adjust-form__sub">
                <div className="weekdays" id="adjust-weekdays" role="group" aria-label={tx("每周的哪几天", "Which weekdays")}>
                  {WEEKDAY_NAMES.map((_, index) => {
                    const day = index + 1;
                    const on = form.weekdays.includes(day);
                    return (
                      <button key={day} type="button" className={on ? "weekdays__day weekdays__day--on" : "weekdays__day"} aria-pressed={on} disabled={saving} onClick={() => change({ weekdays: on ? form.weekdays.filter((entry) => entry !== day) : [...form.weekdays, day].sort((x, y) => x - y) })}>
                        {weekdayLabel(index + 1, lang)}
                      </button>
                    );
                  })}
                  <Button variant="text" size="sm" disabled={saving} onClick={() => change({ weekdays: [1, 2, 3, 4, 5] })}>
                    {tx("工作日", "Weekdays")}
                  </Button>
                  <Button variant="text" size="sm" disabled={saving} onClick={() => change({ weekdays: [6, 7] })}>
                    {tx("周末", "Weekends")}
                  </Button>
                </div>
                <FieldErrors id="adjust-weekdays-error" errors={errors("adjust-weekdays")} />
              </div>
            )}
            {form.cycle === "dates" && (
              <div className="adjust-form__sub">
                <div className="adjust-form__date-add">
                  <input
                    className="input input--mono"
                    id="adjust-date-add"
                    type="text"
                    inputMode="numeric"
                    autoComplete="off"
                    aria-label={tx("要添加的日期", "Date to add")}
                    aria-invalid={bad("adjust-date-add")}
                    aria-describedby="adjust-date-example adjust-date-note"
                    placeholder={tx("年-月-日", "YYYY-MM-DD")}
                    readOnly={saving}
                    value={dateText}
                    onChange={(event) => {
                      setDateText(event.target.value);
                      setDateNote("");
                    }}
                    onKeyDown={(event) => {
                      if (event.key !== "Enter") return;
                      event.preventDefault();
                      addDate();
                    }}
                  />
                  <Button disabled={saving || form.dates.length >= PRICE_LIMITS.maxAdjustDates} onClick={addDate}>
                    {tx("添加", "Add")}
                  </Button>
                </div>
                <p className="field__hint" id="adjust-date-example">
                  {tx("写成 2026-01-31 这样，一次加一天。", "Write it like 2026-01-31, one day at a time.")}
                </p>
                <p className="field__hint" id="adjust-date-note" role="status">
                  {dateNote}
                </p>
                <FieldErrors id="adjust-dates-error" errors={errors("adjust-date-add")} />
                {form.dates.length > 0 && (
                  <ul className="adjust-form__dates" aria-label={tx("已选的日期", "Chosen dates")}>
                    {form.dates.map((date) => (
                      <li key={date} className="tag price-packages__tag">
                        {`${date} ${weekdayName(date)}`}
                        <button type="button" className="price-packages__remove" aria-label={tx(`去掉 ${date}`, `Remove ${date}`)} disabled={saving} onClick={() => change({ dates: form.dates.filter((entry) => entry !== date) })}>
                          <Icon name="x" />
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )}
            {form.cycle === "holidays" && (
              <div className="adjust-form__sub">
                {holidayData === null ? (
                  holidays.state.status === "error" ? (
                    <p className="adjust-warning">
                      <Icon name="alert-triangle" />
                      {tx("节假日没有取到，请检查网络。", "Holidays couldn't be loaded. Check your network.")}
                      <Button variant="text" size="sm" onClick={holidays.reload}>
                        {tx("重试", "Try again")}
                      </Button>
                    </p>
                  ) : (
                    <Skeleton lines={["medium"]} />
                  )
                ) : (
                  <>
                    {homeCountry !== null && !knownCountries.includes(homeCountry) && warn(tx(`平台还没有登记${countryLabel(homeCountry)}的节假日，暂时不能按${countryLabel(homeCountry)}的节假日调价。可以先用「指定日期」，或联系平台运营。`, `The platform hasn't registered holidays for ${countryLabel(homeCountry)} yet, so you can't adjust by ${countryLabel(homeCountry)} holidays for now. Use “Specific dates”, or contact the platform team.`))}
                    {checks(
                      "adjust-countries",
                      tx("哪些国家的节假日", "Which countries’ holidays"),
                      countryOptions.map((code) => ({ value: code, label: tx(`${countryLabel(code)}的节假日`, `Holidays in ${countryLabel(code)}`), ...(knownCountries.includes(code) ? {} : { badge: tx("没有数据", "No data") }) })),
                      form.countries,
                      (countries) => change({ countries: countries.slice(0, PRICE_LIMITS.maxAdjustCountries) }),
                    )}
                    <FieldErrors id="adjust-countries-error" errors={errors("adjust-countries")} />
                    {form.countries.filter((code) => !knownCountries.includes(code)).map((code) => (
                      <p key={code} className="adjust-warning">
                        <Icon name="alert-triangle" />
                        {tx(`${countryLabel(code)}现在没有登记节假日，这一部分不会生效。`, `${countryLabel(code)} has no registered holidays now, so this part won’t apply.`)}
                      </p>
                    ))}
                    {form.countries.length > 0 &&
                      (matchedHolidays.length === 0 ? (
                        warn(tx("出行日期里没有平台登记的假日，这条规则不会生效。", "The travel dates contain no holidays registered by the platform, so this rule won’t apply."))
                      ) : (
                        <p className="adjust-form__preview">
                          {tx(
                            `${form.to.trim() === "" ? "今后 12 个月里" : "出行日期里"}有 ${matchedHolidays.length} 个假日：${matchedHolidays
                              .slice(0, 10)
                              .map((item) => `${item.date} ${weekdayName(item.date)} ${displayName(item.name).text}`)
                              .join(" · ")}${matchedHolidays.length > 10 ? ` 等 ${matchedHolidays.length} 个` : ""}`,
                            `${matchedHolidays.length} holidays ${form.to.trim() === "" ? "in the next 12 months" : "in the travel dates"}: ${matchedHolidays
                              .slice(0, 10)
                              .map((item) => `${item.date} ${weekdayName(item.date)} ${displayName(item.name).text}`)
                              .join(" · ")}${matchedHolidays.length > 10 ? ` and ${matchedHolidays.length - 10} more` : ""}`,
                          )}
                        </p>
                      ))}
                    <p className="field__hint">{tx("节假日以平台登记的为准；平台之后补登或改动，这条规则会跟着变。", "Holidays follow the platform’s register; if the platform adds or changes them later, this rule follows.")}</p>
                  </>
                )}
              </div>
            )}
          </fieldset>
          <fieldset className="field fieldset">
            <legend className="field__label">
              {tx("时段", "Time window")}
              <span className="field__required" aria-hidden="true">
                {" *"}
              </span>
            </legend>
            {modeRadios("adjust-slot", tx("时段", "Time window"), form.slotMode, [{ value: "all", label: tx("全天", "All day") }, { value: "slot", label: tx("指定时段", "Specific times") }] as const, (slotMode) => change({ slotMode }))}
            {form.slotMode === "slot" && (
              <div className="adjust-form__sub">
                <div className="range">
                  <label className="range__cell">
                    <span className="range__label">{tx("从", "From")}</span>
                    {input("adjust-slot-start", form.slotStart, (slotStart) => change({ slotStart }), { label: tx("时段从", "Time window from"), placeholder: "22:00", tidy: tidyTime })}
                  </label>
                  <label className="range__cell">
                    <span className="range__label">{tx("到", "To")}</span>
                    {input("adjust-slot-end", form.slotEnd, (slotEnd) => change({ slotEnd }), { label: tx("时段到", "Time window to"), placeholder: "06:00", tidy: (value) => (value.trim() === "24:00" ? "24:00" : tidyTime(value)) })}
                  </label>
                </div>
                <FieldErrors id="adjust-slot-error" errors={errors("adjust-slot-start", "adjust-slot-end")} />
                <p className="readback" aria-live="polite">
                  {slotLine}
                </p>
                <p className="field__hint">{tx("从开始的时间起算，到结束的时间之前为止：填 22:00 到 06:00，06:00 整用车的不算在内。（第 ② 步的服务时间是两头都算。）跨午夜的算在开始的那一天头上。", "From the start time up to, but not including, the end time: with 22:00 to 06:00, a 06:00 pickup isn’t included. (Service hours in step ② include both ends.) Windows crossing midnight belong to the day they start.")}</p>
              </div>
            )}
          </fieldset>
        </div>
      </section>

      <section className="card" aria-labelledby="adjust-whom-title">
        <h4 className="card__title" id="adjust-whom-title">
          {tx("对哪些", "Applies to")}
        </h4>
        <p className="step__intro">{tx("不选就是全部。以后这个商品新加的区域、车型组也算在「全部」里。", "Leave empty for all. Areas and vehicle groups added to this product later are included in “All”.")}</p>
        <div className="form">
          <fieldset className="field fieldset">
            <legend className="field__label">{tx("区域", "Areas")}</legend>
            {modeRadios("adjust-area-mode", tx("区域", "Areas"), form.areaMode, [{ value: "all", label: tx("全部区域", "All areas") }, { value: "some", label: tx("指定区域", "Specific areas") }] as const, (areaMode) => change({ areaMode }))}
            {form.areaMode === "some" && (
              <div className="adjust-form__sub">
                {checks("adjust-areas", tx("指定区域", "Specific areas"), [...product.areas.map((area) => ({ value: area.area_id, label: displayName(area.name).text })), ...staleAreas.map((id) => ({ value: id, label: areaName(id), badge: tx("已不在这个商品里", "No longer in this product") }))], form.areaIds, (ids) => change({ areaIds: ids }))}
                <FieldErrors id="adjust-areas-error" errors={errors("adjust-areas")} />
                {staleAreas.length > 0 && warn(tx(`有 ${staleAreas.length} 个已经不在这个商品里，保存时会一起去掉。`, `${staleAreas.length} are no longer in this product and will be removed when you save.`))}
              </div>
            )}
          </fieldset>
          <fieldset className="field fieldset">
            <legend className="field__label">{tx("车型组", "Vehicle groups")}</legend>
            {modeRadios("adjust-group-mode", tx("车型组", "Vehicle groups"), form.groupMode, [{ value: "all", label: tx("全部车型组", "All vehicle groups") }, { value: "some", label: tx("指定车型组", "Specific vehicle groups") }] as const, (groupMode) => change({ groupMode }))}
            {form.groupMode === "some" && (
              <div className="adjust-form__sub">
                {checks("adjust-groups", tx("指定车型组", "Specific vehicle groups"), [...product.vehicle_groups.map((group) => ({ value: group.vehicle_group_id, label: displayName(group.name).text })), ...staleGroups.map((id) => ({ value: id, label: groupName(id), badge: tx("已不在这个商品里", "No longer in this product") }))], form.groupIds, (ids) => change({ groupIds: ids }))}
                <FieldErrors id="adjust-groups-error" errors={errors("adjust-groups")} />
                {staleGroups.length > 0 && warn(tx(`有 ${staleGroups.length} 个已经不在这个商品里，保存时会一起去掉。`, `${staleGroups.length} are no longer in this product and will be removed when you save.`))}
              </div>
            )}
          </fieldset>
          {product.category === "airport_transfer" && (
            <fieldset className="field fieldset">
              <legend className="field__label">{tx("方向", "Direction")}</legend>
              {modeRadios("adjust-direction", tx("方向", "Direction"), form.direction, [{ value: "both", label: station ? tx("接站和送站", "Station pickup and drop-off") : tx("接机和送机", "Airport pickup and drop-off") }, { value: "pickup", label: station ? tx("只接站", "Station pickup only") : tx("只接机", "Airport pickup only") }, { value: "dropoff", label: station ? tx("只送站", "Station drop-off only") : tx("只送机", "Airport drop-off only") }] as const, (direction) => change({ direction }))}
              <p className="field__hint">{tx("看的是客人这一单是接还是送，和价格规则里用的是「接送通用」还是单独的那一条无关。", "Based on whether this order is a pickup or a drop-off, regardless of whether the price rule is “both directions” or a separate one.")}</p>
            </fieldset>
          )}
          {product.category === "charter" && (
            <fieldset className="field fieldset">
              <legend className="field__label">{tx("套餐", "Packages")}</legend>
              {modeRadios("adjust-package-mode", tx("套餐", "Packages"), form.packageMode, [{ value: "all", label: tx("全部套餐", "All packages") }, { value: "some", label: tx("指定套餐", "Specific packages") }] as const, (packageMode) => change({ packageMode }))}
              {form.packageMode === "some" && (
                <div className="adjust-form__sub">
                  {checks("adjust-packages", tx("指定套餐", "Specific packages"), [...new Set([...packages, ...form.packages])].sort((x, y) => x - y).map((hours) => ({ value: String(hours), label: tx(`${hours} 小时`, `${hours} h`) })), form.packages.map(String), (values) => change({ packages: values.map(Number) }))}
                  <FieldErrors id="adjust-packages-error" errors={errors("adjust-packages")} />
                </div>
              )}
            </fieldset>
          )}
        </div>
      </section>

      <section className="card" aria-labelledby="adjust-steps-title">
        <h4 className="card__title" id="adjust-steps-title">
          {tx("怎么调", "How to adjust")}
          <span className="field__required" aria-hidden="true">
            {" *"}
          </span>
        </h4>
        <ol className="adjust-steps">
          {form.steps.map((step, index) => (
            <li key={index} className="adjust-steps__step">
              <span className="adjust-steps__label">{tx(`第 ${index + 1} 步`, `Step ${index + 1}`)}</span>
              <select className="input select" aria-label={tx(`第 ${index + 1} 步的方向`, `Direction of step ${index + 1}`)} value={step.up ? "up" : "down"} disabled={saving} onChange={(event) => changeStep(index, { up: event.target.value === "up" })}>
                <option value="up">{tx("上调", "Increase")}</option>
                <option value="down">{tx("下调", "Decrease")}</option>
              </select>
              <select className="input select" aria-label={tx(`第 ${index + 1} 步的方式`, `Method of step ${index + 1}`)} value={step.type} disabled={saving} onChange={(event) => changeStep(index, { type: event.target.value === "amount" ? "amount" : "percent", value: "" })}>
                <option value="percent">{tx("按比例", "By percentage")}</option>
                <option value="amount">{tx("按金额", "By amount")}</option>
              </select>
              <span className="affix">
                {input(`adjust-step-${index}-value`, step.value, (value) => changeStep(index, { value }), { label: tx(`第 ${index + 1} 步的数值`, `Value of step ${index + 1}`), mode: "decimal", describedBy: `adjust-step-${index}-error`, ...(step.type === "amount" ? { tidy: (raw: string) => tidyAmountDisplay(raw, currency) } : {}) })}
                <span className="affix__text">{step.type === "percent" ? "%" : currency}</span>
              </span>
              <span className="adjust-steps__tools">
                <IconButton icon="arrow-up" label={tx(`第 ${index + 1} 步上移`, `Move step ${index + 1} up`)} disabled={saving || index === 0} onClick={() => moveStep(index, -1)} />
                <IconButton icon="arrow-down" label={tx(`第 ${index + 1} 步下移`, `Move step ${index + 1} down`)} disabled={saving || index === form.steps.length - 1} onClick={() => moveStep(index, 1)} />
                <IconButton icon="x" label={form.steps.length === 1 ? tx("至少保留一步", "Keep at least one step") : tx(`删除第 ${index + 1} 步`, `Delete step ${index + 1}`)} disabled={saving || form.steps.length === 1} onClick={() => change({ steps: form.steps.filter((_, at) => at !== index) })} />
              </span>
              <span className="adjust-steps__errors">
                <FieldErrors id={`adjust-step-${index}-error`} errors={errors(`adjust-step-${index}-value`)} />
              </span>
            </li>
          ))}
        </ol>
        <div className="adjust-steps__add">
          <Button id="adjust-step-add" disabled={saving || form.steps.length >= PRICE_LIMITS.maxAdjustSteps} onClick={() => change({ steps: [...form.steps, { up: true, type: "percent", value: "" }] })}>
            <Icon name="plus" />
            {tx("加一步", "Add a step")}
          </Button>
          {form.steps.length >= PRICE_LIMITS.maxAdjustSteps && <span className="field__hint">{tx(`最多 ${PRICE_LIMITS.maxAdjustSteps} 步`, `At most ${PRICE_LIMITS.maxAdjustSteps} steps`)}</span>}
        </div>
        <p className="field__hint">{tx("几步从上到下依次算：后一步在前一步算完的结果上接着算。", "Steps apply top to bottom: each starts from the previous result.")}</p>
      </section>

      {meaning}

      <div className="form-bar step__bar">
        <span className="form-bar__note step__summary">{[dirty ? tx("有未保存的修改", "Unsaved changes") : "", published ? tx("已上架，保存后约 1 分钟生效", "Listed: takes effect about 1 minute after saving") : "", conflict ? tx("请先载入最新内容", "Load the latest content first") : "", gone ? tx("这条规则已经不存在", "This rule no longer exists") : ""].filter((part) => part !== "").join(" · ")}</span>
        <Button variant="text" disabled={saving} onClick={cancel}>
          {tx("取消", "Cancel")}
        </Button>
        <Button variant="primary" type="submit" disabled={conflict || gone || locked} loading={saving && unusual === null} loadingText={tx("保存中…", "Saving…")}>
          {tx("保存", "Save")}
        </Button>
      </div>

      <Dialog
        open={unusual !== null}
        title={tx("这条规则调得很多，确认保存？", "This rule adjusts a lot. Save anyway?")}
        busy={saving}
        onClose={() => setUnusual(null)}
        footer={
          <>
            <Button variant="text" data-autofocus disabled={saving} onClick={() => setUnusual(null)}>
              {tx("回去检查", "Go back and check")}
            </Button>
            <Button variant="primary" loading={saving} loadingText={tx("保存中…", "Saving…")} onClick={() => reading.input && void send(reading.input)}>
              {tx("确认保存", "Save anyway")}
            </Button>
          </>
        }
      >
        {unusual && (
          <p>
            {tx(`按${unusual.label}算，${unusual.from} 会变成 `, `By ${unusual.label}, ${unusual.from} becomes `)}
            <strong>{unusual.to}</strong>
            {unusual.change === "" ? "" : tx(`（${unusual.change}）`, ` (${unusual.change})`)}
            {tx("。如果是多敲了一个 0，请回去改。", ". If you typed an extra 0, go back and fix it.")}
          </p>
        )}
      </Dialog>
      <Dialog
        open={leaving !== null}
        title={tx("这条调价规则有未保存的修改", "This adjustment rule has unsaved changes")}
        onClose={() => {
          // 留下：被拦下的那次点击记下的换步没有发生
          clearStepChange();
          setLeaving(null);
        }}
        footer={
          <>
            <Button variant="text" data-autofocus onClick={() => {
                clearStepChange();
                setLeaving(null);
              }}>
              {tx("继续编辑", "Keep editing")}
            </Button>
            <Button
              variant="secondary"
              className="button--danger-text"
              onClick={(event) => {
                const to = leaving;
                setLeaving(null);
                setInitial(JSON.stringify(form));
                if (to === null) return;
                markStepChange(inputSourceOf(event), to);
                requestAnimationFrame(() => void navigate(to));
              }}
            >
              {tx("不保存，离开", "Leave without saving")}
            </Button>
          </>
        }
      >
        <p>{tx("离开后，这里填的内容不会保留。", "If you leave, what you entered here isn’t kept.")}</p>
      </Dialog>
    </form>
  );
}
