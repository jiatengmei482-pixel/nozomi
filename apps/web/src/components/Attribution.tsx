/**
 * 公开数据源的署名。GeoNames 的许可（CC BY 4.0）要求使用时注明来源并链过去，凡是展示城市或机场中文、日文名称的页面都要带这一行；
 * OurAirports 是公有领域，注明来源是为了让人知道数据从哪来。
 */
import { Fragment, type ReactNode } from "react";
import { useGuestLang } from "../lib/guest-lang-context.tsx";
import { guestUiCopy, splitTemplate } from "../lib/guest-ui-texts.ts";
import { ExternalLink } from "./ExternalLink.tsx";

export type DataSource = "geonames" | "ourairports";

/** 机构名、许可名不翻，链接按句子里的占位放（各语言语序不同） */
const SOURCE_LINKS: Readonly<Record<string, ReactNode>> = {
  geonames: <ExternalLink to="geonames">GeoNames</ExternalLink>,
  license: <ExternalLink to="ccBy4">CC BY 4.0</ExternalLink>,
  ourairports: <ExternalLink to="ourairports">OurAirports</ExternalLink>,
};

export function Attribution({ source }: { source: DataSource }) {
  const lang = useGuestLang();
  const template = guestUiCopy(source === "geonames" ? "attributionGeonames" : "attributionOurairports", lang);
  return (
    <p className="page__attribution">
      {splitTemplate(template).map((part, index) => (
        <Fragment key={index}>{"slot" in part ? SOURCE_LINKS[part.slot] : part.text}</Fragment>
      ))}
    </p>
  );
}

export function Attributions({ sources }: { sources: readonly DataSource[] }) {
  return (
    <>
      {sources.map((source) => (
        <Attribution key={source} source={source} />
      ))}
    </>
  );
}

/** 只展示城市的页面只要 GeoNames；同时展示机场（接送点）的页面另有 OurAirports。 */
export function placeSources(withAirports: boolean): readonly DataSource[] {
  return withAirports ? ["ourairports", "geonames"] : ["geonames"];
}
