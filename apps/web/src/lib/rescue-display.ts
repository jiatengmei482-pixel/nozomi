/**
 * 救援改派与违约金在页面上的说法（M3-04，ADR 0031）；M4-03 起应扣款项多两种：客人赔付、替代交通报销（工单判定，ADR 0034）。规则（阶梯、期限）用 @nozomi/domain 的同一份，页面不另写一套。
 */
import type { ConsoleLang } from "./console-lang.ts";
import {
  COMPENSATION_SCENARIO_NAMES,
  DEDUCTION_KIND_NAMES,
  DEDUCTION_STATUS_NAMES,
  type DeductionKind,
  type DeductionStatus,
  type PenaltyTier,
  RESCUE_OFFER_STATUS_NAMES,
  RESCUE_STATUS_NAMES,
  RESCUE_TRIGGER_NAMES,
  type RescueOfferStatus,
  type RescueStatus,
  type RescueTrigger,
  formatMajor,
  isCurrencyCode,
  parseMajor,
  rescuePenalty,
  rescuePenaltyMinor,
} from "@nozomi/domain";
import type { Money } from "../api/dispatch.ts";
import type { DeductionBasis, RescueDeductionBase } from "../api/rescues.ts";
import type { BadgeSpec } from "../components/StatusBadge.tsx";
import { basisPointsText } from "./adjust-form.ts";
import { moneyText } from "./dispatch-display.ts";
import { noShowCopy } from "./no-show-compensation-texts.ts";

export const RESCUE_QUEUE_PATH = "/platform/rescues";
export const RESCUE_OFFERS_PATH = "/rescue-offers";
export const DEDUCTIONS_PATH = "/deductions";

/** 英文（供应商后台选 English 时，M13-06） */
const RESCUE_TRIGGER_NAMES_EN: Readonly<Record<RescueTrigger, string>> = { tenant_declared: "Supplier declared unable to fulfil", dispatch_overdue: "Not dispatched 6 hours before pickup", driver_no_show: "Driver no-show", tenant_suspended: "Supplier suspended" };
const OFFER_STATUS_EN: Readonly<Record<RescueOfferStatus, string>> = { pending: "Awaiting acceptance", accepted: "Accepted", declined: "Declined", expired: "Not accepted in time", withdrawn: "Withdrawn" };
const DEDUCTION_STATUS_EN: Readonly<Record<DeductionStatus, string>> = { pending: "To be deducted at settlement", waived: "Waived (force majeure)" };
const DEDUCTION_KIND_EN: Readonly<Record<DeductionKind, string>> = { penalty: "Penalty", rescue_difference: "Rescue price difference", compensation: "Customer compensation", reimbursement: "Alternative transport reimbursement" };
const TIER_TEXT_EN: Readonly<Record<PenaltyTier, string>> = { none: "0 (more than 24 hours before pickup)", partial: "30% of the original settlement (2–24 hours before pickup)", full: "100% of the original settlement" };

export function offerStatusBadge(status: RescueOfferStatus, lang: ConsoleLang = "zh"): BadgeSpec {
  const badge = OFFER_STATUS_BADGES[status];
  return lang === "en" ? { tone: badge.tone, label: OFFER_STATUS_EN[status] } : badge;
}

export function deductionStatusBadge(status: DeductionStatus, lang: ConsoleLang = "zh"): BadgeSpec {
  const badge = DEDUCTION_STATUS_BADGES[status];
  return lang === "en" ? { tone: badge.tone, label: DEDUCTION_STATUS_EN[status] } : badge;
}

export function triggerName(trigger: RescueTrigger | null, lang: ConsoleLang = "zh"): string {
  return trigger === null ? "—" : (lang === "en" ? RESCUE_TRIGGER_NAMES_EN : RESCUE_TRIGGER_NAMES)[trigger];
}

