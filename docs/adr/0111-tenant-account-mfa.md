# ADR 0111：供应商账号的两步验证——已填收款账户的强制、敏感操作当场验证、平台双人复核重置

- 状态：已采纳（2026-11-25，M12-02）
- 业主 2026-11-25 决定：**已填收款账户的供应商强制开启两步验证**。
- 补充 ADR 0030：平台员工两步验证的算法、存储、防重放、限速、恢复码、「待验证会话」的做法原样用到供应商账号；ADR 0030 里「租户用户不变（仍只有密码）」一句由本文取代。
- 补充 ADR 0051：「提交收款账户先重新输入当前密码」（待确认 1）由本文落实为两步验证——请求体的 `current_password` 去掉，换成 `code` / `recovery_code`。
- 补充 ADR 0013：供应商账号的「必须先修改密码」也排在两步验证之后；`/tenant/v1/auth/change-password` 的用途从 `self_service` 改成 `password_change`（和平台一样）。
- 补充 ADR 0023：双人复核新增一类 `tenant_user.mfa_reset`（`tenant.edit` 发起、`tenant.approve` 审核）。
- 补充 ADR 0010：`tenant_sessions` 对租户角色加「改」（有触发器，只放行「待验证 → 已验证」一次）；新表 `tenant_recovery_codes`（租户表，平台角色只能读和删）。
- 补充 ADR 0106：换主密钥的目标多一项 `tenant_users.totp`（用途 `tenant-totp-secret`）。
- 编号：ADR 0109、0110 被 #397、#398 占用；迁移 0700 被 #396 占用，这里用 0710。

## 背景

需求《平台运营端与渠道对接》「财务结算」写着「结算账户变更需租户管理员两步验证 + 平台审核」。M5-02 做收款账户时供应商账号还没有两步验证，先用「重新输入密码」代替（ADR 0051 待确认 1），最终交付说明把它列为「上线前要做的工程」。中文版上线前补上。

## 决定

### 和平台一样的部分（照 ADR 0030，复用同一套代码）

- TOTP（RFC 6238，HMAC-SHA1、30 秒、6 位、前后各容忍一个时间窗）、防重放（账号上记上次接受的时间窗，带条件的 `update` 写回）、绑定要确认（15 分钟）、恢复码（10 个，只显示一次，库里只存 SHA-256）、换手机（要先输现在的动态码或恢复码，确认后其他会话全部失效），纯函数都在 `packages/domain`（`totp.ts`、`second-factor.ts`）。
- 密钥用 `SecretBox` 加密存在 `tenant_users.totp_secret`：用途 `tenant-totp-secret`（和平台的 `platform-totp-secret` 派生出的子密钥互不相通），附加数据是「租户编号:用户编号」，密文搬到别人的行里解不开。原文只在「开始绑定」那一次应答里出现；审计、日志、其他应答里都没有（`tenant-mfa.itest.ts` 核对）。
- 限速：单独一组计数 `tenant-mfa`（同一邮箱 + 地址 15 分钟 5 次、同一邮箱 20 次、同一地址按配置），输入动态码、绑定确认、换手机、重新生成恢复码、敏感操作的验证、关闭都算在这一组里。失败写审计 `mfa_failed`。
- 「待验证」的会话：要做两步验证的会话（见下）在完成前 15 分钟过期，只能用 `auth/me`、`auth/logout`（`self_service`）和两步验证本身（`second_factor`）；其余 403 `MFA_REQUIRED`（`details.status` 是 `enrollment_required` 或 `verify_required`）。完成后同一个令牌恢复正常，会话延长到登录起 8 小时。数据库触发器 `tenant_sessions_verify_only` 和平台的一样兜底。判断在 `authenticateTenant` 里统一做，新接口不用做任何事就默认被拦（`password-change-required.itest.ts` 遍历全部路由核对）。
- 租户编号只来自令牌：所有新接口都没有租户参数；读写在令牌所属租户的事务里（行级安全生效）。

### 强制范围：怎么判断「已填收款账户」

