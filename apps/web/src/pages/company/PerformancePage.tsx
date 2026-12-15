/**
 * 供应商后台「履约评分」（M4-01，ADR 0028）：需求「租户可在自己后台看到各项指标」。每个角色都能看；只有自己的分，没有别的供应商的。
 */
import { useConsoleLang } from "../../lib/console-lang-context.tsx";
import { zhEn } from "../../lib/console-lang.ts";
import type { ReactNode } from "react";
import { type TenantPerformance, getOwnPerformance } from "../../api/onboarding.ts";
import { usePortalSession } from "../../auth/PortalSession.tsx";
import { AppShell, Page } from "../../components/AppShell.tsx";
import { Button } from "../../components/Button.tsx";
import { Skeleton, StateBlock } from "../../components/States.tsx";
import { useDocumentTitle } from "../../lib/use-document-title.ts";
import { useLoad } from "../../lib/use-load.ts";
import { useTenantCan } from "../../lib/use-master-access.ts";
import { PerformanceView } from "./PerformanceView.tsx";

export const PERFORMANCE_PATH = "/performance";

export function PerformancePage() {
  const lang = useConsoleLang();
  const tx = (zh: string, en: string): string => zhEn(lang, zh, en);
  const { portal, account } = usePortalSession();
  useDocumentTitle(tx(`履约评分 · NOZOMI ${portal.name}`, "Performance score · NOZOMI Supplier console"));
  const canRead = useTenantCan("performance.read");
  const loaded = useLoad<TenantPerformance>("tenant-performance", canRead ? getOwnPerformance : null);
  const shell = (content: ReactNode): ReactNode => (
    <AppShell pageName={tx("履约评分", "Performance score")}>
      <Page title={tx("履约评分", "Performance score")} width="form">
        {content}
      </Page>
    </AppShell>
  );
  if (account.status === "ready" && !canRead) return shell(<StateBlock tone="neutral" title={tx("你没有权限查看这里", "You don't have access to this page")} description={tx("需要的话，请联系你们的管理员。", "Contact your administrator if needed.")} />);
  const data = loaded.state.data;
  return shell(
    <section className="card" aria-label={tx("履约评分", "Performance score")}>
      {data !== null ? (
        <>
          <p className="page-intro">{tx("评分用于比价：和最低价相差 3% 以内时，评分高的中标。下面是最近一次每日评分的各项指标。", "Scores are used in price comparisons: when you are within 3% of the lowest price, the higher score wins. Below are the components of the latest daily score.")}</p>
          <PerformanceView performance={data} audience="tenant" />
        </>
      ) : loaded.state.status === "error" ? (
        <StateBlock
          title={tx("加载失败", "Could not load")}
          description={tx("请检查网络后重试。", "Check your network and try again.")}
          action={
            <Button variant="secondary" onClick={loaded.reload}>
              {tx("重试", "Try again")}
            </Button>
          }
        />
      ) : (
        <Skeleton lines={["medium", "long", "long"]} />
      )}
    </section>,
  );
}
