/**
 * 官网报不出价时「留下联系方式、人工报价」（M8-21，ADR 0076；规范 docs/design/pages/site-booking-v2.md 第 11 节）。
 *
 * - 只收两项：邮箱、WhatsApp（以 + 开头的国际格式），至少一项；格式规则和接口同一份（@nozomi/domain 的 manualQuoteEmail、whatsappDigits）。
 * - 行程由页面自动带上；缺了哪一项（日期、时间、包车时长）就请客人先在上面补上。
 * - 「通过 WhatsApp 联系我们」：号码来自官网配置 `support_whatsapp`，预先写好的一句话只有行程要点（manualQuoteWhatsappText）。
 * - 客人看到的说法在 `order-form-texts.ts`，按界面语言取（M11-04，ADR 0113）；`lang` 不传是中文。
 */
import { type ManualQuoteTrip, isRealLocalDateTime, manualQuoteEmail, manualQuoteWhatsappText, whatsappDigits } from "@nozomi/domain";
import { ApiError } from "../api/client.ts";
import type { SiteCategory, SiteManualQuoteRequest } from "../api/site.ts";
import type { GuestLang } from "./guest-lang.ts";
import { type OrderFormTextKey, orderFormCopy } from "./order-form-texts.ts";

export interface ManualQuotePlaceDraft {
  name: string;
  lat: number;
  lng: number;
}

/** 页面当时的行程（缺的项为 null）。 */
export interface ManualQuoteTripDraft {
  category: SiteCategory;
  cityId: string | null;
  pickup: ManualQuotePlaceDraft | null;
  dropoff: ManualQuotePlaceDraft | null;
  /** 当地时间 YYYY-MM-DDTHH:mm；日期或时间没选时为 null */
  serviceLocal: string | null;
  passengers: number;
  luggage: number;
  packageHours: number | null;
  /** 包车填好的经停点（M9W-04），按顺序；没有或不是包车为空数组（可以不给，等于空） */
  waypoints?: readonly ManualQuoteWaypointDraft[];
}

/** 包车的一个经停点（M9W-04）：地点和停留分钟；客人指定了到达时间的带上（M9P-20 P3，写法同询价） */
export interface ManualQuoteWaypointDraft extends ManualQuotePlaceDraft {
  stayMinutes: number;
  arriveBy?: { day_offset: 0 | 1; time: string };
}

export interface ManualQuoteContact {
  email: string;
  whatsapp: string;
  /** 陷阱字段：页面上看不到，人不会填 */
  website: string;
}

export const emptyManualQuoteContact = (): ManualQuoteContact => ({ email: "", whatsapp: "", website: "" });

export type ManualQuoteErrors = Partial<Record<"email" | "whatsapp", string>>;

export type ManualQuoteTextKey = "required" | "email" | "whatsapp" | "whatsappHint" | "consent" | "success";
const MANUAL_QUOTE_KEYS: Readonly<Record<ManualQuoteTextKey, OrderFormTextKey>> = { required: "mqRequired", email: "mqEmail", whatsapp: "mqWhatsapp", whatsappHint: "mqWhatsappHint", consent: "mqConsent", success: "mqSuccess" };

/** 留联系方式那一块的说法，按界面语言 */
export function manualQuoteCopy(key: ManualQuoteTextKey, lang: GuestLang = "zh"): string {
  return orderFormCopy(MANUAL_QUOTE_KEYS[key], lang);
}

/** 中文的同一份（以前的写法，调用处改成 `manualQuoteCopy` 前照旧可用） */
export const MANUAL_QUOTE_TEXTS: Readonly<Record<ManualQuoteTextKey, string>> = {
  required: manualQuoteCopy("required"),
  email: manualQuoteCopy("email"),
  whatsapp: manualQuoteCopy("whatsapp"),
  whatsappHint: manualQuoteCopy("whatsappHint"),
  consent: manualQuoteCopy("consent"),
  success: manualQuoteCopy("success"),
};

/** 包车的经停点；不是包车时不算 */
function charterStops(trip: ManualQuoteTripDraft): readonly ManualQuoteWaypointDraft[] {
  return trip.category === "charter" ? (trip.waypoints ?? []) : [];
}

/** 行程还缺什么（客人要先在上面补上的），按页面上的顺序；齐了返回空数组。 */
export function missingTripParts(trip: ManualQuoteTripDraft, lang: GuestLang = "zh"): string[] {
  const missing: string[] = [];
  if (trip.pickup === null) missing.push(orderFormCopy(trip.category === "charter" ? "missingPickup" : "missingFrom", lang));
  if (trip.category !== "charter" && trip.dropoff === null) missing.push(orderFormCopy("missingTo", lang));
  // 有经停点时按行程计价，没有选时长（客服按行程定套餐，M9W-04）
  if (trip.category === "charter" && trip.packageHours === null && charterStops(trip).length === 0) missing.push(orderFormCopy("missingHours", lang));
  if (trip.serviceLocal === null || !isRealLocalDateTime(trip.serviceLocal)) missing.push(orderFormCopy("missingDateTime", lang));
  return missing;
}

