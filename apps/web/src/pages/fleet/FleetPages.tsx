/**
 * 供应商后台「车队」：司机、车辆（M3-02，ADR 0027）。列表、新增、修改、停用（需求「删除 = 停用」）。
 * 看：`fleet.read`（管理员、调度、只读）；新增、修改、停用：`fleet.manage`（管理员、调度）。
 * 资料的规则在后端（@nozomi/domain 的 dispatch.ts）：电话要国际格式、语言来自主数据、非营业牌照不能设为可用；出错时按字段显示后端给的说明。
 */
import { useConsoleLang } from "../../lib/console-lang-context.tsx";
import { type ConsoleLang, zhEn } from "../../lib/console-lang.ts";
import { DRIVER_LANGUAGES, DRIVER_STATUSES, PLATE_TYPES, PLATE_TYPE_NAMES, VEHICLE_STATUSES, type DriverStatus, type PlateType, type VehicleStatus } from "@nozomi/domain";
import { type FormEvent, useMemo, useState } from "react";
import { useSearchParams } from "react-router";
import { ApiError } from "../../api/client.ts";
import { type Driver, type DriverInput, type ExpiryState, type ListPage, type Vehicle, type VehicleInput, createDriver, createVehicle, disableDriver, disableVehicle, listDrivers, listVehicles, updateDriver, updateVehicle } from "../../api/dispatch.ts";
import type { VehicleGroup } from "../../api/master.ts";
import { listTenantVehicleGroups } from "../../api/products.ts";
import { usePortalSession } from "../../auth/PortalSession.tsx";
import { Alert } from "../../components/Alert.tsx";
import { AppShell, Page } from "../../components/AppShell.tsx";
import { Button } from "../../components/Button.tsx";
import { type Column, DataTable } from "../../components/DataTable.tsx";
import { Dialog } from "../../components/Dialog.tsx";
import { CheckboxGroup, SelectField } from "../../components/FormFields.tsx";
import { Icon } from "../../components/Icon.tsx";
import { StateBlock } from "../../components/States.tsx";
import { StatusBadge, driverStatusBadge, vehicleStatusBadge } from "../../components/StatusBadge.tsx";
import { TextField } from "../../components/TextField.tsx";
import { useToast } from "../../components/Toast.tsx";
import { failureText } from "../../lib/failure.ts";
import { displayName } from "../../lib/master-display.ts";
import { useDocumentTitle } from "../../lib/use-document-title.ts";
import { useLoad } from "../../lib/use-load.ts";
import { useTenantCan } from "../../lib/use-master-access.ts";

const trailOf = (lang: ConsoleLang) => [{ label: zhEn(lang, "车队", "Fleet") }];
const LANGUAGE_NAMES: Readonly<Record<string, string>> = { ja: "日语", zh: "中文", en: "英语", ko: "韩语" };
const LANGUAGE_NAMES_EN: Readonly<Record<string, string>> = { ja: "Japanese", zh: "Chinese", en: "English", ko: "Korean" };
const languageName = (code: string, lang: ConsoleLang): string => (lang === "en" ? LANGUAGE_NAMES_EN : LANGUAGE_NAMES)[code] ?? code;

const EXPIRY_BADGE: Readonly<Record<ExpiryState, { tone: "warning" | "danger"; label: string; labelEn: string } | null>> = {
  valid: null,
  expiring: { tone: "warning", label: "30 天内到期", labelEn: "Expires within 30 days" },
  expired: { tone: "danger", label: "已过期", labelEn: "Expired" },
};

function ExpiryCell({ date, state }: { date: string; state: ExpiryState }) {
  const lang = useConsoleLang();
  const badge = EXPIRY_BADGE[state];
  return (
    <span className="table__inline">
      <span>{date}</span>
      {badge !== null && <StatusBadge tone={badge.tone} label={zhEn(lang, badge.label, badge.labelEn)} />}
    </span>
  );
}

