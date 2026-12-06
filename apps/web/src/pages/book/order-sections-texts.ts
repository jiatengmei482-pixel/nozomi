/**
 * 官网订单页各区块（`OrderSections.tsx`：付款、行程、进度、司机和车辆、我已落地、服务后的费用和异议、修改订单、取消、需要帮助）的固定文案，
 * 中 / 日 / 英（M11-04，ADR 0113）。中文是业主冻结的原文，逐字不改；日文、英文按 `docs/copy/glossary.md`。
 * `{名字}` 是占位，由 `orderSectionsCopy` 按参数替换。嵌入订单页（M9E-19）复用这些区块，没有外层语言时是中文。
 */
import { type LangTexts, langText } from "../../lib/lang-text.ts";
import type { GuestLang } from "../../lib/guest-lang.ts";

export type OrderSectionsTextKey =
  | "airportFallback"
  | "placeWithCode"
  | "cannotPay"
  | "returnFailed"
  | "network"
  | "submittedSucceeded"
  | "submittedProcessing"
  | "submittedSlow"
  | "lastFailed"
  | "actionPreparePayment"
  | "paymentLoadFailed"
  | "declined"
  | "payFailed"
  | "payDue"
  | "loadingPayment"
  | "reload"
  | "confirmPay"
  | "confirmPayQuestion"
  | "bankVerify"
  | "paying"
  | "back"
  | "checking"
  | "payAmount"
  | "paymentTitle"
  | "loadingPaymentConfig"
  | "paymentClosed"
  | "routePointToPoint"
  | "routeCharter"
  | "routePickupPlace"
  | "routeDropoffPlace"
  | "routeAirportPickup"
  | "routeAirportDropoff"
  | "tripTitle"
  | "stops"
  | "charterTrip"
  | "serviceLocalCity"
  | "serviceLocal"
  | "flightNo"
  | "vehicle"
  | "paxLuggage"
  | "paxLuggageValue"
  | "booker"
  | "rider"
  | "bookerPhone"
  | "riderPhone"
  | "bookerEmail"
  | "riderEmail"
  | "riderPhoneWhatsapp"
  | "signName"
  | "notes"
  | "total"
  | "distance"
  | "feeNote"
  | "freeWait"
  | "operator"
  | "timelineTitle"
  | "driverTitle"
  | "driver"
  | "driverPhone"
  | "driverPhoneLater"
  | "vehicleFact"
  | "landedOk"
  | "landingTooEarly"
  | "actionLanded"
  | "landingTitle"
  | "landingScheduled"
  | "landingReported"
  | "landingUnpaid"
  | "landingTooEarlyHint"
  | "confirmLanded"
  | "confirmLandedQuestion"
  | "submitting"
  | "notYet"
  | "landingHint"
  | "landed"
  | "disputeReasonMissing"
  | "disputeSent"
  | "actionDispute"
  | "disputeDeadline"
  | "disputeReason"
  | "disputeHint"
  | "submitDispute"
  | "cancel"
  | "raiseDispute"
  | "chargesTitle"
  | "chargesIntro"
  | "errPickupEmpty"
  | "errDropoffEmpty"
  | "errPassengers"
  | "errLuggage"
  | "errDateTime"
  | "errName"
  | "errPhone"
  | "errEmail"
  | "errFlightRequired"
  | "errFlightFormat"
  | "errPickupAddress"
  | "errDropoffAddress"
  | "errDate"
  | "errTime"
  | "errTimeMissing"
  | "errTimePassed"
  | "errAddressTooLong"
  | "errNameTooLong"
  | "errPhoneRequired"
  | "errEmailRequired"
  | "errEmailTooLong"
  | "errTimeInvalid"
  | "errPassengersRequired"
  | "errNotesTooLong"
  | "errFieldGeneric"
  | "label.name"
  | "label.phone"
  | "label.email"
  | "label.flightNo"
  | "label.flightKind"
  | "label.pickupAddress"
  | "label.dropoffAddress"
  | "label.date"
  | "label.time"
  | "label.passengers"
  | "label.luggage"
  | "label.notes"
  | "formIncomplete"
  | "noChange"
  | "changeApplied"
  | "changePending"
  | "changePendingContact"
  | "changeCharging"
  | "versionConflict"
  | "changeInProgress"
  | "serverFieldsFailed"
  | "serverRejected"
  | "changeDeclined"
  | "actionChange"
  | "changeTitle"
  | "pendingChangeAlert"
  | "declinedFreeCancel"
  | "declinedPolicyCancel"
  | "declinedPlain"
  | "fieldSeparator"
  | "priceCharge"
  | "priceRefund"
  | "changeIntroFlight"
  | "changeIntro"
  | "openChange"
  | "riderName"
  | "phoneLabel"
  | "phoneHint"
  | "emailLabel"
  | "flightLabel"
  | "flightOptional"
  | "flightHint"
  | "p2pFlightHint"
  | "flightKindDispatched"
  | "passengersLabel"
  | "luggageLabel"
  | "notesLabel"
  | "notesMax"
  | "submitChange"
  | "keepUnchanged"
  | "feeUnpaid"
  | "feeFree"
  | "feeNoRefund"
  | "feeSome"
  | "refund.pending"
  | "refund.succeeded"
  | "refund.failed"
  | "cancelledTitle"
  | "cancelReason"
  | "cancelledFallback"
  | "cancelFee"
  | "refundFact"
  | "refundWithStatus"
  | "notCancellableOnline"
  | "actionCancelFee"
  | "cancelDone"
  | "actionCancel"
  | "cancelTitle"
  | "cancelPolicy"
  | "calculating"
  | "cancelOrder"
  | "freeCancelChange"
  | "confirmCancel"
  | "cancelIrreversible"
  | "cancelling"
  | "keepOrder"
  | "helpTitle"
  | "helpBody"
  | "callSupport"
  | "helpOrderNo";

