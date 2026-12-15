/**
 * 商品「服务规则」里的取消规则：只读展示平台统一取消政策里这个品类的各车型级别（M3-03，ADR 0029；第五轮决策 ④）。
 * 供应商不设取消规则；政策由平台改（双人复核），只对之后下的单生效。
 */
import { useConsoleLang } from "../../lib/console-lang-context.tsx";
import { zhEn } from "../../lib/console-lang.ts";
import type { ServiceCategory } from "@nozomi/domain";
import { Button } from "../../components/Button.tsx";
import { type CancellationPolicy, getCancellationPolicy } from "../../api/order-money.ts";
import { levelName, tiersText } from "../../lib/order-money-display.ts";
import { useLoad } from "../../lib/use-load.ts";

export function PlatformPolicyLines({ category, portal }: { category: ServiceCategory; portal: "tenant" | "platform" }) {
  const lang = useConsoleLang();
  const tx = (zh: string, en: string): string => zhEn(lang, zh, en);
  const { state, reload } = useLoad<{ policy: CancellationPolicy }>(`cancellation-policy|${portal}`, (token) => getCancellationPolicy(token, portal));
  const rules = state.data?.policy.rules.filter((rule) => rule.category === category) ?? null;
  if (rules === null) {
    if (state.status === "loading") return <p className="field__hint">{tx("正在取平台的取消政策…", "Loading the platform's cancellation policy…")}</p>;
    if (state.status === "forbidden") return <p className="field__hint">{tx("你的角色不能查看平台的取消政策。需要的话，请联系管理员调整角色的权限。", "Your role can't view the platform's cancellation policy. Ask an administrator to adjust your role's permissions if needed.")}</p>;
    return (
      <p className="field__hint">
        {tx("平台的取消政策没有加载出来。", "The platform's cancellation policy could not be loaded. ")}
        <Button variant="text" size="sm" onClick={reload}>
          {tx("重试", "Try again")}
        </Button>
      </p>
    );
  }
  return (
    <ul className="plain-list" aria-label={tx("平台的取消政策", "Platform cancellation policy")}>
      {rules.map((rule) => (
        <li key={rule.level}>
          <strong>{levelName(rule.level, lang)}</strong>
          {lang === "en" ? `: ${tiersText(rule.tiers, lang)}` : `：${tiersText(rule.tiers)}`}
        </li>
      ))}
    </ul>
  );
}
