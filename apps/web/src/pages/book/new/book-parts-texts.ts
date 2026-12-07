/**
 * 新预订页 `/book` 四步里的各个小块（右侧栏、乘客信息、乘客 / 行李、车内示意图、车型列表、经停点、价格明细、
 * 手机上的日期 / 时间选择页、主站页面外壳）的固定文案，中 / 日 / 英（M11-04，ADR 0113）。
 * 中文逐字同原来写在组件里的（M11-03 已冻结）；`{名字}` 是占位，由 `bookPartsCopy` 按参数替换。
 * 只从 `guest-texts.ts` 取类型：那边登记时要引用这张表，运行时互相引用会在加载顺序上出错。
 */
import type { GuestLang } from "../../../lib/guest-lang.ts";
import type { LangTexts } from "../../../lib/lang-text.ts";

export type BookPartsTextKey =
  // 两句接在一起（中文、日文直接接，英文中间空一格）
  | "twoSentences"
  // 标签后面括号里补一句（「上车地点（航站楼，选填）」）
  | "labelWithNote"
  // 主站页面外壳
  | "pageTitle"
  | "heading"
  | "lead"
  // 右侧栏
  | "routeMapAlt"
  | "addonsTitle"
  | "fare"
  | "kmLabel"
  | "addonsDifference"
  | "total"
  | "recalculating"
  | "addonsUnavailable"
  | "fxCurrency"
  | "fxHint"
  | "requote"
  | "submitting"
  | "goPay"
  | "payMethods"
  | "card"
  // 乘客信息
  | "bookFor"
  | "forSelf"
  | "forOther"
  | "bookerName"
  | "riderName"
  | "email"
  | "phone"
  | "riderNameHint"
  | "riderPhone"
  | "riderPhoneHint"
  | "messagingApp"
  | "messagingNone"
  | "messagingHandle"
  | "notes"
  // 乘客 / 行李
  | "travellers"
  | "passengers"
  | "luggage"
  | "decrease"
  | "increase"
  // 车内示意图
  | "seats"
  | "bags"
  | "seatNote"
  | "seatMapAlt"
  | "driver"
  | "diagram"
  // 车型列表
  | "charterPackage"
  | "chosen"
  | "choose"
  | "showAll"
  // 经停点
  | "waypointsLegend"
  | "waypointsHint"
  | "waypointNth"
  | "thisWaypoint"
  | "waypointMoved"
  | "waypointRemovedNth"
  | "waypointRemovedNamed"
  | "waypointLabel"
  | "stayLabel"
  | "stayPlaceholder"
  | "moveUp"
  | "moveDown"
  | "remove"
  | "addWaypoint"
  // 价格明细
  | "breakdownLabel"
  // 手机上的日期、时间选择页
  | "pickDate"
  | "pickTime"
  | "confirm";

