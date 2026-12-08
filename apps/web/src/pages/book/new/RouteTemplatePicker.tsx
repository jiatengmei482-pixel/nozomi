/**
 * 预订页包车第 1 步上面的「常用线路」（M9E-04，ADR 0116）：列出这个城市已发布的线路（名称按界面语言，没有用中文；简介；几个经停点、共停留多久、建议出发时间），
 * 点「用这条线路」预填上车点、经停点和停留、下车点（预填由页面做，见 BookNewPage 的 `applyRoute`）。线路没有价格，价格照常询价。
 * 这个城市没有已发布的线路、还在读、读不出来时整块不出现：线路只是帮客人少填几项，读不出来不挡客人自己填（不报错）。
 * 主站和嵌入预订页是同一份组件。
 */
import { useEffect, useId, useState } from "react";
import { type SiteRouteTemplate, listSiteRouteTemplates } from "../../../api/site.ts";
import { Button } from "../../../components/Button.tsx";
import { useGuestLang } from "../../../lib/guest-lang-context.tsx";
import { routeTemplateFacts, routeTemplateLocalized } from "../../../lib/route-template-book.ts";
import { routeTemplateBookCopy } from "../../../lib/route-template-book-texts.ts";

export function RouteTemplatePicker({ cityId, onChoose }: { cityId: string | null; onChoose(route: SiteRouteTemplate): void }) {
  const lang = useGuestLang();
  const titleId = useId();
  // 读到的线路按城市记：城市没变时不重读，换回读过的城市也不重读
  const [loaded, setLoaded] = useState<Readonly<Record<string, SiteRouteTemplate[]>>>({});
  const items = cityId === null ? undefined : loaded[cityId];

  useEffect(() => {
    if (cityId === null || items !== undefined) return;
    let alive = true;
    listSiteRouteTemplates(cityId).then(
      ({ items: found }) => alive && setLoaded((current) => ({ ...current, [cityId]: found })),
      () => undefined,
    );
    return () => {
      alive = false;
    };
  }, [cityId, items === undefined]);

  if (items === undefined || items.length === 0) return null;
  return (
    <section className="route-templates" aria-labelledby={titleId}>
      <h3 id={titleId} className="book-new__subtitle">
        {routeTemplateBookCopy("title", lang)}
      </h3>
      <p className="field__hint">{routeTemplateBookCopy("intro", lang)}</p>
      <ul className="route-templates__list">
        {items.map((route) => {
          const name = routeTemplateLocalized(route.name, lang);
          const summary = route.summary === null ? null : routeTemplateLocalized(route.summary, lang);
          return (
            <li key={route.code} className="route-templates__item">
              <div className="route-templates__text">
                <p className="route-templates__name" lang={name.lang}>
                  {name.text}
                </p>
                {summary !== null && (
                  <p className="site-muted" lang={summary.lang}>
                    {summary.text}
                  </p>
                )}
                <p className="site-muted">{routeTemplateFacts(route, lang)}</p>
              </div>
              <Button size="sm" variant="secondary" aria-label={routeTemplateBookCopy("useLabel", lang, { name: name.text })} onClick={() => onChoose(route)}>
                {routeTemplateBookCopy("use", lang)}
              </Button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
