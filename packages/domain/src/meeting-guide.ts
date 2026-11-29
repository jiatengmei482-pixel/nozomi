/**
 * 接机时客人去哪里找司机、在哪里上车（M12-06）：订单页、司机页、客人邮件共用。
 *
 * 订单只记到机场（`orders.place_id`），不知道客人落哪个航站楼，所以列出这个机场登记的全部说明：
 * 单航站楼的机场说明挂在机场上，多航站楼的挂在各航站楼上（见 `MeetingPoint`）。
 * 乘车处只给已核实的（`confirmedPickupPoint`）；集合地点和已核实的乘车处都没有的航站楼不列。
 */
import { confirmedPickupPoint, type LocalizedText, type MeetingPoint, type PickupPointState } from "./master-data.ts";

export interface MeetingGuidePlace extends PickupPointState {
  code: string;
  name: LocalizedText;
  meetingPoint: MeetingPoint | null;
}

export interface MeetingGuideEntry {
  code: string;
  name: LocalizedText;
  /** 这一条挂在航站楼上（不是机场本身） */
  terminal: boolean;
  meetingPoint: MeetingPoint | null;
  pickupPoint: MeetingPoint | null;
}

/** 只有接机（落地后去找司机）用得上；送机、点对点、包车都不显示 */
export function meetingGuideApplies(order: { category: string; direction: string | null }): boolean {
  return order.category === "airport_transfer" && order.direction === "pickup";
}

/** 机场和它在用的航站楼（调用方只传在用的）→ 要显示的说明，机场在前，航站楼按编码排 */
export function meetingGuide(airport: MeetingGuidePlace, terminals: readonly MeetingGuidePlace[]): MeetingGuideEntry[] {
  const entry = (place: MeetingGuidePlace, terminal: boolean): MeetingGuideEntry => ({ code: place.code, name: place.name, terminal, meetingPoint: place.meetingPoint, pickupPoint: confirmedPickupPoint(place) });
  const sorted = [...terminals].sort((a, b) => (a.code < b.code ? -1 : a.code > b.code ? 1 : 0));
  return [entry(airport, false), ...sorted.map((place) => entry(place, true))].filter((item) => item.meetingPoint !== null || item.pickupPoint !== null);
}

const zhText = (text: MeetingPoint): string => text.zh ?? text.ja ?? text.en ?? "";
const zhName = (entry: MeetingGuideEntry): string => entry.name.zh ?? entry.name.ja ?? entry.name.en ?? entry.code;

/**
 * 客人邮件里的两行（中文模板）：`meeting_point_note`「集合地点」、`pickup_point_note`「乘车处」。
 * 有不止一条时每条前面写航站楼（或机场）名称，用「；」隔开；没有的为空（那一行整行不出现）。
 */
export function meetingGuideMailNotes(entries: readonly MeetingGuideEntry[]): { meeting_point_note: string; pickup_point_note: string } {
  const named = entries.length > 1;
  const join = (pick: (entry: MeetingGuideEntry) => MeetingPoint | null): string =>
    entries
      .flatMap((entry) => {
        const text = pick(entry);
        return text === null ? [] : [`${named ? `${zhName(entry)}：` : ""}${zhText(text)}`];
      })
      .join("；");
  return { meeting_point_note: join((entry) => entry.meetingPoint), pickup_point_note: join((entry) => entry.pickupPoint) };
}