/** 救援的状态：要运营动手的（待处理、候选都不接）是危险 / 警告色，等供应商接单是信息色，有结论的中性 / 成功。 */
export const RESCUE_STATUS_BADGES: Readonly<Record<RescueStatus, BadgeSpec>> = {
  open: { tone: "danger", label: RESCUE_STATUS_NAMES.open },
  offering: { tone: "info", label: RESCUE_STATUS_NAMES.offering },
  exhausted: { tone: "warning", label: RESCUE_STATUS_NAMES.exhausted },
  rescued: { tone: "success", label: RESCUE_STATUS_NAMES.rescued },
  cancelled: { tone: "neutral", label: RESCUE_STATUS_NAMES.cancelled },
};

export const OFFER_STATUS_BADGES: Readonly<Record<RescueOfferStatus, BadgeSpec>> = {
  pending: { tone: "warning", label: RESCUE_OFFER_STATUS_NAMES.pending },
  accepted: { tone: "success", label: RESCUE_OFFER_STATUS_NAMES.accepted },
  declined: { tone: "neutral", label: RESCUE_OFFER_STATUS_NAMES.declined },
  expired: { tone: "neutral", label: RESCUE_OFFER_STATUS_NAMES.expired },
  withdrawn: { tone: "neutral", label: RESCUE_OFFER_STATUS_NAMES.withdrawn },
};

export const DEDUCTION_STATUS_BADGES: Readonly<Record<DeductionStatus, BadgeSpec>> = {
  pending: { tone: "warning", label: DEDUCTION_STATUS_NAMES.pending },
  waived: { tone: "neutral", label: DEDUCTION_STATUS_NAMES.waived },
};

export function deductionKindName(kind: DeductionKind, lang: ConsoleLang = "zh"): string {
  return (lang === "en" ? DEDUCTION_KIND_EN : DEDUCTION_KIND_NAMES)[kind];
}

const TIER_TEXT: Readonly<Record<PenaltyTier, string>> = { none: "0（用车前 24 小时以上）", partial: "原结算价的 30%（用车前 2–24 小时）", full: "原结算价的 100%" };

/** 违约金阶梯的一句话：「原结算价的 30%（用车前 2–24 小时）」。 */
export function penaltyText(tier: PenaltyTier | null, lang: ConsoleLang = "zh"): string {
  return tier === null ? "—" : (lang === "en" ? TIER_TEXT_EN : TIER_TEXT)[tier];
}