/** 后端校验不过时按字段给出的说明（`details.issues[].path` → 说明）。 */
function fieldErrors(err: unknown, lang: ConsoleLang): Record<string, string[]> {
  if (!(err instanceof ApiError) || err.code !== "VALIDATION_FAILED") return {};
  const issues = (err.details["issues"] as { path?: string; message?: string }[] | undefined) ?? [];
  const out: Record<string, string[]> = {};
  for (const issue of issues) {
    const key = (issue.path ?? "/").split("/")[1] ?? "";
    // 后端的说明是中文；英文界面统一说格式不对（M13-05）
    (out[key] ??= []).push(lang === "en" ? "Invalid value" : (issue.message ?? "格式不对"));
  }
  return out;
}

const plateTypeName = (type: PlateType, lang: ConsoleLang): string => (lang === "en" ? { business: "Commercial (green plate)", private: "Private plate" }[type] : PLATE_TYPE_NAMES[type]);
const noAccess = (lang: ConsoleLang) => <StateBlock tone="neutral" title={zhEn(lang, "你没有权限查看这里", "You do not have access to this page")} description={zhEn(lang, "需要的话，请联系你们的管理员开通。", "Ask your administrator to give you access if you need it.")} />;

// ---- 司机 ----

interface DriverForm {
  name: string;
  phone: string;
  email: string;
  languages: string[];
  licenseExpiresOn: string;
  drivingYears: string;
  gold: boolean;
  status: DriverStatus;
}

const emptyDriver: DriverForm = { name: "", phone: "", email: "", languages: ["ja"], licenseExpiresOn: "", drivingYears: "", gold: false, status: "active" };

function driverForm(driver: Driver): DriverForm {
  return { name: driver.name, phone: driver.phone, email: driver.email ?? "", languages: driver.languages, licenseExpiresOn: driver.license_expires_on, drivingYears: driver.driving_years === null ? "" : String(driver.driving_years), gold: driver.gold, status: driver.status };
}

