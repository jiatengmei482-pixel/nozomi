/**
 * 官网下单表单的规则（M3-05 起在旧下单页；M8-04 抽出来给新预订页「怎么联系你」用，M8-05 删掉旧下单页后只有预订页用）：
 * 字段、前端校验、后端校验结果对回字段、拼 `POST /site/v1/orders` 的请求体、下单失败的说法。规则本身没有改。
 * 客人看到的说法在 `order-form-texts.ts`，按界面语言取（M11-04，ADR 0113）；`lang` 不传是中文。
 */
import { type FlightKind, type MessagingApp, isFlightNo, isInternationalPhone } from "@nozomi/domain";
import { ApiError } from "../api/client.ts";
import type { SiteOrderRequest } from "../api/site.ts";
import type { GuestLang } from "./guest-lang.ts";
import { orderFormCopy } from "./order-form-texts.ts";

export const MESSAGING_NAMES: Readonly<Record<MessagingApp, string>> = { whatsapp: "WhatsApp", line: "LINE", wechat: orderFormCopy("messagingWechat", "zh"), kakaotalk: "KakaoTalk" };

/** 即时通讯工具的名字按界面语言（只有微信要翻） */
export function messagingName(app: MessagingApp, lang: GuestLang = "zh"): string {
  return app === "wechat" ? orderFormCopy("messagingWechat", lang) : MESSAGING_NAMES[app];
}

export interface OrderForm {
  name: string;
  phone: string;
  email: string;
  flightNo: string;
  /** 国际 / 国内航班（M9E-28，ADR 0097）：接机必选，下单时按它锁定免费等待；没到这一项为 "" */
  flightKind: FlightKind | "";
  pickupAddress: string;
  dropoffAddress: string;
  messagingApp: MessagingApp | "";
  messagingHandle: string;
  notes: string;
  consent: boolean;
  /** 举牌姓名、为他人预订时的乘车人姓名和电话（M8-32，ADR 0082）：单独提交，不写进备注；旧下单页不给 */
  rider?: { signName: string; name: string; phone: string };
}

export type OrderField = "name" | "phone" | "email" | "flightNo" | "flightKind" | "pickupAddress" | "dropoffAddress" | "messagingHandle" | "notes" | "consent";
export type OrderErrors = Partial<Record<OrderField, string>>;

/** 这一单的行程形状：是不是接送机、是不是接机、哪几端要写地址。 */
export interface OrderTrip {
  transfer: boolean;
  arrival: boolean;
  ends: ("pickup" | "dropoff")[];
  /**
   * 认出机场、但报价用的是点对点商品的送机（M8-33，ADR 0081）：航班号由调用方写进给司机的备注（`notesWithExtras`），这里不单独提交——
   * 点对点单带了 `flight_no` 就按接机定免费等待（ADR 0097 Q5）。改用点对点商品报价的接机不设这一项，航班号、航班类型照常提交
   */
  flightInNotes?: boolean;
}

export const SERVER_PATHS: Readonly<Record<string, OrderField>> = {
  "/passenger/name": "name",
  "/passenger/phone": "phone",
  "/passenger/email": "email",
  "/flight_no": "flightNo",
  "/flight_kind": "flightKind",
  "/pickup_address": "pickupAddress",
  "/dropoff_address": "dropoffAddress",
  "/messaging/handle": "messagingHandle",
  "/notes": "notes",
  "/save_payment_method": "consent",
};

/** 乘车人两栏（M8-32）：后端退回时标在「为他人预订」的乘车人姓名 / 电话上 */
export type RiderField = "riderName" | "riderPhone";
export const RIDER_SERVER_PATHS: Readonly<Record<string, RiderField>> = {
  "/passenger_name": "riderName",
  "/passenger_phone": "riderPhone",
};

const ADDRESS_FIELDS = { pickup: "pickupAddress", dropoff: "dropoffAddress" } as const;

/** 同意保存银行卡的那一句和说明（第五轮决策 ⑤）。 */
export const CONSENT_TEXT = orderFormCopy("consent", "zh");
export const CONSENT_HELP = orderFormCopy("consentHelp", "zh");

export type FieldHintKey = "phone" | "email" | "arrivalFlight";
const FIELD_HINT_KEYS = { phone: "hintPhone", email: "hintEmail", arrivalFlight: "hintArrivalFlight" } as const;

/** 几栏下面的说明，按界面语言 */
export function fieldHint(field: FieldHintKey, lang: GuestLang = "zh"): string {
  return orderFormCopy(FIELD_HINT_KEYS[field], lang);
}

export const FIELD_HINTS: Readonly<Record<FieldHintKey, string>> = { phone: fieldHint("phone"), email: fieldHint("email"), arrivalFlight: fieldHint("arrivalFlight") };

