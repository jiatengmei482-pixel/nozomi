/**
 * 表单字段的前端校验。返回出错文字；没有问题返回 null（密码规则可能同时有多条，返回数组）。
 * 密码强度规则只有一份：@nozomi/domain 的 password-policy，前后端共用。
 */
import { PASSWORD_ISSUE_MESSAGES, PASSWORD_ISSUE_MESSAGES_EN, PASSWORD_MIN_LENGTH, checkPasswordStrength } from "@nozomi/domain";
import { type ConsoleLang, zhEn } from "./console-lang.ts";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateLoginEmail(value: string, lang: ConsoleLang = "zh"): string | null {
  const email = value.trim();
  if (email === "") return zhEn(lang, "请输入邮箱", "Enter your email");
  if (!EMAIL_PATTERN.test(email)) return zhEn(lang, "邮箱格式不正确", "Enter a valid email address");
  return null;
}

export function validateLoginPassword(value: string, lang: ConsoleLang = "zh"): string | null {
  return value === "" ? zhEn(lang, "请输入密码", "Enter your password") : null;
}

/** 验证码输入框的规整：全角数字转半角，其余（空白、从邮件带来的标点）都去掉，最多留 6 位数字。粘贴时不会因为长度限制截掉最后一位。 */
export function normalizeEmailCodeInput(value: string): string {
  return value
    .replace(/[０-９]/g, (digit) => String.fromCharCode(digit.charCodeAt(0) - 0xfee0))
    .replace(/[^0-9]/g, "")
    .slice(0, 6);
}

export function validateEmailCode(value: string, lang: ConsoleLang = "zh"): string | null {
  const code = value.trim();
  if (code === "") return zhEn(lang, "请输入验证码", "Enter the code");
  return /^[0-9]{6}$/.test(code) ? null : zhEn(lang, "验证码是 6 位数字", "The code is 6 digits");
}

/** 新密码：空，或逐条列出没满足的规则。不知道邮箱时（凭令牌设密码）传空串，「不含邮箱名」由后端把关。 */
export function validateNewPassword(value: string, email: string, lang: ConsoleLang = "zh"): string[] {
  if (value === "") return [zhEn(lang, "请输入新密码", "Enter a new password")];
  const messages = lang === "en" ? PASSWORD_ISSUE_MESSAGES_EN : PASSWORD_ISSUE_MESSAGES;
  return checkPasswordStrength(value, email).map((issue) => messages[issue]);
}

export function validatePasswordConfirmation(password: string, confirmation: string, lang: ConsoleLang = "zh"): string | null {
  if (confirmation === "") return zhEn(lang, "请再输入一次新密码", "Enter the new password again");
  if (confirmation !== password) return zhEn(lang, "两次输入的密码不一致", "The passwords do not match");
  return null;
}

/** 一直显示在「新密码」下方的规则说明；数字取自 password-policy 的常量。 */
export const PASSWORD_RULES_HINT = `至少 ${PASSWORD_MIN_LENGTH} 个字符，包含小写字母、大写字母、数字、符号中的至少三类，不能包含邮箱名。`;

/** 规则说明的英文（M13-02） */
export const PASSWORD_RULES_HINT_EN = `At least ${PASSWORD_MIN_LENGTH} characters, with at least three of: lowercase letters, uppercase letters, numbers, symbols. It must not contain your email name.`;

export function passwordRulesHint(lang: ConsoleLang = "zh"): string {
  return zhEn(lang, PASSWORD_RULES_HINT, PASSWORD_RULES_HINT_EN);
}
