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
};

export function apiErrorEnglish(err: ApiError): string {
  return API_ERROR_EN[err.code] ?? `The request was not accepted (${err.code}).`;
}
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
