/** 后台里不存在的页面：保留侧边栏和顶栏（docs/design/02-components.md 第 13 节）。 */
import { usePortalSession } from "../auth/PortalSession.tsx";
import { AppShell } from "../components/AppShell.tsx";
import { LinkButton } from "../components/Button.tsx";
import { StateBlock } from "../components/States.tsx";
import { useDocumentTitle } from "../lib/use-document-title.ts";
import { useConsoleLang } from "../lib/console-lang-context.tsx";
import { zhEn } from "../lib/console-lang.ts";

export function NotFoundPage() {
  const { portal } = usePortalSession();
  const lang = useConsoleLang();
  const tx = (zh: string, en: string): string => zhEn(lang, zh, en);
  useDocumentTitle(tx(`找不到这个页面 · NOZOMI ${portal.name}`, "Page not found · NOZOMI Supplier console"));
  return (
    <AppShell pageName={tx("找不到这个页面", "Page not found")}>
      <div className="page page--content">
        <StateBlock
          headingLevel="h1"
          title={tx("找不到这个页面", "Page not found")}
          description={tx("它可能已被删除，或链接有误。", "It may have been deleted, or the link is wrong.")}
          action={
            <LinkButton to={portal.paths.home} variant="primary">
              {tx("回到首页", "Back to home")}
            </LinkButton>
          }
        />
      </div>
    </AppShell>
  );
}