function DriverDialog({ editing, onClose, onSaved }: { editing: Driver | null; onClose(): void; onSaved(driver: Driver): void }) {
  const lang = useConsoleLang();
  const tx = (zh: string, en: string): string => zhEn(lang, zh, en);
  const { token, handleAuthFailure } = usePortalSession();
  const [form, setForm] = useState<DriverForm>(editing === null ? emptyDriver : driverForm(editing));
  const [errors, setErrors] = useState<Record<string, string[]>>({});
  const [problem, setProblem] = useState<string | null>(null);
  const [working, setWorking] = useState(false);
  const [key] = useState(() => crypto.randomUUID());
  const set = <K extends keyof DriverForm>(field: K, value: DriverForm[K]): void => setForm((current) => ({ ...current, [field]: value }));

  const submit = async (event: FormEvent): Promise<void> => {
    event.preventDefault();
    const missing: Record<string, string[]> = {};
    if (form.name.trim() === "") missing["name"] = [tx("请填写姓名", "Enter a name")];
    if (form.phone.trim() === "") missing["phone"] = [tx("请填写电话", "Enter a phone number")];
    if (form.languages.length === 0) missing["languages"] = [tx("至少选一种语言", "Choose at least one language")];
    if (!/^\d{4}-\d{2}-\d{2}$/.test(form.licenseExpiresOn)) missing["license_expires_on"] = [tx("请填写驾照到期日", "Enter the licence expiry date")];
    if (form.drivingYears !== "" && !/^\d{1,2}$/.test(form.drivingYears)) missing["driving_years"] = [tx("驾龄写整数年", "Enter driving experience in whole years")];
    setErrors(missing);
    if (Object.keys(missing).length > 0) return;
    const body: DriverInput = { name: form.name.trim(), phone: form.phone.trim(), email: form.email.trim() === "" ? null : form.email.trim(), languages: form.languages, license_expires_on: form.licenseExpiresOn, driving_years: form.drivingYears === "" ? null : Number(form.drivingYears), gold: form.gold, status: form.status };
    setWorking(true);
    setProblem(null);
    try {
      onSaved(editing === null ? await createDriver(token, body, key) : await updateDriver(token, editing.id, editing.version, body));
    } catch (err) {
      if (handleAuthFailure(err)) return;
      const byField = fieldErrors(err, lang);
      if (Object.keys(byField).length > 0) setErrors(byField);
      else if (err instanceof ApiError && err.code === "DRIVER_PHONE_TAKEN") setErrors({ phone: [tx("已经有一位司机登记了这个电话", "A driver with this phone number is already registered")] });
      else if (err instanceof ApiError && err.code === "VERSION_CONFLICT") setProblem(tx("这位司机的资料刚被别人改过，请关掉后刷新再改。", "Someone else just changed this driver. Close this, refresh and try again."));
      else setProblem(failureText(err, "保存", lang));
    } finally {
      setWorking(false);
    }
  };

  return (
    <Dialog open title={editing === null ? tx("新增司机", "Add driver") : tx(`修改司机：${editing.name}`, `Edit driver: ${editing.name}`)} size="form" busy={working} dismissOnBackdrop={false} onClose={onClose}
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={working}>
            {tx("取消", "Cancel")}
          </Button>
          <Button variant="primary" type="submit" form="driver-form" loading={working} loadingText={tx("保存中…", "Saving…")}>
            {tx("保存", "Save")}
          </Button>
        </>
      }
    >
      <form id="driver-form" className="form" noValidate onSubmit={(event) => void submit(event)}>
        {problem !== null && <Alert kind="danger">{problem}</Alert>}
        <TextField label={tx("姓名", "Name")} value={form.name} maxLength={100} errors={errors["name"] ?? []} onChange={(event) => set("name", event.target.value)} data-autofocus />
        <TextField label={tx("手机", "Phone")} type="tel" value={form.phone} hint={tx("写国际格式，带国家码，如 +81 90-1234-5678（客人来自不同国家）", "Use international format with the country code, e.g. +81 90-1234-5678 (customers come from many countries)")} errors={errors["phone"] ?? []} onChange={(event) => set("phone", event.target.value)} />
        <TextField label={tx("邮箱（选填）", "Email (optional)")} type="email" autoComplete="off" value={form.email} maxLength={254} hint={tx("自动发送司机链接用。链接能看到客人信息，请填司机本人的邮箱；改了地址，之前发出去的邮件链接会作废", "Used to send the driver link automatically. The link shows customer details, so use the driver's own email; changing it voids links in earlier emails")} errors={errors["email"] ?? []} onChange={(event) => set("email", event.target.value)} />
        <CheckboxGroup legend={tx("会说的语言", "Languages spoken")} name="driver-languages" options={DRIVER_LANGUAGES.map((code) => ({ value: code, label: languageName(code, lang) }))} value={form.languages} errors={errors["languages"] ?? []} required onChange={(value) => set("languages", value)} />
        <TextField label={tx("驾照到期日", "Licence expiry date")} type="date" value={form.licenseExpiresOn} hint={tx("到期后不能被派单；到期前 30 天会提示", "Drivers cannot be dispatched after it expires; you will be reminded 30 days before")} errors={errors["license_expires_on"] ?? []} onChange={(event) => set("licenseExpiresOn", event.target.value)} />
        <TextField label={tx("驾龄（年，选填）", "Driving experience (years, optional)")} inputMode="numeric" value={form.drivingYears} errors={errors["driving_years"] ?? []} onChange={(event) => set("drivingYears", event.target.value.trim())} />
        <CheckboxGroup legend={tx("金牌司机", "Gold driver")} name="driver-gold" options={[{ value: "gold", label: tx("是金牌司机（驾龄 10 年以上、从业 5 年以上、连续 3 年无主动责任事故）", "Gold driver (10+ years driving, 5+ years in the job, no at-fault accidents for 3 years)") }]} value={form.gold ? ["gold"] : []} onChange={(value) => set("gold", value.includes("gold"))} />
        {editing !== null && <SelectField label={tx("状态", "Status")} value={form.status} options={DRIVER_STATUSES.map((value) => ({ value, label: driverStatusBadge(value, lang).label }))} onChange={(value) => set("status", value)} />}
      </form>
    </Dialog>
  );
}

