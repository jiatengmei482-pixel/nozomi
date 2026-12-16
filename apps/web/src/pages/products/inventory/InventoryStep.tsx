/**
 * ④ 库存（docs/design/pages/tenant-inventory.md 第 2–7 节）：库存模式、库存日历、改某一天、批量设置、导出。
 * 这一步没有「保存」：切换模式、改一天、批量设置各自确认、各自立即生效。每个动作都带商品的版本号。
 * 一天是什么状态用接口给的；能不能改、选中了哪些天、有没有被订单挡住问 @nozomi/domain。
 */
import { useConsoleLang } from "../../../lib/console-lang-context.tsx";
import { zhEn } from "../../../lib/console-lang.ts";
import { INVENTORY_LIMITS, INVENTORY_MODE_NAMES, type InventoryMode, addDays } from "@nozomi/domain";
import { type ReactNode, useEffect, useMemo, useRef, useState } from "react";
import { Link, useLocation, useSearchParams } from "react-router";
import { ApiError } from "../../../api/client.ts";
import { type Inventory, type InventoryDayBody, batchSetInventory, exportInventory, getInventory, setInventoryMode } from "../../../api/inventory.ts";
import type { Product } from "../../../api/products.ts";
import { usePortalSession } from "../../../auth/PortalSession.tsx";
import { Alert } from "../../../components/Alert.tsx";
import { Button, IconButton, LinkButton } from "../../../components/Button.tsx";
import { Dialog } from "../../../components/Dialog.tsx";
import { Dropdown } from "../../../components/Dropdown.tsx";
import { FieldErrors } from "../../../components/FormFields.tsx";
import { Icon, type IconName } from "../../../components/Icon.tsx";
import { MonthGrid, useDaySelection } from "../../../components/MonthGrid.tsx";
import { StepLoadState } from "../StepLoadState.tsx";
import { useToast } from "../../../components/Toast.tsx";
import { WEEKDAY_NAMES, weekdayLabel } from "../../../lib/adjust-form.ts";
import {
  type BatchForm,
  type BlockedDay,
  TOTAL_PROBLEM,
  type TotalChoice,
  batchDatesText,
  batchEffectText,
  batchIssueText,
  batchOverwriteText,
  blockedDayText,
  blockedDays,
  blockedFromDetails,
  choiceOf,
  inventoryCellView,
  lastSettableDate,
  occupancyText,
  occupiedText,
  readBatchForm,
  readTotal,
  unsetDates,
} from "../../../lib/inventory-form.ts";
import { displayName } from "../../../lib/master-display.ts";
import { addMonths, daysInRange, isMonth, monthDates, monthOf, monthTitle, sameDayIn, weekdayName } from "../../../lib/price-calendar.ts";
import { productForbiddenText, saveFailureText, serverIssues } from "../../../lib/product-failure.ts";
import { importPath, productPath } from "../../../lib/product-paths.ts";
import { tidyDate } from "../../../lib/time-input.ts";
import { useLoad } from "../../../lib/use-load.ts";
import { isNarrowScreen as isNarrow } from "../../../lib/use-scroll-to-today.ts";
import { focusAnchor } from "../frame.ts";
import type { ProductFrame } from "../frame.ts";
import { StepTitle, useStepTitleFocus } from "../step-title.tsx";
import { useDownload } from "./useDownload.tsx";

/** 只用来给第一次请求定月份（网址里没有月份时）；页面上的「今天」一律用接口给的。 */
const requestMonth = (): string => new Date().toISOString().slice(0, 7);
const CELL_ICONS: Readonly<Record<string, IconName | null>> = { unlimited: null, open: null, sold_out: "check-circle", closed: "minus", unset: "alert-triangle", beyond: null };
const count = (value: number): string => value.toLocaleString("en-US");

type Failure = { kind: "conflict" } | { kind: "blocked"; days: BlockedDay[] } | { kind: "issues"; issues: { path: string; reason: string }[] } | { kind: "text"; text: string };

const CLEAR_EN = { stop: "Stop sales", clear: "Clear", and: " and ", same: " have the same effect now: no orders on these days. The difference: ", stopMeans: " is your decision “not selling these days”, shown as “Stopped” with no more reminders; ", clearMeans: " means “not decided”, shown as “Not set” and highlighted in the warning color while limited. If unsure, use Stop sales." };

const SELECTED_EN = "Selected ";
const daysEn = (days: number): string => `, ${days} ${days === 1 ? "day" : "days"}`;

