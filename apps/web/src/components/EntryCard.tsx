/**
 * 入口卡片（docs/design/02-components.md 第 18 节）：首页上「进入某个模块 + 看一眼数量」。
 * 标题是链接，可点区域铺满整张卡片；提醒行是另一个链接，盖在上面单独可点。
 * 第一个数量是大数字、说明在数字下面；其余数量用小字排在卡片最底下，提醒在它上面（M12-13 跟进）。
 */
import { useConsoleLang } from "../lib/console-lang-context.tsx";
import { zhEn } from "../lib/console-lang.ts";
import { useId } from "react";
import { Link } from "react-router";
import { formatCount } from "../lib/master-display.ts";
import { Icon, type IconName } from "./Icon.tsx";

export interface EntryCount {
  value: number;
  label: string;
}

export interface EntryReminder {
  text: string;
  to: string;
}

/** 数量行：加载中、没加载出来、几组数量；没有数量可数的模块（如汇率）写一句状态 */
export type EntryCounts = { status: "loading" } | { status: "failed" } | { status: "ready"; counts: readonly EntryCount[] } | { status: "text"; text: string };

export interface EntryCardProps {
  title: string;
  /** 标题左边浅色底圆角块里的线性图标（M12-13），和侧栏同一个模块的图标一样 */
  icon?: IconName;
  /** 没有对应页面的模块不给地址：标题是普通文字，不可点 */
  to?: string;
  counts: EntryCounts;
  reminders?: readonly EntryReminder[];
}

export function EntryCard({ title, icon, to, counts, reminders = [] }: EntryCardProps) {
  const lang = useConsoleLang();
  const countsId = useId();
  const minorId = useId();
  const minorCounts = counts.status === "ready" ? counts.counts.slice(1) : [];
  return (
    <div className={to !== undefined ? "entry-card entry-card--link" : "entry-card"}>
      <div className="entry-card__title-row">
        {icon !== undefined && (
          <span className="entry-card__icon-tile">
            <Icon name={icon} />
          </span>
        )}
        {to !== undefined ? (
          <>
            <Link className="entry-card__title" to={to} aria-describedby={minorCounts.length > 0 ? `${countsId} ${minorId}` : countsId}>
              {title}
            </Link>
            <Icon name="chevron-right" className="entry-card__arrow" />
          </>
        ) : (
          <span className="entry-card__title">{title}</span>
        )}
      </div>
      <div id={countsId} className="entry-card__counts-row">
        {counts.status === "loading" && <span className="entry-card__skeleton" aria-hidden="true" />}
        {counts.status === "failed" && (
          <span className="entry-card__missing">
            <span aria-hidden="true">—</span>
            <span className="visually-hidden">{zhEn(lang, "数量没有加载出来", "Counts could not be loaded")}</span>
          </span>
        )}
        {counts.status === "text" && <span className="entry-card__text">{counts.text}</span>}
        {counts.status === "ready" && counts.counts[0] !== undefined && (
          <dl className="entry-card__counts">
            <div className="entry-card__count entry-card__count--primary">
              <dt>{counts.counts[0].label}</dt>
              <dd>{formatCount(counts.counts[0].value)}</dd>
            </div>
          </dl>
        )}
      </div>
      {reminders.map((reminder) => (
        <Link key={reminder.text} className="entry-card__reminder" to={reminder.to}>
          <Icon name="alert-triangle" className="entry-card__reminder-icon" />
          <span className="entry-card__reminder-text">{reminder.text}</span>
          <Icon name="chevron-right" className="entry-card__reminder-icon" />
        </Link>
      ))}
      {minorCounts.length > 0 && (
        <dl id={minorId} className="entry-card__minor-counts">
          {minorCounts.map((count) => (
            <div key={count.label} className="entry-card__count">
              <dt>{count.label}</dt>
              <dd>{formatCount(count.value)}</dd>
            </div>
          ))}
        </dl>
      )}
    </div>
  );
}
