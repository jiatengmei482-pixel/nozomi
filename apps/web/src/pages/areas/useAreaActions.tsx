/**
 * 区域的停用（要确认）、启用（不用确认）、删除（要确认，删了不能恢复）：列表行和编辑页标题行共用
 * （docs/design/pages/tenant-areas.md 10.3、10.4）。
 */
import { useConsoleLang } from "../../lib/console-lang-context.tsx";
import { type ConsoleLang, zhEn } from "../../lib/console-lang.ts";
import { type ReactNode, useState } from "react";
import { Link } from "react-router";
import { ApiError } from "../../api/client.ts";
import { type AreaSummary, deleteArea, setAreaStatus } from "../../api/areas.ts";
import { usePortalSession } from "../../auth/PortalSession.tsx";
import { Alert } from "../../components/Alert.tsx";
import { Button } from "../../components/Button.tsx";
import { Dialog } from "../../components/Dialog.tsx";
import { useToast } from "../../components/Toast.tsx";
import { NETWORK_FAILURE_TEXT, networkFailureText } from "../../lib/failure.ts";
import { displayName, shortName } from "../../lib/master-display.ts";
import { PRODUCT_LIST_PATH } from "../../lib/product-paths.ts";
import { NetworkError } from "../../api/client.ts";
import { type OutsideImpact, outsideRejectedText, readOutsideImpacts, bizTypeName } from "../../lib/area-roles.ts";
import { OutsideImpacts } from "./OutsideImpacts.tsx";

export const AREA_FORBIDDEN_TEXT = "你没有权限修改区域。需要的话，请联系你们的管理员开通。";
export const AREA_FORBIDDEN_TEXT_EN = "You don’t have permission to change areas. Ask your administrator for access if needed.";

interface Pending {
  area: AreaSummary;
  action: "disable" | "delete";
  phase: "confirm" | "working" | "rejected" | "failed";
  text?: string;
  /** 被拒的原因是有已上架的商品在用：给一个去看这些商品的链接 */
  inUse?: boolean;
  /** 被拒的原因是已上架商品的报价区域会超出运营区域（M8-20）：列出受影响的商品和区域 */
  outside?: OutsideImpact[];
  title?: string;
}

export interface AreaActions {
  requestDisable(area: AreaSummary): void;
  requestDelete(area: AreaSummary): void;
  enable(area: AreaSummary): Promise<void>;
  enablingId: string | null;
  dialog: ReactNode;
  /** 启用没成功、或要删的区域已经被别人删了时的页面级提示 */
  notice: ReactNode;
}

function failureReason(err: unknown, action: string, lang: ConsoleLang): string {
  if (lang === "en") return err instanceof NetworkError ? networkFailureText("en") : "The system could not do this right now. Please try again later.";
  return err instanceof NetworkError ? NETWORK_FAILURE_TEXT : `系统暂时无法${action}，请稍后再试。`;
}

