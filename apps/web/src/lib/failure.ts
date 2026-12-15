/**
 * 把一次失败的请求变成给用户看的话。不显示状态码、英文报错和内部字段名。
 */
import { ApiError, NetworkError } from "../api/client.ts";
import { PASSWORD_ISSUE_MESSAGES_EN, type PasswordIssue } from "@nozomi/domain";
import { type ConsoleLang, zhEn } from "./console-lang.ts";

export const NETWORK_FAILURE_TEXT = "网络连接失败，请检查网络后重试。";

/** 网络失败的提示（供应商后台选 English 时英文，M13-02） */
export function networkFailureText(lang: ConsoleLang = "zh"): string {
  return zhEn(lang, NETWORK_FAILURE_TEXT, "Connection failed. Check your network and try again.");
}

/** 「尝试次数过多」的提示；后端给了等待时间就写出分钟数（不足一分钟按一分钟）。 */
export function throttledText(retryAfterSeconds: number | null, lang: ConsoleLang = "zh"): string {
  if (retryAfterSeconds === null || !Number.isFinite(retryAfterSeconds) || retryAfterSeconds <= 0) {
    return zhEn(lang, "尝试次数过多，请稍后再试。", "Too many attempts. Please try again later.");
  }
  const minutes = Math.ceil(retryAfterSeconds / 60);
  return zhEn(lang, `尝试次数过多，请 ${minutes} 分钟后再试。`, `Too many attempts. Please try again in ${minutes} minute${minutes === 1 ? "" : "s"}.`);
}

/** 这些错误码的后端说明是给开发者看的（「请求参数校验未通过」），不直接给用户。 */
const GENERIC_REJECTIONS: ReadonlySet<string> = new Set(["VALIDATION_FAILED", "BAD_REQUEST"]);

export function isUnauthenticated(err: unknown): boolean {
  return err instanceof ApiError && err.status === 401;
}

/** 账号正在用临时密码，后端拒绝了改密码以外的操作（ADR 0013）。 */
export function isPasswordChangeRequired(err: unknown): boolean {
  return err instanceof ApiError && err.status === 403 && err.code === "PASSWORD_CHANGE_REQUIRED";
}

/** 平台会话还没完成两步验证（ADR 0030）。返回接下来要做的：绑定还是输入动态码；不是这个错误返回 null。 */
export function secondFactorRequired(err: unknown): "enrollment_required" | "verify_required" | null {
  if (!(err instanceof ApiError) || err.status !== 403 || err.code !== "MFA_REQUIRED") return null;
  return err.details["status"] === "enrollment_required" ? "enrollment_required" : "verify_required";
}

export function isThrottled(err: unknown): err is ApiError {
  return err instanceof ApiError && err.status === 429;
}

/**
 * 表单顶部提示条的文字。`action` 是正在做的事（「登录」「设置密码」「保存」），用在服务器出错的那句话里。
 * 业务规则类的拒绝（4xx）直接用后端返回的中文说明。
 */
export function failureText(err: unknown, action: string, lang: ConsoleLang = "zh"): string {
  if (err instanceof NetworkError) return networkFailureText(lang);
  if (isThrottled(err)) return throttledText(err.retryAfterSeconds, lang);
  if (err instanceof ApiError && GENERIC_REJECTIONS.has(err.code)) return zhEn(lang, "提交的内容不符合要求，请检查后重试。", "Some of the information is not valid. Please check and try again.");
  // 后端的说明是中文；选 English 时按错误代码换英文，没有对照的说通用的一句并带上代码（M13-11 补全对照表）
  if (err instanceof ApiError && err.status < 500 && lang === "en") return apiErrorEnglish(err);
  if (err instanceof ApiError && err.status < 500 && err.message !== "") return err.message;
  return zhEn(lang, `系统暂时无法${action}，请稍后再试。`, "Something went wrong on our side. Please try again later.");
}