export function DriverListPage() {
  const lang = useConsoleLang();
  const tx = (zh: string, en: string): string => zhEn(lang, zh, en);
  const { portal, account, token, handleAuthFailure } = usePortalSession();
  useDocumentTitle(tx(`司机 · NOZOMI ${portal.name}`, "Drivers · NOZOMI Supplier console"));
  const canRead = useTenantCan("fleet.read");
  const canManage = useTenantCan("fleet.manage");
  const toast = useToast();
  const [params, setParams] = useSearchParams();
  const status = params.get("status") === "active" || params.get("status") === "disabled" ? (params.get("status") as DriverStatus) : null;
  const { state, reload } = useLoad<ListPage<Driver>>(`drivers|${status ?? ""}`, canRead ? (t) => listDrivers(t, { limit: 200, ...(status ? { status } : {}) }) : null);
  const [dialog, setDialog] = useState<{ editing: Driver | null } | null>(null);

  if (account.status === "ready" && !canRead) {
    return (
      <AppShell pageName={tx("司机", "Drivers")} trail={trailOf(lang)}>
        <Page title={tx("司机", "Drivers")}>{noAccess(lang)}</Page>
      </AppShell>
    );
  }

  const disable = async (driver: Driver): Promise<void> => {
    try {
      await disableDriver(token, driver.id);
      toast(tx(`已停用 ${driver.name}`, `Disabled ${driver.name}`));
      reload();
    } catch (err) {
      if (!handleAuthFailure(err)) toast(failureText(err, "停用", lang));
    }
  };

  const columns: Column<Driver>[] = [
    { key: "name", header: tx("姓名", "Name"), cell: (row) => <span className="table__inline">{row.name}{row.gold && <span className="tag">{tx("金牌", "Gold")}</span>}</span> },
    { key: "phone", header: tx("手机", "Phone"), cell: (row) => <span className="mono">{row.phone}</span> },
    { key: "email", header: tx("邮箱", "Email"), cell: (row) => (row.email_masked === null ? <span className="table__muted">—</span> : <span className="mono">{row.email_masked}</span>) },
    { key: "languages", header: tx("语言", "Languages"), cell: (row) => row.languages.map((code) => languageName(code, lang)).join("、") },
    { key: "license", header: tx("驾照到期", "Licence expiry"), cell: (row) => <ExpiryCell date={row.license_expires_on} state={row.license_state} /> },
    { key: "status", header: tx("状态", "Status"), cell: (row) => <StatusBadge {...driverStatusBadge(row.status, lang)} /> },
    ...(canManage
      ? [
          {
            key: "actions",
            header: tx("操作", "Actions"),
            cell: (row: Driver) => (
              <span className="table__actions">
                <Button variant="text" size="sm" onClick={() => setDialog({ editing: row })}>
                  {tx("修改", "Edit")}
                </Button>
                {row.status === "active" && (
                  <Button variant="text" size="sm" onClick={() => void disable(row)}>
                    {tx("停用", "Disable")}
                  </Button>
                )}
              </span>
            ),
          },
        ]
      : []),
  ];

  return (
    <AppShell pageName={tx("司机", "Drivers")} trail={trailOf(lang)}>
      <Page
        title={tx("司机", "Drivers")}
        action={
          canManage ? (
            <Button variant="primary" onClick={() => setDialog({ editing: null })}>
              <Icon name="plus" />
              {tx("新增司机", "Add driver")}
            </Button>
          ) : undefined
        }
      >
        <p className="page-intro">{tx("派车时只能选在职、驾照在用车日有效、会说客人要求的语言的司机。司机不需要账号：派车后系统给他生成一个专用链接。", "Only active drivers whose licence is valid on the pickup date and who speak the language the customer asked for can be dispatched. Drivers need no account: after dispatch, the system generates a personal link for them.")}</p>
        <div className="filter-bar">
          <SelectField inline label={tx("状态", "Status")} value={status ?? "all"} options={[{ value: "all", label: tx("全部", "All") }, { value: "active", label: tx("在职", "Active") }, { value: "disabled", label: tx("停用", "Disable") }]} onChange={(value) => setParams(value === "all" ? {} : { status: value }, { replace: true })} />
        </div>
        <DataTable
          label={tx("司机", "Drivers")}
          columns={columns}
          rows={state.data?.items ?? []}
          rowKey={(row) => row.id}
          state={state.status === "ready" ? "ready" : state.status === "forbidden" ? "forbidden" : state.status === "error" ? "error" : "loading"}
          onRetry={reload}
          empty={<StateBlock tone="neutral" title={tx("还没有司机", "No drivers yet")} description={canManage ? tx("点右上角「新增司机」登记第一位司机。", "Click “Add driver” at the top right to add your first driver.") : tx("管理员或调度登记司机后会显示在这里。", "Drivers appear here once an administrator or dispatcher adds them.")} />}
        />
      </Page>
      {dialog !== null && (
        <DriverDialog
          editing={dialog.editing}
          onClose={() => setDialog(null)}
          onSaved={(driver) => {
            setDialog(null);
            toast(tx(`已保存 ${driver.name}`, `Saved ${driver.name}`));
            reload();
          }}
        />
      )}
    </AppShell>
  );
}

