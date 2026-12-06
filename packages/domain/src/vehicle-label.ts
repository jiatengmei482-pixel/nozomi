/**
 * 车型标识（M7，ADR 0068）：从车型组现有的两个字段算出给客人和后台看的 4 项，不另存一份。
 * - ① 代表车型：代表车型列表（sample_models）里的第一个；
 * - ② 同级车型说明：整个列表用「, 」连起来，后面加「or similar」，如「Toyota Alphard, Toyota Vellfire or similar」；
 * - ③ 最多乘客数、④ 最多行李数：人数 / 行李数组合（combos）里各自的最大值。
 *
 * 组合仍然是选车校验的唯一依据（报价引擎按「人数 ≤ 组合人数且行李 ≤ 组合行李」挑车，ADR 0020），这里只是显示：
 * ③④ 是各自的最大值，不一定能同时达到（6 人 + 4 件 或 5 人 + 5 件 → 最多 6 人、最多 5 件），所以页面上同时给出组合。
 */
import { type LocalizedText, MASTER_DATA_LANGUAGES, type MasterDataLanguage, type VehicleCombo, hasVisibleText } from "./master-data.ts";

/**
 * 代表车型的一项（M11-05，ADR 0068「M11-05 实现」）：多语言写法 `{ zh?, ja?, en?, ko? }`，同车型组名称；至少有一种语言。
 * 车型名一般不翻译（「Toyota Alphard」），只有一种语言的就只填那一种。
 */
export type SampleModel = LocalizedText;

export interface VehicleLabelSource {
  sample_models: readonly SampleModel[];
  combos: readonly VehicleCombo[];
}

/** 一个按语言取到的车型名；`language` 是实际取到的语言（页面按它标 `lang`）。 */
export interface VehicleModelName {
  text: string;
  language: MasterDataLanguage;
}

export interface VehicleLabel {
  /** 列表为空时为 null（没有填代表车型就不显示这一项，不编造） */
  representative: VehicleModelName | null;
  /** 按语言取到的全部代表车型，顺序同列表 */
  models: VehicleModelName[];
  similar: string | null;
  maxPassengers: number | null;
  maxLuggage: number | null;
}

export const SIMILAR_SUFFIX = "or similar";
/** 「or similar」是英文，页面上按英文标 `lang` */
export const SIMILAR_SUFFIX_LANGUAGE: MasterDataLanguage = "en";
export const MAX_SAMPLE_MODELS = 10;
export const MAX_SAMPLE_MODEL_LENGTH = 100;

/** 取值顺序里排在要的语言、中文之后的（同后台 `displayName`：中文 → 英文 → 日文 → 韩文） */
const FALLBACK_ORDER: readonly MasterDataLanguage[] = ["zh", "en", "ja", "ko"];

/**
 * 多语言文字按语言取：要的语言有就用，没有回落中文，再回落任意一种（中文 → 英文 → 日文 → 韩文的顺序）；
 * 只有空白的不算有。都没有时返回 null。同 ADR 0068 车型组名称的取值规则。
 */
export function pickLocalized(text: LocalizedText, language: MasterDataLanguage = "zh"): VehicleModelName | null {
  for (const key of [language, ...FALLBACK_ORDER.filter((entry) => entry !== language)]) {
    const value = text[key]?.trim();
    if (value !== undefined && value !== "" && hasVisibleText(value)) return { text: value, language: key };
  }
  return null;
}

// 假名：平假名、片假名（不含中日共用的「・」U+30FB）、片假名音标扩展、半角片假名。和迁移 0740 的 SQL 正则是同一组范围。
const KANA = /[\u3040-\u309F\u30A0-\u30FA\u30FC-\u30FF\u31F0-\u31FF\uFF66-\uFF9F]/u;
// 汉字：CJK 统一汉字及扩展 A、兼容汉字、扩展 B 以后（第 2 平面）。
const HAN = /[\u3400-\u4DBF\u4E00-\u9FFF\uF900-\uFAFF\u{20000}-\u{2FA1F}]/u;

/**
 * 只有一种写法的车型名归到哪种语言（迁移 0740 和接口兼容旧写法用，ADR 0068「M11-05 实现」）：
 * 含假名 → `ja`；含汉字（没有假名）→ `zh`；其余（拉丁字母、数字等）→ `en`。
 * 思路同 `detectPlaceLanguage` 的前两步，但车型名不细分简繁和日文汉字：只有汉字的车型名在现有数据里都是中文写法（如「丰田埃尔法」）。
 */
export function sampleModelLanguage(text: string): "ja" | "zh" | "en" {
  if (KANA.test(text)) return "ja";
  if (HAN.test(text)) return "zh";
  return "en";
}

/** 旧写法（一个字符串）→ 多语言写法：去掉首尾空白，按 `sampleModelLanguage` 放进一种语言。 */
export function sampleModelFromText(text: string): SampleModel {
  const value = text.trim();
  return { [sampleModelLanguage(value)]: value };
}

