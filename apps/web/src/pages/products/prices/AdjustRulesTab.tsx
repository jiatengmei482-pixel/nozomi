/**
 * 「调价规则」页签的列表（docs/design/pages/tenant-prices.md 5.1、5.2、5.7、5.8）。
 * 顺序就是先后：只靠「上移」「下移」，动过以后要点「保存顺序」；启用 / 停用、删除立即生效。
 */
import { useConsoleLang } from "../../../lib/console-lang-context.tsx";
import { documentConsoleLang, zhEn } from "../../../lib/console-lang.ts";
import { adjustRuleCoversPrice, adjustRuleIsUnusual, applyAdjustRules, applyAdjustSteps, basePrice, compareExact } from "@nozomi/domain";
import { type KeyboardEvent, type ReactNode, useEffect, useMemo, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router";
import { ApiError } from "../../../api/client.ts";
import { type AdjustRuleBody, deleteAdjustRule, saveAdjustRuleOrder, setAdjustRuleStatus } from "../../../api/prices.ts";
import { usePortalSession } from "../../../auth/PortalSession.tsx";
import { Alert, type AlertKind } from "../../../components/Alert.tsx";
import { Button, IconButton, LinkButton } from "../../../components/Button.tsx";
import { Dialog } from "../../../components/Dialog.tsx";
import { Dropdown } from "../../../components/Dropdown.tsx";
import { Icon } from "../../../components/Icon.tsx";
import { StateBlock } from "../../../components/States.tsx";
import type { LoadState } from "../../../lib/use-load.ts";
import { StepLoadState } from "../StepLoadState.tsx";
import { StatusBadge } from "../../../components/StatusBadge.tsx";
import { useToast } from "../../../components/Toast.tsx";
import { cycleText, exactMoneyText, firstAndCount, reachWarning, ruleFromBody, slotText, stepsText, travelText, tripDirectionsText } from "../../../lib/adjust-form.ts";
import { displayName } from "../../../lib/master-display.ts";
import { type PriceContext, activePriceRules, directionName, isStationPlace } from "../../../lib/price-form.ts";
import { moneyText } from "../../../lib/product-display.ts";
import { productForbiddenText, saveFailureText, serverIssues } from "../../../lib/product-failure.ts";
import { useLeaveGuard } from "../../../lib/use-leave-guard.ts";
import { focusAnchor } from "../frame.ts";
import { type InputSource, clearStepChange, inputSourceOf, markStepChange } from "../step-title.tsx";
import type { PricesShared } from "./PricesStep.tsx";

interface ListNotice {
  kind: AlertKind;
  title?: string;
  text: string;
  action?: ReactNode;
}

type Confirm = { kind: "toggle"; rule: AdjustRuleBody; action: "enable" | "disable" } | { kind: "unusual"; rule: AdjustRuleBody; label: string; from: string; to: string; change: string } | { kind: "delete"; rule: AdjustRuleBody };

const linkId = (id: string): string => `adjust-rule-${id}`;

/** 后端说「调完不大于 0」：返回有几条价格；不是这个原因返回 null。 */
export function nonPositiveCount(err: unknown): number | null {
  if (!(err instanceof ApiError)) return null;
  const issue = serverIssues(err).find((entry) => entry.reason === "ADJUST_RESULT_NOT_POSITIVE");
  if (!issue && err.code !== "ADJUST_RESULT_NOT_POSITIVE") return null;
  const count = issue?.detail["count"] ?? err.details["count"];
  return typeof count === "number" ? count : 0;
}

/** 后端说「调完超过了结算价的上限」：是返回 true。 */
export function resultTooLarge(err: unknown): boolean {
  return err instanceof ApiError && (err.code === "ADJUST_RESULT_TOO_LARGE" || serverIssues(err).some((entry) => entry.reason === "ADJUST_RESULT_TOO_LARGE"));
}
export const tooLargeText = (): string => (documentConsoleLang() === "en" ? "By the prices in scope, the result would exceed the settlement price limit. Check for extra zeros." : "按适用范围内的价格算，调完超过了结算价的上限。请检查是不是多打了几个零。");

export function AdjustRulesTab({ shared, loadStatus }: { shared: PricesShared; loadStatus: LoadState<unknown>["status"] }) {
  const lang = useConsoleLang();
  const tx = (zh: string, en: string): string => zhEn(lang, zh, en);
  const { frame, product, prices, adjusts } = shared;
  const { step: productPath, price: pricePath } = frame.source.paths;
  const { token, handleAuthFailure } = usePortalSession();
  const toast = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const readOnly = frame.readOnly;
  /** 运营后台只读查看：说明文字不对供应商说「你」，不教怎么填（M1-13） */
  const onPlatform = frame.source.portal === "platform";
  const published = product.status === "published";
  const station = isStationPlace(product.poi?.type);
  const currency = prices.currency;
  const [order, setOrder] = useState<string[] | null>(null);
  const [showEnded, setShowEnded] = useState(false);
  const [notice, setNotice] = useState<ListNotice | null>(null);
  const [confirm, setConfirm] = useState<Confirm | null>(null);
  const [working, setWorking] = useState<"order" | "confirm" | string | null>(null);
  const [leaving, setLeaving] = useState<string | null>(null);
  const [announce, setAnnounce] = useState("");
  const savedId = typeof (location.state as { savedRule?: unknown } | null)?.savedRule === "string" ? (location.state as { savedRule: string }).savedRule : null;
  const [highlight, setHighlight] = useState<string | null>(savedId);

  const items = adjusts?.items ?? [];
  const loaded = adjusts !== null;
  const live = useMemo(() => items.filter((rule) => !rule.ended), [items]);
  const ended = useMemo(() => items.filter((rule) => rule.ended), [items]);
  const liveIds = live.map((rule) => rule.id).join(",");
  const ordered = useMemo(() => {
    if (order === null || [...order].sort().join(",") !== live.map((rule) => rule.id).sort().join(",")) return live;
    return order.flatMap((id) => live.filter((rule) => rule.id === id));
  }, [order, live]);
  const moved = ordered.map((rule) => rule.id).join(",") !== liveIds;
  const context: PriceContext = { category: product.category, currency, today: prices.today, station };
  const active = useMemo(() => activePriceRules(prices.items, context).map((entry) => entry.rule), [prices.items, prices.today, currency]);

  useLeaveGuard(moved && working === null, setLeaving);

  // 刚新建 / 保存完回来：把那一行标出来 2 秒，焦点落到它的名称上
  useEffect(() => {
    if (savedId === null || !loaded) return;
    focusAnchor(linkId(savedId));
    const timer = setTimeout(() => setHighlight(null), 2000);
    return () => clearTimeout(timer);
  }, [savedId, loaded]);

  const areaName = (id: string): string => {
    const area = product.areas.find((entry) => entry.area_id === id);
    return area ? displayName(area.name).text : tx("已不在这个商品里的区域", "Area no longer in this product");
  };
  const groupName = (id: string): string => {
    const group = product.vehicle_groups.find((entry) => entry.vehicle_group_id === id);
    return group ? displayName(group.name).text : tx("已不在这个商品里的车型组", "Vehicle group no longer in this product");
  };

  /** 去价格日历：月份是这条规则开始的那个月（已经开始的去本月），组合是它适用的第一个。 */
  const calendarLink = (rule: AdjustRuleBody): string => {
    const start = rule.cycle.type === "dates" ? ([...rule.cycle.dates].sort().find((date) => date >= prices.today) ?? null) : rule.travel_from;
    const query = new URLSearchParams();
    const area = rule.area_ids.find((id) => product.areas.some((entry) => entry.area_id === id));
    const group = rule.vehicle_group_ids.find((id) => product.vehicle_groups.some((entry) => entry.vehicle_group_id === id));
    if (area !== undefined || group !== undefined) {
      query.set("area", area ?? product.areas[0]?.area_id ?? "");
      query.set("vg", group ?? product.vehicle_groups[0]?.vehicle_group_id ?? "");
    }
    if (rule.directions.length === 1 && rule.directions[0] === "dropoff") query.set("dir", "dropoff");
    if (rule.package_hours[0] !== undefined) query.set("pkg", String(rule.package_hours[0]));
    if (rule.time_slot !== null) query.set("time", rule.time_slot.start);
    if (start !== null && start.slice(0, 7) > prices.today.slice(0, 7)) query.set("month", start.slice(0, 7));
    const search = query.toString();
    return `${pricePath(product.id, "calendar")}${search === "" ? "" : `?${search}`}`;
  };

  const failed = (err: unknown, what: string, rule?: AdjustRuleBody): void => {
    if (handleAuthFailure(err)) return;
    const count = nonPositiveCount(err);
    if (count !== null && rule) {
      return setNotice({
        kind: "danger",
        title: tx("没有启用。", "Not enabled."),
        text: count > 0 ? tx(`按现在的价格算，这条规则有 ${count} 条价格调完不大于 0。请先改这条规则。`, `By current prices, ${count} prices would be 0 or less after this rule. Change the rule first.`) : tx("按现在的价格算，这条规则有价格调完不大于 0。请先改这条规则。", "By current prices, some prices would be 0 or less after this rule. Change the rule first."),
        action: (
          <Link className="link" to={pricePath(product.id, "adjust", `/${rule.id}`)}>
            {tx("去修改", "Edit it")}
          </Link>
        ),
      });
    }
    if (resultTooLarge(err)) return setNotice({ kind: "danger", title: lang === "en" ? `${what}.` : `${what}。`, text: tooLargeText() });
    if (err instanceof ApiError && err.code === "VERSION_CONFLICT") {
      frame.refresh();
      shared.reloadAdjusts();
      return setNotice({ kind: "warning", title: tx(`这个商品刚被别人修改过，${what}。`, `Someone just changed this product. ${what}.`), text: tx("已经载入最新的内容，请再试一次。", "The latest content has been loaded; please try again.") });
    }
    if (err instanceof ApiError && err.code === "CONCURRENT_UPDATE") return setNotice({ kind: "warning", text: tx(`同时有其他人在修改相关的数据，${what}。请再试一次。`, `Someone else is changing related data at the same time. ${what}. Please try again.`) });
    if (err instanceof ApiError && err.code === "PUBLISH_CHECK_FAILED") return setNotice({ kind: "danger", title: lang === "en" ? `${what}.` : `${what}。`, text: tx("这个商品已上架，改成这样就不满足上架的条件了。", "This product is listed; this change would make it fail the listing checks.") });
    if (err instanceof ApiError && err.status === 403) return setNotice({ kind: "danger", text: productForbiddenText() });
    if (err instanceof ApiError && err.status === 404) {
      shared.reloadAdjusts();
      return setNotice({ kind: "warning", title: tx("找不到这条调价规则，它可能已被别人删除。", "This adjustment rule can't be found; someone may have deleted it."), text: tx("已经载入最新的列表。", "The latest list has been loaded.") });
    }
    setNotice({ kind: "danger", text: saveFailureText(err, what.replace(/^(顺序)?没有/, "")) });
  };

  const toggle = async (rule: AdjustRuleBody, action: "enable" | "disable", viaConfirm: boolean): Promise<void> => {
    if (working !== null || adjusts === null) return;
    setWorking(viaConfirm ? "confirm" : rule.id);
    setNotice(null);
    try {
      const result = await setAdjustRuleStatus(token, product.id, rule.id, action);
      shared.setAdjusts({ ...adjusts, version: result.version, items: adjusts.items.map((entry) => (entry.id === rule.id ? result.adjust_rule : entry)) });
      frame.saved(result.version);
      toast(action === "enable" ? tx(`已启用「${rule.name}」`, `Enabled “${rule.name}”`) : tx(`已停用「${rule.name}」`, `Disabled “${rule.name}”`));
      setConfirm(null);
    } catch (err) {
      setConfirm(null);
      failed(err, action === "enable" ? tx("没有启用", "Not enabled") : tx("没有停用", "Not disabled"), rule);
    } finally {
      setWorking(null);
    }
  };

  const requestToggle = (rule: AdjustRuleBody): void => {
    const action = rule.status === "enabled" ? "disable" : "enable";
    if (action === "enable") {
      const domainRule = ruleFromBody(rule);
      const price = active.find((entry) => adjustRuleCoversPrice(domainRule, entry) && adjustRuleIsUnusual(domainRule, [basePrice(entry.pricing, {}, entry.packageHours)]));
      if (price) {
        const base = basePrice(price.pricing, {}, price.packageHours);
        const after = applyAdjustSteps(base, rule.steps).result;
        // 差额用同一个函数取整后的数（只为了把话说完整）
        const delta = applyAdjustRules(base, [{ steps: rule.steps }], 1).adjustMinor;
        const variant = price.direction !== null ? directionName(price.direction, station) : price.packageHours !== null ? tx(`${price.packageHours} 小时`, `${price.packageHours} h`) : null;
        return setConfirm({
          kind: "unusual",
          rule,
          label: [price.areaId === null ? tx("整个商品", "Whole product") : areaName(price.areaId), groupName(price.vehicleGroupId), variant].filter((part) => part !== null).join(" · "),
          from: exactMoneyText(base, currency),
          to: exactMoneyText(after, currency),
          change: delta === null ? "" : tx(`${compareExact(after, base) > 0 ? "上调" : "下调"}了约 ${moneyText(Math.abs(delta), currency)}`, `${compareExact(after, base) > 0 ? "up" : "down"} about ${moneyText(Math.abs(delta), currency)}`),
        });
      }
    }
    if (published) return setConfirm({ kind: "toggle", rule, action });
    void toggle(rule, action, false);
  };

  const remove = async (rule: AdjustRuleBody): Promise<void> => {
    if (working !== null || adjusts === null) return;
    setWorking("confirm");
    setNotice(null);
    try {
      const result = await deleteAdjustRule(token, product.id, rule.id, frame.version);
      const index = ordered.findIndex((entry) => entry.id === rule.id);
      const nextFocus = ordered[index + 1]?.id ?? null;
      shared.setAdjusts({ ...adjusts, version: result.version, items: adjusts.items.filter((entry) => entry.id !== rule.id) });
      if (order !== null) setOrder(order.filter((id) => id !== rule.id));
      frame.saved(result.version);
      toast(tx(`已删除调价规则「${rule.name}」`, `Deleted adjustment rule “${rule.name}”`));
      setConfirm(null);
      requestAnimationFrame(() => focusAnchor(nextFocus !== null ? linkId(nextFocus) : "adjust-new"));
    } catch (err) {
      setConfirm(null);
      failed(err, tx("没有删除", "Not deleted"), rule);
    } finally {
      setWorking(null);
    }
  };

  const move = (rule: AdjustRuleBody, delta: -1 | 1): void => {
    const ids = ordered.map((entry) => entry.id);
    const from = ids.indexOf(rule.id);
    const to = from + delta;
    if (from < 0 || to < 0 || to >= ids.length) return;
    ids.splice(to, 0, ...ids.splice(from, 1));
    setOrder(ids);
    setAnnounce(tx(`${rule.name} 现在排第 ${to + 1}，共 ${ids.length} 条`, `${rule.name} is now number ${to + 1} of ${ids.length}`));
    requestAnimationFrame(() => {
      const button = document.getElementById(`adjust-move-${delta === -1 ? "up" : "down"}-${rule.id}`);
      if (button instanceof HTMLButtonElement && !button.disabled) button.focus();
      else focusAnchor(`adjust-move-${delta === -1 ? "down" : "up"}-${rule.id}`);
    });
  };

  /** `input`：点「保存并继续」的那一下是鼠标还是键盘；保存后换到别的步骤时，标题的聚焦框按它画 */
  const saveOrder = async (then: string | null, input?: InputSource): Promise<void> => {
    if (working !== null || adjusts === null) return;
    setWorking("order");
    setNotice(null);
    // 接口要的是全部规则：已结束的不参与排序，留在原来的位置
    const queue = ordered.map((rule) => rule.id);
    const ids = adjusts.items.map((rule) => (rule.ended ? rule.id : (queue.shift() ?? rule.id)));
    try {
      const result = await saveAdjustRuleOrder(token, product.id, frame.version, ids);
      shared.setAdjusts(result);
      setOrder(null);
      frame.saved(result.version);
      toast(tx("已保存顺序", "Order saved"));
      if (then !== null) {
        if (input !== undefined) markStepChange(input, then);
        void navigate(then);
      }
    } catch (err) {
      const mismatch = err instanceof ApiError && (err.code === "IDS_MISMATCH" || serverIssues(err).some((issue) => issue.reason === "IDS_MISMATCH"));
      if (mismatch) {
        setOrder(null);
        shared.reloadAdjusts();
        setNotice({ kind: "warning", title: tx("调价规则刚被别人改过，顺序没有保存。", "Someone just changed the adjustment rules, so the order wasn't saved."), text: tx("已经载入最新的列表，请重新排一下。", "The latest list has been loaded; please reorder.") });
      } else failed(err, tx("顺序没有保存", "Order not saved"));
    } finally {
      setWorking(null);
    }
  };

  const onRowKey = (event: KeyboardEvent<HTMLTableRowElement>, rule: AdjustRuleBody): void => {
    if (!event.altKey || readOnly || (event.key !== "ArrowUp" && event.key !== "ArrowDown")) return;
    event.preventDefault();
    move(rule, event.key === "ArrowUp" ? -1 : 1);
  };

  const intro = (
    <div className="adjust-intro">
      <p className="adjust-intro__text">
        {onPlatform ? tx("调价规则不是必须的。命中的日子会在基础价上再调一次。", "Adjustment rules are optional. On matching days, the base price is adjusted once more.") : tx("调价规则可以不设。设了以后，命中的日子会在基础价上再调一次。", "Adjustment rules are optional. Once set, the base price is adjusted once more on matching days.")}
        <br />
        {tx("同一天命中好几条时，从上到下依次算：后一条在前一条算完的结果上接着算。", "When several rules match the same day, they apply top to bottom: each starts from the previous result.")}
      </p>
      {!readOnly && loaded && items.length > 0 && (
        <LinkButton variant="primary" to={pricePath(product.id, "adjust", "/new")} id="adjust-new">
          <Icon name="plus" />
          {tx("新建调价规则", "New adjustment rule")}
        </LinkButton>
      )}
    </div>
  );

  if (!loaded) {
    return (
      <>
        {intro}
        <section className="card">
          <StepLoadState status={loadStatus} reload={shared.reloadAdjusts} lines={["long", "long", "long"]} />
        </section>
      </>
    );
  }

  const row = (rule: AdjustRuleBody, index: number | null): ReactNode => {
    const domainRule = ruleFromBody(rule);
    const areas = rule.area_ids.map(areaName);
    const groups = rule.vehicle_group_ids.map(groupName);
    const warning = rule.status === "enabled" && !rule.ended ? reachWarning(domainRule, active) : null;
    const busy = working !== null;
    const scope = product.category === "airport_transfer" ? tripDirectionsText(rule.directions, station) : product.category === "charter" ? (rule.package_hours.length === 0 ? tx("全部套餐", "All packages") : rule.package_hours.map((hours) => tx(`${hours} 小时`, `${hours} h`)).join("、")) : null;
    return (
      <tr key={rule.id} className={highlight === rule.id ? "adjust-table__row adjust-table__row--saved" : "adjust-table__row"} onKeyDown={(event) => index !== null && onRowKey(event, rule)}>
        <td className="adjust-table__order" data-label={tx("顺序", "Order")}>
          {index === null ? (
            "—"
          ) : (
            <>
              <span className="adjust-table__number">{index + 1}</span>
              {!readOnly && (
                <>
                  <IconButton icon="arrow-up" label={tx(`上移 ${rule.name}`, `Move up ${rule.name}`)} id={`adjust-move-up-${rule.id}`} disabled={busy || index === 0} onClick={() => move(rule, -1)} />
                  <IconButton icon="arrow-down" label={tx(`下移 ${rule.name}`, `Move down ${rule.name}`)} id={`adjust-move-down-${rule.id}`} disabled={busy || index === ordered.length - 1} onClick={() => move(rule, 1)} />
                </>
              )}
            </>
          )}
        </td>
        <th scope="row" className="adjust-table__name">
          <Link className="link" id={linkId(rule.id)} to={pricePath(product.id, "adjust", `/${rule.id}`)}>
            {rule.name}
          </Link>
          {rule.ended && <StatusBadge tone="neutral" label={tx("已结束", "Ended")} />}
          {warning !== null && (
            <span className="adjust-warning">
              <Icon name="alert-triangle" />
              {warning}
            </span>
          )}
        </th>
        <td data-label={tx("什么时候", "When")}>
          <span className="adjust-table__line">{rule.cycle.type === "dates" ? cycleText(rule.cycle) : travelText(rule.travel_from, rule.travel_to)}</span>
          <span className="adjust-table__line adjust-table__line--sub">{rule.cycle.type === "dates" ? slotText(rule.time_slot) : `${cycleText(rule.cycle)} · ${slotText(rule.time_slot)}`}</span>
        </td>
        <td data-label={tx("对哪些", "Applies to")}>
          <span className="adjust-table__line" title={[...areas, ...groups].join("、") || undefined}>{tx(`${areas.length === 0 ? "全部区域" : firstAndCount(areas)} · ${groups.length === 0 ? "全部车型组" : firstAndCount(groups)}`, `${areas.length === 0 ? "All areas" : firstAndCount(areas)} · ${groups.length === 0 ? "All vehicle groups" : firstAndCount(groups)}`)}</span>
          {scope !== null && <span className="adjust-table__line adjust-table__line--sub">{scope}</span>}
        </td>
        <td data-label={tx("怎么调", "How")}>
          {stepsText(rule.steps, currency).map((text, step) => (
            <span key={step} className="adjust-table__line">
              {text}
            </span>
          ))}
        </td>
        <td data-label={tx("启用", "Active")}>
          {readOnly ? (
            rule.status === "enabled" ? tx("已启用", "Enabled") : tx("已停用", "Disabled")
          ) : (
            <label className="switch">
              <input type="checkbox" role="switch" className="switch__input" checked={rule.status === "enabled"} disabled={busy} aria-label={tx(`启用 ${rule.name}`, `Enable ${rule.name}`)} onChange={() => requestToggle(rule)} />
              <span className="switch__track" aria-hidden="true" />
              <span className="switch__text">{rule.status === "enabled" ? tx("已启用", "Enabled") : tx("已停用", "Disabled")}</span>
            </label>
          )}
        </td>
        <td className="adjust-table__actions">
          <Link className="link" to={pricePath(product.id, "adjust", `/${rule.id}`)} aria-label={tx(`${readOnly ? "查看" : "编辑"} ${rule.name}`, `${readOnly ? "View" : "Edit"} ${rule.name}`)}>
            {readOnly ? tx("查看", "View") : tx("编辑", "Edit")}
          </Link>
          {!readOnly && (
            <Dropdown buttonClassName="icon-button" buttonContent={<Icon name="more" />} label={tx(`${rule.name} 的更多操作`, `More actions for ${rule.name}`)}>
              <Link role="menuitem" className="menu-item" to={calendarLink(rule)}>
                <span className="menu-item__text">{tx("在价格日历里看", "View in the price calendar")}</span>
              </Link>
              <Link role="menuitem" className="menu-item" to={pricePath(product.id, "adjust", "/new")} state={{ copyRule: rule.id }}>
                <span className="menu-item__text">{tx("复制一条", "Duplicate")}</span>
              </Link>
              <button type="button" role="menuitem" className="menu-item menu-item--danger" disabled={busy} onClick={() => setConfirm({ kind: "delete", rule })}>
                <span className="menu-item__text">{tx("删除", "Delete")}</span>
              </button>
            </Dropdown>
          )}
        </td>
      </tr>
    );
  };

  const noPrices = prices.items.length === 0;
  return (
    <>
      {intro}
      <div role="status" className="visually-hidden">
        {announce}
      </div>
      <div role="alert" className="step__alerts">
        {notice && (
          <Alert kind={notice.kind}>
            {notice.title && <strong className="alert__title">{notice.title}</strong>}
            <span>{notice.text}</span>
            {notice.action && <span className="alert__actions">{notice.action}</span>}
          </Alert>
        )}
      </div>
      {noPrices && <Alert kind="info">{tx("这个商品还没有价格。调价规则是在基础价上调的，先到「价格规则」页签把价格填上。", "This product has no prices yet. Adjustment rules adjust the base price, so fill in prices on the “Price rules” tab first.")}</Alert>}
      {moved && <Alert kind="info">{tx("顺序改了，还没有保存。", "The order changed and isn't saved yet.")}</Alert>}
      {items.length === 0 ? (
        <section className="card">
          <StateBlock
            tone="neutral"
            title={tx("还没有调价规则", "No adjustment rules yet")}
            description={onPlatform ? tx("这个商品没有调价规则，每天都按价格规则里的基础价报价。", "This product has no adjustment rules; every day is quoted at the base price from the price rules.") : tx("调价规则可以不设：不设的话，每天都按价格规则里的基础价报价。节假日、旺季、周末、夜里想调高或调低时再来建。", "Adjustment rules are optional: without them, every day is quoted at the base price from the price rules. Add them when you want to raise or lower prices for holidays, peak seasons, weekends or nights.")}
            action={
              readOnly ? undefined : (
                <>
                  <LinkButton variant="primary" to={pricePath(product.id, "adjust", "/new")} id="adjust-new">
                    {tx("新建调价规则", "New adjustment rule")}
                  </LinkButton>
                  {!noPrices && (
                    <LinkButton variant="text" to={pricePath(product.id, "calendar")}>
                      {tx("去价格日历上选日期", "Pick dates on the price calendar")}
                    </LinkButton>
                  )}
                </>
              )
            }
          />
        </section>
      ) : (
        <section className="card adjust-list" aria-label={tx("调价规则", "Adjustment rules")}>
          {ordered.length === 0 && !showEnded ? (
            <p className="adjust-list__none">{tx("现在没有生效或将要生效的调价规则。", "No adjustment rules are in effect or upcoming.")}</p>
          ) : (
            <div className="adjust-table__scroll" tabIndex={0} role="region" aria-label={tx("调价规则列表", "Adjustment rules")}>
              <table className="table adjust-table">
                <thead>
                  <tr>
                    <th scope="col">{tx("顺序", "Order")}</th>
                    <th scope="col">{tx("规则", "Rule")}</th>
                    <th scope="col">{tx("什么时候", "When")}</th>
                    <th scope="col">{tx("对哪些", "Applies to")}</th>
                    <th scope="col">{tx("怎么调", "How")}</th>
                    <th scope="col">{tx("启用", "Active")}</th>
                    <th scope="col">{tx("操作", "Actions")}</th>
                  </tr>
                </thead>
                <tbody>
                  {ordered.length === 0 && (
                    <tr>
                      <td colSpan={7}>{tx("现在没有生效或将要生效的调价规则。", "No adjustment rules are in effect or upcoming.")}</td>
                    </tr>
                  )}
                  {ordered.map((rule, index) => row(rule, index))}
                </tbody>
                {showEnded && ended.length > 0 && (
                  <tbody>
                    <tr>
                      <th scope="colgroup" colSpan={7} className="adjust-table__group">
                        {tx("已结束", "Ended")}
                      </th>
                    </tr>
                    {ended.map((rule) => row(rule, null))}
                  </tbody>
                )}
              </table>
            </div>
          )}
          {ended.length > 0 && (
            <label className="choice adjust-list__ended">
              <input type="checkbox" checked={showEnded} onChange={(event) => setShowEnded(event.target.checked)} />
              <span className="choice__text">{tx(`显示已结束的（${ended.length} 条）`, `Show ended (${ended.length})`)}</span>
            </label>
          )}
        </section>
      )}
      <div className="form-bar step__bar">
        <span className="form-bar__note step__summary">{moved ? tx("顺序有未保存的修改", "The order has unsaved changes") : published && !readOnly ? tx("已上架，启用、停用和删除约 1 分钟生效", "Listed: enabling, disabling and deleting take effect in about 1 minute") : ""}</span>
        {moved ? (
          <>
            <Button variant="secondary" disabled={working !== null} onClick={() => setOrder(null)}>
              {tx("还原顺序", "Restore order")}
            </Button>
            <Button variant="primary" loading={working === "order"} loadingText={tx("保存中…", "Saving…")} disabled={working !== null && working !== "order"} onClick={() => void saveOrder(null)}>
              {tx("保存顺序", "Save order")}
            </Button>
          </>
        ) : (
          <LinkButton variant="secondary" to={productPath(product.id, "inventory")}>
            {tx("下一步", "Next")}
          </LinkButton>
        )}
      </div>
      <Dialog
        open={confirm !== null}
        title={confirm === null ? "" : confirm.kind === "delete" ? tx(`删除调价规则「${confirm.rule.name}」？`, `Delete adjustment rule “${confirm.rule.name}”?`) : confirm.kind === "unusual" ? tx("这条规则调得很多，确认保存？", "This rule adjusts a lot. Save anyway?") : tx(`${confirm.action === "enable" ? "启用" : "停用"}「${confirm.rule.name}」？`, `${confirm.action === "enable" ? "Enable" : "Disable"} “${confirm.rule.name}”?`)}
        busy={working === "confirm"}
        onClose={() => setConfirm(null)}
        footer={
          confirm === null ? undefined : (
            <>
              <Button variant="text" data-autofocus disabled={working !== null} onClick={() => setConfirm(null)}>
                {confirm.kind === "unusual" ? tx("回去检查", "Go back and check") : tx("取消", "Cancel")}
              </Button>
              {confirm.kind === "delete" ? (
                <Button variant="danger" loading={working === "confirm"} loadingText={tx("删除中…", "Deleting…")} onClick={() => void remove(confirm.rule)}>
                  {tx("删除", "Delete")}
                </Button>
              ) : (
                <Button variant="primary" loading={working === "confirm"} loadingText={confirm.kind === "unusual" ? tx("保存中…", "Saving…") : confirm.action === "disable" ? tx("停用中…", "Disabling…") : tx("启用中…", "Enabling…")} onClick={() => void toggle(confirm.rule, confirm.kind === "toggle" ? confirm.action : "enable", true)}>
                  {confirm.kind === "unusual" ? tx("确认保存", "Save anyway") : confirm.action === "enable" ? tx("启用", "Enable") : tx("停用", "Disable")}
                </Button>
              )}
            </>
          )
        }
      >
        {confirm?.kind === "delete" && <p>{tx(`删除后不能恢复。${published ? "这个商品已上架，删除后大约 1 分钟生效。" : ""}只是暂时不用的话，可以停用。`, `Deleting can't be undone. ${published ? "This product is listed, so deleting takes effect in about 1 minute. " : ""}If you only want to stop using it for now, disable it.`)}</p>}
        {confirm?.kind === "toggle" && <p>{tx(`这个商品已上架，${confirm.action === "enable" ? "启用" : "停用"}后大约 1 分钟生效，之后的报价就会${confirm.action === "enable" ? "按这条规则调价" : "不再按这条规则调价"}。已经下的订单不受影响。`, `This product is listed. ${confirm.action === "enable" ? "Enabling" : "Disabling"} takes effect in about 1 minute; after that quotes ${confirm.action === "enable" ? "are adjusted by this rule" : "are no longer adjusted by this rule"}. Existing orders aren't affected.`)}</p>}
        {confirm?.kind === "unusual" && (
          <p>
            {tx(`按「${confirm.label}」的价格算，${confirm.from} 会变成 `, `By the prices of “${confirm.label}”, ${confirm.from} becomes `)}
            <strong>{confirm.to}</strong>
            {confirm.change === "" ? "" : tx(`（${confirm.change}）`, ` (${confirm.change})`)}
            {tx("。如果是多敲了一个 0，请回去改。", ". If you typed an extra 0, go back and fix it.")}
          </p>
        )}
      </Dialog>
      <Dialog
        open={leaving !== null}
        title={tx("顺序改了，还没有保存", "The order changed and isn't saved yet")}
        busy={working === "order"}
        onClose={() => {
          // 留下：被拦下的那次点击记下的换步没有发生
          clearStepChange();
          setLeaving(null);
        }}
        footer={
          <>
            <Button variant="text" data-autofocus disabled={working !== null} onClick={() => {
                clearStepChange();
                setLeaving(null);
              }}>
              {tx("继续编辑", "Keep editing")}
            </Button>
            <Button
              variant="secondary"
              className="button--danger-text"
              disabled={working !== null}
              onClick={(event) => {
                const to = leaving;
                setLeaving(null);
                setOrder(null);
                if (to === null) return;
                markStepChange(inputSourceOf(event), to);
                requestAnimationFrame(() => void navigate(to));
              }}
            >
              {tx("不保存", "Don't save")}
            </Button>
            <Button
              variant="primary"
              loading={working === "order"}
              loadingText={tx("保存中…", "Saving…")}
              onClick={(event) => {
                const to = leaving;
                setLeaving(null);
                // 被拦下的那次点击记下的换步作废：存好了由 saveOrder 按这次点击重新记；保存失败就不留记录（M6-11）
                clearStepChange();
                void saveOrder(to, inputSourceOf(event));
              }}
            >
              {tx("保存并继续", "Save and continue")}
            </Button>
          </>
        }
      >
        <p>{tx("要先保存吗？", "Save first?")}</p>
      </Dialog>
    </>
  );
}
