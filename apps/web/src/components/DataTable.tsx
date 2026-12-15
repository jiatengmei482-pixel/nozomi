/**
 * 表格（docs/design/02-components.md 第 5 节）：真正的 <table>，只在自己的容器里横向滚动，第一列固定在左侧。
 * 加载、出错、空三种状态都画在表格容器里（表头保留）；已有内容再次加载时保留旧内容并变淡。
 */
import { useConsoleLang } from "../lib/console-lang-context.tsx";
import { zhEn } from "../lib/console-lang.ts";
import { type ReactNode, useLayoutEffect, useRef } from "react";
import { Button } from "./Button.tsx";
import { StateBlock } from "./States.tsx";

export interface Column<T> {
  key: string;
  header: string;
  cell(row: T): ReactNode;
  align?: "end";
  /** 长文字列（M12-14）：单行放不下时末尾省略号，鼠标悬停看全文（title）；手机上改成卡片时照常折行 */
  wrap?: boolean;
  /**
   * 手机上表格改成卡片（外面包 `.card-table`）时，在值前面写出列名，如「创建时间：…」。
   * 卡片里有几个看不出含义的值（两个日期）时用；桌面上不显示，读屏照旧从表头读列名。
   */
  cardLabel?: boolean;
}

/** 单行省略的格子：把格子里的全部文字放进 title，悬停时看得到全文（内容是链接、徽标时也一样） */
function Truncated({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLSpanElement>(null);
  useLayoutEffect(() => {
    const node = ref.current;
    if (node === null) return;
    const text = (node.textContent ?? "").trim();
    if (text === "") node.removeAttribute("title");
    else node.setAttribute("title", text);
  });
  return (
    <span ref={ref} className="table__truncate">
      {children}
    </span>
  );
}

export type TableState = "loading" | "error" | "forbidden" | "ready";

export interface DataTableProps<T> {
  label: string;
  columns: readonly Column<T>[];
  rows: readonly T[];
  rowKey(row: T): string;
  state: TableState;
  /** 已有内容，正在重新取 */
  refreshing?: boolean;
  skeletonRows?: number;
  onRetry(): void;
  /** 没有行时显示什么 */
  empty: ReactNode;
}

export function DataTable<T>({ label, columns, rows, rowKey, state, refreshing = false, skeletonRows = 5, onRetry, empty }: DataTableProps<T>) {
  const lang = useConsoleLang();
  const tx = (zh: string, en: string): string => zhEn(lang, zh, en);
  const showRows = state === "ready" || (refreshing && rows.length > 0);
  return (
    <div className="table-wrap" aria-busy={state === "loading" || refreshing || undefined}>
      {refreshing && <div className="table-wrap__progress" aria-hidden="true" />}
      <div className="table-scroll" tabIndex={0} role="region" aria-label={label}>
        <table className={refreshing ? "table table--stale" : "table"}>
          <thead>
            <tr>
              {columns.map((column) => (
                <th key={column.key} scope="col" className={column.align === "end" ? "table__cell--end" : undefined}>
                  {column.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {showRows &&
              rows.map((row) => (
                <tr key={rowKey(row)}>
                  {columns.map((column, index) => {
                    const className = [column.align === "end" ? "table__cell--end" : "", column.wrap ? "table__cell--truncate" : ""].filter(Boolean).join(" ") || undefined;
                    const content = (
                      <>
                        {column.cardLabel && (
                          <span className="table__card-label" aria-hidden="true">
                            {column.header}：
                          </span>
                        )}
                        {column.wrap ? <Truncated>{column.cell(row)}</Truncated> : column.cell(row)}
                      </>
                    );
                    return index === 0 ? (
                      <th key={column.key} scope="row" className={className}>
                        {content}
                      </th>
                    ) : (
                      <td key={column.key} className={className}>
                        {content}
                      </td>
                    );
                  })}
                </tr>
              ))}
            {state === "loading" &&
              !showRows &&
              Array.from({ length: skeletonRows }, (_, index) => (
                <tr key={index} aria-hidden="true">
                  {columns.map((column) => (
                    <td key={column.key}>
                      <span className="table__skeleton" />
                    </td>
                  ))}
                </tr>
              ))}
          </tbody>
        </table>
      </div>
      {state === "loading" && !showRows && (
        <span className="visually-hidden" role="status">
          {tx("加载中", "Loading")}
        </span>
      )}
      {state === "error" && !showRows && (
        <StateBlock
          title={tx("加载失败", "Could not load")}
          description={tx("请检查网络后重试。", "Check your network and try again.")}
          action={
            <Button variant="secondary" onClick={onRetry}>
              {tx("重试", "Try again")}
            </Button>
          }
        />
      )}
      {state === "forbidden" && <StateBlock tone="neutral" title={tx("你没有权限查看这里", "You do not have access to this page")} description={tx("需要的话，请联系管理员开通。", "Ask your administrator to give you access if you need it.")} />}
      {state === "ready" && rows.length === 0 && empty}
    </div>
  );
}

export const PAGE_SIZES = [20, 50, 100] as const;

export interface CursorPaginationProps {
  total: number | null;
  pageSize: number;
  onPageSizeChange(size: number): void;
  hasPrevious: boolean;
  hasNext: boolean;
  onPrevious(): void;
  onNext(): void;
  busy?: boolean;
}

/** 游标分页：只有「上一页」「下一页」，没有页码。 */
export function CursorPagination({ total, pageSize, onPageSizeChange, hasPrevious, hasNext, onPrevious, onNext, busy = false }: CursorPaginationProps) {
  const lang = useConsoleLang();
  const tx = (zh: string, en: string): string => zhEn(lang, zh, en);
  return (
    <nav className="pagination" aria-label={tx("分页", "Pagination")}>
      <div className="pagination__info">
        {total !== null && <span>{tx(`共 ${new Intl.NumberFormat("zh-Hans").format(total)} 条`, `${new Intl.NumberFormat("en").format(total)} total`)}</span>}
        <label className="pagination__size">
          {tx("每页", "Per page")}
          <select className="input select input--sm" value={pageSize} onChange={(event) => onPageSizeChange(Number(event.target.value))}>
            {PAGE_SIZES.map((size) => (
              <option key={size} value={size}>
                {size}
              </option>
            ))}
          </select>
          {tx("条", "")}
        </label>
      </div>
      <div className="pagination__buttons">
        <Button size="sm" disabled={!hasPrevious || busy} onClick={onPrevious}>
          {tx("上一页", "Previous")}
        </Button>
        <Button size="sm" disabled={!hasNext || busy} onClick={onNext}>
          {tx("下一页", "Next")}
        </Button>
      </div>
    </nav>
  );
}
