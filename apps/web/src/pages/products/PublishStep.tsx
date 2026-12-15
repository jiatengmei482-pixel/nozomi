/**
 * 上架检查（docs/design/pages/tenant-products.md 第 7 节）：现在能不能上架？不能的话差什么？差的是我去补，还是在等功能开放？
 * 「功能即将开放」先于「没满足」判断：它不是出错，用信息色，不出现「失败」「错误」这些词。
 */
import { useConsoleLang } from "../../lib/console-lang-context.tsx";
import { zhEn } from "../../lib/console-lang.ts";
import { type ReactNode, useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router";
import { ApiError } from "../../api/client.ts";
import { type Product, type ProductServiceRules, type PublishCheckItemBody, type PublishCheckResult, setProductPublished } from "../../api/products.ts";
import { usePortalSession } from "../../auth/PortalSession.tsx";
import { Alert } from "../../components/Alert.tsx";
import { Button, LinkButton } from "../../components/Button.tsx";
import { Dialog } from "../../components/Dialog.tsx";
import { Icon, type IconName } from "../../components/Icon.tsx";
import { Skeleton, StateBlock } from "../../components/States.tsx";
import { useToast } from "../../components/Toast.tsx";
import { areaEditPath } from "../../lib/area-paths.ts";
import { shortName } from "../../lib/master-display.ts";
import { CHECK_STEP, type CheckItemState, checkItemName, checkItemState, checkOverview, checkReasons, noteForPortal, productName, quoteNames } from "../../lib/product-display.ts";
import { productForbiddenText, saveFailureText } from "../../lib/product-failure.ts";
import { localToday } from "../../lib/time-input.ts";
import { useLoad } from "../../lib/use-load.ts";
import type { ProductFrame } from "./frame.ts";
import { StepTitle, useStepTitleFocus } from "./step-title.tsx";
import { useProductActions } from "./useProductActions.tsx";

const STATE_LOOK: Readonly<Record<CheckItemState, { icon: IconName; tone: string }>> = {
  passed: { icon: "check-circle", tone: "success" },
  missing: { icon: "alert-triangle", tone: "warning" },
  unavailable: { icon: "clock", tone: "info" },
  optional: { icon: "minus", tone: "muted" },
};
const UNAVAILABLE_NOTES: Readonly<Record<string, string>> = { price_rules: "不是出错：设价格的页面还在开发。开放后在那里设好至少 1 条启用的价格规则，这一项就会满足。" };
const OPTIONAL_NOTES: Readonly<Record<string, string>> = { adjust_rules: "节假日、旺季想调价时才用。", inventory: "不设就是不限量；想限制每天接多少单时才用。", area_coverage: "只是提醒：勾选的报价区域超出运营区域的部分不会报价。", charter_min_package: "只是提醒：最低套餐比所有启用的套餐都长时，这个商品报不出价。", charter_coverage: "只是提醒：城市热门地标清单里不在这个商品任何区域里的地标，客人在那里报不出价。", charter_empty_cells: "只是提醒：加价表里有没填的格子，那个区域 × 车型组 × 套餐报不出价。", charter_layer_overlap: "只是提醒：同一层的区域互相重叠，或基础价区域和上下车加价区域重叠，重叠处按哪一个收不确定。" };
/** 不拦上架、但有内容时要留意的几项（库存、报价区域超出运营区域、包车三层区域的几项提醒） */
const UNAVAILABLE_NOTES_EN: Readonly<Record<string, string>> = { price_rules: "Not an error: the pricing page is still in development. Once it opens, set at least 1 active price rule there and this item is met." };
const OPTIONAL_NOTES_EN: Readonly<Record<string, string>> = {
  adjust_rules: "Only needed to change prices for holidays or peak seasons.",
  inventory: "Unlimited if not set; only needed to limit how many orders you take per day.",
  area_coverage: "Just a reminder: parts of selected pricing areas outside operating areas won’t quote.",
  charter_min_package: "Just a reminder: if the minimum package is longer than every active package, this product can’t quote.",
  charter_coverage: "Just a reminder: landmarks on the city’s popular list that are not in any of this product’s areas can’t be quoted.",
  charter_empty_cells: "Just a reminder: empty cells in the surcharge table mean that area × vehicle group × package can’t be quoted.",
  charter_layer_overlap: "Just a reminder: areas in the same layer overlap, or base price areas overlap pickup/drop-off surcharge areas, so which one applies at the overlap is uncertain.",
};
const HEEDFUL_KEYS: readonly string[] = ["inventory", "area_coverage", "charter_coverage", "charter_empty_cells", "charter_layer_overlap"];

export function PublishStep({ frame, product, onReload, checkStatus }: { frame: ProductFrame; product: Product; onReload(): void; checkStatus: string }) {
  const lang = useConsoleLang();
  const tx = (zh: string, en: string): string => zhEn(lang, zh, en);
  const { readOnly, checkContext } = frame;
  /** 运营后台只读查看：说明文字不对供应商说「你」，不教怎么填（M1-13） */
  const onPlatform = frame.source.portal === "platform";
  const { step: productPath, price: pricePath } = frame.source.paths;
  const rules = useLoad<ProductServiceRules>(`publish-service-rules:${product.id}:${frame.version}`, (token) => frame.source.serviceRules(token, product.id));
  const { token, handleAuthFailure } = usePortalSession();
  const toast = useToast();
  const navigate = useNavigate();
  const heading = useRef<HTMLHeadingElement>(null);
  const marksFocus = !onPlatform;
  const focusTitle = useStepTitleFocus(marksFocus);
  const rejection = useRef<HTMLDivElement>(null);
  const [confirming, setConfirming] = useState(false);
  const [working, setWorking] = useState(false);
  const [failure, setFailure] = useState<string | null>(null);
  /** 上架被拒时应答里带的最新结果：先用它，直到下一次重新检查 */
  const [rejected, setRejected] = useState<PublishCheckResult | null>(null);
  const name = productName(product).text;
  const actions = useProductActions({
    onUnpublished: (changed) => frame.saved(changed.version, changed),
    onDeleted: () => void navigate(frame.listPath, { state: frame.listState }),
    onStale: frame.refresh,
  });

  // 进入这一页就重新检查一次，不用别处缓存的。焦点晚一帧放到标题上：换页时外壳会把焦点交给正文（<main>），它的副作用在这之后才跑
  useEffect(() => {
    onReload();
    const frameId = requestAnimationFrame(() => focusTitle(heading.current));
    return () => cancelAnimationFrame(frameId);
  }, []);
  useEffect(() => {
    if (rejected) rejection.current?.focus();
  }, [rejected]);

  const check = rejected ?? frame.check;
  const recheck = (): void => {
    setRejected(null);
    onReload();
  };

  const publish = async (): Promise<void> => {
    setWorking(true);
    setFailure(null);
    try {
      const changed = await setProductPublished(token, product.id, "publish");
      setConfirming(false);
      toast(tx(`已上架「${shortName(name)}」`, `Listed “${shortName(name)}”`));
      frame.saved(changed.version, changed);
    } catch (err) {
      if (handleAuthFailure(err)) return;
      if (err instanceof ApiError && err.code === "PUBLISH_CHECK_FAILED") {
        setConfirming(false);
        setRejected({ can_publish: false, items: Array.isArray(err.details["items"]) ? (err.details["items"] as PublishCheckItemBody[]) : (frame.check?.items ?? []) });
      } else if (err instanceof ApiError && err.status === 403) setFailure(productForbiddenText());
      else if (err instanceof ApiError && err.status === 409 && /[一-鿿]/.test(err.message)) setFailure(lang === "en" ? "Listing failed: the check results changed. See the latest results below." : err.message);
      else setFailure(tx(`上架没有成功。${saveFailureText(err, "上架")}`, `Listing failed. ${saveFailureText(err, "上架")}`));
    } finally {
      setWorking(false);
    }
  };

  const title = (
    <div className="step__title-row">
      <StepTitle ref={heading} enabled={marksFocus}>
        {tx("上架检查", "Listing check")}
      </StepTitle>
      <Button variant="text" size="sm" disabled={checkStatus === "loading"} onClick={recheck}>
        <Icon name="refresh" />
        {tx("重新检查", "Check again")}
      </Button>
    </div>
  );
  if (check === null || checkContext === null) {
    return (
      <div className="step">
        {title}
        <section className="card">
          {checkStatus === "loading" ? (
            <Skeleton lines={["long", "control", "control", "control"]} label={tx("正在检查", "Checking")} />
          ) : (
            <StateBlock
              title={tx("检查结果没有加载出来", "Check results could not be loaded")}
              description={tx("请检查网络后重试。", "Check your network and try again.")}
              action={
                <Button variant="secondary" onClick={recheck}>
                  {tx("重试", "Try again")}
                </Button>
              }
            />
          )}
        </section>
      </div>
    );
  }

  const overview = checkOverview(check);
  // 下单有效期已经过了：不拦上架，只提醒（按城市当地的今天比）
  const saleTo = rules.state.data?.rules.booking.sale_to ?? null;
  const cityToday = product.city ? localToday(product.city.timezone) : null;
  const saleExpired = saleTo !== null && cityToday !== null && saleTo < cityToday;
  const published = product.status === "published";
  const failedCount = overview.failed.length;
  const waiting = quoteNames(overview.unavailable);
  const summary: { kind: "warning" | "info" | "success"; title: string; body: ReactNode } = published
    ? failedCount > 0
      ? { kind: "warning", title: tx(`已上架，但有 ${failedCount} 项需要处理`, `Listed, but ${failedCount} item(s) need attention`), body: onPlatform ? "这些问题会让这个商品报不出价，请联系供应商尽快修改。" : tx("这些问题会让这个商品报不出价，请尽快修改。", "These issues stop this product from quoting. Please fix them soon.") }
      : { kind: "success", title: tx("已上架", "Listed"), body: onPlatform ? "这个商品正在参与报价和接单。供应商修改后大约 1 分钟生效。" : tx("这个商品正在参与报价和接单。修改任何一步，保存后大约 1 分钟生效。", "This product is quoting and taking orders. Changes to any step take effect about 1 minute after saving.") }
    : failedCount > 0
      ? { kind: "warning", title: tx(`还不能上架：还有 ${failedCount} 项要补`, `Can’t list yet: ${failedCount} item(s) to complete`), body: tx(`下面标了「${readOnly ? "去查看" : "去修改"}」的就是要补的。${overview.unavailable.length > 0 ? `另外，${waiting}功能还没有开放，见下面的说明。` : ""}`, `Items marked “${readOnly ? "View" : "Fix"}” below need completing.${overview.unavailable.length > 0 ? ` Also, ${waiting} is not available yet; see the notes below.` : ""}`) }
      : overview.unavailable.length > 0
        ? {
            kind: "info",
            title: tx("你能配的都配好了，现在还不能上架", "Everything you can set up is done, but you can’t list yet"),
            body: (
              <>
                <strong>{tx("这不是出错。", "This is not an error. ")}</strong>
                {tx(`上架还需要${waiting}，这个功能正在开发，还没有开放。开放后把它配好，就可以回到这里上架。已经配好的内容都保存着，不用重做。`, `Listing also needs ${waiting}, which is in development and not yet available. Once it opens and is set up, come back here to list. Everything set up so far is saved.`)}
              </>
            ),
          }
        : { kind: "success", title: tx("可以上架了", "Ready to list"), body: readOnly ? tx("必须的检查都通过了。", "All required checks passed.") : tx("必须的检查都通过了。点下面的「上架」，这个商品就开始参与报价和接单。", "All required checks passed. Click “List” below and this product starts quoting and taking orders.") };

  // 库存是限量、从今天起却没有一天有库存：不拦上架，但上了架也卖不出去
  const noStockAhead = check.items.some((item) => item.key === "inventory" && item.issues.some((issue) => issue.reason === "NO_INVENTORY_AHEAD"));
  const row = (item: PublishCheckItemBody): ReactNode => {
    const state = checkItemState(item);
    const look = STATE_LOOK[state];
    const itemName = checkItemName(item.key);
    const step = CHECK_STEP[item.key as keyof typeof CHECK_STEP];
    // 不是必须的项也可能有要提醒的（调价规则会把价格调到不大于 0）
    const reasons = state === "missing" || (state === "optional" && !item.passed) ? checkReasons(item, checkContext) : [];
    const stepPath = item.key === "adjust_rules" ? pricePath(product.id, "adjust") : step ? productPath(product.id, step) : null;
    // 库存从今天起没有、报价区域超出运营区域（M8-20）：不拦上架，但要留意
    const heedful = HEEDFUL_KEYS.includes(item.key) && reasons.length > 0;
    const stateText = state === "passed" ? tx("已满足", "Met") : state === "missing" ? tx(`还差 ${Math.max(1, reasons.length)} 项`, `${Math.max(1, reasons.length)} item(s) missing`) : state === "unavailable" ? tx("功能即将开放", "Coming soon") : heedful ? tx(`有 ${reasons.length} 处要留意`, `${reasons.length} thing(s) to note`) : tx("不是必须", "Optional");
    const notes = lang === "en" ? OPTIONAL_NOTES_EN : OPTIONAL_NOTES;
    const optionalNote = item.key === "inventory" ? (frame.inventoryMode === "unlimited" ? tx("现在是不限量，每天接多少单都可以。想限制每天接多少单时才用设。", "Currently unlimited: any number of orders per day. Only set it to limit daily orders.") : frame.inventoryMode === "limited" ? tx("现在是限量，按每天设的库存接单。", "Currently limited: orders follow the daily stock you set.") : (notes[item.key] ?? "")) : (notes[item.key] ?? "");
    return (
      <li key={item.key} className="checklist__item" data-check={item.key}>
        <div className="checklist__head">
          <span className={`checklist__icon checklist__icon--${heedful ? "warning" : look.tone}`}>
            <Icon name={heedful ? "alert-triangle" : look.icon} />
          </span>
          <span className="checklist__name">
            {itemName}
            <span className="visually-hidden">，</span>
          </span>
          <span className={`checklist__state checklist__state--${heedful ? "warning" : look.tone}`}>{stateText}</span>
          {state === "missing" && step && (
            <LinkButton size="sm" className="checklist__action" to={productPath(product.id, step)} aria-label={tx(`${readOnly ? "去查看" : "去修改"}：${itemName}`, `${readOnly ? "View" : "Fix"}: ${itemName}`)}>
              {readOnly ? tx("去查看", "View") : tx("去修改", "Fix")}
            </LinkButton>
          )}
        </div>
        {reasons.length > 0 && (
          <ul className="checklist__reasons">
            {reasons.map((reason) => (
              <li key={reason.text}>
                <span>{reason.text}</span>
                {item.key === "area_coverage" ? (
                  onPlatform ? (
                    <span className="checklist__note">供应商需要补画覆盖它的运营区域</span>
                  ) : (
                    reason.areaId !== undefined && (
                      <Link className="link checklist__go" to={areaEditPath(reason.areaId)} aria-label={tx(`去看区域：${reason.text}`, `View area: ${reason.text}`)}>
                        {tx("去看区域", "View area")}
                        <Icon name="chevron-right" />
                      </Link>
                    )
                  )
                ) : reason.anchor !== null && step && stepPath ? (
                  <Link className="link checklist__go" to={step === "prices" ? (reason.anchor !== null && reason.anchor.startsWith("adjust/") ? pricePath(product.id, "adjust", reason.anchor.slice("adjust".length)) : stepPath) : productPath(product.id, step, reason.anchor === "" ? undefined : reason.anchor)} aria-label={tx(`${readOnly ? "去查看" : item.key === "inventory" ? "去设" : "去填"}：${reason.text}`, `${readOnly ? "View" : item.key === "inventory" ? "Set" : "Fill in"}: ${reason.text}`)}>
                    {readOnly ? tx("去查看", "View") : item.key === "inventory" ? tx("去设", "Set") : tx("去填", "Fill in")}
                    <Icon name="chevron-right" />
                  </Link>
                ) : reason.links ? (
                  <span className="checklist__links">
                    {reason.links.map((link) => (
                      <Link key={link.anchor} className="link checklist__go" to={pricePath(product.id, "adjust", link.anchor.slice("adjust".length))} aria-label={tx(`${readOnly ? "去查看" : "去改"}调价规则「${link.label}」`, `${readOnly ? "View" : "Edit"} adjustment “${link.label}”`)}>
                        {tx(`${readOnly ? "看" : "改"}「${link.label}」`, `${readOnly ? "View" : "Edit"} “${link.label}”`)}
                        <Icon name="chevron-right" />
                      </Link>
                    ))}
                  </span>
                ) : (
                  reason.note && <span className="checklist__note">{noteForPortal(reason.note, frame.source.portal)}</span>
                )}
              </li>
            ))}
          </ul>
        )}
        {state === "unavailable" && <p className="checklist__text">{(lang === "en" ? UNAVAILABLE_NOTES_EN : UNAVAILABLE_NOTES)[item.key] ?? tx("不是出错：这个功能还在开发。开放后在那里配好，这一项就会满足。", "Not an error: this feature is in development. Once it opens and is set up there, this item is met.")}</p>}
        {state === "optional" && !heedful && <p className="checklist__text">{`${optionalNote}${step ? "" : tx("功能还在开发。", " The feature is in development.")}`}</p>}
      </li>
    );
  };
  const required = check.items.filter((item) => item.required);
  const optional = check.items.filter((item) => !item.required);
  const canPublish = overview.canPublish;
  const blockedNote = lang === "en" ? (failedCount > 0 ? `Can’t list yet: ${failedCount} item(s) to complete${overview.unavailable.length > 0 ? `, and ${waiting} isn’t available yet` : ""}.` : `Can’t list yet: ${waiting} must open and be set up first.`) : failedCount > 0 ? `还不能上架：还有 ${failedCount} 项要补${overview.unavailable.length > 0 ? `，另有${waiting}功能未开放` : ""}。` : `还不能上架：${waiting}开放并配好以后才能上架。`;

  return (
    <div className="step">
      {title}
      {actions.notice}
      <section className={checkStatus === "loading" ? "card checklist-card checklist-card--refreshing" : "card checklist-card"}>
        {rejected && (
          <div role="alert" ref={rejection} tabIndex={-1}>
            <Alert kind="danger">
              <strong className="alert__title">{tx("没有上架。", "Not listed.")}</strong>
              <span>{tx("检查结果和刚才不一样了，请看下面最新的结果。", "The check results changed. See the latest results below.")}</span>
            </Alert>
          </div>
        )}
        <div role="status">
          <Alert kind={summary.kind}>
            <strong className="alert__title">{summary.title}</strong>
            <span>
              {summary.body}
              {noStockAhead && !published && tx(" 另外，库存是限量的，但从今天起没有一天有库存，这个商品现在卖不出去（见下面「库存」一项）。", " Also, inventory is limited but no day from today has stock, so this product can’t sell now (see “Inventory” below).")}
            </span>
          </Alert>
        </div>
        {saleExpired && (
          <p className="adjust-warning" data-remind="sale-expired">
            <Icon name="alert-triangle" />
            <span>
              {tx(`下单有效期已经过了（到 ${saleTo} 为止），客人现在下不了单。它不影响上架。`, `The booking period has ended (until ${saleTo}), so customers can’t order now. This doesn’t affect listing.`)}
              <Link className="link checklist__go" to={productPath(product.id, "service-rules", "sale-period")}>
                {readOnly ? tx("去查看", "View") : tx("去改", "Edit")}
                <Icon name="chevron-right" />
              </Link>
            </span>
          </p>
        )}
        <h3 className="checklist__group">{tx("上架前必须满足", "Required before listing")}</h3>
        <ul className="checklist">{required.map(row)}</ul>
        {optional.length > 0 && (
          <>
            <h3 className="checklist__group">{tx("可以不设", "Optional")}</h3>
            <ul className="checklist">{optional.map(row)}</ul>
          </>
        )}
        {!readOnly && (
          <div className="publish-bar">
            {published ? (
              <>
                <Button className="button--danger-text" onClick={() => actions.requestUnpublish(product)}>
                  {tx("下架", "Unlist")}
                </Button>
                <span className="publish-bar__note">{tx("下架后不再参与报价，已经接到的订单不受影响。", "Once unlisted it no longer quotes; orders already received are not affected.")}</span>
              </>
            ) : (
              <>
                <Button variant="primary" aria-disabled={!canPublish || undefined} aria-describedby="publish-note" onClick={() => canPublish && setConfirming(true)}>
                  {tx("上架", "List")}
                </Button>
                <span className="publish-bar__note" id="publish-note">
                  {canPublish ? tx("上架后开始参与报价和接单。", "Once listed it starts quoting and taking orders.") : blockedNote}
                </span>
              </>
            )}
          </div>
        )}
      </section>
      {readOnly && (
        <div>
          <LinkButton to={frame.listPath} state={frame.listState}>
            {tx("回到列表", "Back to list")}
          </LinkButton>
        </div>
      )}
      <Dialog
        open={confirming}
        title={tx(`上架「${name}」？`, `List “${name}”?`)}
        busy={working}
        onClose={() => setConfirming(false)}
        footer={
          <>
            <Button variant="secondary" data-autofocus disabled={working} onClick={() => setConfirming(false)}>
              {tx("取消", "Cancel")}
            </Button>
            <Button variant="primary" loading={working} loadingText={tx("上架中…", "Listing…")} onClick={() => void publish()}>
              {tx("上架", "List")}
            </Button>
          </>
        }
      >
        <div role="alert">{failure !== null && <Alert kind="danger">{failure}</Alert>}</div>
        <p>{tx("上架后，这个商品开始参与报价和接单：", "Once listed, this product starts quoting and taking orders:")}</p>
        <ul className="dialog__list">
          <li>{tx("销售端询价时，会按你设的价格报出结算价；", "When sales channels ask for quotes, the settlement price is quoted from your prices;")}</li>
          <li>
            {tx("客人下单并付款后，订单直接派给你们，", "After the customer orders and pays, the order goes straight to you and ")}<strong>{tx("不能拒单", "can’t be declined")}</strong>{tx("；", ";")}
          </li>
          <li>{tx("之后修改任何规则，保存后大约 1 分钟生效。", "Later rule changes take effect about 1 minute after saving.")}</li>
        </ul>
        {noStockAhead && (
          <p className="adjust-warning">
            <Icon name="alert-triangle" />
            <span>
              <strong>{tx("现在上架也卖不出去", "Listing now won’t sell")}</strong>{tx("：库存是限量的，从今天起没有一天有库存。可以先去设库存，也可以先上架、之后再设。", ": inventory is limited and no day from today has stock. Set inventory first, or list now and set it later.")}
            </span>
          </p>
        )}
      </Dialog>
      {actions.dialog}
    </div>
  );
}
