/**
 * 商品的下架（要确认）和删除草稿（要确认，删了不能恢复）：列表行和编辑页标题行的「更多」共用。
 * 上架只在「上架检查」那一页做（要先看检查清单）。docs/design/pages/tenant-products.md 7.5、7.6。
 */
import { useConsoleLang } from "../../lib/console-lang-context.tsx";
import { zhEn } from "../../lib/console-lang.ts";
import { PRODUCT_CATEGORY_NAMES } from "@nozomi/domain";
import { type ReactNode, useState } from "react";
import { Link } from "react-router";
import { ApiError } from "../../api/client.ts";
import { type Product, type ProductSummary, deleteProduct, setProductPublished } from "../../api/products.ts";
import { usePortalSession } from "../../auth/PortalSession.tsx";
import { Alert } from "../../components/Alert.tsx";
import { Button } from "../../components/Button.tsx";
import { Dialog } from "../../components/Dialog.tsx";
import { useToast } from "../../components/Toast.tsx";
import { displayName, shortName } from "../../lib/master-display.ts";
import { productName } from "../../lib/product-display.ts";
import { productForbiddenText, saveFailureText } from "../../lib/product-failure.ts";
import { productPath } from "../../lib/product-paths.ts";

type Target = Pick<ProductSummary, "id" | "code" | "status" | "category" | "title" | "city">;

interface Pending {
  product: Target;
  action: "unpublish" | "delete";
  phase: "confirm" | "working" | "rejected" | "failed";
  text?: string;
}

export interface ProductActions {
  requestUnpublish(product: Target): void;
  requestDelete(product: Target): void;
  dialog: ReactNode;
  /** 要删的商品已经被别人删了等情况的页面级提示 */
  notice: ReactNode;
}

