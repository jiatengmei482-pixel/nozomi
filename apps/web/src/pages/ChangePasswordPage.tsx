/**
 * 修改自己的密码：要输入当前密码；成功后这个账号在其他设备上的登录全部退出，当前这次登录保留。
 *
 * 账号正在用临时密码时（ADR 0013）这是唯一能用的页面：顶部说明原因，「当前密码」改叫「临时密码」，
 * 改完直接进首页，不用重新登录。
 * 供应商账号开启了两步验证时（ADR 0111）还要输入一次验证器上的动态码。
 */
import { type ClipboardEvent, type FormEvent, useRef, useState } from "react";
import { useNavigate } from "react-router";
import { ApiError, changePassword } from "../api/client.ts";
import { usePortalSession } from "../auth/PortalSession.tsx";
import { Alert, AlertSlot, type Notice } from "../components/Alert.tsx";
import { useToast } from "../components/Toast.tsx";
import { AppShell, Page } from "../components/AppShell.tsx";
import { Button } from "../components/Button.tsx";
import { StateBlock } from "../components/States.tsx";
import { PasswordField } from "../components/TextField.tsx";
import { CodeField } from "../components/MfaParts.tsx";
import { codeProblem, mfaFailureText } from "../lib/mfa-display.ts";
import { mfaCopy } from "../lib/mfa-texts.ts";
import { failureText, weakPasswordMessages } from "../lib/failure.ts";
import { useDocumentTitle } from "../lib/use-document-title.ts";
import { usePressGuard } from "../lib/use-press-guard.ts";
import { passwordRulesHint, validateNewPassword, validatePasswordConfirmation } from "../lib/validation.ts";
import { useConsoleLang } from "../lib/console-lang-context.tsx";
import { zhEn } from "../lib/console-lang.ts";
import { tenantConsoleCopy } from "../lib/tenant-console-texts.ts";

