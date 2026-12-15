/**
 * 供应商后台的「账号安全」（M12-02，ADR 0111）：两步验证的状态、开启（绑定）、换手机、重新生成恢复码、关闭（只有不强制的供应商能关）。
 * 已填收款账户的供应商必须开启：没开的账号登录后先被引导去绑定（PortalSession），这里不能关闭。
 * 密钥原文和恢复码只在各自那一次应答里出现：只放在组件的内存状态里，离开页面就没了。文案在 lib/mfa-texts.ts。
 */
import { type FormEvent, type ReactNode, useState } from "react";
import { fetchMe } from "../api/client.ts";
import { type EnrollmentStart, type Factor, confirmFactorEnrollment, disableTenantMfa, regenerateFactorRecoveryCodes, startFactorEnrollment } from "../api/mfa.ts";
import { usePortalSession } from "../auth/PortalSession.tsx";
import { Alert } from "../components/Alert.tsx";
import { AppShell, Page } from "../components/AppShell.tsx";
import { Button } from "../components/Button.tsx";
import { Dialog } from "../components/Dialog.tsx";
import { CodeField, EnrollmentForm, RecoveryCodesBlock } from "../components/MfaParts.tsx";
import { Skeleton, StateBlock } from "../components/States.tsx";
import { StatusBadge } from "../components/StatusBadge.tsx";
import { TextField } from "../components/TextField.tsx";
import { useToast } from "../components/Toast.tsx";
import { formatLocalDateTime } from "../lib/master-display.ts";
import { codeProblem, mfaFailureText, recoveryCodeProblem } from "../lib/mfa-display.ts";
import { type MfaTextKey, mfaCopy } from "../lib/mfa-texts.ts";
import { useConsoleLang } from "../lib/console-lang-context.tsx";
import { useDocumentTitle } from "../lib/use-document-title.ts";
import { useLoad } from "../lib/use-load.ts";

export { TENANT_ACCOUNT_SECURITY_PATH } from "../lib/platform-paths.ts";

type Purpose = "rebind" | "codes" | "disable";
type Step = { kind: "idle" } | { kind: "confirm-identity"; purpose: Purpose } | { kind: "enroll"; started: EnrollmentStart; rebind: boolean } | { kind: "codes"; codes: string[]; at: Date };

const CONFIRM_TITLE = { rebind: "confirmTitleRebind", codes: "confirmTitleCodes", disable: "confirmTitleDisable" } as const;
const CONFIRM_BODY = { rebind: "confirmBodyRebind", codes: "confirmBodyCodes", disable: "confirmBodyDisable" } as const;

