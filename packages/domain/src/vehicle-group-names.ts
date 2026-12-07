/**
 * 车型组的日文、英文名（M11-05 补充，监工 2026-12-07）：按词表（docs/copy/glossary.md「车型组名」四行）由等级和座位数写出，
 * 由 `pnpm masterdata:import-vehicle-group-names` 写进库里。
 *
 * - 只给中文名正是标准写法（「经济 7 座」，等级和座位数与这个车型组一致，空格可有可无）的车型组补；
 * - 中文名是车型写法（巴士、MPV、轿车、电动车、尊享、SUV，监工 2026-12-08 定的词表，`VEHICLE_GROUP_NAME_KIND_TEXTS`）、座位数和车型组一致的，也照词表补；
 *   中文名是自定的（如「经济 7 座（大行李）」）没法照词表翻，列出来交给运营在后台填。
 * - 只填空着的日文、英文，已经有的不改；和词表不一样的列出来，不覆盖。不动代表车型。
 *
 * 这里只有纯函数（planVehicleGroupNames）；读写库在 apps/api 的 services/vehicle-group-names.ts。
 */
import { type LocalizedText, VEHICLE_GRADE_NAMES, type VehicleGrade } from "./master-data.ts";

export const VEHICLE_GROUP_NAME_LANGUAGES = ["ja", "en"] as const;
export type VehicleGroupNameLanguage = (typeof VEHICLE_GROUP_NAME_LANGUAGES)[number];

/** 词表（文案表，按语言分）：车型组名「等级 + 座位数」的三种写法 */
export const VEHICLE_GROUP_NAME_TEXTS = {
  zh: (grade: VehicleGrade, seats: number): string => `${VEHICLE_GRADE_NAMES[grade]} ${seats} 座`,
  ja: (grade: VehicleGrade, seats: number): string => `${VEHICLE_GRADE_NAME_TEXTS.ja[grade]} ${seats}人乗り`,
  en: (grade: VehicleGrade, seats: number): string => `${VEHICLE_GRADE_NAME_TEXTS.en[grade]} ${seats} Seater`,
};

/** 词表（文案表，按语言分）：等级的日文、英文写法；中文是 VEHICLE_GRADE_NAMES */
export const VEHICLE_GRADE_NAME_TEXTS: Readonly<Record<VehicleGroupNameLanguage, Readonly<Record<VehicleGrade, string>>>> = {
  ja: { economy: "エコノミー", comfort: "コンフォート", business: "ビジネス", luxury: "ラグジュアリー" },
  en: { economy: "Economy", comfort: "Comfort", business: "Business", luxury: "Luxury" },
};

/**
 * 词表（文案表，按语言分）：中文名不是「等级 + 座位数」、而是车型写法的车型组（监工 2026-12-08）。
 * `zh` 是去掉空格后的中文名里「座位数」前面的部分；日文、英文写成「前缀 + 座位数 + 人乗り / Seater」。
 */
export const VEHICLE_GROUP_NAME_KIND_TEXTS = {
  bus: { zh: "巴士", ja: "バス", en: "Bus" },
  economyMpv: { zh: "经济MPV", ja: "エコノミー MPV", en: "Economy MPV" },
  comfortMpv: { zh: "舒适MPV", ja: "コンフォート MPV", en: "Comfort MPV" },
  economySedan: { zh: "经济轿车", ja: "エコノミー セダン", en: "Economy Sedan" },
  comfortSedan: { zh: "舒适轿车", ja: "コンフォート セダン", en: "Comfort Sedan" },
  ev: { zh: "电动车", ja: "EV", en: "EV" },
  luxuryEvMpv: { zh: "豪华电动MPV", ja: "ラグジュアリー EV MPV", en: "Luxury EV MPV" },
  vip: { zh: "尊享", ja: "VIP", en: "VIP" },
  suv: { zh: "SUV", ja: "SUV", en: "SUV" },
} as const satisfies Record<string, Readonly<Record<"zh" | VehicleGroupNameLanguage, string>>>;