export const ORDER_SECTIONS_TEXTS: LangTexts<OrderSectionsTextKey> = {
  zh: {
    airportFallback: "机场",
    placeWithCode: "{name}（{code}）",
    cannotPay: "这张订单现在不能付款了（可能已超过付款期限），订单状态马上会更新。",
    returnFailed: "上次付款没有完成，请重新付款。",
    network: "付款服务连接失败，这次付款可能没有提交。请检查网络后再点「付款」；同一张订单不会被扣两次。",
    submittedSucceeded: "付款成功，等待确认。订单通常几秒钟内确认，页面会自动更新，请不要重复付款。",
    submittedProcessing: "银行正在处理这笔付款，处理完订单会自动确认（通常几分钟内），页面会自动更新，请不要重复付款。",
    submittedSlow: "{head}确认比平时慢：您可以先关掉页面，稍后再打开这个链接查看；有疑问请联系客服。",
    lastFailed: "上次付款没有成功：{message}",
    actionPreparePayment: "准备付款",
    paymentLoadFailed: "付款组件加载失败，请检查网络后点「重新加载」。",
    declined: "付款没有成功：{message}",
    payFailed: "付款没有完成。请稍后再试；多次失败请联系客服。",
    payDue: "请在当地时间 {due} 前付款，过时订单会自动取消。付款信息由 Stripe 处理，本站不保存卡号。",
    loadingPayment: "正在加载付款组件",
    reload: "重新加载",
    confirmPay: "确认付款",
    confirmPayQuestion: "确认付款 {amount}？",
    bankVerify: "如果银行要求验证，会弹出银行的验证窗口，请按提示完成。",
    paying: "正在付款",
    back: "返回",
    checking: "正在检查",
    payAmount: "付款 {amount}",
    paymentTitle: "付款",
    loadingPaymentConfig: "正在读取付款方式",
    paymentClosed: "付款暂未开放：订单已为您保留到当地时间 {due}，到时没有付款会自动取消。付款开放后可以回到这个页面付款。",
    routePointToPoint: "点对点",
    routeCharter: "包车",
    routePickupPlace: "上车地点",
    routeDropoffPlace: "下车地点",
    routeAirportPickup: "接机",
    routeAirportDropoff: "送机",
    tripTitle: "行程",
    stops: "经停点",
    charterTrip: "包车行程",
    serviceLocalCity: "{time}（{city}当地时间）",
    serviceLocal: "{time}（当地时间）",
    flightNo: "航班号",
    vehicle: "车型",
    paxLuggage: "乘客 / 行李",
    paxLuggageValue: "{passengers} 人 / {luggage} 件",
    booker: "预订人",
    rider: "乘车人",
    bookerPhone: "预订人手机号",
    riderPhone: "乘车人手机号",
    bookerEmail: "预订人邮箱",
    riderEmail: "乘车人邮箱",
    riderPhoneWhatsapp: "乘车人电话 / WhatsApp",
    signName: "举牌姓名",
    notes: "备注",
    total: "总价",
    distance: "公里数",
    feeNote: "费用说明",
    freeWait: "免费等待",
    operator: "服务方",
    timelineTitle: "订单进度",
    driverTitle: "司机和车辆",
    driver: "司机",
    driverPhone: "司机电话",
    driverPhoneLater: "用车前 24 小时显示",
    vehicleFact: "车辆",
    landedOk: "已确认落地，司机会按这个时间开始免费等待。",
    landingTooEarly: "离航班计划到达还早，落地后再点「我已落地」。",
    actionLanded: "确认落地",
    landingTitle: "航班落地",
    landingScheduled: "计划到达：当地时间 {time}",
    landingReported: "您已确认落地：当地时间 {time}。",
    landingUnpaid: "付款后，航班落地时可以在这里点「我已落地」。",
    landingTooEarlyHint: "航班落地后请点「我已落地」，司机按这个时间开始免费等待。当地时间 {time} 起可以点。",
    confirmLanded: "确认已落地",
    confirmLandedQuestion: "确认您的航班已经落地？时间按现在记录，提交后不能修改。",
    submitting: "正在提交",
    notYet: "还没有",
    landingHint: "落地后点一下，司机会按这个时间开始免费等待，并知道您快出来了。",
    landed: "我已落地",
    disputeReasonMissing: "请写一下为什么有异议，如「司机没有等那么久」",
    disputeSent: "异议已提交，这一项先不扣款，平台审核后会通知您。",
    actionDispute: "提交异议",
    disputeDeadline: "如果有异议，请在当地时间 {time} 前提出；没有异议到时会从下单时保存的银行卡扣款。",
    disputeReason: "异议的理由",
    disputeHint: "写清楚哪里不对，平台审核时会看。",
    submitDispute: "提交异议",
    cancel: "取消",
    raiseDispute: "提异议",
    chargesTitle: "服务后的费用",
    chargesIntro: "服务结束后，司机报了下面的费用（附凭证）。提交后 48 小时内可以提异议；有异议的先不扣款，由平台审核。",
    errPickupEmpty: "上车地址不能为空",
    errDropoffEmpty: "下车地址不能为空",
    errPassengers: "人数填 1 以上的整数",
    errLuggage: "行李填 0 以上的整数",
    errDateTime: "用车日期和时间写得不对",
    errName: "请填写乘车人姓名",
    errPhone: "请填写带国家码的手机号，如 +81 90-1234-5678、+86 138 0000 0000",
    errEmail: "请填写正确的邮箱，如 name@example.com",
    errFlightRequired: "接机要填航班号，司机按航班落地时间等候",
    errFlightFormat: "航班号的格式不对，如 NH211、MU523",
    errPickupAddress: "请填写上车的地址或酒店名",
    errDropoffAddress: "请填写下车的地址或酒店名",
    errDate: "请选择日期",
    errTime: "请选择时间",
    errTimeMissing: "这个时间在当地不存在（夏令时调整），请换一个时间",
    errTimePassed: "这个时间已经过了，请选一个以后的时间",
    errAddressTooLong: "地址太长了，最多 {max} 个字，写酒店名或主要地址就可以",
    errNameTooLong: "姓名太长了，最多 {max} 个字",
    errPhoneRequired: "请填写带国家码的手机号，如 +81 90-1234-5678",
    errEmailRequired: "请填写邮箱，如 name@example.com",
    errEmailTooLong: "邮箱太长了，最多 {max} 个字符",
    errTimeInvalid: "用车日期和时间写得不对，请重新选择",
    errPassengersRequired: "请填写人数",
    errNotesTooLong: "备注太长了，最多 {max} 个字，请删短一些",
    errFieldGeneric: "{field}没有通过检查，请检查后再提交",
    "label.name": "姓名",
    "label.phone": "手机号",
    "label.email": "邮箱",
    "label.flightNo": "航班号",
    "label.flightKind": "航班类型",
    "label.pickupAddress": "上车地址",
    "label.dropoffAddress": "下车地址",
    "label.date": "日期",
    "label.time": "时间",
    "label.passengers": "人数",
    "label.luggage": "行李",
    "label.notes": "备注",
    formIncomplete: "有几项没有填好，请看标红的地方。",
    noChange: "没有改动。",
    changeApplied: "已修改。",
    changePending: "修改已提交，等服务方确认。确认之前原预约仍然有效，结果会发邮件告诉您，也会显示在这里。",
    changePendingContact: "修改已提交，等服务方确认。确认之前原预约仍然有效，结果会发邮件告诉您，也会显示在这里。姓名、电话、邮箱、备注的修改已直接生效。",
    changeCharging: "正在补收差价，稍后查看结果。",
    versionConflict: "订单刚刚有了变化，请刷新页面后再改一次。",
    changeInProgress: "上一次的修改还在等服务方确认。姓名、电话、邮箱随时可以直接改，备注在免费取消期内可以改，其他内容要等这次有结果。",
    serverFieldsFailed: "有几项没有通过检查，请看标红的地方。",
    serverRejected: "提交的内容不符合要求，请检查后重试。",
    changeDeclined: "改期后价格变高，补差价没有扣款成功，订单没有修改。可以换一个时间，或取消后重新预订。",
    actionChange: "修改订单",
    changeTitle: "修改订单",
    pendingChangeAlert: "修改待确认：服务方确认之前，原预约仍然有效，用车时间和其他内容都不变。姓名、电话、邮箱随时可以改，备注在免费取消期内可以改，其他内容要等这次有结果。",
    declinedFreeCancel: "您的修改没有通过，原预约不变，补过的差价会原路退回。如果不想继续用车，可以在下面免费取消。",
    declinedPolicyCancel: "您的修改没有通过，原预约不变，补过的差价会原路退回。如果不想继续用车，可以按取消政策在下面取消。",
    declinedPlain: "您的修改没有通过，原预约不变，补过的差价会原路退回。",
    fieldSeparator: "、",
    priceCharge: "补收 {amount}",
    priceRefund: "退还 {amount}",
    changeIntroFlight: "乘车人、航班号随时可以改；地址、备注、人数行李和用车时间在免费取消期内可以改，改时间会按新时间重新计价（多退少补）。换车型请取消后重新预订。",
    changeIntro: "乘车人随时可以改；地址、备注、人数行李和用车时间在免费取消期内可以改，改时间会按新时间重新计价（多退少补）。换车型请取消后重新预订。",
    openChange: "修改订单",
    riderName: "乘车人姓名",
    phoneLabel: "手机号（含国家码）",
    phoneHint: "以 + 和国家码开头，如 +81 90-1234-5678",
    emailLabel: "邮箱",
    flightLabel: "航班号",
    flightOptional: "航班号（选填）",
    flightHint: "如 NH211",
    p2pFlightHint: "如 NH211。清空表示不是从机场接人，免费等待回到商品的设置",
    flightKindDispatched: "已派车，免费等待不再变化",
    passengersLabel: "人数",
    luggageLabel: "行李（件）",
    notesLabel: "备注（选填）",
    notesMax: "最多 {max} 字",
    submitChange: "提交修改",
    keepUnchanged: "不改了",
    feeUnpaid: "订单还没有付款，取消不收任何费用。",
    feeFree: "按取消政策，现在取消免费，全额退还 {refund}，原路退回银行卡。",
    feeNoRefund: "按取消政策，现在取消不退款（取消费 {fee}）。",
    feeSome: "按取消政策，现在取消扣 {fee}，退还 {refund}，原路退回银行卡。",
    "refund.pending": "退款处理中（几天内到账）",
    "refund.succeeded": "已退款",
    "refund.failed": "退款遇到问题，平台财务会处理并联系您",
    cancelledTitle: "取消",
    cancelReason: "取消原因",
    cancelledFallback: "已取消",
    cancelFee: "取消费",
    refundFact: "退款",
    refundWithStatus: "{amount}（{status}）",
    notCancellableOnline: "这张订单现在不能在网上取消了，请联系客服。",
    actionCancelFee: "计算退款",
    cancelDone: "订单已取消。",
    actionCancel: "取消订单",
    cancelTitle: "取消订单",
    cancelPolicy: "取消政策：{policy}（按订单总价计算）。",
    calculating: "正在计算",
    cancelOrder: "取消订单",
    freeCancelChange: "修改没有被确认，免费取消",
    confirmCancel: "确认取消订单",
    cancelIrreversible: "取消后不能恢复，要用车需要重新预订。",
    cancelling: "正在取消",
    keepOrder: "不取消了",
    helpTitle: "需要帮助",
    helpBody: "对订单有疑问、找不到司机，或者要改网上改不了的内容，请打电话给客服。",
    callSupport: "打电话给客服 {phone}",
    helpOrderNo: "联系时请提供订单号 {orderNo}。",
  },
  ja: {
    airportFallback: "空港",
    placeWithCode: "{name}（{code}）",
    cannotPay: "このご予約は現在お支払いいただけません（お支払い期限を過ぎた可能性があります）。まもなくご予約の状況が更新されます。",
    returnFailed: "前回のお支払いは完了しませんでした。もう一度お支払いください。",
    network: "決済サービスに接続できませんでした。今回のお支払いは送信されていない可能性があります。通信状況をご確認のうえ、もう一度「お支払い」を押してください。同じご予約で二重に請求されることはありません。",
    submittedSucceeded: "お支払いを受け付けました。確定をお待ちください。通常は数秒で確定し、ページは自動で更新されます。お支払いを繰り返さないでください。",
    submittedProcessing: "カード会社がお支払いを処理しています。処理が終わるとご予約は自動で確定し（通常は数分以内）、ページも自動で更新されます。お支払いを繰り返さないでください。",
    submittedSlow: "{head}確定に通常より時間がかかっています。いったんページを閉じ、後でこのリンクを開いてご確認いただいても構いません。ご不明な点はカスタマーサポートにお問い合わせください。",
    lastFailed: "前回のお支払いは完了しませんでした：{message}",
    actionPreparePayment: "お支払いの準備",
    paymentLoadFailed: "お支払いフォームを読み込めませんでした。通信状況をご確認のうえ、「再読み込み」を押してください。",
    declined: "お支払いが完了しませんでした：{message}",
    payFailed: "お支払いが完了しませんでした。しばらくしてからもう一度お試しください。何度も失敗する場合はカスタマーサポートにお問い合わせください。",
    payDue: "現地時間 {due} までにお支払いください。期限を過ぎるとご予約は自動でキャンセルされます。お支払い情報は Stripe が処理し、本サイトではカード番号を保存しません。",
    loadingPayment: "お支払いフォームを読み込み中",
    reload: "再読み込み",
    confirmPay: "お支払いを確定",
    confirmPayQuestion: "{amount} をお支払いしますか？",
    bankVerify: "カード会社の本人認証が必要な場合は認証画面が表示されます。画面の案内に従って完了してください。",
    paying: "お支払い中",
    back: "戻る",
    checking: "確認中",
    payAmount: "{amount} を支払う",
    paymentTitle: "お支払い",
    loadingPaymentConfig: "お支払い方法を読み込み中",
    paymentClosed: "現在お支払いを受け付けていません。ご予約は現地時間 {due} まで保留し、それまでにお支払いがない場合は自動でキャンセルされます。受付再開後、このページからお支払いいただけます。",
    routePointToPoint: "地点間送迎",
    routeCharter: "貸切",
    routePickupPlace: "乗車場所",
    routeDropoffPlace: "降車場所",
    routeAirportPickup: "空港お迎え",
    routeAirportDropoff: "空港お送り",
    tripTitle: "行程",
    stops: "経由地",
    charterTrip: "貸切の行程",
    serviceLocalCity: "{time}（{city}の現地時間）",
    serviceLocal: "{time}（現地時間）",
    flightNo: "便名",
    vehicle: "車種",
    paxLuggage: "人数 / 荷物",
    paxLuggageValue: "{passengers} 名 / {luggage} 個",
    booker: "ご予約者",
    rider: "ご乗車の方",
    bookerPhone: "ご予約者の携帯電話番号",
    riderPhone: "ご乗車の方の携帯電話番号",
    bookerEmail: "ご予約者のメールアドレス",
    riderEmail: "ご乗車の方のメールアドレス",
    riderPhoneWhatsapp: "ご乗車の方の電話番号 / WhatsApp",
    signName: "ネームボードに表示するお名前",
    notes: "備考",
    total: "合計金額",
    distance: "距離",
    feeNote: "料金について",
    freeWait: "無料待機",
    operator: "運行会社",
    timelineTitle: "ご予約の状況",
    driverTitle: "ドライバーと車両",
    driver: "ドライバー",
    driverPhone: "ドライバーの電話番号",
    driverPhoneLater: "ご利用の 24 時間前に表示されます",
    vehicleFact: "車両",
    landedOk: "到着を確認しました。ドライバーはこの時刻から無料待機を開始します。",
    landingTooEarly: "フライトの到着予定時刻までまだ時間があります。着陸後に「着陸しました」を押してください。",
    actionLanded: "着陸の確認",
    landingTitle: "フライトの着陸",
    landingScheduled: "到着予定：現地時間 {time}",
    landingReported: "着陸を確認済み：現地時間 {time}。",
    landingUnpaid: "お支払い後、フライトが着陸したらここで「着陸しました」を押せます。",
    landingTooEarlyHint: "フライトが着陸したら「着陸しました」を押してください。ドライバーはその時刻から無料待機を開始します。現地時間 {time} から押せます。",
    confirmLanded: "着陸を確定",
    confirmLandedQuestion: "フライトは着陸しましたか？現在の時刻で記録され、送信後は変更できません。",
    submitting: "送信中",
    notYet: "まだです",
    landingHint: "着陸したら押してください。ドライバーはこの時刻から無料待機を始め、まもなくお客様が出てこられることを把握できます。",
    landed: "着陸しました",
    disputeReasonMissing: "異議の理由をご記入ください（例：「ドライバーはそれほど待っていない」）",
    disputeSent: "異議を受け付けました。この項目の請求はいったん保留し、当サイトで確認後にお知らせします。",
    actionDispute: "異議の送信",
    disputeDeadline: "異議がある場合は、現地時間 {time} までにお申し出ください。異議がなければ、期限後にご予約時に保存したカードから請求します。",
    disputeReason: "異議の理由",
    disputeHint: "どこが違うのかを具体的にご記入ください。当サイトで確認する際に参照します。",
    submitDispute: "異議を送信",
    cancel: "キャンセル",
    raiseDispute: "異議を申し立てる",
    chargesTitle: "サービス後の追加料金",
    chargesIntro: "サービス終了後、ドライバーから以下の料金が報告されました（証憑あり）。報告から 48 時間以内であれば異議を申し立てられます。異議がある項目はいったん請求せず、当サイトで確認します。",
    errPickupEmpty: "乗車場所の住所を空欄にはできません",
    errDropoffEmpty: "降車場所の住所を空欄にはできません",
    errPassengers: "人数は 1 以上の整数で入力してください",
    errLuggage: "荷物は 0 以上の整数で入力してください",
    errDateTime: "ご利用日時が正しくありません",
    errName: "ご乗車の方のお名前を入力してください",
    errPhone: "国番号付きの携帯電話番号を入力してください（例：+81 90-1234-5678、+86 138 0000 0000）",
    errEmail: "正しいメールアドレスを入力してください（例：name@example.com）",
    errFlightRequired: "空港お迎えには便名が必要です。ドライバーはフライトの到着時刻に合わせてお待ちします",
    errFlightFormat: "便名の形式が正しくありません（例：NH211、MU523）",
    errPickupAddress: "乗車場所の住所またはホテル名を入力してください",
    errDropoffAddress: "降車場所の住所またはホテル名を入力してください",
    errDate: "日付を選んでください",
    errTime: "時刻を選んでください",
    errTimeMissing: "この時刻は現地に存在しません（夏時間の切り替え）。別の時刻を選んでください",
    errTimePassed: "この時刻はすでに過ぎています。これより後の時刻を選んでください",
    errAddressTooLong: "住所が長すぎます。{max} 文字以内で、ホテル名または主な住所をご記入ください",
    errNameTooLong: "お名前が長すぎます。{max} 文字以内で入力してください",
    errPhoneRequired: "国番号付きの携帯電話番号を入力してください（例：+81 90-1234-5678）",
    errEmailRequired: "メールアドレスを入力してください（例：name@example.com）",
    errEmailTooLong: "メールアドレスが長すぎます。{max} 文字以内で入力してください",
    errTimeInvalid: "ご利用日時が正しくありません。もう一度選んでください",
    errPassengersRequired: "人数を入力してください",
    errNotesTooLong: "備考が長すぎます。{max} 文字以内に短くしてください",
    errFieldGeneric: "{field}の内容を確認できませんでした。ご確認のうえ、もう一度送信してください",
    "label.name": "お名前",
    "label.phone": "携帯電話番号",
    "label.email": "メールアドレス",
    "label.flightNo": "便名",
    "label.flightKind": "フライト種別",
    "label.pickupAddress": "乗車場所の住所",
    "label.dropoffAddress": "降車場所の住所",
    "label.date": "日付",
    "label.time": "時刻",
    "label.passengers": "人数",
    "label.luggage": "荷物",
    "label.notes": "備考",
    formIncomplete: "未入力または正しくない項目があります。赤く表示された箇所をご確認ください。",
    noChange: "変更はありません。",
    changeApplied: "変更しました。",
    changePending: "変更を送信しました。運行会社の確認をお待ちください。確認されるまでは元の予約が有効です。結果はメールでお知らせし、ここにも表示します。",
    changePendingContact: "変更を送信しました。運行会社の確認をお待ちください。確認されるまでは元の予約が有効です。結果はメールでお知らせし、ここにも表示します。お名前・電話番号・メールアドレス・備考の変更はすでに反映されています。",
    changeCharging: "差額を請求しています。しばらくしてから結果をご確認ください。",
    versionConflict: "ご予約の内容が更新されました。ページを再読み込みして、もう一度変更してください。",
    changeInProgress: "前回の変更はまだ運行会社の確認待ちです。お名前・電話番号・メールアドレスはいつでも変更でき、備考は無料キャンセル期間内に変更できます。その他の内容は今回の結果が出てから変更してください。",
    serverFieldsFailed: "確認できなかった項目があります。赤く表示された箇所をご確認ください。",
    serverRejected: "入力内容を受け付けられませんでした。内容をご確認のうえ、もう一度お試しください。",
    changeDeclined: "変更後の料金が高くなりましたが、差額の請求ができなかったため、ご予約は変更されていません。別の時刻を選ぶか、キャンセルして予約し直してください。",
    actionChange: "ご予約の変更",
    changeTitle: "ご予約の変更",
    pendingChangeAlert: "変更の確認待ち：運行会社が確認するまでは元の予約が有効で、ご利用日時などの内容は変わりません。お名前・電話番号・メールアドレスはいつでも変更でき、備考は無料キャンセル期間内に変更できます。その他の内容は今回の結果が出てから変更してください。",
    declinedFreeCancel: "変更は承認されず、元の予約のままです。お支払いいただいた差額はお支払い時の方法で返金します。ご利用をやめる場合は、下で無料でキャンセルできます。",
    declinedPolicyCancel: "変更は承認されず、元の予約のままです。お支払いいただいた差額はお支払い時の方法で返金します。ご利用をやめる場合は、キャンセルポリシーに沿って下でキャンセルできます。",
    declinedPlain: "変更は承認されず、元の予約のままです。お支払いいただいた差額はお支払い時の方法で返金します。",
    fieldSeparator: "、",
    priceCharge: "追加請求 {amount}",
    priceRefund: "返金 {amount}",
    changeIntroFlight: "ご乗車の方と便名はいつでも変更できます。住所・備考・人数と荷物・ご利用日時は無料キャンセル期間内に変更でき、日時を変えると新しい日時で料金を再計算します（差額は返金または追加請求）。車種を変える場合はキャンセルして予約し直してください。",
    changeIntro: "ご乗車の方はいつでも変更できます。住所・備考・人数と荷物・ご利用日時は無料キャンセル期間内に変更でき、日時を変えると新しい日時で料金を再計算します（差額は返金または追加請求）。車種を変える場合はキャンセルして予約し直してください。",
    openChange: "ご予約を変更",
    riderName: "ご乗車の方のお名前",
    phoneLabel: "携帯電話番号（国番号付き）",
    phoneHint: "+ と国番号から入力（例：+81 90-1234-5678）",
    emailLabel: "メールアドレス",
    flightLabel: "便名",
    flightOptional: "便名（任意）",
    flightHint: "例：NH211",
    p2pFlightHint: "例：NH211。空欄にすると空港でのお迎えではない扱いになり、無料待機は商品の設定に戻ります",
    flightKindDispatched: "配車済みのため、無料待機は変わりません",
    passengersLabel: "人数",
    luggageLabel: "荷物（個）",
    notesLabel: "備考（任意）",
    notesMax: "{max} 文字まで",
    submitChange: "変更を送信",
    keepUnchanged: "変更しない",
    feeUnpaid: "まだお支払いいただいていないため、キャンセル料はかかりません。",
    feeFree: "キャンセルポリシーにより、今キャンセルすると無料です。{refund} を全額、お支払いのカードに返金します。",
    feeNoRefund: "キャンセルポリシーにより、今キャンセルすると返金はありません（キャンセル料 {fee}）。",
    feeSome: "キャンセルポリシーにより、今キャンセルするとキャンセル料 {fee} を差し引き、{refund} をお支払いのカードに返金します。",
    "refund.pending": "返金処理中・数日で反映されます",
    "refund.succeeded": "返金済み",
    "refund.failed": "返金で問題が発生しました。当サイトの担当者が対応し、ご連絡します",
    cancelledTitle: "キャンセル",
    cancelReason: "キャンセルの理由",
    cancelledFallback: "キャンセル済み",
    cancelFee: "キャンセル料",
    refundFact: "返金",
    refundWithStatus: "{amount}（{status}）",
    notCancellableOnline: "このご予約は現在オンラインでキャンセルできません。カスタマーサポートにお問い合わせください。",
    actionCancelFee: "返金額の計算",
    cancelDone: "ご予約をキャンセルしました。",
    actionCancel: "ご予約のキャンセル",
    cancelTitle: "ご予約のキャンセル",
    cancelPolicy: "キャンセルポリシー：{policy}（ご予約の合計金額に対して計算）。",
    calculating: "計算中",
    cancelOrder: "ご予約をキャンセル",
    freeCancelChange: "変更が確定しなかったため無料でキャンセル",
    confirmCancel: "キャンセルを確定",
    cancelIrreversible: "キャンセル後は元に戻せません。ご利用の際は改めてご予約ください。",
    cancelling: "キャンセル中",
    keepOrder: "キャンセルしない",
    helpTitle: "お困りの場合",
    helpBody: "ご予約についてのご質問、ドライバーが見つからない場合、オンラインで変更できない内容の変更は、カスタマーサポートにお電話ください。",
    callSupport: "カスタマーサポートに電話 {phone}",
    helpOrderNo: "お問い合わせの際は予約番号 {orderNo} をお伝えください。",
  },
  en: {
    airportFallback: "Airport",
    placeWithCode: "{name} ({code})",
    cannotPay: "This order can no longer be paid (the payment deadline may have passed). The order status will update shortly.",
    returnFailed: "Your last payment was not completed. Please pay again.",
    network: "Couldn't connect to the payment service, so this payment may not have been submitted. Check your connection and tap “Pay” again; you won't be charged twice for the same order.",
    submittedSucceeded: "Payment received, awaiting confirmation. Orders are usually confirmed within seconds and this page updates automatically. Please don't pay again.",
    submittedProcessing: "Your bank is processing this payment. The order will be confirmed automatically once it's done (usually within a few minutes) and this page updates automatically. Please don't pay again.",
    submittedSlow: "{head} Confirmation is taking longer than usual: you can close this page and open this link again later. Contact customer support if you have questions.",
    lastFailed: "Your last payment did not go through: {message}",
    actionPreparePayment: "prepare the payment",
    paymentLoadFailed: "The payment form could not be loaded. Check your connection and tap “Reload”.",
    declined: "Payment did not go through: {message}",
    payFailed: "Payment was not completed. Please try again later; if it keeps failing, contact customer support.",
    payDue: "Please pay by {due} local time, or the order will be cancelled automatically. Payments are processed by Stripe; we don't store your card number.",
    loadingPayment: "Loading the payment form",
    reload: "Reload",
    confirmPay: "Confirm payment",
    confirmPayQuestion: "Pay {amount}?",
    bankVerify: "If your bank asks for verification, a bank window will pop up. Please follow its instructions.",
    paying: "Paying",
    back: "Back",
    checking: "Checking",
    payAmount: "Pay {amount}",
    paymentTitle: "Payment",
    loadingPaymentConfig: "Loading payment options",
    paymentClosed: "Online payment isn't open yet. Your order is held until {due} local time and will be cancelled automatically if unpaid by then. Once payment opens, you can come back to this page to pay.",
    routePointToPoint: "Point-to-point",
    routeCharter: "Charter",
    routePickupPlace: "Pickup location",
    routeDropoffPlace: "Drop-off location",
    routeAirportPickup: "Airport pickup",
    routeAirportDropoff: "Airport drop-off",
    tripTitle: "Trip",
    stops: "Stops",
    charterTrip: "Charter itinerary",
    serviceLocalCity: "{time} ({city} local time)",
    serviceLocal: "{time} (local time)",
    flightNo: "Flight number",
    vehicle: "Vehicle type",
    paxLuggage: "Passengers / luggage",
    paxLuggageValue: "{passengers} / {luggage}",
    booker: "Booked by",
    rider: "Passenger",
    bookerPhone: "Booker's mobile",
    riderPhone: "Passenger's mobile",
    bookerEmail: "Booker's email",
    riderEmail: "Passenger's email",
    riderPhoneWhatsapp: "Passenger's phone / WhatsApp",
    signName: "Name on the sign",
    notes: "Notes",
    total: "Total",
    distance: "Distance",
    feeNote: "About the price",
    freeWait: "Free waiting time",
    operator: "Operator",
    timelineTitle: "Order progress",
    driverTitle: "Driver and vehicle",
    driver: "Driver",
    driverPhone: "Driver's phone",
    driverPhoneLater: "Shown 24 hours before pickup",
    vehicleFact: "Vehicle",
    landedOk: "Landing confirmed. Your driver's free waiting time starts from this time.",
    landingTooEarly: "It's still well before your flight's scheduled arrival. Tap “I've landed” after you land.",
    actionLanded: "confirm landing",
    landingTitle: "Flight landing",
    landingScheduled: "Scheduled arrival: {time} local time",
    landingReported: "You confirmed landing at {time} local time.",
    landingUnpaid: "After payment, you can tap “I've landed” here when your flight lands.",
    landingTooEarlyHint: "Tap “I've landed” after your flight lands; your driver's free waiting time starts from then. Available from {time} local time.",
    confirmLanded: "Confirm landing",
    confirmLandedQuestion: "Has your flight landed? The current time will be recorded and can't be changed after submitting.",
    submitting: "Submitting",
    notYet: "Not yet",
    landingHint: "Tap once you land: your driver's free waiting time starts then, and they'll know you're on your way out.",
    landed: "I've landed",
    disputeReasonMissing: "Please tell us why you disagree, e.g. “The driver didn't wait that long”",
    disputeSent: "Dispute submitted. This item won't be charged for now; we'll let you know after our review.",
    actionDispute: "submit the dispute",
    disputeDeadline: "If you disagree, please raise it by {time} local time; otherwise the card saved at booking will be charged then.",
    disputeReason: "Reason for dispute",
    disputeHint: "Tell us clearly what's wrong; we'll read it during the review.",
    submitDispute: "Submit dispute",
    cancel: "Cancel",
    raiseDispute: "Dispute",
    chargesTitle: "Charges after the ride",
    chargesIntro: "After the ride, the driver reported the charges below (with proof). You can dispute them within 48 hours of submission; disputed items aren't charged until we review them.",
    errPickupEmpty: "Pickup address can't be empty",
    errDropoffEmpty: "Drop-off address can't be empty",
    errPassengers: "Enter a whole number of passengers, 1 or more",
    errLuggage: "Enter a whole number of luggage, 0 or more",
    errDateTime: "The pickup date and time are not valid",
    errName: "Enter the passenger's name",
    errPhone: "Enter a mobile number with country code, e.g. +81 90-1234-5678, +86 138 0000 0000",
    errEmail: "Enter a valid email, e.g. name@example.com",
    errFlightRequired: "Airport pickups need a flight number; the driver waits based on your landing time",
    errFlightFormat: "Flight number format is not valid, e.g. NH211, MU523",
    errPickupAddress: "Enter the pickup address or hotel name",
    errDropoffAddress: "Enter the drop-off address or hotel name",
    errDate: "Choose a date",
    errTime: "Choose a time",
    errTimeMissing: "This time doesn't exist locally (daylight saving change). Please choose another time",
    errTimePassed: "This time has already passed. Please choose a later time",
    errAddressTooLong: "The address is too long. Use up to {max} characters; a hotel name or main address is enough",
    errNameTooLong: "The name is too long. Use up to {max} characters",
    errPhoneRequired: "Enter a mobile number with country code, e.g. +81 90-1234-5678",
    errEmailRequired: "Enter your email, e.g. name@example.com",
    errEmailTooLong: "The email is too long. Use up to {max} characters",
    errTimeInvalid: "The pickup date and time are not valid. Please choose again",
    errPassengersRequired: "Enter the number of passengers",
    errNotesTooLong: "Notes are too long. Please shorten them to {max} characters",
    errFieldGeneric: "{field} didn't pass our check. Please check it and submit again",
    "label.name": "Name",
    "label.phone": "Mobile number",
    "label.email": "Email",
    "label.flightNo": "Flight number",
    "label.flightKind": "Flight type",
    "label.pickupAddress": "Pickup address",
    "label.dropoffAddress": "Drop-off address",
    "label.date": "Date",
    "label.time": "Time",
    "label.passengers": "Passengers",
    "label.luggage": "Luggage",
    "label.notes": "Notes",
    formIncomplete: "Some fields need attention. Please check the ones marked in red.",
    noChange: "Nothing was changed.",
    changeApplied: "Changed.",
    changePending: "Change submitted and waiting for the operator to confirm. Your original booking stands until then; we'll email you the result and show it here.",
    changePendingContact: "Change submitted and waiting for the operator to confirm. Your original booking stands until then; we'll email you the result and show it here. Changes to name, phone, email and notes have already taken effect.",
    changeCharging: "Collecting the price difference. Please check back for the result.",
    versionConflict: "Your order was just updated. Please refresh the page and make the change again.",
    changeInProgress: "Your previous change is still waiting for the operator to confirm. Name, phone and email can be changed any time, and notes during the free cancellation period; everything else has to wait for that result.",
    serverFieldsFailed: "Some fields didn't pass our check. Please check the ones marked in red.",
    serverRejected: "We couldn't accept what was submitted. Please check it and try again.",
    changeDeclined: "The new time costs more, but the price difference couldn't be charged, so your order was not changed. Choose another time, or cancel and book again.",
    actionChange: "change the order",
    changeTitle: "Change order",
    pendingChangeAlert: "Change pending confirmation: until the operator confirms, your original booking stands and the pickup time and other details stay the same. Name, phone and email can be changed any time, and notes during the free cancellation period; everything else has to wait for this result.",
    declinedFreeCancel: "Your change was not accepted; the original booking stands and any price difference you paid will be refunded to your original payment method. If you no longer need the ride, you can cancel free of charge below.",
    declinedPolicyCancel: "Your change was not accepted; the original booking stands and any price difference you paid will be refunded to your original payment method. If you no longer need the ride, you can cancel below under the cancellation policy.",
    declinedPlain: "Your change was not accepted; the original booking stands and any price difference you paid will be refunded to your original payment method.",
    fieldSeparator: ", ",
    priceCharge: "Extra charge {amount}",
    priceRefund: "Refund {amount}",
    changeIntroFlight: "Passenger details and flight number can be changed any time; address, notes, passengers and luggage, and pickup time can be changed during the free cancellation period. Changing the time re-prices the ride at the new time (we refund or charge the difference). To change the vehicle type, cancel and book again.",
    changeIntro: "Passenger details can be changed any time; address, notes, passengers and luggage, and pickup time can be changed during the free cancellation period. Changing the time re-prices the ride at the new time (we refund or charge the difference). To change the vehicle type, cancel and book again.",
    openChange: "Change order",
    riderName: "Passenger name",
    phoneLabel: "Mobile number (with country code)",
    phoneHint: "Start with + and the country code, e.g. +81 90-1234-5678",
    emailLabel: "Email",
    flightLabel: "Flight number",
    flightOptional: "Flight number (optional)",
    flightHint: "e.g. NH211",
    p2pFlightHint: "e.g. NH211. Leave empty if this isn't an airport pickup; free waiting time then goes back to the product's setting",
    flightKindDispatched: "Driver assigned; free waiting time no longer changes",
    passengersLabel: "Passengers",
    luggageLabel: "Luggage (pieces)",
    notesLabel: "Notes (optional)",
    notesMax: "Up to {max} characters",
    submitChange: "Submit change",
    keepUnchanged: "Don't change",
    feeUnpaid: "This order hasn't been paid yet, so cancelling is free.",
    feeFree: "Under the cancellation policy, cancelling now is free. We'll refund the full {refund} to your card.",
    feeNoRefund: "Under the cancellation policy, cancelling now is non-refundable (cancellation fee {fee}).",
    feeSome: "Under the cancellation policy, cancelling now costs {fee}; we'll refund {refund} to your card.",
    "refund.pending": "Refund in progress, arrives within a few days",
    "refund.succeeded": "Refunded",
    "refund.failed": "There was a problem with the refund; our finance team will handle it and contact you",
    cancelledTitle: "Cancellation",
    cancelReason: "Cancellation reason",
    cancelledFallback: "Cancelled",
    cancelFee: "Cancellation fee",
    refundFact: "Refund",
    refundWithStatus: "{amount} ({status})",
    notCancellableOnline: "This order can no longer be cancelled online. Please contact customer support.",
    actionCancelFee: "calculate the refund",
    cancelDone: "Your order has been cancelled.",
    actionCancel: "cancel the order",
    cancelTitle: "Cancel order",
    cancelPolicy: "Cancellation policy: {policy} (based on the order total).",
    calculating: "Calculating",
    cancelOrder: "Cancel order",
    freeCancelChange: "Change not confirmed: cancel free of charge",
    confirmCancel: "Confirm cancellation",
    cancelIrreversible: "A cancelled order can't be restored; you'll need to book again for a ride.",
    cancelling: "Cancelling",
    keepOrder: "Keep my order",
    helpTitle: "Need help?",
    helpBody: "For questions about your order, if you can't find your driver, or to change something you can't change online, please call customer support.",
    callSupport: "Call customer support {phone}",
    helpOrderNo: "Please give your order no. {orderNo} when you contact us.",
  },
};

export function orderSectionsCopy(key: OrderSectionsTextKey, lang: GuestLang, params: Readonly<Record<string, string | number>> = {}): string {
  return langText(ORDER_SECTIONS_TEXTS, key, lang, params);
}
