/**
 * 导入价格 / 导入库存（docs/design/pages/tenant-inventory.md 第 8 节）：同一个页面模板，三段——选文件 → 看检查结果 → 完成。
 * 先检查、看结果，确认了才写入；确认时把页面还拿着的那个文件再传一次，带检查时返回的文件指纹、版本号和幂等键。
 * 每一行对不对由后端判断，页面只把结果写成给人看的话。
 */
import { useConsoleLang } from "../../../lib/console-lang-context.tsx";
import { documentConsoleLang, zhEn } from "../../../lib/console-lang.ts";
import { CURRENCIES, INVENTORY_LIMITS, PRICE_LIMITS, addDays, isCurrencyCode } from "@nozomi/domain";
import { type DragEvent, type ReactNode, useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router";
import { ApiError, CancelledError } from "../../../api/client.ts";
import {
  type ImportCellIssue,
  type InventoryImportPreview,
  type PriceImportPreview,
  exportInventory,
  exportPrices,
  getInventory,
  importInventory,
  importPrices,
  previewInventoryImport,
  previewPriceImport,
} from "../../../api/inventory.ts";
import type { Product, PublishCheckItemBody } from "../../../api/products.ts";
import { usePortalSession } from "../../../auth/PortalSession.tsx";
import { Alert, type AlertKind } from "../../../components/Alert.tsx";
import { Button, LinkButton } from "../../../components/Button.tsx";
import { Dialog } from "../../../components/Dialog.tsx";
import { Icon, type IconName } from "../../../components/Icon.tsx";
import { StateBlock } from "../../../components/States.tsx";
import { fileInvalidText, fileSizeText, inventoryConflictText, inventoryRowText, localFileIssue, priceConflictText, priceRowText } from "../../../lib/inventory-form.ts";
import { isStationPlace } from "../../../lib/price-form.ts";
import { CURRENCY_NAMES, checkItemName, checkReasons, isUnavailable } from "../../../lib/product-display.ts";
import { productForbiddenText } from "../../../lib/product-failure.ts";
import { inventoryPath, pricePath } from "../../../lib/product-paths.ts";
import type { ProductFrame } from "../frame.ts";
import { inputSourceOf, markStepChange } from "../step-title.tsx";
import { useDownload } from "./useDownload.tsx";

type Kind = "prices" | "inventory";
type RowKind = "add" | "change" | "same" | "error" | "conflict";

/** 两种导入的检查结果，整理成页面用的同一个样子。 */
interface CheckedRow {
  row: number;
  kind: RowKind;
  what: string;
  issues: ImportCellIssue[];
  conflicts: string[];
  date: string | null;
}
interface Checked {
  version: number;
  fileSha256: string;
  canImport: boolean;
  rows: CheckedRow[];
  counts: Record<RowKind, number>;
  total: number;
}

/** 模块里用的文案（运行时按页面语言取，M13-10）。 */
const tx = (zh: string, en: string): string => (documentConsoleLang() === "en" ? en : zh);
const ROW_LOOK: Readonly<Record<RowKind, { icon: IconName; tone: string }>> = { add: { icon: "plus", tone: "info" }, change: { icon: "refresh", tone: "info" }, same: { icon: "minus", tone: "muted" }, error: { icon: "alert-circle", tone: "danger" }, conflict: { icon: "alert-triangle", tone: "warning" } };
const kindNames = (): Readonly<Record<Kind, Record<RowKind, string>>> => ({
  prices: { add: tx("新增", "New"), change: tx("修改", "Changed"), same: tx("没变", "Unchanged"), error: tx("出错", "Error"), conflict: tx("冲突", "Conflict") },
  inventory: { add: tx("设库存", "Set inventory"), change: tx("清除", "Clear"), same: tx("没变", "Unchanged"), error: tx("出错", "Error"), conflict: tx("冲突", "Conflict") },
});

function fromPrices(preview: PriceImportPreview, station: boolean): Checked {
  const map = { create: "add", update: "change", unchanged: "same", error: "error", conflict: "conflict" } as const;
  const summary = preview.summary;
  return {
    version: preview.version,
    fileSha256: preview.file_sha256,
    canImport: preview.can_import,
    total: summary.rows,
    counts: { add: summary.create, change: summary.update, same: summary.unchanged, error: summary.error, conflict: summary.conflict },
    rows: preview.rows.map((row) => ({ row: row.row, kind: map[row.action], what: priceRowText(row.content, preview.currency, station), issues: row.issues, conflicts: row.conflicts_with.map((conflict) => priceConflictText(conflict, station)), date: null })),
  };
}
function fromInventory(preview: InventoryImportPreview): Checked {
  const map = { set: "add", clear: "change", unchanged: "same", error: "error", conflict: "conflict" } as const;
  const summary = preview.summary;
  return {
    version: preview.version,
    fileSha256: preview.file_sha256,
    canImport: preview.can_import,
    total: summary.rows,
    counts: { add: summary.set, change: summary.clear, same: summary.unchanged, error: summary.error, conflict: summary.conflict },
    rows: preview.rows.map((row) => ({ row: row.row, kind: map[row.action], what: inventoryRowText(row), issues: row.issues, conflicts: row.action === "conflict" ? [inventoryConflictText(row)] : [], date: row.date })),
  };
}

const count = (value: number): string => value.toLocaleString("en-US");
/** 文件读不了：固定的那句话后面，接上后端对「打不开」的具体说明（如「编码是 UTF-16…请用 Excel 另存为 .xlsx」）。 */
function invalidFileText(err: ApiError): string {
  const fixed = fileInvalidText(err.status, err.details);
  const detail = err.details["reason"] === "CORRUPT" && /[一-鿿]/.test(err.message) ? err.message.trim() : "";
  return detail === "" || fixed.includes(detail) ? fixed : `${fixed}（${detail.replace(/[。.]$/, "")}）`;
}
const problemsText = (counts: Record<RowKind, number>): string => [counts.error > 0 ? tx(`${count(counts.error)} 行出错`, `${count(counts.error)} row(s) with errors`) : "", counts.conflict > 0 ? tx(`${count(counts.conflict)} 行冲突`, `${count(counts.conflict)} row(s) in conflict`) : ""].filter((part) => part !== "").join("、");

const ROW_EN = "Row ";
const AVAILABLE_EN = { lead: "“Available orders” is a whole number from 0 to ", mid: ". ", strong: "0 = stop sales; empty = clear", tail: " (when limited, days not set can’t sell)." };

export function ImportPage({ kind, frame, product }: { kind: Kind; frame: ProductFrame; product: Product }) {
  const lang = useConsoleLang();
  const tx = (zh: string, en: string): string => zhEn(lang, zh, en);
  const { token, handleAuthFailure } = usePortalSession();
  const navigate = useNavigate();
  const download = useDownload();
  const station = isStationPlace(product.poi?.type);
  const published = product.status === "published";
  const currency = product.brand?.currency ?? "";
  const digits = isCurrencyCode(currency) ? CURRENCIES[currency].minorDigits : 0;
  const back = kind === "prices" ? pricePath(product.id) : inventoryPath(product.id);
  const backName = kind === "prices" ? tx("价格规则", "Price rules") : tx("库存", "Inventory");
  const names = kindNames()[kind];

  const [stage, setStage] = useState<"pick" | "checking" | "result" | "done">("pick");
  const [file, setFile] = useState<File | null>(null);
  const [checked, setChecked] = useState<Checked | null>(null);
  const [checkedAt, setCheckedAt] = useState("");
  const [pickProblem, setPickProblem] = useState<{ text: string; retry: boolean } | null>(null);
  const [pickNote, setPickNote] = useState<string | null>(null);
  const [filter, setFilter] = useState<RowKind | "problems" | "all">("all");
  const [rejection, setRejection] = useState<{ kind: AlertKind; title?: string; text: string; items?: string[]; recheck?: boolean } | null>(null);
  const [confirming, setConfirming] = useState(false);
  const [importing, setImporting] = useState(false);
  const [done, setDone] = useState<{ text: string; date: string | null } | null>(null);
  const [dragging, setDragging] = useState(false);
  const [announce, setAnnounce] = useState("");
  const abort = useRef<AbortController | null>(null);
  const idempotencyKey = useRef("");
  const input = useRef<HTMLInputElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const summaryTitle = useRef<HTMLDivElement>(null);

  // 换页时外壳会把焦点交给正文（<main>）；这里晚一帧再把焦点放到这一步的标题上，读屏读到的是标题
  useEffect(() => {
    const frameId = requestAnimationFrame(() => heading.current?.focus());
    return () => cancelAnimationFrame(frameId);
  }, []);
  useEffect(() => () => abort.current?.abort(), []);
  useEffect(() => {
    if (stage === "result" || stage === "done") summaryTitle.current?.focus();
  }, [stage, checked, rejection]);

  /** 检查：把文件传上去，只校验、不写入。 */
  const check = async (target: File): Promise<void> => {
    setFile(target);
    setStage("checking");
    setPickProblem(null);
    setPickNote(null);
    setRejection(null);
    setAnnounce(tx(`正在检查 ${target.name}`, `Checking ${target.name}`));
    const controller = new AbortController();
    abort.current = controller;
    try {
      const result = kind === "prices" ? fromPrices(await previewPriceImport(token, product.id, target, controller.signal), station) : fromInventory(await previewInventoryImport(token, product.id, target, controller.signal));
      setChecked(result);
      setCheckedAt(new Date().toLocaleTimeString("zh-Hans", { hour: "2-digit", minute: "2-digit", hour12: false }));
      setFilter(result.counts.error + result.counts.conflict > 0 ? "problems" : "all");
      idempotencyKey.current = crypto.randomUUID();
      setStage("result");
      setAnnounce(result.counts.error + result.counts.conflict > 0 ? tx(`检查完成：${problemsText(result.counts)}`, `Check complete: ${problemsText(result.counts)}`) : tx("检查完成，没有问题", "Check complete, no problems"));
    } catch (err) {
      setStage("pick");
      setAnnounce("");
      if (err instanceof CancelledError) return setPickNote(tx("已取消，没有改动任何东西。", "Cancelled; nothing was changed."));
      if (handleAuthFailure(err)) return;
      if (err instanceof ApiError && (err.code === "IMPORT_FILE_INVALID" || err.status === 413)) return setPickProblem({ text: invalidFileText(err), retry: false });
      if (err instanceof ApiError && err.status === 403) return setPickProblem({ text: productForbiddenText(), retry: false });
      if (err instanceof ApiError && err.status === 404) return setPickProblem({ text: tx("找不到这个商品，它可能已被别人删除。", "This product was not found; someone may have deleted it."), retry: false });
      setPickProblem({ text: tx("没有检查成功，请检查网络后重试。", "The check failed. Check your network and try again."), retry: true });
    } finally {
      abort.current = null;
    }
  };

  const choose = (files: readonly File[]): void => {
    if (input.current) input.current.value = "";
    if (files.length === 0) return;
    const issue = localFileIssue(files);
    setPickNote(null);
    if (issue !== null) return setPickProblem({ text: issue, retry: false });
    void check(files[0] as File);
  };
  const onDrop = (event: DragEvent<HTMLDivElement>): void => {
    event.preventDefault();
    setDragging(false);
    choose([...event.dataTransfer.files]);
  };
  const pickAnother = (): void => {
    if (checked !== null && file !== null && checked.counts.error + checked.counts.conflict > 0) setPickNote(tx(`上一次检查：${file.name}，${problemsText(checked.counts)}。`, `Last check: ${file.name}, ${problemsText(checked.counts)}.`));
    setStage("pick");
    setRejection(null);
    setPickProblem(null);
  };
  const backToPick = (title: string, text: string): void => {
    setStage("pick");
    setChecked(null);
    setPickProblem({ text: `${title}${text}`, retry: false });
  };

  /** 确认导入：再传一次同一个文件。 */
  const confirm = async (): Promise<void> => {
    if (file === null || checked === null || importing) return;
    setImporting(true);
    setRejection(null);
    let body: Blob;
    try {
      // 检查之后文件被改过或移走时，浏览器不让再读
      body = new Blob([await file.arrayBuffer()]);
    } catch {
      setImporting(false);
      setConfirming(false);
      return backToPick(tx("没有导入。", "Not imported."), tx("这个文件在检查之后被改动或移走了。请重新选择文件，再检查一次。", "This file was changed or moved after the check. Choose the file again and check it again."));
    }
    const request = { file: body, fileSha256: checked.fileSha256, version: checked.version, idempotencyKey: idempotencyKey.current };
    try {
      if (kind === "prices") {
        const result = await importPrices(token, product.id, request);
        frame.saved(result.version);
        setDone({ text: tx(`新增了 ${count(result.summary.create)} 条、修改了 ${count(result.summary.update)} 条价格。`, `Added ${count(result.summary.create)} and changed ${count(result.summary.update)} prices.`), date: null });
      } else {
        const result = await importInventory(token, product.id, request);
        frame.saved(result.version);
        const earliest = checked.rows.filter((row) => row.date !== null && (row.kind === "add" || row.kind === "change")).map((row) => row.date as string).sort()[0] ?? null;
        setDone({ text: tx(`已给 ${count(result.summary.set)} 天设了库存、清除了 ${count(result.summary.clear)} 天，共变了 ${count(result.changed_days)} 天。`, `Set inventory for ${count(result.summary.set)} days and cleared ${count(result.summary.clear)}; ${count(result.changed_days)} days changed in all.`), date: earliest });
      }
      setConfirming(false);
      setStage("done");
    } catch (err) {
      setConfirming(false);
      if (handleAuthFailure(err)) return;
      if (!(err instanceof ApiError)) return setRejection({ kind: "danger", title: tx("不确定有没有导入成功。", "Not sure whether the import succeeded."), text: tx("请检查网络后再点一次「确认导入」——重复点不会导入两次。", "Check your network and click “Confirm import” again—clicking twice won't import twice.") });
      switch (err.code) {
        case "IMPORT_FILE_CHANGED":
          return backToPick(tx("没有导入。", "Not imported."), tx("这次传上去的文件和刚才检查的不是同一份。请重新选择文件，再检查一次。", "The uploaded file isn't the one just checked. Choose the file again and check it again."));
        case "IMPORT_FILE_INVALID":
          return backToPick("", invalidFileText(err));
        case "VERSION_CONFLICT":
          frame.refresh();
          return setRejection({ kind: "danger", title: tx("没有导入。", "Not imported."), text: tx("检查之后，这个商品被别人修改过。请重新检查这份文件。", "Someone changed this product after the check. Check this file again."), recheck: true });
        case "IMPORT_NOT_CLEAN": {
          const latest = err.details["preview"];
          if (typeof latest === "object" && latest !== null) {
            const result = kind === "prices" ? fromPrices(latest as PriceImportPreview, station) : fromInventory(latest as InventoryImportPreview);
            setChecked(result);
            setFilter(result.counts.error + result.counts.conflict > 0 ? "problems" : "all");
            idempotencyKey.current = crypto.randomUUID();
          } else void check(file); // 兜底：应答里没带最新结果时（老版本的后端），用同一个文件再检查一次
          return setRejection({ kind: "danger", title: tx("没有导入。", "Not imported."), text: tx("再检查时发现有问题（检查之后情况有变化）。下面是最新的检查结果。", "Problems were found on re-checking (things changed after the check). Below are the latest results.") });
        }
        case "PUBLISH_CHECK_FAILED": {
          const items = Array.isArray(err.details["items"]) ? (err.details["items"] as PublishCheckItemBody[]) : [];
          const context = frame.checkContext;
          const reasons = context === null ? [] : items.filter((item) => item.required && !item.passed && !isUnavailable(item)).flatMap((item) => checkReasons(item, context).map((reason) => `${checkItemName(item.key)}：${reason.text}`));
          return setRejection({ kind: "danger", title: tx("没有导入。", "Not imported."), text: tx("这个商品已上架，导入之后就不满足上架的条件了。请改文件，或先下架。", "This product is listed and would no longer meet the listing conditions after importing. Change the file, or unlist it first."), items: reasons });
        }
        case "CONCURRENT_UPDATE":
          return setRejection({ kind: "warning", text: tx("同时有其他人在修改，这次没有导入。请再点一次「确认导入」。", "Someone else was making changes at the same time, so nothing was imported. Click “Confirm import” again.") });
        default:
          if (err.status === 403) return setRejection({ kind: "danger", text: productForbiddenText() });
          if (err.status === 404) return setRejection({ kind: "danger", text: tx("找不到这个商品，它可能已被别人删除。", "This product was not found; someone may have deleted it.") });
          if (err.status >= 500 || err.code === "UNKNOWN") return setRejection({ kind: "danger", title: tx("不确定有没有导入成功。", "Not sure whether the import succeeded."), text: tx("请检查网络后再点一次「确认导入」——重复点不会导入两次。", "Check your network and click “Confirm import” again—clicking twice won't import twice.") });
          return setRejection({ kind: "danger", title: tx("没有导入。", "Not imported."), text: tx("系统暂时无法导入，请稍后再试。", "The system couldn't import right now. Please try again later.") });
      }
    } finally {
      setImporting(false);
    }
  };

  if (frame.readOnly) {
    return (
      <section className="card">
        <StateBlock tone="neutral" title={frame.source.portal === "platform" ? "运营后台不能导入" : tx("你没有权限查看这里", "You don't have access to this page")} description={frame.source.portal === "platform" ? "运营后台只能查看供应商的商品，不能修改。要改的话，请联系供应商在供应商后台导入。" : tx("导入需要修改商品的权限。需要的话，请联系你们的管理员开通。", "Importing requires permission to change products. Ask your administrator for access if needed.")} action={<LinkButton to={back}>{tx(`回到${backName}`, `Back to ${backName}`)}</LinkButton>} />
      </section>
    );
  }

  const exportDefault = async (): Promise<void> => {
    // 「今天」要用城市当地的：先问一次库存接口
    const day = new Date().toISOString().slice(0, 10);
    await download.run(async (session) => {
      const today = (await getInventory(session, product.id, { from: day, to: day })).today;
      return exportInventory(session, product.id, { from: today, to: addDays(today, 89) });
    }, "inventory.xlsx");
  };
  const stepsLine = (
    <p className="import-steps">
      {([tx("选文件", "Choose file"), tx("看检查结果", "View check results"), tx("完成", "Done")] as const).map((name, index) => {
        const current = (stage === "pick" || stage === "checking" ? 0 : stage === "result" ? 1 : 2) === index;
        return (
          <span key={name}>
            {index > 0 && <span aria-hidden="true"> → </span>}
            <span className={current ? "import-steps__step import-steps__step--current" : "import-steps__step"} aria-current={current ? "step" : undefined}>{`${index + 1} ${name}`}</span>
          </span>
        );
      })}
    </p>
  );
  const head = (
    <div className="adjust-form__head">
      <Link className="link adjust-form__back" to={back}>{tx(`‹ 回到${backName}`, `‹ Back to ${backName}`)}</Link>
      <h3 className="adjust-form__title" ref={heading} tabIndex={-1}>
        {kind === "prices" ? tx("导入价格", "Import prices") : tx("导入库存", "Import inventory")}
      </h3>
      {stepsLine}
    </div>
  );
  const status = (
    <div role="status" className="visually-hidden">
      {announce}
    </div>
  );

  if (stage === "done" && done !== null) {
    return (
      <div className="import-page">
        {head}
        {status}
        <div ref={summaryTitle} tabIndex={-1} className="import-page__focus">
          <Alert kind="success">
            <strong className="alert__title">{tx("已导入", "Imported")}</strong>
            <span>{done.text}</span>
          </Alert>
        </div>
        <div className="import-page__actions">
          <Button
            variant="primary"
            onClick={(event) => {
              const to = kind === "inventory" && done.date !== null ? `${back}?month=${done.date.slice(0, 7)}` : back;
              // 回到那一步时标题的聚焦框按这一下是鼠标还是键盘（M6-10）
              markStepChange(inputSourceOf(event), to);
              void navigate(to, kind === "inventory" && done.date !== null ? { state: { inventoryDate: done.date } } : {});
            }}
          >{tx(`回到${backName}`, `Back to ${backName}`)}</Button>
          <Button
            variant="secondary"
            onClick={() => {
              setStage("pick");
              setChecked(null);
              setFile(null);
              setDone(null);
              setPickNote(null);
            }}
          >
            {tx("再导入一份", "Import another")}
          </Button>
        </div>
      </div>
    );
  }

  if (stage === "result" && checked !== null && file !== null) {
    const problems = checked.counts.error + checked.counts.conflict;
    const changes = checked.counts.add + checked.counts.change;
    const willDo = kind === "prices" ? tx(`新增 ${count(checked.counts.add)} 条、修改 ${count(checked.counts.change)} 条价格`, `add ${count(checked.counts.add)} and change ${count(checked.counts.change)} prices`) : tx(`给 ${count(checked.counts.add)} 天设库存、清除 ${count(checked.counts.change)} 天`, `set inventory for ${count(checked.counts.add)} days and clear ${count(checked.counts.change)}`);
    const shown = checked.rows.filter((row) => (filter === "all" ? true : filter === "problems" ? row.kind === "error" || row.kind === "conflict" : row.kind === filter));
    const blockedReason = problems > 0 ? tx("先把有问题的行改好", "Fix the rows with problems first") : changes === 0 ? tx("没有要导入的内容", "Nothing to import") : null;
    const summary =
      rejection !== null ? (
        <Alert kind={rejection.kind}>
          {rejection.title && <strong className="alert__title">{rejection.title}</strong>}
          <span>{rejection.text}</span>
          {rejection.items && rejection.items.length > 0 && (
            <span className="error-summary__list">
              {rejection.items.map((item) => (
                <span key={item}>{item}</span>
              ))}
            </span>
          )}
          {rejection.recheck && (
            <span className="alert__actions">
              <Button size="sm" onClick={() => void check(file)}>
                {tx("重新检查", "Check again")}
              </Button>
            </span>
          )}
        </Alert>
      ) : problems > 0 ? (
        <Alert kind="danger">
          <strong className="alert__title">{tx(`现在不能导入：有 ${problemsText(checked.counts)}`, `Can't import now: ${problemsText(checked.counts)}`)}</strong>
          <span>
            <strong>{tx("只要有一行有问题，整份都不会写入。", "If any row has a problem, nothing in the file is written.")}</strong>{tx("请在 Excel 里改好（下面写了是哪一格），保存后点「换一个文件」重新上传。没问题的行不用动。", " Fix it in Excel (the cell is shown below), save, then click “Choose another file” to upload again. Rows without problems don’t need changes.")}
          </span>
        </Alert>
      ) : changes === 0 ? (
        <Alert kind="info">
          <strong className="alert__title">{tx("没有要导入的内容", "Nothing to import")}</strong>
          <span>{checked.total === 0 ? tx("文件里没有填任何一行。", "No rows filled in the file.") : tx(`文件里的 ${count(checked.total)} 行都和现在的一样。`, `All ${count(checked.total)} rows in the file are the same as now.`)}</span>
        </Alert>
      ) : (
        <Alert kind="success">
          <strong className="alert__title">{tx("检查通过，可以导入", "Check passed; ready to import")}</strong>
          <span>
            {tx("会", "This will ")}<strong>{willDo}</strong>
            {checked.counts.same > 0 ? tx(`，另有 ${count(checked.counts.same)} ${kind === "prices" ? "行" : "天"}和现在一样，不动`, `, and ${count(checked.counts.same)} ${kind === "prices" ? "row(s)" : "day(s)"} same as now, unchanged`) : ""}
            {tx("。点「确认导入」才会写入。", ". Nothing is written until you click “Confirm import”.")}
          </span>
        </Alert>
      );
    return (
      <div className="import-page">
        {head}
        {status}
        <div className="import-file">
          <span className="import-file__name">{tx(`${file.name} · ${fileSizeText(file.size)} · ${checkedAt} 检查`, `${file.name} · ${fileSizeText(file.size)} · checked ${checkedAt}`)}</span>
          <Button size="sm" onClick={pickAnother}>
            {tx("换一个文件", "Choose another file")}
          </Button>
        </div>
        <div ref={summaryTitle} tabIndex={-1} role={rejection !== null || problems > 0 ? "alert" : "status"} className="import-page__focus">
          {summary}
        </div>
        <div className="import-counts" role="group" aria-label={tx("各类行数", "Rows by type")}>
          <span className="import-counts__total">{tx(`共 ${count(checked.total)} 行：`, `${count(checked.total)} rows in all:`)}</span>
          {(["add", "change", "same", "error", "conflict"] as const).map((entry) => (
            <button key={entry} type="button" className={filter === entry ? "import-counts__item import-counts__item--on" : "import-counts__item"} aria-pressed={filter === entry} onClick={() => setFilter(filter === entry ? "all" : entry)}>
              {names[entry]} <span className="import-counts__number">{count(checked.counts[entry])}</span>
            </button>
          ))}
        </div>
        {problems > 0 && (
          <label className="choice">
            <input type="checkbox" checked={filter === "problems"} onChange={(event) => setFilter(event.target.checked ? "problems" : "all")} />
            <span className="choice__text">{tx("只看有问题的", "Only problems")}</span>
          </label>
        )}
        <div className="import-table__scroll" tabIndex={0} role="region" aria-label={tx("检查结果", "Check results")}>
          <table className="table import-table">
            <caption className="visually-hidden">{tx(`检查结果，共 ${count(checked.total)} 行`, `Check results, ${count(checked.total)} rows`)}</caption>
            <thead>
              <tr>
                <th scope="col">{tx("Excel 行号", "Excel row")}</th>
                <th scope="col">{tx("结果", "Result")}</th>
                <th scope="col">{tx("这一行是什么", "What this row is")}</th>
                <th scope="col">{tx("说明", "Notes")}</th>
              </tr>
            </thead>
            <tbody>
              {shown.map((row) => {
                const look = ROW_LOOK[row.kind];
                return (
                  <tr key={row.row}>
                    <th scope="row" className="import-table__row" data-label={tx("Excel 行号", "Excel row")}>
                      <span className="import-table__mobile">{lang === "en" ? ROW_EN : "第 "}</span>
                      {row.row}
                      {lang === "en" ? null : <span className="import-table__mobile"> 行</span>}
                    </th>
                    <td data-label={tx("结果", "Result")}>
                      <span className={`price-state price-state--${look.tone}`}>
                        <Icon name={look.icon} />
                        {names[row.kind]}
                      </span>
                    </td>
                    <td className="import-table__what" data-label={tx("这一行是什么", "What this row is")}>
                      {row.what}
                    </td>
                    <td className="import-table__notes" data-label={tx("说明", "Notes")}>
                      {row.issues.map((issue) => (
                        <span key={`${issue.cell}${issue.reason}`} className="import-table__issue">
                          <code className="import-table__cell">{issue.cell}</code> {issue.column}：{/[一-鿿]/.test(issue.message) ? issue.message : tx("这一格的内容不对", "This cell's content is invalid")}
                        </span>
                      ))}
                      {row.conflicts.map((text) => (
                        <span key={text} className="import-table__issue">
                          {text}
                        </span>
                      ))}
                    </td>
                  </tr>
                );
              })}
              {shown.length === 0 && (
                <tr>
                  <td colSpan={4}>{checked.total === 0 ? tx("文件里没有填任何一行。", "No rows filled in the file.") : tx("没有这一类的行。", "No rows of this kind.")}</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        {filter !== "all" && shown.length < checked.rows.length && <p className="page-intro">{filter === "problems" ? tx(`另有 ${count(checked.rows.length - shown.length)} 行没有问题，没有列出。`, `${count(checked.rows.length - shown.length)} more rows have no problems and aren't listed.`) : tx(`另有 ${count(checked.rows.length - shown.length)} 行没有列出。`, `${count(checked.rows.length - shown.length)} more rows aren't listed.`)}</p>}
        <p className="page-intro" id="import-confirm-note">
          {tx("检查不会改动任何东西。点「确认导入」时，系统会把这份文件再传一次，并", "Checking changes nothing. When you click “Confirm import”, the file is uploaded again and ")}<strong>{tx("再检查一遍文件和商品有没有变", "checked again for changes to the file or product")}</strong>{tx("；有变化就不会写入，会请你重新检查。写入是整份一起成功或一起不写。", "; if anything changed nothing is written and you’re asked to check again. The whole file is written together or not at all.")}
        </p>
        <div className="import-page__actions">
          <Button
            variant="primary"
            aria-disabled={blockedReason !== null || undefined}
            aria-describedby={blockedReason !== null ? "import-blocked" : "import-confirm-note"}
            onClick={() => {
              if (blockedReason === null) setConfirming(true);
            }}
          >
            {tx("确认导入", "Confirm import")}
          </Button>
          <Button variant="secondary" onClick={pickAnother}>
            {tx("换一个文件", "Choose another file")}
          </Button>
          {blockedReason !== null && (
            <span className="page-intro" id="import-blocked">
              {blockedReason}
            </span>
          )}
        </div>
        <Dialog
          open={confirming}
          title={tx("确认导入？", "Confirm import?")}
          busy={importing}
          dismissOnBackdrop={!importing}
          onClose={() => setConfirming(false)}
          footer={
            <>
              <Button variant="text" data-autofocus disabled={importing} onClick={() => setConfirming(false)}>
                {tx("取消", "Cancel")}
              </Button>
              <Button variant="primary" loading={importing} loadingText={tx("正在导入…", "Importing…")} onClick={() => void confirm()}>
                {tx("确认导入", "Confirm import")}
              </Button>
            </>
          }
        >
          <p>{tx(`会${willDo}。${published ? "这个商品已上架，导入后大约 1 分钟生效。" : ""}`, `This will ${willDo}. ${published ? "This product is listed; changes take effect about 1 minute after importing." : ""}`)}</p>
          <p>
            <strong>{tx("写入后不能一键撤销", "Once written, it can’t be undone in one click")}</strong>{tx("；要改回去，只能再导入一次或在页面上改。", "; to change it back, import again or edit on the page.")}
          </p>
        </Dialog>
      </div>
    );
  }

  const guide: ReactNode =
    kind === "prices" ? (
      <ol className="import-guide__list">
        <li>
          {tx("第一行是表头，不要改；每一行是一条价格，", "Don’t change the header row; each row is one price. ")}<strong>{tx(`一次最多 ${PRICE_LIMITS.maxBatchChanges} 行`, `At most ${PRICE_LIMITS.maxBatchChanges} rows at a time`)}</strong>。
        </li>
        <li>
          {tx("「价格编号」：导出的行带着它，", "“Price ID”: exported rows include it; ")}<strong>{tx("留着 = 修改这一条；新增的行留空", "keep it = change that price; leave it empty for new rows")}</strong>{tx("。导入不会删除价格，要删请在页面上删。", ". Importing never deletes prices; delete them on the page.")}
        </li>
        <li>{tx("「区域」填区域的名称，「车型组」填车型组的编码——只能用文件第二张表「填写说明」里列出的。", "“Area” is the area name and “Vehicle group” the group code—only those listed on the file’s second sheet “Instructions”.")}</li>
        {product.category === "point_to_point" && (
          <>
            <li>
              {tx("「下车区域」：线路价才填（这个商品的另一个服务区域，只管「区域」上车、「下车区域」下车这一个方向）；", "“Drop-off area”: only for route prices (another service area of this product; covers only pickup in “Area” and drop-off in “Drop-off area”, one direction); ")}<strong>{tx("区域价留空", "leave it empty for area prices")}</strong>{tx("。上车、下车不能是同一个区域。", ". Pickup and drop-off can’t be the same area.")}
            </li>
            <li>{tx("「含公里数」「超出每公里」：一口价选填，两格要一起填或都空着。含公里数是 1 到 2,000 的整数；超出的部分不足 1 公里按 1 公里算。", "“Included km” and “Per extra km”: optional for fixed prices; fill both or neither. Included km is a whole number from 1 to 2,000; part of a km beyond counts as 1 km.")}</li>
          </>
        )}
        {product.category === "charter" && <li>{tx("「上车加价」「下车加价」：只有「计价方式」填「区域加价」的行填，不加钱填 0；这时「区域」填加价区域。", "“Pickup surcharge” and “Drop-off surcharge”: only for rows whose “Pricing” is “Area surcharge”; enter 0 for none. “Area” is then the surcharge area.")}</li>}
        <li>
          {tx("金额是", "Amounts are ")}<strong>{tx("结算价", "settlement prices")}</strong>{tx("，币种 ", " in ")}{currency}{tx("，", ", ")}{digits === 0 ? tx("只能填整数", "Whole numbers only") : tx(`最多 ${digits} 位小数`, `At most ${digits} decimal places`)}{tx("。", ". ")}<strong>{tx("小数位多了会报错，不会自动四舍五入。", "Extra decimal places cause an error; they aren’t rounded.")}</strong>
        </li>
        <li>{tx("日期写成 2026-10-01。「生效结束」留空 = 一直有效。", "Write dates like 2026-10-01. Empty “Valid until” = no end.")}</li>
        <li>
          <strong>{tx("不要用公式", "Don’t use formulas")}</strong>{tx("：带公式的格子会报错，请填算好的数。", ": cells with formulas cause errors; enter calculated numbers.")}
        </li>
      </ol>
    ) : (
      <ol className="import-guide__list">
        <li>
          {tx("第一行是表头，不要改；每一行是一天，", "Don’t change the header row; each row is one day. ")}<strong>{tx(`一次最多 ${INVENTORY_LIMITS.maxRangeDays} 行`, `At most ${INVENTORY_LIMITS.maxRangeDays} rows at a time`)}</strong>。
        </li>
        <li>
          {lang === "en" ? (
            <>
              {AVAILABLE_EN.lead}
              {count(INVENTORY_LIMITS.maxDailyTotal)}
              {AVAILABLE_EN.mid}
              <strong>{AVAILABLE_EN.strong}</strong>
              {AVAILABLE_EN.tail}
            </>
          ) : (
            <>
              「可售单数」填 0 到 {count(INVENTORY_LIMITS.maxDailyTotal)} 的整数。<strong>填 0 = 停售；留空 = 清除</strong>（限量时没设的日子卖不出去）。
            </>
          )}
        </li>
        <li>{tx("只能改今天和以后的日子。文件里没有的日子不会动。", "Only today and later can be changed. Days not in the file are left as they are.")}</li>
        <li>
          <strong>{tx("不要用公式。", "Don’t use formulas.")}</strong>
        </li>
      </ol>
    );

  return (
    <div className="import-page">
      {head}
      {status}
      <div role="alert" className="step__alerts">
        {download.notice}
      </div>
      <p className="import-page__intro">
        {kind === "prices" ? tx("先下载模版或导出现有的价格，在 Excel 里填好，再传到这里。", "Download the template or export existing prices, fill it in Excel, then upload it here.") : tx("先导出一段日期的库存，在 Excel 里填好，再传到这里。", "Export inventory for a date range, fill it in Excel, then upload it here.")}
        {tx("传上来以后先检查，", " After upload it is checked first; ")}<strong>{tx("检查不会改动任何东西", "checking changes nothing")}</strong>{tx("；你看过结果、点了确认才会写入。", ". It is written only after you review the result and confirm.")}
      </p>
      <div className="import-page__actions">
        {kind === "prices" ? (
          <>
            <Button disabled={download.busy} onClick={() => void download.run((session) => exportPrices(session, product.id, "none"), "price-template.xlsx")}>
              {tx("下载空白模版", "Download blank template")}
            </Button>
            <Button disabled={download.busy} onClick={() => void download.run((session) => exportPrices(session, product.id, "all"), "prices.xlsx")}>
              {tx("导出现有的价格", "Export existing prices")}
            </Button>
          </>
        ) : (
          <Button disabled={download.busy} onClick={() => void exportDefault()}>
            {tx("导出今后 90 天的库存", "Export inventory for the next 90 days")}
          </Button>
        )}
        {download.busy && <span className="page-intro">{tx("正在准备文件…", "Preparing file…")}</span>}
      </div>
      <details className="import-guide" open>
        <summary className="import-guide__summary">{tx("怎么填", "How to fill it in")}</summary>
        {guide}
        {currency !== "" && kind === "prices" && digits === 0 && <p className="page-intro">{tx(`${CURRENCY_NAMES[currency] ?? currency}没有小数。`, `${CURRENCY_NAMES[currency] ?? currency} has no decimals.`)}</p>}
      </details>
      {pickNote !== null && (
        <p className="page-intro" role="status">
          {pickNote}
        </p>
      )}
      {stage === "checking" && file !== null ? (
        <div className="import-drop import-drop--busy">
          <span className="import-file__name">{`${file.name} · ${fileSizeText(file.size)}`}</span>
          <span className="import-progress" role="progressbar" aria-label={tx("正在检查", "Checking")} />
          <span>{tx("正在检查…", "Checking…")}</span>
          <Button variant="text" size="sm" onClick={() => abort.current?.abort()}>
            {tx("取消", "Cancel")}
          </Button>
        </div>
      ) : (
        <div
          className={dragging ? "import-drop import-drop--over" : "import-drop"}
          onDragOver={(event) => {
            event.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={onDrop}
        >
          <span className="import-drop__hint">{tx("把 .xlsx 文件拖到这里，或", "Drop a .xlsx file here, or ")}</span>
          <input ref={input} className="import-drop__input" id="import-file" type="file" accept=".xlsx,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" onChange={(event) => choose([...(event.target.files ?? [])])} />
          <label className="button button--secondary button--md import-drop__button" htmlFor="import-file">
            {tx("选择文件", "Choose file")}
          </label>
          <span className="import-drop__limit">{tx("只收 .xlsx，最大 1 MB", "Only .xlsx, up to 1 MB")}</span>
        </div>
      )}
      <div role="alert">
        {pickProblem !== null && (
          <Alert kind="danger">
            <span>{pickProblem.text}</span>
            {pickProblem.retry && file !== null && (
              <span className="alert__actions">
                <Button size="sm" onClick={() => void check(file)}>
                  {tx("重试", "Try again")}
                </Button>
              </span>
            )}
          </Alert>
        )}
      </div>
    </div>
  );
}
