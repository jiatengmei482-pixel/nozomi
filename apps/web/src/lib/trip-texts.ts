/**
 * 官网行程报价页 `/book/trip`（M9T-09，ADR 0101 第十三节）的固定文案，按键取。
 * 写法同 `checkout-texts.ts`、`itinerary-texts.ts`：中文必填；日文、英文 M11-04 补齐（ADR 0113，术语按 `docs/copy/glossary.md`），页面按 `useGuestLang()` 传语言。
 * ADR 0101 第十三节文案表里的键（`trip.` 前缀去掉）按表原文；表里没有的（校验、加载、出错等）是本页补的。
 * AI 一句话（`ai.*`，M9T-33）：ADR 0104 第十一节文案表里的键按表原文，其余是本页补的。服务端应答里拼好的 `texts` 不用，文案只在这里。`{名字}` 是占位，由 `tripCopy` 按参数替换。
 */
import type { GuestLang } from "./guest-lang.ts";
import { type LangTexts, langText } from "./lang-text.ts";

export type TripTextKey =
  // ADR 0101 第十三节文案表
  | "title"
  | "day"
  | "addDay"
  | "addStop"
  | "quote"
  | "plan.one_car"
  | "plan.daily_best"
  | "recommended"
  | "unquoted"
  | "manual.title"
  | "manual.cta"
  | "book"
  | "bookManual"
  // AI 一句话（ADR 0104 第十一节文案表，`trip.` 前缀去掉）
  | "ai.title"
  | "ai.placeholder"
  | "ai.submit"
  | "ai.working"
  | "ai.note"
  | "ai.replaceConfirm"
  | "ai.summary"
  | "ai.filled"
  | "ai.missing"
  | "ai.pickOne"
  | "ai.notFound"
  | "ai.vague"
  | "ai.unused.FLIGHT_NUMBER"
  | "ai.unused.CHARTER_HOURS"
  | "ai.outOfScope"
  | "ai.failed"
  | "ai.dailyLimit"
  | "ai.notATrip"
  | "ai.tooLong"
  // AI 一句话：本页补的
  | "ai.label"
  | "ai.count"
  | "ai.tooManyChars"
  | "ai.empty"
  | "ai.replace"
  | "ai.cancel"
  | "ai.rateLimited"
  | "ai.rateLimitedSeconds"
  | "ai.rateLimitedMinutes"
  | "ai.summaryMissing"
  | "ai.summaryConfirm"
  | "ai.summaryUnused"
  | "ai.summaryOutOfScope"
  | "ai.field.date"
  | "ai.field.passengers"
  | "ai.field.luggage"
  | "ai.field.time"
  | "ai.field.start"
  | "ai.field.stop"
  | "ai.field.end"
  | "ai.field.stay"
  | "ai.field.other"
  | "ai.assume.DATE_FROM_RELATIVE"
  | "ai.assume.stay"
  | "ai.assume.DATE_YEAR_INFERRED"
  | "ai.assume.other"
  | "ai.assume.STAY_DEFAULT"
  | "ai.assume.STAY_DEFAULT_MIXED"
  | "ai.unused.VEHICLE_TYPE"
  | "ai.unused.DRIVER_LANGUAGE"
  | "ai.unused.CHILD_SEAT"
  | "ai.unused.OTHER_REQUEST"
  | "ai.unused.other"
  | "ai.scope.BUS"
  | "ai.scope.ACCESSIBLE_VEHICLE"
  | "ai.scope.OVERSEAS"
  | "ai.scope.OTHER"
  // 页面
  | "documentTitle"
  | "intro"
  | "stepsLabel"
  | "step1"
  | "step2"
  | "stepCurrent"
  | "stepDone"
  | "stepTodo"
  | "back"
  | "loadingPage"
  | "pageFailed"
  | "retry"
  | "notOpenTitle"
  | "notOpenText"
  | "citiesFailed"
  | "noCitiesTitle"
  | "noCitiesText"
  | "tripSection"
  | "date"
  | "dateAuto"
  | "time"
  | "timeHint"
  | "idle"
  | "idleHint"
  | "start"
  | "stop"
  | "end"
  | "stay"
  | "stayPlaceholder"
  | "stayNone"
  | "lodging"
  | "lodgingHint"
  | "removeDay"
  | "removeStop"
  | "maxDays"
  | "maxStops"
  | "dayRemoved"
  | "mapTitle"
  | "mapAlt"
  | "mapFigure"
  | "mapEmpty"
  | "mapAside"
  // 校验
  | "error.date"
  | "error.time"
  | "error.start"
  | "error.end"
  | "error.stopPlace"
  | "error.stay"
  | "error.firstDayIdle"
  | "error.lastDayIdle"
  | "error.tooManyPlaces"
  | "error.summary"
  | "error.invalid"
  // 报价
  | "creating"
  | "quoting"
  | "resultSection"
  | "total"
  | "vehicleGroup"
  | "expired"
  | "requote"
  | "degraded"
  | "unquotedTitle"
  | "unquotedDay"
  | "unquotedWhole"
  | "notQuoted"
  | "manual.hint"
  | "editTrip"
  | "dayList"
  | "announce.plans"
  | "announce.none"
  // 出错
  | "failure.tooComplex"
  | "failure.notFound"
  | "failure.rateLimited"
  | "failure.rateLimitedSeconds"
  | "failure.rateLimitedMinutes"
  | "failure.quote"
  | "failure.create"
  | "failure.read"
  | "action.create"
  | "action.quote"
  | "action.read"
  | "action.cities"
  | "action.book"
  // 下单出口（M9T-10）
  | "book.hint"
  | "book.busy"
  | "book.failed"
  | "book.priceChanged"
  | "book.priceChangedManual"
  | "book.planGone"
  | "book.notSingle"
  | "bookManual.hint"
  | "dayHeading"
  | "segment.airport_pickup"
  | "segment.airport_dropoff"
  | "segment.p2p"
  | "segment.charter"
  | "segment.charterHours"
  | "segment.idle_day"
  | "segmentTime"
  | "otherVehicle"
  | "planFees"
  | "warning.SECOND_DRIVER"
  | "warning.SECOND_DRIVERWhole"
  | "warning.SEGMENT_OTHER_VEHICLE"
  | "warning.SEGMENT_OTHER_VEHICLEWhole"
  | "warning.WORK_HOURS_HARD_LIMIT"
  | "warning.WORK_HOURS_HARD_LIMITWhole"
  | "compare"
  | "manual.cardHint"
  | "manual.noTrip"
  | "manual.unnamedPlace"
  | "dayListOf"
  // 拼句（日文、英文的标点和空格不同）
  | "failureLine"
  | "manual.failedDescription"
  | "monthDay"
  | "listSeparator"
  // 报不出的原因（`unquoted[].reason`）；没列的原因码用 `reason.other`
  | "reason.NO_OFFER"
  | "reason.NO_PRODUCT"
  | "reason.OUT_OF_SERVICE_AREA"
  | "reason.ROUTE_UNAVAILABLE"
  | "reason.ONE_CAR_NOT_AVAILABLE"
  | "reason.CROSS_CITY_ONE_CAR"
  | "reason.WORK_HOURS_EXCEEDED"
  | "reason.WORK_HOURS_HARD_LIMIT"
  | "reason.SECOND_DRIVER_PRICE_UNAVAILABLE"
  | "reason.LODGING_PRICE_UNAVAILABLE"
  | "reason.IDLE_DAY_PRICE_UNAVAILABLE"
  | "reason.FEE_PRICE_UNAVAILABLE"
  | "reason.ITINERARY_TOO_LONG"
  | "reason.LEAD_TIME_TOO_SHORT"
  | "reason.SOLD_OUT"
  | "reason.CAPACITY_EXCEEDED"
  | "reason.SERVICE_TIME_PASSED"
  | "reason.OUTSIDE_SERVICE_TIME"
  | "reason.WAYPOINT_NOT_PRICED"
  | "reason.ADDON_NOT_OFFERED"
  | "reason.other";

