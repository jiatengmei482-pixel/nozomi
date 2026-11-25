/**
 * 运营后台供应商详情的「账号与两步验证」（M12-02，ADR 0111）：这家供应商的每个账号是否开启了两步验证、这家是否强制（已填收款账户），
 * 以及「重置两步验证」（`tenant.edit` 发起，另一位有 `tenant.approve` 的同事在「待审核」里批准）。文案在 lib/mfa-texts.ts。
 */
import { useState } from "react";
import { type TenantAccountMfa, listTenantAccounts, requestTenantAccountMfaReset } from "../../api/platform-security.ts";
import type { Tenant } from "../../api/types.ts";
import { usePortalSession } from "../../auth/PortalSession.tsx";
import { Alert } from "../../components/Alert.tsx";
import { Button } from "../../components/Button.tsx";
import { type Column, DataTable } from "../../components/DataTable.tsx";
import { Dialog } from "../../components/Dialog.tsx";
import { StateBlock } from "../../components/States.tsx";
import { StatusBadge } from "../../components/StatusBadge.tsx";
import { TextAreaField } from "../../components/TextAreaField.tsx";
import { useToast } from "../../components/Toast.tsx";
import { failureText } from "../../lib/failure.ts";
import { formatLocalDateTime } from "../../lib/master-display.ts";
import { mfaCopy } from "../../lib/mfa-texts.ts";
import { ACCOUNT_STATUS_BADGES } from "../../lib/platform-display.ts";
import { roleName } from "../../lib/portal.ts";
import { useLoad } from "../../lib/use-load.ts";
import { usePlatformCan } from "../../lib/use-master-access.ts";
import { tableStateOf } from "./order-center-parts.tsx";

function ResetDialog({ tenant, account, onClose }: { tenant: Tenant; account: TenantAccountMfa; onClose(): void }) {
  const { token, handleAuthFailure } = usePortalSession();
  const toast = useToast();
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);
  const submit = async (): Promise<void> => {
    setBusy(true);
    setProblem(null);
    try {
      await requestTenantAccountMfaReset(token, tenant.id, account.id, note.trim());
      toast(mfaCopy("resetRequested"));
      onClose();
    } catch (err) {
      if (!handleAuthFailure(err)) setProblem(failureText(err, mfaCopy("resetSubmit")));
    } finally {
      setBusy(false);
    }
  };
  return (
    <Dialog
      open
      size="form"
      title={mfaCopy("resetTitle", { name: account.name })}
      busy={busy}
      onClose={onClose}
      footer={
        <>
          <Button variant="text" disabled={busy} onClick={onClose}>
            {mfaCopy("cancel")}
          </Button>
          <Button variant="primary" loading={busy} loadingText={mfaCopy("resetSubmitting")} onClick={() => void submit()}>
            {mfaCopy("resetSubmit")}
          </Button>
        </>
      }
    >
      <div role="alert">{problem !== null && <Alert kind="danger">{problem}</Alert>}</div>
      <p>{mfaCopy("resetBody")}</p>
      <TextAreaField label={mfaCopy("resetNote")} maxLength={500} value={note} onChange={(event) => setNote(event.target.value)} />
    </Dialog>
  );
}

export function TenantAccountsMfaSection({ tenant }: { tenant: Tenant }) {
  const canEdit = usePlatformCan("tenant.edit");
  const loaded = useLoad(`platform-tenant-accounts:${tenant.id}`, (token) => listTenantAccounts(token, tenant.id));
  const [resetting, setResetting] = useState<TenantAccountMfa | null>(null);
  const data = loaded.state.data;
  const columns: Column<TenantAccountMfa>[] = [
    { key: "name", header: mfaCopy("colName"), wrap: true, cell: (row) => row.name },
    { key: "email", header: mfaCopy("colEmail"), wrap: true, cardLabel: true, cell: (row) => row.email },
    { key: "role", header: mfaCopy("colRole"), cardLabel: true, cell: (row) => roleName("tenant", row.role) ?? row.role },
    { key: "status", header: mfaCopy("colStatus"), cardLabel: true, cell: (row) => <StatusBadge {...ACCOUNT_STATUS_BADGES[row.status]} /> },
    {
      key: "mfa",
      header: mfaCopy("colMfa"),
      wrap: true,
      cardLabel: true,
      cell: (row) =>
        row.mfa_enabled ? (
          <span>
            <StatusBadge tone="success" label={mfaCopy("statusOn")} />{" "}
            {row.mfa_enabled_at !== null && <span className="field__hint">{mfaCopy("mfaSince", { date: formatLocalDateTime(row.mfa_enabled_at), n: row.recovery_codes_remaining ?? 0 })}</span>}
          </span>
        ) : (
          <StatusBadge tone={data?.mfa_required === true ? "warning" : "neutral"} label={mfaCopy("statusOff")} />
        ),
    },
    ...(canEdit
      ? [
          {
            key: "actions",
            header: mfaCopy("colActions"),
            cell: (row: TenantAccountMfa) =>
              row.mfa_enabled ? (
                <Button variant="text" onClick={() => setResetting(row)}>
                  {mfaCopy("resetButton")}
                </Button>
              ) : (
                "—"
              ),
          } satisfies Column<TenantAccountMfa>,
        ]
      : []),
  ];
  return (
    <section className="card" aria-labelledby="tenant-accounts-mfa-title">
      <h2 className="card__title" id="tenant-accounts-mfa-title">
        {mfaCopy("accountsTitle")}
      </h2>
      {data !== null && <p>{mfaCopy(data.mfa_required ? "accountsRequired" : "accountsOptional")}</p>}
      <div className="card-table">
        <DataTable label={mfaCopy("accountsTitle")} columns={columns} rows={data?.items ?? []} rowKey={(row) => row.id} state={tableStateOf(loaded.state.status, data !== null)} onRetry={loaded.reload} empty={<StateBlock tone="neutral" title={mfaCopy("accountsEmpty")} />} />
      </div>
      {resetting !== null && (
        <ResetDialog
          tenant={tenant}
          account={resetting}
          onClose={() => {
            setResetting(null);
            loaded.reload();
          }}
        />
      )}
    </section>
  );
}