export function InventoryStep({ frame, product }: { frame: ProductFrame; product: Product }) {
  const lang = useConsoleLang();
  const tx = (zh: string, en: string): string => zhEn(lang, zh, en);
  const { token, handleAuthFailure } = usePortalSession();
  const toast = useToast();
  const location = useLocation();
  const [params, setParams] = useSearchParams();
  const readOnly = frame.readOnly;
  const published = product.status === "published";
  const cityName = product.city ? displayName(product.city.name).text : "";
  const heading = useRef<HTMLHeadingElement>(null);
  const marksFocus = frame.source.portal === "tenant";
  const focusTitle = useStepTitleFocus(marksFocus);
  const [tick, setTick] = useState(0);
  const wanted = params.get("month");
  const [fallbackMonth, setFallbackMonth] = useState(requestMonth);
  const month = wanted !== null && isMonth(wanted) ? wanted : fallbackMonth;
  const dates = useMemo(() => monthDates(month), [month]);
  const loaded = useLoad<Inventory>(`inventory:${product.id}:${month}:${tick}`, (session) => getInventory(session, product.id, { from: dates[0] as string, to: dates.at(-1) as string }));
  const data = loaded.state.data;
  const today = data?.today ?? null;
  const mode = data?.mode ?? null;
  const stale = loaded.state.status === "loading" && data !== null;
  const byDate = useMemo(() => new Map((data?.days ?? []).map((day) => [day.date, day])), [data]);
  const selection = useDaySelection(`${month}-01`);
  const download = useDownload();
  const [notice, setNotice] = useState<{ kind: "warning" | "danger"; text: string } | null>(null);
  const [modeDialog, setModeDialog] = useState<InventoryMode | null>(null);
  const [batch, setBatch] = useState<BatchForm | null>(null);
  const [exporting, setExporting] = useState(false);
  const [sheet, setSheet] = useState(false);

  // 换页时外壳会把焦点交给正文（<main>）；这里晚一帧再把焦点放到这一步的标题上，读屏读到的是标题。不滚动：手机上日历可能已经滚到今天
  useEffect(() => {
    const frameId = requestAnimationFrame(() => focusTitle(heading.current, undefined, { preventScroll: true }));
    return () => cancelAnimationFrame(frameId);
  }, []);
  // 月份：没写在网址里时看本月（城市当地的）；超出能看的范围换成本月
  const firstMonth = today === null ? null : addMonths(monthOf(today), -12);
  const lastMonth = today === null ? null : monthOf(lastSettableDate(today));
  useEffect(() => {
    if (today === null || firstMonth === null || lastMonth === null) return;
    if (wanted === null && monthOf(today) !== fallbackMonth) setFallbackMonth(monthOf(today));
    if (wanted !== null && (!isMonth(wanted) || wanted < firstMonth || wanted > lastMonth)) {
      const next = new URLSearchParams(params);
      next.delete("month");
      setParams(next, { replace: true });
      setFallbackMonth(monthOf(today));
    }
  }, [today, wanted, firstMonth, lastMonth, fallbackMonth, params, setParams]);
  const syncVersion = frame.syncVersion;
  const reportMode = frame.setInventoryMode;
  const loadedVersion = data?.version ?? null;
  useEffect(() => {
    if (loadedVersion !== null) syncVersion(loadedVersion);
    if (mode !== null) reportMode(mode);
  }, [loadedVersion, mode, syncVersion, reportMode]);
  // 导入完回来：翻到文件里最早的那一天所在的月份（地址里带着）
  const focusDate = (location.state as { inventoryDate?: unknown } | null)?.inventoryDate;
  useEffect(() => {
    if (typeof focusDate === "string" && today !== null && monthOf(focusDate) === month) selection.setFocusDay(focusDate);
    // 只在进来时看一次
  }, [focusDate, today]);

  const goMonth = (next: string, keepFocus = false): void => {
    if (firstMonth === null || lastMonth === null || next < firstMonth || next > lastMonth) return;
    const search = new URLSearchParams(params);
    if (today !== null && next === monthOf(today)) search.delete("month");
    else search.set("month", next);
    setParams(search, { replace: true });
    if (today !== null) setFallbackMonth(monthOf(today));
    selection.clear();
    selection.pick(null);
    const target = sameDayIn(next, selection.focusDay);
    selection.setFocusDay(target);
    if (keepFocus) requestAnimationFrame(() => document.getElementById(`inventory-day-${target}`)?.focus());
  };

  /** 一次修改成功：记下新的版本号，重新取这个月。 */
  const changed = (version: number, nextMode?: InventoryMode): void => {
    frame.saved(version);
    if (nextMode) frame.setInventoryMode(nextMode);
    setTick((current) => current + 1);
  };
  /** 修改被拒：把接口的应答分成页面要分别处理的几种。 */
  const failureOf = (err: unknown, action: string): Failure | null => {
    if (handleAuthFailure(err)) return null;
    if (!(err instanceof ApiError)) return { kind: "text", text: saveFailureText(err, action, true) };
    if (err.code === "VERSION_CONFLICT") {
      frame.refresh();
      setTick((current) => current + 1);
      setNotice({ kind: "warning", text: tx("这个商品刚被别人修改过，已经载入最新的库存。请核对后再点一次。", "Someone else just changed this product; the latest inventory has been loaded. Check it and click again.") });
      return { kind: "conflict" };
    }
    if (err.code === "INVENTORY_BELOW_OCCUPIED") return { kind: "blocked", days: blockedFromDetails(err.details) };
    if (err.code === "VALIDATION_FAILED") return { kind: "issues", issues: serverIssues(err).map((issue) => ({ path: issue.path, reason: issue.reason })) };
    if (err.code === "CONCURRENT_UPDATE") return { kind: "text", text: tx(`同时有其他人在修改，这次没有${action}成功。请再点一次。`, `Someone else was making changes at the same time, so this didn't go through. Click again.`) };
    if (err.code === "PUBLISH_CHECK_FAILED") return { kind: "text", text: tx("这个商品已上架，改成这样就不满足上架的条件了。", "This product is listed, and with this change it would no longer meet the listing conditions.") };
    if (err.status === 403) return { kind: "text", text: productForbiddenText() };
    if (err.status === 404) return { kind: "text", text: tx("找不到这个商品，它可能已被别人删除。", "This product was not found; someone may have deleted it.") };
    return { kind: "text", text: saveFailureText(err, action, true) };
  };

  const openBatch = (from: string, to: string): void => setBatch({ from, to, everyDay: true, weekdays: [], choice: null, value: "" });

  const intro = (
    <p className="price-info">{tx(`库存按${cityName}当地的用车日期算。一天一个数，不分时段，也不分车型组。`, `Inventory follows the local service date in ${cityName}. One number per day, not split by time or vehicle group.`)}</p>
  );
  const title = (
    <StepTitle ref={heading} enabled={marksFocus}>
      {tx("④ 库存", "④ Inventory")}
    </StepTitle>
  );
  const bar = (
    <div className="form-bar step__bar">
      <span className="form-bar__note step__summary">{published ? tx("已上架，改完大约 1 分钟生效", "Listed; changes take effect in about 1 minute") : ""}</span>
      <LinkButton variant="primary" to={productPath(product.id, "content")}>
        {tx("下一步", "Next")}
      </LinkButton>
    </div>
  );

  if (data === null || today === null || mode === null) {
    return (
      <div className="step">
        {title}
        {intro}
        <section className="card">
          <StepLoadState status={loaded.state.status} reload={loaded.reload} lines={["medium", "long", "control", "control", "control"]} />
        </section>
        {bar}
      </div>
    );
  }

  const last = lastSettableDate(today);
  const locked = (date: string): string | null => (date < today ? tx("已经过去，只能看", "Past days can only be viewed") : date > last ? tx("超出可以设库存的范围", "Beyond the range where inventory can be set") : null);
  const range = selection.range !== null && monthOf(selection.range.from) === month ? selection.range : null;
  const shownDate = selection.picked !== null && monthOf(selection.picked) === month ? selection.picked : monthOf(today) === month ? today : (dates[0] as string);
  const shownDay = byDate.get(shownDate) ?? null;
  const unset = mode === "limited" && !stale ? unsetDates(data.days, today) : [];
  const noneAhead = mode === "limited" && data.ahead.sellable_days === 0;
  const preset = mode === "unlimited" && data.ahead.last_set_date !== null;

  const cell = (date: string) => {
    const day = byDate.get(date) ?? null;
    if (day === null && date <= last) return { spoken: loaded.state.status === "error" ? tx("没有加载出来", "Couldn't load") : tx("加载中", "Loading"), content: <span className="calendar__price" aria-hidden="true"><span className="calendar__skeleton" /></span> };
    const past = date < today;
    const view = inventoryCellView(date > last ? null : day, past);
    const icon = past && view.kind === "unset" ? null : (CELL_ICONS[view.kind] ?? null);
    return {
      spoken: view.spoken,
      className: `stock-cell stock-cell--${view.kind}${past ? " stock-cell--past" : ""}`,
      content: (
        <>
          <span className="calendar__price stock-cell__main" aria-hidden="true">
            {icon && <Icon name={icon} />}
            {view.main}
          </span>
          <span className="calendar__rules stock-cell__sub" aria-hidden="true">
            {view.sub}
          </span>
        </>
      ),
    };
  };

  const saveDay = async (date: string, total: number | null): Promise<Failure | null> => {
    try {
      const result = await batchSetInventory(token, product.id, frame.version, { from: date, to: date, weekdays: [], total });
      changed(result.version);
      setNotice(null);
      toast(tx(`已保存 ${date.slice(5)} 的库存`, `Saved inventory for ${date.slice(5)}`));
      return null;
    } catch (err) {
      return failureOf(err, tx("保存", "Save")) ?? { kind: "text", text: "" };
    }
  };

  const panel = (headingId: string): ReactNode => <DayPanel key={`${shownDate}:${shownDay?.total ?? "x"}:${shownDay?.status ?? ""}`} headingId={headingId} date={shownDate} day={shownDay} mode={mode} today={today} last={last} readOnly={readOnly} onSave={saveDay} />;

  return (
    <div className="step">
      {title}
      {intro}
      <div role="alert" className="step__alerts">
        {notice && <Alert kind={notice.kind}>{notice.text}</Alert>}
        {download.notice}
      </div>
      <section className="card stock-mode" aria-labelledby="stock-mode-title">
        <h3 className="visually-hidden" id="stock-mode-title">
          {tx("库存模式", "Inventory mode")}
        </h3>
        <div className="stock-mode__text">
          <p className="stock-mode__now">
            {tx("现在是：", "Now: ")}<strong>{lang === "en" ? (mode === "unlimited" ? "Unlimited" : "Limited") : INVENTORY_MODE_NAMES[mode]}</strong>
          </p>
          <p className="stock-mode__effect">
            {mode === "unlimited" ? (
              tx(`每天接多少单都可以，不用设库存。${preset ? "下面日历里设的数现在不起作用，改成限量后才生效。" : ""}`, `Any number of orders per day; no inventory needed. ${preset ? "Numbers set in the calendar below have no effect now; they apply after switching to limited." : ""}`)
            ) : (
              <>
                {tx("每天最多接你设的单数。", "At most the number of orders you set per day. ")}<strong>{tx("没有设库存的日子卖不出去。", "Days without inventory can’t sell.")}</strong>
              </>
            )}
            {published && tx(" 已上架，改完大约 1 分钟生效。", " Listed; changes take effect in about 1 minute.")}
          </p>
        </div>
        {!readOnly && (
          <Button className="stock-mode__button" onClick={() => setModeDialog(mode === "unlimited" ? "limited" : "unlimited")}>
            {mode === "unlimited" ? tx("改成限量", "Switch to limited") : tx("改成不限量", "Switch to unlimited")}
          </Button>
        )}
      </section>
      {noneAhead ? (
        <div role="alert">
          <Alert kind="warning">
            <strong className="alert__title">{tx("从今天起没有一天有库存，这个商品现在卖不出去。", "No day from today has stock, so this product can’t sell now.")}</strong>
            <span>{tx("限量时，没有设库存的日子不接单。请给要卖的日子设上库存，或改成不限量。", "When limited, days without inventory take no orders. Set inventory for the days you want to sell, or switch to unlimited.")}</span>
            {!readOnly && (
              <span className="alert__actions">
                <Button size="sm" onClick={() => openBatch(today, "")}>
                  {tx("批量设置", "Bulk set")}
                </Button>
              </span>
            )}
          </Alert>
        </div>
      ) : unset.length > 0 ? (
        <div role="status">
          <Alert kind="warning">
            <strong className="alert__title">{tx(`这个月有 ${unset.length} 天没设库存，这些天卖不出去。`, `${unset.length} days this month have no inventory and can't sell.`)}</strong>
            {unset.length <= 5 && <span>{unset.map((date) => `${date} ${weekdayName(date)}`).join("、")}</span>}
            {!readOnly && (
              <span className="alert__actions">
                <Button size="sm" onClick={() => openBatch(unset[0] as string, unset.at(-1) as string)}>
                  {tx("给这些天设库存", "Set inventory for these days")}
                </Button>
              </span>
            )}
          </Alert>
        </div>
      ) : null}
      <section className="card stock-calendar" aria-labelledby="stock-calendar-title">
        <div className="stock-calendar__head">
          <h3 className="card__title" id="stock-calendar-title">
            {tx("库存日历", "Inventory calendar")}
          </h3>
          <div className="stock-calendar__tools">
            {!readOnly && <Button onClick={() => openBatch(today, "")}>{tx("批量设置", "Bulk set")}</Button>}
            <Dropdown buttonClassName="button button--secondary button--md" buttonContent={download.busy ? tx("正在准备文件…", "Preparing file…") : <>{tx("导入 / 导出", "Import / export")}<Icon name="chevron-down" /></>} align="end">
              <button type="button" role="menuitem" className="menu-item" disabled={download.busy} onClick={() => setExporting(true)}>
                <span className="menu-item__text">{tx("导出库存…", "Export inventory…")}</span>
              </button>
              {!readOnly && (
                <>
                  <hr className="menu-divider" />
                  <Link role="menuitem" className="menu-item" to={importPath(product.id, "inventory")}>
                    <span className="menu-item__text">{tx("导入库存…", "Import inventory…")}</span>
                  </Link>
                </>
              )}
            </Dropdown>
          </div>
        </div>
        <div className="calendar-month">
          <IconButton icon="chevron-left" label={tx("上个月", "Previous month")} tooltipAlign="start" disabled={firstMonth === null || month <= firstMonth} onClick={() => goMonth(addMonths(month, -1))} />
          <h4 className="calendar-month__title" aria-live="polite">
            {monthTitle(month)}
          </h4>
          <IconButton icon="chevron-right" label={tx("下个月", "Next month")} disabled={lastMonth === null || month >= lastMonth} onClick={() => goMonth(addMonths(month, 1))} />
          {month !== monthOf(today) && (
            <Button variant="text" size="sm" onClick={() => goMonth(monthOf(today))}>
              {tx("回到本月", "This month")}
            </Button>
          )}
          <Button size="sm" className="calendar-month__pick" aria-pressed={selection.picking !== "off"} onClick={selection.togglePicking}>
            {tx("选一段日期", "Select a date range")}
          </Button>
          {!readOnly && <span className="calendar-month__tip">{tx("点一天直接改；拖动或用键盘选一段日期批量设置", "Click a day to edit; drag or use the keyboard to select a range for bulk setting")}</span>}
        </div>
        {selection.picking !== "off" && <p className="calendar-month__picking">{selection.picking === "start" ? tx("点开始的那一天", "Click the start day") : tx("再点结束的那一天", "Click the end day")}</p>}
        <div className="calendar-bar" role="status">
          {range !== null && range.from !== range.to && (
            <>
              <span className="calendar-bar__text">
                {lang === "en" ? (
                  <>
                    {SELECTED_EN}
                    <strong>{`${range.from} – ${range.to}`}</strong>
                    {daysEn(daysInRange(range.from, range.to))}
                  </>
                ) : (
                  <>
                    已选 <strong>{`${range.from} 至 ${range.to}`}</strong>，共 {daysInRange(range.from, range.to)} 天
                  </>
                )}
              </span>
              {!readOnly && (
                <Button variant="primary" size="sm" onClick={() => openBatch(range.from, range.to)}>
                  {tx("批量设置", "Bulk set")}
                </Button>
              )}
              <Button variant="text" size="sm" onClick={selection.clear}>
                {tx("取消选择", "Clear selection")}
              </Button>
            </>
          )}
        </div>
        <div className="calendar-layout">
          <MonthGrid
            idPrefix="inventory-day"
            label={tx(`${monthTitle(month)}每一天的库存`, `Inventory for each day of ${monthTitle(month)}`)}
            month={month}
            today={today}
            selection={selection}
            busy={loaded.state.status === "loading"}
            stale={stale}
            cell={cell}
            locked={locked}
            onOpen={() => {
              if (isNarrow()) setSheet(true);
              else requestAnimationFrame(() => focusAnchor("stock-day-form"));
            }}
            onMonth={(delta) => goMonth(addMonths(month, delta), true)}
          />
          <section className="card calendar-detail stock-day" aria-labelledby="stock-day-title">
            {panel("stock-day-title")}
          </section>
        </div>
        <p className="calendar-note">{tx(`日期是${cityName}当地的用车日期。没设 = 限量时这一天卖不出去；停售 = 你把这一天设成了 0。`, `Dates are local service dates in ${cityName}. Not set = can't sell that day when limited; Stopped = you set that day to 0.`)}</p>
      </section>
      {bar}
      <Dialog open={sheet} title={tx(`${shownDate} 的库存`, `Inventory for ${shownDate}`)} onClose={() => setSheet(false)} footer={<Button onClick={() => setSheet(false)}>{tx("关闭", "Close")}</Button>}>
        <div className="calendar-detail stock-day">{sheet && panel("stock-sheet-title")}</div>
      </Dialog>
      <ModeDialog
        target={modeDialog}
        productId={product.id}
        today={today}
        published={published}
        onClose={() => setModeDialog(null)}
        onSetFirst={() => {
          setModeDialog(null);
          openBatch(today, "");
        }}
        onSubmit={async (target) => {
          try {
            const result = await setInventoryMode(token, product.id, frame.version, target);
            changed(result.version, result.mode);
            setNotice(null);
            toast(target === "limited" ? tx("已改成限量", "Switched to limited") : tx("已改成不限量", "Switched to unlimited"));
            setModeDialog(null);
            return null;
          } catch (err) {
            const failure = failureOf(err, tx("保存", "Save"));
            if (failure?.kind === "conflict") setModeDialog(null);
            return failure === null || failure.kind === "conflict" ? null : failure.kind === "text" ? failure.text : tx("系统暂时无法保存，请稍后再试。", "The system couldn't save right now. Please try again later.");
          }
        }}
      />
      {batch !== null && (
        <BatchDialog
          initial={batch}
          productId={product.id}
          today={today}
          mode={mode}
          onClose={() => setBatch(null)}
          onJump={(date) => {
            setBatch(null);
            goMonth(monthOf(date));
            selection.select(date, date);
            selection.pick(date);
            selection.setFocusDay(date);
          }}
          onSubmit={async (input) => {
            try {
              const result = await batchSetInventory(token, product.id, frame.version, input);
              changed(result.version);
              setNotice(null);
              toast(result.changed_days === 0 ? tx("这些天本来就是这样，没有变化", "These days were already like this; nothing changed") : tx(`已设置 ${count(result.changed_days)} 天的库存`, `Set inventory for ${count(result.changed_days)} days`));
              setBatch(null);
              if (monthOf(input.from) !== month) goMonth(monthOf(input.from));
              selection.select(input.from, monthOf(input.to) === monthOf(input.from) ? input.to : (monthDates(monthOf(input.from)).at(-1) as string));
              setTimeout(selection.clear, 2000);
              return null;
            } catch (err) {
              return failureOf(err, tx("保存", "Save"));
            }
          }}
        />
      )}
      <ExportDialog
        open={exporting}
        today={today}
        busy={download.busy}
        onClose={() => setExporting(false)}
        onExport={async (from, to) => {
          setExporting(false);
          await download.run((session) => exportInventory(session, product.id, { from, to }), `inventory-${from}-${to}.xlsx`);
        }}
      />
    </div>
  );
}

