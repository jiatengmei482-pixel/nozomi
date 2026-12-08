/**
 * 司机未到的固定补偿（M11-13，ADR 0117）在前端新增的固定文案，按键取：
 * 运营后台的赔付表、工单的试算和赔付记录、「待审核」里的改动；供应商后台应扣款项的依据（只写供应商自己的结算币种金额，不写客人那边的金额和汇率，规则 4）。
 * 运营后台、供应商后台只有中文。`{名字}` 是占位，由 `noShowCopy` 按参数替换。
 */
const ZH = {
  // ---- 赔付表 ----
  tableFieldLabel: "司机未到固定补偿（美元）",
  tableFieldHint: "另付给客人；客人付别的币种时按判定那一刻的汇率换算、向上取整。0 = 不付，最多 {max}",
  tableFieldError: "填 0 到 {max} 之间的美元金额，最多两位小数",
  tableDetailLabel: "司机未到固定补偿",
  tableDetailValue: "{usd}（另付给客人；客人付别的币种时按判定那一刻的汇率换算、向上取整）",
  tableDetailNone: "不付（US$0.00）",
  tableCustomerNoShow: "全额退款 + 固定补偿 {usd} + 凭票报销替代交通（上限对外价的 {cap}）",
  tableTenantNoShow: "结算价 × 100%（违约金）+ 固定补偿（{usd} 按订单报价时的汇率换成结算币种）+ 客人的替代交通报销",

  // ---- 工单的试算、赔付记录 ----
  fixedLabel: "司机未到固定补偿",
  fixedValueFx: "{usd} → {amount}（汇率 1 USD = {rate} {to}，汇率时间 {asOf}，向上取整）",
  fixedValueUsd: "{amount}（客人付美元，不用换算）",
  customerTotalLabel: "客人一共拿到",
  customerTotalValue: "{amount}（赔客人合计 + 固定补偿 + 替代交通报销）",
  tenantShareValue: "{total}（结算价 × 同一比例 {ratio}{difference}{fixed}{reimbursement}）",
  tenantFixedPart: " + 固定补偿 {amount}",
  reimbursementLabel: "客人凭票申请报销的替代交通（{currency}，选填）",
  reimbursementHint: "要有客人上传的交通费凭证，没有凭证不填或填 0。上限是对外价的 1.5 倍，超出的不给；退不回卡上，由财务另付",
  reimbursementError: "报销金额写成数字（{currency}），没有凭证不填或填 0",
  receiptRequired: "客人还没有上传交通费凭证，不能批交通费；可以把交通费填 0，只赔全额退款和固定补偿。",
  fixedFxUnavailable: "汇率中心最近 48 小时没有美元对客人支付币种（{currency}）的汇率，算不出司机未到的固定补偿。请先到汇率页处理，再试算、判定。",

  // ---- 待审核 ----
  approvalTableFixed: "司机未到固定补偿",
  approvalDecisionFixed: "其中司机未到固定补偿",

  // ---- 供应商应扣款项的依据（结算币种） ----
  compensationBasis: "{head}：结算价 {settlement} × {percent}%{difference}{fixed}",
  basisFixedPart: " + 司机未到固定补偿 {amount}",
  basisFixedOnly: "{head}：司机未到固定补偿 {amount}（结算价 × 100% 的违约金已按救援记过，这里不再记）",
} as const;

export type NoShowTextKey = keyof typeof ZH;

export function noShowCopy(key: NoShowTextKey, params: Readonly<Record<string, string | number>> = {}): string {
  return ZH[key].replace(/\{(\w+)\}/g, (whole, name: string) => (name in params ? String(params[name]) : whole));
}
