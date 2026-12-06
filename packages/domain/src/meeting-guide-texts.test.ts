import { test } from "node:test";
import assert from "node:assert/strict";
import { MEETING_GUIDE_TEXTS, type MeetingGuideTextKey, meetingGuideCopy } from "./meeting-guide-texts.ts";

const placeholders = (text: string): string => [...text.matchAll(/\{(\w+)\}/g)].map((match) => match[1]).sort().join(",");
const keys = Object.keys(MEETING_GUIDE_TEXTS.zh) as MeetingGuideTextKey[];

test("集合指引的标签表：日文、英文每一条都有，不多不少，占位和中文一致", () => {
  for (const lang of ["ja", "en"] as const) {
    assert.deepEqual(Object.keys(MEETING_GUIDE_TEXTS[lang]).sort(), [...keys].sort(), lang);
    for (const key of keys) {
      const text = MEETING_GUIDE_TEXTS[lang][key] ?? "";
      assert.notEqual(text.trim(), "", `${lang}.${key}`);
      assert.equal(placeholders(text), placeholders(MEETING_GUIDE_TEXTS.zh[key]), `${lang}.${key}`);
    }
  }
});

test("不传语言照旧中文（司机页、邮件不变），传了按语言", () => {
  assert.equal(meetingGuideCopy("meetingPoint"), "集合地点");
  assert.equal(meetingGuideCopy("pickupPoint"), "乘车处");
  assert.equal(meetingGuideCopy("placeLine", "zh", { place: "第 1 航站楼" }), "第 1 航站楼：");
  assert.equal(meetingGuideCopy("meetingPoint", "en"), "Meeting point");
  assert.equal(meetingGuideCopy("pickupPoint", "ja"), "乗り場");
  assert.equal(meetingGuideCopy("placeLine", "en", { place: "Terminal 1" }), "Terminal 1: ");
});