// ───────────── 改某一天 ─────────────

function TotalChoices({ idPrefix, choice, value, onChange, disabled, blockedCount, mode, legend }: { idPrefix: string; choice: TotalChoice | null; value: string; onChange(choice: TotalChoice | null, value: string): void; disabled: boolean; blockedCount: number; mode: InventoryMode; legend: string }) {
  const lang = useConsoleLang();
  const tx = (zh: string, en: string): string => zhEn(lang, zh, en);
  const blocked = blockedCount > 0;
  return (
    <div className="choices choices--stacked stock-choices" role="radiogroup" aria-label={legend} id={`${idPrefix}-choice`}>
      <label className="choice">
        <input type="radio" name={`${idPrefix}-choice`} checked={choice === "total"} disabled={disabled} onChange={() => onChange("total", value)} />
        <span className="choice__text stock-choices__total">
          {tx("可售", "Available")}
          <input
            className="input input--sm input--mono stock-choices__input"
            id={`${idPrefix}-total`}
            type="text"
            inputMode="numeric"
            autoComplete="off"
            aria-label={tx("可售单数", "Available orders")}
            readOnly={disabled}
            value={value}
            onFocus={() => choice !== "total" && onChange("total", value)}
            onChange={(event) => (event.target.value.trim() === "0" ? onChange("closed", "") : onChange("total", event.target.value))}
          />
          {tx("单", "orders")}
        </span>
      </label>
      <label className="choice">
        <input type="radio" name={`${idPrefix}-choice`} checked={choice === "closed"} disabled={disabled || blocked} aria-disabled={blocked || undefined} onChange={() => onChange("closed", value)} />
        <span className="choice__text">
          {tx("停售", "Stop sales")}
          <span className="choice__hint">{tx("这一天不接单。日历上写「停售」。", "No orders this day. The calendar shows “Stopped”.")}</span>
        </span>
      </label>
      <label className="choice">
        <input type="radio" name={`${idPrefix}-choice`} checked={choice === "clear"} disabled={disabled || blocked} aria-disabled={blocked || undefined} onChange={() => onChange("clear", value)} />
        <span className="choice__text">
          {tx("清除", "Clear")}
          <span className="choice__hint">{tx(`改回「没设」。${mode === "limited" ? "这一天同样卖不出去，日历上会一直标着提醒你。" : "不限量时没有影响。"}`, `Back to “Not set”. ${mode === "limited" ? "This day still can't sell, and the calendar keeps reminding you." : "No effect while unlimited."}`)}</span>
        </span>
      </label>
      {blocked && <p className="field__hint field__hint--warning">{tx(`这一天已经有 ${count(blockedCount)} 单，不能停售，也不能清除。最少可以改成 ${count(blockedCount)}（改成 ${count(blockedCount)} 就是不再接新单）。`, `This day already has ${count(blockedCount)} orders, so it can't be stopped or cleared. The minimum is ${count(blockedCount)} (setting ${count(blockedCount)} means no new orders).`)}</p>}
    </div>
  );
}

