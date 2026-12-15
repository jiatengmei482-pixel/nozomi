/**
 * 后台外壳（M12-12，ADR 0119）和首页待办列（M12-13）新增的固定文案，按键取。只在后台出现。
 * 写法同 `theme/palette-texts.ts`：中文必填；日文、英文暂时留空，取不到时退回中文。
 */
export type ShellLang = "zh" | "ja" | "en";

const ZH = {
  collapseSidebar: "收起菜单",
  expandSidebar: "展开菜单",
  homeTodo: "待办",
  homeTodoStatements: "账单待确认",
} as const;

export type ShellTextKey = keyof typeof ZH;

/** 英文：供应商后台选了英文时用（M13-01） */
const EN: Partial<Record<ShellTextKey, string>> = {
  collapseSidebar: "Collapse menu",
  expandSidebar: "Expand menu",
  homeTodo: "To-do",
  homeTodoStatements: "Statements to confirm",
};

export const SHELL_TEXTS: Readonly<Record<ShellLang, Partial<Record<ShellTextKey, string>>>> = { zh: ZH, ja: {}, en: EN };

export function shellCopy(key: ShellTextKey, lang: ShellLang = "zh"): string {
  return SHELL_TEXTS[lang][key] ?? ZH[key];
}
