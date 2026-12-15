/**
 * 供应商后台「企业资质」（M4-01，ADR 0028）：入驻进度、企业信息、按清单逐项上传和换证、提交审核、合同、状态记录、提醒。
 * 改资料、上传、提交只归管理员（`company.manage`）；财务、只读能看。已清退的只能看。
 * 上传分两步：先把文件传上去（拿到文件编号），再提交资质（类型、到期日）。文件只认 PDF、JPEG、PNG，最大 10 MB；页面先查一遍，服务器按字节再查。
 */
import { useConsoleLang } from "../../lib/console-lang-context.tsx";
import { zhEn } from "../../lib/console-lang.ts";
import { type FormEvent, type ReactNode, useState } from "react";
import { Link } from "react-router";
import { ApiError } from "../../api/client.ts";
import {
  type CompanyOverview,
  type DocumentRequirement,
  type DocumentType,
  type ProfileInput,
  type TenantNotice,
  type TenantStatusEvent,
  downloadOwnFile,
  getOwnCompany,
  listOwnNotices,
  listOwnStatusEvents,
  putOwnProfile,
  submitForReview,
  submitOwnDocument,
  uploadOwnFile,
} from "../../api/onboarding.ts";
import { usePortalSession } from "../../auth/PortalSession.tsx";
import { Alert } from "../../components/Alert.tsx";
import { AppShell, Page } from "../../components/AppShell.tsx";
import { Button } from "../../components/Button.tsx";
import { Dialog } from "../../components/Dialog.tsx";
import { FieldErrors } from "../../components/FormFields.tsx";
import { Skeleton, StateBlock } from "../../components/States.tsx";
import { StatusBadge, tenantStatusBadge } from "../../components/StatusBadge.tsx";
import { TextField } from "../../components/TextField.tsx";
import { useToast } from "../../components/Toast.tsx";
import { saveFile } from "../../lib/download.ts";
import { failureText } from "../../lib/failure.ts";
import { formatLocalDateTime } from "../../lib/master-display.ts";
import { ACCEPTED_FILE_TYPES, MAX_FILE_BYTES, documentTypeName, fileSizeText, requirementBadge, issueText, noticeText, progressHint, requirementExpiryText, standingNotice } from "../../lib/onboarding-display.ts";
import { useDocumentTitle } from "../../lib/use-document-title.ts";
import { useLoad } from "../../lib/use-load.ts";
import { useTenantCan } from "../../lib/use-master-access.ts";
import { StatusEventsTable } from "../platform/TenantOnboardingSections.tsx";

export const COMPANY_PATH = "/company";

const EMPTY_PROFILE: ProfileInput = { country_code: null, legal_name: null, registration_no: null, address: null, contact_name: null, contact_phone: null, contact_email: null };
const PROFILE_FIELDS: readonly { key: keyof ProfileInput; label: string; hint?: string; type?: string }[] = [
  { key: "country_code", label: "所在国家（两位代码）", hint: "如 JP、KR。决定要交哪些资质。" },
  { key: "legal_name", label: "法定名称", hint: "和营业执照、登记簿上的一致。" },
  { key: "registration_no", label: "登记号 / 统一社会信用代码" },
  { key: "address", label: "地址" },
  { key: "contact_name", label: "联系人" },
  { key: "contact_phone", label: "联系电话", hint: "带国家码，如 +81 3-1234-5678。", type: "tel" },
  { key: "contact_email", label: "联系邮箱", type: "email" },
];
const PROFILE_FIELDS_EN: typeof PROFILE_FIELDS = [
  { key: "country_code", label: "Country (2-letter code)", hint: "e.g. JP, KR. Decides which documents you need to submit." },
  { key: "legal_name", label: "Legal name", hint: "Same as on your business license or company register." },
  { key: "registration_no", label: "Registration number / unified social credit code" },
  { key: "address", label: "Address" },
  { key: "contact_name", label: "Contact person" },
  { key: "contact_phone", label: "Contact phone", hint: "With country code, e.g. +81 3-1234-5678.", type: "tel" },
  { key: "contact_email", label: "Contact email", type: "email" },
];

// ───────────── 企业信息 ─────────────

