/**
 * 商品配置各步骤「内容还没到手」时显示什么：还在取是骨架屏；403、404、其余错误各有说明，不会一直停在骨架屏（M4-15）。
 */
import { useConsoleLang } from "../../lib/console-lang-context.tsx";
import { zhEn } from "../../lib/console-lang.ts";
import { Button } from "../../components/Button.tsx";
import { Skeleton, StateBlock } from "../../components/States.tsx";
import type { LoadState } from "../../lib/use-load.ts";

export function StepLoadState({ status, reload, lines }: { status: LoadState<unknown>["status"]; reload(): void; lines: readonly ("short" | "medium" | "long" | "control")[] }) {
  const lang = useConsoleLang();
  const tx = (zh: string, en: string): string => zhEn(lang, zh, en);
  if (status === "forbidden") return <StateBlock tone="neutral" title={tx("你没有权限查看这里", "You don't have access to this page")} description={tx("需要的话，请联系管理员开通。", "Ask an administrator for access if needed.")} />;
  if (status === "not-found") return <StateBlock tone="neutral" title={tx("找不到这部分内容", "Content not found")} description={tx("这个商品可能已被删除，或链接有误。请回到商品列表再看。", "This product may have been deleted, or the link is wrong. Go back to the product list.")} />;
  if (status === "loading" || status === "ready") return <Skeleton lines={lines} />;
  return (
    <StateBlock
      title={tx("加载失败", "Could not load")}
      description={tx("请检查网络后重试。", "Check your network and try again.")}
      action={
        <Button variant="secondary" onClick={reload}>
          {tx("重试", "Try again")}
        </Button>
      }
    />
  );
}