- 这家供应商有一条**待审核或在用**的收款账户（`payout_accounts.status in ('pending', 'active')`，domain 的 `MFA_ENFORCING_PAYOUT_STATUSES`）就算已填；撤回、被驳回的不算；被替换的旧账户总伴着一个在用的新账户。
- 提交就进入强制，不等平台批准：提交本身已经要求提交人开启两步验证，后面的同事登录就要绑定。
- 每个已登录请求在查会话的同一条查询里带出这个判断（`findTenantSessionAuth`），不缓存：提交的那一刻起，这家其他账号**已经开着的会话**下一个请求就被拦着先去绑定。
- 会话的状态（domain `tenantSecondFactorState`）：
  | 账号 | 供应商强制 | 状态 | 能做什么 |
  | --- | --- | --- | --- |
  | 绑定过 | 不论 | 登录后 `verify_required`，输入动态码后 `verified` | 绑定过的每次登录都要第二步 |
  | 没绑定 | 是 | `enrollment_required` | 只能查看自己、退出、绑定 |
  | 没绑定 | 否 | `not_enrolled` | 照常可用（可选开启） |
- 不强制的供应商：账号可以自己在「账号安全」里开启；开启后也可以自己关闭（要输一次动态码，审计 `mfa_disable`）。强制的供应商不能关（409 `MFA_REQUIRED_BY_TENANT`），只能换手机。

### 敏感操作：当场输入一次动态码

只看「这次登录完成过两步验证」不够（离开时没锁屏的电脑），所以这几件事每次都要当场输一次动态码或恢复码（`consumeTenantStepUp`，domain `tenantStepUp`）：

| 操作 | 绑定过的 | 没绑定的 |
| --- | --- | --- |
| 提交 / 修改收款账户（`POST /tenant/v1/payout-accounts`；修改就是提交新的一条） | 输入一次动态码（400 `MFA_CODE_REQUIRED` / `MFA_CODE_INVALID` / `MFA_CODE_REUSED`） | 403 `MFA_ENROLLMENT_REQUIRED`，先去绑定 |
| 改密码（`POST /tenant/v1/auth/change-password`） | 当前密码 + 一次动态码 | 供应商强制时：会话本来就被拦着先绑定；不强制时：仍只核对当前密码 |
| 改登录邮箱 | 现在没有这个功能（供应商账号的邮箱由平台建账号时定，供应商和平台都改不了）。以后加的时候照上面「提交收款账户」一行做（`consumeTenantStepUp` 加一种操作），在这里补一行 | — |

- 动态码在其余校验之后才核对、才用掉：收款账户的字段写错了，不会白白用掉一个动态码；动态码核对通过后别的地方再失败（如同币种已有待审核），这个时间窗的码也不能再用（等下一个，最多 30 秒）。
- **为什么不强制的供应商改密码不要求先绑定**：那样「可选开启」的供应商改个密码也被逼着绑定，等于对所有供应商强制，和业主的决定不符。已经绑定的照样要输动态码。

### 平台的重置：双人复核

- 运营后台供应商详情多一块「账号与两步验证」（`GET /platform/v1/tenants/{id}/accounts`，`tenant.read`）：每个账号的姓名、邮箱、角色、状态、是否开启、开启时间、剩几个恢复码，以及这家是否强制。没有密钥、恢复码。
- 手机和恢复码都丢了：供应商联系平台，平台核对身份后在这里点「重置两步验证」（`POST /platform/v1/tenants/{id}/accounts/{userId}/mfa-reset`，`tenant.edit`），发起复核 `tenant_user.mfa_reset`；另一位有 `tenant.approve` 的同事在「待审核」里批准（发起人不能批准自己发起的，复核机制保证）。
- 批准后：密钥、待确认的密钥、恢复码清掉；`tenant_users.mfa_reset_at` 记下批准时间，**这之前建的会话全部失效**；审计 `mfa_reset`（带这家的租户编号、复核编号、发起人）。下次登录：供应商强制的重新绑定；不强制的直接可用（可再自己开启）。
- 为什么要两个人：给供应商管理员发密码重置链接是单人就能做的（ADR 0008），再加上单人重置两步验证 = 接管这个账号，而这个账号能改收款账户。和平台员工的 `staff.mfa_reset` 同一理由。
- 为什么用 `mfa_reset_at` 而不是删会话：平台角色碰不到租户会话表（ADR 0010 的刻意设计），批准又在平台事务里做；用一列时间让旧会话在同一个事务里失效，不放宽会话表的授权。失效的会话等它自己过期（最长 8 小时）或下次登录时被清掉。
- 对方还没绑定时 409 `MFA_NOT_ENROLLED`；发起之后对方自己关掉了，批准时同样 409（复核留在待审核，驳回即可）。
- 供应商自己的管理员不能重置同事的两步验证：重置等于能接管同事的账号；本期只有平台能做（和「平台给供应商管理员发重置链接」是同一个口子）。