function ProfileCard({ company, editable, onSaved }: { company: CompanyOverview; editable: boolean; onSaved(): void }) {
  const lang = useConsoleLang();
  const tx = (zh: string, en: string): string => zhEn(lang, zh, en);
  const { token, handleAuthFailure } = usePortalSession();
  const toast = useToast();
  const [draft, setDraft] = useState<ProfileInput>(() => ({ ...EMPTY_PROFILE, ...(company.profile ?? {}) }));
  const [working, setWorking] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);
  const save = async (event: FormEvent): Promise<void> => {
    event.preventDefault();
    if (working) return;
    setWorking(true);
    setProblem(null);
    try {
      const clean = Object.fromEntries(Object.entries(draft).map(([key, value]) => [key, typeof value === "string" && value.trim() !== "" ? value.trim() : null])) as ProfileInput;
      await putOwnProfile(token, { ...clean, country_code: clean.country_code?.toUpperCase() ?? null }, company.profile?.version ?? null);
      toast(tx("企业信息已保存", "Company details saved"));
      onSaved();
    } catch (err) {
      if (handleAuthFailure(err)) return;
      if (err instanceof ApiError && err.code === "VERSION_CONFLICT") setProblem(tx("企业信息刚被别人改过。请刷新页面看最新的内容，再改。", "Someone else just changed the company details. Refresh the page to see the latest, then edit again."));
      else if (err instanceof ApiError && err.code === "VALIDATION_FAILED") setProblem(tx("有填写不对的地方：国家要两位字母代码，邮箱要是邮箱的格式。", "Some entries are invalid: the country must be a 2-letter code and the email must be a valid address."));
      else if (err instanceof ApiError && err.code === "TENANT_STATE_INVALID") setProblem(tx("已经提交审核了，现在不能改企业信息。需要改的话请联系平台退回。", "Already submitted for review, so company details cannot be changed now. Contact the platform to have it returned if you need changes."));
      else setProblem(failureText(err, "保存", lang));
    } finally {
      setWorking(false);
    }
  };
  return (
    <section className="card" aria-labelledby="company-profile-title">
      <h2 className="card__title" id="company-profile-title">
        {tx("企业信息", "Company details")}
      </h2>
      {editable ? (
        <form className="form" noValidate onSubmit={(event) => void save(event)}>
          <div role="alert">{problem !== null && <Alert kind="danger">{problem}</Alert>}</div>
          {(lang === "en" ? PROFILE_FIELDS_EN : PROFILE_FIELDS).map((field) => (
            <TextField
              key={field.key}
              label={field.label}
              type={field.type ?? "text"}
              autoComplete="off"
              {...(field.hint ? { hint: field.hint } : {})}
              readOnly={working}
              value={draft[field.key] ?? ""}
              onChange={(event) => setDraft({ ...draft, [field.key]: event.target.value })}
            />
          ))}
          <div className="form-bar">
            <Button variant="primary" type="submit" loading={working} loadingText={tx("保存中…", "Saving…")}>
              {tx("保存", "Save")}
            </Button>
          </div>
        </form>
      ) : (
        <>
          {company.tenant.status === "applying" ? null : (
            <p className="page-intro">
              {tx("注册地址和联系方式在", "Edit your registered address and contact details directly under ")}
              <Link className="link" to="/settings/company">
                {tx("「设置 › 企业信息」", "Settings › Company details")}
              </Link>
              {tx("里直接改；名称、法定名称、登记号也在那里提交修改申请，平台审核通过后生效。", ". Requests to change the display name, legal name or registration number are also submitted there and take effect after platform approval.")}
            </p>
          )}
          <dl className="details">
            {(lang === "en" ? PROFILE_FIELDS_EN : PROFILE_FIELDS).map((field) => (
              <div key={field.key}>
                <dt>{field.label}</dt>
                <dd>{company.profile?.[field.key] ?? "—"}</dd>
              </div>
            ))}
          </dl>
        </>
      )}
    </section>
  );
}

// ───────────── 上传一份资质 ─────────────