export function useProductActions(options: { onUnpublished(product: Product): void; onDeleted(product: Target): void; onStale(product: Target): void }): ProductActions {
  const lang = useConsoleLang();
  const tx = (zh: string, en: string): string => zhEn(lang, zh, en);
  const { token, handleAuthFailure } = usePortalSession();
  const toast = useToast();
  const [pending, setPending] = useState<Pending | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const confirm = async (): Promise<void> => {
    if (!pending) return;
    const { product, action } = pending;
    const name = productName(product).text;
    setPending({ product, action, phase: "working" });
    try {
      if (action === "unpublish") {
        const result = await setProductPublished(token, product.id, "unpublish");
        setPending(null);
        options.onUnpublished(result);
        toast(tx(`已下架「${shortName(name)}」`, `Unlisted “${shortName(name)}”`));
      } else {
        await deleteProduct(token, product.id);
        setPending(null);
        options.onDeleted(product);
        toast(tx(`已删除草稿「${shortName(name)}」`, `Deleted draft “${shortName(name)}”`));
      }
    } catch (err) {
      if (handleAuthFailure(err)) return;
      const verb = action === "unpublish" ? tx("下架", "Unlist") : tx("删除", "Delete");
      if (err instanceof ApiError && err.status === 404) {
        setPending(null);
        options.onDeleted(product);
        setNotice(tx(`「${name}」已经被别人删除了。`, `“${name}” was already deleted by someone else.`));
      } else if (err instanceof ApiError && err.code === "PRODUCT_NOT_DRAFT") {
        setPending({ product, action, phase: "rejected", text: tx("这个商品已经上过架，不再是草稿。不想卖的话可以下架。", "This product has been listed before and is no longer a draft. Unlist it if you don't want to sell it.") });
      } else if (err instanceof ApiError && err.code === "PRODUCT_STATE_INVALID") {
        setPending(null);
        options.onStale(product);
      } else if (err instanceof ApiError && err.status === 403) {
        setPending({ product, action, phase: "rejected", text: productForbiddenText() });
      } else {
        setPending({ product, action, phase: "failed", text: tx(`${verb}没有成功。${saveFailureText(err, verb)}`, `${verb} failed. ${saveFailureText(err, verb)}`) });
      }
    }
  };

  const close = (): void => {
    const stale = pending?.phase === "rejected" ? pending.product : null;
    setPending(null);
    if (stale) options.onStale(stale);
  };

  const product = pending?.product ?? null;
  const name = product ? productName(product).text : "";
  const working = pending?.phase === "working";
  const isDelete = pending?.action === "delete";
  const verb = isDelete ? tx("删除", "Delete") : tx("下架", "Unlist");
  const dialog = (
    <Dialog
      open={pending !== null}
      title={isDelete ? tx(`删除草稿「${name}」？`, `Delete draft “${name}”?`) : tx(`下架「${name}」？`, `Unlist “${name}”?`)}
      {...(product && isDelete ? { subtitle: `${PRODUCT_CATEGORY_NAMES[product.category]} · ${product.city ? displayName(product.city.name).text : "—"} · ${product.code}` } : {})}
      busy={working}
      onClose={close}
      footer={
        pending?.phase === "rejected" ? (
          <Button variant="secondary" data-autofocus onClick={close}>
            {tx("知道了", "Got it")}
          </Button>
        ) : (
          <>
            <Button variant="secondary" data-autofocus disabled={working} onClick={close}>
              {tx("取消", "Cancel")}
            </Button>
            <Button variant="danger" loading={working} loadingText={tx(`${verb}中…`, isDelete ? "Deleting…" : "Unlisting…")} onClick={() => void confirm()}>
              {verb}
            </Button>
          </>
        )
      }
    >
      <div role="alert">
        {pending?.phase === "rejected" && (
          <Alert kind="danger">
            <strong className="alert__title">{tx(`现在不能${verb}。`, `Can’t ${verb.toLowerCase()} now.`)}</strong>
            <span>{pending.text}</span>
          </Alert>
        )}
        {pending?.phase === "failed" && <Alert kind="danger">{pending.text}</Alert>}
      </div>
      {pending?.phase !== "rejected" &&
        (isDelete ? (
          <p>{tx("删除后不能恢复。这个商品已经填好的基础信息、服务规则和商品详情会一起删除。", "Deletion can't be undone. The basics, service rules and product details already entered are deleted with it.")}</p>
        ) : (
          <p>
            {tx("下架后，这个商品不再参与报价，不会再有新订单。", "Once unlisted, this product no longer quotes and gets no new orders. ")}<strong>{tx("已经接到的订单不受影响，仍然要照常履约。", "Orders already received are not affected and must still be fulfilled.")}</strong>{tx("之后可以重新上架，重新上架时会再检查一遍。", " You can list it again later; it is checked again then.")}
          </p>
        ))}
    </Dialog>
  );

  return {
    requestUnpublish: (target) => setPending({ product: target, action: "unpublish", phase: "confirm" }),
    requestDelete: (target) => setPending({ product: target, action: "delete", phase: "confirm" }),
    dialog,
    notice: <div role="status">{notice !== null && <Alert kind="info">{notice}</Alert>}</div>,
  };
}

/** 「更多」菜单里按状态给的项：草稿可以删除，已上架可以下架；`withCheck` 时最前面多一项「上架检查」。 */
export function ProductMoreItems({ product, actions, withCheck }: { product: Target; actions: ProductActions; withCheck: boolean }) {
  const lang = useConsoleLang();
  const tx = (zh: string, en: string): string => zhEn(lang, zh, en);
  return (
    <>
      {withCheck && (
        <Link role="menuitem" className="menu-item" to={productPath(product.id, "publish")}>
          <span className="menu-item__text">{tx("上架检查", "Listing check")}</span>
        </Link>
      )}
      {product.status === "draft" && (
        <button type="button" role="menuitem" className="menu-item menu-item--danger" onClick={() => actions.requestDelete(product)}>
          <span className="menu-item__text">{tx("删除", "Delete")}</span>
        </button>
      )}
      {product.status === "published" && (
        <button type="button" role="menuitem" className="menu-item menu-item--danger" onClick={() => actions.requestUnpublish(product)}>
          <span className="menu-item__text">{tx("下架", "Unlist")}</span>
        </button>
      )}
    </>
  );
}
