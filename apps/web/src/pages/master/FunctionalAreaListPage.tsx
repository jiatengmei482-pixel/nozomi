/**
 * 运营后台「主数据 → 功能区域」列表（M12-08）：名称、类型、顶点数、状态、最近修改；按状态、类型、名称筛。
 * 看要 `master_data.read`，新建按钮只给有 `master_data.manage` 的人。
 */
import { FUNCTIONAL_AREA_KINDS, FUNCTIONAL_AREA_KIND_TEXTS, type FunctionalAreaKind, isFunctionalAreaKind } from "@nozomi/domain";
import type { ReactNode } from "react";
import { Link, useSearchParams } from "react-router";
import { type FunctionalArea, listFunctionalAreas } from "../../api/functional-areas.ts";
import { usePortalSession } from "../../auth/PortalSession.tsx";
import { Alert } from "../../components/Alert.tsx";
import { AppShell, Page } from "../../components/AppShell.tsx";
import { LinkButton } from "../../components/Button.tsx";
import { type Column, DataTable, type TableState } from "../../components/DataTable.tsx";
import { FilterBar, SearchBox } from "../../components/FilterBar.tsx";
import { SelectField } from "../../components/FormFields.tsx";
import { StateBlock } from "../../components/States.tsx";
import { StatusBadge } from "../../components/StatusBadge.tsx";
import { functionalAreaText as t } from "../../lib/functional-area-texts.ts";
import { FUNCTIONAL_AREA_NEW_PATH, functionalAreaEditPath } from "../../lib/master-paths.ts";
import { formatLocalDateTime } from "../../lib/master-display.ts";
import { useDocumentTitle } from "../../lib/use-document-title.ts";
import { useLoad } from "../../lib/use-load.ts";
import { usePlatformCan } from "../../lib/use-master-access.ts";

type StatusFilter = "all" | "active" | "disabled";
const STATUS_FILTERS: readonly StatusFilter[] = ["all", "active", "disabled"];

export function FunctionalAreaListPage() {
  const { portal, account } = usePortalSession();
  useDocumentTitle(`${t("title")} · NOZOMI ${portal.name}`);
  const canRead = usePlatformCan("master_data.read");
  const canManage = usePlatformCan("master_data.manage");
  const [params, setParams] = useSearchParams();
  const statusParam = params.get("status");
  const status: StatusFilter = STATUS_FILTERS.includes(statusParam as StatusFilter) ? (statusParam as StatusFilter) : "all";
  const kindParam = params.get("kind");
  const kind: FunctionalAreaKind | "" = isFunctionalAreaKind(kindParam) ? kindParam : "";
  const q = params.get("q") ?? "";
  const setParam = (name: string, value: string): void => {
    const next = new URLSearchParams(params);
    if (value === "" || (name === "status" && value === "all")) next.delete(name);
    else next.set(name, value);
    setParams(next, { replace: true });
  };
  const { state, reload } = useLoad(`functional-areas:${status}:${kind}:${q}`, canRead ? (token) => listFunctionalAreas(token, { status, ...(kind === "" ? {} : { kind }), ...(q.trim() === "" ? {} : { q: q.trim() }) }) : null);

  const shell = (content: ReactNode): ReactNode => (
    <AppShell pageName={t("title")} trail={[{ label: t("masterTrail") }]}>
      <Page title={t("title")} action={canManage ? <LinkButton variant="primary" to={FUNCTIONAL_AREA_NEW_PATH}>{t("newButton")}</LinkButton> : undefined}>
        {content}
      </Page>
    </AppShell>
  );
  if (account.status === "ready" && !canRead) return shell(<StateBlock tone="neutral" title={t("noPermissionTitle")} description={t("noPermissionDescription")} />);

  const columns: Column<FunctionalArea>[] = [
    { key: "name", header: t("colName"), wrap: true, cell: (row) => <Link className="link" to={functionalAreaEditPath(row.id)}>{row.name}</Link> },
    { key: "kind", header: t("colKind"), cell: (row) => FUNCTIONAL_AREA_KIND_TEXTS[row.kind] },
    { key: "points", header: t("colPoints"), align: "end", cell: (row) => t("points", { count: Math.max(0, (row.geometry.coordinates[0]?.length ?? 1) - 1) }) },
    { key: "status", header: t("colStatus"), cell: (row) => <StatusBadge tone={row.status === "active" ? "success" : "neutral"} label={row.status === "active" ? t("statusActive") : t("statusDisabled")} /> },
    { key: "updated", header: t("colUpdated"), cardLabel: true, cell: (row) => `${formatLocalDateTime(row.updated_at)} · ${row.updated_by.name}` },
  ];
  const tableState: TableState = state.status === "ready" ? "ready" : state.status === "forbidden" ? "forbidden" : state.status === "loading" ? "loading" : "error";
  const filtered = status !== "all" || kind !== "" || q !== "";

  return shell(
    <>
      <p className="page-intro">{t("intro")}</p>
      <FilterBar search={<SearchBox label={t("searchLabel")} value={q} onSearch={(value) => setParam("q", value)} />} paramNames={["status", "kind"]} active={filtered} onClear={() => setParams(new URLSearchParams(), { replace: true })}>
        <SelectField inline label={t("filterStatus")} value={status} options={STATUS_FILTERS.map((value) => ({ value, label: value === "all" ? t("filterAll") : value === "active" ? t("statusActive") : t("statusDisabled") }))} onChange={(value) => setParam("status", value)} />
        <SelectField inline label={t("filterKind")} value={kind} placeholder={t("filterAll")} options={FUNCTIONAL_AREA_KINDS.map((value) => ({ value, label: FUNCTIONAL_AREA_KIND_TEXTS[value] }))} onChange={(value) => setParam("kind", value)} />
      </FilterBar>
      {state.data?.truncated && <Alert kind="warning">{t("truncated")}</Alert>}
      <div className="card-table">
        <DataTable
          label={t("title")}
          columns={columns}
          rows={state.data?.items ?? []}
          rowKey={(row) => row.id}
          state={tableState}
          refreshing={state.status === "loading" && state.data !== null}
          onRetry={reload}
          empty={<StateBlock tone="neutral" title={filtered ? t("noMatchTitle") : t("emptyTitle")} description={filtered ? t("noMatchDescription") : t("emptyDescription")} />}
        />
      </div>
    </>,
  );
}