function UploadDialog({ requirement, today, onClose, onDone }: { requirement: DocumentRequirement; today: string; onClose(): void; onDone(): void }) {
  const lang = useConsoleLang();
  const tx = (zh: string, en: string): string => zhEn(lang, zh, en);
  const { token, handleAuthFailure } = usePortalSession();
  const toast = useToast();
  const [file, setFile] = useState<File | null>(null);
  const [expiresOn, setExpiresOn] = useState("");
  const [note, setNote] = useState("");
  const [attempted, setAttempted] = useState(false);
  const [working, setWorking] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);
  const fileError = !attempted ? null : file === null ? tx("请选择文件", "Choose a file") : file.size > MAX_FILE_BYTES ? tx("文件太大了：最大 10 MB", "The file is too large: 10 MB maximum") : file.size === 0 ? tx("文件是空的", "The file is empty") : null;
  const expiryError = !attempted || requirement.expiry === "none" ? null : expiresOn === "" ? (requirement.expiry === "required" ? tx("请填证件上的到期日", "Enter the expiry date on the document") : null) : expiresOn <= today ? tx("到期日已经到了或过了：请上传还在有效期内的证件", "The expiry date has been reached or passed: upload a document that is still valid") : null;
  const submit = async (): Promise<void> => {
    if (working) return;
    setAttempted(true);
    const invalidFile = file === null || file.size === 0 || file.size > MAX_FILE_BYTES;
    const invalidExpiry = requirement.expiry !== "none" && ((requirement.expiry === "required" && expiresOn === "") || (expiresOn !== "" && expiresOn <= today));
    if (invalidFile) return document.getElementById("document-file")?.focus();
    if (invalidExpiry) return document.getElementById("document-expires-on")?.focus();
    setWorking(true);
    setProblem(null);
    try {
      const uploaded = await uploadOwnFile(token, file as File);
      await submitOwnDocument(token, { type: requirement.type as DocumentType, file_id: uploaded.id, expires_on: requirement.expiry === "none" || expiresOn === "" ? null : expiresOn, note: note.trim() === "" ? null : note.trim() });
      toast(tx(`已提交「${requirement.type_name}」，等平台审核`, `Submitted “${documentTypeName(requirement, "en")}”; waiting for platform review`));
      onDone();
    } catch (err) {
      if (handleAuthFailure(err)) return;
      if (err instanceof ApiError && err.code === "UNSUPPORTED_MEDIA_TYPE") setProblem(tx("只收 PDF、JPEG、PNG 文件。请换一个文件（照片请存成 JPEG 或 PNG）。", "Only PDF, JPEG and PNG files are accepted. Choose another file (save photos as JPEG or PNG)."));
      else if (err instanceof ApiError && err.code === "PAYLOAD_TOO_LARGE") setProblem(tx("文件太大了：最大 10 MB。", "The file is too large: 10 MB maximum."));
      else if (err instanceof ApiError && err.code === "TENANT_TERMINATED") setProblem(tx("已清退，不能再提交。", "Your account has been terminated; you can no longer submit."));
      else setProblem(failureText(err, "提交", lang));
    } finally {
      setWorking(false);
    }
  };
  return (
    <Dialog
      open
      size="form"
      title={tx(`${requirement.approved_document_id === null ? "上传" : "换证"}：${requirement.type_name}`, `${requirement.approved_document_id === null ? "Upload" : "Replace"}: ${documentTypeName(requirement, "en")}`)}
      busy={working}
      dismissOnBackdrop={false}
      onClose={onClose}
      footer={
        <>
          <Button variant="text" data-autofocus disabled={working} onClick={onClose}>
            {tx("取消", "Cancel")}
          </Button>
          <Button variant="primary" loading={working} loadingText={tx("上传中…", "Uploading…")} onClick={() => void submit()}>
            {tx("提交", "Submit")}
          </Button>
        </>
      }
    >
      <div role="alert">{problem !== null && <Alert kind="danger">{problem}</Alert>}</div>
      {requirement.approved_document_id !== null && <p>{tx("新的一份审核通过之前，原来的照常有效。", "The current one stays valid until the new one is approved.")}</p>}
      <div className="field">
        <label className="field__label" htmlFor="document-file">
          {tx("文件", "File")}
          <span className="field__required" aria-hidden="true">
            {" *"}
          </span>
        </label>
        <input className="input" id="document-file" type="file" accept={ACCEPTED_FILE_TYPES} aria-invalid={fileError !== null || undefined} aria-describedby="document-file-error document-file-hint" disabled={working} onChange={(event) => setFile(event.target.files?.[0] ?? null)} />
        <FieldErrors id="document-file-error" errors={fileError === null ? [] : [fileError]} />
        <p className="field__hint" id="document-file-hint">
          {tx(`PDF、JPEG、PNG，最大 10 MB。${file !== null ? `已选：${file.name}（${fileSizeText(file.size)}）` : ""}`, `PDF, JPEG or PNG, up to 10 MB.${file !== null ? ` Selected: ${file.name} (${fileSizeText(file.size)})` : ""}`)}
        </p>
      </div>
      {requirement.expiry !== "none" && (
        <div className="field">
          <label className="field__label" htmlFor="document-expires-on">
            {tx("到期日", "Expiry date")}
            {requirement.expiry === "required" && (
              <span className="field__required" aria-hidden="true">
                {" *"}
              </span>
            )}
          </label>
          <input className="input" id="document-expires-on" type="date" min={today} aria-invalid={expiryError !== null || undefined} aria-describedby="document-expires-on-error document-expires-on-hint" readOnly={working} value={expiresOn} onChange={(event) => setExpiresOn(event.target.value)} />
          <FieldErrors id="document-expires-on-error" errors={expiryError === null ? [] : [expiryError]} />
          <p className="field__hint" id="document-expires-on-hint">
            {tx("照证件上写。到期前 30 天、7 天会提醒你换证；到期当天起不算有效，必交资质到期会被暂停。", "As written on the document. You are reminded 30 and 7 days before expiry. It is invalid from the expiry date; an expired required document suspends your company.")}
          </p>
        </div>
      )}
      <div className="field">
        <label className="field__label" htmlFor="document-note">
          {tx("说明（可选）", "Note (optional)")}
        </label>
        <textarea className="input textarea" id="document-note" rows={2} maxLength={500} readOnly={working} value={note} onChange={(event) => setNote(event.target.value)} />
      </div>
    </Dialog>
  );
}