// ---- 车辆 ----

interface VehicleForm {
  plate: string;
  vehicleGroupId: string;
  model: string;
  color: string;
  seats: string;
  mileageKm: string;
  plateType: PlateType;
  insuranceExpiresOn: string;
  inspectionExpiresOn: string;
  status: VehicleStatus;
}

const emptyVehicle: VehicleForm = { plate: "", vehicleGroupId: "", model: "", color: "", seats: "", mileageKm: "", plateType: "business", insuranceExpiresOn: "", inspectionExpiresOn: "", status: "available" };

function vehicleForm(vehicle: Vehicle): VehicleForm {
  return {
    plate: vehicle.plate,
    vehicleGroupId: vehicle.vehicle_group_id,
    model: vehicle.model,
    color: vehicle.color,
    seats: String(vehicle.seats),
    mileageKm: String(vehicle.mileage_km),
    plateType: vehicle.plate_type,
    insuranceExpiresOn: vehicle.insurance_expires_on,
    inspectionExpiresOn: vehicle.inspection_expires_on,
    status: vehicle.status,
  };
}

function VehicleDialog({ editing, groups, onClose, onSaved }: { editing: Vehicle | null; groups: readonly VehicleGroup[]; onClose(): void; onSaved(vehicle: Vehicle): void }) {
  const lang = useConsoleLang();
  const tx = (zh: string, en: string): string => zhEn(lang, zh, en);
  const { token, handleAuthFailure } = usePortalSession();
  const [form, setForm] = useState<VehicleForm>(editing === null ? { ...emptyVehicle, vehicleGroupId: groups.find((group) => group.status === "active")?.id ?? "" } : vehicleForm(editing));
  const [errors, setErrors] = useState<Record<string, string[]>>({});
  const [problem, setProblem] = useState<string | null>(null);
  const [working, setWorking] = useState(false);
  const [key] = useState(() => crypto.randomUUID());
  const set = <K extends keyof VehicleForm>(field: K, value: VehicleForm[K]): void => setForm((current) => ({ ...current, [field]: value }));
  const groupOptions = groups.filter((group) => group.status === "active" || group.id === form.vehicleGroupId).map((group) => ({ value: group.id, label: lang === "en" ? `${displayName(group.name, lang).text} (${group.code})` : `${displayName(group.name, lang).text}（${group.code}）` }));

  const submit = async (event: FormEvent): Promise<void> => {
    event.preventDefault();
    const missing: Record<string, string[]> = {};
    if (form.plate.trim() === "") missing["plate"] = [tx("请填写车牌", "Enter the plate number")];
    if (form.vehicleGroupId === "") missing["vehicle_group_id"] = [tx("请选择车型组", "Choose a vehicle class")];
    if (form.model.trim() === "") missing["model"] = [tx("请填写品牌车型", "Enter the make and model")];
    if (!/^\d{1,2}$/.test(form.seats)) missing["seats"] = [tx("座位数写整数", "Enter seats as a whole number")];
    if (!/^\d{1,7}$/.test(form.mileageKm)) missing["mileage_km"] = [tx("里程写整数公里", "Enter mileage in whole kilometres")];
    if (!/^\d{4}-\d{2}-\d{2}$/.test(form.insuranceExpiresOn)) missing["insurance_expires_on"] = [tx("请填写保险到期日", "Enter the insurance expiry date")];
    if (!/^\d{4}-\d{2}-\d{2}$/.test(form.inspectionExpiresOn)) missing["inspection_expires_on"] = [tx("请填写车检到期日", "Enter the inspection expiry date")];
    if (form.plateType === "private" && form.status === "available") missing["status"] = [tx("非营业牌照的车不能设为「可用」（不能收费载客）", "A vehicle with a private plate cannot be set to Available (it cannot carry paying passengers)")];
    setErrors(missing);
    if (Object.keys(missing).length > 0) return;
    const body: VehicleInput = {
      plate: form.plate.trim(),
      vehicle_group_id: form.vehicleGroupId,
      model: form.model.trim(),
      color: form.color.trim(),
      seats: Number(form.seats),
      mileage_km: Number(form.mileageKm),
      plate_type: form.plateType,
      insurance_expires_on: form.insuranceExpiresOn,
      inspection_expires_on: form.inspectionExpiresOn,
      status: form.status,
    };
    setWorking(true);
    setProblem(null);
    try {
      onSaved(editing === null ? await createVehicle(token, body, key) : await updateVehicle(token, editing.id, editing.version, body));
    } catch (err) {
      if (handleAuthFailure(err)) return;
      const byField = fieldErrors(err, lang);
      if (Object.keys(byField).length > 0) setErrors(byField);
      else if (err instanceof ApiError && err.code === "VEHICLE_PLATE_TAKEN") setErrors({ plate: [tx("已经登记过这个车牌", "This plate number is already registered")] });
      else if (err instanceof ApiError && err.code === "VERSION_CONFLICT") setProblem(tx("这辆车的资料刚被别人改过，请关掉后刷新再改。", "Someone else just changed this vehicle. Close this, refresh and try again."));
      else setProblem(failureText(err, "保存", lang));
    } finally {
      setWorking(false);
    }
  };

  return (
    <Dialog open title={editing === null ? tx("新增车辆", "Add vehicle") : tx(`修改车辆：${editing.plate}`, `Edit vehicle: ${editing.plate}`)} size="form" busy={working} dismissOnBackdrop={false} onClose={onClose}
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={working}>
            {tx("取消", "Cancel")}
          </Button>
          <Button variant="primary" type="submit" form="vehicle-form" loading={working} loadingText={tx("保存中…", "Saving…")}>
            {tx("保存", "Save")}
          </Button>
        </>
      }
    >
      <form id="vehicle-form" className="form" noValidate onSubmit={(event) => void submit(event)}>
        {problem !== null && <Alert kind="danger">{problem}</Alert>}
        <TextField label={tx("车牌", "Plate")} value={form.plate} maxLength={20} errors={errors["plate"] ?? []} onChange={(event) => set("plate", event.target.value)} data-autofocus />
        <SelectField label={tx("车型组", "Vehicle class")} value={form.vehicleGroupId} options={[{ value: "", label: tx("请选择", "Choose") }, ...groupOptions]} onChange={(value) => set("vehicleGroupId", value)} />
        {(errors["vehicle_group_id"] ?? []).map((message) => <p key={message} className="field__hint field__hint--warning">{message}</p>)}
        <TextField label={tx("品牌车型", "Make and model")} value={form.model} placeholder={tx("如：丰田埃尔法", "e.g. Toyota Alphard")} errors={errors["model"] ?? []} onChange={(event) => set("model", event.target.value)} />
        <TextField label={tx("颜色（选填）", "Color (optional)")} value={form.color} maxLength={30} errors={errors["color"] ?? []} onChange={(event) => set("color", event.target.value)} />
        <TextField label={tx("座位数（含司机）", "Seats (including driver)")} inputMode="numeric" value={form.seats} errors={errors["seats"] ?? []} onChange={(event) => set("seats", event.target.value.trim())} />
        <TextField label={tx("累计里程（公里）", "Mileage (km)")} inputMode="numeric" value={form.mileageKm} hint={tx("小于 5 万公里自动算新车", "Under 50,000 km counts as a new vehicle automatically")} errors={errors["mileage_km"] ?? []} onChange={(event) => set("mileageKm", event.target.value.trim())} />
        <SelectField label={tx("牌照", "Plate type")} value={form.plateType} options={PLATE_TYPES.map((value) => ({ value, label: plateTypeName(value, lang) }))} onChange={(value) => set("plateType", value)} />
        <TextField label={tx("保险到期日", "Insurance expiry date")} type="date" value={form.insuranceExpiresOn} errors={errors["insurance_expires_on"] ?? []} onChange={(event) => set("insuranceExpiresOn", event.target.value)} />
        <TextField label={tx("车检到期日", "Inspection expiry date")} type="date" value={form.inspectionExpiresOn} errors={errors["inspection_expires_on"] ?? []} onChange={(event) => set("inspectionExpiresOn", event.target.value)} />
        <SelectField label={tx("状态", "Status")} value={form.status} options={VEHICLE_STATUSES.map((value) => ({ value, label: vehicleStatusBadge(value, lang).label }))} onChange={(value) => set("status", value)} />
        {(errors["status"] ?? []).map((message) => <p key={message} className="field__hint field__hint--warning">{message}</p>)}
      </form>
    </Dialog>
  );
}

