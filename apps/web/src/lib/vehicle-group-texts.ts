/**
 * 运营后台「主数据 → 车型组」表单里代表车型多语言输入（M11-05，ADR 0068「M11-05 实现」）的固定文案，按键取。
 * 后台文案只有中文（ADR 0113 第 4 节）。
 */
export type VehicleGroupTextKey = "languageZh" | "languageJa" | "languageEn" | "modelInput" | "modelTooLong" | "modelsHint";

const ZH: Readonly<Record<VehicleGroupTextKey, string>> = {
  languageZh: "中文",
  languageJa: "日文",
  languageEn: "English",
  modelInput: "第 {n} 个代表车型 {language}",
  modelTooLong: "{language}最多 {max} 个字",
  modelsHint:
    "写当地实际在跑的具体品牌车型，中文、日文、English 至少填一种；车型名本来就是英文写法的只填 English 即可。第一个是「代表车型」；全部连起来就是给客人看的「同级车型」说明（X, Y or similar）。客人页面按界面语言取，没有这种语言时用中文，再用填了的任意一种；下面的预览按中文。",
};

export function vehicleGroupText(key: VehicleGroupTextKey, values: Readonly<Record<string, string | number>> = {}): string {
  return ZH[key].replace(/\{(\w+)\}/g, (whole, name: string) => (values[name] === undefined ? whole : String(values[name])));
}
