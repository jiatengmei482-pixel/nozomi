/**
 * 接机订单的集合地点、乘车处（M12-06）在官网订单页、司机页、客人邮件上的标签，按键取（页面和邮件用同一份）。
 * 官网订单页按界面语言取（M11-04，ADR 0113）；司机页、确认邮件照旧用中文（不传语言）。
 * 写法同 `price-note-texts.ts`：中文必填，日文、英文按 key 补，取不到时退回中文；`{名字}` 是占位。
 */
import type { GuestLang } from "./guest-ui-language.ts";

export type MeetingGuideLang = GuestLang;

export type MeetingGuideTextKey = "meetingPoint" | "pickupPoint" | "placeLine";

const ZH: Readonly<Record<MeetingGuideTextKey, string>> = {
  meetingPoint: "集合地点",
  pickupPoint: "乘车处",
  /** 多航站楼的机场每条前面写航站楼名称 */
  placeLine: "{place}：",
};

export const MEETING_GUIDE_TEXTS: {
  zh: Readonly<Record<MeetingGuideTextKey, string>>;
  ja: Readonly<Partial<Record<MeetingGuideTextKey, string>>>;
  en: Readonly<Partial<Record<MeetingGuideTextKey, string>>>;
} = {
  zh: ZH,
  ja: {
    meetingPoint: "待ち合わせ場所",
    pickupPoint: "乗り場",
    placeLine: "{place}：",
  },
  en: {
    meetingPoint: "Meeting point",
    pickupPoint: "Pickup point",
    placeLine: "{place}: ",
  },
};

export function meetingGuideCopy(key: MeetingGuideTextKey, lang: MeetingGuideLang = "zh", params: Readonly<Record<string, string | number>> = {}): string {
  const template = MEETING_GUIDE_TEXTS[lang][key] || ZH[key];
  return template.replace(/\{(\w+)\}/g, (whole, name: string) => (name in params ? String(params[name]) : whole));
}
