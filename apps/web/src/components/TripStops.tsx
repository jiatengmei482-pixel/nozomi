/**
 * 包车行程（M9W-02 / M9W-03，ADR 0088）：上车 → 经停（停留）→ 下车，按顺序的列表。
 * 编号（M9P-20，ADR 0096）：上车 = 1、经停依次、下车 = 最后，和行程地图的标记一致；两行之间写这一段的行驶时长和公里（有路线时）。
 * 官网下单页（带各段行驶分钟）、官网订单页、运营 / 供应商订单详情、司机页共用；这里**不含任何价格**。
 * 没有经停点的订单不用它（页面照旧只写上车、下车地点）。
 * 指定到达时间（M9P-20 P3）：经停行写「须在 14:00 前到达」；运营 / 供应商订单详情没有逐段时长（订单接口还没有 itinerary.legs，ADR 0096 P1 遗留），不标预计晚到。
 */
import { documentConsoleLang } from "../lib/console-lang.ts";
import { useGuestLang } from "../lib/guest-lang-context.tsx";
import type { GuestLang } from "../lib/guest-lang.ts";
import { guestUiCopy } from "../lib/guest-ui-texts.ts";
import { itineraryCopy } from "../lib/itinerary-texts.ts";
import { Icon } from "./Icon.tsx";
import { type OrderItinerary, type ScheduleRow, durationText, kmText, orderItineraryText, scheduleRows } from "../lib/charter-itinerary.ts";

/** 「行驶约 35 分钟 · 28.4 公里」；没有米数时只写时长 */
function driveText(row: ScheduleRow, lang: GuestLang): string {
  const duration = durationText(row.driveMinutes ?? 0, lang);
  return row.driveMeters === null ? itineraryCopy("drive", { duration }, lang) : itineraryCopy("driveKm", { duration, km: kmText(row.driveMeters, lang) }, lang);
}

/**
 * `late`：按行的 `key` 给的晚到提示（M9P-20 P3，官网下单页按当前顺序算；订单详情没有逐段时长，不给）。
 * 指定了到达时间的经停写「须在 14:00 前到达」（`row.deadline`）。
 * `times`：按行的 `key` 给的预计时刻（「09:00 出发」「预计 10:15 到 · 11:15 出发」「预计 18:00 到」，业主 2026-11-17；官网下单页按当前报价算）。
 * 晚到的那一行整行标红（`trip-stops__item--late`）。
 */
export function TripStops({ rows, label, late = {}, times = {} }: { rows: readonly ScheduleRow[]; label?: string; late?: Readonly<Record<string, string>>; times?: Readonly<Record<string, string>> }) {
  const lang = useGuestLang();
  return (
    <ol className="trip-stops" aria-label={label ?? guestUiCopy("tripLabel", lang)}>
      {rows.map((row) => (
        <li key={row.key} className={`trip-stops__item trip-stops__item--${row.kind}${late[row.key] !== undefined ? " trip-stops__item--late" : ""}`}>
          {row.driveMinutes !== null && <span className="trip-stops__drive">{driveText(row, lang)}</span>}
          <span className="trip-stops__line">
            <span className="trip-stops__label">
              <span className="trip-stops__number">{row.number}</span> {row.kindName}
            </span>
            <span className="trip-stops__name">{row.name}</span>
          </span>
          {times[row.key] !== undefined && <span className="trip-stops__time">{times[row.key]}</span>}
          {row.stayMinutes !== null && <span className="trip-stops__stay">{guestUiCopy("stay", lang, { duration: durationText(row.stayMinutes, lang) })}</span>}
          {row.deadline !== null && <span className="trip-stops__deadline">{row.deadline}</span>}
          {late[row.key] !== undefined && (
            <span className="trip-stops__late">
              <Icon name="alert-triangle" /> {late[row.key]}
            </span>
          )}
        </li>
      ))}
    </ol>
  );
}

/** 订单上的经停点 → 行程的各行（上车、经停、下车的名称用订单上的地址）；客人订单页按界面语言传 `lang` */
export function orderStopRows(order: { pickup: { address: string } | null; dropoff: { address: string } | null; waypoints?: readonly { name: string; stay_minutes: number; arrive_by?: unknown }[] | null | undefined }, lang: GuestLang = "zh"): ScheduleRow[] | null {
  if (order.waypoints === null || order.waypoints === undefined || order.waypoints.length === 0) return null;
  return scheduleRows(order.pickup?.address ?? "—", order.dropoff === null ? null : order.dropoff.address, order.waypoints, null, lang);
}

/** 运营、供应商订单详情「行程」卡片里的「经停点」一项（`details` 列表的一行）；没有经停点时不出 */

/** 供应商后台选 English 时的文案（M13-14）。 */
const tx = (zh: string, en: string): string => (documentConsoleLang() === "en" ? en : zh);

export function OrderStopsItem({ order }: { order: Parameters<typeof orderStopRows>[0] & { itinerary?: OrderItinerary | null } }) {
  const lang = documentConsoleLang() === "en" ? "en" : "zh";
  const rows = orderStopRows(order, lang);
  if (rows === null) return null;
  const summary = orderItineraryText(order.itinerary, lang);
  return (
    <div className="details__item">
      <dt>{tx("经停点", "Stops")}</dt>
      <dd>
        <TripStops rows={rows} label={tx("包车行程", "Charter itinerary")} />
        {summary !== null && <p className="trip-stops__summary">{summary}</p>}
      </dd>
    </div>
  );
}