/** 一条应扣款项是怎么算的。 */
export function deductionBasisText(kind: DeductionKind, basis: DeductionBasis, currency: string, lang: ConsoleLang = "zh"): string {
  const money = (minor: number | undefined): string => (minor === undefined || !isCurrencyCode(currency) ? "—" : moneyText({ amount: formatMajor(minor, currency), currency }));
  if (lang === "en") {
    const ticketEn = basis.ticket_no === undefined ? "" : `Ticket ${basis.ticket_no}`;
    if (kind === "penalty") return `${triggerName(basis.trigger ?? null, lang)}: original settlement ${money(basis.settlement_minor)} × ${basisPointsText(basis.bp ?? 0)}%`;
    if (kind === "compensation") {
      const difference = basis.downgrade_settlement_difference_minor ?? 0;
      const fixed = basis.no_show_fixed_minor ?? 0;
      return `${ticketEn ? `${ticketEn}: ` : ""}settlement ${money(basis.settlement_minor)} × ${basisPointsText(basis.bp ?? 0)}%${difference > 0 ? ` + vehicle class difference ${money(difference)}` : ""}${fixed > 0 ? ` + fixed no-show compensation ${money(fixed)}` : ""}`;
    }
    if (kind === "reimbursement") return `${ticketEn ? `${ticketEn}: ` : ""}the customer's alternative transport (with receipts), borne in full by the supplier${basis.same_currency === false ? " (converted to the settlement currency at the order's quote-time rate)" : ""}`;
    const rawEn = basis.raw_minor ?? 0;
    const baseEn = typeof basis.base_minor === "number" ? basis.base_minor : undefined;
    const minus = baseEn !== undefined && basis.original_minor !== undefined && baseEn > basis.original_minor ? `rescue difference base ${money(baseEn)} (original settlement ${money(basis.original_minor)} + ${money(baseEn - basis.original_minor)} from recalculated surcharges)` : `original settlement ${money(basis.original_minor)}`;
    return `Rescue settlement${basis.same_currency === false ? " (converted at quote-time rates)" : ""} ${money(basis.rescue_in_original_minor)} − ${minus}${rawEn < 0 ? "; negative counts as 0" : ""}`;
  }
  if (kind === "penalty") return `${triggerName(basis.trigger ?? null)}：原结算价 ${money(basis.settlement_minor)} × ${basisPointsText(basis.bp ?? 0)}%`;
  const scenario = basis.scenario === undefined ? "" : COMPENSATION_SCENARIO_NAMES[basis.scenario];
  const ticket = basis.ticket_no === undefined ? "" : `工单 ${basis.ticket_no}`;
  if (kind === "compensation") {
    const difference = basis.downgrade_settlement_difference_minor ?? 0;
    // 司机未到的固定补偿（ADR 0117）：只写换成结算币种后供应商自己承担的金额；违约金已按救援记过时比例那部分是 0
    const fixed = basis.no_show_fixed_minor ?? 0;
    const head = [ticket, scenario].filter(Boolean).join(" · ");
    if (fixed > 0 && basis.ratio_minor === 0 && (basis.bp ?? 0) > 0 && difference === 0) return noShowCopy("basisFixedOnly", { head, amount: money(fixed) });
    return noShowCopy("compensationBasis", { head, settlement: money(basis.settlement_minor), percent: basisPointsText(basis.bp ?? 0), difference: difference > 0 ? ` + 车型差价 ${money(difference)}` : "", fixed: fixed > 0 ? noShowCopy("basisFixedPart", { amount: money(fixed) }) : "" });
  }
  if (kind === "reimbursement") return `${[ticket, scenario].filter(Boolean).join(" · ")}：客人凭票报销的替代交通，全部由供应商承担${basis.same_currency === false ? "（按订单报价时的汇率换成结算币种）" : ""}`;
  const raw = basis.raw_minor ?? 0;
  // M9P-01 起差价按救援差价基准算（base_minor）：基准比原结算价高时（加价重算多出来）写出基准和怎么来的，免得对不上
  const base = typeof basis.base_minor === "number" ? basis.base_minor : undefined;
  const subtrahend = base !== undefined && basis.original_minor !== undefined && base > basis.original_minor ? `救援差价基准 ${money(base)}（原结算价 ${money(basis.original_minor)} + 加价重算多出的 ${money(base - basis.original_minor)}）` : `原结算价 ${money(basis.original_minor)}`;
  return `救援结算价${basis.same_currency === false ? "（按两边报价时的汇率换算）" : ""} ${money(basis.rescue_in_original_minor)} − ${subtrahend}${raw < 0 ? "，为负记 0" : ""}`;
}

/** 重算加价失败、基准退回原结算价的原因（`order_rescues.deduction_base.fallbackReason`）；不认识的写原因码 */
const BASE_FALLBACK_TEXT: Readonly<Record<string, string>> = {
  QUOTE_NOT_FOUND: "找不到下单时的报价",
  PRODUCT_NOT_FOUND: "原订单的商品已经不在了",
  CURRENCY_CHANGED: "原商品的结算币种变了",
  NOT_AVAILABLE: "原商品按现在的规则报不出这个车型",
  ERROR: "重算时出错",
};

export function baseFallbackText(reason: string): string {
  return BASE_FALLBACK_TEXT[reason] ?? `原商品按现在的规则报不出（${reason}）`;
}