const ZH: Readonly<Record<BookPartsTextKey, string>> = {
  twoSentences: "{first}{second}",
  labelWithNote: "{label}（{note}）",
  pageTitle: "预订用车 · MoveGlobal 用车",
  heading: "预订用车",
  lead: "输入出发地和目的地，马上看到所有车型的一口价",
  routeMapAlt: "路线图：{from} → {to}，{summary}",
  addonsTitle: "附加服务（选填）",
  fare: "车费",
  kmLabel: "公里数",
  addonsDifference: "附加服务（合计差额）",
  total: "合计",
  recalculating: "正在重新计算…",
  addonsUnavailable: "这个车型现在加不了所选的附加服务，请减少附加服务或换一个车型。",
  fxCurrency: "参考币种",
  fxHint: "只影响参考价，实际按订单币种付款",
  requote: "重新查询价格",
  submitting: "正在提交",
  goPay: "去付款 →",
  payMethods: "支付方式：",
  card: "银行卡",
  bookFor: "为谁预订",
  forSelf: "为自己预订",
  forOther: "为他人预订",
  bookerName: "预订人姓名",
  riderName: "乘车人姓名",
  email: "邮箱",
  phone: "手机号（含国家码）",
  riderNameHint: "确认邮件仍发给上面的预订人",
  riderPhone: "乘车人电话 / WhatsApp",
  riderPhoneHint: "司机当天联系乘车人用，如 +81 90-1234-5678",
  messagingApp: "微信 / LINE / WhatsApp（选填）",
  messagingNone: "不填",
  messagingHandle: "即时通讯账号",
  notes: "给司机的备注（选填）",
  travellers: "乘客 / 行李",
  passengers: "乘客",
  luggage: "行李",
  decrease: "减少{label}",
  increase: "增加{label}",
  seats: "乘客座位 {count} 个",
  bags: "行李 {count} 件（{basis}）",
  seatNote: "人数少时空座位也可以放行李",
  seatMapAlt: "{name}的车内示意图：{seats}，{bags}",
  driver: "司机",
  diagram: "示意图",
  charterPackage: "包车套餐",
  chosen: "已选择",
  choose: "选择",
  showAll: "显示全部 {count} 个车型 ▾",
  waypointsLegend: "经停点（选填）",
  waypointsHint: "按顺序填想去的景点和每处大概停留多久，最多 {max} 个；价格按经停点所在区域和行程总时长计算。",
  waypointNth: "第 {number} 个经停点",
  thisWaypoint: "这个经停点",
  waypointMoved: "{name} 现在排第 {position}，共 {count} 个",
  waypointRemovedNth: "已删除第 {number} 个经停点",
  waypointRemovedNamed: "已删除经停点「{name}」",
  waypointLabel: "经停点 {number}",
  stayLabel: "经停点 {number} 停留时长",
  stayPlaceholder: "停留多久",
  moveUp: "把 {name} 上移",
  moveDown: "把 {name} 下移",
  remove: "删除 {name}",
  addWaypoint: "添加经停点",
  breakdownLabel: "价格明细",
  pickDate: "点按选择日期",
  pickTime: "点按选择时间",
  confirm: "确定",
};