export function validateOrderForm(form: OrderForm, trip: OrderTrip, lang: GuestLang = "zh"): OrderErrors {
  const errors: OrderErrors = {};
  if (form.name.trim() === "") errors.name = orderFormCopy("errName", lang);
  if (!isInternationalPhone(form.phone.trim())) errors.phone = orderFormCopy("errPhone", lang);
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) errors.email = orderFormCopy("errEmail", lang);
  if (trip.arrival && form.flightNo.trim() === "") errors.flightNo = orderFormCopy("errFlightRequired", lang);
  if (trip.transfer && form.flightNo.trim() !== "" && !isFlightNo(form.flightNo)) errors.flightNo = orderFormCopy("errFlightFormat", lang);
  if (trip.arrival && form.flightKind === "") errors.flightKind = orderFormCopy("errFlightKind", lang);
  for (const end of trip.ends) if (form[ADDRESS_FIELDS[end]].trim() === "") errors[ADDRESS_FIELDS[end]] = orderFormCopy(end === "pickup" ? "errPickupAddress" : "errDropoffAddress", lang);
  if (form.messagingApp !== "" && form.messagingHandle.trim() === "") errors.messagingHandle = orderFormCopy("errMessagingHandle", lang);
  if (!form.consent) errors.consent = orderFormCopy("errConsent", lang);
  return errors;
}

/** `lang`：页面语言（M11-04，ADR 0113 第 5 节），订单记下它，客人邮件按它发 */
export function orderRequestOf(quoteId: string, form: OrderForm, trip: OrderTrip, lang: GuestLang = "zh"): SiteOrderRequest {
  return {
    quote_id: quoteId,
    passenger: { name: form.name.trim(), phone: form.phone.trim(), email: form.email.trim() },
    flight_no: !trip.transfer || trip.flightInNotes === true || form.flightNo.trim() === "" ? null : form.flightNo.trim(),
    // 航班类型（M9E-28）只在接机、选了时带上：其他单的请求体和以前一样
    ...(trip.arrival && form.flightKind !== "" ? { flight_kind: form.flightKind } : {}),
    pickup_address: trip.ends.includes("pickup") ? form.pickupAddress.trim() : null,
    dropoff_address: trip.ends.includes("dropoff") ? form.dropoffAddress.trim() : null,
    messaging: form.messagingApp === "" ? null : { app: form.messagingApp, handle: form.messagingHandle.trim() },
    notes: form.notes.trim() === "" ? null : form.notes.trim(),
    save_payment_method: form.consent,
    sign_name: blankToNull(form.rider?.signName),
    passenger_name: blankToNull(form.rider?.name),
    passenger_phone: blankToNull(form.rider?.phone),
    lang,
  };
}

/** 下单失败怎么说：报价不能用了（要重新查价）、字段没过后端校验（对回字段）、其他。日文、英文不显示接口给的中文说明，字段下面写 `fieldRejected`（ADR 0113）。 */
export type OrderFailure = { kind: "expired"; text: string } | { kind: "fields"; errors: OrderErrors; riderErrors: Partial<Record<RiderField, string>>; text: string } | { kind: "other"; retrySafe: boolean };

export function orderFailureOf(err: unknown, lang: GuestLang = "zh"): OrderFailure {
  if (err instanceof ApiError && (err.code === "QUOTE_EXPIRED" || err.code === "QUOTE_ALREADY_ORDERED" || err.code === "QUOTE_NO_LONGER_AVAILABLE" || err.code === "SOLD_OUT")) {
    return { kind: "expired", text: orderFormCopy(err.code === "QUOTE_EXPIRED" ? "quoteExpired" : err.code === "QUOTE_ALREADY_ORDERED" ? "quoteOrdered" : "quoteGone", lang) };
  }
  if (err instanceof ApiError && err.code === "VALIDATION_FAILED") {
    const issues = Array.isArray(err.details["issues"]) ? (err.details["issues"] as { path?: string; message?: string }[]) : [];
    const mapped: OrderErrors = {};
    const riders: Partial<Record<RiderField, string>> = {};
    const shown = (message: string): string => (lang === "zh" ? message : orderFormCopy("fieldRejected", lang));
    for (const issue of issues) {
      const field = SERVER_PATHS[issue.path ?? ""];
      if (field !== undefined && issue.message) mapped[field] = shown(issue.message);
      const rider = RIDER_SERVER_PATHS[issue.path ?? ""];
      if (rider !== undefined && issue.message) riders[rider] = shown(issue.message);
    }
    return { kind: "fields", errors: mapped, riderErrors: riders, text: orderFormCopy(Object.keys(mapped).length + Object.keys(riders).length > 0 ? "fieldsMarked" : "invalid", lang) };
  }
  return { kind: "other", retrySafe: err instanceof ApiError && err.status >= 500 };
}

function blankToNull(value: string | undefined): string | null {
  const text = (value ?? "").trim();
  return text === "" ? null : text;
}