function DayPanel({ headingId, date, day, mode, today, last, readOnly, onSave }: { headingId: string; date: string; day: InventoryDayBody | null; mode: InventoryMode; today: string; last: string; readOnly: boolean; onSave(date: string, total: number | null): Promise<Failure | null> }) {
  const lang = useConsoleLang();
  const tx = (zh: string, en: string): string => zhEn(lang, zh, en);
  const start = choiceOf(day);
  const [choice, setChoice] = useState<TotalChoice | null>(start.choice);
  const [value, setValue] = useState(start.value);
  const [problem, setProblem] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const past = date < today;
  const view = inventoryCellView(date > last ? null : day, past);
  const icon = past && view.kind === "unset" ? null : (CELL_ICONS[view.kind] ?? null);
  const occupied = day ? day.sold + day.held : 0;
  const beyond = date > last;

  const save = async (): Promise<void> => {
    if (saving || day === null) return;
    const reading = readTotal(choice, value);
    if (!reading.ok) return setProblem(reading.text);
    if (occupied > 0 && (reading.total === null || reading.total < occupied)) return setProblem(occupiedText(day));
    if (reading.total === day.total) return setProblem(null);
    setSaving(true);
    setProblem(null);
    const failure = await onSave(date, reading.total);
    setSaving(false);
    if (failure === null || failure.kind === "conflict") return;
    if (failure.kind === "blocked") return setProblem(failure.days[0] ? tx(`这一天已经有 ${count(failure.days[0].occupied)} 单，可售单数不能少于 ${count(failure.days[0].occupied)}。`, `This day already has ${count(failure.days[0].occupied)} orders, so available orders can't be less than ${count(failure.days[0].occupied)}.`) : occupiedText(day));
    if (failure.kind === "issues") return setProblem(failure.issues[0] ? batchIssueText(failure.issues[0].path, failure.issues[0].reason, today) : TOTAL_PROBLEM);
    setProblem(failure.text);
  };

  return (
    <>
      <h4 className="calendar-detail__title" id={headingId}>
        <time dateTime={date}>{date}</time> {weekdayName(date)}
      </h4>
      {day === null && !beyond ? (
        <p className="calendar-detail__loading">{tx("加载中…", "Loading…")}</p>
      ) : (
        <>
          <p className={`stock-day__status stock-cell--${view.kind}${past ? " stock-cell--past" : ""}`}>
            {icon && <Icon name={icon} />}
            {view.kind === "open" ? tx(`还剩 ${count(day?.remaining ?? 0)} 单`, `${count(day?.remaining ?? 0)} left`) : view.kind === "unset" ? (past ? tx("没设", "Not set") : tx("没设，卖不出去", "Not set, can't sell")) : view.kind === "beyond" ? tx("超出可以设库存的范围", "Beyond the range where inventory can be set") : view.main}
          </p>
          {day !== null && !beyond && (
            <p className="calendar-detail__combo">{lang === "en" ? (day.total === null ? (mode === "unlimited" ? "Unlimited now; no number set in advance for this day." : "When limited, days without inventory take no orders.") : `${occupancyText({ total: day.total, sold: day.sold, held: day.held }, "")}${day.sold === 0 && day.held === 0 ? " · 0 sold · 0 awaiting payment" : ""}${mode === "unlimited" ? ". Unlimited now, so this number has no effect" : ""}`) : day.total === null ? (mode === "unlimited" ? "现在是不限量，这一天没有预先设数。" : "限量时，没有设库存的日子不接单。") : `${occupancyText({ total: day.total, sold: day.sold, held: day.held }, " 单")}${day.sold === 0 && day.held === 0 ? " · 已售 0 单 · 待付款 0 单" : ""}${mode === "unlimited" ? "。现在是不限量，这个数不起作用" : ""}`}</p>
          )}
          {past ? (
            <p className="calendar-detail__combo">{tx("过去的日子只能看。", "Past days can only be viewed.")}</p>
          ) : beyond ? (
            <p className="calendar-detail__combo">{tx(`最远只能设到 ${last}（今天之后 ${INVENTORY_LIMITS.maxDaysAhead} 天）。`, `Inventory can be set up to ${last} (${INVENTORY_LIMITS.maxDaysAhead} days from today).`)}</p>
          ) : readOnly || day === null ? null : (
            <form
              className="stock-day__form"
              id="stock-day-form"
              noValidate
              onSubmit={(event) => {
                event.preventDefault();
                void save();
              }}
              onKeyDown={(event) => {
                if (event.key !== "Escape") return;
                event.stopPropagation();
                document.getElementById(`inventory-day-${date}`)?.focus();
              }}
            >
              <p className="stock-day__legend">{tx("这一天改成：", "Change this day to:")}</p>
              <TotalChoices
                idPrefix="stock-day"
                legend={tx("这一天改成", "Change this day to")}
                choice={choice}
                value={value}
                disabled={saving}
                blockedCount={occupied}
                mode={mode}
                onChange={(nextChoice, nextValue) => {
                  setChoice(nextChoice);
                  setValue(nextValue);
                  setProblem(null);
                }}
              />
              <div role="alert">
                <FieldErrors id="stock-day-error" errors={problem === null || problem === "" ? [] : [problem]} />
              </div>
              <Button variant="primary" size="sm" type="submit" loading={saving} loadingText={tx("保存中…", "Saving…")}>
                {tx("保存", "Save")}
              </Button>
            </form>
          )}
        </>
      )}
    </>
  );
}