/**
 * 救援差价的基准（M9P-04，#229 审查建议）：候选列表上的差价和改派时记的救援差价都是「救援结算价 − 基准」。
 * - 加价重算多出来：「75,000 JPY = 原结算价 65,000 JPY + 加价重算多出的 10,000 JPY（订单上的加价合计 10,000 JPY，按现在的规则重算 20,000 JPY）」
 * - 没多出：「65,000 JPY，就是原结算价（订单上的加价合计 …，按现在的规则重算 …）」
 * - 重算失败：「65,000 JPY，就是原结算价（加价重算失败：原因）」
 * 这一项上线前触发的救援（null）：「按原结算价」。
 */
export function deductionBaseText(base: RescueDeductionBase | null, original: Money): string {
  if (base === null) return `按原结算价 ${moneyText(original)}`;
  const totals = base.surcharge_before !== null && base.surcharge_after !== null ? `订单上的加价合计 ${moneyText(base.surcharge_before)}，按现在的规则重算 ${moneyText(base.surcharge_after)}` : null;
  if (base.fallback_reason !== null || totals === null) return `${moneyText(base.base)}，就是原结算价（加价重算失败：${baseFallbackText(base.fallback_reason ?? "ERROR")}）`;
  const extra = isCurrencyCode(base.base.currency) ? parseMajor(base.base.amount, base.base.currency) - parseMajor(original.amount, base.base.currency) : 0;
  if (extra <= 0 || !isCurrencyCode(base.base.currency)) return `${moneyText(base.base)}，就是原结算价（${totals}）`;
  return `${moneyText(base.base)} = 原结算价 ${moneyText(original)} + 加价重算多出的 ${moneyText({ amount: formatMajor(extra, base.base.currency), currency: base.base.currency })}（${totals}）`;
}

export interface PenaltyPreview {
  tier: PenaltyTier;
  bp: number;
  amount: string;
}

/** 供应商「现在声明无法履约」会落在哪一档、违约金多少（和后端同一个函数算；按点按钮那一刻的时间，提交时以服务器时间为准）。 */
export function declarePenaltyPreview(serviceTime: string, now: Date, settlement: Money): PenaltyPreview | null {
  if (!isCurrencyCode(settlement.currency)) return null;
  const penalty = rescuePenalty("tenant_declared", new Date(serviceTime), now);
  const minor = rescuePenaltyMinor(parseMajor(settlement.amount, settlement.currency), penalty.bp);
  return { tier: penalty.tier, bp: penalty.bp, amount: moneyText({ amount: formatMajor(minor, settlement.currency), currency: settlement.currency }) };
}

/** 救援单还剩多久：「还剩 12 分钟」；到期了是「已过期」。 */
export function offerRemainingText(expiresAt: string, now: Date, lang: ConsoleLang = "zh"): string {
  const ms = new Date(expiresAt).getTime() - now.getTime();
  if (ms <= 0) return lang === "en" ? "Expired" : "已过期";
  const minutes = Math.floor(ms / 60_000);
  if (lang === "en") return minutes >= 1 ? `${minutes} min left` : `${Math.ceil(ms / 1_000)} s left`;
  return minutes >= 1 ? `还剩 ${minutes} 分钟` : `还剩 ${Math.ceil(ms / 1_000)} 秒`;
}

/** 运营能发起的情形和要写清楚的说明。 */
export const PLATFORM_TRIGGER_HINTS: Readonly<Record<RescueTrigger, string>> = {
  tenant_declared: "供应商来电说接不了：写清楚是谁、什么时候说的、什么原因",
  dispatch_overdue: "用车前 6 小时仍未派车（系统每分钟会自动发起；没到时间不能发起）",
  driver_no_show: "到点 15 分钟司机仍未到达、联系不上：写清楚联系了谁、几次",
  tenant_suspended: "供应商在暂停中、这是它的未来订单",
};