/** 后端错误代码 → 英文说明（M13-02 起，M13-11 补全）。没有对照的不显示中文原文，说通用的一句并带上代码，方便找平台 */
const API_ERROR_EN: Readonly<Record<string, string>> = {
  NOT_FOUND: "It no longer exists or you cannot see it.",
  FORBIDDEN: "You do not have permission to do this.",
  VERSION_CONFLICT: "Someone else changed this just now. Reload the page and try again.",
  CONFLICT: "This conflicts with the current data. Reload the page and try again.",
  WEAK_PASSWORD: "This password does not meet the requirements.",
  INVALID_CURRENT_PASSWORD: "The current password is incorrect.",
  PASSWORD_REUSED: "Choose a password you have not used before.",
  INVALID_TOKEN: "This link is no longer valid.",
  ACCOUNT_DISABLED: "This account has been disabled. Please contact your administrator.",
  PASSWORD_CHANGE_REQUIRED: "Please change your temporary password first.",
  ACCEPTANCE_ORDER_NOT_RESCUABLE: "This is a test-environment acceptance order and can't be reassigned by rescue; cancel it if no longer needed.",
  ACCOUNT_NOT_ACTIVE: "This account is not active.",
  AIRPORT_PRICES_EXIST: "This airport still has airport package prices. Delete them on the prices page before unlinking.",
  ALREADY_APPEALED: "This ticket’s decision has already been appealed (only one appeal is allowed).",
  ALREADY_EXISTS: "It already exists.",
  APPEAL_WINDOW_CLOSED: "The appeal period has passed (7 days after the decision).",
  AREA_IN_USE: "Listed products use this area, so this can’t be done. Unlist them or remove the area from them first.",
  AREA_NAME_TAKEN: "This city already has an area with this name. Choose another name.",
  ASSIGNEE_INVALID: "The selected person doesn’t exist or isn’t active.",
  ASSIGNMENT_CONFLICT: "This driver or vehicle already has another order at the same time.",
  ASSIGNMENT_MISMATCH: "This driver or vehicle doesn’t meet the order’s requirements.",
  BRAND_NAME_TAKEN: "A sub-brand with this name already exists. Choose another name.",
  CHANGE_CONFIRMATION_EXPIRED: "The confirmation deadline has passed; this change is treated as not confirmed.",
  CHANGE_IN_PROGRESS: "This order has a change request without a result yet. Wait for it to finish.",
  CHANGE_NOT_PENDING: "This change is no longer pending (it already has a result).",
  CHARTER_LAYOUT_NOT_MIGRATED: "Only charter products migrated to the three area layers can set airport packages.",
  CODE_TAKEN: "This code is already in use.",
  COMPENSATION_NOT_APPLICABLE: "Only complaints and failed service have compensation.",
  CURRENT_PASSWORD_INCORRECT: "The current password is incorrect.",
  DATA_SCOPE_DENIED: "Your role’s data scope doesn’t allow this.",
  DISPUTE_WINDOW_CLOSED: "The dispute period has passed, or this item already has a result.",
  DISTANCE_PRICE_CONFLICT: "Distance prices of the same vehicle group can’t have overlapping dates (both ends count, disabled ones too).",
  DISTANCE_PRICE_NOT_ALLOWED: "Distance prices are only for airport transfer and point-to-point products.",
  DOCUMENTS_INVALID: "A required document has expired. Upload a new one; you’ll be restored automatically once it’s approved.",
  DOCUMENT_NOT_PENDING: "This document has already been reviewed.",
  DOCUMENT_SUPERSEDED: "A newer document of the same type was submitted.",
  DRIVER_DISABLED: "This driver is disabled, so no email can be sent. Reactivate the driver or reassign first.",
  DRIVER_EMAIL_MISSING: "This driver has no email. Add one under Fleet, or copy the link and send it manually.",
  DRIVER_LINK_EMAIL_MANUAL: "Driver links are set to be sent manually by dispatchers; no email is sent. Copy the link and send it to the driver.",
  DRIVER_LINK_EXPIRED: "More than 24 hours have passed since the service ended, so a driver link can’t be created.",
  DRIVER_LINK_NOT_ACTIVE: "This order has no active driver link. Create a new one first.",
  DRIVER_MISSING_TOO_EARLY: "It isn’t service time yet.",
  DRIVER_PHONE_TAKEN: "Another driver is already registered with this phone number.",
  EMAIL_CODE_INVALID: "The code is incorrect or has expired.",
  EMAIL_CODE_UNAVAILABLE: "Email codes can’t be sent right now. Sign in with your password.",
  EMAIL_TAKEN: "This email is already in use.",
  EXTRA_CHARGE_STATE_INVALID: "Only extra charges within the dispute period can be withdrawn.",
  FIELD_LOCKED: "These fields can’t be changed after creation.",
  FILE_ALREADY_USED: "This file has already been submitted. Upload it again to resubmit.",
  FILE_TOO_LARGE: "The photo is too large.",
  IMPORT_FILE_CHANGED: "The uploaded file isn’t the one previewed. Upload it again to preview, check the result, then import.",
  INVALID_CREDENTIALS: "The email or password is incorrect.",
  INVENTORY_BELOW_OCCUPIED: "Some days already have orders holding inventory: available orders can’t go below the orders held, and those days can’t be cleared.",
  INVITE_INVALID: "This invitation is invalid or has expired. Ask the inviter to send a new one.",
  IP_ALLOWLIST_EXCLUDES_CURRENT: "After this change, your current network address would not be allowed and you’d lose access. Add it first.",
  IP_ALLOWLIST_INVALID: "The IP allowlist has an invalid address range.",
  IP_NOT_ALLOWED: "Your current network address isn’t allowed for this account. Sign in from your company or designated network, or contact a super administrator.",
  LAST_ADMIN_REQUIRED: "At least one active administrator must remain.",
  MAIL_NOT_CONFIGURED: "Email sending isn’t configured yet.",
  MARKUP_RULE_CONFLICT: "A rule for the same dimensions already exists.",
  MFA_ALREADY_ENROLLED: "Two-step verification is already set up for this account. Enter your code to sign in.",
  MFA_ALREADY_VERIFIED: "This sign-in has already passed two-step verification.",
  MFA_CODE_INVALID: "The code or recovery code is incorrect.",
  MFA_CODE_REQUIRED: "Enter your current code (or a recovery code) to confirm it’s you.",
  MFA_CODE_REUSED: "This code has already been used. Wait for the next one in your authenticator.",
  MFA_ENCRYPTION_NOT_CONFIGURED: "The platform hasn’t configured the data encryption key, so two-step verification can’t be set up or checked now. Contact the platform.",
  MFA_ENROLLMENT_NOT_STARTED: "The setup has expired or hasn’t started. Generate a new QR code.",
  MFA_NOT_ENROLLED: "Two-step verification isn’t set up for this account yet. Set it up first.",
  MFA_SECRET_UNAVAILABLE: "The two-step verification key couldn’t be read. Ask an administrator to reset it, then set it up again.",
  NOTIFICATION_NOT_RETRYABLE: "This notification can’t be retried now; only failed or expired ones can.",
  NOT_APPEALABLE: "This ticket’s decision isn’t against you (or isn’t decided yet), so it can’t be appealed.",
  NOT_FROM_SHARED_LIBRARY: "This area was drawn by you, not taken from the shared library.",
  NO_SHOW_EVIDENCE_INCOMPLETE: "The 5 pieces of no-show evidence aren’t complete yet, so it can’t be submitted.",
  ORDER_STATE_INVALID: "The order’s current status doesn’t allow this change.",
  OWN_ROLE_UNCHANGEABLE: "You can’t change your own role. Ask another administrator.",
  PASSWORD_LOGIN_DISABLED: "Password sign-in is turned off. Sign in with an email code.",
  PASSWORD_UNCHANGED: "The new password can’t be the same as the current one.",
  PAYLOAD_TOO_LARGE: "The file is too large.",
  PAYOUT_ACCOUNT_PENDING_EXISTS: "An account in this currency is already waiting for review. Withdraw it before submitting a new one.",
  PAYOUT_ACCOUNT_REVIEW_PENDING: "This account already has a pending review.",
  PAYOUT_ENCRYPTION_NOT_CONFIGURED: "The platform hasn’t configured the data encryption key, so payout accounts can’t be processed now. Contact the platform.",
  PRECONDITION_REQUIRED: "The current version is required to make changes. Reload the page and try again.",
  PRICE_RULE_CONFLICT: "Prices for the same area (or route), vehicle group, direction or package can’t have overlapping dates.",
  PRICING_AREA_OUTSIDE_OPERATING: "After this change, listed products’ pricing areas would fall outside operating areas.",
  PRODUCT_NOT_DRAFT: "Only drafts can be deleted; unlist products that have been listed.",
  PRODUCT_STATE_INVALID: "Drafts that were never listed can’t be unlisted.",
  PROFILE_CHANGE_PENDING_EXISTS: "A change request is already waiting for the platform. Withdraw it before submitting a new one.",
  PROFILE_CHANGE_REVIEW_PENDING: "This request already has a pending review.",
  PROFILE_FIELDS_LOCKED: "These details can’t be changed directly after approval; submit a change request for the platform to review.",
  RATE_LIMITED: "Too many requests. Please try again later.",
  RESCUE_OFFER_CLOSED: "This rescue offer already has a result (accepted, declined, expired or withdrawn).",
  RESCUE_OFFER_EXPIRED: "The acceptance deadline has passed; this offer expired and went to the next supplier.",
  RESCUE_SOLD_OUT: "This product is fully booked on the service date and can’t take this order.",
  RESCUE_TENANT_SUSPENDED: "You can’t take orders right now (suspended, terminated or not yet in trial).",
  RESET_TOKEN_INVALID: "This reset link is invalid or has expired. Ask your administrator to send a new one.",
  ROLE_BUILTIN_READONLY: "Built-in roles are read-only templates. Copy one to create a new role.",
  ROLE_GRANTS_INVALID: "The selected permissions are invalid.",
  ROLE_IN_USE: "Accounts still use this role. Change them to another role before deleting it.",
  ROLE_NAME_TAKEN: "A role with this name already exists.",
  ROLE_SCOPE_INVALID: "The data scope includes cities or channels that don’t exist.",
  SHARED_AREA_IS_YOURS: "You already own this area. Just use it.",
  SHARED_AREA_UNAVAILABLE: "The source area is no longer in the shared library; your area keeps its current shape.",
  STATEMENT_CONFIRM_PERIOD_OVER: "The confirmation period is over; the statement is treated as confirmed and can’t be disputed. Contact the platform’s finance team if needed.",
  STATEMENT_STATE_INVALID: "The statement’s status doesn’t allow this.",
  TENANT_NOT_ONBOARDED: "Your trial hasn’t started, so products can’t be listed yet: get your documents approved, sign and start the trial first.",
  TENANT_TERMINATED: "Your account has been terminated; you can view history but can’t make changes.",
  TICKET_CHANGED: "Someone else just changed this ticket. Refresh and try again.",
  TICKET_LIMIT_REACHED: "This order already has many tickets. Contact support directly.",
  TICKET_STATE_INVALID: "The ticket’s current status doesn’t allow this.",
  TICKET_TENANT_INVALID: "You didn’t handle this order.",
  TICKET_TYPE_NOT_ALLOWED: "This type of ticket can’t be created here.",
  TODO_NEEDS_DECISION: "This needs to be accepted or declined; it can’t just be marked as seen.",
  TOO_MANY_LOGIN_ATTEMPTS: "Too many attempts. Please try again later.",
  TRIP_RULES_NOT_APPLICABLE: "Only charter products can set multi-segment rules.",
  UNSUPPORTED_MEDIA_TYPE: "This file type isn’t supported.",
  UPSTREAM_FAILED: "An upstream service failed. Please try again later.",
  VALIDATION_FAILED: "Some of the information is not valid. Please check and try again.",
  VEHICLE_PLATE_TAKEN: "This license plate is already registered.",
  WEBHOOK_DELIVERY_SUCCEEDED: "This delivery already succeeded; no need to resend.",
  WEBHOOK_ENCRYPTION_NOT_CONFIGURED: "The platform hasn’t configured the data encryption key, so webhooks can’t be set up now. Contact the platform.",
  WEBHOOK_TEST_NOT_RETRIABLE: "Test events can’t be resent. Send a new test event.",
};

export function apiErrorEnglish(err: ApiError): string {
  return API_ERROR_EN[err.code] ?? `The request was not accepted (${err.code}).`;
}

/** 后端 WEAK_PASSWORD 时 details.issues 里的每一条说明。 */
export function weakPasswordMessages(err: ApiError, lang: ConsoleLang = "zh"): string[] {
  const issues = err.details["issues"];
  if (!Array.isArray(issues)) return [];
  return issues.flatMap((issue: unknown) => {
    if (typeof issue !== "object" || issue === null) return [];
    const { code, message } = issue as { code?: unknown; message?: unknown };
    // 英文按规则代码换（后端说明是中文，M13-02）
    if (lang === "en") return typeof code === "string" && code in PASSWORD_ISSUE_MESSAGES_EN ? [PASSWORD_ISSUE_MESSAGES_EN[code as PasswordIssue]] : [];
    return typeof message === "string" && message !== "" ? [message] : [];
  });
}
