/**
 * 从区域共享库引用（M8-31，ADR 0083）：选城市、按名称搜 → 选一个 → 定名称、业务类型、用途 → 在自己名下建一个副本。
 * 共享库只有名称和形状，不显示是哪家供应商建的；引用后副本是你自己的区域，来源以后改图形不会悄悄改你的。
 * 引用前看得到形状（M8-46）：列表里每一项可以展开「看形状」，选定之后的确认步骤也画出形状。
 */
import { AREA_BIZ_TYPES, AREA_ROLES, type AreaBizType, type AreaRole } from "@nozomi/domain";
import { type FormEvent, useEffect, useId, useMemo, useState } from "react";
import { ApiError, NetworkError } from "../../api/client.ts";
import { type Area, type SharedArea, createAreaFromShared, listSharedAreas } from "../../api/areas.ts";
import type { City } from "../../api/master.ts";
import { usePortalSession } from "../../auth/PortalSession.tsx";
import { Alert } from "../../components/Alert.tsx";
import { Button } from "../../components/Button.tsx";
import { Combobox } from "../../components/Combobox.tsx";
import { Dialog } from "../../components/Dialog.tsx";
import { useToast } from "../../components/Toast.tsx";
import { NETWORK_FAILURE_TEXT, networkFailureText } from "../../lib/failure.ts";
import { bizTypeName, roleName } from "../../lib/area-roles.ts";
import { useConsoleLang } from "../../lib/console-lang-context.tsx";
import { zhEn } from "../../lib/console-lang.ts";
import { displayName } from "../../lib/master-display.ts";
import { newIdempotencyKey } from "../../lib/site-display.ts";
import { cityOption } from "../master/shared.tsx";
import type { AreaOverviewMapProps } from "./AreaOverviewMap.tsx";
import { SharedAreaPreview, sharedAreaPieces } from "./SharedAreaPreview.tsx";

export interface SharedAreaDialogProps {
  open: boolean;
  cities: readonly City[] | null;
  /** 城市没有取回来（网络、服务器出错）：城市框里说加载失败，不一直转圈 */
  citiesFailed?: boolean;
  /** 新建页里打开时：预先选好的城市和要引用的那一个（相似提示里点「引用」） */
  initial?: { cityId: string; picked?: SharedArea | null };
  onClose(): void;
  onCreated(area: Area): void;
  /** 测试、换底图用（形状预览的地图） */
  surfaceFactory?: AreaOverviewMapProps["surfaceFactory"];
}