// ───────────── 切换模式 ─────────────

function ModeDialog({ target, productId, today, published, onClose, onSetFirst, onSubmit }: { target: InventoryMode | null; productId: string; today: string; published: boolean; onClose(): void; onSetFirst(): void; onSubmit(target: InventoryMode): Promise<string | null> }) {
  const lang = useConsoleLang();
  const tx = (zh: string, en: string): string => zhEn(lang, zh, en);
  const [saving, setSaving] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);
  // 改成限量前先数一数今后一年设了几天（一次请求）；没取到就不写那一行
  const year = useLoad<Inventory>(`inventory-year:${productId}:${today}:${target}`, target === "limited" ? (token) => getInventory(token, productId, { from: today, to: addDays(today, INVENTORY_LIMITS.maxRangeDays - 1) }) : null);
  useEffect(() => {
    setProblem(null);
    setSaving(false);
  }, [target]);
  const days = target === "limited" && year.state.status === "ready" ? year.state.data.days : null;
  const set = days?.filter((day) => day.total !== null) ?? [];
  const sellable = set.filter((day) => (day.total ?? 0) - day.held - day.sold > 0).length;
  const lastSet = set.at(-1)?.date ?? null;
  const submit = async (): Promise<void> => {
    if (target === null || saving) return;
    setSaving(true);
    setProblem(null);
    const failure = await onSubmit(target);
    setSaving(false);
    setProblem(failure);
  };
  return (
    <Dialog
      open={target !== null}
      title={target === "unlimited" ? tx("改成不限量？", "Switch to unlimited?") : tx("改成限量？", "Switch to limited?")}
      busy={saving}
      onClose={onClose}
      footer={
        <>
          <Button variant="text" data-autofocus disabled={saving} onClick={onClose}>
            {tx("取消", "Cancel")}
          </Button>
          {target === "limited" && days !== null && set.length === 0 && (
            <Button variant="secondary" disabled={saving} onClick={onSetFirst}>
              {tx("先去设库存", "Set inventory first")}
            </Button>
          )}
          <Button variant="primary" loading={saving} loadingText={tx("保存中…", "Saving…")} onClick={() => void submit()}>
            {target === "unlimited" ? tx("改成不限量", "Switch to unlimited") : tx("改成限量", "Switch to limited")}
          </Button>
        </>
      }
    >
      <div role="alert">{problem !== null && <Alert kind="danger">{problem}</Alert>}</div>
      {target === "unlimited" ? (
        <p>
          {tx("改成不限量后，", "After switching to unlimited, ")}<strong>{tx("每天不再限制接单的数量", "there’s no daily order limit")}</strong>{tx("，下多少单都会接。你设好的每日库存会留着，但不起作用；以后改回限量时还在。", " and all orders are accepted. Your daily inventory is kept but has no effect; it’s still there if you switch back to limited.")}
        </p>
      ) : (
        <>
          <p>
            {tx("改成限量后，", "After switching to limited, ")}<strong>{tx("每天最多接你设的单数；没有设库存的日子卖不出去", "you take at most the number you set per day; days without inventory can’t sell")}</strong>{tx("。", ".")}
          </p>
          <p className="stock-mode__fact" aria-live="polite">
            {days === null ? null : set.length === 0 ? (
              <span className="adjust-warning">
                <Icon name="alert-triangle" />
                <span>
                  <strong>{tx("你还没有给任何一天设库存。", "You haven’t set inventory for any day yet.")}</strong>{tx("现在改成限量，这个商品每一天都卖不出去，直到你设上。建议先点「先去设库存」，设好再改。", " Switching to limited now means this product can’t sell on any day until you set it. We suggest clicking “Set inventory first”, then switching.")}
                </span>
              </span>
            ) : (
              tx(`今后一年里，你已经给 ${count(set.length)} 天设了库存（其中 ${count(sellable)} 天有库存可卖），最晚设到 ${lastSet ?? ""}。其余的日子卖不出去。`, `Over the next year you have set inventory for ${count(set.length)} days (${count(sellable)} with stock to sell), up to ${lastSet ?? ""}. Other days can't sell.`)
            )}
          </p>
        </>
      )}
      {published && <p>{tx("这个商品已上架，改完大约 1 分钟生效。", "This product is listed; changes take effect in about 1 minute.")}</p>}
    </Dialog>
  );
}

