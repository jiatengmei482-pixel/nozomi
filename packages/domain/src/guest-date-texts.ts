/**
 * 客人看的日期时间按界面语言写（M11-04，ADR 0113）：官网页面（`apps/web/src/lib/site-display.ts` 的 `guestLocalText`）和客人邮件共用这一份。
 * `{y}` 年、`{m}` 月（数字）、`{mon}` 月（英文缩写）、`{d}` 日、`{w}` 星期、`{t}` 时:分。
 * 中文「10月26日（周一）17:45」，日文「10月26日(月) 17:45」，英文「Mon, Oct 26, 17:45」；带年份的用 `otherYear`。
 * 这个文件不依赖别的模块，只做替换：「今年要不要写年份」由调用方决定（页面按当地今年，邮件一律写年份——客人可能隔很久才翻出来看）。
 */
import type { GuestLang } from "./guest-ui-language.ts";

export const GUEST_DATE_TEXTS: Readonly<Record<GuestLang, { thisYear: string; otherYear: string; weekdays: readonly string[] }>> = {
  zh: { thisYear: "{m}月{d}日（{w}）{t}", otherYear: "{y}年{m}月{d}日（{w}）{t}", weekdays: ["周日", "周一", "周二", "周三", "周四", "周五", "周六"] },
  ja: { thisYear: "{m}月{d}日({w}) {t}", otherYear: "{y}年{m}月{d}日({w}) {t}", weekdays: ["日", "月", "火", "水", "木", "金", "土"] },
  en: { thisYear: "{w}, {mon} {d}, {t}", otherYear: "{w}, {mon} {d}, {y}, {t}", weekdays: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"] },
};

const EN_MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"] as const;

/** 当地的 `YYYY-MM-DDTHH:mm`（或 `YYYY-MM-DD HH:mm`）→ 按语言的写法；`withYear` 用带年份的那种。认不出的原样返回 */
export function guestDateText(local: string, lang: GuestLang, withYear: boolean): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})[T ](\d{2}:\d{2})/.exec(local);
  if (match === null) return local;
  const [, year = "", month = "", day = "", time = ""] = match;
  const formats = GUEST_DATE_TEXTS[lang];
  const values: Readonly<Record<string, string>> = {
    y: year,
    m: String(Number(month)),
    mon: EN_MONTHS[Number(month) - 1] ?? month,
    d: String(Number(day)),
    w: formats.weekdays[new Date(Date.UTC(Number(year), Number(month) - 1, Number(day))).getUTCDay()] ?? "",
    t: time,
  };
  return (withYear ? formats.otherYear : formats.thisYear).replace(/\{(\w+)\}/g, (whole, name: string) => values[name] ?? whole);
}