/** 车型写法的中文名（如「巴士 10 座」「经济MPV7座」，空格可有可无）照词表写出日文、英文；座位数要和车型组一致，套不上为 null */
export function kindVehicleGroupName(zh: string, seats: number): Record<VehicleGroupNameLanguage, string> | null {
  const match = /^(.+?)(\d+)座$/u.exec(compact(zh));
  if (match === null || Number(match[2]) !== seats) return null;
  const kind = Object.values(VEHICLE_GROUP_NAME_KIND_TEXTS).find((entry) => entry.zh === match[1]);
  return kind === undefined ? null : { ja: `${kind.ja} ${seats}人乗り`, en: `${kind.en} ${seats} Seater` };
}

/** 按词表写出的车型组名：经济 7 座 / エコノミー 7人乗り / Economy 7 Seater */
export function standardVehicleGroupName(grade: VehicleGrade, seats: number): Record<"zh" | VehicleGroupNameLanguage, string> {
  return { zh: VEHICLE_GROUP_NAME_TEXTS.zh(grade, seats), ja: VEHICLE_GROUP_NAME_TEXTS.ja(grade, seats), en: VEHICLE_GROUP_NAME_TEXTS.en(grade, seats) };
}

export interface VehicleGroupNameRow {
  id: string;
  code: string;
  grade: VehicleGrade;
  seats: number;
  name: LocalizedText;
}

export interface VehicleGroupNameFill {
  id: string;
  code: string;
  languages: VehicleGroupNameLanguage[];
  before: LocalizedText;
  after: LocalizedText;
}

export interface VehicleGroupNamePlan {
  fills: VehicleGroupNameFill[];
  /** 日文、英文都已经有了 */
  unchanged: string[];
  /** 已经有、和词表不一样，没有覆盖 */
  keptFilled: { code: string; language: VehicleGroupNameLanguage; current: string; incoming: string }[];
  /** 中文名不是标准写法，要运营在后台填 */
  manual: { code: string; zh: string | null }[];
  /** 写入期间平台在后台改了这个车型组，没有填（服务层写入时加） */
  conflicts: string[];
}

const compact = (text: string): string => text.replace(/\s+/gu, "");
const filled = (text: string | undefined): text is string => text !== undefined && text.trim() !== "";

export function planVehicleGroupNames(groups: readonly VehicleGroupNameRow[]): VehicleGroupNamePlan {
  const plan: VehicleGroupNamePlan = { fills: [], unchanged: [], keptFilled: [], manual: [], conflicts: [] };
  for (const group of [...groups].sort((a, b) => (a.code < b.code ? -1 : a.code > b.code ? 1 : 0))) {
    const zh = group.name.zh;
    const kind = filled(zh) && compact(zh) !== compact(VEHICLE_GROUP_NAME_TEXTS.zh(group.grade, group.seats)) ? kindVehicleGroupName(zh, group.seats) : null;
    const standard = kind === null || !filled(zh) ? standardVehicleGroupName(group.grade, group.seats) : { zh, ...kind };
    const missing = VEHICLE_GROUP_NAME_LANGUAGES.filter((language) => !filled(group.name[language]));
    for (const language of VEHICLE_GROUP_NAME_LANGUAGES) {
      const current = group.name[language];
      if (filled(current) && current !== standard[language]) plan.keptFilled.push({ code: group.code, language, current, incoming: standard[language] });
    }
    if (missing.length === 0) {
      plan.unchanged.push(group.code);
      continue;
    }
    if (!filled(zh) || compact(zh) !== compact(standard.zh)) {
      plan.manual.push({ code: group.code, zh: filled(zh) ? zh : null });
      continue;
    }
    const after: LocalizedText = { ...group.name };
    for (const language of missing) after[language] = standard[language];
    plan.fills.push({ id: group.id, code: group.code, languages: missing, before: group.name, after });
  }
  return plan;
}
