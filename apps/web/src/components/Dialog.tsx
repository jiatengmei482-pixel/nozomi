/**
 * 对话框（docs/design/02-components.md 第 9 节）：原生 <dialog> 的 showModal()，自带焦点限制和 Esc。
 * - 确认类：点遮罩可以关闭；带表单的（`dismissOnBackdrop={false}`）点遮罩不关闭。
 * - `busy` 时（确认后在等结果）Esc、点遮罩、关闭按钮都不起作用。
 * - 关闭后焦点回到打开它的那个元素。
 * - 默认焦点落在带 `data-autofocus` 的元素上。
 */
import { type ReactNode, useEffect, useId, useRef } from "react";
import { Icon } from "./Icon.tsx";
import { useConsoleLang } from "../lib/console-lang-context.tsx";
import { zhEn } from "../lib/console-lang.ts";

export interface DialogProps {
  open: boolean;
  title: string;
  /** 标题下面的一行小字（等宽），例如编码 */
  subtitle?: string;
  size?: "confirm" | "form";
  busy?: boolean;
  dismissOnBackdrop?: boolean;
  /** 只能用底部的按钮关闭：没有右上角的关闭按钮，Esc、点遮罩都不关（关掉就没有了的内容，如一次性链接） */
  sealed?: boolean;
  /** 对话框的说明所在元素的 id（`aria-describedby`） */
  describedBy?: string;
  onClose(): void;
  children: ReactNode;
  footer?: ReactNode;
}

export function Dialog({ open, title, subtitle, size = "confirm", busy = false, dismissOnBackdrop = true, sealed = false, describedBy, onClose, children, footer }: DialogProps) {
  const lang = useConsoleLang();
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  useEffect(() => {
    const dialog = ref.current;
    if (!open || !dialog) return;
    // 记下是谁打开的：关闭后（不管是 Esc、取消还是关闭按钮）焦点回到它上面
    const opener = document.activeElement;
    if (!dialog.open) dialog.showModal();
    // 默认焦点：标了 data-autofocus 的那个（危险确认时是「取消」）；没标的由浏览器落在第一个可操作的元素上
    dialog.querySelector<HTMLElement>("[data-autofocus]")?.focus();
    return () => {
      if (opener instanceof HTMLElement && opener.isConnected) opener.focus();
    };
  }, [open]);
  const locked = busy || sealed;
  // 浏览器只让页面拦下头一次 Esc（cancel 事件），连按第二次就直接把 <dialog> 关掉。
  // 不该关的时候（等结果、只能用按钮关）：Esc 在按键这一步就拦下；万一还是被浏览器关了，马上重新打开。
  useEffect(() => {
    const dialog = ref.current;
    if (!open || !locked || !dialog) return;
    const reopen = (): void => {
      if (dialog.isConnected && !dialog.open) dialog.showModal();
    };
    dialog.addEventListener("close", reopen);
    return () => dialog.removeEventListener("close", reopen);
  }, [open, locked]);
  if (!open) return null;
  return (
    <dialog
      ref={ref}
      className={`dialog dialog--${size}`}
      aria-labelledby={titleId}
      aria-describedby={describedBy}
      onKeyDown={(event) => {
        if (event.key === "Escape" && locked) event.preventDefault();
      }}
      onCancel={(event) => {
        event.preventDefault();
        if (!locked) onClose();
      }}
      onClick={(event) => {
        if (event.target === ref.current && dismissOnBackdrop && !locked) onClose();
      }}
    >
      <div className="dialog__panel">
        <div className="dialog__header">
          <div className="dialog__titles">
            <h2 className="dialog__title" id={titleId}>
              {title}
            </h2>
            {subtitle && <p className="dialog__subtitle">{subtitle}</p>}
          </div>
          {!sealed && (
            <button type="button" className="icon-button" aria-label={zhEn(lang, "关闭", "Close")} disabled={busy} onClick={onClose}>
              <Icon name="x" />
            </button>
          )}
        </div>
        <div className="dialog__body">{children}</div>
        {footer && <div className="dialog__footer">{footer}</div>}
      </div>
    </dialog>
  );
}