export function SharedAreaDialog({ open, cities, citiesFailed = false, initial, onClose, onCreated, surfaceFactory }: SharedAreaDialogProps) {
  const lang = useConsoleLang();
  const tx = (zh: string, en: string): string => zhEn(lang, zh, en);
  const { token, handleAuthFailure } = usePortalSession();
  const toast = useToast();
  const ids = { q: useId(), name: useId(), biz: useId(), role: useId(), preview: useId() };
  // 城市选项和其他选城市的地方同一种写法（显示名按 中文 → 英语 → 日语，旁边是城市编码；用任意一种语言的名称都能搜到）
  const cityOptions = useMemo(() => (cities ?? []).filter((city) => city.status === "active").map(cityOption), [cities]);
  const [cityId, setCityId] = useState(initial?.cityId ?? "");
  const [q, setQ] = useState("");
  const [results, setResults] = useState<{ items: SharedArea[]; truncated: boolean } | null>(null);
  const [searching, setSearching] = useState(false);
  const [picked, setPicked] = useState<SharedArea | null>(initial?.picked ?? null);
  // 列表里展开「看形状」的那一个（一次只展开一个）
  const [previewId, setPreviewId] = useState<string | null>(null);
  const [name, setName] = useState(initial?.picked ? displayName(initial.picked.name).text : "");
  const [bizType, setBizType] = useState<AreaBizType>("general");
  const [role, setRole] = useState<AreaRole>("both");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  // 每选一个来源用一个幂等键：同一个来源重试原样返回，换一个来源不会撞上上一次的键
  const [key, setKey] = useState(newIdempotencyKey);
  useEffect(() => setKey(newIdempotencyKey()), [picked?.id]);

  useEffect(() => {
    if (!open) return;
    setCityId(initial?.cityId ?? "");
    setPicked(initial?.picked ?? null);
    setName(initial?.picked ? displayName(initial.picked.name).text : "");
    setResults(null);
    setPreviewId(null);
    setError(null);
    setBizType("general");
    setRole("both");
  }, [open, initial?.cityId, initial?.picked]);

  const failure = (err: unknown, action: string): string => {
    if (err instanceof NetworkError) return lang === "en" ? networkFailureText("en") : NETWORK_FAILURE_TEXT;
    if (err instanceof ApiError && err.code === "AREA_NAME_TAKEN") return tx("这个城市里你已经有同名的区域了，请改个名字再引用。", "You already have an area with this name in this city. Rename it, then use it.");
    if (err instanceof ApiError && err.code === "SHARED_AREA_IS_YOURS") return tx("这块区域你名下已经有了（共享库里保留的就是你自己建的那份），直接用它即可，不用再引用。", "You already own this area (the copy kept in the shared library is the one you created). Just use it; no need to add it again.");
    if (err instanceof ApiError && err.status === 404) return tx("这个区域已经不在共享库里了（可能被停用），请换一个。", "This area is no longer in the shared library (it may have been disabled). Choose another.");
    if (err instanceof ApiError && err.code === "MASTER_DATA_NOT_READY") return tx("这个城市已被平台停用，不能在它下面新增区域。", "This city has been disabled by the platform, so new areas can't be added under it.");
    return tx(`系统暂时无法${action}，请稍后再试。`, "The system could not do this right now. Please try again later.");
  };

  const search = async (event?: FormEvent): Promise<void> => {
    event?.preventDefault();
    if (cityId === "") return;
    setSearching(true);
    setError(null);
    setPreviewId(null);
    try {
      setResults(await listSharedAreas(token, cityId, q));
    } catch (err) {
      if (!handleAuthFailure(err)) setError(failure(err, tx("查询共享库", "Search shared library")));
    } finally {
      setSearching(false);
    }
  };

  const submit = async (event: FormEvent): Promise<void> => {
    event.preventDefault();
    if (!picked) return;
    if (name.trim() === "") {
      setError(tx("请填写区域名称。", "Enter an area name."));
      return;
    }
    setBusy(true);
    setError(null);
    try {
      const sameName = name.trim() === displayName(picked.name).text;
      const area = await createAreaFromShared(token, { shared_area_id: picked.id, name: sameName ? null : { zh: name.trim() }, biz_type: bizType, role }, key);
      // 选的那份被平台标为重复（M8-31b）：后端改为复制了保留的那份，应答里的来源和选的不同，说一声
      const redirectedTo = redirectedName(area, picked.id, sameName);
      if (redirectedTo !== undefined) toast(redirectedTo === null ? tx("你选的那份已被平台合并，已改为引用共享库里保留的同一块区域", "The one you chose was merged by the platform; the copy kept in the shared library was used instead") : tx(`你选的那份已被平台合并，已改为引用「${redirectedTo}」`, `The one you chose was merged by the platform; “${redirectedTo}” was used instead`));
      onCreated(area);
    } catch (err) {
      if (!handleAuthFailure(err)) setError(failure(err, tx("引用这个区域", "Add this area")));
    } finally {
      setBusy(false);
    }
  };

  return (
    <Dialog
      open={open}
      size="form"
      title={tx("从共享库引用区域", "Use an area from the shared library")}
      busy={busy}
      onClose={onClose}
      footer={
        picked ? (
          <>
            <Button variant="secondary" onClick={() => setPicked(null)} disabled={busy}>
              {tx("换一个", "Choose another")}
            </Button>
            <Button variant="primary" type="submit" form="shared-area-form" loading={busy} loadingText={tx("引用中…", "Adding…")}>
              {tx("引用到我的区域", "Add to my areas")}
            </Button>
          </>
        ) : (
          <Button variant="secondary" onClick={onClose}>
            {tx("取消", "Cancel")}
          </Button>
        )
      }
    >
      <p className="field__hint">{tx("共享库里是各家供应商画好的区域，只有名称和形状，不显示是谁建的，也不带价格。引用 = 复制一份到你名下；来源以后改了形状，你的区域不会跟着变，会提示你是否切换。", "The shared library holds areas drawn by suppliers: only names and shapes, without who created them or any prices. Using one copies it into your account; if the source shape changes later, yours stays the same and you'll be asked whether to switch.")}</p>
      {error !== null && <Alert kind="danger">{error}</Alert>}
      {picked === null ? (
        <form className="shared-area__search" onSubmit={(event) => void search(event)}>
          <Combobox
            label={tx("城市", "City")}
            placeholder={tx("请选择城市", "Choose a city")}
            options={cityOptions}
            value={cityId === "" ? null : cityId}
            onChange={(value) => setCityId(value ?? "")}
            loading={cities === null && !citiesFailed}
            loadFailed={cities === null && citiesFailed}
            emptyText={tx("平台还没有启用中的城市", "The platform has no active cities yet")}
          />
          <div className="field">
            <label className="field__label" htmlFor={ids.q}>{tx("名称（选填）", "Name (optional)")}</label>
            <input id={ids.q} className="input" value={q} maxLength={100} onChange={(event) => setQ(event.target.value)} />
          </div>
          <Button variant="secondary" type="submit" disabled={cityId === ""} loading={searching} loadingText={tx("查询中…", "Searching…")}>
            {tx("查询共享库", "Search shared library")}
          </Button>
          {results !== null && (
            <div className="shared-area__results" aria-live="polite">
              {results.items.length === 0 ? (
                <p className="field__hint">{tx("这个城市的共享库里还没有符合条件的区域，可以自己新建（新建的会自动进共享库）。", "No matching areas in this city's shared library yet. You can create your own (new areas are added to the shared library automatically).")}</p>
              ) : (
                <ul className="shared-area__list" aria-label={tx("共享区域", "Shared areas")}>
                  {results.items.map((item) => {
                    const shown = displayName(item.name, lang);
                    const expanded = previewId === item.id;
                    const panelId = `${ids.preview}-${item.id}`;
                    return (
                      <li key={item.id} className={expanded ? "shared-area__item shared-area__item--expanded" : "shared-area__item"}>
                        <p className="shared-area__name">
                          {expanded && <span className="area-dot area-color--0" aria-hidden="true" />}
                          <span lang={shown.lang}>{shown.text}</span>
                        </p>
                        <p className="shared-area__pieces">{sharedAreaPieces(item)}</p>
                        <div className="shared-area__actions">
                          <Button size="sm" aria-expanded={expanded} aria-controls={expanded ? panelId : undefined} aria-label={tx(`${expanded ? "收起" : "看"}「${shown.text}」的形状`, `${expanded ? "Hide" : "Show"} the shape of “${shown.text}”`)} onClick={() => setPreviewId(expanded ? null : item.id)}>
                            {expanded ? tx("收起形状", "Hide shape") : tx("看形状", "Show shape")}
                          </Button>
                          <Button
                            size="sm"
                            aria-label={tx(`引用「${shown.text}」`, `Use “${shown.text}”`)}
                            onClick={() => {
                              setPicked(item);
                              setName(shown.text);
                            }}
                          >
                            {tx("引用", "Use")}
                          </Button>
                        </div>
                        {expanded && (
                          <div id={panelId} className="shared-area__preview">
                            <SharedAreaPreview area={item} {...(surfaceFactory ? { surfaceFactory } : {})} />
                          </div>
                        )}
                      </li>
                    );
                  })}
                </ul>
              )}
              {results.truncated && <p className="field__hint">{tx("只显示了最近修改的 50 个，请输入名称缩小范围。", "Only the 50 most recently modified are shown. Enter a name to narrow it down.")}</p>}
            </div>
          )}
        </form>
      ) : (
        <form id="shared-area-form" className="shared-area__confirm" onSubmit={(event) => void submit(event)}>
          <p className="shared-area__name">
            <span className="area-dot area-color--0" aria-hidden="true" />
            <span>
              {tx("引用「", "Use “")}<span lang={displayName(picked.name, lang).lang}>{displayName(picked.name, lang).text}</span>{tx(`」（${sharedAreaPieces(picked)}）`, `” (${sharedAreaPieces(picked, "en")})`)}
            </span>
          </p>
          <div className="shared-area__preview">
            <SharedAreaPreview area={picked} {...(surfaceFactory ? { surfaceFactory } : {})} />
          </div>
          <div className="field">
            <label className="field__label" htmlFor={ids.name}>{tx("在你这里叫什么", "Name in your account")}</label>
            <input id={ids.name} className="input" value={name} maxLength={100} onChange={(event) => setName(event.target.value)} />
          </div>
          <div className="field">
            <label className="field__label" htmlFor={ids.biz}>{tx("业务类型", "Business type")}</label>
            <select id={ids.biz} className="input select" value={bizType} onChange={(event) => setBizType(event.target.value as AreaBizType)}>
              {AREA_BIZ_TYPES.map((value) => (
                <option key={value} value={value}>{bizTypeName(value, lang)}</option>
              ))}
            </select>
          </div>
          <div className="field">
            <label className="field__label" htmlFor={ids.role}>{tx("用途", "Purpose")}</label>
            <select id={ids.role} className="input select" value={role} onChange={(event) => setRole(event.target.value as AreaRole)}>
              {AREA_ROLES.map((value) => (
                <option key={value} value={value}>{roleName(value, lang)}</option>
              ))}
            </select>
          </div>
        </form>
      )}
    </Dialog>
  );
}

/**
 * 引用后实际的来源和选的不同（被平台转到保留的那份）时，给提示用的名称：没改名时副本的名称就是保留那份的名称；
 * 改了名拿不到保留那份的名称，为 null。来源和选的相同时为 undefined（不用提示）。
 */
export function redirectedName(area: Area, pickedId: string, sameName: boolean): string | null | undefined {
  const source = area.shared_source?.shared_area_id;
  if (source === undefined || source.toLowerCase() === pickedId.toLowerCase()) return undefined;
  return sameName ? displayName(area.name).text : null;
}
