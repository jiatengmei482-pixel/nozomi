/**
 * 预订页的表单规则里客人看到的固定文案（M11-04，ADR 0113）：「怎么联系你」的校验和说明（`site-order-form.ts`）、
 * 报不出价时留联系方式（`manual-quote-form.ts`）、预订草稿（`booking-draft.ts`）。
 * 写法同 `checkout-texts.ts`（类型从 `lang-text.ts` 取，不引 `guest-texts.ts`：那里登记各表，互相引用会循环）：`{ zh, ja, en }`，`{名字}` 占位，由 `orderFormCopy` 替换。
 * 中文逐字同原来写在各文件里的。`fieldRejected` 只在日文、英文用（中文照旧显示接口给的说明），中文一列给译者对照。
 */
import type { GuestLang } from "./guest-lang.ts";
import type { LangTexts } from "./lang-text.ts";

export type OrderFormTextKey =
  | "messagingWechat"
  | "consent"
  | "consentHelp"
  | "hintPhone"
  | "hintEmail"
  | "hintArrivalFlight"
  | "errName"
  | "errPhone"
  | "errEmail"
  | "errFlightRequired"
  | "errFlightFormat"
  | "errFlightKind"
  | "errPickupAddress"
  | "errDropoffAddress"
  | "errMessagingHandle"
  | "errConsent"
  | "quoteExpired"
  | "quoteOrdered"
  | "quoteGone"
  | "fieldsMarked"
  | "invalid"
  | "fieldRejected"
  | "mqRequired"
  | "mqEmail"
  | "mqWhatsapp"
  | "mqWhatsappHint"
  | "mqConsent"
  | "mqSuccess"
  | "missingPickup"
  | "missingFrom"
  | "missingTo"
  | "missingHours"
  | "missingDateTime"
  | "whatsappHello"
  | "addressOnly"
  | "draftExpired"
  | "draftFailed";

