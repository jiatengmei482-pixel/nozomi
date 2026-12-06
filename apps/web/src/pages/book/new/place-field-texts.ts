/**
 * 地址框（`PlaceField`：新预订页、经停点、行程报价页共用）的固定文案，中 / 日 / 英（M11-04，ADR 0113）。
 * 中文逐字同原来写在组件里的（M11-03 已冻结）；`{名字}` 是占位，由 `placeFieldCopy` 按参数替换。
 * 拼起来的话都写成整句：谷歌用不了、有没有地图选点的几种组合各一句，「也可以在地图上选点」用 `withMap` 接在后面。
 * 只从 `guest-texts.ts` 取类型：那边登记时要引用这张表，运行时互相引用会在加载顺序上出错。
 */
import type { GuestLang } from "../../../lib/guest-lang.ts";
import type { LangTexts } from "../../../lib/guest-texts.ts";

export type PlaceFieldTextKey =
  | "kindAirport"
  | "kindStation"
  | "withMap"
  | "dailyPlatform"
  | "dailyPlatformMap"
  | "downPlatform"
  | "dailyNone"
  | "dailyNoneMap"
  | "downNone"
  | "downNoneMap"
  | "tooFast"
  | "down"
  | "detailsDaily"
  | "detailsNone"
  | "detailsFailed"
  | "mapPicked"
  | "mapFilled"
  | "short"
  | "loading"
  | "results"
  | "empty"
  | "listLabel"
  | "mapUnavailable"
  | "mapGroup"
  | "mapClose"
  | "mapOpen"
  | "placeholder";

const ZH: Readonly<Record<PlaceFieldTextKey, string>> = {
  kindAirport: "机场",
  kindStation: "车站",
  withMap: "{text}也可以在地图上选点。",
  dailyPlatform: "地址提示暂时不可用，下面只有平台的机场和车站。",
  dailyPlatformMap: "地址提示暂时不可用，下面只有平台的机场和车站；也可以在地图上选点。",
  downPlatform: "地址提示暂时用不了，下面只有平台的机场和车站。",
  dailyNone: "地址提示暂时不可用。请输入机场、车站的名称。",
  dailyNoneMap: "地址提示暂时不可用。请在地图上选点，或输入机场、车站的名称。",
  downNone: "地址提示暂时用不了。请输入机场、车站的名称。",
  downNoneMap: "地址提示暂时用不了。请在地图上选点，或输入机场、车站的名称。",
  tooFast: "输入太快了，请稍等几秒再输入。",
  down: "地址提示暂时用不了。",
  detailsDaily: "地址提示暂时不可用，没有取到这个地点的位置，请选平台的机场、车站。",
  detailsNone: "没有取到这个地点的位置，请换一个候选。",
  detailsFailed: "没有取到这个地点的位置，请稍后再选一次。",
  mapPicked: "已选好地图上的位置。",
  mapFilled: "已填入这个位置的地址。",
  short: "请至少输入 2 个字，如酒店名、地址或机场",
  loading: "正在查找…",
  results: "找到 {count} 个地点，用 ↑↓ 选择、回车确认。",
  empty: "没有找到。请换个说法（如酒店的英文名、地址）。",
  listLabel: "{label}的候选",
  mapUnavailable: "地图加载不出来（可能是网络原因）。请用上面的搜索找到地址；门牌、楼层等可以写在下单时的「给司机的备注」里。",
  mapGroup: "{label}的地图",
  mapClose: "收起地图",
  mapOpen: "在地图上选点",
  placeholder: "点按输入地址",
};

