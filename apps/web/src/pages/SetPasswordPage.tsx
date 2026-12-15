/**
 * 凭一次性令牌给自己的账号设置密码：接受邀请、凭重置令牌重设密码共用这一页
 * （docs/design/pages/login.md 第 3 节）。
 *
 * 令牌放在网址的 # 后面（/accept-invite#token=…）：# 后面的内容不会发给服务器，
 * 不进访问日志，也不会随 Referer 带出去。
 *
 * 进页面先调「只核对令牌、不消费」的接口（auth/check-invite、auth/check-reset-token）：
 * 已用过、已作废、已过期的链接直接显示「已失效」，不显示表单；核对时网络不通显示「加载失败」和「重试」。
 * 这个接口不返回邮箱，所以页面上不显示是哪个账号。页面开着期间链接失效的，提交时照样换成「已失效」。
 */
import { type FormEvent, useEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router";
import { ApiError, acceptInvite, checkInvite, checkResetToken, resetPassword } from "../api/client.ts";
import type { LoginLocationState } from "../auth/PortalSession.tsx";
import { AlertSlot, type Notice } from "../components/Alert.tsx";
import { AuthLayout } from "../components/AuthLayout.tsx";
import { Button, LinkButton } from "../components/Button.tsx";
import { Skeleton, StateBlock } from "../components/States.tsx";
import { PasswordField } from "../components/TextField.tsx";
import { failureText, weakPasswordMessages } from "../lib/failure.ts";
import { PORTALS, type Portal } from "../lib/portal.ts";
import { useDocumentTitle } from "../lib/use-document-title.ts";
import { usePressGuard } from "../lib/use-press-guard.ts";
import { passwordRulesHint, validateNewPassword, validatePasswordConfirmation } from "../lib/validation.ts";
import { useConsoleLang } from "../lib/console-lang-context.tsx";
import { zhEn } from "../lib/console-lang.ts";

export type SetPasswordKind = "invite" | "reset";

const COPY = {
  invite: {
    title: "设置密码",
    intro: "为你的账号设置登录密码。设置后用收到邀请的邮箱登录。",
    submit: "设置密码并继续",
    invalidTitle: "邀请链接已失效",
    invalidDescription: "链接可能已过期或已经使用过。请联系邀请你的管理员重新发送。",
    invalidCode: "INVITE_INVALID",
    reason: "password-set",
  },
  reset: {
    title: "重设密码",
    intro: "为你的账号设置一个新密码。设置后，这个账号在所有设备上的登录都会退出。",
    submit: "设置新密码并继续",
    invalidTitle: "重置链接已失效",
    invalidDescription: "链接可能已过期或已经使用过。请联系管理员重新发送。",
    invalidCode: "RESET_TOKEN_INVALID",
    reason: "password-reset",
  },
} as const;

/** 英文（供应商后台选 English 时，M13-02） */
const COPY_EN = {
  invite: {
    title: "Set your password",
    intro: "Set a sign-in password for your account. Then sign in with the email address that received the invitation.",
    submit: "Set password and continue",
    invalidTitle: "This invitation link is no longer valid",
    invalidDescription: "The link may have expired or already been used. Ask the administrator who invited you to send a new one.",
  },
  reset: {
    title: "Reset your password",
    intro: "Set a new password for your account. After that, the account is signed out on all devices.",
    submit: "Set new password and continue",
    invalidTitle: "This reset link is no longer valid",
    invalidDescription: "The link may have expired or already been used. Ask your administrator to send a new one.",
  },
} as const;

/** 后端接受的令牌长度上限；超过的一定不是我们发出的令牌。 */
const TOKEN_MAX_LENGTH = 200;

export function tokenFromHash(hash: string): string | null {
  const token = new URLSearchParams(hash.replace(/^#/, "")).get("token");
  return token !== null && token !== "" && token.length <= TOKEN_MAX_LENGTH ? token : null;
}

/** 打开页面时核对链接的结果。 */
type LinkCheck = "checking" | "valid" | "invalid" | "failed";

export function SetPasswordPage({ portal, kind }: { portal: Portal; kind: SetPasswordKind }) {
  const config = PORTALS[portal];
  const lang = useConsoleLang();
  const t = (zh: string, en: string): string => zhEn(lang, zh, en);
  const copy = lang === "en" ? { ...COPY[kind], ...COPY_EN[kind] } : COPY[kind];
  const layout = portal === "tenant";
  useDocumentTitle(`${copy.title} · NOZOMI`);
  const navigate = useNavigate();
  const token = tokenFromHash(useLocation().hash);

  const [password, setPassword] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [passwordChecked, setPasswordChecked] = useState(false);
  const [confirmationChecked, setConfirmationChecked] = useState(false);
  const [serverIssues, setServerIssues] = useState<string[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [notice, setNotice] = useState<Notice | null>(null);
  const [rejected, setRejected] = useState(false);
  const [check, setCheck] = useState<LinkCheck>("checking");
  const [checkAttempt, setCheckAttempt] = useState(0);

  const guard = usePressGuard();
  const passwordRef = useRef<HTMLInputElement>(null);
  const confirmationRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (token === null) return;
    let current = true;
    setCheck("checking");
    (kind === "invite" ? checkInvite(portal, token) : checkResetToken(portal, token)).then(
      () => {
        if (current) setCheck("valid");
      },
      (err: unknown) => {
        if (!current) return;
        setCheck(err instanceof ApiError && err.code === copy.invalidCode ? "invalid" : "failed");
      },
    );
    return () => {
      current = false;
    };
  }, [portal, kind, token, copy.invalidCode, checkAttempt]);

  if (token === null || rejected || check === "invalid") {
    return (
      <AuthLayout langSwitcher={layout}>
        <StateBlock
          headingLevel="h1"
          title={copy.invalidTitle}
          description={copy.invalidDescription}
          action={
            <LinkButton to={config.paths.login} variant="secondary" size="lg">
              {t("去登录", "Go to sign in")}
            </LinkButton>
          }
        />
      </AuthLayout>
    );
  }

  if (check === "checking") {
    return (
      <AuthLayout langSwitcher={layout}>
        <Skeleton lines={["medium", "control", "control"]} label={t("正在核对链接", "Checking the link")} />
      </AuthLayout>
    );
  }

  if (check === "failed") {
    return (
      <AuthLayout langSwitcher={layout}>
        <StateBlock
          headingLevel="h1"
          title={t("加载失败", "Could not load")}
          description={t("请检查网络后重试。", "Check your network and try again.")}
          action={
            <Button variant="secondary" size="lg" onClick={() => setCheckAttempt((attempt) => attempt + 1)}>
              {t("重试", "Try again")}
            </Button>
          }
        />
      </AuthLayout>
    );
  }

  const passwordErrors = serverIssues.length > 0 ? serverIssues : passwordChecked ? validateNewPassword(password, "", lang) : [];
  const confirmationError = confirmationChecked ? validatePasswordConfirmation(password, confirmation, lang) : null;

  const onSubmit = async (event: FormEvent<HTMLFormElement>): Promise<void> => {
    event.preventDefault();
    if (submitting) return;
    setPasswordChecked(true);
    setConfirmationChecked(true);
    setServerIssues([]);
    if (validateNewPassword(password, "", lang).length > 0) {
      passwordRef.current?.focus();
      return;
    }
    if (validatePasswordConfirmation(password, confirmation, lang) !== null) {
      confirmationRef.current?.focus();
      return;
    }
    setNotice(null);
    setSubmitting(true);
    try {
      const request = { token, password };
      const { user } = kind === "invite" ? await acceptInvite(portal, request) : await resetPassword(portal, request);
      const state: LoginLocationState = { reason: copy.reason, email: user.email };
      void navigate(config.paths.login, { replace: true, state });
      return;
    } catch (err) {
      setSubmitting(false);
      if (err instanceof ApiError && err.code === copy.invalidCode) {
        setRejected(true);
      } else if (err instanceof ApiError && err.code === "WEAK_PASSWORD") {
        const messages = weakPasswordMessages(err, lang);
        setServerIssues(messages.length > 0 ? messages : [t("密码不符合要求，请换一个再试。", "This password does not meet the requirements. Try another one.")]);
        passwordRef.current?.focus();
      } else {
        setNotice({ kind: "danger", text: failureText(err, "设置密码", lang) });
      }
    }
  };

  return (
    <AuthLayout langSwitcher={layout}>
      <h1 className="auth-card__title">{copy.title}</h1>
      <form className="form" noValidate onSubmit={(event) => void onSubmit(event)}>
        <p className="auth-card__intro">{copy.intro}</p>
        <AlertSlot notice={notice} />
        <PasswordField
          ref={passwordRef}
          label={t("新密码", "New password")}
          size="lg"
          name="new-password"
          autoComplete="new-password"
          required
          readOnly={submitting}
          value={password}
          onChange={(event) => {
            setPassword(event.target.value);
            setServerIssues([]);
          }}
          onBlur={() => {
            if (!guard.isPressing()) setPasswordChecked(true);
          }}
          errors={passwordErrors}
          hint={passwordRulesHint(lang)}
        />
        <PasswordField
          ref={confirmationRef}
          label={t("再输入一次", "Confirm new password")}
          size="lg"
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
        <div className="form__actions">
          <Button type="submit" variant="primary" onPointerDown={guard.onPointerDown} size="lg" block loading={submitting} loadingText={t("正在设置…", "Saving…")}>
            {copy.submit}
          </Button>
        </div>
      </form>
    </AuthLayout>
  );
}