export const ORDER_FORM_TEXTS: LangTexts<OrderFormTextKey> = {
  zh: {
    messagingWechat: "微信",
    consent: "同意保存这次付款用的银行卡，用于服务后产生的费用（如超时等候）",
    consentHelp: "服务后的费用会先通知您，48 小时内可以在订单页提异议；没有异议才会扣款。",
    hintPhone: "以 + 和国家码开头，如 +81 90-1234-5678。司机和客服用它联系您",
    hintEmail: "订单链接会发到这个邮箱；链接丢了，可以在「查订单」用订单号和这个邮箱重新发",
    hintArrivalFlight: "如 NH211。航班延误时司机按实际落地时间等候",
    errName: "请填写乘车人姓名",
    errPhone: "请填写带国家码的手机号，如 +81 90-1234-5678、+86 138 0000 0000",
    errEmail: "请填写正确的邮箱，订单确认和查看链接会发到这里",
    errFlightRequired: "接机要填航班号，司机按航班落地时间等候",
    errFlightFormat: "航班号的格式不对，如 NH211、MU523",
    errFlightKind: "请选择国际航班还是国内航班：国际航班免费等待更久",
    errPickupAddress: "请填写上车的地址或酒店名",
    errDropoffAddress: "请填写下车的地址或酒店名",
    errMessagingHandle: "已选择即时通讯工具，请填写账号",
    errConsent: "需要同意保存支付方式才能下单",
    quoteExpired: "报价已经过了 30 分钟的有效期，请重新查询价格。",
    quoteOrdered: "这个报价已经下过单了。要再订一辆，请重新查询价格。",
    quoteGone: "这辆车刚刚被订完或暂停预订了，请重新查询价格。",
    fieldsMarked: "有几项没有通过检查，请看标红的地方。",
    invalid: "提交的内容不符合要求，请检查后重试。",
    fieldRejected: "这一项没有通过检查，请修改。",
    mqRequired: "请至少填一项：邮箱或 WhatsApp",
    mqEmail: "邮箱的格式不对，请写完整，如 name@example.com",
    mqWhatsapp: "WhatsApp 号码请以 + 和国家码开头（如日本 +81、中国 +86），共 8 到 15 位数字",
    mqWhatsappHint: "以 + 和国家码开头，如日本 +81、中国 +86；可以有空格",
    mqConsent: "提交即同意客服通过您留下的方式联系您",
    mqSuccess: "已收到。客服会通过您留下的邮箱或 WhatsApp 联系您报价，请留意消息。",
    missingPickup: "上车地点",
    missingFrom: "出发地",
    missingTo: "目的地",
    missingHours: "包车时长",
    missingDateTime: "日期和时间",
    whatsappHello: "您好，我想咨询用车报价。",
    addressOnly: "只填地点，不要填姓名、电话。",
    draftExpired: "预订链接已过期或无效，请在下面重新填写行程。",
    draftFailed: "没能读取预订信息，请重新填写，或稍后刷新页面。",
  },
  ja: {
    messagingWechat: "WeChat",
    consent: "今回のお支払いに使うカードを保存し、サービス後に発生する料金（超過待機など）の支払いに使うことに同意します",
    consentHelp: "サービス後の料金は事前にお知らせします。48 時間以内であれば予約ページで異議を申し立てられ、異議がない場合のみ請求します。",
    hintPhone: "+ と国番号から入力してください（例：+81 90-1234-5678）。ドライバーとカスタマーサポートからの連絡に使います",
    hintEmail: "予約ページのリンクをこのメールアドレスにお送りします。リンクをなくした場合は「予約の確認」で予約番号とこのメールアドレスから再送できます",
    hintArrivalFlight: "例：NH211。便が遅れた場合、ドライバーは実際の到着時刻に合わせてお待ちします",
    errName: "ご乗車の方のお名前を入力してください",
    errPhone: "国番号付きの電話番号を入力してください（例：+81 90-1234-5678、+86 138 0000 0000）",
    errEmail: "正しいメールアドレスを入力してください。予約確認メールと予約ページのリンクをお送りします",
    errFlightRequired: "空港お迎えには便名が必要です。ドライバーは便の到着時刻に合わせてお待ちします",
    errFlightFormat: "便名の形式が正しくありません（例：NH211、MU523）",
    errFlightKind: "国際線か国内線かを選んでください。国際線のほうが無料待機が長くなります",
    errPickupAddress: "乗車場所の住所またはホテル名を入力してください",
    errDropoffAddress: "降車場所の住所またはホテル名を入力してください",
    errMessagingHandle: "メッセージアプリを選んだ場合は、アカウントを入力してください",
    errConsent: "ご予約には、お支払い方法の保存への同意が必要です",
    quoteExpired: "料金の有効期限（30 分）が切れました。もう一度料金を検索してください。",
    quoteOrdered: "この料金ではすでにご予約済みです。もう 1 台ご予約の場合は、もう一度料金を検索してください。",
    quoteGone: "この車両はたった今予約で埋まったか、受付を停止しました。もう一度料金を検索してください。",
    fieldsMarked: "確認が必要な項目があります。赤く表示された箇所をご確認ください。",
    invalid: "入力内容を受け付けられませんでした。内容をご確認のうえ、もう一度お試しください。",
    fieldRejected: "この項目を受け付けられませんでした。内容を修正してください。",
    mqRequired: "メールアドレスか WhatsApp のどちらかを入力してください",
    mqEmail: "メールアドレスの形式が正しくありません。省略せずに入力してください（例：name@example.com）",
    mqWhatsapp: "WhatsApp の番号は + と国番号から入力してください（例：日本 +81、中国 +86）。数字は 8〜15 桁です",
    mqWhatsappHint: "+ と国番号から入力してください（例：日本 +81、中国 +86）。スペースを入れても構いません",
    mqConsent: "送信すると、ご入力いただいた連絡先にカスタマーサポートから連絡することに同意したものとみなします",
    mqSuccess: "受け付けました。ご入力いただいたメールアドレスか WhatsApp にカスタマーサポートから料金をご連絡しますので、メッセージをご確認ください。",
    missingPickup: "乗車場所",
    missingFrom: "出発地",
    missingTo: "目的地",
    missingHours: "貸切時間",
    missingDateTime: "日時",
    whatsappHello: "こんにちは。配車料金について問い合わせたいです。",
    addressOnly: "場所だけを入力してください。氏名や電話番号は入力しないでください。",
    draftExpired: "予約リンクの有効期限が切れているか、無効です。下で行程をもう一度入力してください。",
    draftFailed: "予約内容を読み込めませんでした。もう一度入力するか、しばらくしてからページを再読み込みしてください。",
  },
  en: {
    messagingWechat: "WeChat",
    consent: "I agree to save the card used for this payment for charges after the service (such as extra waiting time)",
    consentHelp: "We'll notify you of any charges after the service first. You can dispute them on the order page within 48 hours; we only charge if there's no dispute.",
    hintPhone: "Start with + and the country code, e.g. +81 90-1234-5678. The driver and customer support use it to contact you",
    hintEmail: "We'll send the order link to this email. If you lose it, request it again under “Look up your order” with your order no. and this email",
    hintArrivalFlight: "e.g. NH211. If your flight is delayed, the driver waits based on the actual landing time",
    errName: "Please enter the passenger's name",
    errPhone: "Please enter a mobile number with the country code, e.g. +81 90-1234-5678 or +86 138 0000 0000",
    errEmail: "Please enter a valid email. We'll send the order confirmation and link here",
    errFlightRequired: "Airport pickups need a flight number; the driver waits based on the landing time",
    errFlightFormat: "The flight number format is not valid, e.g. NH211 or MU523",
    errFlightKind: "Please choose an international or domestic flight: international flights get longer free waiting time",
    errPickupAddress: "Please enter the pickup address or hotel name",
    errDropoffAddress: "Please enter the drop-off address or hotel name",
    errMessagingHandle: "You chose a messaging app; please enter your account",
    errConsent: "You need to agree to save the payment method to place the order",
    quoteExpired: "This price was valid for 30 minutes and has expired. Please search for prices again.",
    quoteOrdered: "This price has already been booked. To book another car, please search for prices again.",
    quoteGone: "This car has just been fully booked or paused. Please search for prices again.",
    fieldsMarked: "Some fields need attention. Please check the ones marked in red.",
    invalid: "We couldn't accept what was submitted. Please check it and try again.",
    fieldRejected: "This field wasn't accepted. Please correct it.",
    mqRequired: "Please enter at least one: email or WhatsApp",
    mqEmail: "The email format is not valid. Please enter it in full, e.g. name@example.com",
    mqWhatsapp: "Start the WhatsApp number with + and the country code (e.g. Japan +81, China +86), 8 to 15 digits in total",
    mqWhatsappHint: "Start with + and the country code, e.g. Japan +81, China +86; spaces are fine",
    mqConsent: "By submitting, you agree that customer support may contact you using the details you left",
    mqSuccess: "Received. Customer support will send you a price by the email or WhatsApp you left; please watch for our message.",
    missingPickup: "Pickup location",
    missingFrom: "Departure",
    missingTo: "Destination",
    missingHours: "Charter hours",
    missingDateTime: "Date and time",
    whatsappHello: "Hello, I'd like to ask for a ride quote.",
    addressOnly: "Enter the place only, not names or phone numbers.",
    draftExpired: "This booking link has expired or is invalid. Please fill in your trip again below.",
    draftFailed: "We couldn't load the booking details. Please fill them in again, or refresh the page later.",
  },
};

export function orderFormCopy(key: OrderFormTextKey, lang: GuestLang, params: Readonly<Record<string, string | number>> = {}): string {
  const template = ORDER_FORM_TEXTS[lang][key] || ORDER_FORM_TEXTS.zh[key];
  return template.replace(/\{(\w+)\}/g, (whole, name: string) => (name in params ? String(params[name]) : whole));
}