export function TenantAccountSecurityPage() {
  const { account, token, handleAuthFailure, reloadAccount } = usePortalSession();
  const lang = useConsoleLang();
  /** 文案按界面语言（M13-02） */
  const copy = (key: MfaTextKey, params: Readonly<Record<string, string | number>> = {}): string => mfaCopy(key, params, lang);
  useDocumentTitle(copy("docTitle"));
  const toast = useToast();
  const me = useLoad("tenant-account-security-me", (session) => fetchMe("tenant", session));
  const [step, setStep] = useState<Step>({ kind: "idle" });
  const [working, setWorking] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);
  const [useRecovery, setUseRecovery] = useState(false);
  const [code, setCode] = useState("");
  const [recovery, setRecovery] = useState("");
  const [attempted, setAttempted] = useState(false);
  const email = account.status === "ready" ? account.account.email : "";

  const close = (): void => {
    setStep({ kind: "idle" });
    setProblem(null);
    setCode("");
    setRecovery("");
    setAttempted(false);
    setUseRecovery(false);
  };
  const fail = (err: unknown): void => {
    if (handleAuthFailure(err)) return;
    setProblem(mfaFailureText(err, lang));
  };
  const run = async (action: () => Promise<void>): Promise<void> => {
    setWorking(true);
    setProblem(null);
    try {
      await action();
    } catch (err) {
      fail(err);
    } finally {
      setWorking(false);
    }
  };

  const enable = (): Promise<void> => run(async () => setStep({ kind: "enroll", started: await startFactorEnrollment("tenant", token, null), rebind: false }));

  const identityProblem = !attempted ? null : useRecovery ? recoveryCodeProblem(recovery, lang) : codeProblem(code, lang);
  const confirmIdentity = async (event: FormEvent): Promise<void> => {
    event.preventDefault();
    if (step.kind !== "confirm-identity" || working) return;
    setAttempted(true);
    if ((useRecovery ? recoveryCodeProblem(recovery, lang) : codeProblem(code, lang)) !== null) return;
    const factor: Factor = useRecovery ? { recovery_code: recovery.trim() } : { code };
    const purpose = step.purpose;
    await run(async () => {
      if (purpose === "rebind") setStep({ kind: "enroll", started: await startFactorEnrollment("tenant", token, factor), rebind: true });
      else if (purpose === "codes") {
        const result = await regenerateFactorRecoveryCodes("tenant", token, factor);
        setStep({ kind: "codes", codes: result.recovery_codes, at: new Date() });
        me.reload();
      } else {
        await disableTenantMfa(token, factor);
        close();
        toast(copy("toastDisabled"));
        me.reload();
        reloadAccount();
      }
      setCode("");
      setRecovery("");
      setAttempted(false);
    });
  };
  const confirmEnroll = (newCode: string, rebind: boolean): Promise<void> =>
    run(async () => {
      const result = await confirmFactorEnrollment("tenant", token, newCode);
      setStep({ kind: "codes", codes: result.recovery_codes, at: new Date() });
      toast(copy(rebind ? "toastRebind" : "toastEnabled"));
      me.reload();
      reloadAccount();
    });

  const factor = me.state.data?.second_factor ?? null;
  const shell = (content: ReactNode): ReactNode => (
    <AppShell pageName={copy("pageTitle")}>
      <Page title={copy("pageTitle")} width="form">
        {content}
      </Page>
    </AppShell>
  );
  if (factor === null || me.state.data === null) {
    return shell(
      me.state.status === "error" ? (
        <StateBlock
          title={copy("loadFailed")}
          description={copy("loadFailedHint")}
          action={
            <Button variant="secondary" onClick={me.reload}>
              {copy("retry")}
            </Button>
          }
        />
      ) : (
        <Skeleton lines={["long", "long"]} />
      ),
    );
  }

  const remaining = factor.recovery_codes_remaining ?? 0;
  let dialog: ReactNode = null;
  if (step.kind === "confirm-identity") {
    dialog = (
      <Dialog
        open
        size="form"
        title={copy(CONFIRM_TITLE[step.purpose])}
        busy={working}
        onClose={close}
        footer={
          <Button variant="text" onClick={close} disabled={working}>
            {copy("cancel")}
          </Button>
        }
      >
        <form className="form" noValidate onSubmit={(event) => void confirmIdentity(event)}>
          <div role="alert">{problem !== null && <Alert kind="danger">{problem}</Alert>}</div>
          <p>{copy(CONFIRM_BODY[step.purpose])}</p>
          {useRecovery ? (
            <TextField label={copy("recoveryLabel")} autoComplete="off" autoCapitalize="none" spellCheck={false} value={recovery} onChange={(event) => setRecovery(event.target.value)} errors={identityProblem ? [identityProblem] : []} />
          ) : (
            <CodeField value={code} onChange={setCode} errors={identityProblem ? [identityProblem] : []} disabled={working} hint={copy("codeHint")} />
          )}
          <p>
            <button type="button" className="link link--button" onClick={() => setUseRecovery(!useRecovery)}>
              {copy(useRecovery ? "useCode" : "useRecovery")}
            </button>
          </p>
          <div className="form__actions">
            <Button type="submit" variant="primary" loading={working} loadingText={copy("confirming")}>
              {copy("confirm")}
            </Button>
          </div>
        </form>
      </Dialog>
    );
  } else if (step.kind === "enroll") {
    const rebind = step.rebind;
    dialog = (
      <Dialog
        open
        size="form"
        title={copy(rebind ? "rebindTitle" : "enrollTitle")}
        busy={working}
        onClose={close}
        footer={
          <Button variant="text" onClick={close} disabled={working}>
            {copy("cancel")}
          </Button>
        }
      >
        <EnrollmentForm started={step.started} working={working} problem={problem} onConfirm={(value) => void confirmEnroll(value, rebind)} codeHint={copy("codeHint")} />
      </Dialog>
    );
  } else if (step.kind === "codes") {
    dialog = (
      <Dialog open size="form" title={copy("codesTitle")} sealed onClose={close}>
        <RecoveryCodesBlock email={email} codes={step.codes} issuedAt={step.at} onDone={close} doneLabel={copy("done")} fileTitle={copy("recoveryFileTitle")} />
      </Dialog>
    );
  }

  return shell(
    <>
      <section className="card" aria-labelledby="mfa-title">
        <h2 className="card__title" id="mfa-title">
          {copy("cardTitle")}
        </h2>
        <p className="page-intro">{copy(factor.required ? "introRequired" : "introOptional")}</p>
        {!factor.enrolled && problem !== null && step.kind === "idle" && (
          <div role="alert">
            <Alert kind="danger">{problem}</Alert>
          </div>
        )}
        <dl className="details">
          <div>
            <dt>{copy("statusLabel")}</dt>
            <dd>{factor.enrolled ? <StatusBadge tone="success" label={copy("statusOn")} /> : <StatusBadge tone="neutral" label={copy("statusOff")} />}</dd>
          </div>
          {factor.enrolled && (
            <>
              <div>
                <dt>{copy("enabledAtLabel")}</dt>
                <dd>{factor.enabled_at ? formatLocalDateTime(factor.enabled_at) : "—"}</dd>
              </div>
              <div>
                <dt>{copy("remainingLabel")}</dt>
                <dd>{copy("remainingValue", { n: remaining })}</dd>
              </div>
            </>
          )}
        </dl>
        {factor.enrolled && remaining <= 3 && <Alert kind="warning">{remaining === 0 ? copy("noCodes") : copy("lowCodes", { n: remaining })}</Alert>}
        <div className="card__actions">
          {!factor.enrolled ? (
            <Button variant="primary" loading={working && step.kind === "idle"} onClick={() => void enable()}>
              {copy("enable")}
            </Button>
          ) : (
            <>
              <Button variant="secondary" onClick={() => setStep({ kind: "confirm-identity", purpose: "rebind" })}>
                {copy("rebind")}
              </Button>
              <Button variant="secondary" onClick={() => setStep({ kind: "confirm-identity", purpose: "codes" })}>
                {copy("regenerate")}
              </Button>
              {!factor.required && (
                <Button variant="secondary" className="button--danger-text" onClick={() => setStep({ kind: "confirm-identity", purpose: "disable" })}>
                  {copy("disable")}
                </Button>
              )}
            </>
          )}
        </div>
        {factor.enrolled && <p className="field__hint">{copy("lostHelp")}</p>}
      </section>
      {dialog}
    </>,
  );
}
