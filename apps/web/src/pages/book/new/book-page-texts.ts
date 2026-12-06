/**
 * 预订页 `/book` 四步主组件（`BookNewPage.tsx`）的固定文案，按语言分（M11-04，ADR 0113）。
 * 中文是业主冻结的原文，逐字不改；日文、英文按 `docs/copy/glossary.md`。`{名字}` 是占位，由 `bookPageCopy` 按参数替换。
 */
import { type LangTexts, langText } from "../../../lib/lang-text.ts";
import type { GuestLang } from "../../../lib/guest-lang.ts";

export type BookPageTextKey =
  | "tripPickup"
  | "tripDropoff"
  | "tripPointToPoint"
  | "pointPickup"
  | "pointDropoff"
  | "pointFrom"
  | "pointTo"
  | "linkCode"
  | "listSeparator"
  | "andSeparator"
  | "linkMissing"
  | "linkFailed"
  | "errFromCharter"
  | "errFrom"
  | "noOnlineQuote"
  | "errToCharter"
  | "errTo"
  | "errPackageHours"
  | "errWaypoints"
  | "errDate"
  | "errTime"
  | "supportPhone"
  | "actionReadCities"
  | "actionReadCharterHours"
  | "actionQuote"
  | "actionAddons"
  | "actionSubmitOrder"
  | "waypointNth"
  | "notesTooLong"
  | "notesFlightTooLong"
  | "riderNameRequired"
  | "riderPhoneRequired"
  | "fixFields"
  | "chooseVehicleFirst"
  | "addonUnavailable"
  | "stillPricing"
  | "consentError"
  | "consentNotice"
  | "submitFailedRetrySafe"
  | "loadingPage"
  | "pageFailed"
  | "retry"
  | "notOpenTitle"
  | "notOpenBody"
  | "citiesFailed"
  | "noCitiesTitle"
  | "noCitiesBody"
  | "timeArrival"
  | "timeCharter"
  | "timeTransfer"
  | "charterItineraryHours"
  | "charterItinerary"
  | "charterHours"
  | "charter"
  | "whenLanding"
  | "stepsLabel"
  | "stepDone"
  | "stepCurrent"
  | "stepTodo"
  | "tripTitle"
  | "tripType"
  | "dropoffHint"
  | "legacyDropoffInfo"
  | "noPackages"
  | "packageHours"
  | "manualHoursPlaceholder"
  | "hoursOption"
  | "manualHoursHint"
  | "itineraryAutoTitle"
  | "itineraryAutoBody"
  | "upgradeHint"
  | "packagesFailed"
  | "pickEndsFirst"
  | "chooseHours"
  | "loadingShort"
  | "overageHint"
  | "dateLabel"
  | "localTimeHint"
  | "nextVehicles"
  | "changeToHours"
  | "vehiclesEmptyCharter"
  | "vehiclesEmpty"
  | "quoting"
  | "noOnlineTitle"
  | "quoteFailedTitle"
  | "noVehicles"
  | "vehiclesNote"
  | "scheduleTitle"
  | "vehiclesTitle"
  | "back"
  | "nextContact"
  | "flightNo"
  | "signNameOptional"
  | "signNameHint"
  | "nextReview"
  | "waypoints"
  | "stopLine"
  | "stopLineDeadline"
  | "durationLabel"
  | "whenArrivalLabel"
  | "whenLabel"
  | "travellersLabel"
  | "booker"
  | "rider"
  | "email"
  | "phone"
  | "flightKind"
  | "freeWait"
  | "freeWaitUnlimited"
  | "freeWaitMinutes"
  | "riderPhone"
  | "signName"
  | "notes"
  | "vehiclePriceTitle"
  | "recalculating"
  | "summaryHint"
  | "summaryTrip"
  | "summaryPassenger"
  | "edit"
  | "editTrip"
  | "editVehicle"
  | "editPassenger"
  | "reviewTitle"
  | "reviewRequoting"
  | "reviewNoQuote"
  | "legalLabel"
  | "summaryTitle"
  | "summaryNothing"
  | "labelWithColon";

