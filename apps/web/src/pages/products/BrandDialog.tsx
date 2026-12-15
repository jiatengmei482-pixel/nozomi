/** 新建子品牌（docs/design/pages/tenant-products.md 4.2）：名称 + 结算币种。币种创建后不能改，对话框里明确提醒。 */
import { useConsoleLang } from "../../lib/console-lang-context.tsx";
import { zhEn } from "../../lib/console-lang.ts";
import { PRODUCT_LIMITS, hasVisibleText } from "@nozomi/domain";
import { type FormEvent, useId, useRef, useState } from "react";
import { ApiError } from "../../api/client.ts";
import { type Brand, alreadyCreatedId, createBrand, listBrands, renameBrand } from "../../api/products.ts";
import { usePortalSession } from "../../auth/PortalSession.tsx";
import { Alert } from "../../components/Alert.tsx";
import { Button } from "../../components/Button.tsx";
import { Dialog } from "../../components/Dialog.tsx";
import { FieldErrors } from "../../components/FormFields.tsx";
import { useToast } from "../../components/Toast.tsx";
import { saveFailureText } from "../../lib/product-failure.ts";
import { currencyOptions } from "../../lib/product-display.ts";

export function BrandDialog({ onClose, onCreated }: { onClose(): void; onCreated(brand: Brand): void }) {
  const lang = useConsoleLang();
  const tx = (zh: string, en: string): string => zhEn(lang, zh, en);
  const id = useId();
  const toast = useToast();
  const { token, handleAuthFailure } = usePortalSession();
  const [name, setName] = useState("");
  const [currency, setCurrency] = useState("");
  const [attempted, setAttempted] = useState(false);
  const [working, setWorking] = useState(false);
  const [taken, setTaken] = useState(false);
  const [failure, setFailure] = useState<string | null>(null);
  const key = useRef(crypto.randomUUID());

  const trimmed = name.trim();
  const nameErrors = [
    ...(attempted && !hasVisibleText(trimmed) ? [tx("请填写名称", "Enter a name")] : []),
    ...(trimmed.length > PRODUCT_LIMITS.maxBrandNameLength ? [tx(`名称最多 ${PRODUCT_LIMITS.maxBrandNameLength} 个字`, `Names can have at most ${PRODUCT_LIMITS.maxBrandNameLength} characters`)] : []),
    ...(taken ? [tx("已经有同名的子品牌，请换一个名字", "A sub-brand with this name already exists; choose another name")] : []),
  ];
  const currencyErrors = attempted && currency === "" ? [tx("请选择结算币种", "Choose a settlement currency")] : [];

  /**
   * 新建。上一次其实建成了、只是应答没收到时（后端说这个幂等键已经建成了一条）：接上已经建好的那个子品牌——
   * 名称改过就改成现在填的；它已经不在了，就换一个幂等键重新新建。币种创建后不能改，所以币种不一样时照实报错。
   */
  const create = async (): Promise<Brand> => {
    try {
      return await createBrand(token, { name: trimmed, currency }, key.current);
    } catch (err) {
      const createdId = alreadyCreatedId(err);
      if (createdId === null) throw err;
      const existing = (await listBrands(token)).find((brand) => brand.id === createdId);
      if (!existing || existing.currency !== currency) {
        key.current = crypto.randomUUID();
        return createBrand(token, { name: trimmed, currency }, key.current);
      }
      return existing.name === trimmed ? existing : renameBrand(token, existing.id, existing.version, trimmed);
    }
  };

  const submit = async (event: FormEvent): Promise<void> => {
    event.preventDefault();
    if (working) return;
    setAttempted(true);
    setFailure(null);
    if (!hasVisibleText(trimmed) || trimmed.length > PRODUCT_LIMITS.maxBrandNameLength) return document.getElementById(`${id}-name`)?.focus();
    if (currency === "") return document.getElementById(`${id}-currency`)?.focus();
    setWorking(true);
    try {
      const brand = await create();
      toast(tx(`已新建子品牌「${brand.name}」`, `Created sub-brand “${brand.name}”`));
      onCreated(brand);
    } catch (err) {
      if (handleAuthFailure(err)) return;
      if (err instanceof ApiError && err.code === "BRAND_NAME_TAKEN") {
        setTaken(true);
        document.getElementById(`${id}-name`)?.focus();
      } else if (err instanceof ApiError && err.status === 403) setFailure(tx("你没有权限新建子品牌。请联系你们的管理员。", "You don't have permission to create sub-brands. Contact your administrator."));
      else setFailure(saveFailureText(err, tx("新建", "Create")));
    } finally {
      setWorking(false);
    }
  };

  return (
    <Dialog
      open
      size="form"
      title={tx("新建子品牌", "New sub-brand")}
      busy={working}
      dismissOnBackdrop={false}
      onClose={onClose}
      footer={
        <>
          <Button variant="secondary" disabled={working} onClick={onClose}>
            {tx("取消", "Cancel")}
          </Button>
          <Button type="submit" form={`${id}-form`} variant="primary" loading={working} loadingText={tx("新建中…", "Creating…")}>
            {tx("新建", "Create")}
          </Button>
        </>
      }
    >
      <form className="form" id={`${id}-form`} noValidate onSubmit={(event) => void submit(event)}>
        <div role="alert">{failure !== null && <Alert kind="danger">{failure}</Alert>}</div>
        <div className="field">
          <label className="field__label" htmlFor={`${id}-name`}>
            {tx("名称", "Name")}
            <span className="field__required" aria-hidden="true">
              {" *"}
            </span>
          </label>
          <input
            className="input"
            id={`${id}-name`}
            data-autofocus
            required
            autoComplete="off"
            readOnly={working}
            aria-invalid={nameErrors.length > 0 || undefined}
            aria-describedby={`${id}-name-error ${id}-name-hint`}
            value={name}
            onChange={(event) => {
              setName(event.target.value);
              setTaken(false);
            }}
          />
          <FieldErrors id={`${id}-name-error`} errors={nameErrors} />
          <p className="field__hint" id={`${id}-name-hint`}>
            {tx("你们对外用的品牌名。只有一个品牌的话，填公司或车队的名字就行。", "The brand name you use publicly. If you have only one brand, just use your company or fleet name.")}
          </p>
        </div>
        <div className="field">
          <label className="field__label" htmlFor={`${id}-currency`}>
            {tx("结算币种", "Settlement currency")}
            <span className="field__required" aria-hidden="true">
              {" *"}
            </span>
          </label>
          <select className="input select" id={`${id}-currency`} required disabled={working} aria-invalid={currencyErrors.length > 0 || undefined} aria-describedby={`${id}-currency-error ${id}-currency-hint`} value={currency} onChange={(event) => setCurrency(event.target.value)}>
            <option value="">{tx("请选择", "Choose")}</option>
            {currencyOptions(lang).map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
          <FieldErrors id={`${id}-currency-error`} errors={currencyErrors} />
          <p className="field__hint" id={`${id}-currency-hint`}>
            {tx("这个子品牌下所有商品的价格都用这种币种填写，平台也按它跟你们结算。", "All prices of products under this sub-brand are entered in this currency, and the platform settles with you in it.")}
          </p>
        </div>
        <Alert kind="warning">
          <strong className="alert__title">{tx("币种创建后不能修改。", "The currency can't be changed after creation.")}</strong>
          <span>{tx("选错了只能另建一个子品牌。", "If it's wrong, you'll have to create another sub-brand.")}</span>
        </Alert>
      </form>
    </Dialog>
  );
}