export function useAreaActions(options: { onChanged(area: AreaSummary): void; onDeleted(area: AreaSummary): void }): AreaActions {
  const lang = useConsoleLang();
  const tx = (zh: string, en: string): string => zhEn(lang, zh, en);
  const forbidden = lang === "en" ? AREA_FORBIDDEN_TEXT_EN : AREA_FORBIDDEN_TEXT;
  const { token, handleAuthFailure } = usePortalSession();
  const toast = useToast();
  const [pending, setPending] = useState<Pending | null>(null);
  const [enablingId, setEnablingId] = useState<string | null>(null);
  const [notice, setNotice] = useState<{ kind: "danger" | "info"; text: string } | null>(null);

  const confirm = async (): Promise<void> => {
    if (!pending) return;
    const { area, action } = pending;
    const name = displayName(area.name, lang).text;
    setPending({ area, action, phase: "working" });
    try {
      if (action === "disable") {
        const result = await setAreaStatus(token, area.id, "disable");
        setPending(null);
        options.onChanged(result);
        toast(tx(`已停用「${shortName(name)}」`, `Disabled “${shortName(name)}”`));
      } else {
        await deleteArea(token, area.id);
        setPending(null);
        options.onDeleted(area);
        toast(tx(`已删除区域「${shortName(name)}」`, `Deleted area “${shortName(name)}”`));
      }
    } catch (err) {
      if (handleAuthFailure(err)) return;
      const verb = action === "disable" ? "停用" : "删除";
      const verbEn = action === "disable" ? "Disabling" : "Deleting";
      if (err instanceof ApiError && err.status === 404 && action === "delete") {
        setPending(null);
        options.onDeleted(area);
        setNotice({ kind: "info", text: tx(`「${name}」已经被别人删除了。`, `“${name}” was already deleted by someone else.`) });
      } else if (err instanceof ApiError && err.code === "PRICING_AREA_OUTSIDE_OPERATING") {
        const said = outsideRejectedText(action, lang);
        setPending({ area, action, phase: "rejected", title: said.title, text: said.text, outside: readOutsideImpacts(err.details) });
      } else if (err instanceof ApiError && err.code === "AREA_IN_USE") {
        const count = err.details["published_product_count"];
        const who = typeof count === "number" ? `有 ${count} 个已上架的商品在用这个区域。` : "有已上架的商品在用这个区域。";
        const whoEn = typeof count === "number" ? `${count} listed product(s) use this area.` : "Listed products use this area.";
        setPending({ area, action, phase: "rejected", inUse: true, text: tx(`${who}请先把这些商品下架，或在商品里去掉这个区域${action === "delete" ? "，再回来删除" : ""}。`, `${whoEn} Unlist these products first, or remove this area from them${action === "delete" ? ", then come back to delete it" : ""}.`) });
      } else if (err instanceof ApiError && err.status === 403) {
        setPending({ area, action, phase: "rejected", text: forbidden });
      } else {
        setPending({ area, action, phase: "failed", text: tx(`${verb}没有成功。${failureReason(err, verb, lang)}`, `${verbEn} failed. ${failureReason(err, verb, lang)}`) });
      }
    }
  };

  const enable = async (area: AreaSummary): Promise<void> => {
    if (enablingId !== null) return;
    const name = displayName(area.name, lang).text;
    setEnablingId(area.id);
    setNotice(null);
    try {
      const result = await setAreaStatus(token, area.id, "enable");
      options.onChanged(result);
      toast(tx(`已启用「${shortName(name)}」`, `Enabled “${shortName(name)}”`));
    } catch (err) {
      if (handleAuthFailure(err)) return;
      if (err instanceof ApiError && err.code === "MASTER_DATA_NOT_READY") {
        setNotice({ kind: "danger", text: tx(`「${name}」所属的城市「${displayName(area.city.name).text}」已被平台停用，不能启用。`, `The city of “${name}” (${displayName(area.city.name, lang).text}) has been disabled by the platform, so it can’t be enabled.`) });
      } else if (err instanceof ApiError && err.status === 403) setNotice({ kind: "danger", text: forbidden });
      else if (err instanceof ApiError && err.status === 404) setNotice({ kind: "danger", text: tx(`找不到「${name}」，它可能已被删除。`, `“${name}” was not found; it may have been deleted.`) });
      else setNotice({ kind: "danger", text: tx(`启用「${name}」没有成功。${failureReason(err, "启用", lang)}`, `Enabling “${name}” failed. ${failureReason(err, "启用", lang)}`) });
    } finally {
      setEnablingId(null);
    }
  };

  const area = pending?.area ?? null;
  const name = area ? displayName(area.name, lang).text : "";
  const working = pending?.phase === "working";
  const isDelete = pending?.action === "delete";
  const verb = isDelete ? tx("删除", "Delete") : tx("停用", "Disable");
  const unpublishedUsers = area ? (area.usage?.product_count ?? 0) - (area.usage?.published_product_count ?? 0) : 0;
  const dialog = (
    <Dialog
      open={pending !== null}
      title={tx(`${verb}区域「${name}」？`, `${verb} area “${name}”?`)}
      {...(area && isDelete ? { subtitle: `${displayName(area.city.name, lang).text} · ${bizTypeName(area.biz_type, lang)}` } : {})}
      busy={working}
      onClose={() => setPending(null)}
      footer={
        pending?.phase === "rejected" ? (
          <Button variant="secondary" data-autofocus onClick={() => setPending(null)}>
            {tx("知道了", "Got it")}
          </Button>
        ) : (
          <>
            <Button variant="secondary" data-autofocus disabled={working} onClick={() => setPending(null)}>
              {tx("取消", "Cancel")}
            </Button>
            <Button variant="danger" loading={working} loadingText={tx(`${verb}中…`, isDelete ? "Deleting…" : "Disabling…")} onClick={() => void confirm()}>
              {verb}
            </Button>
          </>
        )
      }
    >
      <div role="alert">
        {pending?.phase === "rejected" && (
          <Alert kind="danger">
            <strong className="alert__title">{pending.title ?? tx(`现在不能${verb}。`, `Can’t ${verb.toLowerCase()} now.`)}</strong>
            <span>{pending.text}</span>
            {pending.outside && <OutsideImpacts impacts={pending.outside} />}
            {pending.inUse && area && (
              <span className="alert__actions">
                <Link className="link" to={`${PRODUCT_LIST_PATH}?area=${area.id}&status=published`}>
                  {tx("查看这些商品", "View these products")}
                </Link>
              </span>
            )}
          </Alert>
        )}
        {pending?.phase === "failed" && <Alert kind="danger">{pending.text}</Alert>}
      </div>
      {pending && pending.phase !== "rejected" && area && (
        <p>
          {isDelete
            ? tx(`删除后不能恢复。这个区域的 ${area.operate_polygon_count} 块营运区、${area.forbid_polygon_count} 块禁行区会一起删除。只是暂时不用的话，可以改为停用。`, `Deletion can’t be undone. This area’s ${area.operate_polygon_count} service zone(s) and ${area.forbid_polygon_count} excluded zone(s) are deleted with it. If you just don’t need it for now, disable it instead.`)
            : tx("停用后，建商品时不能再选这个区域，报价时也不再使用它。区域和它的图形都保留，之后可以重新启用。", "Once disabled, this area can’t be selected for new products and is no longer used for quotes. The area and its shapes are kept, and you can enable it again later.")}
        </p>
      )}
      {pending && pending.phase !== "rejected" && area && isDelete && unpublishedUsers > 0 && (
        <p>
          <strong>{tx(`有 ${unpublishedUsers} 个没上架的商品选了这个区域，删除后它们会少掉这个区域。`, `${unpublishedUsers} unlisted product(s) selected this area; it will be removed from them after deletion.`)}</strong>{" "}
          <Link className="link" to={`${PRODUCT_LIST_PATH}?area=${area.id}`}>
            {tx("查看这些商品", "View these products")}
          </Link>
        </p>
      )}
    </Dialog>
  );

  const noticeNode = (
    <div role={notice?.kind === "info" ? "status" : "alert"}>
      {notice && (
        <Alert kind={notice.kind}>
          <span>{notice.text}</span>
          <span className="alert__actions">
            <Button variant="text" size="sm" onClick={() => setNotice(null)}>
              {tx("知道了", "Got it")}
            </Button>
          </span>
        </Alert>
      )}
    </div>
  );

  return {
    requestDisable: (target) => setPending({ area: target, action: "disable", phase: "confirm" }),
    requestDelete: (target) => setPending({ area: target, action: "delete", phase: "confirm" }),
    enable,
    enablingId,
    dialog,
    notice: noticeNode,
  };
}

/** 「更多」菜单里的三项：停用 / 启用、删除。 */
export function AreaMoreItems({ area, actions }: { area: AreaSummary; actions: AreaActions }) {
  const lang = useConsoleLang();
  const tx = (zh: string, en: string): string => zhEn(lang, zh, en);
  return (
    <>
      {area.status === "active" ? (
        <button type="button" role="menuitem" className="menu-item" onClick={() => actions.requestDisable(area)}>
          <span className="menu-item__text">{tx("停用", "Disable")}</span>
        </button>
      ) : (
        <button type="button" role="menuitem" className="menu-item" onClick={() => void actions.enable(area)}>
          <span className="menu-item__text">{tx("启用", "Enable")}</span>
        </button>
      )}
      <button type="button" role="menuitem" className="menu-item menu-item--danger" onClick={() => actions.requestDelete(area)}>
        <span className="menu-item__text">{tx("删除", "Delete")}</span>
      </button>
    </>
  );
}
