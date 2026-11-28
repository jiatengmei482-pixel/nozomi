/**
 * 供应商账号两步验证（M12-02，ADR 0111）新增的固定文案，按键取：供应商后台的登录第二步、「账号安全」、
 * 敏感操作（提交收款账户、改密码）的验证、运营后台的账号状态和重置。
 * 写法同 `checkout-texts.ts`：中文必填；日文、英文暂时留空，取不到时退回中文。`{名字}` 是占位，由 `mfaCopy` 按参数替换。
 */
export type MfaLang = "zh" | "ja" | "en";

const ZH = {
  // ---- 登录第二步（供应商后台） ----
  docTitleEnroll: "绑定两步验证 · NOZOMI 供应商后台",
  docTitleVerify: "两步验证 · NOZOMI 供应商后台",
  verifyIntro: "这个账号开启了两步验证：每次登录都要输入验证器上的动态码。",
  enrollIntro: "你们已经在平台填了收款账户，供应商后台的所有账号都必须开启两步验证：以后每次登录，除了密码，还要输入手机验证器上的 6 位动态码。只需要设置这一次。",
  lostHelp: "手机和恢复码都找不到了：请联系平台客服，由平台核对身份后重置你的两步验证。",
  codeHint: "打开手机上的验证器 App，输入「NOZOMI 供应商后台」这一项现在显示的 6 位数字。",
  recoveryFileTitle: "NOZOMI 供应商后台 · 两步验证恢复码",

  // ---- 账号安全 ----
  pageTitle: "账号安全",
  docTitle: "账号安全 · NOZOMI 供应商后台",
  cardTitle: "两步验证",
  introRequired: "你们已经填了收款账户，供应商后台的所有账号都必须开启两步验证，不能关闭。",
  introOptional: "开启后，每次登录除了密码还要输入手机验证器上的动态码。填了收款账户以后所有账号都必须开启；提交、修改收款账户也要输入一次动态码。",
  statusLabel: "状态",
  statusOn: "已开启",
  statusOff: "未开启",
  enabledAtLabel: "绑定时间",
  remainingLabel: "剩余恢复码",
  remainingValue: "{n} 个",
  lowCodes: "恢复码只剩 {n} 个了，建议重新生成一组。",
  noCodes: "恢复码已经用完了。手机丢了的话只能请平台重置，请现在重新生成一组。",
  enable: "开启两步验证",
  rebind: "换手机（重新绑定验证器）",
  regenerate: "重新生成恢复码",
  disable: "关闭两步验证",
  confirmTitleRebind: "换手机：先确认是你本人",
  confirmTitleCodes: "重新生成恢复码：先确认是你本人",
  confirmTitleDisable: "关闭两步验证：先确认是你本人",
  confirmBodyRebind: "输入现在验证器上的动态码（旧手机丢了的话用一个恢复码）。新的验证器绑好之前，旧的照常可用。",
  confirmBodyCodes: "输入现在验证器上的动态码（或一个恢复码）。生成以后，旧的一组恢复码全部作废。",
  confirmBodyDisable: "输入现在验证器上的动态码（或一个恢复码）。关闭以后，登录只要密码。",
  useRecovery: "用恢复码",
  useCode: "用验证器的动态码",
  recoveryLabel: "恢复码",
  confirm: "确认",
  confirming: "正在确认…",
  cancel: "取消",
  enrollTitle: "绑定验证器",
  rebindTitle: "绑定新的验证器",
  codesTitle: "恢复码",
  done: "完成",
  toastEnabled: "两步验证已开启，其他设备上的登录都已退出",
  toastRebind: "已换上新的验证器，其他设备上的登录都已退出",
  toastDisabled: "两步验证已关闭",
  loadFailed: "加载失败",
  loadFailedHint: "请检查网络后重试。",
  retry: "重试",
  menuLabel: "账号安全",

  // ---- 敏感操作的验证 ----
  stepUpLabel: "两步验证动态码",
  payoutStepUpHint: "改收款账户要再确认一次是你本人：输入验证器上现在的 6 位数字。",
  payoutEnrollFirstTitle: "提交收款账户之前，要先开启两步验证。",
  payoutEnrollFirstBody: "收款账户关系到打款，提交、修改都要输入一次验证器上的动态码；提交之后，你们所有账号登录都要两步验证。",
  goEnroll: "去开启两步验证",
  passwordStepUpHint: "这个账号开启了两步验证：改密码要再输入一次验证器上的动态码。",
  stepUpUseRecovery: "手机不在身边？用恢复码",
  stepUpRecoveryHint: "输入你保存的恢复码中的一个，用过就作废。",

  // ---- 运营后台：供应商的账号和两步验证 ----
  accountsTitle: "账号与两步验证",
  accountsRequired: "这家供应商已填收款账户，所有账号都必须开启两步验证；没开的下次登录会被要求先绑定。",
  accountsOptional: "这家供应商还没填收款账户，两步验证由各账号自愿开启。",
  colName: "姓名",
  colEmail: "邮箱",
  colRole: "角色",
  colStatus: "账号状态",
  colMfa: "两步验证",
  colActions: "操作",
  mfaSince: "{date} 开启，剩 {n} 个恢复码",
  resetButton: "重置两步验证",
  resetTitle: "重置「{name}」的两步验证",
  resetBody: "提交后由另一位有审核权限的同事批准。批准后他的两步验证立即清掉，已经登录着的也会退出；下次用密码登录时按需要重新绑定验证器。请先通过电话等方式确认提出要求的就是他本人。",
  resetNote: "说明（审核人看得到）",
  resetSubmit: "提交审核",
  resetSubmitting: "正在提交…",
  resetRequested: "已提交审核，等另一位同事批准",
  accountsEmpty: "还没有账号",
  approvalKind: "重置供应商账号的两步验证",
  approvalNotice: "批准后这个供应商账号的两步验证立即清掉，已经登录着的也会退出；下次用密码登录时按需要重新绑定。请先确认提出要求的就是他本人。",
  approvalDiffLabel: "两步验证",
  approvalDiffBefore: "已开启",
  approvalDiffAfter: "清掉（按需要重新绑定）",
  enrollmentRequiredError: "这个操作要先开启两步验证：请先在「账号安全」里绑定验证器，再回来操作。",
  requiredByTenantError: "你们已经填了收款账户，所有账号都必须开启两步验证，不能关闭。",
} as const;

export type MfaTextKey = keyof typeof ZH;

export const MFA_TEXTS: Readonly<Record<MfaLang, Partial<Record<MfaTextKey, string>>>> = { zh: ZH, ja: {}, en: {} };

export function mfaCopy(key: MfaTextKey, params: Readonly<Record<string, string | number>> = {}, lang: MfaLang = "zh"): string {
  const template = MFA_TEXTS[lang][key] ?? ZH[key];
  return template.replace(/\{(\w+)\}/g, (whole, name: string) => (name in params ? String(params[name]) : whole));
}