export function VehicleListPage() {
  const lang = useConsoleLang();
  const tx = (zh: string, en: string): string => zhEn(lang, zh, en);
  const { portal, account, token, handleAuthFailure } = usePortalSession();
  useDocumentTitle(tx(`车辆 · NOZOMI ${portal.name}`, "Vehicles · NOZOMI Supplier console"));
  const canRead = useTenantCan("fleet.read");
  const canManage = useTenantCan("fleet.manage");
  const toast = useToast();
  const [params, setParams] = useSearchParams();
  const statusParam = params.get("status");
  const status = (VEHICLE_STATUSES as readonly string[]).includes(statusParam ?? "") ? (statusParam as VehicleStatus) : null;
  const { state, reload } = useLoad<ListPage<Vehicle>>(`vehicles|${status ?? ""}`, canRead ? (t) => listVehicles(t, { limit: 200, ...(status ? { status } : {}) }) : null);
  const groups = useLoad<VehicleGroup[]>("tenant-vehicle-groups", canRead ? (t) => listTenantVehicleGroups(t) : null);
  const groupName = useMemo(() => new Map((groups.state.data ?? []).map((group) => [group.id, displayName(group.name, lang).text])), [groups.state.data, lang]);
  const [dialog, setDialog] = useState<{ editing: Vehicle | null } | null>(null);

  if (account.status === "ready" && !canRead) {
    return (
      <AppShell pageName={tx("车辆", "Vehicles")} trail={trailOf(lang)}>
        <Page title={tx("车辆", "Vehicles")}>{noAccess(lang)}</Page>
      </AppShell>
    );
  }

  const disable = async (vehicle: Vehicle): Promise<void> => {
    try {
      await disableVehicle(token, vehicle.id);
      toast(tx(`已停用 ${vehicle.plate}`, `Disabled ${vehicle.plate}`));
      reload();
    } catch (err) {
      if (!handleAuthFailure(err)) toast(failureText(err, "停用", lang));
    }
  };

  const columns: Column<Vehicle>[] = [
    { key: "plate", header: tx("车牌", "Plate"), cell: (row) => <span className="table__inline"><span className="mono">{row.plate}</span>{row.is_new && <span className="tag">{tx("新车", "New")}</span>}</span> },
    { key: "group", header: tx("车型组", "Vehicle class"), cell: (row) => groupName.get(row.vehicle_group_id) ?? "—" },
    { key: "model", header: tx("车型", "Model"), cell: (row) => `${row.model}${row.color ? ` · ${row.color}` : ""}` },
    { key: "seats", header: tx("座位", "Seats"), align: "end", cell: (row) => row.seats },
    { key: "plateType", header: tx("牌照", "Plate type"), cell: (row) => plateTypeName(row.plate_type, lang) },
    { key: "insurance", header: tx("保险到期", "Insurance expiry"), cell: (row) => <ExpiryCell date={row.insurance_expires_on} state={row.insurance_state} /> },
    { key: "inspection", header: tx("车检到期", "Inspection expiry"), cell: (row) => <ExpiryCell date={row.inspection_expires_on} state={row.inspection_state} /> },
    { key: "status", header: tx("状态", "Status"), cell: (row) => <StatusBadge {...vehicleStatusBadge(row.status, lang)} /> },
    ...(canManage
      ? [
          {
            key: "actions",
            header: tx("操作", "Actions"),
            cell: (row: Vehicle) => (
              <span className="table__actions">
                <Button variant="text" size="sm" onClick={() => setDialog({ editing: row })}>
                  {tx("修改", "Edit")}
                </Button>
                {row.status !== "disabled" && (
                  <Button variant="text" size="sm" onClick={() => void disable(row)}>
                    {tx("停用", "Disable")}
                  </Button>
                )}
              </span>
            ),
          },
        ]
      : []),
  ];

  return (
    <AppShell pageName={tx("车辆", "Vehicles")} trail={trailOf(lang)}>
      <Page
        title={tx("车辆", "Vehicles")}
        action={
          canManage ? (
            <Button variant="primary" onClick={() => setDialog({ editing: null })} disabled={groups.state.status !== "ready"}>
              <Icon name="plus" />
              {tx("新增车辆", "Add vehicle")}
            </Button>
          ) : undefined
        }
      >
        <p className="page-intro">{tx("派车时只能选可用、营业牌照、保险和车检在用车日有效、车型组不低于订单的车辆。", "Only available vehicles with a commercial plate, valid insurance and inspection on the pickup date, and a vehicle class no lower than the order's can be dispatched.")}</p>
        <div className="filter-bar">
          <SelectField inline label={tx("状态", "Status")} value={status ?? "all"} options={[{ value: "all", label: tx("全部", "All") }, ...VEHICLE_STATUSES.map((value) => ({ value, label: vehicleStatusBadge(value, lang).label }))]} onChange={(value) => setParams(value === "all" ? {} : { status: value }, { replace: true })} />
        </div>
        <DataTable
          label={tx("车辆", "Vehicles")}
          columns={columns}
          rows={state.data?.items ?? []}
          rowKey={(row) => row.id}
          state={state.status === "ready" ? "ready" : state.status === "forbidden" ? "forbidden" : state.status === "error" ? "error" : "loading"}
          onRetry={reload}
          empty={<StateBlock tone="neutral" title={tx("还没有车辆", "No vehicles yet")} description={canManage ? tx("点右上角「新增车辆」登记第一辆车。", "Click “Add vehicle” at the top right to add your first vehicle.") : tx("管理员或调度登记车辆后会显示在这里。", "Vehicles appear here once an administrator or dispatcher adds them.")} />}
        />
      </Page>
      {dialog !== null && (
        <VehicleDialog
          editing={dialog.editing}
          groups={groups.state.data ?? []}
          onClose={() => setDialog(null)}
          onSaved={(vehicle) => {
            setDialog(null);
            toast(tx(`已保存 ${vehicle.plate}`, `Saved ${vehicle.plate}`));
            reload();
          }}
        />
      )}
    </AppShell>
  );
}
