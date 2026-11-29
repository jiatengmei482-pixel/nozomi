import { test } from "node:test";
import assert from "node:assert/strict";
import { meetingGuide, meetingGuideApplies, meetingGuideMailNotes, type MeetingGuidePlace } from "./meeting-guide.ts";

const place = (code: string, extra: Partial<MeetingGuidePlace> = {}): MeetingGuidePlace => ({ code, name: { zh: `${code} 名称`, ja: `${code} 名前` }, meetingPoint: null, pickupPoint: null, pickupPointConfirmed: false, ...extra });

test("只有接机显示集合地点", () => {
  assert.equal(meetingGuideApplies({ category: "airport_transfer", direction: "pickup" }), true);
  assert.equal(meetingGuideApplies({ category: "airport_transfer", direction: "dropoff" }), false);
  assert.equal(meetingGuideApplies({ category: "point_to_point", direction: null }), false);
  assert.equal(meetingGuideApplies({ category: "charter", direction: null }), false);
});

test("单航站楼机场：说明挂在机场上", () => {
  const guide = meetingGuide(place("UKB", { meetingPoint: { zh: "到达大厅出口" } }), []);
  assert.deepEqual(guide, [{ code: "UKB", name: { zh: "UKB 名称", ja: "UKB 名前" }, terminal: false, meetingPoint: { zh: "到达大厅出口" }, pickupPoint: null }]);
});

test("多航站楼：航站楼按编码排，什么都没有的不列", () => {
  const guide = meetingGuide(place("HND"), [place("HND-T3", { meetingPoint: { zh: "三" } }), place("HND-T2"), place("HND-T1", { meetingPoint: { zh: "一" } })]);
  assert.deepEqual(
    guide.map((entry) => [entry.code, entry.terminal]),
    [
      ["HND-T1", true],
      ["HND-T3", true],
    ],
  );
});

test("乘车处只给已核实的；没核实的乘车处不算有说明", () => {
  const guide = meetingGuide(place("NRT"), [place("NRT-T1", { pickupPoint: { zh: "待确认" } }), place("NRT-T2", { pickupPoint: { zh: "1 号乘车处" }, pickupPointConfirmed: true })]);
  assert.deepEqual(
    guide.map((entry) => [entry.code, entry.pickupPoint]),
    [["NRT-T2", { zh: "1 号乘车处" }]],
  );
});

test("邮件两行：一条时不写名称，多条时写名称、用「；」隔开，中文没有用日文", () => {
  assert.deepEqual(meetingGuideMailNotes(meetingGuide(place("UKB", { meetingPoint: { zh: "出口" } }), [])), { meeting_point_note: "出口", pickup_point_note: "" });
  const guide = meetingGuide(place("HND"), [place("HND-T1", { meetingPoint: { zh: "一" }, pickupPoint: { ja: "0番" }, pickupPointConfirmed: true }), place("HND-T2", { meetingPoint: { en: "two" } })]);
  assert.deepEqual(meetingGuideMailNotes(guide), { meeting_point_note: "HND-T1 名称：一；HND-T2 名称：two", pickup_point_note: "HND-T1 名称：0番" });
  assert.deepEqual(meetingGuideMailNotes([]), { meeting_point_note: "", pickup_point_note: "" });
});
