/**
 * 接机订单的集合地点和乘车处（M12-06）：官网订单页、司机页、客人邮件共用一份。
 * 规则在 `@nozomi/domain` 的 `meetingGuide`：只有接机，只给已核实的乘车处。
 */
import { type MeetingGuideEntry, meetingGuide, meetingGuideApplies } from "@nozomi/domain";
import type { Db } from "../db/context.ts";
import { findAirportWithActiveTerminals } from "../repos/master-data.ts";
import type { Order } from "../repos/orders.ts";
type Json = Record<string, unknown>;

/** 不是接机、没有机场时为空 */
export async function orderMeetingGuide(db: Db, order: Pick<Order, "category" | "direction" | "placeId">): Promise<MeetingGuideEntry[]> {
  if (!meetingGuideApplies(order) || order.placeId === null) return [];
  const found = await findAirportWithActiveTerminals(db, order.placeId);
  return found === null ? [] : meetingGuide(found.airport, found.terminals);
}

/** 接口里的样子：`meeting_point`、`pickup_point` 是中文、日文、英文的说明（有哪种给哪种），没有为 null */
export function meetingGuideJson(entries: readonly MeetingGuideEntry[]): Json[] {
  return entries.map((entry) => ({ code: entry.code, name: entry.name, terminal: entry.terminal, meeting_point: entry.meetingPoint, pickup_point: entry.pickupPoint }));
}