// ───────────── 资质 ─────────────

function DocumentsCard({ company, canManage, onChanged }: { company: CompanyOverview; canManage: boolean; onChanged(): void }) {
  const lang = useConsoleLang();
  const tx = (zh: string, en: string): string => zhEn(lang, zh, en);
  const { token, handleAuthFailure } = usePortalSession();
  const toast = useToast();
  const [uploading, setUploading] = useState<DocumentRequirement | null>(null);
  const byId = new Map(company.documents.map((document) => [document.id, document]));
  const download = async (fileId: string, name: string): Promise<void> => {
    try {
      saveFile(await downloadOwnFile(token, fileId), name);
    } catch (err) {
      if (!handleAuthFailure(err)) toast(failureText(err, "下载", lang));
    }
  };
  const other: DocumentRequirement = { type: "other", type_name: "其他补充材料", required: false, expiry: "optional", state: "missing", approved_document_id: null, latest_document_id: null, expires_on: null, days_left: null };
  return (
    <section className="card" aria-labelledby="company-documents-title">
      <div className="card__title-row">
        <h2 className="card__title" id="company-documents-title">
          {tx("资质", "Documents")}
        </h2>
        {canManage && (
          <Button variant="secondary" onClick={() => setUploading(other)}>
            {tx("上传补充材料", "Upload supporting document")}
          </Button>
        )}
      </div>
      <p className="page-intro">{lang === "en" ? `${company.profile?.country_code ? `Required list for ${company.profile.country_code}.` : "Fill in your country above first; the list depends on the country."} Licenses and insurance need an expiry date; you are reminded 30 and 7 days before expiry.` : `${company.profile?.country_code ? `按 ${company.profile.country_code} 的必交清单。` : "先在上面填所在国家，清单会按国家调整。"}营运许可和保险要填到期日；到期前 30 天、7 天各提醒一次。`}</p>
      <div className="table-wrap">
        <div className="table-scroll" tabIndex={0} role="region" aria-label={tx("资质清单", "Document checklist")}>
          <table className="table">
            <thead>
              <tr>
                <th scope="col">{tx("证件", "Document")}</th>
                <th scope="col">{tx("状态", "Status")}</th>
                <th scope="col">{tx("到期日", "Expiry date")}</th>
                <th scope="col">{tx("平台的意见", "Platform comments")}</th>
                <th scope="col">{tx("操作", "Actions")}</th>
              </tr>
            </thead>
            <tbody>
              {company.requirements.map((item) => {
                const latest = item.latest_document_id === null ? undefined : byId.get(item.latest_document_id);
                const current = item.approved_document_id === null ? undefined : byId.get(item.approved_document_id);
                const renewing = latest !== undefined && latest.status === "pending" && current !== undefined && current.id !== latest.id;
                return (
                  <tr key={item.type}>
                    <th scope="row">
                      {documentTypeName(item, lang)}
                      {item.required ? <span className="field__required">{" *"}</span> : <span className="table__muted">{tx("（补充）", " (optional)")}</span>}
                    </th>
                    <td>
                      <StatusBadge {...requirementBadge(item.state, lang)} />
                      {renewing && <span className="table__muted">{tx("（新的一份审核中）", " (new one under review)")}</span>}
                    </td>
                    <td>{requirementExpiryText(item, latest, lang)}</td>
                    <td>{latest?.review_reason ?? "—"}</td>
                    <td>
                      <span className="table__actions">
                        {latest !== undefined && (
                          <Button variant="text" size="sm" aria-label={tx(`下载 ${item.type_name}`, `Download ${documentTypeName(item, "en")}`)} onClick={() => void download(latest.file.id, latest.file.file_name)}>
                            {tx("下载", "Download")}
                          </Button>
                        )}
                        {canManage && (
                          <Button variant="text" size="sm" aria-label={tx(`${item.state === "missing" ? "上传" : "重新上传"} ${item.type_name}`, `${item.state === "missing" ? "Upload" : "Re-upload"} ${documentTypeName(item, "en")}`)} onClick={() => setUploading(item)}>
                            {item.state === "missing" ? tx("上传", "Upload") : item.state === "approved" || item.state === "expiring" || item.state === "expired" ? tx("换证", "Replace") : tx("重新上传", "Re-upload")}
                          </Button>
                        )}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
      {uploading !== null && (
        <UploadDialog
          requirement={uploading}
          today={company.today}
          onClose={() => setUploading(null)}
          onDone={() => {
            setUploading(null);
            onChanged();
          }}
        />
      )}
    </section>
  );
}

// ───────────── 整页 ─────────────

export function CompanyPage() {
  const lang = useConsoleLang();
  const tx = (zh: string, en: string): string => zhEn(lang, zh, en);
  const { portal, account, token, handleAuthFailure } = usePortalSession();
  useDocumentTitle(tx(`企业资质 · NOZOMI ${portal.name}`, "Company documents · NOZOMI Supplier console"));
  const toast = useToast();
  const canRead = useTenantCan("company.read");
  const canManage = useTenantCan("company.manage");
  const company = useLoad<CompanyOverview>("tenant-company", canRead ? getOwnCompany : null);
  const events = useLoad<{ items: TenantStatusEvent[] }>(`tenant-company-events:${company.state.data?.tenant.version ?? ""}`, canRead ? listOwnStatusEvents : null);
  const notices = useLoad<{ items: TenantNotice[] }>(`tenant-company-notices:${company.state.data?.tenant.version ?? ""}:${company.state.data?.documents.length ?? ""}`, canRead ? listOwnNotices : null);
  const [submitting, setSubmitting] = useState(false);
  const [submitProblem, setSubmitProblem] = useState<string | null>(null);

  const shell = (content: ReactNode, meta?: ReactNode): ReactNode => (
    <AppShell pageName={tx("企业资质", "Company documents")}>
      <Page title={tx("企业资质", "Company documents")} width="form" {...(meta ? { meta } : {})}>
        {content}
      </Page>
    </AppShell>
  );
  if (account.status === "ready" && !canRead) return shell(<StateBlock tone="neutral" title={tx("你没有权限查看这里", "You don't have access to this page")} description={tx("企业资质由管理员维护。需要的话，请联系你们的管理员。", "Company documents are maintained by administrators. Contact your administrator if needed.")} />);
  const data = company.state.data;
  if (data === null) {
    return shell(
      <section className="card">
        {company.state.status === "error" ? (
          <StateBlock
            title={tx("加载失败", "Could not load")}
            description={tx("请检查网络后重试。", "Check your network and try again.")}
            action={
              <Button variant="secondary" onClick={company.reload}>
                {tx("重试", "Try again")}
              </Button>
            }
          />
        ) : (
          <Skeleton lines={["medium", "long", "long"]} />
        )}
      </section>,
    );
  }
  const tenant = data.tenant;
  const typeNames = Object.fromEntries(data.requirements.map((item) => [item.type, documentTypeName(item, lang)]));
  const standing = standingNotice(tenant, lang);
  const writable = canManage && tenant.status !== "terminated";
  const submit = async (): Promise<void> => {
    if (submitting) return;
    setSubmitting(true);
    setSubmitProblem(null);
    try {
      await submitForReview(token);
      toast(tx("已提交审核", "Submitted for review"));
      company.reload();
    } catch (err) {
      if (handleAuthFailure(err)) return;
      if (err instanceof ApiError && err.code === "TENANT_CONDITIONS_UNMET") {
        const issues = Array.isArray(err.details["issues"]) ? (err.details["issues"] as { path: string; reason: string }[]) : [];
        setSubmitProblem(tx(`还不能提交：${issues.map((issue) => issueText(issue, typeNames)).join("；")}。`, `Cannot submit yet: ${issues.map((issue) => issueText(issue, typeNames, "en")).join("; ")}.`));
      } else setSubmitProblem(failureText(err, "提交", lang));
    } finally {
      setSubmitting(false);
    }
  };
  return shell(
    <>
      {standing !== null && (
        <Alert kind={standing.kind}>
          <strong className="alert__title">{standing.title}</strong>
          <span>{standing.text}</span>
        </Alert>
      )}
      {!canManage && <Alert kind="info">{tx("企业信息和资质由管理员维护，你可以查看。", "Company details and documents are maintained by administrators; you can view them.")}</Alert>}
      <section className="card" aria-labelledby="company-progress-title">
        <h2 className="card__title" id="company-progress-title">
          {tx("入驻进度", "Onboarding progress")}
        </h2>
        <p>{progressHint(data, "tenant", lang)}</p>
        {data.next_step_issues.length > 0 && tenant.status === "applying" && (
          <>
            <p>{tx("提交审核前还缺：", "Still needed before you can submit for review:")}</p>
            <ul className="dialog__list">
              {data.next_step_issues.map((issue) => (
                <li key={`${issue.path}:${issue.reason}`}>{issueText(issue, typeNames, lang)}</li>
              ))}
            </ul>
          </>
        )}
        {tenant.status === "reviewing" && <p className="page-intro">{tx("平台审核通过、合同生效后会和你们签约。签约以后可以建商品，开始试运营以后才能上架。", "Once the platform approves and the contract is in effect, you will be signed. After signing you can create products; they can be listed once the trial starts.")}</p>}
        <div role="alert">{submitProblem !== null && <Alert kind="danger">{submitProblem}</Alert>}</div>
        {writable && tenant.status === "applying" && (
          <div className="form-bar">
            <Button variant="primary" loading={submitting} loadingText={tx("提交中…", "Submitting…")} onClick={() => void submit()}>
              {tx("提交审核", "Submit for review")}
            </Button>
          </div>
        )}
      </section>
      {(notices.state.data?.items.length ?? 0) > 0 && (
        <section className="card" aria-labelledby="company-notices-title">
          <h2 className="card__title" id="company-notices-title">
            {tx("最近的提醒", "Recent notices")}
          </h2>
          <ul className="notice-list">
            {notices.state.data?.items.slice(0, 5).map((notice) => (
              <li key={notice.id}>
                <span className="table__muted">{formatLocalDateTime(notice.created_at)}</span>
                <span>{noticeText(notice, typeNames, lang)}</span>
              </li>
            ))}
          </ul>
        </section>
      )}
      <ProfileCard key={data.profile?.version ?? 0} company={data} editable={writable && tenant.status === "applying"} onSaved={company.reload} />
      <DocumentsCard company={data} canManage={writable} onChanged={company.reload} />
      <section className="card" aria-labelledby="company-contracts-title">
        <h2 className="card__title" id="company-contracts-title">
          {tx("合同", "Contract")}
        </h2>
        {data.contracts.length === 0 ? (
          <p>{tx("还没有合同。资质审核通过后，平台会和你们签合同。", "No contract yet. The platform will sign a contract with you once your documents are approved.")}</p>
        ) : (
          <dl className="details">
            {[...data.contracts].reverse().map((contract) => (
              <div key={contract.id}>
                <dt>{tx(`第 ${contract.version} 版${data.effective_contract?.id === contract.id ? "（现在生效）" : ""}`, `Version ${contract.version}${data.effective_contract?.id === contract.id ? " (in effect)" : ""}`)}</dt>
                <dd>{tx(`${contract.valid_from} 起；结算币种 ${contract.settle_currency}；月结，次月 ${contract.payment_day} 日付款；平台不收服务费和保证金`, `From ${contract.valid_from}; settlement currency ${contract.settle_currency}; monthly settlement, paid on day ${contract.payment_day} of the following month; no platform service fee or deposit`)}</dd>
              </div>
            ))}
          </dl>
        )}
      </section>
      <section className="card" aria-labelledby="company-events-title">
        <h2 className="card__title" id="company-events-title">
          {tx("状态变更记录", "Status history")}
        </h2>
        {events.state.data === null ? <Skeleton lines={["long", "long"]} /> : <StatusEventsTable events={events.state.data.items} audience="tenant" lang={lang} />}
      </section>
    </>,
    <StatusBadge {...tenantStatusBadge(tenant.status, lang)} />,
  );
}