export interface SampleModelIssue {
  /** 相对 `sample_models` 的路径，如 `[0]`、`[0, "ja"]` */
  path: (string | number)[];
  message: string;
}

const KNOWN_LANGUAGES: ReadonlySet<string> = new Set(MASTER_DATA_LANGUAGES);

/** 代表车型校验的说明（接口按这些说法报错）；`{n}`、`{languages}` 是占位 */
export const SAMPLE_MODEL_ISSUE_TEXTS = {
  notList: "要填一个列表",
  tooMany: "最多 {n} 个代表车型",
  notLocalized: "每个代表车型要按语言填写，如 {\"zh\": \"丰田埃尔法\"}",
  unknownLanguage: "只支持这些语言：{languages}",
  notText: "要填文字",
  blank: "不能只有空白或不可见字符",
  tooLong: "最多 {n} 个字",
  noLanguage: "至少填写一种语言的车型名",
} as const;

const issueText = (key: keyof typeof SAMPLE_MODEL_ISSUE_TEXTS, values: Record<string, string | number> = {}): string =>
  SAMPLE_MODEL_ISSUE_TEXTS[key].replace(/\{(\w+)\}/g, (whole, name: string) => (values[name] === undefined ? whole : String(values[name])));

function textIssue(value: unknown): string | null {
  if (typeof value !== "string") return issueText("notText");
  const text = value.trim();
  if (text === "" || !hasVisibleText(text)) return issueText("blank");
  if ([...text].length > MAX_SAMPLE_MODEL_LENGTH) return issueText("tooLong", { n: MAX_SAMPLE_MODEL_LENGTH });
  return null;
}

/**
 * 代表车型列表的校验：最多 10 项；每项是多语言写法（只认 ja、zh、en、ko，至少填一种，每种去掉首尾空白后 1～100 个字、不能只有不可见字符）。
 * `acceptText`：接口兼容旧写法时为 true，这时一项也可以是一个字符串（同样 1～100 个字），存的时候用 `normalizeSampleModels` 归到一种语言。
 */
export function sampleModelsIssues(value: unknown, options: { acceptText?: boolean } = {}): SampleModelIssue[] {
  if (!Array.isArray(value)) return [{ path: [], message: issueText("notList") }];
  if (value.length > MAX_SAMPLE_MODELS) return [{ path: [], message: issueText("tooMany", { n: MAX_SAMPLE_MODELS }) }];
  const issues: SampleModelIssue[] = [];
  value.forEach((item: unknown, index) => {
    if (typeof item === "string" && options.acceptText === true) {
      const issue = textIssue(item);
      if (issue !== null) issues.push({ path: [index], message: issue });
      return;
    }
    if (typeof item !== "object" || item === null || Array.isArray(item)) {
      issues.push({ path: [index], message: issueText("notLocalized") });
      return;
    }
    const entries = Object.entries(item);
    for (const [key, text] of entries) {
      if (!KNOWN_LANGUAGES.has(key)) {
        issues.push({ path: [index, key], message: issueText("unknownLanguage", { languages: MASTER_DATA_LANGUAGES.join("、") }) });
        continue;
      }
      const issue = textIssue(text);
      if (issue !== null) issues.push({ path: [index, key], message: issue });
    }
    if (entries.length === 0) issues.push({ path: [index], message: issueText("noLanguage") });
  });
  return issues;
}

/** 校验通过后存库前的写法：字符串按 `sampleModelFromText` 归语言；多语言写法去掉首尾空白，只留填了的语言。 */
export function normalizeSampleModels(items: readonly (string | SampleModel)[]): SampleModel[] {
  return items.map((item) => {
    if (typeof item === "string") return sampleModelFromText(item);
    const model: SampleModel = {};
    for (const language of MASTER_DATA_LANGUAGES) {
      const text = item[language]?.trim();
      if (text !== undefined && text !== "") model[language] = text;
    }
    return model;
  });
}

export function vehicleLabel(group: VehicleLabelSource, language: MasterDataLanguage = "zh"): VehicleLabel {
  const models = group.sample_models.flatMap((model) => {
    const picked = pickLocalized(model, language);
    return picked === null ? [] : [picked];
  });
  const passengers = group.combos.map((combo) => combo.passengers);
  const luggage = group.combos.map((combo) => combo.luggage);
  return {
    representative: models[0] ?? null,
    models,
    similar: models.length === 0 ? null : `${models.map((model) => model.text).join(", ")} ${SIMILAR_SUFFIX}`,
    maxPassengers: passengers.length === 0 ? null : Math.max(...passengers),
    maxLuggage: luggage.length === 0 ? null : Math.max(...luggage),
  };
}

export type VehicleLabelLanguage = "zh" | "ja" | "en";

