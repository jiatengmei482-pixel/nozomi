/**
 * ① 基础信息（docs/design/pages/tenant-products.md 第 4 节）：
 * 创建后不能修改的四项（子品牌、城市、品类、接送点），服务区域（顺序就是优先级）、车型组（各选一个「人数 / 行李数」）、调度人。
 * 新建页第一次保存 = 创建商品；之后每次保存只带区域、车型组、调度人。
 */
import { useConsoleLang } from "../../lib/console-lang-context.tsx";
import { zhEn } from "../../lib/console-lang.ts";
import { AREA_BIZ_TYPE_NAMES, type AreaBizType, type LocalizedText, type MasterDataStatus, PRODUCT_CATEGORY_NAMES, PRODUCT_LIMITS, type ServiceCategory, VEHICLE_GRADES, areaUsableByCategory, emptyServiceRules, isPhoneNumber, publishCheck } from "@nozomi/domain";
import { type ReactNode, useEffect, useMemo, useRef, useState } from "react";
import { Link, useLocation } from "react-router";
import { type AreaSummary, listTenantCities } from "../../api/areas.ts";
import type { City, Place, VehicleGroup } from "../../api/master.ts";
import { ApiError } from "../../api/client.ts";
import { type Brand, type Product, type ProductPatch, alreadyCreatedId, createProduct, getProduct, listAllAreas, listBrands, listPickupPlaces, patchProduct } from "../../api/products.ts";
import { usePortalSession } from "../../auth/PortalSession.tsx";
import { Alert } from "../../components/Alert.tsx";
import { Attributions, placeSources } from "../../components/Attribution.tsx";
import { Button, IconButton, LinkButton } from "../../components/Button.tsx";
import { Combobox } from "../../components/Combobox.tsx";
import { FieldErrors, RadioGroup, StaticField } from "../../components/FormFields.tsx";
import { Icon } from "../../components/Icon.tsx";
import { PickerPanel } from "../../components/PickerPanel.tsx";
import { StatusBadge } from "../../components/StatusBadge.tsx";
import { AREA_LIST_PATH, AREA_NEW_PATH, areaEditPath } from "../../lib/area-paths.ts";
import { PLACE_TYPE_NAMES, countryLabel, displayName, pickupNoMatchText, sampleModelNames, vehicleGradeName } from "../../lib/master-display.ts";
import { placeQueryMatches } from "../../lib/place-search.ts";
import { brandLabel, categoryName as categoryNameOf, checkReasons, comboText, productName } from "../../lib/product-display.ts";
import type { ServerIssue } from "../../lib/product-failure.ts";
import { useLoad } from "../../lib/use-load.ts";
import { useTenantCan } from "../../lib/use-master-access.ts";
import { BrandDialog } from "./BrandDialog.tsx";
import { CharterAirportsCard } from "./CharterAirportsCard.tsx";
import { type StepController, StepShell } from "./StepShell.tsx";
import { type ProductFrame, type StepProblem, stepMissing } from "./frame.ts";
import { AreaMapButton } from "../areas/AreaMapDialog.tsx";
import { hiddenOperatingText, pricingCapable, roleOf } from "../../lib/area-roles.ts";

const CATEGORY_OPTIONS_EN: readonly { value: ServiceCategory; label: string; hint: string }[] = [
  { value: "airport_transfer", label: "Airport transfer", hint: "Airport or station ↔ city, as pickups and drop-offs. One product per airport or station." },
  { value: "point_to_point", label: "Point to point", hint: "Between any two points in the city; both pickup and drop-off must be in the service areas." },
  { value: "charter", label: "Charter", hint: "A vehicle by the hour, sold as packages (e.g. 5 hours, 10 hours)." },
];
const CATEGORY_OPTIONS: readonly { value: ServiceCategory; label: string; hint: string }[] = [
  { value: "airport_transfer", label: PRODUCT_CATEGORY_NAMES.airport_transfer, hint: "机场或车站 ↔ 市内，分接和送。一个商品对应一个机场或车站。" },
  { value: "point_to_point", label: PRODUCT_CATEGORY_NAMES.point_to_point, hint: "市内任意两点之间，上车点和下车点都要在服务区域里。" },
  { value: "charter", label: PRODUCT_CATEGORY_NAMES.charter, hint: "按小时包一辆车，卖的是套餐（如 5 小时、10 小时）。" },
];

interface AreaPick {
  id: string;
  name: LocalizedText;
  biz: AreaBizType;
  status: MasterDataStatus;
}
interface GroupPick {
  id: string;
  /** 选的组合，写成「人数-行李数」；还没选是空的 */
  combo: string;
}
interface DispatcherRow {
  name: string;
  phone: string;
}
type GroupInfo = Pick<VehicleGroup, "id" | "code" | "name" | "grade" | "seats" | "sample_models" | "combos" | "status">;

const comboKey = (passengers: number, luggage: number): string => `${passengers}-${luggage}`;
const cleanDispatchers = (rows: readonly DispatcherRow[]): DispatcherRow[] => rows.map((row) => ({ name: row.name.trim(), phone: row.phone.trim() })).filter((row) => row.name !== "" || row.phone !== "");
const gradeOrder = (group: GroupInfo): string => `${VEHICLE_GRADES.indexOf(group.grade)}|${String(group.seats).padStart(3, "0")}|${group.code}`;

function Warning({ children }: { children: ReactNode }) {
  const lang = useConsoleLang();
  const tx = (zh: string, en: string): string => zhEn(lang, zh, en);
  return (
    <p className="field__hint field__hint--warning">
      <Icon name="alert-triangle" />
      <span>{children}</span>
    </p>
  );
}