export const BOOK_PAGE_TEXTS: LangTexts<BookPageTextKey> = {
  zh: {
    tripPickup: "接机",
    tripDropoff: "送机",
    tripPointToPoint: "点对点",
    pointPickup: "上车地点",
    pointDropoff: "下车地点",
    pointFrom: "出发地",
    pointTo: "目的地",
    linkCode: "「{code}」",
    listSeparator: "、",
    andSeparator: "和",
    linkMissing: "链接里的地点{codes}没有找到，请在下面重新选择{which}。",
    linkFailed: "链接里的地点{codes}暂时无法读取，请稍后刷新页面，或在下面直接选择。",
    errFromCharter: "请从候选里选上车地点",
    errFrom: "请从候选里选出发地",
    noOnlineQuote: "这个地址暂时没有在线报价，请联系客服",
    errToCharter: "请选择下车地点",
    errTo: "请从候选里选目的地",
    errPackageHours: "请选择包车时长",
    errWaypoints: "请把经停点填完整",
    errDate: "请选择日期",
    errTime: "请选择时间",
    supportPhone: "客服电话：",
    actionReadCities: "读取城市",
    actionReadCharterHours: "读取包车时长",
    actionQuote: "查询价格",
    actionAddons: "计算附加服务",
    actionSubmitOrder: "提交订单",
    waypointNth: "第 {n} 个经停点",
    notesTooLong: "备注最多 {max} 个字，请删短一些。",
    notesFlightTooLong: "航班号和备注加起来最多 {max} 个字，请删短一些。",
    riderNameRequired: "请填写乘车人姓名",
    riderPhoneRequired: "请填写乘车人的电话或 WhatsApp 号码，以 + 和国家码开头，如 +81 90-1234-5678",
    fixFields: "有几项没有填好，请看标红的地方。",
    chooseVehicleFirst: "请先选择车型。",
    addonUnavailable: "这个车型现在加不了所选的附加服务，请减少附加服务或换一个车型。",
    stillPricing: "价格还在计算，请稍等再点「去付款」。",
    consentError: "需要同意保存支付方式才能下单",
    consentNotice: "请先勾选同意保存银行卡，再点「去付款」。",
    submitFailedRetrySafe: "{failure}再点一次「去付款」不会重复下单。",
    loadingPage: "正在打开预订页",
    pageFailed: "页面没有打开",
    retry: "重试",
    notOpenTitle: "暂未开放预订",
    notOpenBody: "官网的在线预订还没有开放，请稍后再来。已经下过单的客人可以点上方的「查订单」查看订单。",
    citiesFailed: "城市列表加载失败，请刷新重试",
    noCitiesTitle: "暂时没有可预订的城市",
    noCitiesBody: "现在还没有可以在线预订用车的城市，请稍后再来。",
    timeArrival: "航班落地时间（当地）",
    timeCharter: "上车时间（当地）",
    timeTransfer: "用车时间（当地）",
    charterItineraryHours: "包车 {hours} 小时（按行程）",
    charterItinerary: "包车（按行程）",
    charterHours: "包车 {hours} 小时",
    charter: "包车",
    whenLanding: "{time} 落地",
    stepsLabel: "预订步骤",
    stepDone: "第 {number} 步：{name}（已完成，回到这一步）",
    stepCurrent: "第 {number} 步：{name}（当前）",
    stepTodo: "第 {number} 步：{name}",
    tripTitle: "您的行程",
    tripType: "用车类型",
    dropoffHint: "包车结束时在哪里下车，价格按上车和下车地点算。",
    legacyDropoffInfo: "请选择下车地点，包车现在按上车和下车地点报价。",
    noPackages: "这段行程的包车还没有可以在线预订的套餐，请联系客服",
    packageHours: "包车时长",
    manualHoursPlaceholder: "请选择大概的时长",
    hoursOption: "{hours} 小时",
    manualHoursHint: "没有在线报价时，选一个大概的时长，客服报价时会和您确认",
    itineraryAutoTitle: "包车时长：按行程自动选套餐",
    itineraryAutoBody: "有经停点时，按各段行驶时间和停留时长算出总时长，自动选合适的套餐。",
    upgradeHint: "想多留些时间可以选更长的套餐；不能选比预计用时短的",
    packagesFailed: "包车时长加载失败，请刷新重试",
    pickEndsFirst: "先选上车、下车地点",
    chooseHours: "请选择时长",
    loadingShort: "正在读取",
    overageHint: "超出套餐的时长和公里服务后按实际收取",
    dateLabel: "日期（当地）",
    localTimeHint: "{city}的当地时间",
    nextVehicles: "下一步：选择车型",
    changeToHours: "改选 {hours} 小时",
    vehiclesEmptyCharter: "选好上车地点、下车地点、包车时长、日期和时间后，这里会列出可乘坐的车型和价格。",
    vehiclesEmpty: "填好出发地、目的地、日期和时间后，这里会列出可乘坐的车型和一口价。",
    quoting: "正在查询价格",
    noOnlineTitle: "没有在线报价",
    quoteFailedTitle: "价格查询失败，请重试",
    noVehicles: "没有可预订的车",
    vehiclesNote: "按价格从低到高 · 座位不足的已隐藏。报价 30 分钟内有效（到当地时间 {time}），过了请重新查询。",
    scheduleTitle: "行程时间表",
    vehiclesTitle: "选择车型",
    back: "上一步",
    nextContact: "下一步：填写乘客信息",
    flightNo: "航班号",
    signNameOptional: "举牌姓名（选填）",
    signNameHint: "司机在到达口举的牌子上写的名字，如 ZHANG SAN",
    nextReview: "下一步：核对订单",
    waypoints: "经停点",
    stopLine: "{number} {name}（停留 {stay}）",
    stopLineDeadline: "{number} {name}（停留 {stay}，{deadline}）",
    durationLabel: "行程时长",
    whenArrivalLabel: "航班落地（当地时间）",
    whenLabel: "用车时间（当地时间）",
    travellersLabel: "乘客 / 行李",
    booker: "预订人",
    rider: "乘车人",
    email: "邮箱",
    phone: "手机号",
    flightKind: "航班类型",
    freeWait: "免费等待",
    freeWaitUnlimited: "不限时",
    freeWaitMinutes: "航班落地后 {minutes} 分钟",
    riderPhone: "乘车人电话 / WhatsApp",
    signName: "举牌姓名",
    notes: "给司机的备注",
    vehiclePriceTitle: "车型和价格",
    recalculating: "正在重新计算…",
    summaryHint: "每确认一步，这里会加上那一步的内容。",
    summaryTrip: "行程",
    summaryPassenger: "乘客信息",
    edit: "修改",
    editTrip: "修改行程",
    editVehicle: "修改车型和价格",
    editPassenger: "修改乘客信息",
    reviewTitle: "核对订单",
    reviewRequoting: "正在重新查询价格…",
    reviewNoQuote: "选的车型现在无法在线报价，请点「修改」重新选择车型。",
    legalLabel: "法律文案",
    summaryTitle: "行程摘要",
    summaryNothing: "还没有确认的内容",
    labelWithColon: "{label}：",
  },
  ja: {
    tripPickup: "空港お迎え",
    tripDropoff: "空港お送り",
    tripPointToPoint: "地点間送迎",
    pointPickup: "乗車場所",
    pointDropoff: "降車場所",
    pointFrom: "出発地",
    pointTo: "目的地",
    linkCode: "「{code}」",
    listSeparator: "、",
    andSeparator: "と",
    linkMissing: "リンクの地点{codes}が見つかりませんでした。下で{which}を選び直してください。",
    linkFailed: "リンクの地点{codes}を読み込めませんでした。しばらくしてからページを再読み込みするか、下で直接選んでください。",
    errFromCharter: "候補から乗車場所を選んでください",
    errFrom: "候補から出発地を選んでください",
    noOnlineQuote: "この住所はまだオンライン見積もりに対応していません。カスタマーサポートにお問い合わせください",
    errToCharter: "降車場所を選んでください",
    errTo: "候補から目的地を選んでください",
    errPackageHours: "貸切時間を選んでください",
    errWaypoints: "経由地をすべて入力してください",
    errDate: "日付を選んでください",
    errTime: "時刻を選んでください",
    supportPhone: "カスタマーサポート電話：",
    actionReadCities: "都市の読み込み",
    actionReadCharterHours: "貸切時間の読み込み",
    actionQuote: "料金の照会",
    actionAddons: "オプション料金の計算",
    actionSubmitOrder: "ご予約の送信",
    waypointNth: "{n} 番目の経由地",
    notesTooLong: "備考は {max} 文字以内で入力してください。",
    notesFlightTooLong: "便名と備考は合わせて {max} 文字以内で入力してください。",
    riderNameRequired: "ご乗車の方のお名前を入力してください",
    riderPhoneRequired: "ご乗車の方の電話番号または WhatsApp 番号を、+ と国番号から入力してください（例：+81 90-1234-5678）",
    fixFields: "入力が必要な項目があります。赤く表示された箇所をご確認ください。",
    chooseVehicleFirst: "先に車種を選んでください。",
    addonUnavailable: "この車種には、選んだオプションを現在追加できません。オプションを減らすか、別の車種を選んでください。",
    stillPricing: "料金を計算中です。少し待ってから「お支払いへ」を押してください。",
    consentError: "ご予約には、お支払い方法の保存への同意が必要です",
    consentNotice: "カードの保存に同意するにチェックを入れてから、「お支払いへ」を押してください。",
    submitFailedRetrySafe: "{failure}もう一度「お支払いへ」を押しても、予約が重複することはありません。",
    loadingPage: "予約ページを開いています",
    pageFailed: "ページを開けませんでした",
    retry: "再試行",
    notOpenTitle: "予約受付はまだ始まっていません",
    notOpenBody: "公式サイトのオンライン予約はまだ始まっていません。しばらくしてから再度お越しください。すでにご予約済みの方は、上の「予約の確認」からご予約を確認できます。",
    citiesFailed: "都市一覧を読み込めませんでした。再読み込みしてもう一度お試しください",
    noCitiesTitle: "予約できる都市はまだありません",
    noCitiesBody: "オンラインで配車を予約できる都市はまだありません。しばらくしてから再度お越しください。",
    timeArrival: "便の到着時刻（現地）",
    timeCharter: "乗車時刻（現地）",
    timeTransfer: "ご利用時刻（現地）",
    charterItineraryHours: "貸切 {hours} 時間（旅程に応じて）",
    charterItinerary: "貸切（旅程に応じて）",
    charterHours: "貸切 {hours} 時間",
    charter: "貸切",
    whenLanding: "{time} 着",
    stepsLabel: "予約の手順",
    stepDone: "ステップ {number}：{name}（完了。このステップに戻る）",
    stepCurrent: "ステップ {number}：{name}（現在）",
    stepTodo: "ステップ {number}：{name}",
    tripTitle: "ご旅程",
    tripType: "ご利用の種類",
    dropoffHint: "貸切の終了時に降車する場所です。料金は乗車場所と降車場所で計算します。",
    legacyDropoffInfo: "降車場所を選んでください。貸切の料金は乗車場所と降車場所でお見積もりします。",
    noPackages: "この旅程でオンライン予約できる貸切プランはまだありません。カスタマーサポートにお問い合わせください",
    packageHours: "貸切時間",
    manualHoursPlaceholder: "おおよその時間を選んでください",
    hoursOption: "{hours} 時間",
    manualHoursHint: "オンライン見積もりがない場合は、おおよその時間を選んでください。お見積もりの際にサポートから確認します",
    itineraryAutoTitle: "貸切時間：旅程に合わせてプランを自動で選びます",
    itineraryAutoBody: "経由地がある場合は、各区間の走行時間と滞在時間から合計時間を計算し、合うプランを自動で選びます。",
    upgradeHint: "余裕を持たせたい場合は長いプランを選べます。予想所要時間より短いプランは選べません",
    packagesFailed: "貸切時間を読み込めませんでした。再読み込みしてもう一度お試しください",
    pickEndsFirst: "先に乗車場所と降車場所を選んでください",
    chooseHours: "時間を選んでください",
    loadingShort: "読み込み中",
    overageHint: "プランを超えた時間と距離は、ご利用後に実績で精算します",
    dateLabel: "日付（現地）",
    localTimeHint: "{city}の現地時間",
    nextVehicles: "次へ：車種を選ぶ",
    changeToHours: "{hours} 時間に変更",
    vehiclesEmptyCharter: "乗車場所、降車場所、貸切時間、日付と時刻を選ぶと、ご利用いただける車種と料金がここに表示されます。",
    vehiclesEmpty: "出発地、目的地、日付と時刻を入力すると、ご利用いただける車種と確定料金がここに表示されます。",
    quoting: "料金を照会しています",
    noOnlineTitle: "オンライン見積もりがありません",
    quoteFailedTitle: "料金を照会できませんでした。もう一度お試しください",
    noVehicles: "予約できる車がありません",
    vehiclesNote: "料金の安い順・座席が足りない車種は非表示です。見積もりは 30 分間有効です（現地時間 {time} まで）。過ぎたら再度照会してください。",
    scheduleTitle: "旅程の時刻表",
    vehiclesTitle: "車種を選ぶ",
    back: "戻る",
    nextContact: "次へ：乗客情報を入力",
    flightNo: "便名",
    signNameOptional: "ネームボードに表示するお名前（任意）",
    signNameHint: "到着口でドライバーが掲げるボードに書く名前です（例：ZHANG SAN）",
    nextReview: "次へ：ご予約内容の確認",
    waypoints: "経由地",
    stopLine: "{number} {name}（滞在 {stay}）",
    stopLineDeadline: "{number} {name}（滞在 {stay}、{deadline}）",
    durationLabel: "旅程の所要時間",
    whenArrivalLabel: "便の到着（現地時間）",
    whenLabel: "ご利用時刻（現地時間）",
    travellersLabel: "乗客 / 荷物",
    booker: "予約者",
    rider: "ご乗車の方",
    email: "メールアドレス",
    phone: "携帯電話番号",
    flightKind: "便の種別",
    freeWait: "無料待機",
    freeWaitUnlimited: "時間制限なし",
    freeWaitMinutes: "便の到着後 {minutes} 分",
    riderPhone: "ご乗車の方の電話 / WhatsApp",
    signName: "ネームボードに表示するお名前",
    notes: "ドライバーへの備考",
    vehiclePriceTitle: "車種と料金",
    recalculating: "再計算しています…",
    summaryHint: "ステップを確定するたびに、その内容がここに追加されます。",
    summaryTrip: "旅程",
    summaryPassenger: "乗客情報",
    edit: "変更",
    editTrip: "旅程を変更",
    editVehicle: "車種と料金を変更",
    editPassenger: "乗客情報を変更",
    reviewTitle: "ご予約内容の確認",
    reviewRequoting: "料金を再照会しています…",
    reviewNoQuote: "選んだ車種は現在オンラインで見積もりできません。「変更」を押して車種を選び直してください。",
    legalLabel: "規約・ポリシー",
    summaryTitle: "旅程の概要",
    summaryNothing: "まだ確定した内容はありません",
    labelWithColon: "{label}：",
  },
  en: {
    tripPickup: "Airport pickup",
    tripDropoff: "Airport drop-off",
    tripPointToPoint: "Point-to-point",
    pointPickup: "Pickup location",
    pointDropoff: "Drop-off location",
    pointFrom: "Origin",
    pointTo: "Destination",
    linkCode: "\"{code}\"",
    listSeparator: ", ",
    andSeparator: " and ",
    linkMissing: "We couldn't find the place {codes} from the link. Please choose again below: {which}.",
    linkFailed: "We couldn't load the place {codes} from the link right now. Please refresh the page later, or choose below.",
    errFromCharter: "Choose a pickup location from the suggestions",
    errFrom: "Choose an origin from the suggestions",
    noOnlineQuote: "Online pricing isn't available for this address yet. Please contact customer support",
    errToCharter: "Choose a drop-off location",
    errTo: "Choose a destination from the suggestions",
    errPackageHours: "Choose a charter duration",
    errWaypoints: "Complete all stops",
    errDate: "Choose a date",
    errTime: "Choose a time",
    supportPhone: "Customer support phone: ",
    actionReadCities: "load cities",
    actionReadCharterHours: "load charter durations",
    actionQuote: "check prices",
    actionAddons: "price the extras",
    actionSubmitOrder: "submit your order",
    waypointNth: "Stop {n}",
    notesTooLong: "Notes can be up to {max} characters. Please shorten them.",
    notesFlightTooLong: "Flight number and notes together can be up to {max} characters. Please shorten them.",
    riderNameRequired: "Enter the passenger's name",
    riderPhoneRequired: "Enter the passenger's phone or WhatsApp number, starting with + and the country code, e.g. +81 90-1234-5678",
    fixFields: "Some fields need attention. Please check the ones marked in red.",
    chooseVehicleFirst: "Choose a vehicle first.",
    addonUnavailable: "This vehicle can't take the selected extras right now. Remove some extras or choose another vehicle.",
    stillPricing: "The price is still being calculated. Please wait a moment, then select \"Go to payment\".",
    consentError: "You need to agree to save your payment method to place the order",
    consentNotice: "Tick the box to agree to save your card, then select \"Go to payment\".",
    submitFailedRetrySafe: "{failure} Selecting \"Go to payment\" again won't place a duplicate order.",
    loadingPage: "Opening the booking page",
    pageFailed: "The page couldn't be opened",
    retry: "Try again",
    notOpenTitle: "Booking isn't open yet",
    notOpenBody: "Online booking isn't open yet. Please come back later. If you've already booked, use \"Look up your order\" above to view it.",
    citiesFailed: "Couldn't load the city list. Please refresh and try again",
    noCitiesTitle: "No cities available for booking yet",
    noCitiesBody: "There are no cities available for online booking yet. Please come back later.",
    timeArrival: "Flight landing time (local)",
    timeCharter: "Pickup time (local)",
    timeTransfer: "Ride time (local)",
    charterItineraryHours: "Charter, {hours} hours (by itinerary)",
    charterItinerary: "Charter (by itinerary)",
    charterHours: "Charter, {hours} hours",
    charter: "Charter",
    whenLanding: "Lands {time}",
    stepsLabel: "Booking steps",
    stepDone: "Step {number}: {name} (done, go back to this step)",
    stepCurrent: "Step {number}: {name} (current)",
    stepTodo: "Step {number}: {name}",
    tripTitle: "Your trip",
    tripType: "Ride type",
    dropoffHint: "Where the charter ends. The price is based on the pickup and drop-off locations.",
    legacyDropoffInfo: "Choose a drop-off location. Charter prices are now based on the pickup and drop-off locations.",
    noPackages: "No charter package for this trip can be booked online yet. Please contact customer support",
    packageHours: "Charter duration",
    manualHoursPlaceholder: "Choose an approximate duration",
    hoursOption: "{hours} hours",
    manualHoursHint: "Without an online price, choose an approximate duration. Our support team will confirm it with you when quoting",
    itineraryAutoTitle: "Charter duration: package chosen automatically from your itinerary",
    itineraryAutoBody: "With stops, we add up the driving and stay time of each leg and pick a suitable package automatically.",
    upgradeHint: "Choose a longer package if you want more time. You can't choose one shorter than the estimated time",
    packagesFailed: "Couldn't load charter durations. Please refresh and try again",
    pickEndsFirst: "Choose pickup and drop-off locations first",
    chooseHours: "Choose a duration",
    loadingShort: "Loading",
    overageHint: "Time and distance beyond the package are charged at actual usage after the ride",
    dateLabel: "Date (local)",
    localTimeHint: "Local time in {city}",
    nextVehicles: "Next: Choose a vehicle",
    changeToHours: "Change to {hours} hours",
    vehiclesEmptyCharter: "Once you choose the pickup and drop-off locations, charter duration, date and time, available vehicles and prices will appear here.",
    vehiclesEmpty: "Once you fill in the origin, destination, date and time, available vehicles and fixed prices will appear here.",
    quoting: "Checking prices",
    noOnlineTitle: "No online price",
    quoteFailedTitle: "Couldn't check prices. Please try again",
    noVehicles: "No vehicles available",
    vehiclesNote: "Sorted by price, lowest first · vehicles without enough seats are hidden. Prices are valid for 30 minutes (until {time} local time); after that, please check again.",
    scheduleTitle: "Itinerary schedule",
    vehiclesTitle: "Choose a vehicle",
    back: "Back",
    nextContact: "Next: Enter passenger details",
    flightNo: "Flight number",
    signNameOptional: "Name on sign (optional)",
    signNameHint: "The name the driver shows on the sign at arrivals, e.g. ZHANG SAN",
    nextReview: "Next: Review your order",
    waypoints: "Stops",
    stopLine: "{number} {name} (stay {stay})",
    stopLineDeadline: "{number} {name} (stay {stay}, {deadline})",
    durationLabel: "Trip duration",
    whenArrivalLabel: "Flight landing (local time)",
    whenLabel: "Ride time (local time)",
    travellersLabel: "Passengers / Luggage",
    booker: "Booker",
    rider: "Passenger",
    email: "Email",
    phone: "Mobile number",
    flightKind: "Flight type",
    freeWait: "Free waiting time",
    freeWaitUnlimited: "No time limit",
    freeWaitMinutes: "{minutes} minutes after landing",
    riderPhone: "Passenger phone / WhatsApp",
    signName: "Name on sign",
    notes: "Notes for the driver",
    vehiclePriceTitle: "Vehicle and price",
    recalculating: "Recalculating…",
    summaryHint: "Each step you confirm will be added here.",
    summaryTrip: "Trip",
    summaryPassenger: "Passenger details",
    edit: "Edit",
    editTrip: "Edit trip",
    editVehicle: "Edit vehicle and price",
    editPassenger: "Edit passenger details",
    reviewTitle: "Review your order",
    reviewRequoting: "Checking the price again…",
    reviewNoQuote: "The vehicle you chose can't be priced online right now. Select \"Edit\" to choose another vehicle.",
    legalLabel: "Legal",
    summaryTitle: "Trip summary",
    summaryNothing: "Nothing confirmed yet",
    labelWithColon: "{label}: ",
  },
};

export function bookPageCopy(key: BookPageTextKey, lang: GuestLang, params: Readonly<Record<string, string | number>> = {}): string {
  return langText(BOOK_PAGE_TEXTS, key, lang, params);
}