const ZH: Readonly<Record<TripTextKey, string>> = {
  title: "多日行程报价",
  day: "第 {n} 天",
  addDay: "加一天",
  addStop: "加一个地点",
  quote: "查看报价",
  "plan.one_car": "同一辆车跑完全程",
  "plan.daily_best": "每天选最划算的车",
  recommended: "推荐",
  unquoted: "这个方案暂时报不出：{reason}",
  "manual.title": "这个行程需要客服人工报价",
  "manual.cta": "转人工报价",
  book: "预订这个方案",
  bookManual: "提交预订，客服确认",
  // AI 一句话（ADR 0104 第十一节文案表）
  "ai.title": "一句话描述您的行程",
  "ai.placeholder": "例如：11 月 25 日成田接机，先去浅草寺再去新宿酒店，第二天包车 8 小时去日光，第三天送羽田，4 个人 6 件行李",
  "ai.submit": "帮我填好",
  "ai.working": "正在整理…",
  "ai.note": "由 AI 整理，价格由系统按规则计算；请勿填写姓名、电话等个人信息",
  "ai.replaceConfirm": "用 AI 整理的结果替换现在填的内容吗？",
  "ai.summary": "已按您的描述填好 {days} 天行程。标黄的地方请补填或确认，然后点「查看报价」",
  "ai.filled": "AI 填的，可改",
  "ai.missing": "请补填",
  "ai.pickOne": "找到几个地点，请选一个",
  "ai.notFound": "没找到「{name}」，请重新搜索",
  "ai.vague": "「{name}」有多家，请搜索选择具体是哪一家",
  "ai.unused.FLIGHT_NUMBER": "航班号 {value}：行程报价暂不用航班号，下单时可以填在备注里",
  "ai.unused.CHARTER_HOURS": "您说的「包车 {value} 小时」会按实际路线自动选套餐，报价里能看到",
  "ai.outOfScope": "行程里有暂时报不了价的部分（{what}），可以转人工报价",
  "ai.failed": "暂时无法自动整理，请直接在下面填写",
  "ai.dailyLimit": "今天的自动整理次数已满，请直接填写",
  "ai.notATrip": "没能识别出行程，请写上日期、地点，或直接在下面填写",
  "ai.tooLong": "行程较长，请分段报价或转人工",
  // AI 一句话：本页补的
  "ai.label": "行程描述",
  "ai.count": "{n} / {max} 字",
  "ai.tooManyChars": "最多 {max} 字，请删短一些",
  "ai.empty": "请先写一句行程",
  "ai.replace": "替换",
  "ai.cancel": "取消",
  "ai.rateLimited": "请稍后再试",
  "ai.rateLimitedSeconds": "请 {n} 秒后再试",
  "ai.rateLimitedMinutes": "请 {n} 分钟后再试",
  "ai.summaryMissing": "请补填",
  "ai.summaryConfirm": "请确认",
  "ai.summaryUnused": "没有用上的信息",
  "ai.summaryOutOfScope": "不在报价范围",
  "ai.field.date": "第 1 天的日期",
  "ai.field.passengers": "人数（暂按 {n} 人）",
  "ai.field.luggage": "行李件数（暂按 {n} 件）",
  "ai.field.time": "第 {n} 天的上车时间",
  "ai.field.start": "第 {n} 天的上车地点",
  "ai.field.stop": "第 {n} 天第 {m} 个中间地点",
  "ai.field.end": "第 {n} 天的最后下车地点",
  "ai.field.stay": "第 {n} 天第 {m} 个中间地点的停留时长",
  "ai.field.other": "标黄的地方",
  "ai.assume.DATE_FROM_RELATIVE": "第 1 天的日期按 {value}填",
  "ai.assume.DATE_YEAR_INFERRED": "第 1 天的日期按 {value}填（没说年份，取今天以后最近的那天）",
  "ai.assume.stay": "第 {n} 天第 {m} 个中间地点的停留时长没有对应的选项，请自己选",
  "ai.assume.other": "{field}是推算出来的",
  "ai.assume.STAY_DEFAULT": "没说停留多久的地点先按 {value}填了，可改",
  "ai.assume.STAY_DEFAULT_MIXED": "没说停留多久的地点先按常见时长填了，可改",
  "ai.unused.VEHICLE_TYPE": "指定车型：报价后在方案里选车型",
  "ai.unused.DRIVER_LANGUAGE": "司机语言：下单时可以填在备注里",
  "ai.unused.CHILD_SEAT": "儿童座椅：报价后在附加服务里选",
  "ai.unused.OTHER_REQUEST": "其他要求：下单时可以填在备注里",
  "ai.unused.other": "有一些信息报价用不上，下单时可以填在备注里",
  "ai.scope.BUS": "大巴",
  "ai.scope.ACCESSIBLE_VEHICLE": "无障碍车",
  "ai.scope.OVERSEAS": "海外段",
  "ai.scope.OTHER": "其他",

  documentTitle: "多日行程报价 · MoveGlobal 用车",
  intro: "按天填写每天的用车时间和要去的地点，我们按整个行程给出报价",
  stepsLabel: "行程报价步骤",
  step1: "填写行程",
  step2: "报价结果",
  stepCurrent: "第 {n} 步：{name}（当前）",
  stepDone: "第 {n} 步：{name}（已完成，回到这一步）",
  stepTodo: "第 {n} 步：{name}",
  back: "上一步",
  loadingPage: "正在打开行程报价页",
  pageFailed: "页面没有打开",
  retry: "重试",
  notOpenTitle: "暂未开放预订",
  notOpenText: "官网的在线预订还没有开放，请稍后再来。",
  citiesFailed: "城市列表加载失败，请刷新重试",
  noCitiesTitle: "暂时没有可预订的城市",
  noCitiesText: "现在还没有可以在线预订用车的城市，请稍后再来。",
  tripSection: "您的行程",
  date: "日期（当地）",
  dateAuto: "日期：{date}（接着前一天）",
  time: "第 {n} 天 上车时间（当地）",
  timeHint: "当天第一个地点的出发时间；之后各点的时间按路线自动推算",
  idle: "这天不用车",
  idleHint: "车和司机留在当地，第二天接着用",
  start: "第 {n} 天 上车地点",
  stop: "第 {n} 天 第 {m} 个地点",
  end: "第 {n} 天 最后下车地点",
  stay: "第 {n} 天 第 {m} 个地点 停留时长",
  stayPlaceholder: "请选择停留时长",
  stayNone: "不停留（只路过）",
  lodging: "当晚为司机安排住宿",
  lodgingHint: "您为司机提供当晚住宿时勾选，这一晚不收司机住宿费",
  removeDay: "删除第 {n} 天",
  removeStop: "删除第 {n} 天 第 {m} 个地点",
  maxDays: "最多 {max} 天，更长的行程请联系客服",
  maxStops: "每天最多加 {max} 个中间地点，更多请联系客服",
  dayRemoved: "已删除第 {n} 天",
  mapTitle: "行程地图",
  mapAlt: "第 {n} 天路线图：{chain}",
  mapFigure: "第 {n} 天路线图",
  mapEmpty: "选好地点后在这里显示每天的路线",
  mapAside: "每天的路线",

  "error.date": "请选择日期",
  "error.time": "请填写上车时间",
  "error.start": "请选择上车地点",
  "error.end": "请选择最后下车地点",
  "error.stopPlace": "请选择这个地点",
  "error.stay": "请选择停留时长",
  "error.firstDayIdle": "第一天要用车",
  "error.lastDayIdle": "最后一天要用车",
  "error.tooManyPlaces": "整个行程最多 {max} 个不同的地点，请减少一些地点，或联系客服",
  "error.summary": "行程还有没填好的地方，请按提示修改",
  "error.invalid": "行程里有填写不对的地方，请检查日期、时间和地点",

  creating: "正在保存行程",
  quoting: "正在按整个行程报价，地点多时要多等一会儿",
  resultSection: "报价结果",
  total: "合计",
  vehicleGroup: "车型：{name}",
  expired: "报价已过有效期，请重新报价",
  requote: "重新报价",
  degraded: "行程较长，后面几天按整天用车报价，没有再拆开比较",
  unquotedTitle: "报不出的方案",
  unquotedDay: "{plan}（第 {n} 天）：",
  unquotedWhole: "{plan}：",
  notQuoted: "这个行程还没有报价",
  "manual.hint": "客服会按您填的行程人工报价",
  editTrip: "修改行程",
  dayList: "每天的行程",
  "announce.plans": "报价已出来，共 {n} 个方案",
  "announce.none": "这次没有报出方案",
  dayHeading: "第 {n} 天 · {date}",
  "segment.airport_pickup": "接机",
  "segment.airport_dropoff": "送机",
  "segment.p2p": "点对点用车",
  "segment.charter": "包车",
  "segment.charterHours": "包车 {hours} 小时",
  "segment.idle_day": "不用车（车和司机留在当地）",
  segmentTime: "{start}–{end}",
  otherVehicle: "这一天换了别的车",
  planFees: "其他费用",
  "warning.SECOND_DRIVER": "第 {n} 天用车时间较长，已加第二位司机",
  "warning.SECOND_DRIVERWhole": "用车时间较长，已加第二位司机",
  "warning.SEGMENT_OTHER_VEHICLE": "第 {n} 天换了别的车",
  "warning.SEGMENT_OTHER_VEHICLEWhole": "有几天换了别的车",
  "warning.WORK_HOURS_HARD_LIMIT": "第 {n} 天用车时间接近上限",
  "warning.WORK_HOURS_HARD_LIMITWhole": "用车时间接近上限",
  compare: "两个方案对比",
  "manual.cardHint": "留下邮箱或 WhatsApp，客服按整张行程单报价，不用再填行程",
  "manual.noTrip": "第一天的行程不完整，无法转人工报价，请返回修改行程",
  "manual.unnamedPlace": "地图上选的位置",
  dayListOf: "{plan}：每天的行程",
  failureLine: "{title}：{text}",
  "manual.failedDescription": "{reason}{hint}",
  monthDay: "{month} 月 {day} 日",
  listSeparator: "、",

  "failure.tooComplex": "这个行程太复杂，暂时无法在线报价。",
  "failure.notFound": "这个行程已过期或不存在，请重新填写。",
  "failure.rateLimited": "操作太频繁了，请稍后再试。",
  "failure.rateLimitedSeconds": "操作太频繁了，请 {n} 秒后再试。",
  "failure.rateLimitedMinutes": "操作太频繁了，请 {n} 分钟后再试。",
  "failure.quote": "价格查询失败，请重试",
  "failure.create": "行程保存失败，请重试",
  "failure.read": "行程加载失败，请重试",
  "action.create": "保存行程",
  "action.quote": "报价",
  "action.read": "读取行程",
  "action.cities": "读取城市",
  "action.book": "打开预订",

  "book.hint": "接着填写乘客信息，然后在线付款",
  "book.busy": "正在准备预订",
  "book.failed": "预订没有打开",
  "book.priceChanged": "价格有变化，请重新报价",
  "book.priceChangedManual": "价格有变化，请重新报价；也可以转人工报价，由客服按这个方案核对",
  "book.planGone": "这个方案已经更新，请重新报价",
  "book.notSingle": "这个方案不能直接在线下单，请提交预订，由客服确认",
  "bookManual.hint": "留下邮箱或 WhatsApp，客服按这个方案核对后联系您确认价格和预订",

  // 原因前面已经写了「方案（第 N 天）：」或「方案：」（整个方案），这里的说法不再说「这一天」，两种都读得通
  "reason.NO_OFFER": "没有可用的车",
  "reason.NO_PRODUCT": "这里暂时没有在线报价",
  "reason.OUT_OF_SERVICE_AREA": "有地点不在服务范围内",
  "reason.ROUTE_UNAVAILABLE": "路线暂时算不出来",
  "reason.ONE_CAR_NOT_AVAILABLE": "没有一辆车能覆盖全部天数",
  "reason.CROSS_CITY_ONE_CAR": "行程跨了城市，暂时不能同一辆车跑完",
  "reason.WORK_HOURS_EXCEEDED": "用车时间太长，司机工作时间不够",
  "reason.WORK_HOURS_HARD_LIMIT": "用车时间太长，请拆成两天或减少地点",
  "reason.SECOND_DRIVER_PRICE_UNAVAILABLE": "需要第二位司机，暂时无法在线报价",
  "reason.LODGING_PRICE_UNAVAILABLE": "司机住宿费暂时无法在线报价",
  "reason.IDLE_DAY_PRICE_UNAVAILABLE": "不用车那天的停驻费暂时无法在线报价",
  "reason.FEE_PRICE_UNAVAILABLE": "部分费用暂时无法在线报价",
  "reason.ITINERARY_TOO_LONG": "行程太长",
  "reason.LEAD_TIME_TOO_SHORT": "离用车时间太近，来不及安排",
  "reason.SOLD_OUT": "车已经订满",
  "reason.CAPACITY_EXCEEDED": "人数或行李超出了可选车型能坐、能装的范围",
  "reason.SERVICE_TIME_PASSED": "用车时间已经过了",
  "reason.OUTSIDE_SERVICE_TIME": "用车时间不在服务时间内",
  "reason.WAYPOINT_NOT_PRICED": "途经的地点暂时无法在线报价",
  "reason.ADDON_NOT_OFFERED": "所选的附加服务暂时不能提供",
  "reason.other": "暂时没有合适的车",
};