export function ChangePasswordPage() {
  const { portal, token, account, reloadAccount, mustChangePassword, passwordChanged, handleAuthFailure } = usePortalSession();
  const navigate = useNavigate();
  const lang = useConsoleLang();
  const t = (zh: string, en: string): string => zhEn(lang, zh, en);
  /** 「当前密码」这一项在两种情形下的叫法 */
  const currentName = mustChangePassword ? t("临时密码", "Temporary password") : t("当前密码", "Current password");
  const pageTitle = mustChangePassword ? t("设置新密码", "Set a new password") : t("修改密码", "Change password");
  useDocumentTitle(`${pageTitle} · NOZOMI ${portal.key === "tenant" ? tenantConsoleCopy("portalName", lang) : portal.name}`);
  const toast = useToast();
  const email = account.status === "ready" ? account.account.email : "";

  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [currentChecked, setCurrentChecked] = useState(false);
  const [nextChecked, setNextChecked] = useState(false);
  const [confirmationChecked, setConfirmationChecked] = useState(false);
  const [currentRejected, setCurrentRejected] = useState<string | null>(null);
  const [nextRejected, setNextRejected] = useState<string[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [notice, setNotice] = useState<Notice | null>(null);
  // 供应商账号开启了两步验证：改密码要多输一次动态码（ADR 0111）
  const needsCode = account.status === "ready" && account.account.mfaEnrolled === true;
  const [code, setCode] = useState("");
  const [codeErrors, setCodeErrors] = useState<string[]>([]);

  const guard = usePressGuard();
  const currentRef = useRef<HTMLInputElement>(null);
  const nextRef = useRef<HTMLInputElement>(null);
  const confirmationRef = useRef<HTMLInputElement>(null);

  const currentError = currentRejected ?? (currentChecked && current === "" ? t(`请输入${currentName}`, `Enter your ${currentName.toLowerCase()}`) : null);
  const nextErrors = nextRejected.length > 0 ? nextRejected : nextChecked ? validateNewPassword(next, email, lang) : [];
  const confirmationError = confirmationChecked ? validatePasswordConfirmation(next, confirmation, lang) : null;

  const onSubmit = async (event: FormEvent<HTMLFormElement>): Promise<void> => {
    event.preventDefault();
    if (submitting) return;
    setCurrentChecked(true);
    setNextChecked(true);
    setConfirmationChecked(true);
    setCurrentRejected(null);
    setNextRejected([]);
    if (current === "") {
      currentRef.current?.focus();
      return;
    }
    if (validateNewPassword(next, email, lang).length > 0) {
      nextRef.current?.focus();
      return;
    }
    if (validatePasswordConfirmation(next, confirmation, lang) !== null) {
      confirmationRef.current?.focus();
      return;
    }
    const codeIssue = needsCode ? codeProblem(code, lang) : null;
    setCodeErrors(codeIssue === null ? [] : [codeIssue]);
    if (codeIssue !== null) return;
    setNotice(null);
    setSubmitting(true);
    try {
      await changePassword(portal.key, token, { current_password: current, new_password: next, ...(needsCode ? { code } : {}) });
      setCode("");
      if (mustChangePassword) {
        passwordChanged();
        toast(t("新密码已生效，临时密码已作废。", "Your new password is active. The temporary password no longer works."));
        void navigate(portal.paths.home, { replace: true });
        return;
      }
      setCurrent("");
      setNext("");
      setConfirmation("");
      setCurrentChecked(false);
      setNextChecked(false);
      setConfirmationChecked(false);
      setNotice({ kind: "success", text: t("密码已修改。这个账号在其他设备上的登录已全部退出。", "Password changed. This account has been signed out on all other devices.") });
    } catch (err) {
      if (handleAuthFailure(err)) return;
      if (err instanceof ApiError && (err.code === "MFA_CODE_INVALID" || err.code === "MFA_CODE_REUSED" || err.code === "MFA_CODE_REQUIRED")) {
        setCodeErrors([mfaFailureText(err, lang)]);
        setCode("");
        if (err.code === "MFA_CODE_REQUIRED") reloadAccount();
      } else if (err instanceof ApiError && err.code === "CURRENT_PASSWORD_INCORRECT") {
        setCurrentRejected(t(`${currentName}不正确，请重新输入`, `The ${currentName.toLowerCase()} is incorrect. Please try again.`));
        currentRef.current?.focus();
        currentRef.current?.select();
      } else if (err instanceof ApiError && err.code === "PASSWORD_UNCHANGED") {
        setNextRejected([t(`新密码不能和${currentName}相同`, `The new password must be different from the ${currentName.toLowerCase()}.`)]);
        nextRef.current?.focus();
      } else if (err instanceof ApiError && err.code === "WEAK_PASSWORD") {
        const messages = weakPasswordMessages(err, lang);
        setNextRejected(messages.length > 0 ? messages : [t("密码不符合要求，请换一个再试。", "This password does not meet the requirements. Try another one.")]);
        nextRef.current?.focus();
      } else {
        setNotice({ kind: "danger", text: failureText(err, "修改密码", lang) });
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AppShell pageName={pageTitle}>
      <Page title={pageTitle} width={mustChangePassword ? "centered" : "form"}>
        {mustChangePassword && (
          <div role="alert">
            <Alert kind="warning">{t("你正在使用临时密码，请先设置新密码。设置完成前不能使用其他功能。", "You are using a temporary password. Set a new password first; other features are unavailable until you do.")}</Alert>
          </div>
        )}
        {account.status === "error" && (
          <section className="card">
            <StateBlock
              title={t("加载失败", "Could not load")}
              description={t("请检查网络后重试。", "Check your network and try again.")}
              action={
                <Button variant="secondary" onClick={reloadAccount}>
                  {t("重试", "Try again")}
                </Button>
              }
            />
          </section>
        )}
        <form className="card form" noValidate onSubmit={(event) => void onSubmit(event)}>
          <AlertSlot notice={notice} />
          <input className="visually-hidden" type="email" name="email" autoComplete="username" value={email} readOnly tabIndex={-1} aria-hidden="true" />
          <PasswordField
            ref={currentRef}
            label={currentName}
            {...(mustChangePassword
              ? {
                  hint: t("就是别人交给你的那串临时密码，区分大小写，中间的连字符也要输入。", "The temporary password you were given. It is case-sensitive; include the hyphens."),
                  onPaste: (event: ClipboardEvent<HTMLInputElement>) => {
                    // 从聊天软件里复制来的临时密码常带着首尾的空格或换行
                    event.preventDefault();
                    setCurrent(event.clipboardData.getData("text").trim());
                    setCurrentRejected(null);
                  },
                }
              : {})}
            name="current-password"
            autoComplete="current-password"
            required
            readOnly={submitting}
              value={current}
            onChange={(event) => {
              setCurrent(event.target.value);
              setCurrentRejected(null);
            }}
            onBlur={() => {
            if (!guard.isPressing()) setCurrentChecked(true);
          }}
            errors={currentError ? [currentError] : []}
          />
          <PasswordField
            ref={nextRef}
            label={t("新密码", "New password")}
            name="new-password"
            autoComplete="new-password"
            required
            readOnly={submitting}
              value={next}
            onChange={(event) => {
              setNext(event.target.value);
              setNextRejected([]);
            }}
            onBlur={() => {
            if (!guard.isPressing()) setNextChecked(true);
          }}
            errors={nextErrors}
            hint={passwordRulesHint(lang)}
          />
          <PasswordField
            ref={confirmationRef}
            label={t("再输入一次新密码", "Confirm new password")}
            name="confirm-password"
            autoComplete="new-password"
            required
            readOnly={submitting}
              value={confirmation}
            onChange={(event) => setConfirmation(event.target.value)}
            onBlur={() => {
            if (!guard.isPressing()) setConfirmationChecked(true);
          }}
            errors={confirmationError ? [confirmationError] : []}
          />
          {needsCode && <CodeField label={mfaCopy("stepUpLabel", {}, lang)} value={code} onChange={setCode} errors={codeErrors} disabled={submitting} hint={mfaCopy("passwordStepUpHint", {}, lang)} />}
          <div className="form__actions form__actions--end">
            <Button type="submit" variant="primary" onPointerDown={guard.onPointerDown} loading={submitting} loadingText={t("保存中…", "Saving…")}>
              {t("保存新密码", "Save new password")}
            </Button>
          </div>
        </form>
      </Page>
    </AppShell>
  );
}