### 上线时已有的供应商（不写数据）

- 迁移只加结构：已有账号都是「没绑定」。**已经填了收款账户（待审核或在用）的供应商**，它所有账号在上线后的下一个请求起（已登录的也一样）被要求先绑定：扫码 → 输一次动态码 → 保存恢复码，然后照常使用。绑定只需要能登录，不会把谁锁在门外。
- 还没填收款账户的供应商不受影响；以后提交收款账户时，提交的人要先开启两步验证。
- 没配置 `DATA_ENCRYPTION_KEY` 时绑定、验证都返回 503 `MFA_ENCRYPTION_NOT_CONFIGURED`——收款账户本来就要求它（ADR 0051），强制的供应商一定是配置过的环境。

### 接口

- `/tenant/v1/auth/login`、`auth/email-code/verify` 的应答多 `second_factor.status`（`verify_required` / `enrollment_required` / `not_enrolled`）；`auth/me` 多 `second_factor`（`status`、`enrolled`、`enabled_at`、`required`、`recovery_codes_remaining`）。
- 新接口：`POST /tenant/v1/auth/mfa/verify`、`auth/mfa/enrollment`、`auth/mfa/enrollment/confirm`、`auth/mfa/recovery-codes`、`auth/mfa/disable`；运营后台 `GET /platform/v1/tenants/{id}/accounts`、`POST /platform/v1/tenants/{id}/accounts/{userId}/mfa-reset`。
- 规则 4：这些应答都不涉及价格。

### 前端

- 供应商后台：登录第二步和运营后台共用 `SecondFactorPage`（按后台取接口和文案）；右上角账号菜单多「账号安全」（`/account/security`：开启、换手机、重新生成恢复码、不强制时关闭）；提交收款账户的对话框把「当前登录密码」换成动态码（没开启的显示「先去开启两步验证」）；改密码页对开启了的账号多一格动态码。
- 运营后台：供应商详情的「账号与两步验证」、重置对话框；「待审核」认得新的复核类别。
- 新文案都在 `apps/web/src/lib/mfa-texts.ts`（文案表）。

## 已知限制

- 和平台一样：第一次绑定之前谁先拿到密码谁先绑定（ADR 0030「已知限制」）；被抢先绑定的人找平台重置。
- 强制只看收款账户。以后如果有别的触发条件（如开通 API 对接），在 domain 的判断里加。
- 改登录邮箱的功能现在不存在，见上表。

## 测试

- 单元：`packages/domain/src/tenant-second-factor.test.ts`（状态表、放行表、强制判断、敏感操作）。
- 集成（真实 PostgreSQL）：`tenant-mfa.itest.ts`（可选开启、第二步、防重放、恢复码、关闭、强制拦截已开着的会话、敏感操作要动态码、平台查看与双人复核重置和审计、密钥加密与不外泄、会话触发器、租户隔离）；`tenant-isolation.itest.ts` 新增两步验证的跨租户用例；`bank-files*.itest.ts` 改为用动态码提交；`schema-structure`、`rls`、`password-change-*`、`platform-admin` 登记新接口和新表。
- 组件、端到端：见 PR。
