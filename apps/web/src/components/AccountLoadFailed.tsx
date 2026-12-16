/**
 * 账号信息（`auth/me`）取不到时页面显示什么：不知道角色有什么权限，页面不能判断也不能取数据，给一个重试，不一直停在骨架屏（M4-15）。
 */
import { usePortalSession } from "../auth/PortalSession.tsx";
import { Button } from "./Button.tsx";
import { StateBlock } from "./States.tsx";
import { useConsoleLang } from "../lib/console-lang-context.tsx";
import { zhEn } from "../lib/console-lang.ts";

export function AccountLoadFailed() {
  const { reloadAccount } = usePortalSession();
  const lang = useConsoleLang();
  const tx = (zh: string, en: string): string => zhEn(lang, zh, en);
  return (
    <StateBlock
      title={tx("加载失败", "Couldn’t load")}
      description={tx("请检查网络后重试。", "Check your network and try again.")}
      action={
        <Button variant="secondary" onClick={reloadAccount}>
          {tx("重试", "Try again")}
        </Button>
      }
    />
  );
}
