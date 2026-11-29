/**
 * 接机订单的集合地点、乘车处（M12-06）在官网订单页、司机页、客人邮件上的标签，按键取（页面和邮件用同一份）。
 * 写法同 `step-bar-texts.ts`：中文必填；日文、英文暂时留空，取不到时退回中文，以后补译（M11-04）只改这里。
 */
export type MeetingGuideLang = "zh" | "ja" | "en";

export type MeetingGuideTextKey = "meetingPoint" | "pickupPoint";

const ZH: Readonly<Record<MeetingGuideTextKey, string>> = {
  meetingPoint: "集合地点",
  pickupPoint: "乘车处",
};

export const MEETING_GUIDE_TEXTS: Readonly<Record<MeetingGuideLang, Partial<Record<MeetingGuideTextKey, string>>>> = { zh: ZH, ja: {}, en: {} };

export function meetingGuideCopy(key: MeetingGuideTextKey, lang: MeetingGuideLang = "zh"): string {
  return MEETING_GUIDE_TEXTS[lang][key] ?? ZH[key];
}