export const BOOK_PARTS_TEXTS: LangTexts<BookPartsTextKey> = {
  zh: ZH,
  ja: {
    twoSentences: "{first}{second}",
    labelWithNote: "{label}（{note}）",
    pageTitle: "配車を予約 · MoveGlobal 配車",
    heading: "配車を予約",
    lead: "出発地と目的地を入力すると、すべての車種の確定料金をすぐにご確認いただけます",
    routeMapAlt: "ルート図：{from} → {to}、{summary}",
    addonsTitle: "オプション（任意）",
    fare: "車両料金",
    kmLabel: "距離",
    addonsDifference: "オプション（差額の合計）",
    total: "合計",
    recalculating: "再計算しています…",
    addonsUnavailable: "この車種では選択したオプションを現在追加できません。オプションを減らすか、別の車種をお選びください。",
    fxCurrency: "参考通貨",
    fxHint: "参考料金の表示のみに使います。お支払いはご予約の通貨で行います",
    requote: "料金を再検索",
    submitting: "送信しています",
    goPay: "お支払いへ →",
    payMethods: "お支払い方法：",
    card: "クレジットカード",
    bookFor: "どなたの予約ですか",
    forSelf: "ご自身の予約",
    forOther: "ほかの方の予約",
    bookerName: "ご予約者のお名前",
    riderName: "ご乗車の方のお名前",
    email: "メールアドレス",
    phone: "携帯電話番号（国番号を含む）",
    riderNameHint: "確認メールは上のご予約者に送ります",
    riderPhone: "ご乗車の方の電話番号 / WhatsApp",
    riderPhoneHint: "当日ドライバーがご乗車の方に連絡するときに使います（例：+81 90-1234-5678）",
    messagingApp: "WeChat / LINE / WhatsApp（任意）",
    messagingNone: "なし",
    messagingHandle: "メッセージアプリのアカウント",
    notes: "ドライバーへの備考（任意）",
    travellers: "乗車人数 / 荷物",
    passengers: "乗車人数",
    luggage: "荷物",
    decrease: "{label}を減らす",
    increase: "{label}を増やす",
    seats: "乗客席 {count} 席",
    bags: "荷物 {count} 個（{basis}）",
    seatNote: "人数が少ない場合は空いた座席にも荷物を置けます",
    seatMapAlt: "{name}の車内イメージ：{seats}、{bags}",
    driver: "ドライバー",
    diagram: "イメージ図",
    charterPackage: "貸切プラン",
    chosen: "選択中",
    choose: "選択する",
    showAll: "全 {count} 車種を表示 ▾",
    waypointsLegend: "経由地（任意）",
    waypointsHint: "行きたいスポットを順番に入力し、それぞれのおおよその滞在時間を選んでください。最大 {max} か所です。料金は経由地のエリアと行程全体の所要時間で計算します。",
    waypointNth: "{number} 番目の経由地",
    thisWaypoint: "この経由地",
    waypointMoved: "{name} は {count} か所中 {position} 番目になりました",
    waypointRemovedNth: "{number} 番目の経由地を削除しました",
    waypointRemovedNamed: "経由地「{name}」を削除しました",
    waypointLabel: "経由地 {number}",
    stayLabel: "経由地 {number} の滞在時間",
    stayPlaceholder: "滞在時間",
    moveUp: "{name} を上へ",
    moveDown: "{name} を下へ",
    remove: "{name} を削除",
    addWaypoint: "経由地を追加",
    breakdownLabel: "料金の内訳",
    pickDate: "タップして日付を選択",
    pickTime: "タップして時刻を選択",
    confirm: "決定",
  },
  en: {
    twoSentences: "{first} {second}",
    labelWithNote: "{label} ({note})",
    pageTitle: "Book a ride · MoveGlobal",
    heading: "Book a ride",
    lead: "Enter your pickup and destination to see fixed prices for every vehicle right away",
    routeMapAlt: "Route map: {from} → {to}, {summary}",
    addonsTitle: "Extras (optional)",
    fare: "Fare",
    kmLabel: "Distance",
    addonsDifference: "Extras (total difference)",
    total: "Total",
    recalculating: "Recalculating…",
    addonsUnavailable: "The selected extras aren't available for this vehicle right now. Please remove some extras or choose another vehicle.",
    fxCurrency: "Reference currency",
    fxHint: "Only changes the reference price; you pay in the order currency",
    requote: "Check prices again",
    submitting: "Submitting",
    goPay: "Go to payment →",
    payMethods: "Payment method: ",
    card: "Card",
    bookFor: "Who is this booking for",
    forSelf: "For myself",
    forOther: "For someone else",
    bookerName: "Your name",
    riderName: "Passenger name",
    email: "Email",
    phone: "Mobile number (with country code)",
    riderNameHint: "The confirmation email still goes to you",
    riderPhone: "Passenger phone / WhatsApp",
    riderPhoneHint: "The driver uses this to contact the passenger on the day, e.g. +81 90-1234-5678",
    messagingApp: "WeChat / LINE / WhatsApp (optional)",
    messagingNone: "None",
    messagingHandle: "Messaging account",
    notes: "Notes for the driver (optional)",
    travellers: "Passengers / luggage",
    passengers: "Passengers",
    luggage: "Luggage",
    decrease: "Decrease {label}",
    increase: "Increase {label}",
    seats: "Passenger seats: {count}",
    bags: "Luggage: {count} ({basis})",
    seatNote: "With fewer passengers, empty seats can hold luggage too",
    seatMapAlt: "{name} seating plan: {seats}, {bags}",
    driver: "Driver",
    diagram: "Illustration",
    charterPackage: "Charter package",
    chosen: "Selected",
    choose: "Select",
    showAll: "Show all {count} vehicles ▾",
    waypointsLegend: "Stops (optional)",
    waypointsHint: "Add the places you want to visit in order and roughly how long you'll stay at each, up to {max}. The price is based on the areas of the stops and the total trip time.",
    waypointNth: "Stop {number}",
    thisWaypoint: "This stop",
    waypointMoved: "{name} is now number {position} of {count}",
    waypointRemovedNth: "Stop {number} removed",
    waypointRemovedNamed: "Stop “{name}” removed",
    waypointLabel: "Stop {number}",
    stayLabel: "Stop {number} length of stay",
    stayPlaceholder: "How long",
    moveUp: "Move {name} up",
    moveDown: "Move {name} down",
    remove: "Remove {name}",
    addWaypoint: "Add a stop",
    breakdownLabel: "Price breakdown",
    pickDate: "Tap to choose a date",
    pickTime: "Tap to choose a time",
    confirm: "Done",
  },
};

export function bookPartsCopy(key: BookPartsTextKey, lang: GuestLang, params: Readonly<Record<string, string | number>> = {}): string {
  const template = BOOK_PARTS_TEXTS[lang][key] || ZH[key];
  return template.replace(/\{(\w+)\}/g, (whole, name: string) => (name in params ? String(params[name]) : whole));
}