// ───────────── 批量设置 ─────────────

function BatchDialog({ initial, productId, today, mode, onClose, onJump, onSubmit }: { initial: BatchForm; productId: string; today: string; mode: InventoryMode; onClose(): void; onJump(date: string): void; onSubmit(batch: { from: string; to: string; weekdays: number[]; total: number | null }): Promise<Failure | null> }) {
  const lang = useConsoleLang();
  const tx = (zh: string, en: string): string => zhEn(lang, zh, en);
  const [form, setForm] = useState<BatchForm>(initial);
  const [attempted, setAttempted] = useState(false);
  const [saving, setSaving] = useState(false);
  const [asking, setAsking] = useState(false);
  const [serverBlocked, setServerBlocked] = useState<BlockedDay[] | null>(null);
  const [serverProblems, setServerProblems] = useState<{ text: string; target: string }[]>([]);
  const [problem, setProblem] = useState<string | null>(null);
  const reading = readBatchForm(form, today);
  const from = tidyDate(form.from);
  const to = tidyDate(form.to);
  const rangeOk = from !== null && to !== null && to >= from && daysInRange(from, to) <= INVENTORY_LIMITS.maxRangeDays;
  // 这段日期现在的库存：读回的话里「其中几天已经有数」、有没有被订单挡住
  const current = useLoad<Inventory>(`inventory-range:${productId}:${from}:${to}`, rangeOk ? (token) => getInventory(token, productId, { from: from as string, to: to as string }) : null);
  const currentDays = useMemo(() => (current.state.status === "ready" && rangeOk ? new Map(current.state.data.days.map((day) => [day.date, day])) : null), [current.state, rangeOk]);
  const change = (changes: Partial<BatchForm>): void => {
    setForm({ ...form, ...changes });
    setAsking(false);
    setServerBlocked(null);
    setServerProblems([]);
    setProblem(null);
  };
  const total = readTotal(form.choice, form.value);
  const blocked = serverBlocked ?? (total.ok && currentDays !== null ? blockedDays(reading.dates, currentDays, total.total) : []);
  const problems = [...(attempted ? reading.problems : []), ...serverProblems];
  const errors = (...targets: string[]): string[] => problems.filter((entry) => targets.includes(entry.target)).map((entry) => entry.text);
  const needsAsk = reading.batch !== null && (reading.dates.length >= 30 || reading.batch.total === null || reading.batch.total === 0);

  const submit = async (confirmed: boolean): Promise<void> => {
    if (saving) return;
    setAttempted(true);
    setProblem(null);
    const first = reading.problems[0];
    if (first || reading.batch === null) {
      if (first) requestAnimationFrame(() => focusAnchor(first.target));
      return;
    }
    if (blocked.length > 0) return;
    if (needsAsk && !confirmed) return setAsking(true);
    setSaving(true);
    const failure = await onSubmit(reading.batch);
    setSaving(false);
    setAsking(false);
    if (failure === null || failure.kind === "conflict") return;
    if (failure.kind === "blocked") {
      setServerBlocked(failure.days);
      requestAnimationFrame(() => focusAnchor("batch-blocked"));
      return;
    }
    if (failure.kind === "issues") {
      const targets: Readonly<Record<string, string>> = { "/from": "batch-from", "/to": "batch-to", "/weekdays": "batch-weekdays", "/total": "batch-total" };
      const placed = failure.issues.map((issue) => ({ text: batchIssueText(issue.path, issue.reason, today, reading.batch?.weekdays ?? []), target: targets[issue.path.replace(/\/\d+$/, "")] ?? "batch-from" }));
      return placed.length > 0 ? setServerProblems(placed) : setProblem(tx("提交的内容不符合要求，请检查后重试。", "What you submitted doesn't meet the requirements. Check it and try again."));
    }
    setProblem(failure.text);
  };

  const dateInput = (id: string, key: "from" | "to", label: string) => (
    <label className="range__cell">
      <span className="range__label">{key === "from" ? tx("从", "From") : tx("到", "To")}</span>
      <input
        className="input input--mono"
        id={id}
        type="text"
        inputMode="numeric"
        autoComplete="off"
        aria-label={label}
        aria-invalid={errors(id).length > 0 || undefined}
        placeholder={tx("年-月-日", "YYYY-MM-DD")}
        readOnly={saving}
        {...(key === (initial.to === "" && initial.from !== "" ? "to" : "from") ? { "data-autofocus": true } : {})}
        value={form[key]}
        onChange={(event) => change({ [key]: event.target.value })}
        onBlur={() => {
          const tidy = tidyDate(form[key]);
          if (tidy !== null && tidy !== form[key]) change({ [key]: tidy });
        }}
      />
    </label>
  );
  const biggest = blocked.reduce((max, day) => Math.max(max, day.occupied), 0);
  const setting = total.ok && total.total !== null && total.total > 0;

  return (
    <Dialog
      open
      size="form"
      title={tx("批量设置库存", "Bulk set inventory")}
      busy={saving}
      dismissOnBackdrop={false}
      onClose={onClose}
      footer={
        asking ? (
          <span className="stock-batch__ask" role="status">
            <span>{tx(`要改 ${count(reading.dates.length)} 天，确定吗？`, `Change ${count(reading.dates.length)} days?`)}</span>
            <Button variant="primary" loading={saving} loadingText={tx("保存中…", "Saving…")} data-ask onClick={() => void submit(true)}>
              {tx("确定", "OK")}
            </Button>
            <Button variant="secondary" disabled={saving} onClick={() => setAsking(false)}>
              {tx("再看看", "Review again")}
            </Button>
          </span>
        ) : (
          <>
            <Button variant="secondary" disabled={saving} onClick={onClose}>
              {tx("取消", "Cancel")}
            </Button>
            <Button variant="primary" loading={saving} loadingText={tx("保存中…", "Saving…")} disabled={blocked.length > 0} onClick={() => void submit(false)}>
              {tx("保存", "Save")}
            </Button>
          </>
        )
      }
    >
      <form
        className="form"
        noValidate
        onSubmit={(event) => {
          event.preventDefault();
          void submit(asking);
        }}
      >
        {/* 按钮在对话框的底栏里（表单外面）：留一个看不见的提交按钮，在输入框里按 Enter 才等于点保存 */}
        <input type="submit" hidden tabIndex={-1} />
        <div role="alert">{problem !== null && <Alert kind="danger">{problem}</Alert>}</div>
        <fieldset className="field fieldset">
          <legend className="field__label">
            {tx("日期", "Dates")}
            <span className="field__required" aria-hidden="true">
              {" *"}
            </span>
          </legend>
          <div className="range">
            {dateInput("batch-from", "from", tx("日期从", "Dates from"))}
            {dateInput("batch-to", "to", tx("日期到", "Dates to"))}
          </div>
          <FieldErrors id="batch-date-error" errors={errors("batch-from", "batch-to")} />
          <p className="field__hint">{tx("用车日期，两头都算；写成 2026-01-31 这样。", "Service dates, both ends included; written like 2026-01-31.")}</p>
        </fieldset>
        <fieldset className="field fieldset">
          <legend className="field__label">
            {tx("哪几天", "Which days")}
            <span className="field__required" aria-hidden="true">
              {" *"}
            </span>
          </legend>
          <div className="choices" role="radiogroup" aria-label={tx("哪几天", "Which days")}>
            <label className="choice">
              <input type="radio" name="batch-days" checked={form.everyDay} disabled={saving} onChange={() => change({ everyDay: true })} />
              <span className="choice__text">{tx("每天", "Every day")}</span>
            </label>
            <label className="choice">
              <input type="radio" name="batch-days" checked={!form.everyDay} disabled={saving} onChange={() => change({ everyDay: false })} />
              <span className="choice__text">{tx("只设每周的某几天", "Only some days of the week")}</span>
            </label>
          </div>
          {!form.everyDay && (
            <div className="weekdays" id="batch-weekdays" role="group" aria-label={tx("每周的哪几天", "Days of the week")}>
              {WEEKDAY_NAMES.map((zhName, index) => {
                const day = index + 1;
                const name = lang === "en" ? weekdayLabel(day, "en") : zhName;
                const on = form.weekdays.includes(day);
                return (
                  <button key={day} type="button" className={on ? "weekdays__day weekdays__day--on" : "weekdays__day"} aria-pressed={on} disabled={saving} onClick={() => change({ weekdays: on ? form.weekdays.filter((entry) => entry !== day) : [...form.weekdays, day].sort((x, y) => x - y) })}>
                    {name}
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
          )}
          <FieldErrors id="batch-weekdays-error" errors={errors("batch-weekdays")} />
        </fieldset>
        <fieldset className="field fieldset">
          <legend className="field__label">
            {tx("设成", "Set to")}
            <span className="field__required" aria-hidden="true">
              {" *"}
            </span>
          </legend>
          <TotalChoices idPrefix="batch" legend={tx("设成", "Set to")} choice={form.choice} value={form.value} disabled={saving} blockedCount={0} mode={mode} onChange={(choice, value) => change({ choice, value })} />
          <FieldErrors id="batch-total-error" errors={errors("batch-total", "batch-choice")} />
          <p className="stock-batch__explain">
            {lang === "en" ? <><strong>{CLEAR_EN.stop}</strong>{CLEAR_EN.and}<strong>{CLEAR_EN.clear}</strong>{CLEAR_EN.same}<strong>{CLEAR_EN.stop}</strong>{CLEAR_EN.stopMeans}<strong>{CLEAR_EN.clear}</strong>{CLEAR_EN.clearMeans}</> : <><strong>停售</strong>和<strong>清除</strong>，现在的效果一样：这些天都不接单。区别是——<strong>停售</strong>是你定下来的「这几天不卖」，日历上写「停售」，不再提醒；<strong>清除</strong>是「还没定」，日历上写「没设」，限量时会一直用警告色提醒你。不确定就用停售。</>}
          </p>
        </fieldset>
        {blocked.length > 0 ? (
          <div role="alert" id="batch-blocked" tabIndex={-1}>
            <Alert kind="danger">
              <strong className="alert__title">{serverBlocked !== null ? tx("没有保存，一天都没有改。", "Not saved; no days were changed.") : tx("这样保存不了。", "This can't be saved.")}</strong>
              <span>{tx(`这 ${count(blocked.length)} 天已经有订单占着库存，${setting ? "可售单数不能少于已占用的单数：" : "不能停售，也不能清除："}`, `${count(blocked.length)} of these days already have orders holding inventory, ${setting ? "so available orders can't be less than the orders held:" : "so they can't be stopped or cleared:"}`)}</span>
              <span className="error-summary__list">
                {blocked.slice(0, 10).map((day) => (
                  <button key={day.date} type="button" className="link error-summary__item" onClick={() => onJump(day.date)}>
                    {blockedDayText(day)}
                  </button>
                ))}
                {blocked.length > 10 && <span>{tx(`还有 ${count(blocked.length - 10)} 天`, `${count(blocked.length - 10)} more days`)}</span>}
              </span>
              <span>
                {setting ? (
                  <>
                    {tx("把数量改成不少于 ", "Change the number to at least ")}<strong>{count(biggest)}</strong>{tx("，或改日期避开这几天。", ", or change the dates to avoid these days.")}
                  </>
                ) : (
                  tx("请改日期避开这几天。", "Change the dates to avoid these days.")
                )}
              </span>
            </Alert>
          </div>
        ) : (
          <p className="stock-batch__readback" aria-live="polite">
            {reading.batch !== null && (
              <>
                <strong>{batchDatesText(reading.batch, reading.dates.length)}</strong>：{batchEffectText(reading.batch.total)}
                {currentDays !== null && <span className="stock-batch__overwrite">{batchOverwriteText(reading.dates, currentDays, reading.batch.total, mode)}</span>}
              </>
            )}
          </p>
        )}
      </form>
    </Dialog>
  );
}

// ───────────── 导出库存 ─────────────

function ExportDialog({ open, today, busy, onClose, onExport }: { open: boolean; today: string; busy: boolean; onClose(): void; onExport(from: string, to: string): Promise<void> }) {
  const lang = useConsoleLang();
  const tx = (zh: string, en: string): string => zhEn(lang, zh, en);
  const [from, setFrom] = useState(today);
  const [to, setTo] = useState(addDays(today, 89));
  const [problem, setProblem] = useState<string | null>(null);
  useEffect(() => {
    if (!open) return;
    setFrom(today);
    setTo(addDays(today, 89));
    setProblem(null);
  }, [open, today]);
  const submit = (): void => {
    const start = tidyDate(from);
    const end = tidyDate(to);
    if (start === null) return setProblem(tx("请填开始日期", "Enter a start date"));
    if (end === null) return setProblem(tx("请填结束日期", "Enter an end date"));
    if (end < start) return setProblem(tx("结束日期不能早于开始日期", "The end date can't be earlier than the start date"));
    if (daysInRange(start, end) > INVENTORY_LIMITS.maxRangeDays) return setProblem(tx(`一次最多导出 ${INVENTORY_LIMITS.maxRangeDays} 天`, `Export at most ${INVENTORY_LIMITS.maxRangeDays} days at a time`));
    void onExport(start, end);
  };
  const input = (id: string, label: string, value: string, set: (value: string) => void, focus: boolean) => (
    <label className="range__cell">
      <span className="range__label">{label === tx("导出日期从", "Export dates from") ? tx("从", "From") : tx("到", "To")}</span>
      <input className="input input--mono" id={id} type="text" inputMode="numeric" autoComplete="off" aria-label={label} aria-invalid={problem !== null || undefined} {...(focus ? { "data-autofocus": true } : {})} value={value} onChange={(event) => set(event.target.value)} onBlur={() => set(tidyDate(value) ?? value)} />
    </label>
  );
  return (
    <Dialog
      open={open}
      size="form"
      title={tx("导出库存", "Export inventory")}
      onClose={onClose}
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            {tx("取消", "Cancel")}
          </Button>
          <Button variant="primary" disabled={busy} onClick={submit}>
            {tx("导出", "Export")}
          </Button>
        </>
      }
    >
      <form
        className="form"
        noValidate
        onSubmit={(event) => {
          event.preventDefault();
          submit();
        }}
      >
        <fieldset className="field fieldset">
          <legend className="field__label">{tx("日期", "Dates")}</legend>
          <div className="range">
            {input("export-from", tx("导出日期从", "Export dates from"), from, setFrom, true)}
            {input("export-to", tx("导出日期到", "Export dates to"), to, setTo, false)}
          </div>
          <div role="alert">
            <FieldErrors id="export-error" errors={problem === null ? [] : [problem]} />
          </div>
          <p className="field__hint">{tx("每天一行。没设的日子那一格是空的——填上数再导入就是设置，所以它也是导入用的模版。", "One row per day. Days not set are empty—fill in a number and import it to set it, so it doubles as the import template.")}</p>
        </fieldset>
      </form>
    </Dialog>
  );
}