export const PLACE_FIELD_TEXTS: LangTexts<PlaceFieldTextKey> = {
  zh: ZH,
  ja: {
    kindAirport: "空港",
    kindStation: "駅",
    withMap: "{text}地図で地点を選ぶこともできます。",
    dailyPlatform: "住所の候補は現在表示できません。下には当サイトの空港と駅のみ表示しています。",
    dailyPlatformMap: "住所の候補は現在表示できません。下には当サイトの空港と駅のみ表示しています。地図で地点を選ぶこともできます。",
    downPlatform: "住所の候補は一時的に利用できません。下には当サイトの空港と駅のみ表示しています。",
    dailyNone: "住所の候補は現在表示できません。空港・駅の名前を入力してください。",
    dailyNoneMap: "住所の候補は現在表示できません。地図で地点を選ぶか、空港・駅の名前を入力してください。",
    downNone: "住所の候補は一時的に利用できません。空港・駅の名前を入力してください。",
    downNoneMap: "住所の候補は一時的に利用できません。地図で地点を選ぶか、空港・駅の名前を入力してください。",
    tooFast: "入力が速すぎます。数秒待ってから入力してください。",
    down: "住所の候補は一時的に利用できません。",
    detailsDaily: "住所の候補は現在表示できず、この地点の位置を取得できませんでした。当サイトの空港・駅を選んでください。",
    detailsNone: "この地点の位置を取得できませんでした。別の候補を選んでください。",
    detailsFailed: "この地点の位置を取得できませんでした。しばらくしてからもう一度選んでください。",
    mapPicked: "地図上の位置を選びました。",
    mapFilled: "この位置の住所を入力しました。",
    short: "2 文字以上入力してください（ホテル名、住所、空港など）",
    loading: "検索しています…",
    results: "{count} 件の地点が見つかりました。↑↓ で選び、Enter で確定します。",
    empty: "見つかりませんでした。別の言い方（ホテルの英語名、住所など）でお試しください。",
    listLabel: "{label}の候補",
    mapUnavailable: "地図を読み込めませんでした（通信状況による可能性があります）。上の検索で住所を探してください。番地や階数などは、ご注文時の「ドライバーへの備考」に書けます。",
    mapGroup: "{label}の地図",
    mapClose: "地図を閉じる",
    mapOpen: "地図で地点を選ぶ",
    placeholder: "タップして住所を入力",
  },
  en: {
    kindAirport: "Airport",
    kindStation: "Station",
    withMap: "{text} You can also pick a point on the map.",
    dailyPlatform: "Address suggestions are unavailable right now. Only our airports and stations are listed below.",
    dailyPlatformMap: "Address suggestions are unavailable right now. Only our airports and stations are listed below; you can also pick a point on the map.",
    downPlatform: "Address suggestions are temporarily unavailable. Only our airports and stations are listed below.",
    dailyNone: "Address suggestions are unavailable right now. Enter the name of an airport or station.",
    dailyNoneMap: "Address suggestions are unavailable right now. Pick a point on the map, or enter the name of an airport or station.",
    downNone: "Address suggestions are temporarily unavailable. Enter the name of an airport or station.",
    downNoneMap: "Address suggestions are temporarily unavailable. Pick a point on the map, or enter the name of an airport or station.",
    tooFast: "You're typing too fast. Please wait a few seconds and try again.",
    down: "Address suggestions are temporarily unavailable.",
    detailsDaily: "Address suggestions are unavailable right now and we couldn't get this place's location. Please choose one of our airports or stations.",
    detailsNone: "We couldn't get this place's location. Please choose another suggestion.",
    detailsFailed: "We couldn't get this place's location. Please choose it again in a moment.",
    mapPicked: "Location on the map selected.",
    mapFilled: "Address for this location filled in.",
    short: "Enter at least 2 characters, such as a hotel name, address or airport",
    loading: "Searching…",
    results: "{count} places found. Use ↑↓ to choose and Enter to confirm.",
    empty: "No results. Try different words (such as the hotel's English name or the address).",
    listLabel: "Suggestions for {label}",
    mapUnavailable: "The map couldn't load (possibly a network issue). Please find the address with the search above; you can add the building number, floor and so on in “Notes for the driver” when you order.",
    mapGroup: "Map for {label}",
    mapClose: "Hide map",
    mapOpen: "Pick on the map",
    placeholder: "Tap to enter an address",
  },
};

export function placeFieldCopy(key: PlaceFieldTextKey, lang: GuestLang, params: Readonly<Record<string, string | number>> = {}): string {
  const template = PLACE_FIELD_TEXTS[lang][key] || ZH[key];
  return template.replace(/\{(\w+)\}/g, (whole, name: string) => (name in params ? String(params[name]) : whole));
}