/** 两项联系方式的校验：至少一项；填了的要合格式。 */
export function validateManualQuoteContact(contact: ManualQuoteContact, lang: GuestLang = "zh"): ManualQuoteErrors {
  const email = contact.email.trim();
  const whatsapp = contact.whatsapp.trim();
  if (email === "" && whatsapp === "") return { email: manualQuoteCopy("required", lang) };
  const errors: ManualQuoteErrors = {};
  if (email !== "" && manualQuoteEmail(email) === null) errors.email = manualQuoteCopy("email", lang);
  if (whatsapp !== "" && whatsappDigits(whatsapp, { requirePlus: true }) === null) errors.whatsapp = manualQuoteCopy("whatsapp", lang);
  return errors;
}

/** 提交的请求体；行程不齐时为 null（先请客人补上）。 */
export function manualQuoteRequestOf(contact: ManualQuoteContact, trip: ManualQuoteTripDraft): SiteManualQuoteRequest | null {
  if (missingTripParts(trip).length > 0 || trip.pickup === null || trip.serviceLocal === null) return null;
  const place = (point: ManualQuotePlaceDraft) => ({ name: point.name.replace(/\s+/gu, " ").trim().slice(0, 300) || "地图上选的位置", lat: point.lat, lng: point.lng });
  const email = contact.email.trim();
  const whatsapp = contact.whatsapp.trim();
  return {
    email: email === "" ? null : email,
    whatsapp: whatsapp === "" ? null : whatsapp,
    consent: true,
    trip: {
      category: trip.category,
      city_id: trip.cityId,
      pickup: place(trip.pickup),
      dropoff: trip.dropoff === null ? null : place(trip.dropoff),
      service_local: trip.serviceLocal,
      passengers: trip.passengers,
      luggage: trip.luggage,
      package_hours: trip.category === "charter" ? trip.packageHours : null,
      // 包车的经停点（M9W-04）：有才给，没有时请求和以前一样
      ...(charterStops(trip).length === 0 ? {} : { waypoints: charterStops(trip).map((stop) => ({ ...place(stop), stay_minutes: stop.stayMinutes, ...(stop.arriveBy === undefined ? {} : { arrive_by: stop.arriveBy }) })) }),
    },
    website: contact.website,
  };
}

/** 后端 400 点名的那一项落在对应的框下面；没点名联系方式的返回 null。 */
export function manualQuoteFieldErrors(err: unknown, lang: GuestLang = "zh"): ManualQuoteErrors | null {
  if (!(err instanceof ApiError) || err.code !== "VALIDATION_FAILED") return null;
  const issues = err.details["issues"];
  if (!Array.isArray(issues)) return null;
  const errors: ManualQuoteErrors = {};
  for (const issue of issues) {
    const path = String((issue as { path?: unknown } | null)?.path ?? "");
    const reason = String((issue as { reason?: unknown } | null)?.reason ?? "");
    if (path === "/email") errors.email = manualQuoteCopy(reason === "REQUIRED" ? "required" : "email", lang);
    if (path === "/whatsapp") errors.whatsapp = manualQuoteCopy("whatsapp", lang);
  }
  return Object.keys(errors).length > 0 ? errors : null;
}

/**
 * 「通过 WhatsApp 联系我们」预先写好的一句话（链接由 WhatsappLink 用 domain 的 whatsappChatUrl 拼）。行程不齐时只说想咨询报价（按界面语言）；
 * 行程齐了的那一句由 domain `manualQuoteWhatsappText` 拼（同样按界面语言）。
 */
export function supportWhatsappMessage(trip: ManualQuoteTripDraft, lang: GuestLang = "zh"): string {
  if (trip.pickup === null || trip.serviceLocal === null || !isRealLocalDateTime(trip.serviceLocal)) return orderFormCopy("whatsappHello", lang);
  const text: Parameters<typeof manualQuoteWhatsappText>[0] = {
    category: trip.category,
    pickup: { name: trip.pickup.name },
    dropoff: trip.dropoff === null ? null : { name: trip.dropoff.name },
    serviceLocal: trip.serviceLocal,
    passengers: trip.passengers,
    packageHours: trip.category === "charter" ? trip.packageHours : null,
  } satisfies Pick<ManualQuoteTrip, "category" | "serviceLocal" | "passengers" | "packageHours"> & { pickup: { name: string }; dropoff: { name: string } | null };
  return manualQuoteWhatsappText(text, lang);
}

/** 包车报不出价（地址不在任何能订包车的城市、城市没有套餐）时给客人选的大概时长：1–12 小时，客服报价时再确认。 */
export const MANUAL_QUOTE_CHARTER_HOURS: readonly number[] = Array.from({ length: 12 }, (_, index) => index + 1);
