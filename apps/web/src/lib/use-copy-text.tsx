/**
 * 把一段文字写进剪贴板；浏览器不让写（没有权限、不是安全来源）时不能悄悄失败：
 * 明说「没有复制成功」，并给一个已经全选好的文本框，让人自己按 Ctrl / ⌘ + C。
 * 文字按客人页面的语言（M11-04，ADR 0113）；后台没有语言上下文，是中文。
 */
import { type ReactNode, useRef, useState } from "react";
import { Alert } from "../components/Alert.tsx";
import { Button } from "../components/Button.tsx";
import { Dialog } from "../components/Dialog.tsx";
import { useToast } from "../components/Toast.tsx";
import { copyTextCopy } from "./copy-text-texts.ts";
import { useGuestLang } from "./guest-lang-context.tsx";

export function useCopyText(): { copy(text: string): void; dialog: ReactNode } {
  const toast = useToast();
  const lang = useGuestLang();
  const [manual, setManual] = useState<string | null>(null);
  const box = useRef<HTMLTextAreaElement>(null);
  const copy = (text: string): void => {
    const failed = (): void => setManual(text);
    if (!navigator.clipboard?.writeText) return failed();
    navigator.clipboard.writeText(text).then(() => toast(copyTextCopy("copied", lang)), failed);
  };
  const dialog = (
    <Dialog
      open={manual !== null}
      size="form"
      title={copyTextCopy("failedTitle", lang)}
      onClose={() => setManual(null)}
      footer={
        <Button variant="primary" onClick={() => setManual(null)}>
          {copyTextCopy("done", lang)}
        </Button>
      }
    >
      <div role="alert">
        <Alert kind="warning">{copyTextCopy("failedBody", lang)}</Alert>
      </div>
      <div className="field">
        <label className="field__label" htmlFor="manual-copy-text">
          {copyTextCopy("boxLabel", lang)}
        </label>
        <textarea className="input textarea paste__text" id="manual-copy-text" data-autofocus ref={box} rows={8} readOnly value={manual ?? ""} onFocus={(event) => event.currentTarget.select()} />
      </div>
    </Dialog>
  );
  return { copy, dialog };
}
