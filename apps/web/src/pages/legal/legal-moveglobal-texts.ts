/**
 * 法律页正文（M11-11，业主 2026-12-07）：照搬 moveglobal.io 原站的日文页面（/ja/commerce/、/ja/cancellation/，2026-12-07 取得），
 * 公司信息按业主给的写。和原站不同的只有业主定过的两处：
 * - 12 小时以内只对「キャンセル」收 100%，改单不收费：原站「12時間以内のキャンセル・変更は…100%」改为只写キャンセル（业主 2026-12-07 11:13）；
 * - 取消表按平台当前的取消政策生成（ADR 0107、ADR 0114），放在「お客様ご自身によるキャンセル」下面。
 * 正文只有日文（原站就是日文），外框按页面语言（legal-page-texts.ts）。
 */

/** 运营者信息（业主 2026-12-07）：特商法页和取消页共用 */
export const LEGAL_COMPANY_TEXTS = {
  seller: "MOVE GLOBAL Pte. Ltd.",
  manager: "LU HONGSHENG",
  serviceName: "MOVE GLOBAL",
  address: "68 Circular Road, #02-01, Singapore 049422",
  phone: "+65 3107 2664",
  hours: "24/7",
  email: "service@moveglobal.io",
};

/** 特定商取引法に基づく表示（原站 /ja/commerce/） */
export const LEGAL_COMMERCE_TEXTS = {
  intro: "MOVE GLOBAL Pte. Ltd.では、「特定商取引に関する法律」第 11 条（通信販売についての広告）に基づき、以下の通り明示します。",
  sellerLabel: "販売業者",
  managerLabel: "運営統括責任者",
  addressLabel: "所在地",
  phoneLabel: "電話番号",
  hoursLabel: "受付時間（サポート）",
  emailLabel: "メールアドレス",
  serviceLabel: "サービスの提供形態",
  service: "当社は送迎・貸切車両の予約プラットフォームを運営しています。実際の運送は、各国・地域で必要な許可を受けた提携運送事業者が行います。",
  priceLabel: "販売価格",
  price: "各商品詳細ページに表示",
  extraLabel: "販売価格以外に必要な費用",
  extra: "予約時に表示します。表示した運賃・料金以外の費用が発生する場合は、予約確認ページに記載します。",
  paymentLabel: "支払方法と支払期限",
  payment: "各種クレジットカードでの決済となります。ご利用代金はお申し込み日をご利用日として、カードご利用代金と同様に自動振替となります。カード利用代金のご請求日は、ご利用いただいたカードによって異なります。",
  deliveryLabel: "役務の提供時期",
  delivery: "ご予約いただいた日時に、提携運送事業者が運送サービスを提供します。",
  cancelLabel: "キャンセル・変更ポリシー",
  cancel: "利用開始の 12 時間前までのキャンセル・変更は無料です。利用開始の 12 時間以内のキャンセルは、お支払い金額の 100% を申し受けます。すでにお支払い済みの場合、利用開始の 12 時間以内のキャンセルは返金いたしかねます。当社の都合によりサービスを提供できない場合は、全額返金します。",
  limitLabel: "販売数量の制限",
  limit: "数量限定または期間限定の商品等については、商品詳細ページに記載しております。",
  tableLabel: "特定商取引法に基づく表記",
  itemHeader: "項目",
  contentHeader: "内容",
};

/** キャンセル・返金規定（原站 /ja/cancellation/） */
export const LEGAL_CANCELLATION_TEXTS = {
  intro: "以下の規定は、フライトの変更、ドライバーの不着、お客様ご自身によるキャンセルなどの場合の取り扱いを定めるものです。具体的な金額および条件は予約確認ページの記載に従います。",
  waitingHeading: "無料待機",
  waiting: "着陸後の無料待機時間は、国際線 90 分、国内線 60 分です。フライトが遅延した場合は、実際の到着時刻から起算します。",
  flightHeading: "フライトの欠航・日程変更",
  flight: "フライトが欠航した場合または別の日に変更された場合は、航空会社からの通知または新しいフライト情報をご提出いただくことで、無料での日程変更または全額返金のいずれかをお選びいただけます。",
  noShowHeading: "ドライバー不着保証",
  noShow: "ドライバーが予定どおり到着しなかった場合、全額を返金し、お客様が他の交通手段を利用された費用を負担するとともに、別途 US$70 の補償をお支払いします。",
  selfHeading: "お客様ご自身によるキャンセル",
  self: "キャンセルは予約詳細ページから行ってください。キャンセル料の有無および返金額は、予約確認ページに表示されるキャンセル規定に従います。返金は元のお支払い方法に対して行われます。",
  feeCaption: "（ご利用日時までの時間に応じ、ご予約総額に対する割合）",
  feeTableLabel: "キャンセル料",
  serviceHeader: "サービス",
  vehicleHeader: "車種",
  operatorHeading: "運営者情報",
  operatorTableLabel: "運営者情報",
  operatorLabel: "運営者",
  managerLabel: "運営統括責任者",
  serviceNameLabel: "サービス名",
  addressLabel: "所在地",
  phoneLabel: "お問い合わせ電話番号",
  emailLabel: "お問い合わせメール",
  hoursLabel: "受付時間",
  closing: "このページは、サービスの計画と理解にお役立ていただくためのものです。実際の料金、車種、空き状況、合流、変更、待機、返金および適用条件は、お見積もり結果、予約確認ページ、利用規約に記載された内容が優先されます。",
};