const JA: Readonly<Record<TripTextKey, string>> = {
  title: "複数日の行程見積もり",
  day: "{n} 日目",
  addDay: "1 日追加",
  addStop: "地点を追加",
  quote: "見積もりを見る",
  "plan.one_car": "1 台の車で全行程",
  "plan.daily_best": "日ごとに最もお得な車",
  recommended: "おすすめ",
  unquoted: "このプランは現在お見積もりできません：{reason}",
  "manual.title": "この行程はスタッフによるお見積もりが必要です",
  "manual.cta": "スタッフに見積もりを依頼",
  book: "このプランを予約",
  bookManual: "予約を申し込む（スタッフが確認）",
  "ai.title": "行程をひとことで入力",
  "ai.placeholder": "例：11 月 25 日に成田空港でお迎え、浅草寺に寄ってから新宿のホテルへ。2 日目は日光まで 8 時間の貸切、3 日目は羽田空港へお送り。4 名、荷物 6 個",
  "ai.submit": "自動で入力",
  "ai.working": "整理しています…",
  "ai.note": "AI が整理し、料金はシステムがルールに沿って計算します。氏名や電話番号などの個人情報は入力しないでください",
  "ai.replaceConfirm": "今の入力内容を AI の整理結果に置き換えますか？",
  "ai.summary": "ご説明に沿って {days} 日分の行程を入力しました。黄色の箇所を入力・確認してから「見積もりを見る」を押してください",
  "ai.filled": "AI が入力（変更可）",
  "ai.missing": "入力してください",
  "ai.pickOne": "候補が複数あります。1 つ選んでください",
  "ai.notFound": "「{name}」が見つかりませんでした。もう一度検索してください",
  "ai.vague": "「{name}」は複数あります。検索して具体的な場所を選んでください",
  "ai.unused.FLIGHT_NUMBER": "便名 {value}：行程の見積もりには便名を使いません。ご予約時に備考に入力できます",
  "ai.unused.CHARTER_HOURS": "「{value} 時間の貸切」は実際のルートに合わせて自動でプランを選びます。見積もりでご確認いただけます",
  "ai.outOfScope": "行程に現在お見積もりできない部分（{what}）があります。スタッフに見積もりを依頼できます",
  "ai.failed": "現在自動で整理できません。下に直接入力してください",
  "ai.dailyLimit": "本日の自動整理の回数が上限に達しました。直接入力してください",
  "ai.notATrip": "行程を読み取れませんでした。日付や場所を書き添えるか、下に直接入力してください",
  "ai.tooLong": "行程が長いため、分けてお見積もりするか、スタッフに見積もりを依頼してください",
  "ai.label": "行程の説明",
  "ai.count": "{n} / {max} 文字",
  "ai.tooManyChars": "{max} 文字以内で入力してください",
  "ai.empty": "先に行程を入力してください",
  "ai.replace": "置き換える",
  "ai.cancel": "キャンセル",
  "ai.rateLimited": "しばらくしてからもう一度お試しください",
  "ai.rateLimitedSeconds": "{n} 秒後にもう一度お試しください",
  "ai.rateLimitedMinutes": "{n} 分後にもう一度お試しください",
  "ai.summaryMissing": "入力してください",
  "ai.summaryConfirm": "ご確認ください",
  "ai.summaryUnused": "使わなかった情報",
  "ai.summaryOutOfScope": "お見積もりの対象外",
  "ai.field.date": "1 日目の日付",
  "ai.field.passengers": "人数（ひとまず {n} 名）",
  "ai.field.luggage": "荷物の数（ひとまず {n} 個）",
  "ai.field.time": "{n} 日目の乗車時刻",
  "ai.field.start": "{n} 日目の乗車場所",
  "ai.field.stop": "{n} 日目の {m} か所目の経由地",
  "ai.field.end": "{n} 日目の最終降車場所",
  "ai.field.stay": "{n} 日目の {m} か所目の経由地の滞在時間",
  "ai.field.other": "黄色の箇所",
  "ai.assume.DATE_FROM_RELATIVE": "1 日目の日付を {value}にしました",
  "ai.assume.DATE_YEAR_INFERRED": "1 日目の日付を {value}にしました（年の指定がないため、今日以降で最も近い日にしました）",
  "ai.assume.stay": "{n} 日目の {m} か所目の経由地の滞在時間に合う選択肢がありません。ご自身で選んでください",
  "ai.assume.other": "{field}は推定した内容です",
  "ai.assume.STAY_DEFAULT": "滞在時間の指定がない場所は、ひとまず {value}にしました（変更できます）",
  "ai.assume.STAY_DEFAULT_MIXED": "滞在時間の指定がない場所は、ひとまず一般的な時間にしました（変更できます）",
  "ai.unused.VEHICLE_TYPE": "車種の指定：見積もり後にプランで車種を選んでください",
  "ai.unused.DRIVER_LANGUAGE": "ドライバーの言語：ご予約時に備考に入力できます",
  "ai.unused.CHILD_SEAT": "チャイルドシート：見積もり後にオプションで選んでください",
  "ai.unused.OTHER_REQUEST": "その他のご要望：ご予約時に備考に入力できます",
  "ai.unused.other": "見積もりに使わない情報があります。ご予約時に備考に入力できます",
  "ai.scope.BUS": "大型バス",
  "ai.scope.ACCESSIBLE_VEHICLE": "福祉車両",
  "ai.scope.OVERSEAS": "海外の区間",
  "ai.scope.OTHER": "その他",

  documentTitle: "複数日の行程見積もり · MoveGlobal 配車",
  intro: "日ごとにご利用時刻と行き先を入力してください。行程全体でお見積もりします",
  stepsLabel: "行程見積もりの手順",
  step1: "行程の入力",
  step2: "見積もり結果",
  stepCurrent: "ステップ {n}：{name}（現在）",
  stepDone: "ステップ {n}：{name}（完了。このステップに戻る）",
  stepTodo: "ステップ {n}：{name}",
  back: "戻る",
  loadingPage: "行程見積もりページを開いています",
  pageFailed: "ページを開けませんでした",
  retry: "再試行",
  notOpenTitle: "予約受付はまだ始まっていません",
  notOpenText: "公式サイトのオンライン予約はまだ始まっていません。しばらくしてから再度お越しください。",
  citiesFailed: "都市の一覧を読み込めませんでした。ページを再読み込みしてください",
  noCitiesTitle: "現在ご予約いただける都市はありません",
  noCitiesText: "オンラインで配車を予約できる都市はまだありません。しばらくしてから再度お越しください。",
  tripSection: "お客様の行程",
  date: "日付（現地）",
  dateAuto: "日付：{date}（前日の翌日）",
  time: "{n} 日目 乗車時刻（現地）",
  timeHint: "その日の最初の地点を出発する時刻です。以降の各地点の時刻はルートから自動で計算します",
  idle: "この日は車を利用しない",
  idleHint: "車とドライバーは現地で待機し、翌日も続けてご利用いただけます",
  start: "{n} 日目 乗車場所",
  stop: "{n} 日目 {m} か所目の地点",
  end: "{n} 日目 最終降車場所",
  stay: "{n} 日目 {m} か所目の地点の滞在時間",
  stayPlaceholder: "滞在時間を選んでください",
  stayNone: "滞在なし（通過のみ）",
  lodging: "この夜のドライバーの宿泊先を手配する",
  lodgingHint: "この夜のドライバーの宿泊先をお客様がご用意する場合はチェックしてください。この夜のドライバー宿泊費はかかりません",
  removeDay: "{n} 日目を削除",
  removeStop: "{n} 日目 {m} か所目の地点を削除",
  maxDays: "最大 {max} 日までです。これより長い行程はカスタマーサポートにお問い合わせください",
  maxStops: "1 日に追加できる地点は最大 {max} か所です。それ以上はカスタマーサポートにお問い合わせください",
  dayRemoved: "{n} 日目を削除しました",
  mapTitle: "行程の地図",
  mapAlt: "{n} 日目のルート図：{chain}",
  mapFigure: "{n} 日目のルート図",
  mapEmpty: "地点を選ぶと、ここに日ごとのルートが表示されます",
  mapAside: "日ごとのルート",

  "error.date": "日付を選んでください",
  "error.time": "乗車時刻を入力してください",
  "error.start": "乗車場所を選んでください",
  "error.end": "最終降車場所を選んでください",
  "error.stopPlace": "この地点を選んでください",
  "error.stay": "滞在時間を選んでください",
  "error.firstDayIdle": "1 日目は車をご利用ください",
  "error.lastDayIdle": "最終日は車をご利用ください",
  "error.tooManyPlaces": "行程全体で異なる地点は最大 {max} か所です。地点を減らすか、カスタマーサポートにお問い合わせください",
  "error.summary": "行程に未入力の箇所があります。案内に沿って修正してください",
  "error.invalid": "行程の入力に誤りがあります。日付・時刻・地点をご確認ください",

  creating: "行程を保存しています",
  quoting: "行程全体でお見積もりしています。地点が多いと少し時間がかかります",
  resultSection: "見積もり結果",
  total: "合計",
  vehicleGroup: "車種：{name}",
  expired: "見積もりの有効期限が切れました。もう一度お見積もりしてください",
  requote: "再見積もり",
  degraded: "行程が長いため、後半の日は終日利用としてお見積もりし、分けての比較はしていません",
  unquotedTitle: "お見積もりできなかったプラン",
  unquotedDay: "{plan}（{n} 日目）：",
  unquotedWhole: "{plan}：",
  notQuoted: "この行程はまだお見積もりしていません",
  "manual.hint": "ご入力の行程をもとに、スタッフがお見積もりします",
  editTrip: "行程を修正",
  dayList: "日ごとの行程",
  "announce.plans": "お見積もりが出ました。全 {n} プランです",
  "announce.none": "今回はお見積もりできるプランがありませんでした",
  dayHeading: "{n} 日目 · {date}",
  "segment.airport_pickup": "空港お迎え",
  "segment.airport_dropoff": "空港お送り",
  "segment.p2p": "地点間送迎",
  "segment.charter": "貸切",
  "segment.charterHours": "貸切 {hours} 時間",
  "segment.idle_day": "車の利用なし（車とドライバーは現地で待機）",
  segmentTime: "{start}–{end}",
  otherVehicle: "この日は別の車になります",
  planFees: "その他の料金",
  "warning.SECOND_DRIVER": "{n} 日目は利用時間が長いため、2 人目のドライバーを追加しました",
  "warning.SECOND_DRIVERWhole": "利用時間が長いため、2 人目のドライバーを追加しました",
  "warning.SEGMENT_OTHER_VEHICLE": "{n} 日目は別の車になります",
  "warning.SEGMENT_OTHER_VEHICLEWhole": "一部の日は別の車になります",
  "warning.WORK_HOURS_HARD_LIMIT": "{n} 日目は利用時間が上限に近づいています",
  "warning.WORK_HOURS_HARD_LIMITWhole": "利用時間が上限に近づいています",
  compare: "2 つのプランの比較",
  "manual.cardHint": "メールアドレスか WhatsApp をご入力ください。スタッフが行程全体をもとにお見積もりします。行程を入力し直す必要はありません",
  "manual.noTrip": "1 日目の行程が不完全なため、スタッフに見積もりを依頼できません。戻って行程を修正してください",
  "manual.unnamedPlace": "地図上で選んだ位置",
  dayListOf: "{plan}：日ごとの行程",
  failureLine: "{title}：{text}",
  "manual.failedDescription": "{reason}{hint}",
  monthDay: "{month}月{day}日",
  listSeparator: "、",

  "failure.tooComplex": "この行程は複雑なため、現在オンラインでお見積もりできません。",
  "failure.notFound": "この行程は有効期限が切れたか、存在しません。もう一度入力してください。",
  "failure.rateLimited": "操作が多すぎます。しばらくしてからもう一度お試しください。",
  "failure.rateLimitedSeconds": "操作が多すぎます。{n} 秒後にもう一度お試しください。",
  "failure.rateLimitedMinutes": "操作が多すぎます。{n} 分後にもう一度お試しください。",
  "failure.quote": "料金を取得できませんでした。もう一度お試しください",
  "failure.create": "行程を保存できませんでした。もう一度お試しください",
  "failure.read": "行程を読み込めませんでした。もう一度お試しください",
  "action.create": "行程の保存",
  "action.quote": "お見積もり",
  "action.read": "行程の読み込み",
  "action.cities": "都市の読み込み",
  "action.book": "予約画面の表示",

  "book.hint": "続けて乗客情報を入力し、オンラインでお支払いください",
  "book.busy": "予約の準備をしています",
  "book.failed": "予約画面を開けませんでした",
  "book.priceChanged": "料金が変わりました。もう一度お見積もりしてください",
  "book.priceChangedManual": "料金が変わりました。もう一度お見積もりしてください。スタッフに見積もりを依頼して、このプランを確認してもらうこともできます",
  "book.planGone": "このプランは更新されました。もう一度お見積もりしてください",
  "book.notSingle": "このプランはオンラインで直接ご予約いただけません。お申し込みいただくと、スタッフが確認します",
  "bookManual.hint": "メールアドレスか WhatsApp をご入力ください。スタッフがこのプランを確認し、料金とご予約についてご連絡します",

  "reason.NO_OFFER": "利用できる車がありません",
  "reason.NO_PRODUCT": "この地域は現在オンラインでお見積もりできません",
  "reason.OUT_OF_SERVICE_AREA": "サービスエリア外の地点があります",
  "reason.ROUTE_UNAVAILABLE": "現在ルートを計算できません",
  "reason.ONE_CAR_NOT_AVAILABLE": "全日程を 1 台で担当できる車がありません",
  "reason.CROSS_CITY_ONE_CAR": "行程が複数の都市にまたがるため、現在 1 台の車で全行程を回ることはできません",
  "reason.WORK_HOURS_EXCEEDED": "利用時間が長すぎて、ドライバーの勤務時間が足りません",
  "reason.WORK_HOURS_HARD_LIMIT": "利用時間が長すぎます。2 日に分けるか、地点を減らしてください",
  "reason.SECOND_DRIVER_PRICE_UNAVAILABLE": "2 人目のドライバーが必要なため、現在オンラインでお見積もりできません",
  "reason.LODGING_PRICE_UNAVAILABLE": "ドライバーの宿泊費は現在オンラインでお見積もりできません",
  "reason.IDLE_DAY_PRICE_UNAVAILABLE": "車を利用しない日の待機料金は現在オンラインでお見積もりできません",
  "reason.FEE_PRICE_UNAVAILABLE": "一部の料金は現在オンラインでお見積もりできません",
  "reason.ITINERARY_TOO_LONG": "行程が長すぎます",
  "reason.LEAD_TIME_TOO_SHORT": "ご利用時刻が近すぎて手配が間に合いません",
  "reason.SOLD_OUT": "予約がいっぱいです",
  "reason.CAPACITY_EXCEEDED": "人数または荷物が、選べる車種の定員・積載量を超えています",
  "reason.SERVICE_TIME_PASSED": "ご利用時刻を過ぎています",
  "reason.OUTSIDE_SERVICE_TIME": "ご利用時刻がサービス時間外です",
  "reason.WAYPOINT_NOT_PRICED": "経由する地点の中に、現在オンラインでお見積もりできない場所があります",
  "reason.ADDON_NOT_OFFERED": "選んだオプションは現在ご提供できません",
  "reason.other": "現在条件に合う車がありません",
};

