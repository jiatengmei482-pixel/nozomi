/**
 * 接机订单的集合地点、乘车处（M12-06）：接口给的 `meeting_guide` → 页面上一行一行的文字（官网订单页、司机页共用）。
 * 订单只记到机场，多航站楼的机场每条前面写航站楼名称；只有一条时不写。说明按 中文 → 英语 → 日语 取第一个有的（`displayName`）。
 */
import type { MeetingGuideEntry } from "../api/site.ts";
import type { GuestLang } from "./guest-lang.ts";
import { type DisplayText, displayName } from "./master-display.ts";

export interface MeetingGuideLine {
  key: string;
  /** 航站楼（或机场）名称；只有一条时为 null */
  place: DisplayText | null;
  text: DisplayText;
}

/** `lang`：客人订单页的界面语言（M11-04），先取这种语言的名称和说明；司机页不传 */
export function meetingGuideLines(entries: readonly MeetingGuideEntry[], field: "meeting_point" | "pickup_point", lang?: GuestLang): MeetingGuideLine[] {
  const named = entries.length > 1;
  return entries.flatMap((entry) => {
    const text = entry[field];
    return text === null ? [] : [{ key: entry.code, place: named ? displayName(entry.name, lang) : null, text: displayName(text, lang) }];
  });
}
