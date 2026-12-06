/**
 * 新预订页每一步的按钮条（M9E-32，ADR 0100：手机上固定在屏幕底部）新增的固定文案，按键取。
 * 写法同 `checkout-texts.ts`：中文必填，日文、英文已补齐（M11-04）；取不到时退回中文。
 */
import type { GuestLang } from "./guest-lang.ts";
import type { LangTexts } from "./guest-texts.ts";

export type StepBarLang = GuestLang;

export type StepBarTextKey = "label" | "needVehicle" | "quoting" | "quoteFailed";

const ZH: Readonly<Record<StepBarTextKey, string>> = {
  label: "本步操作",
  needVehicle: "请先选择车型",
  quoting: "正在查询价格，查好后请选择车型",
  quoteFailed: "价格查询失败，请先点「重试」",
};

export const STEP_BAR_TEXTS: LangTexts<StepBarTextKey> = {
  zh: ZH,
  ja: {
    label: "この手順の操作",
    needVehicle: "先に車種を選択してください",
    quoting: "料金を確認しています。表示されたら車種を選択してください",
    quoteFailed: "料金を取得できませんでした。先に「再試行」を押してください",
  },
  en: {
    label: "Actions for this step",
    needVehicle: "Please choose a vehicle first",
    quoting: "Checking prices. Choose a vehicle once they appear",
    quoteFailed: "Couldn't get prices. Please tap “Retry” first",
  },
};

export function stepBarCopy(key: StepBarTextKey, lang: StepBarLang = "zh"): string {
  return STEP_BAR_TEXTS[lang][key] || ZH[key];
}

/** 第 2 步「下一步」点不了时的原因（选了车、或只能人工报价不出「下一步」时为 null） */
export function vehicleStepReason(state: { selected: boolean; manualOnly: boolean; quote: "none" | "loading" | "failed" | "ready" }): StepBarTextKey | null {
  if (state.selected || state.manualOnly) return null;
  if (state.quote === "loading") return "quoting";
  if (state.quote === "failed") return "quoteFailed";
  return "needVehicle";
}