export function BasicStep({ frame }: { frame: ProductFrame }) {
  const lang = useConsoleLang();
  const tx = (zh: string, en: string): string => zhEn(lang, zh, en);
  const en = (message: string): string => (lang === "en" && /[一-鿿]/.test(message) ? "This item doesn’t meet the requirements" : message);
  /** 运营后台只读查看：说明文字不对供应商说「你」，不教怎么填（M1-13） */
  const onPlatform = frame.source.portal === "platform";
  const { product, readOnly } = frame;
  const creating = product === null;
  const { token } = usePortalSession();
  const location = useLocation();
  const canManageBrands = useTenantCan("brand.manage");
  const canManageAreas = useTenantCan("area.manage");
  const canReadAreas = useTenantCan("area.read");

  const brands = useLoad<Brand[]>("tenant-brands", creating ? listBrands : null);
  const cities = useLoad<City[]>("tenant-cities-active", creating ? (authToken) => listTenantCities(authToken) : null);
  const allAreas = useLoad<AreaSummary[]>("tenant-areas-all", canReadAreas ? (authToken) => listAllAreas(authToken) : null);
  const groups = useLoad<VehicleGroup[]>(`${frame.source.portal}-vehicle-groups`, frame.source.vehicleGroups);

  const [brandId, setBrandId] = useState<string | null>(null);
  const [cityId, setCityId] = useState<string | null>(product?.city_id ?? null);
  const [category, setCategory] = useState<ServiceCategory | null>(product?.category ?? null);
  const [poiId, setPoiId] = useState<string | null>(null);
  const places = useLoad<Place[]>(`pickup-places:${cityId ?? ""}`, creating && cityId !== null && category === "airport_transfer" ? (authToken) => listPickupPlaces(authToken, cityId) : null);

  const fromProduct = (source: Product | null): { areas: AreaPick[]; groups: GroupPick[]; dispatchers: DispatcherRow[] } => ({
    areas: (source?.areas ?? []).map((area) => ({ id: area.area_id, name: area.name, biz: area.biz_type, status: area.status })),
    groups: (source?.vehicle_groups ?? []).map((group) => ({ id: group.vehicle_group_id, combo: comboKey(group.passengers, group.luggage) })),
    dispatchers: source ? source.dispatchers.map((row) => ({ ...row })) : [{ name: "", phone: "" }],
  });
  const [initial, setInitial] = useState(() => fromProduct(product));
  const [areas, setAreas] = useState<AreaPick[]>(initial.areas);
  const [picked, setPicked] = useState<GroupPick[]>(initial.groups);
  const [dispatchers, setDispatchers] = useState<DispatcherRow[]>(initial.dispatchers);
  const [cleared, setCleared] = useState<Record<string, string>>({});
  const [server, setServer] = useState<Record<string, string[]>>({});
  const [announce, setAnnounce] = useState("");
  const [addingBrand, setAddingBrand] = useState(false);
  const idempotencyKey = useRef(crypto.randomUUID());
  const [createdNotice, setCreatedNotice] = useState((location.state as { created?: boolean } | null)?.created === true);

  // 别处把商品换了（载入最新内容、下架）而这一步没有未保存的修改：跟着换
  const signature = (value: { areas: AreaPick[]; groups: GroupPick[]; dispatchers: DispatcherRow[] }): string => JSON.stringify([value.areas.map((area) => area.id), value.groups, cleanDispatchers(value.dispatchers)]);
  const dirtyFields = signature({ areas, groups: picked, dispatchers }) !== signature(initial);
  const productKey = product ? `${product.id}:${product.version}` : "";
  const adoptedKey = useRef(productKey);
  useEffect(() => {
    // 刚打开时页面上已经是这一份了，不用再换一遍（否则会和用户紧接着的输入抢）
    if (product === null || adoptedKey.current === productKey) return;
    adoptedKey.current = productKey;
    if (dirtyFields) return;
    const next = fromProduct(product);
    setInitial(next);
    setAreas(next.areas);
    setPicked(next.groups);
    setDispatchers(next.dispatchers);
  }, [productKey]);

  const activeBrands = (brands.state.data ?? []).filter((brand) => brand.status === "active");
  const onlyBrand = activeBrands.length === 1 ? (activeBrands[0] as Brand) : null;
  const chosenBrandId = onlyBrand?.id ?? brandId;
  const chosenBrand = activeBrands.find((brand) => brand.id === chosenBrandId) ?? null;
  const city = creating ? ((cities.state.data ?? []).find((entry) => entry.id === cityId) ?? null) : null;
  const cityName = creating ? (city ? displayName(city.name, lang).text : "") : product.city ? displayName(product.city.name, lang).text : "";
  const categoryName = category ? categoryNameOf(category, lang) : "";

  // 区域：这个城市下的全部；能选的是启用中、业务类型匹配的
  const cityAreas = useMemo(() => (allAreas.state.data ?? []).filter((area) => area.city_id === cityId), [allAreas.state.data, cityId]);
  // 只列能挂价格的（报价区域、运营 + 报价）：运营区域只决定能不能接单，不能给商品勾选（M8-20，ADR 0075）
  const categoryAreas = category ? cityAreas.filter((area) => areaUsableByCategory(category, area.biz_type)) : [];
  const matching = pricingCapable(categoryAreas);
  const operatingOnly = categoryAreas.filter((area) => roleOf(area) === "operating" && area.status === "active").length;
  const usable = matching.filter((area) => area.status === "active");
  const reloadAreas = allAreas.reload;
  useEffect(() => {
    const onVisible = (): void => {
      if (document.visibilityState === "visible") reloadAreas();
    };
    document.addEventListener("visibilitychange", onVisible);
    return () => document.removeEventListener("visibilitychange", onVisible);
  }, [reloadAreas]);
  const usableCount = usable.length;
  const [waitingForAreas, setWaitingForAreas] = useState(false);
  useEffect(() => {
    if (waitingForAreas && allAreas.state.status === "ready") {
      setWaitingForAreas(false);
      if (usableCount > 0) setAnnounce(tx(`现在有 ${usableCount} 个可以选的区域`, `${usableCount} areas are now available`));
    }
  }, [waitingForAreas, allAreas.state.status, usableCount]);

  // 车型组：清单（连已停用的）按编号对；清单没取到时用商品里带的
  const groupInfo = (id: string): GroupInfo | null => groups.state.data?.find((group) => group.id === id) ?? (product?.vehicle_groups ?? []).map((group) => ({ ...group, id: group.vehicle_group_id })).find((group) => group.id === id) ?? null;
  const pickedSorted = [...picked].sort((x, y) => {
    const [a, b] = [groupInfo(x.id), groupInfo(y.id)];
    return a && b ? gradeOrder(a).localeCompare(gradeOrder(b)) : 0;
  });
  const activeGroups = useMemo(() => [...(groups.state.data ?? [])].filter((group) => group.status === "active").sort((x, y) => gradeOrder(x).localeCompare(gradeOrder(y))), [groups.state.data]);

  const clearServer = (key: string): void => setServer(({ [key]: _gone, ...rest }) => rest);
  const changeCity = (next: string | null): void => {
    setCityId(next);
    clearServer("city");
    const notes: Record<string, string> = {};
    if (poiId !== null) notes["poi"] = tx("已清空：换了城市，原来选的接送点不能用了。", "Cleared: the city changed, so the previously selected pickup point can’t be used.");
    if (areas.length > 0) notes["areas"] = tx("已清空：换了城市，原来选的区域不能用了。", "Cleared: the city changed, so the previously selected areas can’t be used.");
    setPoiId(null);
    setAreas([]);
    setCleared(notes);
  };
  const changeCategory = (next: ServiceCategory): void => {
    setCategory(next);
    const kept = areas.filter((area) => areaUsableByCategory(next, area.biz));
    const dropped = areas.length - kept.length;
    setAreas(kept);
    if (next !== "airport_transfer") setPoiId(null);
    setCleared(dropped > 0 ? { areas: tx(`已去掉 ${dropped} 个不适用于${PRODUCT_CATEGORY_NAMES[next]}的区域。`, `Removed ${dropped} area(s) not valid for ${categoryNameOf(next, "en").toLowerCase()}.`) } : {});
  };

  const moveArea = (index: number, delta: -1 | 1): void => {
    const target = index + delta;
    if (target < 0 || target >= areas.length) return;
    const next = [...areas];
    const [moved] = next.splice(index, 1);
    if (!moved) return;
    next.splice(target, 0, moved);
    setAreas(next);
    setAnnounce(tx(`${displayName(moved.name).text} 现在排第 ${target + 1}，共 ${next.length} 个`, `${displayName(moved.name, lang).text} is now ${target + 1} of ${next.length}`));
    requestAnimationFrame(() => {
      const row = document.querySelector<HTMLElement>(`[data-area-pick="${moved.id}"]`);
      const wanted = row?.querySelector<HTMLButtonElement>(delta === -1 ? '[data-move="up"]' : '[data-move="down"]');
      (wanted && !wanted.disabled ? wanted : row?.querySelector<HTMLButtonElement>(delta === -1 ? '[data-move="down"]' : '[data-move="up"]'))?.focus();
    });
  };
  const removeFrom = (kind: "area" | "group", id: string, index: number, total: number): void => {
    if (kind === "area") setAreas(areas.filter((area) => area.id !== id));
    else setPicked(picked.filter((group) => group.id !== id));
    clearServer(kind === "area" ? "areas" : "vehicle-groups");
    requestAnimationFrame(() => {
      const rows = [...document.querySelectorAll<HTMLElement>(kind === "area" ? "[data-area-pick]" : "[data-group-pick]")];
      const row = rows[Math.min(index, total - 2)];
      (row?.querySelector<HTMLElement>('[data-remove="true"]') ?? document.getElementById(kind === "area" ? "areas-add" : "vehicle-groups-add"))?.focus();
    });
  };

  // 「写错了的」
  const dispatcherProblems = (rows: readonly DispatcherRow[]): (StepProblem & { index: number; field: "name" | "phone" })[] => {
    const found: (StepProblem & { index: number; field: "name" | "phone" })[] = [];
    rows.forEach((row, index) => {
      const [name, phone] = [row.name.trim(), row.phone.trim()];
      if (name === "" && phone === "") return;
      const label = tx(`调度人：第 ${index + 1} 个调度人`, `Dispatchers: dispatcher ${index + 1}`);
      if (name === "") found.push({ text: tx(`${label}请填写姓名`, `${label}: enter a name`), target: `dispatcher-${index}-name`, index, field: "name" });
      else if (name.length > PRODUCT_LIMITS.maxDispatcherNameLength) found.push({ text: tx(`${label}的姓名最多 ${PRODUCT_LIMITS.maxDispatcherNameLength} 个字`, `${label}: names can have at most ${PRODUCT_LIMITS.maxDispatcherNameLength} characters`), target: `dispatcher-${index}-name`, index, field: "name" });
      if (phone === "") found.push({ text: tx(`${label}请填写电话`, `${label}: enter a phone number`), target: `dispatcher-${index}-phone`, index, field: "phone" });
      else if (!isPhoneNumber(phone)) found.push({ text: tx(`${label}的电话只能是数字，可以带开头的 + 和中间的空格、短横线，例如 +81 90 1234 5678`, `${label}: phone numbers can only have digits, with an optional leading + and spaces or hyphens, e.g. +81 90 1234 5678`), target: `dispatcher-${index}-phone`, index, field: "phone" });
    });
    return found;
  };
  const validate = (): StepProblem[] => {
    const found: StepProblem[] = [];
    if (creating) {
      if (chosenBrandId === null) found.push({ text: tx("子品牌：请选择子品牌", "Sub-brand: choose a sub-brand"), target: "brand" });
      if (cityId === null) found.push({ text: tx("城市：请选择城市", "City: choose a city"), target: "city" });
      if (category === null) found.push({ text: tx("品类：请选择品类", "Category: choose a category"), target: "category" });
      if (category === "airport_transfer" && poiId === null) found.push({ text: tx("接送点：请选择机场或车站", "Pickup point: choose an airport or station"), target: "poi" });
    }
    for (const group of pickedSorted) {
      if (group.combo === "") found.push({ text: tx(`车型组：请给「${displayName(groupInfo(group.id)?.name).text}」选一个「人数 / 行李数」组合`, `Vehicle groups: choose a “passengers / bags” option for “${displayName(groupInfo(group.id)?.name, lang).text}”`), target: `vehicle-group-${group.id}` });
    }
    return [...found, ...dispatcherProblems(dispatchers)];
  };

  const body = (): ProductPatch => ({
    areas: areas.map((area) => ({ area_id: area.id })),
    vehicle_groups: pickedSorted.map((group) => {
      const [passengers, luggage] = group.combo.split("-").map(Number);
      return { vehicle_group_id: group.id, passengers: passengers ?? 0, luggage: luggage ?? 0 };
    }),
    dispatchers: cleanDispatchers(dispatchers),
  });
  /**
   * 新建。上一次保存其实成功了、只是应答没收到时（后端说这个幂等键已经建成了一条），接上已经建好的那个草稿：
   * 把现在的内容存成对它的修改；那一条已经不在了，就换一个幂等键重新新建。
   */
  const create = async (): Promise<Product> => {
    const draft = { brand_id: chosenBrandId ?? "", city_id: cityId ?? "", category: category ?? "airport_transfer", ...(category === "airport_transfer" ? { poi_id: poiId } : {}), ...body() };
    try {
      return await createProduct(token, draft, idempotencyKey.current);
    } catch (err) {
      const createdId = alreadyCreatedId(err);
      if (createdId === null) throw err;
      let existing: Product;
      try {
        existing = await getProduct(token, createdId);
      } catch (inner) {
        if (!(inner instanceof ApiError) || inner.status !== 404) throw inner;
        idempotencyKey.current = crypto.randomUUID();
        return createProduct(token, draft, idempotencyKey.current);
      }
      return patchProduct(token, existing.id, existing.version, body());
    }
  };
  const submit = async (): Promise<string> => {
    setServer({});
    const saved = creating ? await create() : await patchProduct(token, product.id, frame.version, body());
    const next = fromProduct(saved);
    setInitial(next);
    setAreas(next.areas);
    setPicked(next.groups);
    setDispatchers(next.dispatchers);
    if (!creating) frame.saved(saved.version, saved);
    return saved.id;
  };

  const placeServerIssues = (issues: ServerIssue[]): StepProblem[] => {
    const errors: Record<string, string[]> = {};
    const found: StepProblem[] = [];
    const put = (key: string, label: string, text: string): void => {
      errors[key] = [...(errors[key] ?? []), text];
      found.push({ text: lang === "en" ? `${label}: ${text}` : `${label}：${text}`, target: key });
    };
    for (const issue of issues) {
      const index = Number(/\/(\d+)/.exec(issue.path)?.[1] ?? -1);
      if (issue.path.startsWith("/areas")) {
        const name = areas[index] ? displayName(areas[index].name).text : "";
        const text =
          lang === "en" ? (issue.reason === "AREA_DISABLED" ? `“${name}” is disabled and can’t be newly selected.` : issue.reason === "AREA_ROLE_NOT_PRICING" ? `“${name}” is an operating area and can’t be selected by products: operating areas only decide whether orders can be accepted and carry no price. Choose a pricing area.` : issue.reason === "UNKNOWN_AREA" ? `“${name}” has been deleted.` : issue.reason === "AREA_NOT_USABLE" || issue.reason === "AREA_OTHER_CITY" ? `“${name}” can’t be used by this product (wrong business type or city).` : en(issue.message)) : issue.reason === "AREA_DISABLED" ? `「${name}」已经停用，不能新选。` : issue.reason === "AREA_ROLE_NOT_PRICING" ? `「${name}」是运营区域，不能给商品勾选：运营区域只决定能不能接单，不带价格。请换一个报价区域。` : issue.reason === "UNKNOWN_AREA" ? `「${name}」已经被删除。` : issue.reason === "AREA_NOT_USABLE" || issue.reason === "AREA_OTHER_CITY" ? `「${name}」不能给这个商品用（业务类型或城市不对）。` : issue.message;
        put("areas", tx("服务区域", "Service areas"), text);
      } else if (issue.path.startsWith("/vehicle_groups")) {
        const name = displayName(groupInfo(pickedSorted[index]?.id ?? "")?.name).text;
        const text = issue.reason === "VEHICLE_GROUP_DISABLED" ? tx(`「${name}」已被平台停用，不能新选。`, `“${name}” was disabled by the platform and can’t be newly selected.`) : issue.reason === "VEHICLE_COMBO_NOT_OFFERED" ? tx(`「${name}」选的「人数 / 行李数」平台已经取消，请重新选择。`, `The platform withdrew the “passengers / bags” option chosen for “${name}”; choose again.`) : en(issue.message);
        put("vehicle-groups", tx("车型组", "Vehicle groups"), text);
      } else if (issue.path.startsWith("/dispatchers")) put("dispatchers", tx("调度人", "Dispatchers"), issue.reason === "INVALID_PHONE" ? tx(`第 ${index + 1} 个调度人的电话只能是数字，可以带开头的 + 和中间的空格、短横线`, `Dispatcher ${index + 1}’s phone can only have digits, with an optional leading + and spaces or hyphens`) : en(issue.message));
      else if (issue.path.startsWith("/city_id")) put("city", tx("城市", "City"), issue.reason === "CITY_DISABLED" ? tx("这个城市已经被平台停用，请换一个。", "This city has been disabled by the platform; choose another.") : en(issue.message));
      else if (issue.path.startsWith("/poi_id")) put("poi", tx("接送点", "Pickup point"), issue.reason === "PICKUP_PLACE_DISABLED" ? tx("这个接送点已经被平台停用，请换一个。", "This pickup point has been disabled by the platform; choose another.") : issue.reason === "PICKUP_PLACE_OTHER_CITY" ? tx("这个接送点已经不在选的城市里了，请重新选。", "This pickup point is no longer in the selected city; choose again.") : en(issue.message));
      else if (issue.path.startsWith("/brand_id")) put("brand", tx("子品牌", "Sub-brand"), issue.reason === "BRAND_DISABLED" || issue.reason === "UNKNOWN_BRAND" ? tx("这个子品牌已停用，请换一个。", "This sub-brand is disabled; choose another.") : en(issue.message));
    }
    setServer(errors);
    if (errors["areas"]) reloadAreas();
    if (errors["vehicle-groups"]) groups.reload();
    if (errors["city"]) cities.reload();
    if (errors["poi"]) places.reload();
    if (errors["brand"]) brands.reload();
    return found;
  };

  // 上架前这一步还差几项：和上架检查用同一份规则，按页面上现在的内容算
  const checkItem = publishCheck({
    category: category ?? "point_to_point",
    brandActive: true,
    cityActive: true,
    pickupPlace: null,
    areas: areas.map((area) => ({ status: area.status, bizType: area.biz, cityActive: true })),
    vehicleGroups: pickedSorted.map((group) => {
      const info = groupInfo(group.id);
      return { active: info?.status !== "disabled", comboOffered: group.combo === "" || !info || info.combos.some((combo) => comboKey(combo.passengers, combo.luggage) === group.combo) };
    }),
    dispatcherCount: cleanDispatchers(dispatchers).length,
    serviceRules: emptyServiceRules(),
    addons: [],
    content: {},
    activePriceRuleCount: null,
  }).find((item) => item.key === "basic_info");
  const gaps = checkReasons(
    { key: "basic_info", required: true, passed: false, issues: (checkItem?.issues ?? []).filter((issue) => issue.reason !== "PICKUP_PLACE_MISSING").map((issue) => ({ ...issue, message: "" })) },
    { category: category ?? "point_to_point", brandName: "", cityName, placeName: null, station: false },
  );

  const noBrands = creating && brands.state.status === "ready" && activeBrands.length === 0;
  const dirty = dirtyFields || (creating && (brandId !== null || cityId !== null || category !== null || poiId !== null));
  const controller: StepController = {
    dirty,
    missing: creating ? { count: gaps.length, anchor: gaps[0]?.anchor ?? null } : stepMissing(frame, "basic_info", dirty, { count: gaps.length, anchor: gaps[0]?.anchor ?? null }),
    validate,
    submit,
    placeServerIssues,
    reload: () => {
      // 先回到手上这一份；框架重新取到商品后（版本号变了）上面的 effect 会换成最新的
      const current = fromProduct(product);
      setInitial(current);
      setAreas(current.areas);
      setPicked(current.groups);
      setDispatchers(current.dispatchers);
      setServer({});
    },
    blocked: noBrands ? tx("还没有子品牌", "No sub-brand yet") : null,
  };

  const disabledAreas = areas.filter((area) => area.status === "disabled").length;
  const disabledGroups = picked.filter((group) => groupInfo(group.id)?.status === "disabled").length;
  const phones = cleanDispatchers(dispatchers).map((row) => row.phone.replace(/[^0-9+]/g, ""));
  const duplicate = phones.findIndex((phone, index) => phone !== "" && phones.indexOf(phone) < index);
  const lockedCount = category === "airport_transfer" ? tx("四", "four") : tx("三", "three");
  const newAreaPath = `${AREA_NEW_PATH}${cityId && category ? `?city=${cityId}&biz=${category}${operatingOnly > 0 ? "&role=pricing" : ""}` : ""}`;

  return (
    <StepShell frame={frame} slug="basic" title={tx("① 基础信息", "① Basics")} next={{ slug: "service-rules", label: tx("保存并下一步", "Save and next") }} controller={controller}>
      {({ busy, attempted, hint }) => {
        const locked = busy || readOnly;
        const missingHint = (anchor: string, filled: boolean): ReactNode => (hint === anchor && !filled ? <Warning>{tx("上架前要填这一项。", "Fill this in before listing.")}</Warning> : null);
        const dispatcherIssues = attempted ? dispatcherProblems(dispatchers) : [];
        return (
          <>
            <div role="status" className="visually-hidden">
              {announce}
            </div>
            {createdNotice && product && Object.keys(product.title).length === 0 && (
              <Alert kind="info">
                <span>{tx(`这个商品还没有名字。名字在第 ⑤ 步「商品详情」里填，现在列表里先显示成「未命名的${PRODUCT_CATEGORY_NAMES[product.category]}商品」。`, `This product has no name yet. Fill it in at step ⑤ “Product details”; for now the list shows “${productName(product).text}”.`)}</span>
                <span className="alert__actions">
                  <LinkButton variant="text" size="sm" to={frame.source.paths.step(product.id, "content", "title")}>
                    {tx("去填标题", "Fill in the title")}
                  </LinkButton>
                  <Button variant="text" size="sm" onClick={() => setCreatedNotice(false)}>
                    {tx("知道了", "Got it")}
                  </Button>
                </span>
              </Alert>
            )}
            <section className="card" aria-labelledby="basic-locked-title">
              <h3 className="card__title" id="basic-locked-title">
                {tx("创建后不能修改的内容", "Fixed after creation")}
              </h3>
              {!creating ? (
                <>
                  <p className="field__hint">{frame.source.portal === "platform" ? "这几项是供应商创建商品时选定的，创建后不能修改。" : tx("这几项创建后不能修改。要换，请新建一个商品。", "These can’t be changed after creation. To change them, create a new product.")}</p>
                  <dl className="details">
                    <div className="details__item">
                      <dt>{tx("子品牌", "Sub-brand")}</dt>
                      <dd>{product.brand ? brandLabel(product.brand) : "—"}</dd>
                    </div>
                    <div className="details__item">
                      <dt>{tx("品类", "Category")}</dt>
                      <dd>{PRODUCT_CATEGORY_NAMES[product.category]}</dd>
                    </div>
                    <div className="details__item">
                      <dt>{tx("城市", "City")}</dt>
                      <dd>{product.city ? `${displayName(product.city.name).text}（${countryLabel(product.city.country_code)}）` : "—"}</dd>
                    </div>
                    {product.category === "airport_transfer" && (
                      <div className="details__item">
                        <dt>{tx("接送点", "Pickup point")}</dt>
                        <dd>{product.poi ? `${displayName(product.poi.name).text}（${product.poi.code}）` : "—"}</dd>
                      </div>
                    )}
                  </dl>
                </>
              ) : (
                <div className="form">
                  <Alert kind="info">
                    <strong className="alert__title">{tx(`这${lockedCount}项创建后不能修改。`, `These ${lockedCount} items can’t be changed after creation.`)}</strong>
                    <span>{tx("选错了只能删掉这个草稿重新建，请先确认。", "If it's wrong, you'll have to delete this draft and start again, so please check first.")}</span>
                  </Alert>
                  <div id="brand">
                    {brands.state.data === null ? (
                      brands.state.status === "error" ? (
                        <p className="field__hint">
                          {tx("子品牌没有加载出来。", "Sub-brands could not be loaded. ")}
                          <Button variant="text" size="sm" onClick={brands.reload}>
                            {tx("重试", "Try again")}
                          </Button>
                        </p>
                      ) : (
                        <p className="field__hint">{tx("正在加载子品牌…", "Loading sub-brands…")}</p>
                      )
                    ) : noBrands ? (
                      <div className="guide-block">
                        <Icon name="alert-triangle" />
                        <div className="guide-block__body">
                          {canManageBrands ? (
                            <>
                              <p>
                                <strong>{tx("还没有子品牌。", "No sub-brand yet.")}</strong>{tx("商品要挂在一个子品牌下面，子品牌决定金额用哪种币种。请先建一个。", " Products belong to a sub-brand, which decides the currency of amounts. Create one first.")}
                              </p>
                              <div className="guide-block__actions">
                                <Button variant="primary" size="sm" onClick={() => setAddingBrand(true)}>
                                  {tx("新建子品牌", "New sub-brand")}
                                </Button>
                              </div>
                            </>
                          ) : (
                            <p>
                              <strong>{tx("还没有子品牌，暂时不能新建商品。", "No sub-brand yet, so products can’t be created for now.")}</strong>{tx("请联系你们的管理员新建子品牌。", " Ask your administrator to create a sub-brand.")}
                            </p>
                          )}
                        </div>
                      </div>
                    ) : (
                      <div className="field">
                        <div className="field__label-row">
                          <label className="field__label" htmlFor="brand-select">
                            {tx("子品牌", "Sub-brand")}
                            <span className="field__required" aria-hidden="true">
                              {" *"}
                            </span>
                          </label>
                          {canManageBrands && (
                            <Button variant="text" size="sm" disabled={busy} onClick={() => setAddingBrand(true)}>
                              {tx("新建子品牌", "New sub-brand")}
                            </Button>
                          )}
                        </div>
                        {onlyBrand ? (
                          <p className="field__static" id="brand-select">{brandLabel(onlyBrand)}</p>
                        ) : (
                          <select
                            className="input select"
                            id="brand-select"
                            required
                            disabled={busy}
                            aria-invalid={(attempted && brandId === null) || undefined}
                            aria-describedby="brand-error brand-hint"
                            value={brandId ?? ""}
                            onChange={(event) => {
                              setBrandId(event.target.value === "" ? null : event.target.value);
                              clearServer("brand");
                            }}
                          >
                            <option value="">{tx("请选择", "Choose")}</option>
                            {activeBrands.map((brand) => (
                              <option key={brand.id} value={brand.id}>{brandLabel(brand)}</option>
                            ))}
                          </select>
                        )}
                        <FieldErrors id="brand-error" errors={[...(server["brand"] ?? []), ...(attempted && chosenBrandId === null ? [tx("请选择子品牌", "Choose a sub-brand")] : [])]} />
                        <p className="field__hint" id="brand-hint">
                          {onlyBrand ? tx(`这个商品的金额都用 ${onlyBrand.currency} 填写，创建后不能修改。`, `All amounts of this product are in ${onlyBrand.currency}; this can’t be changed after creation.`) : tx("子品牌决定这个商品所有金额的币种，创建后不能修改。", "The sub-brand decides the currency of all this product’s amounts; it can’t be changed after creation.")}
                        </p>
                      </div>
                    )}
                  </div>
                  <div id="city">
                    <Combobox
                      label={tx("城市", "City")}
                      required
                      options={(() => {
                        const withAreas = new Set((allAreas.state.data ?? []).map((area) => area.city_id));
                        const grouped = allAreas.state.data !== null && withAreas.size > 0;
                        const option = (entry: City, group?: string) => ({ value: entry.id, label: displayName(entry.name, lang).text, detail: `${entry.code} · ${countryLabel(entry.country_code)}`, keywords: `${Object.values(entry.name).join(" ")} ${entry.code}`, ...(group ? { group } : {}) });
                        const list = cities.state.data ?? [];
                        return grouped ? [...list.filter((entry) => withAreas.has(entry.id)).map((entry) => option(entry, tx("有区域的城市", "Cities with areas"))), ...list.filter((entry) => !withAreas.has(entry.id)).map((entry) => option(entry, tx("其他城市", "Other cities")))] : list.map((entry) => option(entry));
                      })()}
                      value={cityId}
                      placeholder={tx("输入城市名称或编码查找", "Type a city name or code to search")}
                      emptyText={tx("平台还没有启用中的城市", "The platform has no active cities yet")}
                      loading={cities.state.data === null && cities.state.status === "loading"}
                      loadFailed={cities.state.data === null && cities.state.status === "error"}
                      errors={[...(server["city"] ?? []), ...(attempted && cityId === null ? [tx("请选择城市", "Choose a city")] : [])]}
                      hint={tx("商品属于一个城市，时间规则都按这个城市的当地时间算。", "A product belongs to one city; time rules use the city's local time.")}
                      onChange={changeCity}
                    />
                    {city && <p className="field__hint">{tx(`国家：${countryLabel(city.country_code)}`, `Country: ${city.country_code}`)}</p>}
                  </div>
                  <div id="category">
                    <RadioGroup<ServiceCategory> legend={tx("品类", "Category")} name="product-category" required disabled={busy} options={lang === "en" ? CATEGORY_OPTIONS_EN : CATEGORY_OPTIONS} value={category} errors={attempted && category === null ? [tx("请选择品类", "Choose a category")] : []} onChange={changeCategory} />
                  </div>
                  {category === "airport_transfer" && (
                    <div id="poi">
                      {cityId === null ? (
                        <StaticField label={tx("接送点", "Pickup point")} hint={tx("请先选择城市", "Choose a city first")}>
                          —
                        </StaticField>
                      ) : (
                        <Combobox
                          label={tx("接送点", "Pickup point")}
                          required
                          options={(places.state.data ?? []).filter((place) => place.status === "active").map((place) => ({ value: place.id, label: displayName(place.name).text, detail: `${place.code} · ${PLACE_TYPE_NAMES[place.type]}`, keywords: `${Object.values(place.name).join(" ")} ${place.code}` }))}
                          value={poiId}
                          match={placeQueryMatches}
                          placeholder={tx("输入名称或三字代码查找", "Type a name or three-letter code to search")}
                          emptyText={tx("这个城市还没有可选的机场或车站", "This city has no airport or station to choose yet")}
                          noMatchText={(query) => pickupNoMatchText(query, (places.state.data ?? []).filter((place) => place.status === "active"))}
                          loading={places.state.data === null && places.state.status === "loading"}
                          loadFailed={places.state.data === null && places.state.status === "error"}
                          errors={[...(server["poi"] ?? []), ...(attempted && poiId === null ? [tx("请选择机场或车站", "Choose an airport or station")] : [])]}
                          hint={tx("一个商品对应一个机场或车站。要做多个机场，请每个机场建一个商品。", "One product per airport or station. For several airports, create one product per airport.")}
                          onChange={(next) => {
                            setPoiId(next);
                            clearServer("poi");
                            setCleared(({ poi: _poi, ...rest }) => rest);
                          }}
                        />
                      )}
                      {cleared["poi"] && <p className="field__hint field__hint--info">{cleared["poi"]}</p>}
                      {places.state.status === "ready" && places.state.data.filter((place) => place.status === "active").length === 0 && <Warning>{tx(`平台还没有在「${cityName}」下启用机场或车站，暂时不能建接送机商品。请联系平台运营。`, `The platform hasn’t enabled any airport or station in “${cityName}” yet, so airport transfer products can’t be created. Contact platform operations.`)}</Warning>}
                    </div>
                  )}
                </div>
              )}
            </section>

            <section className="card" aria-labelledby="basic-scope-title">
              <h3 className="card__title" id="basic-scope-title">
                {tx("服务范围与联系人", "Service range and contacts")}
              </h3>
              <div className="form">
                <fieldset className="field fieldset picked" id="areas">
                  <legend className="field__label">
                    {tx("服务区域", "Service areas")}
                    <span className="field__required" aria-hidden="true">
                      {" *"}
                    </span>
                  </legend>
                  {cityId === null || category === null ? (
                    <p className="field__hint">{tx("先选城市和品类，这里会列出可以用的区域。", "Choose a city and category first; usable areas will be listed here.")}</p>
                  ) : (
                    <>
                      {!readOnly &&
                        (allAreas.state.data === null ? (
                          allAreas.state.status === "loading" ? (
                            <p className="field__hint">{tx("正在加载区域…", "Loading areas…")}</p>
                          ) : (
                            <p className="field__hint">
                              {tx("区域没有加载出来。", "Areas could not be loaded. ")}
                              <Button variant="text" size="sm" onClick={reloadAreas}>
                                {tx("重试", "Try again")}
                              </Button>
                            </p>
                          )
                        ) : usable.length === 0 && areas.length === 0 ? (
                          <div className="guide-block">
                            <Icon name="alert-triangle" />
                            <div className="guide-block__body">
                              <p>
                                {allAreas.state.data.length === 0 ? (
                                  <>
                                    <strong>{tx("你们还没有区域。", "You have no areas yet.")}</strong>{tx("商品要选它在哪些区域里接单，请先去画一个。", " A product needs the areas where it accepts orders; draw one first.")}
                                  </>
                                ) : cityAreas.length === 0 ? (
                                  <>
                                    <strong>{tx(`「${cityName}」下还没有区域。`, `No areas in “${cityName}” yet.`)}</strong>{tx("请先在这个城市画一个区域。", " Draw an area in this city first.")}
                                  </>
                                ) : matching.length === 0 && operatingOnly > 0 ? (
                                  <>
                                    <strong>{tx(`「${cityName}」下只有运营区域，还没有能给${categoryName}商品勾选的报价区域。`, `“${cityName}” has only operating areas and no pricing area that ${categoryName.toLowerCase()} products can select.`)}</strong>
                                    {tx("运营区域只决定能不能接单，不带价格。请在运营区域里面画一个报价区域（或把运营区域改成「运营 + 报价」），再回来勾选、设价格。", "Operating areas only decide whether orders can be accepted and carry no price. Draw a pricing area inside the operating area (or change it to “Operating + pricing”), then come back to select it and set prices.")}
                                  </>
                                ) : matching.length === 0 ? (
                                  <>
                                    <strong>{tx(`「${cityName}」下有 ${cityAreas.length} 个区域，但没有一个能给${categoryName}商品用。`, `“${cityName}” has ${cityAreas.length} area(s), but none can be used by ${categoryName.toLowerCase()} products.`)}</strong>
                                    {tx(`区域的业务类型要是「${categoryName}」或「通用」。可以新增一个，或把已有区域的业务类型改成「通用」。`, `The area’s business type must be “${categoryName}” or “General”. Add one, or change an existing area’s business type to “General”.`)}
                                  </>
                                ) : (
                                  <>
                                    <strong>{tx(`「${cityName}」下能用的 ${matching.length} 个区域都已停用。`, `All ${matching.length} usable area(s) in “${cityName}” are disabled.`)}</strong>{tx("请先启用，或新增一个。", " Enable one first, or add a new one.")}
                                  </>
                                )}
                                {!canManageAreas && tx("请联系你们的管理员。", "Contact your administrator.")}
                              </p>
                              <div className="guide-block__actions">
                                {canManageAreas && !(matching.length > 0 && usable.length === 0) && (
                                  <LinkButton size="sm" to={newAreaPath}>
                                    {tx("新增区域", "New area")}
                                  </LinkButton>
                                )}
                                {cityAreas.length > 0 && (
                                  <LinkButton size="sm" to={`${AREA_LIST_PATH}?city=${cityId}`}>
                                    {tx("去区域列表", "Go to area list")}
                                  </LinkButton>
                                )}
                                <Button
                                  variant="text"
                                  size="sm"
                                  onClick={() => {
                                    setWaitingForAreas(true);
                                    reloadAreas();
                                  }}
                                >
                                  {tx("重新读取", "Reload")}
                                </Button>
                              </div>
                            </div>
                          </div>
                        ) : (
                          <PickerPanel
                            buttonId="areas-add"
                            buttonLabel={tx("添加区域", "Add area")}
                            searchLabel={tx("按名称搜索", "Search by name")}
                            disabled={busy}
                            options={usable.map((area) => ({
                              value: area.id,
                              label: displayName(area.name).text,
                              keywords: Object.values(area.name).join(" "),
                              detail: <span className="tag">{AREA_BIZ_TYPE_NAMES[area.biz_type]}</span>,
                              note: tx(`营运区 ${area.operate_polygon_count} 块 · 禁行区 ${area.forbid_polygon_count} 块`, `${area.operate_polygon_count} service zone(s) · ${area.forbid_polygon_count} excluded zone(s)`),
                            }))}
                            selected={areas.map((area) => area.id)}
                            full={areas.length >= PRODUCT_LIMITS.maxAreas}
                            fullText={tx(`最多 ${PRODUCT_LIMITS.maxAreas} 个`, `Up to ${PRODUCT_LIMITS.maxAreas}`)}
                            emptyText={tx("没有可以选的区域", "No areas to choose")}
                            footer={
                              canManageAreas ? (
                                <Link className="link" to={newAreaPath}>
                                  {tx("去新增区域", "Add an area")}
                                </Link>
                              ) : undefined
                            }
                            onToggle={(id, checked) => {
                              clearServer("areas");
                              const area = usable.find((entry) => entry.id === id);
                              if (checked && area) setAreas([...areas, { id, name: area.name, biz: area.biz_type, status: area.status }]);
                              else setAreas(areas.filter((entry) => entry.id !== id));
                            }}
                          />
                        ))}
                      {areas.length === 0 ? (
                        (readOnly || usable.length > 0) && <p className="field__hint">{tx("还没有选区域", "No areas selected yet")}</p>
                      ) : (
                        <ol className="picked__list">
                          {areas.map((area, index) => {
                            const name = displayName(area.name).text;
                            return (
                              <li
                                key={area.id}
                                className="picked__row"
                                data-area-pick={area.id}
                                onKeyDown={(event) => {
                                  if (!event.altKey || locked || (event.key !== "ArrowUp" && event.key !== "ArrowDown")) return;
                                  event.preventDefault();
                                  moveArea(index, event.key === "ArrowUp" ? -1 : 1);
                                }}
                              >
                                <span className="picked__number">{index + 1}</span>
                                <span className="picked__main">
                                  {canReadAreas ? (
                                    <Link className="link picked__name" to={areaEditPath(area.id)}>
                                      {name}
                                    </Link>
                                  ) : (
                                    <span className="picked__name">{name}</span>
                                  )}
                                  <span className="tag">{AREA_BIZ_TYPE_NAMES[area.biz]}</span>
                                  {area.status === "disabled" && <StatusBadge tone="neutral" label={tx("已停用", "Disabled")} />}
                                </span>
                                {!readOnly && (
                                  <span className="picked__actions">
                                    <IconButton icon="arrow-up" label={tx(`把 ${name} 上移`, `Move ${name} up`)} data-move="up" disabled={locked || index === 0} onClick={() => moveArea(index, -1)} />
                                    <IconButton icon="arrow-down" label={tx(`把 ${name} 下移`, `Move ${name} down`)} data-move="down" disabled={locked || index === areas.length - 1} onClick={() => moveArea(index, 1)} />
                                    <IconButton icon="x" label={tx(`移除 ${name}`, `Remove ${name}`)} data-remove="true" disabled={locked} onClick={() => removeFrom("area", area.id, index, areas.length)} />
                                  </span>
                                )}
                              </li>
                            );
                          })}
                        </ol>
                      )}
                      {/* 选了的区域在地图上看覆盖范围和重叠（M8-18） */}
                      {canReadAreas && !onPlatform && areas.length > 0 && (
                        <div className="picked__map">
                          <AreaMapButton areaIds={areas.map((area) => area.id)} />
                        </div>
                      )}
                    </>
                  )}
                  <FieldErrors id="areas-error" errors={server["areas"] ?? []} />
                  {cleared["areas"] && <p className="field__hint field__hint--info">{cleared["areas"]}</p>}
                  {missingHint("areas", areas.length > 0)}
                  {disabledAreas > 0 && (
                    <Warning>
                      {tx(`有 ${disabledAreas} 个区域已停用。`, `${disabledAreas} area(s) are disabled. `)}
                      <strong>{tx("上架前要把它们重新启用，或在这里移除。", "Enable them again or remove them here before listing.")}</strong>
                    </Warning>
                  )}
                  {!readOnly && cityId !== null && category !== null && hiddenOperatingText(operatingOnly) !== null && (usable.length > 0 || areas.length > 0) && <p className="field__hint" data-hidden-operating="">{hiddenOperatingText(operatingOnly)}</p>}
                  {cityId !== null && category !== null && (
                    <p className="field__hint">
                      {onPlatform ? "供应商给这个商品选的区域，排在前面的优先。" : tx(`只能选「${cityName}」下、业务类型是「${categoryName}」或「通用」的启用中的报价区域（或「运营 + 报价」）。上下移动可以调整顺序，排在前面的优先。`, `Only active pricing areas (or “Operating + pricing”) in “${cityName}” with business type “${categoryName}” or “General” can be selected. Move them up or down to change the order; earlier ones take priority. `)}
                      <strong>{tx("现在报价时，一个位置落在好几个区域里的话，每个区域都会算一遍价，取最低的；顺序目前只影响价格规则等页面里区域的排列顺序。", "Currently, when a place falls in several areas, each area is priced and the lowest is used; the order only affects how areas are listed on pages such as price rules.")}</strong>
                    </p>
                  )}
                </fieldset>

                <fieldset className="field fieldset picked" id="vehicle-groups">
                  <legend className="field__label">
                    {tx("车型组", "Vehicle groups")}
                    <span className="field__required" aria-hidden="true">
                      {" *"}
                    </span>
                  </legend>
                  {!readOnly &&
                    (groups.state.data === null ? (
                      groups.state.status === "loading" ? (
                        <p className="field__hint">{tx("正在加载车型组…", "Loading vehicle groups…")}</p>
                      ) : (
                        <p className="field__hint">
                          {tx("车型组没有加载出来。", "Vehicle groups could not be loaded. ")}
                          <Button variant="text" size="sm" onClick={groups.reload}>
                            {tx("重试", "Try again")}
                          </Button>
                        </p>
                      )
                    ) : activeGroups.length === 0 ? (
                      <Warning>{tx("平台还没有启用的车型组，暂时不能选。请联系平台运营。", "The platform has no active vehicle groups yet, so none can be chosen. Contact platform operations.")}</Warning>
                    ) : (
                      <PickerPanel
                        buttonId="vehicle-groups-add"
                        buttonLabel={tx("添加车型组", "Add vehicle group")}
                        searchLabel={tx("按名称或编码搜索", "Search by name or code")}
                        disabled={busy}
                        options={activeGroups.map((group) => ({
                          value: group.id,
                          label: displayName(group.name).text,
                          keywords: `${Object.values(group.name).join(" ")} ${group.code}`,
                          detail: (
                            <>
                              <span className="product-code">{group.code}</span>
                              <span className="tag">{tx(`${vehicleGradeName(group.grade)} · ${group.seats} 座`, `${vehicleGradeName(group.grade, lang)} · ${group.seats} seats`)}</span>
                            </>
                          ),
                          ...(sampleModelNames(group.sample_models).length > 0 ? { note: sampleModelNames(group.sample_models).join("、") } : {}),
                        }))}
                        selected={picked.map((group) => group.id)}
                        full={picked.length >= PRODUCT_LIMITS.maxVehicleGroups}
                        fullText={tx(`最多 ${PRODUCT_LIMITS.maxVehicleGroups} 个`, `Up to ${PRODUCT_LIMITS.maxVehicleGroups}`)}
                        emptyText={tx("没有可以选的车型组", "No vehicle groups to choose")}
                        onToggle={(id, checked) => {
                          clearServer("vehicle-groups");
                          const info = activeGroups.find((group) => group.id === id);
                          const only = info && info.combos.length === 1 ? info.combos[0] : undefined;
                          if (checked) setPicked([...picked, { id, combo: only ? comboKey(only.passengers, only.luggage) : "" }]);
                          else setPicked(picked.filter((group) => group.id !== id));
                        }}
                      />
                    ))}
                  {picked.length === 0 ? (
                    <p className="field__hint">{tx("还没有选车型组", "No vehicle groups selected yet")}</p>
                  ) : (
                    <ul className="picked__list">
                      {pickedSorted.map((group, index) => {
                        const info = groupInfo(group.id);
                        const name = displayName(info?.name).text;
                        const combos = [...(info?.combos ?? [])].sort((x, y) => y.passengers - x.passengers || y.luggage - x.luggage);
                        const offered = group.combo === "" || combos.some((combo) => comboKey(combo.passengers, combo.luggage) === group.combo);
                        const [passengers, luggage] = group.combo.split("-").map(Number);
                        const comboMissing = attempted && group.combo === "";
                        return (
                          <li key={group.id} className="picked__row picked__row--stacked" data-group-pick={group.id} id={`vehicle-group-${group.id}`}>
                            <span className="picked__main">
                              <span className="picked__name">{name}</span>
                              {info && <span className="product-code">{info.code}</span>}
                              {info && <span className="tag">{tx(`${vehicleGradeName(info.grade)} · ${info.seats} 座`, `${vehicleGradeName(info.grade, lang)} · ${info.seats} seats`)}</span>}
                              {info?.status === "disabled" && <StatusBadge tone="neutral" label={tx("平台已停用", "Disabled by platform")} />}
                            </span>
                            {!readOnly && (
                              <span className="picked__actions">
                                <IconButton icon="x" label={tx(`移除 ${name}`, `Remove ${name}`)} data-remove="true" disabled={locked} onClick={() => removeFrom("group", group.id, index, picked.length)} />
                              </span>
                            )}
                            {info && sampleModelNames(info.sample_models).length > 0 && <span className="picked__note">{sampleModelNames(info.sample_models).join("、")}</span>}
                            <span className="picked__extra">
                              {readOnly || (combos.length === 1 && offered && group.combo !== "") ? (
                                <span>{tx(`人数 / 行李数：${group.combo === "" ? "—" : comboText(passengers ?? 0, luggage ?? 0)}`, `Passengers / bags: ${group.combo === "" ? "—" : comboText(passengers ?? 0, luggage ?? 0)}`)}</span>
                              ) : (
                                <label className="picked__combo">
                                  <span>
                                    {tx("人数 / 行李数", "Passengers / bags")}
                                    <span className="field__required" aria-hidden="true">
                                      {" *"}
                                    </span>
                                  </span>
                                  <select
                                    className="input select"
                                    aria-label={tx(`${name} 的人数 / 行李数`, `Passengers / bags for ${name}`)}
                                    aria-invalid={comboMissing || undefined}
                                    disabled={locked}
                                    value={group.combo}
                                    onChange={(event) => {
                                      setPicked(picked.map((entry) => (entry.id === group.id ? { ...entry, combo: event.target.value } : entry)));
                                      clearServer("vehicle-groups");
                                    }}
                                  >
                                    {!offered && <option value={group.combo}>{tx(`${comboText(passengers ?? 0, luggage ?? 0)}（平台已取消）`, `${comboText(passengers ?? 0, luggage ?? 0)} (withdrawn by the platform)`)}</option>}
                                    <option value="">{tx("请选择", "Choose")}</option>
                                    {combos.map((combo) => (
                                      <option key={comboKey(combo.passengers, combo.luggage)} value={comboKey(combo.passengers, combo.luggage)}>
                                        {comboText(combo.passengers, combo.luggage)}
                                      </option>
                                    ))}
                                  </select>
                                </label>
                              )}
                              {comboMissing && <FieldErrors id={`vehicle-group-${group.id}-error`} errors={[tx(`请给「${name}」选一个「人数 / 行李数」组合`, `Choose a “passengers / bags” option for “${name}”`)]} />}
                              {!offered && <Warning>{tx("原来选的组合平台已经取消，上架前请重新选择。", "The previously chosen option was withdrawn by the platform; choose again before listing.")}</Warning>}
                            </span>
                          </li>
                        );
                      })}
                    </ul>
                  )}
                  <FieldErrors id="vehicle-groups-error" errors={server["vehicle-groups"] ?? []} />
                  {missingHint("vehicle-groups", picked.length > 0)}
                  {disabledGroups > 0 && (
                    <Warning>
                      {tx(`有 ${disabledGroups} 个车型组已被平台停用。`, `${disabledGroups} vehicle group(s) were disabled by the platform. `)}
                      <strong>{tx("上架前要在这里移除。", "Remove them here before listing.")}</strong>
                    </Warning>
                  )}
                  <p className="field__hint">{onPlatform ? "供应商能提供的车型，每个车型组带一个「人数 / 行李数」组合：客人的人数或行李数超过这个组合时，这个车型不报价。" : tx("选你能提供的车型。每个车型组选一个「人数 / 行李数」组合：客人的人数或行李数超过这个组合时，这个车型不报价。", "Choose the vehicles you can provide. Each vehicle group gets a “passengers / bags” option: when the customer’s passengers or bags exceed it, that vehicle doesn’t quote.")}</p>
                </fieldset>

                <fieldset className="field fieldset" id="dispatchers">
                  <legend className="field__label">
                    {tx("调度人", "Dispatchers")}
                    <span className="field__required" aria-hidden="true">
                      {" *"}
                    </span>
                  </legend>
                  {dispatchers.length === 0 && <p className="field__hint">{tx("还没有调度人", "No dispatchers yet")}</p>}
                  {readOnly ? (
                    <ul className="picked__list">
                      {dispatchers.map((row, index) => (
                        <li key={index} className="picked__row">
                          <span className="picked__main">
                            <span className="picked__name">{row.name}</span>
                            <span className="product-code">{row.phone}</span>
                          </span>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <>
                      {dispatchers.map((row, index) => {
                        const issues = dispatcherIssues.filter((issue) => issue.index === index);
                        const set = (changes: Partial<DispatcherRow>): void => {
                          setDispatchers(dispatchers.map((entry, at) => (at === index ? { ...entry, ...changes } : entry)));
                          clearServer("dispatchers");
                        };
                        return (
                          <div key={index} className="prow prow--pair">
                            <label className="prow__cell">
                              <span className="prow__label">{tx("姓名", "Name")}</span>
                              <input className="input" id={`dispatcher-${index}-name`} autoComplete="off" readOnly={busy} aria-label={tx(`第 ${index + 1} 个调度人的姓名`, `Dispatcher ${index + 1} name`)} aria-invalid={issues.some((issue) => issue.field === "name") || undefined} value={row.name} onChange={(event) => set({ name: event.target.value })} />
                            </label>
                            <label className="prow__cell">
                              <span className="prow__label">{tx("电话", "Phone")}</span>
                              <input className="input" id={`dispatcher-${index}-phone`} type="tel" autoComplete="off" placeholder="+81 90 1234 5678" readOnly={busy} aria-label={tx(`第 ${index + 1} 个调度人的电话`, `Dispatcher ${index + 1} phone`)} aria-invalid={issues.some((issue) => issue.field === "phone") || undefined} value={row.phone} onChange={(event) => set({ phone: event.target.value })} />
                            </label>
                            <IconButton icon="x" label={tx(`删除第 ${index + 1} 个调度人`, `Delete dispatcher ${index + 1}`)} disabled={busy} onClick={() => setDispatchers(dispatchers.filter((_, at) => at !== index))} />
                            {issues.length > 0 && <FieldErrors id={`dispatcher-${index}-error`} errors={issues.map((issue) => issue.text.replace(/^(调度人：|Dispatchers: )/, ""))} />}
                          </div>
                        );
                      })}
                      <div>
                        <Button size="sm" id="dispatchers-add" disabled={busy || dispatchers.length >= PRODUCT_LIMITS.maxDispatchers} onClick={() => setDispatchers([...dispatchers, { name: "", phone: "" }])}>
                          <Icon name="plus" />
                          {tx("添加调度人", "Add dispatcher")}
                        </Button>
                        {dispatchers.length >= PRODUCT_LIMITS.maxDispatchers && <span className="field__hint">{tx(` 最多 ${PRODUCT_LIMITS.maxDispatchers} 个`, ` Up to ${PRODUCT_LIMITS.maxDispatchers}`)}</span>}
                      </div>
                    </>
                  )}
                  <FieldErrors id="dispatchers-error" errors={server["dispatchers"] ?? []} />
                  {missingHint("dispatchers", cleanDispatchers(dispatchers).length > 0)}
                  {duplicate > 0 && <Warning>{tx(`第 ${duplicate + 1} 个调度人的电话和第 ${phones.indexOf(phones[duplicate] ?? "") + 1} 个相同。`, `Dispatcher ${duplicate + 1} has the same phone as dispatcher ${phones.indexOf(phones[duplicate] ?? "") + 1}.`)}</Warning>}
                  <p className="field__hint">{onPlatform ? "接到订单后联系谁。姓名和电话会随订单一起发给平台客服和供应商的调度系统。" : tx("接到订单后联系谁。姓名和电话会随订单一起发给平台客服和你们的调度系统。电话建议带国家区号。", "Who to contact after an order comes in. Names and phones are sent with the order to platform support and your dispatch system. Include the country code in phone numbers.")}</p>
                </fieldset>
              </div>
            </section>
            {/* 包车机场套餐的机场绑定（M9P-22，ADR 0098）：单独保存，不跟这一步的保存走 */}
            {product !== null && product.category === "charter" && <CharterAirportsCard frame={frame} product={product} />}
            {/* 城市和接送点的名称来自公开数据，按许可要注明来源（ADR 0014、0024） */}
            <Attributions sources={placeSources(category === "airport_transfer")} />
            {addingBrand && (
              <BrandDialog
                onClose={() => setAddingBrand(false)}
                onCreated={(brand) => {
                  setAddingBrand(false);
                  brands.set([...(brands.state.data ?? []), brand]);
                  setBrandId(brand.id);
                  requestAnimationFrame(() => document.getElementById("brand-select")?.focus());
                }}
              />
            )}
          </>
        );
      }}
    </StepShell>
  );
}