export interface VehicleLabelTexts {
  representative: string;
  similar: string;
  maxPassengers: string;
  maxLuggage: string;
  passengers: (count: number) => string;
  luggage: (count: number) => string;
  /** 行李按什么箱子计（业主 2026-11-09 定为 28 寸，ADR 0069 B13）：座位示意图的注释、车型「最多 N 件」旁边 */
  luggageBasis: string;
}

/**
 * 4 项的标签。界面是哪种语言就用哪一套。
 * 英文的代表车型标签是「e.g.」（监工 2026-12-06 词表）：标签排在车型名前面，连起来读是「e.g. Toyota Alphard」。
 */
export const VEHICLE_LABEL_TEXTS: Readonly<Record<VehicleLabelLanguage, VehicleLabelTexts>> = {
  zh: { representative: "代表车型", similar: "同级车型", maxPassengers: "最多乘客", maxLuggage: "最多行李", passengers: (count) => `${count} 人`, luggage: (count) => `${count} 件`, luggageBasis: "行李按 28 寸行李箱计" },
  ja: { representative: "代表車種", similar: "同等クラスの車種", maxPassengers: "最大乗車人数", maxLuggage: "最大荷物数", passengers: (count) => `${count}名`, luggage: (count) => `${count}個`, luggageBasis: "28インチのスーツケース換算" },
  en: { representative: "e.g.", similar: "Similar models", maxPassengers: "Max passengers", maxLuggage: "Max luggage", passengers: (count) => `${count} ${count === 1 ? "passenger" : "passengers"}`, luggage: (count) => `${count} ${count === 1 ? "bag" : "bags"}`, luggageBasis: "based on 28-inch suitcases" },
};

export type VehicleLabelKey = "representative" | "similar" | "maxPassengers" | "maxLuggage";

/** 值里的一段文字；`language` 是车型名实际取到的语言（页面按它标 `lang`），null 表示跟界面语言（人数、件数、分隔的「, 」）。 */
export interface VehicleLabelPart {
  text: string;
  language: MasterDataLanguage | null;
}

export interface VehicleLabelLine {
  key: VehicleLabelKey;
  label: string;
  /** 整行的文字，等于 `parts` 连起来 */
  value: string;
  parts: VehicleLabelPart[];
}

/**
 * 按顺序排好的「标签 + 值」，空的项不出现。页面和邮件都用这一份，保证各处一致。
 * 代表车型按 `language` 取（要的语言没有回落中文、再回落任意一种，见 `pickLocalized`），每个车型名在 `parts` 里带实际取到的语言。
 */
export function vehicleLabelLines(group: VehicleLabelSource, language: VehicleLabelLanguage = "zh"): VehicleLabelLine[] {
  const label = vehicleLabel(group, language);
  const texts = VEHICLE_LABEL_TEXTS[language];
  const lines: VehicleLabelLine[] = [];
  const line = (key: VehicleLabelKey, parts: VehicleLabelPart[]): VehicleLabelLine => ({ key, label: texts[key], value: parts.map((part) => part.text).join(""), parts });
  if (label.representative !== null) lines.push(line("representative", [{ ...label.representative }]));
  if (label.models.length > 0) {
    const parts: VehicleLabelPart[] = label.models.flatMap((model, index) => (index === 0 ? [{ ...model }] : [{ text: ", ", language: null }, { ...model }]));
    lines.push(line("similar", [...parts, { text: ` ${SIMILAR_SUFFIX}`, language: SIMILAR_SUFFIX_LANGUAGE }]));
  }
  if (label.maxPassengers !== null) lines.push(line("maxPassengers", [{ text: texts.passengers(label.maxPassengers), language: null }]));
  if (label.maxLuggage !== null) lines.push(line("maxLuggage", [{ text: texts.luggage(label.maxLuggage), language: null }]));
  return lines;
}

/**
 * 邮件里的车型标识变量（M7-04，ADR 0068 第 3 节补记）：同级车型说明、最多乘客、最多行李，值用 `VEHICLE_LABEL_TEXTS` 的写法。
 * 代表车型就是同级说明的第一个，邮件里不单列。没填代表车型（或找不到车型组）时对应的值是空字符串：模板里那一行整行不出现。
 * 车型名按 `language` 取（默认中文；客人邮件按语言发是 M11-04 的下一个 PR）。
 */
export function vehicleLabelMailVariables(group: VehicleLabelSource | null, language: VehicleLabelLanguage = "zh"): { vehicle_similar: string; vehicle_max_persons: string; vehicle_max_luggage: string } {
  if (group === null) return { vehicle_similar: "", vehicle_max_persons: "", vehicle_max_luggage: "" };
  const label = vehicleLabel(group, language);
  const texts = VEHICLE_LABEL_TEXTS[language];
  return {
    vehicle_similar: label.similar ?? "",
    vehicle_max_persons: label.maxPassengers === null ? "" : texts.passengers(label.maxPassengers),
    vehicle_max_luggage: label.maxLuggage === null ? "" : texts.luggage(label.maxLuggage),
  };
}