const EN: Readonly<Record<TripTextKey, string>> = {
  title: "Multi-day trip quote",
  day: "Day {n}",
  addDay: "Add a day",
  addStop: "Add a place",
  quote: "Get a quote",
  "plan.one_car": "One car for the whole trip",
  "plan.daily_best": "Best-value car each day",
  recommended: "Recommended",
  unquoted: "This plan can't be quoted right now: {reason}",
  "manual.title": "This trip needs a quote from our team",
  "manual.cta": "Ask our team for a quote",
  book: "Book this plan",
  bookManual: "Request booking (our team confirms)",
  "ai.title": "Describe your trip in one sentence",
  "ai.placeholder": "e.g. Pick up at Narita Airport on Nov 25, visit Senso-ji, then go to our hotel in Shinjuku. Day 2: 8-hour charter to Nikko. Day 3: drop-off at Haneda Airport. 4 people, 6 bags",
  "ai.submit": "Fill it in for me",
  "ai.working": "Working on it…",
  "ai.note": "Organized by AI; prices are calculated by our system using set rules. Please don't enter personal details such as your name or phone number",
  "ai.replaceConfirm": "Replace what you've entered with the AI result?",
  "ai.summary": "We've filled in a {days}-day trip from your description. Please complete or check the fields highlighted in yellow, then tap \"Get a quote\"",
  "ai.filled": "Filled by AI, editable",
  "ai.missing": "Please fill in",
  "ai.pickOne": "We found several places. Please choose one",
  "ai.notFound": "We couldn't find \"{name}\". Please search again",
  "ai.vague": "There are several places called \"{name}\". Please search and choose the exact one",
  "ai.unused.FLIGHT_NUMBER": "Flight number {value}: trip quotes don't use flight numbers. You can add it in the notes when you order",
  "ai.unused.CHARTER_HOURS": "Your \"{value}-hour charter\": we pick the package automatically from the actual route, and you'll see it in the quote",
  "ai.outOfScope": "Part of your trip can't be quoted right now ({what}). You can ask our team for a quote",
  "ai.failed": "We can't fill this in automatically right now. Please fill in the form below",
  "ai.dailyLimit": "Today's limit for automatic filling has been reached. Please fill in the form yourself",
  "ai.notATrip": "We couldn't recognize a trip. Please include dates and places, or fill in the form below",
  "ai.tooLong": "This trip is long. Please quote it in parts or ask our team for a quote",
  "ai.label": "Trip description",
  "ai.count": "{n} / {max} characters",
  "ai.tooManyChars": "Please keep it to {max} characters or fewer",
  "ai.empty": "Please describe your trip first",
  "ai.replace": "Replace",
  "ai.cancel": "Cancel",
  "ai.rateLimited": "Please try again later",
  "ai.rateLimitedSeconds": "Please try again in {n} seconds",
  "ai.rateLimitedMinutes": "Please try again in {n} minutes",
  "ai.summaryMissing": "Please fill in",
  "ai.summaryConfirm": "Please check",
  "ai.summaryUnused": "Information not used",
  "ai.summaryOutOfScope": "Not covered by the quote",
  "ai.field.date": "Date of day 1",
  "ai.field.passengers": "Number of passengers (set to {n} for now)",
  "ai.field.luggage": "Number of bags (set to {n} for now)",
  "ai.field.time": "Pickup time on day {n}",
  "ai.field.start": "Pickup location on day {n}",
  "ai.field.stop": "Stop {m} on day {n}",
  "ai.field.end": "Final drop-off location on day {n}",
  "ai.field.stay": "Time at stop {m} on day {n}",
  "ai.field.other": "The highlighted fields",
  "ai.assume.DATE_FROM_RELATIVE": "Day 1 is set to {value}",
  "ai.assume.DATE_YEAR_INFERRED": "Day 1 is set to {value} (no year given, so we used the nearest upcoming date)",
  "ai.assume.stay": "No option matches the time at stop {m} on day {n}. Please choose one yourself",
  "ai.assume.other": "Estimated: {field}",
  "ai.assume.STAY_DEFAULT": "Places without a stated stay are set to {value} for now (you can change this)",
  "ai.assume.STAY_DEFAULT_MIXED": "Places without a stated stay are set to typical durations for now (you can change this)",
  "ai.unused.VEHICLE_TYPE": "Vehicle type: choose it in the plan after you get a quote",
  "ai.unused.DRIVER_LANGUAGE": "Driver language: you can add it in the notes when you order",
  "ai.unused.CHILD_SEAT": "Child seat: choose it under Extras after you get a quote",
  "ai.unused.OTHER_REQUEST": "Other requests: you can add them in the notes when you order",
  "ai.unused.other": "Some details aren't used for the quote. You can add them in the notes when you order",
  "ai.scope.BUS": "coach",
  "ai.scope.ACCESSIBLE_VEHICLE": "accessible vehicle",
  "ai.scope.OVERSEAS": "overseas legs",
  "ai.scope.OTHER": "other",

  documentTitle: "Multi-day trip quote · MoveGlobal",
  intro: "Enter the pickup time and places for each day, and we'll quote the whole trip",
  stepsLabel: "Trip quote steps",
  step1: "Enter trip",
  step2: "Quote",
  stepCurrent: "Step {n}: {name} (current)",
  stepDone: "Step {n}: {name} (done, go back to this step)",
  stepTodo: "Step {n}: {name}",
  back: "Back",
  loadingPage: "Opening the trip quote page",
  pageFailed: "The page couldn't be opened",
  retry: "Try again",
  notOpenTitle: "Booking isn't open yet",
  notOpenText: "Online booking isn't open yet. Please come back later.",
  citiesFailed: "Couldn't load the list of cities. Please refresh and try again",
  noCitiesTitle: "No cities available for booking yet",
  noCitiesText: "There are no cities where you can book a ride online yet. Please come back later.",
  tripSection: "Your trip",
  date: "Date (local)",
  dateAuto: "Date: {date} (the day after the previous day)",
  time: "Day {n} pickup time (local)",
  timeHint: "Departure time from the first place of the day; times at later places are calculated from the route",
  idle: "No ride this day",
  idleHint: "The car and driver stay locally and continue the next day",
  start: "Day {n} pickup location",
  stop: "Day {n}, place {m}",
  end: "Day {n} final drop-off location",
  stay: "Day {n}, time at place {m}",
  stayPlaceholder: "Choose how long to stay",
  stayNone: "No stop (pass through)",
  lodging: "I'll arrange the driver's lodging tonight",
  lodgingHint: "Tick this if you provide the driver's lodging for the night; no driver lodging fee is charged for that night",
  removeDay: "Remove day {n}",
  removeStop: "Remove day {n}, place {m}",
  maxDays: "Up to {max} days. For longer trips, please contact customer support",
  maxStops: "You can add up to {max} places per day. For more, please contact customer support",
  dayRemoved: "Day {n} removed",
  mapTitle: "Trip map",
  mapAlt: "Day {n} route map: {chain}",
  mapFigure: "Day {n} route map",
  mapEmpty: "Choose places to see each day's route here",
  mapAside: "Daily routes",

  "error.date": "Please choose a date",
  "error.time": "Please enter the pickup time",
  "error.start": "Please choose the pickup location",
  "error.end": "Please choose the final drop-off location",
  "error.stopPlace": "Please choose this place",
  "error.stay": "Please choose how long to stay",
  "error.firstDayIdle": "The first day must include a ride",
  "error.lastDayIdle": "The last day must include a ride",
  "error.tooManyPlaces": "A trip can include up to {max} different places. Please remove some, or contact customer support",
  "error.summary": "Some parts of your trip are incomplete. Please fix them as shown",
  "error.invalid": "Something in your trip isn't right. Please check the dates, times and places",

  creating: "Saving your trip",
  quoting: "Quoting your whole trip. This can take a little longer with many places",
  resultSection: "Quote",
  total: "Total",
  vehicleGroup: "Vehicle: {name}",
  expired: "This quote has expired. Please get a new quote",
  requote: "Get a new quote",
  degraded: "Because the trip is long, the later days are quoted as full-day use without comparing alternatives",
  unquotedTitle: "Plans we couldn't quote",
  unquotedDay: "{plan} (day {n}): ",
  unquotedWhole: "{plan}: ",
  notQuoted: "This trip hasn't been quoted yet",
  "manual.hint": "Our team will quote the trip you entered",
  editTrip: "Edit trip",
  dayList: "Daily itinerary",
  "announce.plans": "Quote ready: {n} plans",
  "announce.none": "No plans could be quoted this time",
  dayHeading: "Day {n} · {date}",
  "segment.airport_pickup": "Airport pickup",
  "segment.airport_dropoff": "Airport drop-off",
  "segment.p2p": "Point-to-point",
  "segment.charter": "Charter",
  "segment.charterHours": "{hours}-hour charter",
  "segment.idle_day": "No ride (car and driver stay locally)",
  segmentTime: "{start}–{end}",
  otherVehicle: "A different car on this day",
  planFees: "Other charges",
  "warning.SECOND_DRIVER": "Day {n} is long, so a second driver has been added",
  "warning.SECOND_DRIVERWhole": "The hours are long, so a second driver has been added",
  "warning.SEGMENT_OTHER_VEHICLE": "A different car on day {n}",
  "warning.SEGMENT_OTHER_VEHICLEWhole": "A different car on some days",
  "warning.WORK_HOURS_HARD_LIMIT": "Day {n} is close to the maximum hours",
  "warning.WORK_HOURS_HARD_LIMITWhole": "Close to the maximum hours",
  compare: "Compare the two plans",
  "manual.cardHint": "Leave your email or WhatsApp. Our team will quote your full itinerary, so you don't need to enter the trip again",
  "manual.noTrip": "Day 1 is incomplete, so we can't send it to our team for a quote. Please go back and edit your trip",
  "manual.unnamedPlace": "Location picked on the map",
  dayListOf: "{plan}: daily itinerary",
  failureLine: "{title}: {text}",
  "manual.failedDescription": "{reason} {hint}",
  monthDay: "{month} {day}",
  listSeparator: ", ",

  "failure.tooComplex": "This trip is too complex to quote online right now.",
  "failure.notFound": "This trip has expired or doesn't exist. Please enter it again.",
  "failure.rateLimited": "Too many requests. Please try again later.",
  "failure.rateLimitedSeconds": "Too many requests. Please try again in {n} seconds.",
  "failure.rateLimitedMinutes": "Too many requests. Please try again in {n} minutes.",
  "failure.quote": "Couldn't get prices. Please try again",
  "failure.create": "Couldn't save your trip. Please try again",
  "failure.read": "Couldn't load your trip. Please try again",
  "action.create": "save the trip",
  "action.quote": "get a quote",
  "action.read": "load the trip",
  "action.cities": "load cities",
  "action.book": "open booking",

  "book.hint": "Next, enter passenger details and pay online",
  "book.busy": "Preparing your booking",
  "book.failed": "Couldn't open booking",
  "book.priceChanged": "The price has changed. Please get a new quote",
  "book.priceChangedManual": "The price has changed. Please get a new quote, or ask our team to check this plan and quote it",
  "book.planGone": "This plan has been updated. Please get a new quote",
  "book.notSingle": "This plan can't be ordered online directly. Please request a booking and our team will confirm it",
  "bookManual.hint": "Leave your email or WhatsApp. Our team will check this plan and contact you to confirm the price and booking",

  "reason.NO_OFFER": "no car available",
  "reason.NO_PRODUCT": "no online quotes here yet",
  "reason.OUT_OF_SERVICE_AREA": "some places are outside the service area",
  "reason.ROUTE_UNAVAILABLE": "the route can't be calculated right now",
  "reason.ONE_CAR_NOT_AVAILABLE": "no single car is available for all days",
  "reason.CROSS_CITY_ONE_CAR": "the trip spans several cities, so one car can't cover it for now",
  "reason.WORK_HOURS_EXCEEDED": "the hours are too long for the driver's working time",
  "reason.WORK_HOURS_HARD_LIMIT": "the hours are too long; please split it into two days or remove some places",
  "reason.SECOND_DRIVER_PRICE_UNAVAILABLE": "a second driver is needed, which can't be quoted online right now",
  "reason.LODGING_PRICE_UNAVAILABLE": "the driver's lodging fee can't be quoted online right now",
  "reason.IDLE_DAY_PRICE_UNAVAILABLE": "the standby fee for days without a ride can't be quoted online right now",
  "reason.FEE_PRICE_UNAVAILABLE": "some charges can't be quoted online right now",
  "reason.ITINERARY_TOO_LONG": "the trip is too long",
  "reason.LEAD_TIME_TOO_SHORT": "the ride is too soon to arrange",
  "reason.SOLD_OUT": "fully booked",
  "reason.CAPACITY_EXCEEDED": "too many passengers or bags for the available vehicles",
  "reason.SERVICE_TIME_PASSED": "the ride time has already passed",
  "reason.OUTSIDE_SERVICE_TIME": "the ride time is outside service hours",
  "reason.WAYPOINT_NOT_PRICED": "some places on the route can't be quoted online right now",
  "reason.ADDON_NOT_OFFERED": "the selected extras aren't available right now",
  "reason.other": "no suitable car right now",
};

export const TRIP_TEXTS: LangTexts<TripTextKey> = { zh: ZH, ja: JA, en: EN };

export function tripCopy(key: TripTextKey, params: Readonly<Record<string, string | number>> = {}, lang: GuestLang = "zh"): string {
  return langText(TRIP_TEXTS, key, lang, params);
}

/** 报不出的原因码 → 文案键；没列的原因用 `reason.other`（服务端可能带回引擎的其他原因码） */
export function tripReasonKey(reason: string): TripTextKey {
  const key = `reason.${reason}`;
  return Object.hasOwn(ZH, key) ? (key as TripTextKey) : "reason.other";
}

const EN_MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"] as const;

/** `YYYY-MM-DD` → 中「11 月 25 日」、日「11月25日」、英「Nov 25」；格式不对原样返回 */
export function tripMonthDay(date: string, lang: GuestLang = "zh"): string {
  const match = /^\d{4}-(\d{2})-(\d{2})/.exec(date);
  if (match === null) return date;
  const month = Number(match[1]);
  return tripCopy("monthDay", { month: lang === "en" ? (EN_MONTHS[month - 1] ?? String(month)) : month, day: Number(match[2]) }, lang);
}
