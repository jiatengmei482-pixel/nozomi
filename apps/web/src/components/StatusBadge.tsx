/**
 * 状态徽标（docs/design/02-components.md 第 7 节）：颜色 + 圆点 + 写出状态名的文字。
 * 每个业务对象的「状态 → 颜色 → 文字」对照表集中放在这个文件里，页面不各自决定。
 */
import type { ConsoleLang } from "../lib/console-lang.ts";
import { tenantStatusName } from "../lib/onboarding-display.ts";
import { DRIVER_STATUS_NAMES, type DriverStatus, ORDER_STATUS_NAMES, type OrderStatus, VEHICLE_STATUS_NAMES, type VehicleStatus } from "@nozomi/domain";
import type { TenantStatus } from "../api/types.ts";

export type BadgeTone = "neutral" | "info" | "success" | "warning" | "danger";

export interface BadgeSpec {
  tone: BadgeTone;
  label: string;
}

/** 租户状态。「已暂停」= 被平台暂停、商品不参与比价但仍要履约已有订单，需要留意，用警告色。 */
/** 供应商的入驻状态（ADR 0028）。参与比价的两种用绿色，入驻中的用中性 / 信息色，暂停警告色，已清退中性。 */
export const TENANT_STATUS_BADGES: Readonly<Record<TenantStatus, BadgeSpec>> = {
  applying: { tone: "neutral", label: "申请中" },
  reviewing: { tone: "info", label: "审核中" },
  signed: { tone: "info", label: "已签约" },
  trial: { tone: "success", label: "试运营" },
  active: { tone: "success", label: "正常" },
  suspended: { tone: "warning", label: "已暂停" },
  terminated: { tone: "neutral", label: "已清退" },
};

/** 供应商状态的徽标，按界面语言（M13-03）；运营后台不传语言，照旧中文 */
export function tenantStatusBadge(status: TenantStatus, lang: ConsoleLang = "zh"): BadgeSpec {
  const badge = TENANT_STATUS_BADGES[status];
  return lang === "en" ? { tone: badge.tone, label: tenantStatusName(status, "en") } : badge;
}

/** QA 测试供应商（ADR 0077，接口字段 is_test_tenant）：中性色，放在名称旁边，和状态徽标分开。 */
export const TEST_TENANT_BADGE: BadgeSpec = { tone: "neutral", label: "测试" };

export function StatusBadge({ tone, label }: BadgeSpec) {
  return (
    <span className={`badge badge--${tone}`}>
      <span className="badge__dot" aria-hidden="true" />
      {label}
    </span>
  );
}

/** 订单状态（M3-02）：要供应商去做事的（已确认待派车）是提示色；在路上的是信息色；结束的是中性 / 成功；客人未出现、救援是警告；取消是中性。 */
export const ORDER_STATUS_BADGES: Readonly<Record<OrderStatus, BadgeSpec>> = {
  pending_payment: { tone: "neutral", label: ORDER_STATUS_NAMES.pending_payment },
  confirmed: { tone: "warning", label: "待派车" },
  assigned: { tone: "info", label: ORDER_STATUS_NAMES.assigned },
  departed: { tone: "info", label: ORDER_STATUS_NAMES.departed },
  arrived: { tone: "info", label: ORDER_STATUS_NAMES.arrived },
  in_service: { tone: "info", label: ORDER_STATUS_NAMES.in_service },
  completed: { tone: "success", label: ORDER_STATUS_NAMES.completed },
  no_show_claimed: { tone: "warning", label: ORDER_STATUS_NAMES.no_show_claimed },
  no_show: { tone: "neutral", label: ORDER_STATUS_NAMES.no_show },
  cancelled: { tone: "neutral", label: ORDER_STATUS_NAMES.cancelled },
  rescue_pending: { tone: "danger", label: ORDER_STATUS_NAMES.rescue_pending },
  rescued: { tone: "neutral", label: ORDER_STATUS_NAMES.rescued },
};

/** 订单状态的英文（供应商后台选 English 时，M13-04） */
const ORDER_STATUS_NAMES_EN: Readonly<Record<OrderStatus, string>> = {
  pending_payment: "Awaiting payment",
  confirmed: "To dispatch",
  assigned: "Dispatched",
  departed: "Driver on the way",
  arrived: "Driver arrived",
  in_service: "In service",
  completed: "Completed",
  no_show_claimed: "Customer no-show (under review)",
  no_show: "Customer no-show",
  cancelled: "Cancelled",
  rescue_pending: "Rescue reassignment",
  rescued: "Moved to rescue supplier",
};

export function orderStatusBadge(status: OrderStatus, lang: ConsoleLang = "zh"): BadgeSpec {
  const badge = ORDER_STATUS_BADGES[status];
  return lang === "en" ? { tone: badge.tone, label: ORDER_STATUS_NAMES_EN[status] } : badge;
}

export function driverStatusBadge(status: DriverStatus, lang: ConsoleLang = "zh"): BadgeSpec {
  const badge = DRIVER_STATUS_BADGES[status];
  return lang === "en" ? { tone: badge.tone, label: status === "active" ? "Active" : "Disabled" } : badge;
}

export const DRIVER_STATUS_BADGES: Readonly<Record<DriverStatus, BadgeSpec>> = {
  active: { tone: "success", label: DRIVER_STATUS_NAMES.active },
  disabled: { tone: "neutral", label: DRIVER_STATUS_NAMES.disabled },
};

export const VEHICLE_STATUS_BADGES: Readonly<Record<VehicleStatus, BadgeSpec>> = {
  available: { tone: "success", label: VEHICLE_STATUS_NAMES.available },
  maintenance: { tone: "warning", label: VEHICLE_STATUS_NAMES.maintenance },
  disabled: { tone: "neutral", label: VEHICLE_STATUS_NAMES.disabled },
};

export function vehicleStatusBadge(status: VehicleStatus, lang: ConsoleLang = "zh"): BadgeSpec {
  const badge = VEHICLE_STATUS_BADGES[status];
  return lang === "en" ? { tone: badge.tone, label: { available: "Available", maintenance: "In maintenance", disabled: "Disabled" }[status] } : badge;
}

/** 推给供应商的 Webhook 的投递状态：最终失败是异常（危险色，等人工重推）。 */
const DELIVERY_STATUS_EN: Readonly<Record<"pending" | "succeeded" | "failed", string>> = { pending: "Waiting to send", succeeded: "Succeeded", failed: "Failed" };

export function deliveryStatusBadge(status: "pending" | "succeeded" | "failed", lang: ConsoleLang = "zh"): BadgeSpec {
  const badge = DELIVERY_STATUS_BADGES[status];
  return lang === "en" ? { tone: badge.tone, label: DELIVERY_STATUS_EN[status] } : badge;
}

export const DELIVERY_STATUS_BADGES: Readonly<Record<"pending" | "succeeded" | "failed", BadgeSpec>> = {
  pending: { tone: "info", label: "等待投递" },
  succeeded: { tone: "success", label: "成功" },
  failed: { tone: "danger", label: "失败" },
};
