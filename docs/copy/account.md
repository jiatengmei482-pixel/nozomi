# 登录和账号（两个后台共用）

由 `pnpm copy:export` 从代码生成，不要手改。本区域共 106 条：写死 98 条，已走 key 8 条。列的意思见 [README](README.md)。

## 页面

- [登录](#登录)（35 条）
- [设置密码（接受邀请、重设密码）](#设置密码接受邀请重设密码)（19 条）
- [修改密码](#修改密码)（19 条）
- [两步验证](#两步验证)（20 条）
- [找不到页面](#找不到页面)（4 条）
- [多个页面共用：表单字段的前端校验（validation.ts）](#多个页面共用表单字段的前端校验validationts)（9 条）

## 登录

文件：`apps/web/src/pages/LoginPage.tsx`

| key | 状态 | 中文 | 类型 | 位置 |
| --- | --- | --- | --- | --- |
| `LoginPage.76cdaa92` | 写死 | 邮箱或密码不正确。 | 文字 | [LoginPage.tsx:25](../../apps/web/src/pages/LoginPage.tsx#L25) |
| `LoginPage.824a9dee` | 写死 | 账号已停用，请联系管理员。 | 文字 | [LoginPage.tsx:32](../../apps/web/src/pages/LoginPage.tsx#L32) |
| `LoginPage.3ed0f45b` | 写死 | 你现在所在的网络不在这个账号允许的范围内。请连上公司网络（或指定的网络）后再登录；需要调整的话，请联系超级管理员。 | 文字 | [LoginPage.tsx:35](../../apps/web/src/pages/LoginPage.tsx#L35) |
| `LoginPage.67963935` | 写死 | 验证码不正确或已失效。请重新输入，或重新发送一封。 | 文字 | [LoginPage.tsx:38](../../apps/web/src/pages/LoginPage.tsx#L38) |
| `LoginPage.c57b3425` | 写死 | 现在不能发送邮箱验证码，请用密码登录。 | 文字 | [LoginPage.tsx:40](../../apps/web/src/pages/LoginPage.tsx#L40) |
| `LoginPage.c4c50afa` | 写死 | 密码登录已关闭，请用邮箱验证码登录。 | 文字 | [LoginPage.tsx:42](../../apps/web/src/pages/LoginPage.tsx#L42) |
| `LoginPage.6543f09d` | 写死 | 如果这个邮箱是{portalName}的账号，验证码已经发过去了，{minutes} 分钟内有效。没收到的话看看垃圾邮件；运营后台和供应商后台是两个入口，账号不通用。 | 文字 | [LoginPage.tsx:49](../../apps/web/src/pages/LoginPage.tsx#L49) |
| `LoginPage.rejected` | 已走 key | Incorrect email or password. | 文字 | [LoginPage.tsx:56](../../apps/web/src/pages/LoginPage.tsx#L56) |
| `LoginPage.disabled` | 已走 key | This account has been disabled. Please contact your administrator. | 文字 | [LoginPage.tsx:57](../../apps/web/src/pages/LoginPage.tsx#L57) |
| `LoginPage.ipNotAllowed` | 已走 key | Your current network is not allowed for this account. Connect to your company network and try again. | 文字 | [LoginPage.tsx:58](../../apps/web/src/pages/LoginPage.tsx#L58) |
| `LoginPage.codeRejected` | 已走 key | The code is incorrect or has expired. Enter it again or send a new one. | 文字 | [LoginPage.tsx:59](../../apps/web/src/pages/LoginPage.tsx#L59) |
| `LoginPage.codeUnavailable` | 已走 key | We cannot send email codes right now. Please sign in with your password. | 文字 | [LoginPage.tsx:60](../../apps/web/src/pages/LoginPage.tsx#L60) |
| `LoginPage.passwordDisabled` | 已走 key | Password sign-in is turned off. Please sign in with an email code. | 文字 | [LoginPage.tsx:61](../../apps/web/src/pages/LoginPage.tsx#L61) |
| `LoginPage.systemLogin` | 已走 key | We cannot sign you in right now. Please try again later. | 文字 | [LoginPage.tsx:62](../../apps/web/src/pages/LoginPage.tsx#L62) |
| `LoginPage.systemSend` | 已走 key | We cannot send the code right now. Please try again later. | 文字 | [LoginPage.tsx:63](../../apps/web/src/pages/LoginPage.tsx#L63) |
| `LoginPage.6a73f877` | 写死 | 登录已过期，请重新登录。 | 文字 | [LoginPage.tsx:67](../../apps/web/src/pages/LoginPage.tsx#L67) |
| `LoginPage.9fddad92` | 写死 | 已退出登录。 | 文字 | [LoginPage.tsx:68](../../apps/web/src/pages/LoginPage.tsx#L68) |
| `LoginPage.5c3145f7` | 写死 | 密码已设置，请登录。 | 文字 | [LoginPage.tsx:69](../../apps/web/src/pages/LoginPage.tsx#L69) |
| `LoginPage.4a6c06bd` | 写死 | 密码已重设，请用新密码登录。 | 文字 | [LoginPage.tsx:70](../../apps/web/src/pages/LoginPage.tsx#L70) |
| `LoginPage.7f7f4ab4` | 写死 | 登录 · NOZOMI {name} | 文字 | [LoginPage.tsx:167](../../apps/web/src/pages/LoginPage.tsx#L167) |
| `LoginPage.8e2b1a9d` | 写死 | 系统暂时无法登录，请稍后再试。 | 文字 | [LoginPage.tsx:249](../../apps/web/src/pages/LoginPage.tsx#L249)、340 行 |
| `LoginPage.097bb3df` | 写死 | 系统暂时无法发送验证码，请稍后再试。 | 文字 | [LoginPage.tsx:309](../../apps/web/src/pages/LoginPage.tsx#L309) |
| `LoginPage.1b4cce49` | 写死 | 正在确认登录状态 | 文字 | [LoginPage.tsx:385](../../apps/web/src/pages/LoginPage.tsx#L385) |
| `LoginPage.895755a4` | 写死 | 邮箱 | 文字 | [LoginPage.tsx:392](../../apps/web/src/pages/LoginPage.tsx#L392)、468 行 |
| `LoginPage.4cb9762f` | 写死 | 验证码 | 文字 | [LoginPage.tsx:411](../../apps/web/src/pages/LoginPage.tsx#L411) |
| `LoginPage.7623f675` | 写死 | 正在发送… | 文字 | [LoginPage.tsx:427](../../apps/web/src/pages/LoginPage.tsx#L427)、439 行 |
| `LoginPage.1eb7f69d` | 写死 | 发送验证码 | 文字 | [LoginPage.tsx:428](../../apps/web/src/pages/LoginPage.tsx#L428) |
| `LoginPage.bfcfb439` | 写死 | 正在登录… | 文字 | [LoginPage.tsx:431](../../apps/web/src/pages/LoginPage.tsx#L431)、495 行 |
| `LoginPage.2b11a684` | 写死 | 登录 | 文字 | [LoginPage.tsx:432](../../apps/web/src/pages/LoginPage.tsx#L432)、496 行 |
| `LoginPage.196b2a21` | 写死 | 重新发送（{seconds} 秒） | 文字 | [LoginPage.tsx:440](../../apps/web/src/pages/LoginPage.tsx#L440) |
| `LoginPage.76950c5a` | 写死 | 重新发送 | 文字 | [LoginPage.tsx:440](../../apps/web/src/pages/LoginPage.tsx#L440) |
| `LoginPage.c2c0fa2d` | 写死 | 换一个邮箱 | 文字 | [LoginPage.tsx:443](../../apps/web/src/pages/LoginPage.tsx#L443) |
| `LoginPage.164378cb` | 写死 | 改用密码 | 文字 | [LoginPage.tsx:457](../../apps/web/src/pages/LoginPage.tsx#L457) |
| `LoginPage.6b602fdf` | 写死 | 密码 | 文字 | [LoginPage.tsx:484](../../apps/web/src/pages/LoginPage.tsx#L484) |
| `LoginPage.e9d0459f` | 写死 | 改用邮箱验证码 | 文字 | [LoginPage.tsx:512](../../apps/web/src/pages/LoginPage.tsx#L512) |

## 设置密码（接受邀请、重设密码）

文件：`apps/web/src/pages/SetPasswordPage.tsx`

| key | 状态 | 中文 | 类型 | 位置 |
| --- | --- | --- | --- | --- |
| `SetPasswordPage.00cd1e54` | 写死 | 设置密码 | 标题 | [SetPasswordPage.tsx:33](../../apps/web/src/pages/SetPasswordPage.tsx#L33)、200 行 |
| `SetPasswordPage.dac6e174` | 写死 | 为你的账号设置登录密码。设置后用收到邀请的邮箱登录。 | 说明 | [SetPasswordPage.tsx:34](../../apps/web/src/pages/SetPasswordPage.tsx#L34) |
| `SetPasswordPage.f093f46b` | 写死 | 设置密码并继续 | 按钮 | [SetPasswordPage.tsx:35](../../apps/web/src/pages/SetPasswordPage.tsx#L35) |
| `SetPasswordPage.598f42f0` | 写死 | 邀请链接已失效 | 标题 | [SetPasswordPage.tsx:36](../../apps/web/src/pages/SetPasswordPage.tsx#L36) |
| `SetPasswordPage.bb4c79b2` | 写死 | 链接可能已过期或已经使用过。请联系邀请你的管理员重新发送。 | 说明 | [SetPasswordPage.tsx:37](../../apps/web/src/pages/SetPasswordPage.tsx#L37) |
| `SetPasswordPage.bbeb1076` | 写死 | 重设密码 | 标题 | [SetPasswordPage.tsx:42](../../apps/web/src/pages/SetPasswordPage.tsx#L42) |
| `SetPasswordPage.7545297e` | 写死 | 为你的账号设置一个新密码。设置后，这个账号在所有设备上的登录都会退出。 | 说明 | [SetPasswordPage.tsx:43](../../apps/web/src/pages/SetPasswordPage.tsx#L43) |
| `SetPasswordPage.d57d724d` | 写死 | 设置新密码并继续 | 按钮 | [SetPasswordPage.tsx:44](../../apps/web/src/pages/SetPasswordPage.tsx#L44) |
| `SetPasswordPage.4a57c7e2` | 写死 | 重置链接已失效 | 标题 | [SetPasswordPage.tsx:45](../../apps/web/src/pages/SetPasswordPage.tsx#L45) |
| `SetPasswordPage.f3ee8d2a` | 写死 | 链接可能已过期或已经使用过。请联系管理员重新发送。 | 说明 | [SetPasswordPage.tsx:46](../../apps/web/src/pages/SetPasswordPage.tsx#L46) |
| `SetPasswordPage.a8fddcf0` | 写死 | 去登录 | 文字 | [SetPasswordPage.tsx:133](../../apps/web/src/pages/SetPasswordPage.tsx#L133) |
| `SetPasswordPage.12d7a040` | 写死 | 正在核对链接 | 文字 | [SetPasswordPage.tsx:144](../../apps/web/src/pages/SetPasswordPage.tsx#L144) |
| `SetPasswordPage.77f27563` | 写死 | 加载失败 | 文字 | [SetPasswordPage.tsx:154](../../apps/web/src/pages/SetPasswordPage.tsx#L154) |
| `SetPasswordPage.373210c3` | 写死 | 请检查网络后重试。 | 文字 | [SetPasswordPage.tsx:155](../../apps/web/src/pages/SetPasswordPage.tsx#L155) |
| `SetPasswordPage.d926e285` | 写死 | 重试 | 文字 | [SetPasswordPage.tsx:158](../../apps/web/src/pages/SetPasswordPage.tsx#L158) |
| `SetPasswordPage.c7c46a90` | 写死 | 密码不符合要求，请换一个再试。 | 文字 | [SetPasswordPage.tsx:197](../../apps/web/src/pages/SetPasswordPage.tsx#L197) |
| `SetPasswordPage.a8d08f75` | 写死 | 新密码 | 文字 | [SetPasswordPage.tsx:213](../../apps/web/src/pages/SetPasswordPage.tsx#L213) |
| `SetPasswordPage.7fd9ed91` | 写死 | 再输入一次 | 文字 | [SetPasswordPage.tsx:232](../../apps/web/src/pages/SetPasswordPage.tsx#L232) |
| `SetPasswordPage.37647e98` | 写死 | 正在设置… | 文字 | [SetPasswordPage.tsx:246](../../apps/web/src/pages/SetPasswordPage.tsx#L246) |

## 修改密码

文件：`apps/web/src/pages/ChangePasswordPage.tsx`

| key | 状态 | 中文 | 类型 | 位置 |
| --- | --- | --- | --- | --- |
| `ChangePasswordPage.46662d1d` | 写死 | 当前密码 | 文字 | [ChangePasswordPage.tsx:35](../../apps/web/src/pages/ChangePasswordPage.tsx#L35) |
| `ChangePasswordPage.5a432cbd` | 写死 | 临时密码 | 文字 | [ChangePasswordPage.tsx:35](../../apps/web/src/pages/ChangePasswordPage.tsx#L35) |
| `ChangePasswordPage.23369107` | 写死 | 修改密码 | 文字 | [ChangePasswordPage.tsx:36](../../apps/web/src/pages/ChangePasswordPage.tsx#L36)、124 行 |
| `ChangePasswordPage.97261bd3` | 写死 | 设置新密码 | 文字 | [ChangePasswordPage.tsx:36](../../apps/web/src/pages/ChangePasswordPage.tsx#L36) |
| `ChangePasswordPage.ea3d9298` | 写死 | 请输入{currentName} | 文字 | [ChangePasswordPage.tsx:61](../../apps/web/src/pages/ChangePasswordPage.tsx#L61) |
| `ChangePasswordPage.8b1760b0` | 写死 | 新密码已生效，临时密码已作废。 | 文字 | [ChangePasswordPage.tsx:95](../../apps/web/src/pages/ChangePasswordPage.tsx#L95) |
| `ChangePasswordPage.756397ee` | 写死 | 密码已修改。这个账号在其他设备上的登录已全部退出。 | 文字 | [ChangePasswordPage.tsx:105](../../apps/web/src/pages/ChangePasswordPage.tsx#L105) |
| `ChangePasswordPage.d568ab3e` | 写死 | {currentName}不正确，请重新输入 | 文字 | [ChangePasswordPage.tsx:113](../../apps/web/src/pages/ChangePasswordPage.tsx#L113) |
| `ChangePasswordPage.55a7c984` | 写死 | 新密码不能和{currentName}相同 | 文字 | [ChangePasswordPage.tsx:117](../../apps/web/src/pages/ChangePasswordPage.tsx#L117) |
| `ChangePasswordPage.91385633` | 写死 | 密码不符合要求，请换一个再试。 | 文字 | [ChangePasswordPage.tsx:121](../../apps/web/src/pages/ChangePasswordPage.tsx#L121) |
| `ChangePasswordPage.48e8a72f` | 写死 | 你正在使用临时密码，请先设置新密码。设置完成前不能使用其他功能。 | 文字 | [ChangePasswordPage.tsx:136](../../apps/web/src/pages/ChangePasswordPage.tsx#L136) |
| `ChangePasswordPage.15acecf7` | 写死 | 加载失败 | 文字 | [ChangePasswordPage.tsx:142](../../apps/web/src/pages/ChangePasswordPage.tsx#L142) |
| `ChangePasswordPage.0a0a162e` | 写死 | 请检查网络后重试。 | 文字 | [ChangePasswordPage.tsx:143](../../apps/web/src/pages/ChangePasswordPage.tsx#L143) |
| `ChangePasswordPage.afddec43` | 写死 | 重试 | 文字 | [ChangePasswordPage.tsx:146](../../apps/web/src/pages/ChangePasswordPage.tsx#L146) |
| `ChangePasswordPage.c3a4521a` | 写死 | 就是别人交给你的那串临时密码，区分大小写，中间的连字符也要输入。 | 文字 | [ChangePasswordPage.tsx:160](../../apps/web/src/pages/ChangePasswordPage.tsx#L160) |
| `ChangePasswordPage.b8e68a52` | 写死 | 新密码 | 文字 | [ChangePasswordPage.tsx:185](../../apps/web/src/pages/ChangePasswordPage.tsx#L185) |
| `ChangePasswordPage.c60afea4` | 写死 | 再输入一次新密码 | 文字 | [ChangePasswordPage.tsx:203](../../apps/web/src/pages/ChangePasswordPage.tsx#L203) |
| `ChangePasswordPage.cac24b49` | 写死 | 保存中… | 文字 | [ChangePasswordPage.tsx:217](../../apps/web/src/pages/ChangePasswordPage.tsx#L217) |
| `ChangePasswordPage.4cdd6bd5` | 写死 | 保存新密码 | 文字 | [ChangePasswordPage.tsx:218](../../apps/web/src/pages/ChangePasswordPage.tsx#L218) |

## 两步验证

文件：`apps/web/src/pages/SecondFactorPage.tsx`

| key | 状态 | 中文 | 类型 | 位置 |
| --- | --- | --- | --- | --- |
| `SecondFactorPage.5778c9d4` | 写死 | 两步验证 · NOZOMI 运营后台 | 浏览器标题 | [SecondFactorPage.tsx:29](../../apps/web/src/pages/SecondFactorPage.tsx#L29) |
| `SecondFactorPage.ca17cc25` | 写死 | 绑定两步验证 · NOZOMI 运营后台 | 浏览器标题 | [SecondFactorPage.tsx:29](../../apps/web/src/pages/SecondFactorPage.tsx#L29) |
| `SecondFactorPage.81888192` | 写死 | 两步验证 | 文字 | [SecondFactorPage.tsx:33](../../apps/web/src/pages/SecondFactorPage.tsx#L33) |
| `SecondFactorPage.e7ad6f4e` | 写死 | 绑定两步验证 | 文字 | [SecondFactorPage.tsx:33](../../apps/web/src/pages/SecondFactorPage.tsx#L33) |
| `SecondFactorPage.eea4133e` | 写死 | 退出登录 | 文字 | [SecondFactorPage.tsx:41](../../apps/web/src/pages/SecondFactorPage.tsx#L41) |
| `SecondFactorPage.04850cce` | 写死 | 恢复码已经用完了。 | 文字 | [SecondFactorPage.tsx:92](../../apps/web/src/pages/SecondFactorPage.tsx#L92) |
| `SecondFactorPage.74ac76ee` | 写死 | 恢复码只剩 {remaining} 个了。 | 文字 | [SecondFactorPage.tsx:92](../../apps/web/src/pages/SecondFactorPage.tsx#L92) |
| `SecondFactorPage.49eb3aa2` | 写死 | 进去以后请在右上角账号菜单的「账号安全」里重新生成一组，或者换上新手机的验证器。 | 文字 | [SecondFactorPage.tsx:93](../../apps/web/src/pages/SecondFactorPage.tsx#L93) |
| `SecondFactorPage.d1598386` | 写死 | 知道了，继续 | 文字 | [SecondFactorPage.tsx:97](../../apps/web/src/pages/SecondFactorPage.tsx#L97) |
| `SecondFactorPage.42429e3e` | 写死 | 输入你保存的恢复码中的一个。用过的恢复码就作废了。 | 文字 | [SecondFactorPage.tsx:105](../../apps/web/src/pages/SecondFactorPage.tsx#L105) |
| `SecondFactorPage.ef5fb3bf` | 写死 | 为了保护平台数据，运营后台每次登录都要输入验证器上的动态码。 | 正文 | [SecondFactorPage.tsx:105](../../apps/web/src/pages/SecondFactorPage.tsx#L105) |
| `SecondFactorPage.02e68d1e` | 写死 | 恢复码 | 文字 | [SecondFactorPage.tsx:110](../../apps/web/src/pages/SecondFactorPage.tsx#L110) |
| `SecondFactorPage.3a80ece1` | 写死 | 正在验证… | 文字 | [SecondFactorPage.tsx:125](../../apps/web/src/pages/SecondFactorPage.tsx#L125) |
| `SecondFactorPage.32aa7e92` | 写死 | 验证 | 文字 | [SecondFactorPage.tsx:126](../../apps/web/src/pages/SecondFactorPage.tsx#L126) |
| `SecondFactorPage.80e29453` | 写死 | 用验证器的动态码 | 文字 | [SecondFactorPage.tsx:140](../../apps/web/src/pages/SecondFactorPage.tsx#L140) |
| `SecondFactorPage.dc9d5570` | 写死 | 手机不在身边？用恢复码 | 文字 | [SecondFactorPage.tsx:140](../../apps/web/src/pages/SecondFactorPage.tsx#L140) |
| `SecondFactorPage.29722667` | 写死 | 恢复码也找不到了：请另一位超级管理员在「平台员工」里重置你的两步验证。 | 正文 | [SecondFactorPage.tsx:143](../../apps/web/src/pages/SecondFactorPage.tsx#L143) |
| `SecondFactorPage.71268888` | 写死 | 重试 | 文字 | [SecondFactorPage.tsx:201](../../apps/web/src/pages/SecondFactorPage.tsx#L201) |
| `SecondFactorPage.40dffa6b` | 写死 | 正在生成二维码 | 文字 | [SecondFactorPage.tsx:206](../../apps/web/src/pages/SecondFactorPage.tsx#L206) |
| `SecondFactorPage.8992c3e9` | 写死 | 运营后台必须开启两步验证：以后每次登录，除了密码，还要输入手机验证器上的 6 位动态码。只需要设置这一次。 | 正文 | [SecondFactorPage.tsx:209](../../apps/web/src/pages/SecondFactorPage.tsx#L209) |

## 找不到页面

文件：`apps/web/src/pages/NotFoundPage.tsx`

| key | 状态 | 中文 | 类型 | 位置 |
| --- | --- | --- | --- | --- |
| `NotFoundPage.c8147a8d` | 写死 | 找不到这个页面 · NOZOMI {name} | 浏览器标题 | [NotFoundPage.tsx:10](../../apps/web/src/pages/NotFoundPage.tsx#L10) |
| `NotFoundPage.3d4deec7` | 写死 | 找不到这个页面 | 名称 | [NotFoundPage.tsx:12](../../apps/web/src/pages/NotFoundPage.tsx#L12)、16 行 |
| `NotFoundPage.dd9ee831` | 写死 | 它可能已被删除，或链接有误。 | 说明 | [NotFoundPage.tsx:17](../../apps/web/src/pages/NotFoundPage.tsx#L17) |
| `NotFoundPage.e6998b59` | 写死 | 回到首页 | 按钮 | [NotFoundPage.tsx:21](../../apps/web/src/pages/NotFoundPage.tsx#L21) |

## 多个页面共用：表单字段的前端校验（validation.ts）

用在：登录和账号（两个后台共用） · 修改密码；登录和账号（两个后台共用） · 登录；登录和账号（两个后台共用） · 设置密码（接受邀请、重设密码）

文件：`apps/web/src/lib/validation.ts`

| key | 状态 | 中文 | 类型 | 位置 |
| --- | --- | --- | --- | --- |
| `validation.ec7db13f` | 写死 | 请输入邮箱 | 文字 | [validation.ts:12](../../apps/web/src/lib/validation.ts#L12) |
| `validation.f340b3c9` | 写死 | 邮箱格式不正确 | 文字 | [validation.ts:13](../../apps/web/src/lib/validation.ts#L13) |
| `validation.13852e3a` | 写死 | 请输入密码 | 文字 | [validation.ts:18](../../apps/web/src/lib/validation.ts#L18) |
| `validation.a8d5937d` | 写死 | 请输入验证码 | 文字 | [validation.ts:31](../../apps/web/src/lib/validation.ts#L31) |
| `validation.7d952e7b` | 写死 | 验证码是 6 位数字 | 文字 | [validation.ts:32](../../apps/web/src/lib/validation.ts#L32) |
| `validation.aa1153b7` | 写死 | 请输入新密码 | 文字 | [validation.ts:37](../../apps/web/src/lib/validation.ts#L37) |
| `validation.e6035bfd` | 写死 | 请再输入一次新密码 | 文字 | [validation.ts:43](../../apps/web/src/lib/validation.ts#L43) |
| `validation.ef42b5ef` | 写死 | 两次输入的密码不一致 | 文字 | [validation.ts:44](../../apps/web/src/lib/validation.ts#L44) |
| `validation.8ab07748` | 写死 | 至少 {PASSWORD\_MIN\_LENGTH} 个字符，包含小写字母、大写字母、数字、符号中的至少三类，不能包含邮箱名。 | 说明 | [validation.ts:49](../../apps/web/src/lib/validation.ts#L49) |
