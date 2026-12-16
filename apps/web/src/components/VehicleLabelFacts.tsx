/**
 * 车型标识的 4 项（ADR 0068）：代表车型、同级车型说明、最多乘客、最多行李。
 * 后台车型组表单的预览、官网和订单详情都用它，保证各处写法一致；值由 @nozomi/domain 的 vehicleLabelLines 算出。
 * 代表车型按界面语言取（M11-05：要的语言没有回落中文、再回落任意一种），值上按实际取到的语言标 `lang`，让读屏按那种语言读；
 * 同级车型里几个车型名取到的语言不同时，每个车型名各自标（「or similar」标英文）。人数、件数不标，跟页面语言。
 *
 * - `VehicleLabelFacts`：自带一个 <dl>（后台车型组预览）。
 * - `VehicleSimilarText`：只有同级车型说明一行字（后台车型组列表）。
 * - `VehicleLabelItems`（M7-03）：只出「标签 + 值」的几项，放进页面已有的 <dl> 里，排在「车型」后面，
 *   和同一张卡片的其他项同样排（官网 site-facts、后台 details）。没有可显示的项时什么都不出。
 *   `luggageBasis`（M8-03，ADR 0069 B13）：「最多行李」后面加「（行李按 28 寸行李箱计）」；默认不加，原有页面不变。
 * 标签按 `language` 取；不传时按客人页面的界面语言（`useGuestLang`，M11-04；后台没有外层语言，是中文）。
 * - `OrderVehicleDetails`（M7-03）：后台订单详情「行程」卡片里的「车型」和 4 项；接口没给车型组（旧数据、找不到）时什么都不出。
 */
import { useConsoleLang } from "../lib/console-lang-context.tsx";
import { VEHICLE_LABEL_TEXTS, type VehicleLabelLanguage, type VehicleLabelLine, type VehicleLabelSource, vehicleLabelLines } from "@nozomi/domain";
import type { OrderVehicleGroup } from "../api/dispatch.ts";
import { useGuestLang } from "../lib/guest-lang-context.tsx";
import { displayName, htmlLang } from "../lib/master-display.ts";

/** 一项的值：车型名都是同一种语言时整项标一个 `lang`；混着几种语言时每段各自标。 */
function LineValue({ line, suffix }: { line: VehicleLabelLine; suffix: string }) {
  const languages = [...new Set(line.parts.flatMap((part) => (part.language === null ? [] : [part.language])))];
  const only = languages.length === 1 ? languages[0] : undefined;
  if (languages.length <= 1)
    return (
      <dd {...(only === undefined ? {} : { lang: htmlLang(only) })}>
        {line.value}
        {suffix}
      </dd>
    );
  return (
    <dd>
      {line.parts.map((part, index) => (part.language === null ? part.text : <span key={index} lang={htmlLang(part.language)}>{part.text}</span>))}
      {suffix}
    </dd>
  );
}

/** 同级车型说明一行字（后台车型组列表用，M11-05）：按 `language` 取车型名（默认中文），每个车型名标实际取到的语言；没填代表车型时是「—」。 */
export function VehicleSimilarText({ group, language = "zh" }: { group: VehicleLabelSource; language?: VehicleLabelLanguage }) {
  const line = vehicleLabelLines(group, language).find((entry) => entry.key === "similar");
  if (line === undefined) return <span>—</span>;
  return <span>{line.parts.map((part, index) => (part.language === null ? part.text : <span key={index} lang={htmlLang(part.language)}>{part.text}</span>))}</span>;
}

export function VehicleLabelItems({ group, language, itemClassName = "details__item", luggageBasis = false }: { group: VehicleLabelSource; language?: VehicleLabelLanguage; itemClassName?: string; luggageBasis?: boolean }) {
  const guestLang = useGuestLang();
  const lang = language ?? guestLang;
  const texts = VEHICLE_LABEL_TEXTS[lang];
  return (
    <>
      {vehicleLabelLines(group, lang).map((line) => (
        <div key={line.key} className={itemClassName}>
          <dt>{line.label}</dt>
          <LineValue line={line} suffix={luggageBasis && line.key === "maxLuggage" ? (lang === "en" ? ` (${texts.luggageBasis})` : `（${texts.luggageBasis}）`) : ""} />
        </div>
      ))}
    </>
  );
}

export function VehicleLabelFacts({ group, language, className = "details" }: { group: VehicleLabelSource; language?: VehicleLabelLanguage; className?: string }) {
  const guestLang = useGuestLang();
  const lang = language ?? guestLang;
  if (vehicleLabelLines(group, lang).length === 0) return null;
  const itemClass = className === "details" ? "details__item" : `${className}__item`;
  return (
    <dl className={`${className} vehicle-label`}>
      <VehicleLabelItems group={group} language={lang} itemClassName={itemClass} />
    </dl>
  );
}

const VEHICLE_EN = "Vehicle type";

export function OrderVehicleDetails({ group }: { group: OrderVehicleGroup | null | undefined }) {
  const consoleLang = useConsoleLang();
  if (group === null || group === undefined) return null;
  const name = displayName(group.name);
  const en = consoleLang === "en";
  return (
    <>
      <div className="details__item">
        <dt>{en ? VEHICLE_EN : "车型"}</dt>
        <dd>
          <span lang={name.lang}>{name.text}</span>
          {en ? " (" : "（"}
          <span className="mono">{group.code}</span>
          {en ? ")" : "）"}
        </dd>
      </div>
      <VehicleLabelItems group={group} />
    </>
  );
}
