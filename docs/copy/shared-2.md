# 前端公共组件和共用文案（第 2 / 2 份）

由 `pnpm copy:export` 从代码生成，不要手改。本区域共 2323 条：写死 1360 条，已走 key 963 条。列的意思见 [README](README.md)。

本区域分 2 份：[第 1 份](shared.md) · 第 2 份

## 页面

- [运营审核 no-show 时看的证据（no-show-evidence.ts）](#运营审核-no-show-时看的证据no-show-evidencets)（38 条）
- [通知中心页面上的显示（notification-display.ts）](#通知中心页面上的显示notification-displayts)（1 条）
- [供应商入驻（onboarding-display.ts）](#供应商入驻onboarding-displayts)（97 条）
- [订单详情「行程」卡片里的区域价说明（order-area-price-display.ts）](#订单详情行程卡片里的区域价说明order-area-price-displayts)（18 条）
- [订单中心（order-center-display.ts）](#订单中心order-center-displayts)（53 条）
- [官网订单页（order-display-texts.ts）](#官网订单页order-display-textsts)（88 条）
- [取消、改单、事后加收、取消政策在页面上的说法（order-money-display.ts）](#取消改单事后加收取消政策在页面上的说法order-money-displayts)（64 条）
- [付款组件的接入点（payment-driver.ts）](#付款组件的接入点payment-driverts)（4 条）
- [Stripe 付款出错时给客人看的话（payment-error-texts.ts）](#stripe-付款出错时给客人看的话payment-error-textsts)（19 条）
- [运营后台「供应商、平台员工」各页面共用的文字和校验（platform-display.ts）](#运营后台供应商平台员工各页面共用的文字和校验platform-displayts)（78 条）
- [两个后台（portal.ts）](#两个后台portalts)（4 条）
- [价格日历的月份、格子和选日期（price-calendar.ts）](#价格日历的月份格子和选日期price-calendarts)（7 条）
- [「价格规则」页签的表格模型（price-form.ts）](#价格规则页签的表格模型price-formts)（69 条）
- [后台（pricing-basis-display.ts）](#后台pricing-basis-displayts)（9 条）
- [商品在界面上怎么写（product-display.ts）](#商品在界面上怎么写product-displayts)（68 条）
- [商品各页面共用的出错文字（product-failure.ts）](#商品各页面共用的出错文字product-failurets)（5 条）
- [企业信息和资料修改申请（profile-display.ts）](#企业信息和资料修改申请profile-displayts)（17 条）
- [救援改派与违约金在页面上的说法（rescue-display.ts）](#救援改派与违约金在页面上的说法rescue-displayts)（31 条）
- [点对点「线路价」（route-prices.ts）](#点对点线路价route-pricests)（29 条）
- [运营后台「常用线路」（route-template-texts.ts）](#运营后台常用线路route-template-textsts)（147 条）
- [② 服务规则的表单模型（service-rules-form.ts）](#②-服务规则的表单模型service-rules-formts)（48 条）
- [Stripe.js 的加载和本站用到的那一小部分类型（stripe-js.ts）](#stripejs-的加载和本站用到的那一小部分类型stripe-jsts)（1 条）
- [供应商后台的界面文字（tenant-console-texts.ts）](#供应商后台的界面文字tenant-console-textsts)（79 条）
- [时刻、日期的输入整理和「读回来的话」（time-input.ts）](#时刻日期的输入整理和读回来的话time-inputts)（12 条）
- [配色切换（palette-texts.ts）](#配色切换palette-textsts)（6 条）
- [主题（theme.ts）](#主题themets)（3 条）

## 运营审核 no-show 时看的证据（no-show-evidence.ts）

用在：供应商后台 · 订单（列表、详情）；运营后台 · 工单详情；运营后台 · 订单（列表、详情）

文件：`apps/web/src/lib/no-show-evidence.ts`

| key | 状态 | 中文 | 类型 | 位置 |
| --- | --- | --- | --- | --- |
| `no-show-evidence.505f256b` | 写死 | ？没有核对记录 | 文字 | [no-show-evidence.ts:32](../../apps/web/src/lib/no-show-evidence.ts#L32) |
| `no-show-evidence.6e02be68` | 写死 | ✗ 不满足 | 提示 | [no-show-evidence.ts:32](../../apps/web/src/lib/no-show-evidence.ts#L32) |
| `no-show-evidence.97ac5fe0` | 写死 | ✓ 满足 | 文字 | [no-show-evidence.ts:32](../../apps/web/src/lib/no-show-evidence.ts#L32) |
| `no-show-evidence.0d8c3337` | 写死 | 审核通过 | 文字 | [no-show-evidence.ts:33](../../apps/web/src/lib/no-show-evidence.ts#L33) |
| `no-show-evidence.78bd53c6` | 写死 | 审核驳回 | 文字 | [no-show-evidence.ts:33](../../apps/web/src/lib/no-show-evidence.ts#L33) |
| `no-show-evidence.aeacdc89` | 写死 | 等平台审核 | 文字 | [no-show-evidence.ts:33](../../apps/web/src/lib/no-show-evidence.ts#L33) |
| `no-show-evidence.orderFileKind.guestReceipt` | 已走 key | 客人的交通费收据 | 文字 | [no-show-evidence.ts:36](../../apps/web/src/lib/no-show-evidence.ts#L36) |
| `no-show-evidence.0f10e46d` | 写死 | 票据 | 文字 | [no-show-evidence.ts:38](../../apps/web/src/lib/no-show-evidence.ts#L38) |
| `no-show-evidence.25d272e2` | 写死 | 举牌照片 | 文字 | [no-show-evidence.ts:38](../../apps/web/src/lib/no-show-evidence.ts#L38) |
| `no-show-evidence.6c198a43` | 写死 | 联系截图 | 文字 | [no-show-evidence.ts:38](../../apps/web/src/lib/no-show-evidence.ts#L38) |
| `no-show-evidence.e4276d38` | 写死 | 到达屏 | 文字 | [no-show-evidence.ts:38](../../apps/web/src/lib/no-show-evidence.ts#L38) |
| `no-show-evidence.0e5ce924` | 写死 | {…} 到 {…} | 文字 | [no-show-evidence.ts:47](../../apps/web/src/lib/no-show-evidence.ts#L47) |
| `no-show-evidence.dd581bca` | 写死 | {…} 起，不限时长 | 文字 | [no-show-evidence.ts:47](../../apps/web/src/lib/no-show-evidence.ts#L47) |
| `no-show-evidence.4e618aac` | 写死 | {…}（提交时） | 文字 | [no-show-evidence.ts:65](../../apps/web/src/lib/no-show-evidence.ts#L65) |
| `no-show-evidence.0698c638` | 写死 | 按用车时间算 | 文字 | [no-show-evidence.ts:66](../../apps/web/src/lib/no-show-evidence.ts#L66) |
| `no-show-evidence.a3aac255` | 写死 | 按现在的落地时间算 | 文字 | [no-show-evidence.ts:66](../../apps/web/src/lib/no-show-evidence.ts#L66) |
| `no-show-evidence.8014b628` | 写死 | 提交之后落地时间变了，现在的免费等待是 {…}。5 项核对结果是按提交那一刻算的，判定时请留意。 | 说明 | [no-show-evidence.ts:75](../../apps/web/src/lib/no-show-evidence.ts#L75) |
| `no-show-evidence.d0856754` | 写死 | 司机没有点「已到达」 | 文字 | [no-show-evidence.ts:84](../../apps/web/src/lib/no-show-evidence.ts#L84) |
| `no-show-evidence.a082a450` | 写死 | 平台代传，没有定位 | 文字 | [no-show-evidence.ts:86](../../apps/web/src/lib/no-show-evidence.ts#L86) |
| `no-show-evidence.c8efa057` | 写死 | 没有定位 | 文字 | [no-show-evidence.ts:86](../../apps/web/src/lib/no-show-evidence.ts#L86) |
| `no-show-evidence.5889ee8f` | 写死 | {at}，距上车点 {arrival\_distance\_m} 米{…} | 文字 | [no-show-evidence.ts:87](../../apps/web/src/lib/no-show-evidence.ts#L87) |
| `no-show-evidence.c4dd7342` | 写死 | （超过 {maxArrivalDistanceMeters} 米） | 文字 | [no-show-evidence.ts:87](../../apps/web/src/lib/no-show-evidence.ts#L87) |
| `no-show-evidence.4c1d41ef` | 写死 | 这一单不是接机，不记落地时间 | 文字 | [no-show-evidence.ts:92](../../apps/web/src/lib/no-show-evidence.ts#L92) |
| `no-show-evidence.ed2b7eab` | 写死 | {…}（客人和司机都没有报，按计划到达时间算） | 文字 | [no-show-evidence.ts:93](../../apps/web/src/lib/no-show-evidence.ts#L93) |
| `no-show-evidence.82602fb1` | 写死 | ；客人和司机报的不一致，取较晚的 | 文字 | [no-show-evidence.ts:94](../../apps/web/src/lib/no-show-evidence.ts#L94) |
| `no-show-evidence.d75c6b52` | 写死 | {…}（来源：{…}）{…} | 文字 | [no-show-evidence.ts:94](../../apps/web/src/lib/no-show-evidence.ts#L94) |
| `no-show-evidence.0fe8c411` | 写死 | 到达：{…}；免费等待 {…} 开始 | 文字 | [no-show-evidence.ts:112](../../apps/web/src/lib/no-show-evidence.ts#L112) |
| `no-show-evidence.405fdedf` | 写死 | 共 {total} 次，免费等待内 {within} 次（至少要 {minContactAttempts} 次） | 文字 | [no-show-evidence.ts:115](../../apps/web/src/lib/no-show-evidence.ts#L115) |
| `no-show-evidence.41c4f224` | 写死 | 没有联系记录 | 文字 | [no-show-evidence.ts:115](../../apps/web/src/lib/no-show-evidence.ts#L115) |
| `no-show-evidence.9289afc4` | 写死 | {length} 张，最新一张的系统时间 {…} | 文字 | [no-show-evidence.ts:120](../../apps/web/src/lib/no-show-evidence.ts#L120) |
| `no-show-evidence.fc511ffe` | 写死 | 没有举牌照片 | 文字 | [no-show-evidence.ts:120](../../apps/web/src/lib/no-show-evidence.ts#L120) |
| `no-show-evidence.4198e577` | 写死 | 司机没有点「申请离开」 | 文字 | [no-show-evidence.ts:124](../../apps/web/src/lib/no-show-evidence.ts#L124) |
| `no-show-evidence.d817c408` | 写死 | 申请离开 {…}，{leaveConsentMinutes} 分钟后（{…}）没人反对视为同意 | 文字 | [no-show-evidence.ts:125](../../apps/web/src/lib/no-show-evidence.ts#L125) |
| `no-show-evidence.363e2328` | 写死 | 还没有提交，期限 {due} | 文字 | [no-show-evidence.ts:129](../../apps/web/src/lib/no-show-evidence.ts#L129) |
| `no-show-evidence.798aeafe` | 写死 | 提交 {…}，期限 {due} | 文字 | [no-show-evidence.ts:129](../../apps/web/src/lib/no-show-evidence.ts#L129) |
| `no-show-evidence.3ed4e3c4` | 写死 | （不在免费等待内） | 文字 | [no-show-evidence.ts:149](../../apps/web/src/lib/no-show-evidence.ts#L149) |
| `no-show-evidence.4017873f` | 写死 | 即时通讯 | 文字 | [no-show-evidence.ts:149](../../apps/web/src/lib/no-show-evidence.ts#L149) |
| `no-show-evidence.6813e606` | 写死 | 打电话 | 文字 | [no-show-evidence.ts:149](../../apps/web/src/lib/no-show-evidence.ts#L149) |

## 通知中心页面上的显示（notification-display.ts）

用在：供应商后台 · 订单（列表、详情）；供应商后台 · 通知（运营后台的通知中心、通知模板也在这里）；运营后台 · 订单（列表、详情）

文件：`apps/web/src/lib/notification-display.ts`

| key | 状态 | 中文 | 类型 | 位置 |
| --- | --- | --- | --- | --- |
| `notification-display.notificationLocale` | 已走 key | 简体中文 | 文字 | [notification-display.ts:50](../../apps/web/src/lib/notification-display.ts#L50) |

## 供应商入驻（onboarding-display.ts）

用在：供应商后台 · Webhook 设置（运营后台的推送记录也在这里）；供应商后台 · 价格规则总览；供应商后台 · 企业信息；供应商后台 · 公司；供应商后台 · 区域列表；供应商后台 · 区域地图（运营后台也用）；供应商后台 · 区域编辑；供应商后台 · 司机和车辆；供应商后台 · 商品列表；供应商后台 · 商品编辑；供应商后台 · 工单；供应商后台 · 收款账户；供应商后台 · 救援单和扣款；供应商后台 · 服务表现；供应商后台 · 订单（列表、详情）；供应商后台 · 账单；供应商后台 · 通知（运营后台的通知中心、通知模板也在这里）；供应商后台 · 首页；司机页 · 司机任务页；官网（客人预订） · 多日行程报价页（/book/trip）；官网（客人预订） · 官网外框（页头、页脚、出错页）；官网（客人预订） · 旧预订地址跳转；官网（客人预订） · 法律文案（特定商取引法に基づく表記、キャンセルポリシー、プライバシーポリシー）；官网（客人预订） · 订单页（查订单、管理订单）；官网（客人预订） · 预订页（/book）；嵌入预订（合作网站上的组件和嵌入页） · 嵌入预订页（合作网站里的预订页）；登录和账号（两个后台共用） · 修改密码；登录和账号（两个后台共用） · 找不到页面；运营后台 · 主数据 · 地点；运营后台 · 主数据 · 城市；运营后台 · 主数据 · 车型组和附加服务；运营后台 · 主数据列表（城市、地点、车型组、附加服务）；运营后台 · 主数据编辑（共用表单）；运营后台 · 人工报价；运营后台 · 供应商（列表、新建、详情）；运营后台 · 共享区域去重；运营后台 · 取消政策；运营后台 · 商品（只读查看）；运营后台 · 处理导入的机场；运营后台 · 官网设置；运营后台 · 嵌入组件；运营后台 · 工单详情；运营后台 · 工单（列表、新建）；运营后台 · 常用线路（列表、新建、详情）；运营后台 · 平台员工；运营后台 · 异常队列；运营后台 · 待审核；运营后台 · 报价试算；运营后台 · 收款账户审核和银行文件；运营后台 · 救援；运营后台 · 未覆盖需求；运营后台 · 汇率；运营后台 · 渠道；运营后台 · 系统设置（审计日志、系统状态）；运营后台 · 订单（列表、详情）；运营后台 · 财务结算（账单、付款批次）；运营后台 · 账号安全和角色；运营后台 · 资质审核；运营后台 · 赔付表；运营后台 · 首页

文件：`apps/web/src/lib/onboarding-display.ts`

| key | 状态 | 中文 | 类型 | 位置 |
| --- | --- | --- | --- | --- |
| `onboarding-display.5b36d6f5` | 写死 | 申请中 | 文字 | [onboarding-display.ts:11](../../apps/web/src/lib/onboarding-display.ts#L11) |
| `onboarding-display.9813f8b5` | 写死 | 审核中 | 文字 | [onboarding-display.ts:12](../../apps/web/src/lib/onboarding-display.ts#L12)、154、182 行 |
| `onboarding-display.3fb17163` | 写死 | 已签约 | 文字 | [onboarding-display.ts:13](../../apps/web/src/lib/onboarding-display.ts#L13) |
| `onboarding-display.de38d56d` | 写死 | 试运营 | 文字 | [onboarding-display.ts:14](../../apps/web/src/lib/onboarding-display.ts#L14) |
| `onboarding-display.d35ccea7` | 写死 | 正常 | 文字 | [onboarding-display.ts:15](../../apps/web/src/lib/onboarding-display.ts#L15) |
| `onboarding-display.29834ae8` | 写死 | 已暂停 | 文字 | [onboarding-display.ts:16](../../apps/web/src/lib/onboarding-display.ts#L16) |
| `onboarding-display.f09f3366` | 写死 | 已清退 | 文字 | [onboarding-display.ts:17](../../apps/web/src/lib/onboarding-display.ts#L17) |
| `onboarding-display.6d98d040` | 写死 | 填企业信息、上传资质，交齐后提交审核。 | 文字 | [onboarding-display.ts:48](../../apps/web/src/lib/onboarding-display.ts#L48) |
| `onboarding-display.7bce0098` | 写死 | 资质正在审核。审核通过、合同生效后签约。 | 文字 | [onboarding-display.ts:49](../../apps/web/src/lib/onboarding-display.ts#L49) |
| `onboarding-display.afdc19d4` | 写死 | 可以建区域和商品，还不能上架。完成测试单后开始试运营。 | 文字 | [onboarding-display.ts:50](../../apps/web/src/lib/onboarding-display.ts#L50) |
| `onboarding-display.68796df7` | 写死 | 可以上架、参与比价，每天最多接 10 单。满 30 天、完成 20 单且没有重大投诉后自动转正式。 | 文字 | [onboarding-display.ts:51](../../apps/web/src/lib/onboarding-display.ts#L51) |
| `onboarding-display.3263b647` | 写死 | 正常参与比价，没有每日订单上限。 | 文字 | [onboarding-display.ts:52](../../apps/web/src/lib/onboarding-display.ts#L52) |
| `onboarding-display.60a391ee` | 写死 | 商品不参与比价、不能接新订单；已经接下的订单照常履约。 | 文字 | [onboarding-display.ts:53](../../apps/web/src/lib/onboarding-display.ts#L53) |
| `onboarding-display.f81731af` | 写死 | 只能查看历史，不能再修改。 | 文字 | [onboarding-display.ts:54](../../apps/web/src/lib/onboarding-display.ts#L54) |
| `onboarding-display.33be6af0` | 写死 | 测试供应商只用于验收：可以建区域和商品，不上架、不参与比价，停在已签约。 | 说明 | [onboarding-display.ts:58](../../apps/web/src/lib/onboarding-display.ts#L58) |
| `onboarding-display.b4d707d6` | 写死 | 有资质已到期，请重新上传已到期的资质。审核通过、合同生效后签约。 | 说明 | [onboarding-display.ts:74](../../apps/web/src/lib/onboarding-display.ts#L74) |
| `onboarding-display.b4d8ca07` | 写死 | 有资质已到期，需要供应商重新上传，审核通过、合同生效后签约。 | 说明 | [onboarding-display.ts:74](../../apps/web/src/lib/onboarding-display.ts#L74) |
| `onboarding-display.4bccd583` | 写死 | 有资质被驳回或要求补充，请按平台的意见重新提交。 | 说明 | [onboarding-display.ts:75](../../apps/web/src/lib/onboarding-display.ts#L75) |
| `onboarding-display.ddd7f7f5` | 写死 | 有资质被驳回或要求补充，需要供应商重新提交。 | 说明 | [onboarding-display.ts:75](../../apps/web/src/lib/onboarding-display.ts#L75) |
| `onboarding-display.11d4a7be` | 写死 | 资质正在审核（合同已生效）。审核通过后签约。 | 说明 | [onboarding-display.ts:79](../../apps/web/src/lib/onboarding-display.ts#L79) |
| `onboarding-display.2e5b9087` | 写死 | 资质已全部审核通过。等合同生效后签约。 | 说明 | [onboarding-display.ts:80](../../apps/web/src/lib/onboarding-display.ts#L80) |
| `onboarding-display.fa997d3e` | 写死 | 资质已全部审核通过。合同生效后可以签约。 | 说明 | [onboarding-display.ts:80](../../apps/web/src/lib/onboarding-display.ts#L80) |
| `onboarding-display.79a3c565` | 写死 | 资质已全部审核通过、合同已生效，可以签约。 | 说明 | [onboarding-display.ts:81](../../apps/web/src/lib/onboarding-display.ts#L81) |
| `onboarding-display.9afbcace` | 写死 | 资质已全部审核通过、合同已生效，等平台签约。 | 说明 | [onboarding-display.ts:81](../../apps/web/src/lib/onboarding-display.ts#L81) |
| `onboarding-display.9a1a694a` | 写死 | 人工暂停 | 文字 | [onboarding-display.ts:97](../../apps/web/src/lib/onboarding-display.ts#L97) |
| `onboarding-display.495b342a` | 写死 | 必交资质已到期 | 文字 | [onboarding-display.ts:98](../../apps/web/src/lib/onboarding-display.ts#L98) |
| `onboarding-display.2ecc222b` | 写死 | 履约评分低于 3.50 | 文字 | [onboarding-display.ts:99](../../apps/web/src/lib/onboarding-display.ts#L99) |
| `onboarding-display.f9e7cdc7` | 写死 | 近 30 天司机未到 3 次 | 文字 | [onboarding-display.ts:100](../../apps/web/src/lib/onboarding-display.ts#L100) |
| `onboarding-display.7a5e0002` | 写死 | 履约评分低于 4.00 | 文字 | [onboarding-display.ts:104](../../apps/web/src/lib/onboarding-display.ts#L104) |
| `onboarding-display.1262bd11` | 写死 | 近 30 天司机未到 2 次 | 文字 | [onboarding-display.ts:105](../../apps/web/src/lib/onboarding-display.ts#L105) |
| `onboarding-display.d6ac239a` | 写死 | 未提交 | 名称 | [onboarding-display.ts:153](../../apps/web/src/lib/onboarding-display.ts#L153) |
| `onboarding-display.58355f8e` | 写死 | 已驳回 | 名称 | [onboarding-display.ts:155](../../apps/web/src/lib/onboarding-display.ts#L155)、184 行 |
| `onboarding-display.961c93b5` | 写死 | 要求补充 | 名称 | [onboarding-display.ts:156](../../apps/web/src/lib/onboarding-display.ts#L156)、185 行 |
| `onboarding-display.6b605d50` | 写死 | 已通过 | 名称 | [onboarding-display.ts:157](../../apps/web/src/lib/onboarding-display.ts#L157)、183 行 |
| `onboarding-display.6c7cc3a4` | 写死 | 快到期 | 名称 | [onboarding-display.ts:158](../../apps/web/src/lib/onboarding-display.ts#L158) |
| `onboarding-display.fbc8dea8` | 写死 | 已到期 | 名称 | [onboarding-display.ts:159](../../apps/web/src/lib/onboarding-display.ts#L159) |
| `onboarding-display.d61f7bb6` | 写死 | {pending}（审核中） | 文字 | [onboarding-display.ts:174](../../apps/web/src/lib/onboarding-display.ts#L174) |
| `onboarding-display.c4308415` | 写死 | 无到期日 | 文字 | [onboarding-display.ts:175](../../apps/web/src/lib/onboarding-display.ts#L175) |
| `onboarding-display.3487b1d9` | 写死 | （还有 {days\_left} 天） | 文字 | [onboarding-display.ts:177](../../apps/web/src/lib/onboarding-display.ts#L177) |
| `onboarding-display.4cfce67e` | 写死 | {current}；新的一份 {pending}（审核中） | 文字 | [onboarding-display.ts:178](../../apps/web/src/lib/onboarding-display.ts#L178) |
| `onboarding-display.f47fbb31` | 写死 | 已被新证件取代 | 名称 | [onboarding-display.ts:186](../../apps/web/src/lib/onboarding-display.ts#L186) |
| `onboarding-display.6bf163c2` | 写死 | 提交审核 | 按钮 | [onboarding-display.ts:190](../../apps/web/src/lib/onboarding-display.ts#L190) |
| `onboarding-display.ce9fde3d` | 写死 | 退回补充 | 文字 | [onboarding-display.ts:191](../../apps/web/src/lib/onboarding-display.ts#L191) |
| `onboarding-display.bb4c8ab0` | 写死 | 签约 | 文字 | [onboarding-display.ts:192](../../apps/web/src/lib/onboarding-display.ts#L192) |
| `onboarding-display.eeefbca5` | 写死 | 开始试运营 | 文字 | [onboarding-display.ts:193](../../apps/web/src/lib/onboarding-display.ts#L193) |
| `onboarding-display.a16db382` | 写死 | 转为正式 | 文字 | [onboarding-display.ts:194](../../apps/web/src/lib/onboarding-display.ts#L194) |
| `onboarding-display.3f6c1a85` | 写死 | 暂停 | 文字 | [onboarding-display.ts:195](../../apps/web/src/lib/onboarding-display.ts#L195) |
| `onboarding-display.928d2aa4` | 写死 | 恢复 | 文字 | [onboarding-display.ts:196](../../apps/web/src/lib/onboarding-display.ts#L196) |
| `onboarding-display.41c47b7d` | 写死 | 清退 | 文字 | [onboarding-display.ts:197](../../apps/web/src/lib/onboarding-display.ts#L197) |
| `onboarding-display.e284d13f` | 写死 | 观察期变化 | 文字 | [onboarding-display.ts:198](../../apps/web/src/lib/onboarding-display.ts#L198) |
| `onboarding-display.fe16ffe3` | 写死 | 供应商 | 文字 | [onboarding-display.ts:220](../../apps/web/src/lib/onboarding-display.ts#L220) |
| `onboarding-display.dc59b8b7` | 写死 | 平台 | 文字 | [onboarding-display.ts:221](../../apps/web/src/lib/onboarding-display.ts#L221) |
| `onboarding-display.2ddb4b72` | 写死 | 系统（每日检查） | 文字 | [onboarding-display.ts:222](../../apps/web/src/lib/onboarding-display.ts#L222) |
| `onboarding-display.83a1fbff` | 写死 | 暂停原因：{…} | 文字 | [onboarding-display.ts:242](../../apps/web/src/lib/onboarding-display.ts#L242) |
| `onboarding-display.2d858bd6` | 写死 | 消除：{…} | 文字 | [onboarding-display.ts:243](../../apps/web/src/lib/onboarding-display.ts#L243) |
| `onboarding-display.a3a093bd` | 写死 | 进入观察期：{…} | 文字 | [onboarding-display.ts:244](../../apps/web/src/lib/onboarding-display.ts#L244) |
| `onboarding-display.2f1bb423` | 写死 | 退出观察期 | 文字 | [onboarding-display.ts:245](../../apps/web/src/lib/onboarding-display.ts#L245) |
| `onboarding-display.88112577` | 写死 | 观察原因：{…} | 文字 | [onboarding-display.ts:246](../../apps/web/src/lib/onboarding-display.ts#L246) |
| `onboarding-display.53dd7474` | 写死 | 还没有提交 | 文字 | [onboarding-display.ts:251](../../apps/web/src/lib/onboarding-display.ts#L251) |
| `onboarding-display.30cff10e` | 写死 | 被驳回或要求补充，要重新提交一份 | 文字 | [onboarding-display.ts:252](../../apps/web/src/lib/onboarding-display.ts#L252) |
| `onboarding-display.c841f98f` | 写死 | 已到期，要换一份在有效期内的 | 文字 | [onboarding-display.ts:253](../../apps/web/src/lib/onboarding-display.ts#L253) |
| `onboarding-display.25ba19c4` | 写死 | 还没有审核通过 | 文字 | [onboarding-display.ts:254](../../apps/web/src/lib/onboarding-display.ts#L254) |
| `onboarding-display.5cb6c59d` | 写死 | 还没有已生效的合同 | 文字 | [onboarding-display.ts:255](../../apps/web/src/lib/onboarding-display.ts#L255) |
| `onboarding-display.4086499d` | 写死 | 还没有通过上架校验的商品 | 文字 | [onboarding-display.ts:256](../../apps/web/src/lib/onboarding-display.ts#L256) |
| `onboarding-display.1a996f10` | 写死 | 必交资质不全或已到期 | 提示 | [onboarding-display.ts:257](../../apps/web/src/lib/onboarding-display.ts#L257) |
| `onboarding-display.c0a7cca5` | 写死 | 必填 | 提示 | [onboarding-display.ts:258](../../apps/web/src/lib/onboarding-display.ts#L258) |
| `onboarding-display.e14a8d59` | 写死 | 所在国家 | 文字 | [onboarding-display.ts:262](../../apps/web/src/lib/onboarding-display.ts#L262) |
| `onboarding-display.d82ccedd` | 写死 | 法定名称 | 名称 | [onboarding-display.ts:263](../../apps/web/src/lib/onboarding-display.ts#L263) |
| `onboarding-display.1c59c290` | 写死 | 登记号 | 文字 | [onboarding-display.ts:264](../../apps/web/src/lib/onboarding-display.ts#L264) |
| `onboarding-display.fedd06ae` | 写死 | 地址 | 文字 | [onboarding-display.ts:265](../../apps/web/src/lib/onboarding-display.ts#L265) |
| `onboarding-display.9e2416c0` | 写死 | 联系人 | 名称 | [onboarding-display.ts:266](../../apps/web/src/lib/onboarding-display.ts#L266) |
| `onboarding-display.2bd1fe96` | 写死 | 联系电话 | 文字 | [onboarding-display.ts:267](../../apps/web/src/lib/onboarding-display.ts#L267) |
| `onboarding-display.c3cd034b` | 写死 | 联系邮箱 | 文字 | [onboarding-display.ts:268](../../apps/web/src/lib/onboarding-display.ts#L268) |
| `onboarding-display.024a90e0` | 写死 | 合同 | 文字 | [onboarding-display.ts:300](../../apps/web/src/lib/onboarding-display.ts#L300) |
| `onboarding-display.57a5217e` | 写死 | 资质 | 文字 | [onboarding-display.ts:300](../../apps/web/src/lib/onboarding-display.ts#L300)、351、352、353 行 |
| `onboarding-display.a34833c7` | 写死 | 商品 | 文字 | [onboarding-display.ts:300](../../apps/web/src/lib/onboarding-display.ts#L300) |
| `onboarding-display.bbfaf1ca` | 写死 | 测试单说明 | 文字 | [onboarding-display.ts:300](../../apps/web/src/lib/onboarding-display.ts#L300) |
| `onboarding-display.0ea06297` | 写死 | 按时派车率 | 文字 | [onboarding-display.ts:306](../../apps/web/src/lib/onboarding-display.ts#L306) |
| `onboarding-display.8ef1e6bc` | 写死 | 准时到达率 | 文字 | [onboarding-display.ts:307](../../apps/web/src/lib/onboarding-display.ts#L307) |
| `onboarding-display.12246bc4` | 写死 | 客人评价均分 | 文字 | [onboarding-display.ts:308](../../apps/web/src/lib/onboarding-display.ts#L308) |
| `onboarding-display.9412380e` | 写死 | 投诉率 | 文字 | [onboarding-display.ts:309](../../apps/web/src/lib/onboarding-display.ts#L309) |
| `onboarding-display.9331c396` | 写死 | 履约失败率 | 提示 | [onboarding-display.ts:310](../../apps/web/src/lib/onboarding-display.ts#L310) |
| `onboarding-display.504c3363` | 写死 | 没有数据 | 文字 | [onboarding-display.ts:328](../../apps/web/src/lib/onboarding-display.ts#L328)、333 行 |
| `onboarding-display.029098e4` | 写死 | {…} 分 | 文字 | [onboarding-display.ts:335](../../apps/web/src/lib/onboarding-display.ts#L335) |
| `onboarding-display.47f385c7` | 写死 | 原因：{…}。{suspended} | 文字 | [onboarding-display.ts:345](../../apps/web/src/lib/onboarding-display.ts#L345) |
| `onboarding-display.ef1cfe75` | 写死 | 已暂停。 | 标题 | [onboarding-display.ts:345](../../apps/web/src/lib/onboarding-display.ts#L345) |
| `onboarding-display.4100b59a` | 写死 | 原因：{…}。观察期里比价时排序价按对外价 ×1.05 计算，更难中标；原因消除后自动退出。 | 文字 | [onboarding-display.ts:346](../../apps/web/src/lib/onboarding-display.ts#L346) |
| `onboarding-display.f7783c2b` | 写死 | 在观察期。 | 标题 | [onboarding-display.ts:346](../../apps/web/src/lib/onboarding-display.ts#L346) |
| `onboarding-display.900622ef` | 写死 | {…}将在 {…} 到期（还有 {…} 天），请尽快上传新的证件。 | 文字 | [onboarding-display.ts:351](../../apps/web/src/lib/onboarding-display.ts#L351) |
| `onboarding-display.86432336` | 写死 | 这是必交资质，供应商已被暂停，换上新证件审核通过后自动恢复。 | 文字 | [onboarding-display.ts:352](../../apps/web/src/lib/onboarding-display.ts#L352) |
| `onboarding-display.ff8146c3` | 写死 | {…}已于 {…} 到期。{…} | 文字 | [onboarding-display.ts:352](../../apps/web/src/lib/onboarding-display.ts#L352) |
| `onboarding-display.3f7be88a` | 写死 | 被驳回：{…} | 文字 | [onboarding-display.ts:353](../../apps/web/src/lib/onboarding-display.ts#L353) |
| `onboarding-display.5c22ed60` | 写死 | 需要补充：{…} | 文字 | [onboarding-display.ts:353](../../apps/web/src/lib/onboarding-display.ts#L353) |
| `onboarding-display.fee19762` | 写死 | 已审核通过 | 文字 | [onboarding-display.ts:353](../../apps/web/src/lib/onboarding-display.ts#L353) |
| `onboarding-display.6c52b218` | 写死 | 状态变为「{…}」{…} | 文字 | [onboarding-display.ts:354](../../apps/web/src/lib/onboarding-display.ts#L354) |
| `onboarding-display.83da06ee` | 写死 | 进入观察期：{…}。请尽快整改。 | 文字 | [onboarding-display.ts:355](../../apps/web/src/lib/onboarding-display.ts#L355) |
| `onboarding-display.422ff445` | 写死 | 已退出观察期。 | 文字 | [onboarding-display.ts:356](../../apps/web/src/lib/onboarding-display.ts#L356) |

## 订单详情「行程」卡片里的区域价说明（order-area-price-display.ts）

用在：供应商后台 · Webhook 设置（运营后台的推送记录也在这里）；供应商后台 · 价格规则总览；供应商后台 · 企业信息；供应商后台 · 公司；供应商后台 · 区域列表；供应商后台 · 区域地图（运营后台也用）；供应商后台 · 区域编辑；供应商后台 · 司机和车辆；供应商后台 · 商品列表；供应商后台 · 商品编辑；供应商后台 · 工单；供应商后台 · 收款账户；供应商后台 · 救援单和扣款；供应商后台 · 服务表现；供应商后台 · 订单（列表、详情）；供应商后台 · 账单；供应商后台 · 通知（运营后台的通知中心、通知模板也在这里）；供应商后台 · 首页；司机页 · 司机任务页；官网（客人预订） · 多日行程报价页（/book/trip）；官网（客人预订） · 官网外框（页头、页脚、出错页）；官网（客人预订） · 旧预订地址跳转；官网（客人预订） · 法律文案（特定商取引法に基づく表記、キャンセルポリシー、プライバシーポリシー）；官网（客人预订） · 订单页（查订单、管理订单）；官网（客人预订） · 预订页（/book）；嵌入预订（合作网站上的组件和嵌入页） · 嵌入预订页（合作网站里的预订页）；登录和账号（两个后台共用） · 修改密码；登录和账号（两个后台共用） · 找不到页面；运营后台 · 主数据 · 车型组和附加服务；运营后台 · 主数据列表（城市、地点、车型组、附加服务）；运营后台 · 主数据编辑（共用表单）；运营后台 · 人工报价；运营后台 · 供应商（列表、新建、详情）；运营后台 · 共享区域去重；运营后台 · 取消政策；运营后台 · 商品（只读查看）；运营后台 · 处理导入的机场；运营后台 · 官网设置；运营后台 · 嵌入组件；运营后台 · 工单详情；运营后台 · 工单（列表、新建）；运营后台 · 常用线路（列表、新建、详情）；运营后台 · 平台员工；运营后台 · 异常队列；运营后台 · 待审核；运营后台 · 报价试算；运营后台 · 收款账户审核和银行文件；运营后台 · 救援；运营后台 · 未覆盖需求；运营后台 · 汇率；运营后台 · 渠道；运营后台 · 系统设置（审计日志、系统状态）；运营后台 · 订单（列表、详情）；运营后台 · 财务结算（账单、付款批次）；运营后台 · 账号安全和角色；运营后台 · 资质审核；运营后台 · 赔付表；运营后台 · 首页

文件：`apps/web/src/lib/order-area-price-display.ts`

| key | 状态 | 中文 | 类型 | 位置 |
| --- | --- | --- | --- | --- |
| `order-area-price-display.3dbaff4f` | 写死 | （已删除的区域） | 文字 | [order-area-price-display.ts:72](../../apps/web/src/lib/order-area-price-display.ts#L72) |
| `order-area-price-display.31822b45` | 写死 | 区域价 · {…} | 文字 | [order-area-price-display.ts:79](../../apps/web/src/lib/order-area-price-display.ts#L79) |
| `order-area-price-display.525c83f4` | 写死 | 区域价 | 文字 | [order-area-price-display.ts:79](../../apps/web/src/lib/order-area-price-display.ts#L79) |
| `order-area-price-display.a830ec93` | 写死 | 线路价 · 下车区域 {to} | 文字 | [order-area-price-display.ts:81](../../apps/web/src/lib/order-area-price-display.ts#L81) |
| `order-area-price-display.fba66766` | 写死 | 线路价 | 文字 | [order-area-price-display.ts:81](../../apps/web/src/lib/order-area-price-display.ts#L81) |
| `order-area-price-display.883b397c` | 写死 | 线路价 · {…} → {…} | 文字 | [order-area-price-display.ts:82](../../apps/web/src/lib/order-area-price-display.ts#L82) |
| `order-area-price-display.ecbdf417` | 写死 | 每公里 对外 {…} / 结算 {…} | 文字 | [order-area-price-display.ts:100](../../apps/web/src/lib/order-area-price-display.ts#L100) |
| `order-area-price-display.05cbe51b` | 写死 | 下车 | 文字 | [order-area-price-display.ts:118](../../apps/web/src/lib/order-area-price-display.ts#L118) |
| `order-area-price-display.70f793ca` | 写死 | 上车 | 文字 | [order-area-price-display.ts:118](../../apps/web/src/lib/order-area-price-display.ts#L118) |
| `order-area-price-display.8e166cb3` | 写死 | 在服务区域里，不加价 | 文字 | [order-area-price-display.ts:119](../../apps/web/src/lib/order-area-price-display.ts#L119) |
| `order-area-price-display.03c72dce` | 写死 | 经停 | 名称 | [order-area-price-display.ts:124](../../apps/web/src/lib/order-area-price-display.ts#L124) |
| `order-area-price-display.835880d7` | 写死 | {…}：{…} · 对外 {…} / 结算 {…} | 文字 | [order-area-price-display.ts:135](../../apps/web/src/lib/order-area-price-display.ts#L135)、136 行 |
| `order-area-price-display.979089bd` | 写死 | {…}：{…} · 加 {…} | 文字 | [order-area-price-display.ts:146](../../apps/web/src/lib/order-area-price-display.ts#L146)、147 行 |
| `order-area-price-display.46dd5f56` | 写死 | 预计超出 {…}，未预收，服务后按实际提交 | 文字 | [order-area-price-display.ts:235](../../apps/web/src/lib/order-area-price-display.ts#L235) |
| `order-area-price-display.50b7cdb3` | 写死 | 超时：{…}预计 {…}（含停留），套餐 {…}，{…} | 文字 | [order-area-price-display.ts:235](../../apps/web/src/lib/order-area-price-display.ts#L235) |
| `order-area-price-display.b3df0780` | 写死 | 未超出套餐时长 | 文字 | [order-area-price-display.ts:235](../../apps/web/src/lib/order-area-price-display.ts#L235) |
| `order-area-price-display.e09552b8` | 写死 | 预计用时（含缓冲）{…}， | 文字 | [order-area-price-display.ts:235](../../apps/web/src/lib/order-area-price-display.ts#L235) |
| `order-area-price-display.fadf9511` | 写死 | 超时：预计 {…}（含停留），套餐 {…}，超出 {…} × 每小时 {…} = {…} | 文字 | [order-area-price-display.ts:236](../../apps/web/src/lib/order-area-price-display.ts#L236) |

## 订单中心（order-center-display.ts）

用在：供应商后台 · 企业信息；供应商后台 · 公司；供应商后台 · 工单；供应商后台 · 收款账户；供应商后台 · 订单（列表、详情）；供应商后台 · 账单；供应商后台 · 首页；运营后台 · 人工报价；运营后台 · 供应商（列表、新建、详情）；运营后台 · 取消政策；运营后台 · 工单详情；运营后台 · 工单（列表、新建）；运营后台 · 异常队列；运营后台 · 待审核；运营后台 · 收款账户审核和银行文件；运营后台 · 汇率；运营后台 · 渠道；运营后台 · 系统设置（审计日志、系统状态）；运营后台 · 订单（列表、详情）；运营后台 · 财务结算（账单、付款批次）；运营后台 · 账号安全和角色；运营后台 · 赔付表；运营后台 · 首页

文件：`apps/web/src/lib/order-center-display.ts`

| key | 状态 | 中文 | 类型 | 位置 |
| --- | --- | --- | --- | --- |
| `order-center-display.28020208` | 写死 | 已超时 | 名称 | [order-center-display.ts:136](../../apps/web/src/lib/order-center-display.ts#L136) |
| `order-center-display.b903fc32` | 写死 | 人工处理完 | 文字 | [order-center-display.ts:138](../../apps/web/src/lib/order-center-display.ts#L138) |
| `order-center-display.c57c361c` | 写死 | 条件已解除（系统关闭） | 文字 | [order-center-display.ts:138](../../apps/web/src/lib/order-center-display.ts#L138) |
| `order-center-display.69a03116` | 写死 | 取消后才付到钱 | 按钮 | [order-center-display.ts:140](../../apps/web/src/lib/order-center-display.ts#L140) |
| `order-center-display.6c6642a6` | 写死 | 退款失败 | 提示 | [order-center-display.ts:140](../../apps/web/src/lib/order-center-display.ts#L140) |
| `order-center-display.a495df15` | 写死 | 客人拒付 | 文字 | [order-center-display.ts:140](../../apps/web/src/lib/order-center-display.ts#L140) |
| `order-center-display.f2c70f03` | 写死 | 事后加收扣款失败 | 提示 | [order-center-display.ts:140](../../apps/web/src/lib/order-center-display.ts#L140) |
| `order-center-display.2f07a42c` | 写死 | 工单赔付 | 文字 | [order-center-display.ts:141](../../apps/web/src/lib/order-center-display.ts#L141) |
| `order-center-display.680910d1` | 写死 | 取消 | 文字 | [order-center-display.ts:141](../../apps/web/src/lib/order-center-display.ts#L141) |
| `order-center-display.f9a72806` | 写死 | 改期退差价 | 文字 | [order-center-display.ts:141](../../apps/web/src/lib/order-center-display.ts#L141) |
| `order-center-display.0b5d3512` | 写死 | 改期补差价 | 文字 | [order-center-display.ts:142](../../apps/web/src/lib/order-center-display.ts#L142) |
| `order-center-display.9ada6773` | 写死 | 事后加收 | 文字 | [order-center-display.ts:142](../../apps/web/src/lib/order-center-display.ts#L142) |
| `order-center-display.e4de012a` | 写死 | 下单付款 | 文字 | [order-center-display.ts:142](../../apps/web/src/lib/order-center-display.ts#L142) |
| `order-center-display.4e65cb1e` | 写死 | 派车截止 | 文字 | [order-center-display.ts:155](../../apps/web/src/lib/order-center-display.ts#L155) |
| `order-center-display.4e199186` | 写死 | 司机应到 | 文字 | [order-center-display.ts:158](../../apps/web/src/lib/order-center-display.ts#L158) |
| `order-center-display.4f3f725c` | 写死 | 客人报告司机没到 | 文字 | [order-center-display.ts:159](../../apps/web/src/lib/order-center-display.ts#L159) |
| `order-center-display.819859e2` | 写死 | 用车时间 | 文字 | [order-center-display.ts:163](../../apps/web/src/lib/order-center-display.ts#L163)、187 行 |
| `order-center-display.c42a8dbd` | 写死 | 推送的事件 | 文字 | [order-center-display.ts:166](../../apps/web/src/lib/order-center-display.ts#L166) |
| `order-center-display.af61ca4a` | 写死 | 最后一次失败 | 文字 | [order-center-display.ts:167](../../apps/web/src/lib/order-center-display.ts#L167) |
| `order-center-display.1f342135` | 写死 | 对方的应答 | 文字 | [order-center-display.ts:168](../../apps/web/src/lib/order-center-display.ts#L168) |
| `order-center-display.337c1aa2` | 写死 | 供应商提交 no-show | 文字 | [order-center-display.ts:171](../../apps/web/src/lib/order-center-display.ts#L171) |
| `order-center-display.f717b8cd` | 写死 | 加收类型 | 文字 | [order-center-display.ts:174](../../apps/web/src/lib/order-center-display.ts#L174) |
| `order-center-display.75a3f85c` | 写死 | 转人工的原因 | 文字 | [order-center-display.ts:175](../../apps/web/src/lib/order-center-display.ts#L175) |
| `order-center-display.5afcdc28` | 写死 | 客人异议期到 | 文字 | [order-center-display.ts:176](../../apps/web/src/lib/order-center-display.ts#L176) |
| `order-center-display.53d91f88` | 写死 | 原因 | 文字 | [order-center-display.ts:179](../../apps/web/src/lib/order-center-display.ts#L179) |
| `order-center-display.f42e20c7` | 写死 | 退款用途 | 文字 | [order-center-display.ts:180](../../apps/web/src/lib/order-center-display.ts#L180) |
| `order-center-display.d2510542` | 写死 | 收款 | 文字 | [order-center-display.ts:181](../../apps/web/src/lib/order-center-display.ts#L181) |
| `order-center-display.07ba1505` | 写死 | 金额 | 文字 | [order-center-display.ts:182](../../apps/web/src/lib/order-center-display.ts#L182) |
| `order-center-display.5dfd81ff` | 写死 | 已退 | 文字 | [order-center-display.ts:183](../../apps/web/src/lib/order-center-display.ts#L183) |
| `order-center-display.e0c813d5` | 写死 | 救援情形 | 文字 | [order-center-display.ts:186](../../apps/web/src/lib/order-center-display.ts#L186) |
| `order-center-display.e288667b` | 写死 | 你 | 文字 | [order-center-display.ts:196](../../apps/web/src/lib/order-center-display.ts#L196)、284 行 |
| `order-center-display.d7ffc32a` | 写死 | （已停用的同事） | 文字 | [order-center-display.ts:197](../../apps/web/src/lib/order-center-display.ts#L197) |
| `order-center-display.7017a51f` | 写死 | 供应商 | 文字 | [order-center-display.ts:215](../../apps/web/src/lib/order-center-display.ts#L215)、239、241、271 行 |
| `order-center-display.76419952` | 写死 | 租户 | 文字 | [order-center-display.ts:215](../../apps/web/src/lib/order-center-display.ts#L215) |
| `order-center-display.2f8e8a53` | 写死 | 等供应商回复 | 名称 | [order-center-display.ts:220](../../apps/web/src/lib/order-center-display.ts#L220) |
| `order-center-display.1c34b49a` | 写死 | 系统 | 文字 | [order-center-display.ts:239](../../apps/web/src/lib/order-center-display.ts#L239)、277 行 |
| `order-center-display.206698be` | 写死 | 渠道 | 文字 | [order-center-display.ts:239](../../apps/web/src/lib/order-center-display.ts#L239)、273 行 |
| `order-center-display.8b8db200` | 写死 | 客人 | 文字 | [order-center-display.ts:239](../../apps/web/src/lib/order-center-display.ts#L239)、275 行 |
| `order-center-display.990d7f03` | 写死 | 客服 | 文字 | [order-center-display.ts:239](../../apps/web/src/lib/order-center-display.ts#L239) |
| `order-center-display.571c561c` | 写死 | 平台 | 文字 | [order-center-display.ts:241](../../apps/web/src/lib/order-center-display.ts#L241)、269 行 |
| `order-center-display.5fc5152a` | 写死 | 驳回（按未履约处理） | 名称 | [order-center-display.ts:250](../../apps/web/src/lib/order-center-display.ts#L250) |
| `order-center-display.faaaf88b` | 写死 | 通过（客人未出现） | 名称 | [order-center-display.ts:250](../../apps/web/src/lib/order-center-display.ts#L250) |
| `order-center-display.b1fd3f52` | 写死 | 成立 | 名称 | [order-center-display.ts:251](../../apps/web/src/lib/order-center-display.ts#L251) |
| `order-center-display.bc304548` | 写死 | 不成立 | 名称 | [order-center-display.ts:252](../../apps/web/src/lib/order-center-display.ts#L252) |
| `order-center-display.582c00dc` | 写死 | 已处理 | 名称 | [order-center-display.ts:253](../../apps/web/src/lib/order-center-display.ts#L253) |
| `order-center-display.e7736389` | 写死 | 通过 | 名称 | [order-center-display.ts:254](../../apps/web/src/lib/order-center-display.ts#L254) |
| `order-center-display.3e7bba26` | 写死 | 待财务另付 | 文字 | [order-center-display.ts:262](../../apps/web/src/lib/order-center-display.ts#L262) |
| `order-center-display.753e6fcd` | 写死 | 不用另付 | 文字 | [order-center-display.ts:262](../../apps/web/src/lib/order-center-display.ts#L262) |
| `order-center-display.f4a00c8b` | 写死 | 已另付 | 文字 | [order-center-display.ts:262](../../apps/web/src/lib/order-center-display.ts#L262) |
| `order-center-display.2da2b5d0` | 写死 | 平台员工 | 文字 | [order-center-display.ts:269](../../apps/web/src/lib/order-center-display.ts#L269) |
| `order-center-display.9f49836f` | 写死 | 你们 | 文字 | [order-center-display.ts:271](../../apps/web/src/lib/order-center-display.ts#L271) |
| `order-center-display.b04fb95e` | 写死 | （同事） | 名称 | [order-center-display.ts:285](../../apps/web/src/lib/order-center-display.ts#L285) |
| `order-center-display.6d50e5ad` | 写死 | （已超时） | 文字 | [order-center-display.ts:291](../../apps/web/src/lib/order-center-display.ts#L291) |

## 官网订单页（order-display-texts.ts）

用在：供应商后台 · Webhook 设置（运营后台的推送记录也在这里）；供应商后台 · 价格规则总览；供应商后台 · 企业信息；供应商后台 · 公司；供应商后台 · 区域列表；供应商后台 · 区域地图（运营后台也用）；供应商后台 · 区域编辑；供应商后台 · 司机和车辆；供应商后台 · 商品列表；供应商后台 · 商品编辑；供应商后台 · 工单；供应商后台 · 收款账户；供应商后台 · 救援单和扣款；供应商后台 · 服务表现；供应商后台 · 订单（列表、详情）；供应商后台 · 账单；供应商后台 · 通知（运营后台的通知中心、通知模板也在这里）；供应商后台 · 首页；司机页 · 司机任务页；官网（客人预订） · 多日行程报价页（/book/trip）；官网（客人预订） · 官网外框（页头、页脚、出错页）；官网（客人预订） · 旧预订地址跳转；官网（客人预订） · 法律文案（特定商取引法に基づく表記、キャンセルポリシー、プライバシーポリシー）；官网（客人预订） · 订单页（查订单、管理订单）；官网（客人预订） · 预订页（/book）；嵌入预订（合作网站上的组件和嵌入页） · 嵌入预订页（合作网站里的预订页）；登录和账号（两个后台共用） · 修改密码；登录和账号（两个后台共用） · 找不到页面；运营后台 · 主数据 · 车型组和附加服务；运营后台 · 主数据列表（城市、地点、车型组、附加服务）；运营后台 · 主数据编辑（共用表单）；运营后台 · 人工报价；运营后台 · 供应商（列表、新建、详情）；运营后台 · 共享区域去重；运营后台 · 取消政策；运营后台 · 商品（只读查看）；运营后台 · 处理导入的机场；运营后台 · 官网设置；运营后台 · 嵌入组件；运营后台 · 工单详情；运营后台 · 工单（列表、新建）；运营后台 · 常用线路（列表、新建、详情）；运营后台 · 平台员工；运营后台 · 异常队列；运营后台 · 待审核；运营后台 · 报价试算；运营后台 · 收款账户审核和银行文件；运营后台 · 救援；运营后台 · 未覆盖需求；运营后台 · 汇率；运营后台 · 渠道；运营后台 · 系统设置（审计日志、系统状态）；运营后台 · 订单（列表、详情）；运营后台 · 财务结算（账单、付款批次）；运营后台 · 账号安全和角色；运营后台 · 资质审核；运营后台 · 赔付表；运营后台 · 首页

文件：`apps/web/src/lib/order-display-texts.ts`

| key | 状态 | 中文 | 类型 | 位置 |
| --- | --- | --- | --- | --- |
| `order-display.status.pending_payment` | 已走 key | 待付款 | 文字 | [order-display-texts.ts:102](../../apps/web/src/lib/order-display-texts.ts#L102) |
| `order-display.status.confirmed` | 已走 key | 已确认 | 文字 | [order-display-texts.ts:103](../../apps/web/src/lib/order-display-texts.ts#L103) |
| `order-display.status.assigned` | 已走 key | 已派车 | 文字 | [order-display-texts.ts:104](../../apps/web/src/lib/order-display-texts.ts#L104) |
| `order-display.status.departed` | 已走 key | 司机已出发 | 文字 | [order-display-texts.ts:105](../../apps/web/src/lib/order-display-texts.ts#L105) |
| `order-display.status.arrived` | 已走 key | 司机已到达 | 文字 | [order-display-texts.ts:106](../../apps/web/src/lib/order-display-texts.ts#L106) |
| `order-display.status.in_service` | 已走 key | 服务中 | 文字 | [order-display-texts.ts:107](../../apps/web/src/lib/order-display-texts.ts#L107) |
| `order-display.status.completed` | 已走 key | 已完成 | 文字 | [order-display-texts.ts:108](../../apps/web/src/lib/order-display-texts.ts#L108) |
| `order-display.status.no_show_claimed` | 已走 key | 司机报告未接到您（审核中） | 文字 | [order-display-texts.ts:109](../../apps/web/src/lib/order-display-texts.ts#L109) |
| `order-display.status.no_show` | 已走 key | 未接到乘客 | 文字 | [order-display-texts.ts:110](../../apps/web/src/lib/order-display-texts.ts#L110) |
| `order-display.status.cancelled` | 已走 key | 已取消 | 文字 | [order-display-texts.ts:111](../../apps/web/src/lib/order-display-texts.ts#L111) |
| `order-display.status.rescue_pending` | 已走 key | 正在为您重新安排车辆 | 文字 | [order-display-texts.ts:112](../../apps/web/src/lib/order-display-texts.ts#L112) |
| `order-display.status.rescued` | 已走 key | 已为您重新安排车辆 | 文字 | [order-display-texts.ts:113](../../apps/web/src/lib/order-display-texts.ts#L113) |
| `order-display.timeline.pending_payment` | 已走 key | 已下单，等待付款 | 文字 | [order-display-texts.ts:114](../../apps/web/src/lib/order-display-texts.ts#L114) |
| `order-display.timeline.confirmed` | 已走 key | 付款成功，订单已确认 | 文字 | [order-display-texts.ts:115](../../apps/web/src/lib/order-display-texts.ts#L115) |
| `order-display.timeline.assigned` | 已走 key | 已安排司机和车辆 | 文字 | [order-display-texts.ts:116](../../apps/web/src/lib/order-display-texts.ts#L116) |
| `order-display.timeline.departed` | 已走 key | 司机已出发 | 文字 | [order-display-texts.ts:117](../../apps/web/src/lib/order-display-texts.ts#L117) |
| `order-display.timeline.arrived` | 已走 key | 司机已到达上车点 | 文字 | [order-display-texts.ts:118](../../apps/web/src/lib/order-display-texts.ts#L118) |
| `order-display.timeline.in_service` | 已走 key | 已上车 | 文字 | [order-display-texts.ts:119](../../apps/web/src/lib/order-display-texts.ts#L119) |
| `order-display.timeline.completed` | 已走 key | 服务完成 | 文字 | [order-display-texts.ts:120](../../apps/web/src/lib/order-display-texts.ts#L120) |
| `order-display.timeline.no_show_claimed` | 已走 key | 司机报告未接到您，平台审核中 | 文字 | [order-display-texts.ts:121](../../apps/web/src/lib/order-display-texts.ts#L121) |
| `order-display.timeline.no_show` | 已走 key | 审核结果：未接到乘客 | 文字 | [order-display-texts.ts:122](../../apps/web/src/lib/order-display-texts.ts#L122) |
| `order-display.timeline.cancelled` | 已走 key | 订单已取消 | 文字 | [order-display-texts.ts:123](../../apps/web/src/lib/order-display-texts.ts#L123) |
| `order-display.timeline.rescue_pending` | 已走 key | 正在为您重新安排车辆 | 文字 | [order-display-texts.ts:124](../../apps/web/src/lib/order-display-texts.ts#L124) |
| `order-display.timeline.rescued` | 已走 key | 已为您重新安排车辆 | 文字 | [order-display-texts.ts:125](../../apps/web/src/lib/order-display-texts.ts#L125) |
| `order-display.cancelReason.PAYMENT_TIMEOUT` | 已走 key | 超过付款期限没有付款，系统自动取消 | 文字 | [order-display-texts.ts:126](../../apps/web/src/lib/order-display-texts.ts#L126) |
| `order-display.cancelReason.PAYMENT_CANCELED` | 已走 key | 付款被取消 | 文字 | [order-display-texts.ts:127](../../apps/web/src/lib/order-display-texts.ts#L127) |
| `order-display.cancelReason.GUEST_REQUEST` | 已走 key | 您取消了订单 | 文字 | [order-display-texts.ts:128](../../apps/web/src/lib/order-display-texts.ts#L128) |
| `order-display.cancelReason.CHANGE_NOT_CONFIRMED` | 已走 key | 改期没有被确认，免费取消 | 文字 | [order-display-texts.ts:129](../../apps/web/src/lib/order-display-texts.ts#L129) |
| `order-display.cancelReason.FLIGHT_CANCELLED` | 已走 key | 航班取消，免费取消 | 文字 | [order-display-texts.ts:130](../../apps/web/src/lib/order-display-texts.ts#L130) |
| `order-display.cancelReason.FORCE_MAJEURE` | 已走 key | 不可抗力，免费取消 | 文字 | [order-display-texts.ts:131](../../apps/web/src/lib/order-display-texts.ts#L131) |
| `order-display.cancelReason.SUPPLIER_FAULT` | 已走 key | 服务方原因，免费取消 | 文字 | [order-display-texts.ts:132](../../apps/web/src/lib/order-display-texts.ts#L132) |
| `order-display.cancelReason.PLATFORM_FAULT` | 已走 key | 平台原因，免费取消 | 文字 | [order-display-texts.ts:133](../../apps/web/src/lib/order-display-texts.ts#L133) |
| `order-display.extraStatus.in_window` | 已走 key | 可提异议 | 文字 | [order-display-texts.ts:134](../../apps/web/src/lib/order-display-texts.ts#L134) |
| `order-display.extraStatus.review` | 已走 key | 平台审核中 | 文字 | [order-display-texts.ts:135](../../apps/web/src/lib/order-display-texts.ts#L135) |
| `order-display.extraStatus.disputed` | 已走 key | 已提异议，平台审核中 | 文字 | [order-display-texts.ts:136](../../apps/web/src/lib/order-display-texts.ts#L136) |
| `order-display.extraStatus.approved` | 已走 key | 审核通过，等待扣款 | 文字 | [order-display-texts.ts:137](../../apps/web/src/lib/order-display-texts.ts#L137) |
| `order-display.extraStatus.charging` | 已走 key | 扣款中 | 文字 | [order-display-texts.ts:138](../../apps/web/src/lib/order-display-texts.ts#L138) |
| `order-display.extraStatus.charged` | 已走 key | 已扣款 | 文字 | [order-display-texts.ts:139](../../apps/web/src/lib/order-display-texts.ts#L139) |
| `order-display.extraStatus.charge_failed` | 已走 key | 扣款没有成功，平台会联系您 | 提示 | [order-display-texts.ts:140](../../apps/web/src/lib/order-display-texts.ts#L140) |
| `order-display.extraStatus.rejected` | 已走 key | 不收取 | 文字 | [order-display-texts.ts:141](../../apps/web/src/lib/order-display-texts.ts#L141) |
| `order-display.extraStatus.withdrawn` | 已走 key | 已撤回 | 文字 | [order-display-texts.ts:142](../../apps/web/src/lib/order-display-texts.ts#L142) |
| `order-display.changeStatus.awaiting_payment` | 已走 key | 正在补收差价 | 文字 | [order-display-texts.ts:143](../../apps/web/src/lib/order-display-texts.ts#L143) |
| `order-display.changeStatus.pending_confirmation` | 已走 key | 修改待确认 | 文字 | [order-display-texts.ts:144](../../apps/web/src/lib/order-display-texts.ts#L144) |
| `order-display.changeStatus.adjusting` | 已走 key | 服务方正在协调 | 文字 | [order-display-texts.ts:145](../../apps/web/src/lib/order-display-texts.ts#L145) |
| `order-display.changeStatus.applied` | 已走 key | 已修改 | 文字 | [order-display-texts.ts:146](../../apps/web/src/lib/order-display-texts.ts#L146) |
| `order-display.changeStatus.rejected` | 已走 key | 没有被接受，原预约不变 | 文字 | [order-display-texts.ts:147](../../apps/web/src/lib/order-display-texts.ts#L147) |
| `order-display.changeStatus.expired` | 已走 key | 超时没有确认，原预约不变 | 文字 | [order-display-texts.ts:148](../../apps/web/src/lib/order-display-texts.ts#L148) |
| `order-display.changeStatus.failed` | 已走 key | 没有改成 | 提示 | [order-display-texts.ts:149](../../apps/web/src/lib/order-display-texts.ts#L149) |
| `order-display.changeStatus.cancelled` | 已走 key | 已作废 | 文字 | [order-display-texts.ts:150](../../apps/web/src/lib/order-display-texts.ts#L150) |
| `order-display.ticketType.complaint` | 已走 key | 投诉服务 | 文字 | [order-display-texts.ts:151](../../apps/web/src/lib/order-display-texts.ts#L151) |
| `order-display.ticketType.order_change` | 已走 key | 修改订单 | 文字 | [order-display-texts.ts:152](../../apps/web/src/lib/order-display-texts.ts#L152) |
| `order-display.ticketType.lost_and_found` | 已走 key | 失物招领 | 文字 | [order-display-texts.ts:153](../../apps/web/src/lib/order-display-texts.ts#L153) |
| `order-display.ticketType.other` | 已走 key | 其他问题 | 文字 | [order-display-texts.ts:154](../../apps/web/src/lib/order-display-texts.ts#L154) |
| `order-display.ticketHint.complaint` | 已走 key | 司机迟到、没举牌、车况或态度不好、车型不对等，服务结束后 14 天内可以投诉 | 文字 | [order-display-texts.ts:155](../../apps/web/src/lib/order-display-texts.ts#L155) |
| `order-display.ticketHint.order_change` | 已走 key | 网上改不了的内容（时间、地址以外的） | 文字 | [order-display-texts.ts:156](../../apps/web/src/lib/order-display-texts.ts#L156) |
| `order-display.ticketHint.lost_and_found` | 已走 key | 东西落在车上了：写清楚是什么、坐的哪一程 | 文字 | [order-display-texts.ts:157](../../apps/web/src/lib/order-display-texts.ts#L157) |
| `order-display.ticketHint.other` | 已走 key | 别的问题 | 文字 | [order-display-texts.ts:158](../../apps/web/src/lib/order-display-texts.ts#L158) |
| `order-display.ticketDecided` | 已走 key | 已有结果 | 文字 | [order-display-texts.ts:159](../../apps/web/src/lib/order-display-texts.ts#L159) |
| `order-display.ticketClosed` | 已走 key | 已结束 | 文字 | [order-display-texts.ts:160](../../apps/web/src/lib/order-display-texts.ts#L160) |
| `order-display.ticketOpen` | 已走 key | 处理中 | 文字 | [order-display-texts.ts:161](../../apps/web/src/lib/order-display-texts.ts#L161) |
| `order-display.ticketUpheld` | 已走 key | 投诉成立，平台按赔付标准给您补偿 | 文字 | [order-display-texts.ts:162](../../apps/web/src/lib/order-display-texts.ts#L162) |
| `order-display.ticketRejected` | 已走 key | 经核实投诉不成立 | 文字 | [order-display-texts.ts:163](../../apps/web/src/lib/order-display-texts.ts#L163) |
| `order-display.ticketResolved` | 已走 key | 已处理 | 文字 | [order-display-texts.ts:164](../../apps/web/src/lib/order-display-texts.ts#L164) |
| `order-display.freeWaitBasis.international` | 已走 key | 国际航班 | 文字 | [order-display-texts.ts:165](../../apps/web/src/lib/order-display-texts.ts#L165) |
| `order-display.freeWaitBasis.domestic` | 已走 key | 国内航班 | 文字 | [order-display-texts.ts:166](../../apps/web/src/lib/order-display-texts.ts#L166) |
| `order-display.freeWaitBasis.unconfirmed` | 已走 key | 航班类型未确认，按国内线 | 文字 | [order-display-texts.ts:167](../../apps/web/src/lib/order-display-texts.ts#L167) |
| `order-display.freeWaitDispatched.international` | 已走 key | 按派单时的国际航班锁定 {minutes} 分钟 | 文字 | [order-display-texts.ts:168](../../apps/web/src/lib/order-display-texts.ts#L168) |
| `order-display.freeWaitDispatched.domestic` | 已走 key | 按派单时的国内航班锁定 {minutes} 分钟 | 文字 | [order-display-texts.ts:169](../../apps/web/src/lib/order-display-texts.ts#L169) |
| `order-display.freeWaitDispatched.unconfirmed` | 已走 key | 按派单时航班类型未确认（按国内线）锁定 {minutes} 分钟 | 文字 | [order-display-texts.ts:170](../../apps/web/src/lib/order-display-texts.ts#L170) |
| `order-display.freeWaitWithNote` | 已走 key | {text} · {note} | 说明 | [order-display-texts.ts:171](../../apps/web/src/lib/order-display-texts.ts#L171) |
| `order-display.changeField.passenger` | 已走 key | 乘客 | 文字 | [order-display-texts.ts:172](../../apps/web/src/lib/order-display-texts.ts#L172) |
| `order-display.changeField.flight_no` | 已走 key | 航班号 | 文字 | [order-display-texts.ts:173](../../apps/web/src/lib/order-display-texts.ts#L173) |
| `order-display.changeField.flight_kind` | 已走 key | 航班类型 | 文字 | [order-display-texts.ts:174](../../apps/web/src/lib/order-display-texts.ts#L174) |
| `order-display.changeField.messaging` | 已走 key | 即时通讯 | 文字 | [order-display-texts.ts:175](../../apps/web/src/lib/order-display-texts.ts#L175) |
| `order-display.changeField.notes` | 已走 key | 备注 | 说明 | [order-display-texts.ts:176](../../apps/web/src/lib/order-display-texts.ts#L176) |
| `order-display.changeField.pickup_address` | 已走 key | 上车点地址 | 文字 | [order-display-texts.ts:177](../../apps/web/src/lib/order-display-texts.ts#L177) |
| `order-display.changeField.dropoff_address` | 已走 key | 下车点地址 | 文字 | [order-display-texts.ts:178](../../apps/web/src/lib/order-display-texts.ts#L178) |
| `order-display.changeField.service_time` | 已走 key | 用车时间 | 文字 | [order-display-texts.ts:179](../../apps/web/src/lib/order-display-texts.ts#L179) |
| `order-display.changeField.passengers` | 已走 key | 人数 | 文字 | [order-display-texts.ts:180](../../apps/web/src/lib/order-display-texts.ts#L180) |
| `order-display.changeField.luggage` | 已走 key | 行李 | 文字 | [order-display-texts.ts:181](../../apps/web/src/lib/order-display-texts.ts#L181) |
| `order-display.extraType.charter_overtime` | 已走 key | 包车超时 | 文字 | [order-display-texts.ts:182](../../apps/web/src/lib/order-display-texts.ts#L182) |
| `order-display.extraType.charter_over_km` | 已走 key | 包车超公里 | 文字 | [order-display-texts.ts:183](../../apps/web/src/lib/order-display-texts.ts#L183) |
| `order-display.extraType.waiting` | 已走 key | 付费等待 | 文字 | [order-display-texts.ts:184](../../apps/web/src/lib/order-display-texts.ts#L184) |
| `order-display.extraType.extra_stop` | 已走 key | 现场加停靠点 | 文字 | [order-display-texts.ts:185](../../apps/web/src/lib/order-display-texts.ts#L185) |
| `order-display.extraType.extra_addon` | 已走 key | 现场加附加服务 | 文字 | [order-display-texts.ts:186](../../apps/web/src/lib/order-display-texts.ts#L186) |
| `order-display.extraType.toll` | 已走 key | 高速费（凭票实报） | 文字 | [order-display-texts.ts:187](../../apps/web/src/lib/order-display-texts.ts#L187) |
| `order-display.extraType.parking` | 已走 key | 停车费（凭票实报） | 文字 | [order-display-texts.ts:188](../../apps/web/src/lib/order-display-texts.ts#L188) |
| `order-display.orderItinerary` | 已走 key | 全程约 {km}，预计 {duration}（含停留） | 文字 | [order-display-texts.ts:189](../../apps/web/src/lib/order-display-texts.ts#L189) |

## 取消、改单、事后加收、取消政策在页面上的说法（order-money-display.ts）

用在：供应商后台 · 企业信息；供应商后台 · 公司；供应商后台 · 商品编辑；供应商后台 · 工单；供应商后台 · 收款账户；供应商后台 · 订单（列表、详情）；供应商后台 · 账单；供应商后台 · 通知（运营后台的通知中心、通知模板也在这里）；供应商后台 · 首页；司机页 · 司机任务页；官网（客人预订） · 订单页（查订单、管理订单）；嵌入预订（合作网站上的组件和嵌入页） · 嵌入预订页（合作网站里的预订页）；运营后台 · 人工报价；运营后台 · 供应商（列表、新建、详情）；运营后台 · 取消政策；运营后台 · 商品（只读查看）；运营后台 · 嵌入组件；运营后台 · 工单详情；运营后台 · 工单（列表、新建）；运营后台 · 异常队列；运营后台 · 待审核；运营后台 · 收款账户审核和银行文件；运营后台 · 救援；运营后台 · 汇率；运营后台 · 渠道；运营后台 · 系统设置（审计日志、系统状态）；运营后台 · 订单（列表、详情）；运营后台 · 财务结算（账单、付款批次）；运营后台 · 账号安全和角色；运营后台 · 赔付表；运营后台 · 首页

文件：`apps/web/src/lib/order-money-display.ts`

| key | 状态 | 中文 | 类型 | 位置 |
| --- | --- | --- | --- | --- |
| `order-money-display.3d386e54` | 写死 | 包车 | 文字 | [order-money-display.ts:35](../../apps/web/src/lib/order-money-display.ts#L35) |
| `order-money-display.4f3a0131` | 写死 | 接送机 | 文字 | [order-money-display.ts:35](../../apps/web/src/lib/order-money-display.ts#L35) |
| `order-money-display.d4a33ffa` | 写死 | 点对点 | 文字 | [order-money-display.ts:35](../../apps/web/src/lib/order-money-display.ts#L35) |
| `order-money-display.572ea3a2` | 写死 | 扣 {…} | 文字 | [order-money-display.ts:44](../../apps/web/src/lib/order-money-display.ts#L44) |
| `order-money-display.d4eb74ec` | 写死 | 免费 | 文字 | [order-money-display.ts:44](../../apps/web/src/lib/order-money-display.ts#L44) |
| `order-money-display.0959ff13` | 写死 | 用车前 ≥ {min\_hours\_before} 小时 | 文字 | [order-money-display.ts:63](../../apps/web/src/lib/order-money-display.ts#L63) |
| `order-money-display.2d9a593f` | 写死 | {min\_hours\_before}–{upper} 小时 | 文字 | [order-money-display.ts:63](../../apps/web/src/lib/order-money-display.ts#L63) |
| `order-money-display.6f9d571b` | 写死 | &lt; {upper} 小时 | 文字 | [order-money-display.ts:63](../../apps/web/src/lib/order-money-display.ts#L63) |
| `order-money-display.a5b1cc1b` | 写死 | 任何时候 | 文字 | [order-money-display.ts:63](../../apps/web/src/lib/order-money-display.ts#L63) |
| `order-money-display.24fd9dac` | 写死 | 改派 | 文字 | [order-money-display.ts:88](../../apps/web/src/lib/order-money-display.ts#L88) |
| `order-money-display.bf4b5c67` | 写死 | 改单 | 文字 | [order-money-display.ts:89](../../apps/web/src/lib/order-money-display.ts#L89) |
| `order-money-display.2e5e89f9` | 写死 | 客人申请修改 | 文字 | [order-money-display.ts:90](../../apps/web/src/lib/order-money-display.ts#L90) |
| `order-money-display.e8400a15` | 写死 | 修改调整中 | 文字 | [order-money-display.ts:91](../../apps/web/src/lib/order-money-display.ts#L91) |
| `order-money-display.181827e7` | 写死 | 修改被拒绝 | 文字 | [order-money-display.ts:92](../../apps/web/src/lib/order-money-display.ts#L92) |
| `order-money-display.f49cefff` | 写死 | 修改没有确认 | 文字 | [order-money-display.ts:93](../../apps/web/src/lib/order-money-display.ts#L93) |
| `order-money-display.1893fcbf` | 写死 | 审核通过 | 文字 | [order-money-display.ts:94](../../apps/web/src/lib/order-money-display.ts#L94) |
| `order-money-display.1aa94b36` | 写死 | 发起救援 | 文字 | [order-money-display.ts:95](../../apps/web/src/lib/order-money-display.ts#L95) |
| `order-money-display.69d8abef` | 写死 | 转给救援供应商 | 文字 | [order-money-display.ts:96](../../apps/web/src/lib/order-money-display.ts#L96) |
| `order-money-display.37eef5b7` | 写死 | 救援接单 | 文字 | [order-money-display.ts:97](../../apps/web/src/lib/order-money-display.ts#L97) |
| `order-money-display.9c51dee9` | 写死 | 客人报告司机未到 | 文字 | [order-money-display.ts:98](../../apps/web/src/lib/order-money-display.ts#L98) |
| `order-money-display.f71f903a` | 写死 | 客人对加收提异议 | 文字 | [order-money-display.ts:99](../../apps/web/src/lib/order-money-display.ts#L99) |
| `order-money-display.c9bc73c9` | 写死 | 还没有收款或退款。客人付款、平台退款后，每一笔都会列在这里。 | 文字 | [order-money-display.ts:103](../../apps/web/src/lib/order-money-display.ts#L103) |
| `order-money-display.89b2e753` | 写死 | 还没有状态变化的记录。 | 文字 | [order-money-display.ts:106](../../apps/web/src/lib/order-money-display.ts#L106) |
| `order-money-display.cf3ae3f4` | 写死 | 客人取消了订单 | 提示 | [order-money-display.ts:118](../../apps/web/src/lib/order-money-display.ts#L118) |
| `order-money-display.bb67509e` | 写死 | 正在建付款 | 文字 | [order-money-display.ts:127](../../apps/web/src/lib/order-money-display.ts#L127) |
| `order-money-display.1e606310` | 写死 | 等客人付款 | 文字 | [order-money-display.ts:128](../../apps/web/src/lib/order-money-display.ts#L128) |
| `order-money-display.3743b00e` | 写死 | 付款处理中 | 文字 | [order-money-display.ts:129](../../apps/web/src/lib/order-money-display.ts#L129) |
| `order-money-display.43629250` | 写死 | 已付款 | 文字 | [order-money-display.ts:130](../../apps/web/src/lib/order-money-display.ts#L130) |
| `order-money-display.aa99e28a` | 写死 | 已作废（没有付款） | 文字 | [order-money-display.ts:131](../../apps/web/src/lib/order-money-display.ts#L131) |
| `order-money-display.2b765973` | 写死 | 扣款失败 | 提示 | [order-money-display.ts:132](../../apps/web/src/lib/order-money-display.ts#L132)、190 行 |
| `order-money-display.9bc45dc3` | 写死 | 补差价中 | 名称 | [order-money-display.ts:140](../../apps/web/src/lib/order-money-display.ts#L140) |
| `order-money-display.655672ba` | 写死 | 修改待确认 | 名称 | [order-money-display.ts:141](../../apps/web/src/lib/order-money-display.ts#L141) |
| `order-money-display.8ccd9c48` | 写死 | 调整中 | 名称 | [order-money-display.ts:142](../../apps/web/src/lib/order-money-display.ts#L142) |
| `order-money-display.4298f1a1` | 写死 | 已生效 | 名称 | [order-money-display.ts:143](../../apps/web/src/lib/order-money-display.ts#L143) |
| `order-money-display.4aa55b6e` | 写死 | 已拒绝 | 名称 | [order-money-display.ts:144](../../apps/web/src/lib/order-money-display.ts#L144) |
| `order-money-display.af26098a` | 写死 | 超时没确认 | 名称 | [order-money-display.ts:145](../../apps/web/src/lib/order-money-display.ts#L145) |
| `order-money-display.95bcab28` | 写死 | 差价没扣到 | 名称 | [order-money-display.ts:146](../../apps/web/src/lib/order-money-display.ts#L146) |
| `order-money-display.b12e9fe6` | 写死 | 已作废 | 名称 | [order-money-display.ts:147](../../apps/web/src/lib/order-money-display.ts#L147) |
| `order-money-display.9bbbc8d4` | 写死 | 客人申请修改，等你处理 | 文字 | [order-money-display.ts:152](../../apps/web/src/lib/order-money-display.ts#L152) |
| `order-money-display.d47500cf` | 写死 | 客人改了联系信息，已生效 | 文字 | [order-money-display.ts:153](../../apps/web/src/lib/order-money-display.ts#L153) |
| `order-money-display.f576427f` | 写死 | 修改已生效 | 文字 | [order-money-display.ts:154](../../apps/web/src/lib/order-money-display.ts#L154) |
| `order-money-display.daf48ea1` | 写死 | 修改没有通过（超时或平台代为拒绝） | 文字 | [order-money-display.ts:155](../../apps/web/src/lib/order-money-display.ts#L155) |
| `order-money-display.ab2e8623` | 写死 | 订单已取消 | 文字 | [order-money-display.ts:156](../../apps/web/src/lib/order-money-display.ts#L156) |
| `order-money-display.d4a453dd` | 写死 | 订单进入救援改派 | 文字 | [order-money-display.ts:157](../../apps/web/src/lib/order-money-display.ts#L157) |
| `order-money-display.d14cda0c` | 写死 | 需调整司机：{driver\_name} 没有邮箱，系统通知不到，请马上联系他。 | 文字 | [order-money-display.ts:178](../../apps/web/src/lib/order-money-display.ts#L178) |
| `order-money-display.80e720dc` | 写死 | 需调整司机：你们设置了手动发送，系统没有给 {driver\_name} 发邮件，请马上联系他。 | 文字 | [order-money-display.ts:179](../../apps/web/src/lib/order-money-display.ts#L179) |
| `order-money-display.80e8cde8` | 写死 | 需调整司机：系统已发邮件给 {driver\_name}，请确认他已经知道。 | 文字 | [order-money-display.ts:180](../../apps/web/src/lib/order-money-display.ts#L180) |
| `order-money-display.ac94679e` | 写死 | 异议期内 | 名称 | [order-money-display.ts:184](../../apps/web/src/lib/order-money-display.ts#L184) |
| `order-money-display.7d3ae224` | 写死 | 待平台审核 | 名称 | [order-money-display.ts:185](../../apps/web/src/lib/order-money-display.ts#L185) |
| `order-money-display.3ce19fa7` | 写死 | 客人有异议 | 名称 | [order-money-display.ts:186](../../apps/web/src/lib/order-money-display.ts#L186) |
| `order-money-display.031bb4df` | 写死 | 等扣款 | 名称 | [order-money-display.ts:187](../../apps/web/src/lib/order-money-display.ts#L187) |
| `order-money-display.83cd4c9a` | 写死 | 扣款中 | 名称 | [order-money-display.ts:188](../../apps/web/src/lib/order-money-display.ts#L188) |
| `order-money-display.db2c1c1d` | 写死 | 已扣款 | 名称 | [order-money-display.ts:189](../../apps/web/src/lib/order-money-display.ts#L189) |
| `order-money-display.6b8e768d` | 写死 | 已驳回 | 名称 | [order-money-display.ts:191](../../apps/web/src/lib/order-money-display.ts#L191) |
| `order-money-display.b072f360` | 写死 | 已撤回 | 名称 | [order-money-display.ts:192](../../apps/web/src/lib/order-money-display.ts#L192) |
| `order-money-display.4b3c69fd` | 写死 | 等着发 | 名称 | [order-money-display.ts:196](../../apps/web/src/lib/order-money-display.ts#L196) |
| `order-money-display.24ca5573` | 写死 | 处理中 | 名称 | [order-money-display.ts:197](../../apps/web/src/lib/order-money-display.ts#L197) |
| `order-money-display.ebe735bd` | 写死 | 已退 | 名称 | [order-money-display.ts:198](../../apps/web/src/lib/order-money-display.ts#L198) |
| `order-money-display.b8c46cc8` | 写死 | 失败 | 名称 | [order-money-display.ts:199](../../apps/web/src/lib/order-money-display.ts#L199) |
| `order-money-display.8029b075` | 写死 | 客人提了异议 | 文字 | [order-money-display.ts:207](../../apps/web/src/lib/order-money-display.ts#L207) |
| `order-money-display.e651eb19` | 写死 | 没有凭证 | 文字 | [order-money-display.ts:207](../../apps/web/src/lib/order-money-display.ts#L207) |
| `order-money-display.fdb57ff6` | 写死 | 超过对外价 50% | 文字 | [order-money-display.ts:207](../../apps/web/src/lib/order-money-display.ts#L207) |
| `order-money-display.317d9e19` | 写死 | 国际航班 | 文字 | [order-money-display.ts:255](../../apps/web/src/lib/order-money-display.ts#L255) |
| `order-money-display.f7f8c380` | 写死 | 国内航班 | 文字 | [order-money-display.ts:255](../../apps/web/src/lib/order-money-display.ts#L255) |

## 付款组件的接入点（payment-driver.ts）

用在：官网（客人预订） · 订单页（查订单、管理订单）；嵌入预订（合作网站上的组件和嵌入页） · 嵌入预订页（合作网站里的预订页）

文件：`apps/web/src/lib/payment-driver.ts`

| key | 状态 | 中文 | 类型 | 位置 |
| --- | --- | --- | --- | --- |
| `payment-driver.e6c6c3cb` | 写死 | 地址里还有订单令牌 | 错误提示 | [payment-driver.ts:210](../../apps/web/src/lib/payment-driver.ts#L210) |
| `payment-driver.673c3899` | 写死 | Stripe.js 没有加载出来 | 错误提示 | [payment-driver.ts:215](../../apps/web/src/lib/payment-driver.ts#L215) |
| `payment-driver.3f0070eb` | 写死 | 查不到这笔付款 | 错误提示 | [payment-driver.ts:219](../../apps/web/src/lib/payment-driver.ts#L219) |
| `payment-driver.45c8cf1d` | 写死 | 付款表单没有加载出来 | 错误提示 | [payment-driver.ts:230](../../apps/web/src/lib/payment-driver.ts#L230) |

## Stripe 付款出错时给客人看的话（payment-error-texts.ts）

用在：官网（客人预订） · 订单页（查订单、管理订单）；嵌入预订（合作网站上的组件和嵌入页） · 嵌入预订页（合作网站里的预订页）

文件：`apps/web/src/lib/payment-error-texts.ts`

| key | 状态 | 中文 | 类型 | 位置 |
| --- | --- | --- | --- | --- |
| `payment-error.declined` | 已走 key | 您的银行卡被拒绝了。请换一张卡，或联系发卡银行。 | 文字 | [payment-error-texts.ts:31](../../apps/web/src/lib/payment-error-texts.ts#L31) |
| `payment-error.unknown` | 已走 key | 银行没有接受这次付款。请换一张卡，或稍后再试；多次失败请联系客服。 | 文字 | [payment-error-texts.ts:32](../../apps/web/src/lib/payment-error-texts.ts#L32) |
| `payment-error.checkCard` | 已走 key | 请检查银行卡信息后再付。 | 文字 | [payment-error-texts.ts:33](../../apps/web/src/lib/payment-error-texts.ts#L33) |
| `payment-error.numberWrong` | 已走 key | 卡号不正确。请检查后再付。 | 文字 | [payment-error-texts.ts:34](../../apps/web/src/lib/payment-error-texts.ts#L34) |
| `payment-error.cvcWrong` | 已走 key | 安全码不正确。请检查后再付。 | 文字 | [payment-error-texts.ts:35](../../apps/web/src/lib/payment-error-texts.ts#L35) |
| `payment-error.expiryWrong` | 已走 key | 有效期不正确。请检查后再付。 | 文字 | [payment-error-texts.ts:36](../../apps/web/src/lib/payment-error-texts.ts#L36) |
| `payment-error.expired` | 已走 key | 这张卡已过期。请换一张卡。 | 文字 | [payment-error-texts.ts:37](../../apps/web/src/lib/payment-error-texts.ts#L37) |
| `payment-error.notSupported` | 已走 key | 这张卡不支持这笔付款。请换一张卡。 | 文字 | [payment-error-texts.ts:38](../../apps/web/src/lib/payment-error-texts.ts#L38) |
| `payment-error.overLimit` | 已走 key | 这张卡已超过可用额度或次数限制。请换一张卡，或联系发卡银行。 | 文字 | [payment-error-texts.ts:39](../../apps/web/src/lib/payment-error-texts.ts#L39) |
| `payment-error.bankBusy` | 已走 key | 银行暂时没能处理这笔付款。请稍后再试，或换一张卡。 | 文字 | [payment-error-texts.ts:40](../../apps/web/src/lib/payment-error-texts.ts#L40) |
| `payment-error.insufficientFunds` | 已走 key | 您的银行卡余额不足。请换一张卡。 | 文字 | [payment-error-texts.ts:41](../../apps/web/src/lib/payment-error-texts.ts#L41) |
| `payment-error.duplicate` | 已走 key | 银行刚处理过一笔相同的付款，这次没有受理。请等几分钟，刷新页面看订单状态，还是待付款再重新付款。 | 文字 | [payment-error-texts.ts:42](../../apps/web/src/lib/payment-error-texts.ts#L42) |
| `payment-error.authenticationFailed` | 已走 key | 银行验证没有通过。请重新付款并完成验证，或换一张卡。 | 提示 | [payment-error-texts.ts:43](../../apps/web/src/lib/payment-error-texts.ts#L43) |
| `payment-error.authenticationRequired` | 已走 key | 银行要求验证，但这次验证没有完成。请重新付款并完成验证，或换一张卡。 | 提示 | [payment-error-texts.ts:44](../../apps/web/src/lib/payment-error-texts.ts#L44) |
| `payment-error.numberIncomplete` | 已走 key | 卡号不完整。请检查后再付。 | 文字 | [payment-error-texts.ts:45](../../apps/web/src/lib/payment-error-texts.ts#L45) |
| `payment-error.cvcIncomplete` | 已走 key | 安全码不完整。请检查后再付。 | 文字 | [payment-error-texts.ts:46](../../apps/web/src/lib/payment-error-texts.ts#L46) |
| `payment-error.expiryIncomplete` | 已走 key | 有效期不完整。请检查后再付。 | 文字 | [payment-error-texts.ts:47](../../apps/web/src/lib/payment-error-texts.ts#L47) |
| `payment-error.zipWrong` | 已走 key | 邮编不正确。请检查后再付。 | 文字 | [payment-error-texts.ts:48](../../apps/web/src/lib/payment-error-texts.ts#L48) |
| `payment-error.zipIncomplete` | 已走 key | 邮编不完整。请检查后再付。 | 文字 | [payment-error-texts.ts:49](../../apps/web/src/lib/payment-error-texts.ts#L49) |

## 运营后台「供应商、平台员工」各页面共用的文字和校验（platform-display.ts）

用在：供应商后台 · 区域地图（运营后台也用）；运营后台 · 供应商（列表、新建、详情）；运营后台 · 平台员工；运营后台 · 未覆盖需求；运营后台 · 账号安全和角色

文件：`apps/web/src/lib/platform-display.ts`

| key | 状态 | 中文 | 类型 | 位置 |
| --- | --- | --- | --- | --- |
| `platform-display.c44dbe95` | 写死 | {name}（测试） | 名称 | [platform-display.ts:11](../../apps/web/src/lib/platform-display.ts#L11) |
| `platform-display.4471d26a` | 写死 | 测试供应商：只用于验收，不能上架、不参与官网和渠道比价（ADR 0077）。 | 文字 | [platform-display.ts:15](../../apps/web/src/lib/platform-display.ts#L15) |
| `platform-display.cc94f5e6` | 写死 | 请填写邮箱 | 文字 | [platform-display.ts:21](../../apps/web/src/lib/platform-display.ts#L21) |
| `platform-display.87a587fd` | 写死 | 这不是一个邮箱地址 | 文字 | [platform-display.ts:22](../../apps/web/src/lib/platform-display.ts#L22) |
| `platform-display.3623cbfa` | 写死 | 请填写{what} | 文字 | [platform-display.ts:28](../../apps/web/src/lib/platform-display.ts#L28) |
| `platform-display.d1dfbfe3` | 写死 | {what}最多 {NAME\_MAX} 个字 | 文字 | [platform-display.ts:29](../../apps/web/src/lib/platform-display.ts#L29) |
| `platform-display.cbb7ab31` | 写死 | 请填写暂停原因 | 提示 | [platform-display.ts:33](../../apps/web/src/lib/platform-display.ts#L33) |
| `platform-display.a6054e51` | 写死 | 原因最多 {REASON\_MAX} 个字 | 提示 | [platform-display.ts:34](../../apps/web/src/lib/platform-display.ts#L34) |
| `platform-display.6dd5f13e` | 写死 | 待激活 | 名称 | [platform-display.ts:39](../../apps/web/src/lib/platform-display.ts#L39) |
| `platform-display.53caa9ca` | 写死 | 在用 | 名称 | [platform-display.ts:40](../../apps/web/src/lib/platform-display.ts#L40) |
| `platform-display.e2cdeaa4` | 写死 | 已停用 | 名称 | [platform-display.ts:41](../../apps/web/src/lib/platform-display.ts#L41) |
| `platform-display.1f58a648` | 写死 | 什么都能做，包括管理平台员工、看审计日志。人数越少越好，但至少要有两个人，免得一个人忘了密码就没人能处理。 | 文字 | [platform-display.ts:46](../../apps/web/src/lib/platform-display.ts#L46) |
| `platform-display.16c84a6f` | 写死 | 日常运营：管理供应商，处理订单和异常。 | 文字 | [platform-display.ts:47](../../apps/web/src/lib/platform-display.ts#L47) |
| `platform-display.ed836636` | 写死 | 负责供应商入驻：新建供应商、邀请管理员、暂停和恢复。 | 文字 | [platform-display.ts:48](../../apps/web/src/lib/platform-display.ts#L48) |
| `platform-display.c65b1633` | 写死 | 负责销售渠道和加价规则。 | 文字 | [platform-display.ts:49](../../apps/web/src/lib/platform-display.ts#L49) |
| `platform-display.49cca03e` | 写死 | 处理订单、工单和投诉。 | 文字 | [platform-display.ts:50](../../apps/web/src/lib/platform-display.ts#L50) |
| `platform-display.24a5f7b7` | 写死 | 负责对账、结算和付款。 | 文字 | [platform-display.ts:51](../../apps/web/src/lib/platform-display.ts#L51) |
| `platform-display.af026d6d` | 写死 | 负责价格和下单的风险规则。 | 文字 | [platform-display.ts:52](../../apps/web/src/lib/platform-display.ts#L52) |
| `platform-display.e85f5a3f` | 写死 | 维护城市、机场、车站、车型组、附加服务。 | 文字 | [platform-display.ts:53](../../apps/web/src/lib/platform-display.ts#L53) |
| `platform-display.432c98d0` | 写死 | 负责连接器和系统配置，可以看系统状态。 | 文字 | [platform-display.ts:54](../../apps/web/src/lib/platform-display.ts#L54) |
| `platform-display.5d56c9a2` | 写死 | 只能看，不能改。 | 文字 | [platform-display.ts:55](../../apps/web/src/lib/platform-display.ts#L55) |
| `platform-display.063de7ae` | 写死 | 看供应商 | 文字 | [platform-display.ts:63](../../apps/web/src/lib/platform-display.ts#L63) |
| `platform-display.f54867fe` | 写死 | 新建供应商、邀请管理员 | 文字 | [platform-display.ts:64](../../apps/web/src/lib/platform-display.ts#L64) |
| `platform-display.76c5b82a` | 写死 | 改供应商的名称和企业信息 | 文字 | [platform-display.ts:65](../../apps/web/src/lib/platform-display.ts#L65) |
| `platform-display.e0b0b5c5` | 写死 | 签约、开始试运营、暂停和恢复供应商（暂停、清退要另一位同事审核） | 文字 | [platform-display.ts:66](../../apps/web/src/lib/platform-display.ts#L66) |
| `platform-display.0d2576c5` | 写死 | 审核资质、发起合同新版本、处理供应商改名称和登记号的申请 | 文字 | [platform-display.ts:67](../../apps/web/src/lib/platform-display.ts#L67) |
| `platform-display.ac03005e` | 写死 | 审核同事发起的供应商暂停、清退、合同和资料修改（另一位同事审核） | 文字 | [platform-display.ts:68](../../apps/web/src/lib/platform-display.ts#L68) |
| `platform-display.6af9ab07` | 写死 | 查看供应商的商品和价格 | 文字 | [platform-display.ts:69](../../apps/web/src/lib/platform-display.ts#L69) |
| `platform-display.e993b8ea` | 写死 | 报价试算 | 文字 | [platform-display.ts:70](../../apps/web/src/lib/platform-display.ts#L70) |
| `platform-display.7843db97` | 写死 | 看未覆盖需求（客人询价一家都报不出价的地方） | 文字 | [platform-display.ts:71](../../apps/web/src/lib/platform-display.ts#L71) |
| `platform-display.e2798e39` | 写死 | 看主数据 | 文字 | [platform-display.ts:72](../../apps/web/src/lib/platform-display.ts#L72) |
| `platform-display.c2d497c5` | 写死 | 维护主数据 | 文字 | [platform-display.ts:73](../../apps/web/src/lib/platform-display.ts#L73) |
| `platform-display.769c34cb` | 写死 | 管理汇率（立即拉取、确认或放弃变动过大的汇率，发起人工锁定和解锁） | 文字 | [platform-display.ts:74](../../apps/web/src/lib/platform-display.ts#L74) |
| `platform-display.ade773c1` | 写死 | 审核汇率的人工锁定和解锁 | 文字 | [platform-display.ts:75](../../apps/web/src/lib/platform-display.ts#L75) |
| `platform-display.0860d5bb` | 写死 | 看渠道 | 文字 | [platform-display.ts:76](../../apps/web/src/lib/platform-display.ts#L76) |
| `platform-display.ecbf2f05` | 写死 | 管理渠道和加价规则（改加价、停用渠道要另一位同事审核） | 文字 | [platform-display.ts:77](../../apps/web/src/lib/platform-display.ts#L77) |
| `platform-display.1925be2e` | 写死 | 审核渠道的改动 | 文字 | [platform-display.ts:78](../../apps/web/src/lib/platform-display.ts#L78) |
| `platform-display.5654ebc9` | 写死 | 看待审核的改动 | 文字 | [platform-display.ts:79](../../apps/web/src/lib/platform-display.ts#L79) |
| `platform-display.b0546a29` | 写死 | 看订单 | 文字 | [platform-display.ts:80](../../apps/web/src/lib/platform-display.ts#L80) |
| `platform-display.6c8d3518` | 写死 | 手动重推给供应商的 Webhook | 文字 | [platform-display.ts:81](../../apps/web/src/lib/platform-display.ts#L81) |
| `platform-display.73eba78e` | 写死 | 代客人取消和改单、审核事后加收 | 文字 | [platform-display.ts:82](../../apps/web/src/lib/platform-display.ts#L82) |
| `platform-display.e171f93f` | 写死 | 代供应商回传履约（接到客人、完成要另一位同事审核） | 文字 | [platform-display.ts:83](../../apps/web/src/lib/platform-display.ts#L83) |
| `platform-display.2b9e57fa` | 写死 | 审核代传的接到客人和完成 | 文字 | [platform-display.ts:84](../../apps/web/src/lib/platform-display.ts#L84) |
| `platform-display.e32134a9` | 写死 | 代供应商同意或拒绝客人的修改申请（要写原因，有审计） | 文字 | [platform-display.ts:85](../../apps/web/src/lib/platform-display.ts#L85) |
| `platform-display.b02358cc` | 写死 | 核实客人身份后重发官网订单链接（发到新邮箱要另一位同事审核） | 文字 | [platform-display.ts:86](../../apps/web/src/lib/platform-display.ts#L86) |
| `platform-display.fc68cb2c` | 写死 | 审核把订单链接发到新邮箱、代客人改乘客邮箱 | 文字 | [platform-display.ts:87](../../apps/web/src/lib/platform-display.ts#L87) |
| `platform-display.cb1f54ca` | 写死 | 处理退款和扣款的异常、审核多退给客人的取消 | 文字 | [platform-display.ts:88](../../apps/web/src/lib/platform-display.ts#L88) |
| `platform-display.7c33ac7f` | 写死 | 修改平台取消政策（要另一位同事审核） | 文字 | [platform-display.ts:89](../../apps/web/src/lib/platform-display.ts#L89) |
| `platform-display.1db3bff9` | 写死 | 审核平台取消政策的修改 | 文字 | [platform-display.ts:90](../../apps/web/src/lib/platform-display.ts#L90) |
| `platform-display.055f3491` | 写死 | 发起救援改派、给候选供应商发救援单、认定不可抗力 | 文字 | [platform-display.ts:91](../../apps/web/src/lib/platform-display.ts#L91) |
| `platform-display.d0a14f2c` | 写死 | 审核人工指定的救援供应商 | 文字 | [platform-display.ts:92](../../apps/web/src/lib/platform-display.ts#L92) |
| `platform-display.ddd60bf8` | 写死 | 认领和关闭订单异常 | 文字 | [platform-display.ts:93](../../apps/web/src/lib/platform-display.ts#L93) |
| `platform-display.dacb6c41` | 写死 | 看工单 | 文字 | [platform-display.ts:94](../../apps/web/src/lib/platform-display.ts#L94) |
| `platform-display.32c6f074` | 写死 | 处理工单（征求供应商意见、判定和赔付；赔付达到阈值要另一位同事审核） | 文字 | [platform-display.ts:95](../../apps/web/src/lib/platform-display.ts#L95) |
| `platform-display.46e6562a` | 写死 | 审核超过阈值的工单判定 | 文字 | [platform-display.ts:96](../../apps/web/src/lib/platform-display.ts#L96) |
| `platform-display.c6a7a2c1` | 写死 | 修改客人赔付表（要另一位同事审核） | 文字 | [platform-display.ts:97](../../apps/web/src/lib/platform-display.ts#L97) |
| `platform-display.f54ca80e` | 写死 | 审核客人赔付表的修改 | 文字 | [platform-display.ts:98](../../apps/web/src/lib/platform-display.ts#L98) |
| `platform-display.4a833013` | 写死 | 看平台员工 | 文字 | [platform-display.ts:99](../../apps/web/src/lib/platform-display.ts#L99) |
| `platform-display.bab77cc8` | 写死 | 管理平台员工 | 文字 | [platform-display.ts:100](../../apps/web/src/lib/platform-display.ts#L100) |
| `platform-display.3238bf40` | 写死 | 看审计日志 | 文字 | [platform-display.ts:101](../../apps/web/src/lib/platform-display.ts#L101) |
| `platform-display.f53505a5` | 写死 | 看系统状态 | 文字 | [platform-display.ts:102](../../apps/web/src/lib/platform-display.ts#L102) |
| `platform-display.d54c19b0` | 写死 | 管理第三方密钥（在后台填写、更换、清空和测试谷歌地图、Stripe 的密钥） | 文字 | [platform-display.ts:103](../../apps/web/src/lib/platform-display.ts#L103) |
| `platform-display.4aa89762` | 写死 | 看角色 | 文字 | [platform-display.ts:104](../../apps/web/src/lib/platform-display.ts#L104) |
| `platform-display.f5596a7e` | 写死 | 新建角色、发起角色的修改（要另一位超级管理员审核） | 文字 | [platform-display.ts:105](../../apps/web/src/lib/platform-display.ts#L105) |
| `platform-display.4f54702a` | 写死 | 审核角色的修改 | 文字 | [platform-display.ts:106](../../apps/web/src/lib/platform-display.ts#L106) |
| `platform-display.36a1b371` | 写死 | 看供应商账单和付款批次 | 文字 | [platform-display.ts:107](../../apps/web/src/lib/platform-display.ts#L107) |
| `platform-display.b01c742f` | 写死 | 出账、答复供应商的异议、作废重出、发起付款（要另一位同事审核）、锁定付款批次 | 文字 | [platform-display.ts:108](../../apps/web/src/lib/platform-display.ts#L108) |
| `platform-display.d716a2b0` | 写死 | 审核付款给供应商 | 文字 | [platform-display.ts:109](../../apps/web/src/lib/platform-display.ts#L109) |
| `platform-display.997f90b7` | 写死 | 看通知记录和通知模板 | 文字 | [platform-display.ts:110](../../apps/web/src/lib/platform-display.ts#L110) |
| `platform-display.c351d6d2` | 写死 | 手动重试发送失败的通知 | 文字 | [platform-display.ts:111](../../apps/web/src/lib/platform-display.ts#L111) |
| `platform-display.c7bcb45e` | 写死 | 看客人留下联系方式的人工报价申请（打开详情看联系方式，有审计） | 文字 | [platform-display.ts:112](../../apps/web/src/lib/platform-display.ts#L112) |
| `platform-display.d1efb10d` | 写死 | 跟进人工报价申请（指派、改状态、写备注） | 文字 | [platform-display.ts:113](../../apps/web/src/lib/platform-display.ts#L113) |
| `platform-display.deb3bcf6` | 写死 | 看官网设置 | 文字 | [platform-display.ts:114](../../apps/web/src/lib/platform-display.ts#L114) |
| `platform-display.d4582b06` | 写死 | 修改官网设置（客服 WhatsApp 号码） | 文字 | [platform-display.ts:115](../../apps/web/src/lib/platform-display.ts#L115) |
| `platform-display.be714a18` | 写死 | 看嵌入组件（嵌入码和域名白名单） | 文字 | [platform-display.ts:116](../../apps/web/src/lib/platform-display.ts#L116) |
| `platform-display.f83da62a` | 写死 | 管理嵌入组件（生成嵌入码、改域名白名单、停用） | 文字 | [platform-display.ts:117](../../apps/web/src/lib/platform-display.ts#L117) |
| `platform-display.31438f26` | 写死 | 管理供应商（新建、邀请管理员、改名称和企业信息、审核资质和合同、签约和试运营、暂停和恢复；暂停、清退、合同、供应商的资料修改要另一位同事审核） | 文字 | [platform-display.ts:138](../../apps/web/src/lib/platform-display.ts#L138) |
| `platform-display.2148b7b1` | 写死 | 系统不接受这个邮箱地址。请核对有没有写错：@ 前面只能是英文字母、数字和常见符号，@ 后面要是完整的域名（如 example.com）。 | 文字 | [platform-display.ts:172](../../apps/web/src/lib/platform-display.ts#L172) |

## 两个后台（portal.ts）

用在：供应商后台 · Webhook 设置（运营后台的推送记录也在这里）；供应商后台 · 价格规则总览；供应商后台 · 企业信息；供应商后台 · 公司；供应商后台 · 区域列表；供应商后台 · 区域地图（运营后台也用）；供应商后台 · 区域编辑；供应商后台 · 司机和车辆；供应商后台 · 商品列表；供应商后台 · 商品编辑；供应商后台 · 工单；供应商后台 · 收款账户；供应商后台 · 救援单和扣款；供应商后台 · 服务表现；供应商后台 · 订单（列表、详情）；供应商后台 · 账单；供应商后台 · 通知（运营后台的通知中心、通知模板也在这里）；供应商后台 · 首页；司机页 · 司机任务页；官网（客人预订） · 多日行程报价页（/book/trip）；官网（客人预订） · 官网外框（页头、页脚、出错页）；官网（客人预订） · 旧预订地址跳转；官网（客人预订） · 法律文案（特定商取引法に基づく表記、キャンセルポリシー、プライバシーポリシー）；官网（客人预订） · 订单页（查订单、管理订单）；官网（客人预订） · 预订页（/book）；嵌入预订（合作网站上的组件和嵌入页） · 嵌入预订页（合作网站里的预订页）；登录和账号（两个后台共用） · 两步验证；登录和账号（两个后台共用） · 修改密码；登录和账号（两个后台共用） · 找不到页面；登录和账号（两个后台共用） · 登录；登录和账号（两个后台共用） · 设置密码（接受邀请、重设密码）；运营后台 · 主数据 · 地点；运营后台 · 主数据 · 城市；运营后台 · 主数据 · 车型组和附加服务；运营后台 · 主数据列表（城市、地点、车型组、附加服务）；运营后台 · 主数据编辑（共用表单）；运营后台 · 人工报价；运营后台 · 供应商（列表、新建、详情）；运营后台 · 共享区域去重；运营后台 · 取消政策；运营后台 · 商品（只读查看）；运营后台 · 处理导入的机场；运营后台 · 官网设置；运营后台 · 嵌入组件；运营后台 · 工单详情；运营后台 · 工单（列表、新建）；运营后台 · 常用线路（列表、新建、详情）；运营后台 · 平台员工；运营后台 · 异常队列；运营后台 · 待审核；运营后台 · 报价试算；运营后台 · 收款账户审核和银行文件；运营后台 · 救援；运营后台 · 未覆盖需求；运营后台 · 汇率；运营后台 · 渠道；运营后台 · 系统设置（审计日志、系统状态）；运营后台 · 订单（列表、详情）；运营后台 · 财务结算（账单、付款批次）；运营后台 · 账号安全和角色；运营后台 · 资质审核；运营后台 · 赔付表；运营后台 · 首页

文件：`apps/web/src/lib/portal.ts`

| key | 状态 | 中文 | 类型 | 位置 |
| --- | --- | --- | --- | --- |
| `portal.8a69ee33` | 写死 | 供应商后台 | 名称 | [portal.ts:28](../../apps/web/src/lib/portal.ts#L28) |
| `portal.2e4d0678` | 写死 | 平台管理员请从此登录 | 名称 | [portal.ts:37](../../apps/web/src/lib/portal.ts#L37) |
| `portal.e2312e4d` | 写死 | 运营后台 | 名称 | [portal.ts:41](../../apps/web/src/lib/portal.ts#L41) |
| `portal.933bebf5` | 写死 | 我是供应商，去供应商后台登录 | 名称 | [portal.ts:50](../../apps/web/src/lib/portal.ts#L50) |

## 价格日历的月份、格子和选日期（price-calendar.ts）

用在：供应商后台 · 商品编辑；运营后台 · 商品（只读查看）；运营后台 · 报价试算

文件：`apps/web/src/lib/price-calendar.ts`

| key | 状态 | 中文 | 类型 | 位置 |
| --- | --- | --- | --- | --- |
| `price-calendar.649d483e` | 写死 | {…} 年 {…} 月 | 标题 | [price-calendar.ts:52](../../apps/web/src/lib/price-calendar.ts#L52) |
| `price-calendar.7d634b5c` | 写死 | {…} 月 {…} 日{…} | 文字 | [price-calendar.ts:62](../../apps/web/src/lib/price-calendar.ts#L62) |
| `price-calendar.ba163597` | 写死 | 止 | 文字 | [price-calendar.ts:76](../../apps/web/src/lib/price-calendar.ts#L76) |
| `price-calendar.e025cc45` | 写死 | 起 | 文字 | [price-calendar.ts:76](../../apps/web/src/lib/price-calendar.ts#L76) |
| `price-calendar.7f5b8270` | 写死 | 调完和基础价一样 | 文字 | [price-calendar.ts:149](../../apps/web/src/lib/price-calendar.ts#L149) |
| `price-calendar.afce6369` | 写死 | 上调 | 文字 | [price-calendar.ts:149](../../apps/web/src/lib/price-calendar.ts#L149) |
| `price-calendar.ff615c66` | 写死 | 下调 | 文字 | [price-calendar.ts:149](../../apps/web/src/lib/price-calendar.ts#L149) |

## 「价格规则」页签的表格模型（price-form.ts）

用在：供应商后台 · 企业信息；供应商后台 · 公司；供应商后台 · 商品编辑；供应商后台 · 工单；供应商后台 · 收款账户；供应商后台 · 救援单和扣款；供应商后台 · 订单（列表、详情）；供应商后台 · 账单；供应商后台 · 首页；运营后台 · 人工报价；运营后台 · 供应商（列表、新建、详情）；运营后台 · 取消政策；运营后台 · 商品（只读查看）；运营后台 · 工单详情；运营后台 · 工单（列表、新建）；运营后台 · 异常队列；运营后台 · 待审核；运营后台 · 报价试算；运营后台 · 收款账户审核和银行文件；运营后台 · 救援；运营后台 · 汇率；运营后台 · 渠道；运营后台 · 系统设置（审计日志、系统状态）；运营后台 · 订单（列表、详情）；运营后台 · 财务结算（账单、付款批次）；运营后台 · 账号安全和角色；运营后台 · 赔付表；运营后台 · 首页

文件：`apps/web/src/lib/price-form.ts`

| key | 状态 | 中文 | 类型 | 位置 |
| --- | --- | --- | --- | --- |
| `price-form.1c843ff0` | 写死 | 起步里程 | 文字 | [price-form.ts:80](../../apps/web/src/lib/price-form.ts#L80) |
| `price-form.1c8d737d` | 写死 | 最低消费 | 文字 | [price-form.ts:80](../../apps/web/src/lib/price-form.ts#L80) |
| `price-form.1d4bf233` | 写死 | 套餐公里 | 文字 | [price-form.ts:80](../../apps/web/src/lib/price-form.ts#L80) |
| `price-form.3e5bcc4b` | 写死 | 套餐价 | 文字 | [price-form.ts:80](../../apps/web/src/lib/price-form.ts#L80) |
| `price-form.3fdef88b` | 写死 | 超公里每公里 | 文字 | [price-form.ts:80](../../apps/web/src/lib/price-form.ts#L80) |
| `price-form.48109a89` | 写死 | 含公里数 | 文字 | [price-form.ts:80](../../apps/web/src/lib/price-form.ts#L80) |
| `price-form.525a2a08` | 写死 | 超时每小时 | 文字 | [price-form.ts:80](../../apps/web/src/lib/price-form.ts#L80) |
| `price-form.546e28f0` | 写死 | 超出每分钟 | 文字 | [price-form.ts:80](../../apps/web/src/lib/price-form.ts#L80) |
| `price-form.7fe663b1` | 写死 | 起步时长 | 文字 | [price-form.ts:80](../../apps/web/src/lib/price-form.ts#L80) |
| `price-form.a1e19e23` | 写死 | 超出每公里 | 文字 | [price-form.ts:80](../../apps/web/src/lib/price-form.ts#L80) |
| `price-form.fe37eefa` | 写死 | 基础价 | 文字 | [price-form.ts:80](../../apps/web/src/lib/price-form.ts#L80) |
| `price-form.73f00075` | 写死 | 含公里数和超出每公里要一起填，或者都不填 | 文字 | [price-form.ts:91](../../apps/web/src/lib/price-form.ts#L91) |
| `price-form.68c96492` | 写死 | 含公里数请填 1 到 {…} 之间的整数 | 文字 | [price-form.ts:93](../../apps/web/src/lib/price-form.ts#L93) |
| `price-form.b3fb99d9` | 写死 | 起步价 | 文字 | [price-form.ts:105](../../apps/web/src/lib/price-form.ts#L105) |
| `price-form.5ac71c53` | 写死 | {…}金额不能有小数 | 文字 | [price-form.ts:210](../../apps/web/src/lib/price-form.ts#L210) |
| `price-form.af01883e` | 写死 | {currency} 最多 {digits} 位小数 | 文字 | [price-form.ts:210](../../apps/web/src/lib/price-form.ts#L210) |
| `price-form.64fdb5ae` | 写死 | 请填数字 | 文字 | [price-form.ts:225](../../apps/web/src/lib/price-form.ts#L225)、255、264、268 行 |
| `price-form.ca1ac7de` | 写死 | 超出每公里不能是负数 | 文字 | [price-form.ts:225](../../apps/web/src/lib/price-form.ts#L225) |
| `price-form.d226badf` | 写死 | 超出每公里最多 {…} | 文字 | [price-form.ts:228](../../apps/web/src/lib/price-form.ts#L228) |
| `price-form.168fc2f3` | 写死 | 请填{name}{…} | 文字 | [price-form.ts:247](../../apps/web/src/lib/price-form.ts#L247) |
| `price-form.310082b2` | 写死 | ，不另收请填 0 | 文字 | [price-form.ts:247](../../apps/web/src/lib/price-form.ts#L247) |
| `price-form.373e81b9` | 写死 | {name}不能是负数 | 文字 | [price-form.ts:251](../../apps/web/src/lib/price-form.ts#L251) |
| `price-form.19f749c6` | 写死 | {name}最多 {…} | 文字 | [price-form.ts:258](../../apps/web/src/lib/price-form.ts#L258) |
| `price-form.dfbee73d` | 写死 | {name}要大于 0 | 文字 | [price-form.ts:259](../../apps/web/src/lib/price-form.ts#L259) |
| `price-form.e042e248` | 写死 | 请填 0 到 {…} 之间的数，最多 1 位小数 | 文字 | [price-form.ts:264](../../apps/web/src/lib/price-form.ts#L264) |
| `price-form.fe346593` | 写死 | 请填 {min} 到 {max} 之间的整数 | 文字 | [price-form.ts:268](../../apps/web/src/lib/price-form.ts#L268) |
| `price-form.7e13d9b8` | 写死 | 请填开始日期 | 文字 | [price-form.ts:274](../../apps/web/src/lib/price-form.ts#L274) |
| `price-form.9a67d878` | 写死 | 这不是一个日期，请按 2026-10-08 的格式填写 | 文字 | [price-form.ts:275](../../apps/web/src/lib/price-form.ts#L275)、276 行 |
| `price-form.ee9487c0` | 写死 | 结束日期不能早于开始日期 | 文字 | [price-form.ts:277](../../apps/web/src/lib/price-form.ts#L277) |
| `price-form.c8bf57b3` | 写死 | 起步价是 0 时，请填最低消费 | 文字 | [price-form.ts:279](../../apps/web/src/lib/price-form.ts#L279) |
| `price-form.3cd44cda` | 写死 | 这一行不符合要求（{…}） | 文字 | [price-form.ts:292](../../apps/web/src/lib/price-form.ts#L292) |
| `price-form.3ea88e5e` | 写死 | 最低消费比起步价低，不会起作用。 | 文字 | [price-form.ts:317](../../apps/web/src/lib/price-form.ts#L317) |
| `price-form.0c5a39d3` | 写死 | 将删除 | 文字 | [price-form.ts:450](../../apps/web/src/lib/price-form.ts#L450) |
| `price-form.dbc86be3` | 写死 | 和别的价格日期重叠 | 文字 | [price-form.ts:452](../../apps/web/src/lib/price-form.ts#L452) |
| `price-form.bca47704` | 写死 | 新的，未保存 | 文字 | [price-form.ts:453](../../apps/web/src/lib/price-form.ts#L453) |
| `price-form.9c065ccc` | 写死 | 改过，未保存 | 文字 | [price-form.ts:454](../../apps/web/src/lib/price-form.ts#L454) |
| `price-form.eb143a64` | 写死 | 没有价格 | 文字 | [price-form.ts:455](../../apps/web/src/lib/price-form.ts#L455)、457 行 |
| `price-form.a1118793` | 写死 | 已停用 | 文字 | [price-form.ts:458](../../apps/web/src/lib/price-form.ts#L458) |
| `price-form.5bdeac6f` | 写死 | 已过期 | 文字 | [price-form.ts:459](../../apps/web/src/lib/price-form.ts#L459) |
| `price-form.7c7d646f` | 写死 | {validFrom} 起生效 | 文字 | [price-form.ts:460](../../apps/web/src/lib/price-form.ts#L460) |
| `price-form.f73db8c0` | 写死 | {validTo} 到期，之后没有价格 | 文字 | [price-form.ts:464](../../apps/web/src/lib/price-form.ts#L464) |
| `price-form.78fe2909` | 写死 | 生效中 | 文字 | [price-form.ts:466](../../apps/web/src/lib/price-form.ts#L466) |
| `price-form.ae7c6284` | 写死 | 每单 {…}，不看里程和时长。 | 文字 | [price-form.ts:516](../../apps/web/src/lib/price-form.ts#L516) |
| `price-form.3b6b6f09` | 写死 | {…} 公里 | 文字 | [price-form.ts:518](../../apps/web/src/lib/price-form.ts#L518) |
| `price-form.67d04291` | 写死 | 起步价里不含里程 | 文字 | [price-form.ts:518](../../apps/web/src/lib/price-form.ts#L518) |
| `price-form.9745f356` | 写死 | 起步价里不含时长 | 文字 | [price-form.ts:518](../../apps/web/src/lib/price-form.ts#L518) |
| `price-form.d295942f` | 写死 | {startMinutes} 分钟 | 文字 | [price-form.ts:518](../../apps/web/src/lib/price-form.ts#L518) |
| `price-form.47bf86c2` | 写死 | 起步价 {…}（不含里程和时长） | 文字 | [price-form.ts:519](../../apps/web/src/lib/price-form.ts#L519) |
| `price-form.99866cbb` | 写死 | 以内 | 文字 | [price-form.ts:519](../../apps/web/src/lib/price-form.ts#L519) |
| `price-form.34aa840b` | 写死 | 每公里 {…}（不足 1 公里按比例） | 文字 | [price-form.ts:520](../../apps/web/src/lib/price-form.ts#L520) |
| `price-form.389c7c63` | 写死 | 每分钟 {…} | 文字 | [price-form.ts:520](../../apps/web/src/lib/price-form.ts#L520) |
| `price-form.7a3b5a9b` | 写死 | 超出里程不另收 | 文字 | [price-form.ts:520](../../apps/web/src/lib/price-form.ts#L520) |
| `price-form.e2e7a4d8` | 写死 | 超出时长不另收 | 文字 | [price-form.ts:520](../../apps/web/src/lib/price-form.ts#L520) |
| `price-form.2972af97` | 写死 | ；最少收 {…} | 文字 | [price-form.ts:522](../../apps/web/src/lib/price-form.ts#L522) |
| `price-form.544a45f2` | 写死 | {within}；超出的部分{…}{…}。按预估的里程和时长报价，不按实际跑的结算。例：预估 {…} 公里、{…} 分钟 = {…}。 | 文字 | [price-form.ts:522](../../apps/web/src/lib/price-form.ts#L522) |
| `price-form.1874272f` | 写死 | 经停点在这个区域加 {…}，同一区域一单只加一次（报价时加进一口价）。 | 文字 | [price-form.ts:524](../../apps/web/src/lib/price-form.ts#L524) |
| `price-form.e557024d` | 写死 | {…} 小时机场套餐 {…}（已含这一端的机场加价；含公里、超时、超公里没填的同普通套餐）。 | 文字 | [price-form.ts:526](../../apps/web/src/lib/price-form.ts#L526) |
| `price-form.d8bc74fd` | 写死 | 上车点在这个区域加 {…}，下车点在这个区域加 {…}（报价时加进一口价）。 | 文字 | [price-form.ts:527](../../apps/web/src/lib/price-form.ts#L527) |
| `price-form.5d630933` | 写死 | 超公里每公里 {…} | 文字 | [price-form.ts:528](../../apps/web/src/lib/price-form.ts#L528) |
| `price-form.959dab98` | 写死 | 超时不另收 | 文字 | [price-form.ts:528](../../apps/web/src/lib/price-form.ts#L528) |
| `price-form.bd7036cc` | 写死 | 超时每小时 {…} | 文字 | [price-form.ts:528](../../apps/web/src/lib/price-form.ts#L528) |
| `price-form.d71b3d0d` | 写死 | 超公里不另收 | 文字 | [price-form.ts:528](../../apps/web/src/lib/price-form.ts#L528) |
| `price-form.23754d19` | 写死 | {…} 小时、{packageKm} 公里以内 {…}；{…}（超出的部分服务结束后按实际结算，不足 1 小时、1 公里的按比例算）。 | 文字 | [price-form.ts:529](../../apps/web/src/lib/price-form.ts#L529) |
| `price-form.0f63807b` | 写死 | 现在是停用的，不会用来报价。 | 文字 | [price-form.ts:533](../../apps/web/src/lib/price-form.ts#L533) |
| `price-form.acf757e4` | 写死 | {validFrom} 至 {validTo} 有效。 | 文字 | [price-form.ts:533](../../apps/web/src/lib/price-form.ts#L533) |
| `price-form.d587922a` | 写死 | {validFrom} 起一直有效。 | 文字 | [price-form.ts:533](../../apps/web/src/lib/price-form.ts#L533) |
| `price-form.04152fc4` | 写死 | 每单 {…}，含 {includedKm} 公里，超出不另收。 | 文字 | [price-form.ts:542](../../apps/web/src/lib/price-form.ts#L542) |
| `price-form.69fb2f08` | 写死 | 每单 {…}，含 {includedKm} 公里，超出每公里 {…}（不足 1 公里按 1 公里）。按报价时的路线距离算进一口价，客人付的就是这一个价，车开绕路不另收。例：路线 {…} 公里 = {…} + {over} 公里 × {…} = {…}。 | 文字 | [price-form.ts:546](../../apps/web/src/lib/price-form.ts#L546) |
| `price-form.41f939ca` | 写死 | {text} 起 | 文字 | [price-form.ts:553](../../apps/web/src/lib/price-form.ts#L553) |

## 后台（pricing-basis-display.ts）

用在：供应商后台 · Webhook 设置（运营后台的推送记录也在这里）；供应商后台 · 价格规则总览；供应商后台 · 企业信息；供应商后台 · 公司；供应商后台 · 区域列表；供应商后台 · 区域地图（运营后台也用）；供应商后台 · 区域编辑；供应商后台 · 司机和车辆；供应商后台 · 商品列表；供应商后台 · 商品编辑；供应商后台 · 工单；供应商后台 · 收款账户；供应商后台 · 救援单和扣款；供应商后台 · 服务表现；供应商后台 · 订单（列表、详情）；供应商后台 · 账单；供应商后台 · 通知（运营后台的通知中心、通知模板也在这里）；供应商后台 · 首页；司机页 · 司机任务页；官网（客人预订） · 多日行程报价页（/book/trip）；官网（客人预订） · 官网外框（页头、页脚、出错页）；官网（客人预订） · 旧预订地址跳转；官网（客人预订） · 法律文案（特定商取引法に基づく表記、キャンセルポリシー、プライバシーポリシー）；官网（客人预订） · 订单页（查订单、管理订单）；官网（客人预订） · 预订页（/book）；嵌入预订（合作网站上的组件和嵌入页） · 嵌入预订页（合作网站里的预订页）；登录和账号（两个后台共用） · 修改密码；登录和账号（两个后台共用） · 找不到页面；运营后台 · 主数据 · 车型组和附加服务；运营后台 · 主数据列表（城市、地点、车型组、附加服务）；运营后台 · 主数据编辑（共用表单）；运营后台 · 人工报价；运营后台 · 供应商（列表、新建、详情）；运营后台 · 共享区域去重；运营后台 · 取消政策；运营后台 · 商品（只读查看）；运营后台 · 处理导入的机场；运营后台 · 官网设置；运营后台 · 嵌入组件；运营后台 · 工单详情；运营后台 · 工单（列表、新建）；运营后台 · 常用线路（列表、新建、详情）；运营后台 · 平台员工；运营后台 · 异常队列；运营后台 · 待审核；运营后台 · 报价试算；运营后台 · 收款账户审核和银行文件；运营后台 · 救援；运营后台 · 未覆盖需求；运营后台 · 汇率；运营后台 · 渠道；运营后台 · 系统设置（审计日志、系统状态）；运营后台 · 订单（列表、详情）；运营后台 · 财务结算（账单、付款批次）；运营后台 · 账号安全和角色；运营后台 · 资质审核；运营后台 · 赔付表；运营后台 · 首页

文件：`apps/web/src/lib/pricing-basis-display.ts`

| key | 状态 | 中文 | 类型 | 位置 |
| --- | --- | --- | --- | --- |
| `pricing-basis-display.2356e355` | 写死 | 一口价 | 文字 | [pricing-basis-display.ts:13](../../apps/web/src/lib/pricing-basis-display.ts#L13) |
| `pricing-basis-display.6605850b` | 写死 | 一口价 + 区域外里程费 | 文字 | [pricing-basis-display.ts:14](../../apps/web/src/lib/pricing-basis-display.ts#L14) |
| `pricing-basis-display.d40d8589` | 写死 | 计程价（起步价 + 每公里） | 文字 | [pricing-basis-display.ts:15](../../apps/web/src/lib/pricing-basis-display.ts#L15) |
| `pricing-basis-display.b49f4ea2` | 写死 | 路线约 {…} 公里（报价时） | 文字 | [pricing-basis-display.ts:33](../../apps/web/src/lib/pricing-basis-display.ts#L33) |
| `pricing-basis-display.5c46f1b5` | 写死 | 区域外 {km} 公里 × {per\_km} = {fee}（已含在基础价里） | 文字 | [pricing-basis-display.ts:35](../../apps/web/src/lib/pricing-basis-display.ts#L35) |
| `pricing-basis-display.17aa4936` | 写死 | ，扣掉一口价含的 {included\_km} 公里 | 文字 | [pricing-basis-display.ts:36](../../apps/web/src/lib/pricing-basis-display.ts#L36) |
| `pricing-basis-display.f382ada0` | 写死 | {route}{…}；不足 1 公里按 1 公里 | 文字 | [pricing-basis-display.ts:36](../../apps/web/src/lib/pricing-basis-display.ts#L36) |
| `pricing-basis-display.097f7e69` | 写死 | 起步价 {start\_price} + {km} 公里 × {per\_km} = {fee}（已含在基础价里） | 文字 | [pricing-basis-display.ts:38](../../apps/web/src/lib/pricing-basis-display.ts#L38) |
| `pricing-basis-display.ba95043f` | 写死 | {route}；不足 1 公里按 1 公里 | 文字 | [pricing-basis-display.ts:39](../../apps/web/src/lib/pricing-basis-display.ts#L39) |

## 商品在界面上怎么写（product-display.ts）

用在：供应商后台 · 价格规则总览；供应商后台 · 企业信息；供应商后台 · 公司；供应商后台 · 区域地图（运营后台也用）；供应商后台 · 区域编辑；供应商后台 · 商品列表；供应商后台 · 商品编辑；供应商后台 · 工单；供应商后台 · 收款账户；供应商后台 · 救援单和扣款；供应商后台 · 订单（列表、详情）；供应商后台 · 账单；供应商后台 · 首页；运营后台 · 人工报价；运营后台 · 供应商（列表、新建、详情）；运营后台 · 取消政策；运营后台 · 商品（只读查看）；运营后台 · 工单详情；运营后台 · 工单（列表、新建）；运营后台 · 异常队列；运营后台 · 待审核；运营后台 · 报价试算；运营后台 · 收款账户审核和银行文件；运营后台 · 救援；运营后台 · 汇率；运营后台 · 渠道；运营后台 · 系统设置（审计日志、系统状态）；运营后台 · 订单（列表、详情）；运营后台 · 财务结算（账单、付款批次）；运营后台 · 账号安全和角色；运营后台 · 赔付表；运营后台 · 首页

文件：`apps/web/src/lib/product-display.ts`

| key | 状态 | 中文 | 类型 | 位置 |
| --- | --- | --- | --- | --- |
| `product-display.5d953017` | 写死 | 未命名的{…}商品 | 文字 | [product-display.ts:34](../../apps/web/src/lib/product-display.ts#L34) |
| `product-display.64072e32` | 写死 | 港元 | 文字 | [product-display.ts:51](../../apps/web/src/lib/product-display.ts#L51) |
| `product-display.80691f68` | 写死 | 人民币 | 文字 | [product-display.ts:51](../../apps/web/src/lib/product-display.ts#L51) |
| `product-display.a089e7fb` | 写死 | 日元 | 文字 | [product-display.ts:51](../../apps/web/src/lib/product-display.ts#L51) |
| `product-display.a3208885` | 写死 | 新加坡元 | 文字 | [product-display.ts:51](../../apps/web/src/lib/product-display.ts#L51) |
| `product-display.e6d6d344` | 写死 | 新台币 | 文字 | [product-display.ts:51](../../apps/web/src/lib/product-display.ts#L51) |
| `product-display.e96cd5dc` | 写死 | 美元 | 文字 | [product-display.ts:51](../../apps/web/src/lib/product-display.ts#L51) |
| `product-display.efd5fee2` | 写死 | 韩元 | 文字 | [product-display.ts:51](../../apps/web/src/lib/product-display.ts#L51) |
| `product-display.f9488bb2` | 写死 | 泰铢 | 文字 | [product-display.ts:51](../../apps/web/src/lib/product-display.ts#L51) |
| `product-display.cc80f529` | 写死 | 中文 | 文字 | [product-display.ts:54](../../apps/web/src/lib/product-display.ts#L54) |
| `product-display.146494cf` | 写死 | {passengers} 人 {luggage} 件 | 文字 | [product-display.ts:71](../../apps/web/src/lib/product-display.ts#L71) |
| `product-display.0e11520a` | 写死 | 请填金额，只能是数字，不能是负数 | 提示 | [product-display.ts:111](../../apps/web/src/lib/product-display.ts#L111) |
| `product-display.0a4f2588` | 写死 | {currency} 最多 {digits} 位小数 | 提示 | [product-display.ts:118](../../apps/web/src/lib/product-display.ts#L118) |
| `product-display.1c6929d9` | 写死 | {…}没有小数，请填整数 | 提示 | [product-display.ts:118](../../apps/web/src/lib/product-display.ts#L118) |
| `product-display.aee81116` | 写死 | 这种币种 | 提示 | [product-display.ts:118](../../apps/web/src/lib/product-display.ts#L118) |
| `product-display.83a37f86` | 写死 | 金额太大了，请检查是不是多打了几个零 | 提示 | [product-display.ts:119](../../apps/web/src/lib/product-display.ts#L119) |
| `product-display.aa26a9a0` | 写死 | 其他检查 | 名称 | [product-display.ts:131](../../apps/web/src/lib/product-display.ts#L131) |
| `product-display.bb5c8816` | 写死 | 供应商需要的话把它画进基础价、行程加价或上下车加价区域 | 文字 | [product-display.ts:177](../../apps/web/src/lib/product-display.ts#L177) |
| `product-display.f7c96864` | 写死 | 供应商的管理员可以在供应商后台重新启用 | 文字 | [product-display.ts:178](../../apps/web/src/lib/product-display.ts#L178) |
| `product-display.03ab7ae9` | 写死 | 需要平台在主数据里处理 | 文字 | [product-display.ts:179](../../apps/web/src/lib/product-display.ts#L179) |
| `product-display.90c48f5c` | 写死 | 需要平台在主数据里处理，或由供应商在它现在的城市新建一个商品 | 文字 | [product-display.ts:180](../../apps/web/src/lib/product-display.ts#L180) |
| `product-display.ca78ed5b` | 写死 | 需要的话到区域页面把它画进基础价、行程加价或上下车加价区域 | 说明 | [product-display.ts:188](../../apps/web/src/lib/product-display.ts#L188) |
| `product-display.abf4f618` | 写死 | 接站指引 | 文字 | [product-display.ts:200](../../apps/web/src/lib/product-display.ts#L200) |
| `product-display.f084ec31` | 写死 | 接机指引 | 文字 | [product-display.ts:200](../../apps/web/src/lib/product-display.ts#L200) |
| `product-display.dfb77e09` | 写死 | 请联系你们的管理员 | 文字 | [product-display.ts:201](../../apps/web/src/lib/product-display.ts#L201) |
| `product-display.1cd12486` | 写死 | 请联系平台运营 | 文字 | [product-display.ts:202](../../apps/web/src/lib/product-display.ts#L202) |
| `product-display.c619c76d` | 写死 | 子品牌「{brandName}」已停用 | 文字 | [product-display.ts:215](../../apps/web/src/lib/product-display.ts#L215) |
| `product-display.9486b2c0` | 写死 | 城市「{cityName}」已被平台停用 | 文字 | [product-display.ts:216](../../apps/web/src/lib/product-display.ts#L216) |
| `product-display.a52cfc7c` | 写死 | 这个商品没有接送点 | 文字 | [product-display.ts:217](../../apps/web/src/lib/product-display.ts#L217) |
| `product-display.4e2b2287` | 写死 | 接送点「{…}」已被平台停用 | 文字 | [product-display.ts:218](../../apps/web/src/lib/product-display.ts#L218) |
| `product-display.2500ce7a` | 写死 | 请联系平台运营，或在它现在的城市新建一个商品 | 文字 | [product-display.ts:220](../../apps/web/src/lib/product-display.ts#L220) |
| `product-display.cce0e1ad` | 写死 | 接送点「{…}」已被平台改到了别的城市，不在「{cityName}」了 | 文字 | [product-display.ts:220](../../apps/web/src/lib/product-display.ts#L220) |
| `product-display.7197c537` | 写死 | 还没有选服务区域 | 文字 | [product-display.ts:221](../../apps/web/src/lib/product-display.ts#L221) |
| `product-display.0194aae4` | 写死 | 选的服务区域里有 {disabled} 个已停用，请重新启用或移除 | 文字 | [product-display.ts:223](../../apps/web/src/lib/product-display.ts#L223) |
| `product-display.57cecc5e` | 写死 | 选的服务区域里有 {…} 个的业务类型不再适用于{category}，请移除 | 文字 | [product-display.ts:224](../../apps/web/src/lib/product-display.ts#L224) |
| `product-display.cf1cc4b1` | 写死 | 还没有选车型组 | 文字 | [product-display.ts:225](../../apps/web/src/lib/product-display.ts#L225) |
| `product-display.8823ccd0` | 写死 | 选的车型组里有 {…} 个已被平台停用，请移除 | 文字 | [product-display.ts:226](../../apps/web/src/lib/product-display.ts#L226) |
| `product-display.3d439485` | 写死 | 有 {…} 个车型组选的「人数 / 行李数」平台已经取消，请重新选择 | 文字 | [product-display.ts:227](../../apps/web/src/lib/product-display.ts#L227) |
| `product-display.c194a2ac` | 写死 | 还没有填调度人 | 文字 | [product-display.ts:228](../../apps/web/src/lib/product-display.ts#L228) |
| `product-display.02cb3c77` | 写死 | 还没有填服务时间 | 文字 | [product-display.ts:230](../../apps/web/src/lib/product-display.ts#L230) |
| `product-display.78ebdb20` | 写死 | 还没有填提前预订时长 | 文字 | [product-display.ts:231](../../apps/web/src/lib/product-display.ts#L231) |
| `product-display.13c90eef` | 写死 | 加急预订：还没有填加急阶梯 | 文字 | [product-display.ts:232](../../apps/web/src/lib/product-display.ts#L232) |
| `product-display.0e15cf05` | 写死 | 夜间加价：时段、计费方式、金额还没有填齐 | 文字 | [product-display.ts:233](../../apps/web/src/lib/product-display.ts#L233) |
| `product-display.6aef50b4` | 写死 | 还没有保存过免费等待（打开服务规则，确认后保存即可） | 文字 | [product-display.ts:234](../../apps/web/src/lib/product-display.ts#L234) |
| `product-display.d01d140c` | 写死 | 勾选的附加服务里有 {…} 项平台已停用或不再适用，请取消勾选 | 文字 | [product-display.ts:235](../../apps/web/src/lib/product-display.ts#L235) |
| `product-display.63ea7949` | 写死 | 免费等待比平台规定的最少时间短（平台调整过标准），请改长 | 文字 | [product-display.ts:236](../../apps/web/src/lib/product-display.ts#L236) |
| `product-display.b8babf02` | 写死 | 还没有填标题（至少一种语言） | 文字 | [product-display.ts:238](../../apps/web/src/lib/product-display.ts#L238) |
| `product-display.cecfef24` | 写死 | {…}还没有填{guide} | 文字 | [product-display.ts:240](../../apps/web/src/lib/product-display.ts#L240) |
| `product-display.caa66304` | 写死 | 还没有设价格（至少要有 1 条启用、没过期的价格） | 文字 | [product-display.ts:243](../../apps/web/src/lib/product-display.ts#L243) |
| `product-display.3c9c95d1` | 写死 | 现有的价格都是给已经不在这个商品里的区域或车型组设的。请给现在选着的区域和车型组设价格 | 文字 | [product-display.ts:244](../../apps/web/src/lib/product-display.ts#L244) |
| `product-display.09eb7230` | 写死 | 价格都停用了，至少要启用 1 条 | 文字 | [product-display.ts:245](../../apps/web/src/lib/product-display.ts#L245) |
| `product-display.ae138201` | 写死 | 价格都过期了，请把生效日期延长，或加一段新的 | 文字 | [product-display.ts:246](../../apps/web/src/lib/product-display.ts#L246) |
| `product-display.054a6c30` | 写死 | 调价规则「{name}」会把价格调到不大于 0，这些价格报不出来 | 文字 | [product-display.ts:255](../../apps/web/src/lib/product-display.ts#L255) |
| `product-display.e5cb4da6` | 写死 | 有 {unnamed} 条调价规则会把价格调到不大于 0，这些价格报不出来 | 文字 | [product-display.ts:258](../../apps/web/src/lib/product-display.ts#L258) |
| `product-display.55b13861` | 写死 | 几条调价规则 | 文字 | [product-display.ts:274](../../apps/web/src/lib/product-display.ts#L274) |
| `product-display.24827e6f` | 写死 | （最早是 {…}{…}{…}） | 文字 | [product-display.ts:275](../../apps/web/src/lib/product-display.ts#L275) |
| `product-display.26717e81` | 写死 | ，今后一年里有 {…} 天 | 文字 | [product-display.ts:275](../../apps/web/src/lib/product-display.ts#L275) |
| `product-display.9f1f811c` | 写死 | 有 {…} 条价格 | 文字 | [product-display.ts:276](../../apps/web/src/lib/product-display.ts#L276) |
| `product-display.da8110aa` | 写死 | 有的价格 | 文字 | [product-display.ts:276](../../apps/web/src/lib/product-display.ts#L276) |
| `product-display.0ac4d0a4` | 写死 | {names}同时生效时{when}，{prices}调完超过了结算价的上限，报不出来 | 文字 | [product-display.ts:278](../../apps/web/src/lib/product-display.ts#L278) |
| `product-display.3a7d9aff` | 写死 | {names}同时生效时{when}，{prices}调完不大于 0，报不出来 | 文字 | [product-display.ts:278](../../apps/web/src/lib/product-display.ts#L278) |
| `product-display.e98ccd45` | 写死 | 第 {…} 条 | 名称 | [product-display.ts:279](../../apps/web/src/lib/product-display.ts#L279) |
| `product-display.f03e63e3` | 写死 | 库存是限量的，但从今天起没有一天有库存——上了架也卖不出去。 | 文字 | [product-display.ts:282](../../apps/web/src/lib/product-display.ts#L282) |
| `product-display.d428556d` | 写死 | 热门地标「{name}」不在这个商品的任何区域里（基础价、行程加价、上下车加价区域都没有盖住），客人在这里上下车或经停报不出价 | 文字 | [product-display.ts:292](../../apps/web/src/lib/product-display.ts#L292) |
| `product-display.97fa24c1` | 写死 | 有 {unnamed} 个热门地标不在这个商品的任何区域里（基础价、行程加价、上下车加价区域都没有盖住），客人在那里上下车或经停报不出价 | 文字 | [product-display.ts:295](../../apps/web/src/lib/product-display.ts#L295) |
| `product-display.0db53618` | 写死 | 一部分 | 文字 | [product-display.ts:304](../../apps/web/src/lib/product-display.ts#L304) |
| `product-display.470aed49` | 写死 | 报价区域{…}有{…}不在任何运营区域里，那部分不会报价 | 文字 | [product-display.ts:304](../../apps/web/src/lib/product-display.ts#L304) |
| `product-display.9252469d` | 写死 | 有一项不符合要求 | 文字 | [product-display.ts:311](../../apps/web/src/lib/product-display.ts#L311) |

## 商品各页面共用的出错文字（product-failure.ts）

用在：供应商后台 · 商品列表；供应商后台 · 商品编辑；运营后台 · 商品（只读查看）；运营后台 · 待审核；运营后台 · 报价试算；运营后台 · 汇率；运营后台 · 渠道；运营后台 · 订单（列表、详情）；运营后台 · 赔付表

文件：`apps/web/src/lib/product-failure.ts`

| key | 状态 | 中文 | 类型 | 位置 |
| --- | --- | --- | --- | --- |
| `product-failure.6bbfa92c` | 写死 | 你没有权限修改商品。需要的话，请联系你们的管理员开通。 | 文字 | [product-failure.ts:5](../../apps/web/src/lib/product-failure.ts#L5) |
| `product-failure.848a9d1e` | 写死 | 你填写的内容还在。 | 文字 | [product-failure.ts:16](../../apps/web/src/lib/product-failure.ts#L16) |
| `product-failure.730474a3` | 写死 | 网络连接失败，请检查网络后重试。{tail} | 提示 | [product-failure.ts:17](../../apps/web/src/lib/product-failure.ts#L17) |
| `product-failure.975363e3` | 写死 | 系统暂时无法{action}，请稍后再试。{tail} | 提示 | [product-failure.ts:18](../../apps/web/src/lib/product-failure.ts#L18) |
| `product-failure.6dcd041f` | 写死 | 这一项不符合要求，请检查后重试 | 提示 | [product-failure.ts:36](../../apps/web/src/lib/product-failure.ts#L36) |

## 企业信息和资料修改申请（profile-display.ts）

用在：供应商后台 · 企业信息；运营后台 · 供应商（列表、新建、详情）

文件：`apps/web/src/lib/profile-display.ts`

| key | 状态 | 中文 | 类型 | 位置 |
| --- | --- | --- | --- | --- |
| `profile-display.6a4d05d4` | 写死 | 如 JP、KR。决定要交哪些资质。 | 说明 | [profile-display.ts:11](../../apps/web/src/lib/profile-display.ts#L11) |
| `profile-display.caecf589` | 写死 | {country\_code}（两位代码） | 名称 | [profile-display.ts:11](../../apps/web/src/lib/profile-display.ts#L11) |
| `profile-display.f9b8c2d0` | 写死 | 和营业执照、登记簿上的一致。 | 说明 | [profile-display.ts:12](../../apps/web/src/lib/profile-display.ts#L12) |
| `profile-display.d1e6884b` | 写死 | 营业执照号、法人登记号或统一社会信用代码。 | 说明 | [profile-display.ts:13](../../apps/web/src/lib/profile-display.ts#L13) |
| `profile-display.3d501b6c` | 写死 | 带国家码，如 +81 3-1234-5678。 | 说明 | [profile-display.ts:16](../../apps/web/src/lib/profile-display.ts#L16) |
| `profile-display.ea466eb1` | 写死 | 等平台审核 | 名称 | [profile-display.ts:77](../../apps/web/src/lib/profile-display.ts#L77) |
| `profile-display.5f65c435` | 写死 | 已生效 | 名称 | [profile-display.ts:78](../../apps/web/src/lib/profile-display.ts#L78) |
| `profile-display.45c3f558` | 写死 | 已驳回 | 名称 | [profile-display.ts:79](../../apps/web/src/lib/profile-display.ts#L79) |
| `profile-display.65dba9d6` | 写死 | 已撤回 | 名称 | [profile-display.ts:80](../../apps/web/src/lib/profile-display.ts#L80) |
| `profile-display.4687b4b2` | 写死 | 刚被别人改过。请刷新页面看最新的内容，再改。 | 文字 | [profile-display.ts:99](../../apps/web/src/lib/profile-display.ts#L99) |
| `profile-display.02eb22e1` | 写死 | 有填写不对的地方：国家要两位字母代码，邮箱要是邮箱的格式，名称不能为空、不能和现在一样。 | 文字 | [profile-display.ts:101](../../apps/web/src/lib/profile-display.ts#L101) |
| `profile-display.b8e5de6a` | 写死 | 法定名称、登记号、所在国家不能直接改：法定名称和登记号请用下面的「申请修改」，国家请联系平台。 | 文字 | [profile-display.ts:103](../../apps/web/src/lib/profile-display.ts#L103) |
| `profile-display.877ad523` | 写死 | 已经有一条等平台审核的申请。要改内容，请先撤回那一条再提交。 | 文字 | [profile-display.ts:105](../../apps/web/src/lib/profile-display.ts#L105) |
| `profile-display.1163bab8` | 写死 | 这条申请已经发起了复核：请在「待审核」里批准、驳回或撤回那条复核。 | 文字 | [profile-display.ts:107](../../apps/web/src/lib/profile-display.ts#L107) |
| `profile-display.82aa5a8b` | 写死 | 这条申请已经有结论了。请刷新页面。 | 文字 | [profile-display.ts:109](../../apps/web/src/lib/profile-display.ts#L109) |
| `profile-display.d3932321` | 写死 | 已清退，不能再修改。 | 文字 | [profile-display.ts:111](../../apps/web/src/lib/profile-display.ts#L111) |
| `profile-display.3d2d3e76` | 写死 | 你没有权限做这个操作。 | 文字 | [profile-display.ts:113](../../apps/web/src/lib/profile-display.ts#L113) |

## 救援改派与违约金在页面上的说法（rescue-display.ts）

用在：供应商后台 · 企业信息；供应商后台 · 公司；供应商后台 · 工单；供应商后台 · 收款账户；供应商后台 · 救援单和扣款；供应商后台 · 订单（列表、详情）；供应商后台 · 账单；供应商后台 · 首页；运营后台 · 人工报价；运营后台 · 供应商（列表、新建、详情）；运营后台 · 取消政策；运营后台 · 工单详情；运营后台 · 工单（列表、新建）；运营后台 · 异常队列；运营后台 · 待审核；运营后台 · 收款账户审核和银行文件；运营后台 · 救援；运营后台 · 汇率；运营后台 · 渠道；运营后台 · 系统设置（审计日志、系统状态）；运营后台 · 订单（列表、详情）；运营后台 · 财务结算（账单、付款批次）；运营后台 · 账号安全和角色；运营后台 · 赔付表；运营后台 · 首页

文件：`apps/web/src/lib/rescue-display.ts`

| key | 状态 | 中文 | 类型 | 位置 |
| --- | --- | --- | --- | --- |
| `rescue-display.12436dcb` | 写死 | 原结算价的 30%（用车前 2–24 小时） | 文字 | [rescue-display.ts:82](../../apps/web/src/lib/rescue-display.ts#L82) |
| `rescue-display.aafc70c9` | 写死 | 原结算价的 100% | 文字 | [rescue-display.ts:82](../../apps/web/src/lib/rescue-display.ts#L82) |
| `rescue-display.e8d00203` | 写死 | 0（用车前 24 小时以上） | 文字 | [rescue-display.ts:82](../../apps/web/src/lib/rescue-display.ts#L82) |
| `rescue-display.854d27a3` | 写死 | {…}：原结算价 {…} × {…}% | 文字 | [rescue-display.ts:106](../../apps/web/src/lib/rescue-display.ts#L106) |
| `rescue-display.e17f04cc` | 写死 | 工单 {ticket\_no} | 文字 | [rescue-display.ts:108](../../apps/web/src/lib/rescue-display.ts#L108) |
| `rescue-display.65dd2b87` | 写死 |  + 车型差价 {…} | 文字 | [rescue-display.ts:115](../../apps/web/src/lib/rescue-display.ts#L115) |
| `rescue-display.08baf9f8` | 写死 | （按订单报价时的汇率换成结算币种） | 文字 | [rescue-display.ts:117](../../apps/web/src/lib/rescue-display.ts#L117) |
| `rescue-display.d8a994c4` | 写死 | {…}：客人凭票报销的替代交通，全部由供应商承担{…} | 文字 | [rescue-display.ts:117](../../apps/web/src/lib/rescue-display.ts#L117) |
| `rescue-display.06a9faa2` | 写死 | 原结算价 {…} | 文字 | [rescue-display.ts:121](../../apps/web/src/lib/rescue-display.ts#L121) |
| `rescue-display.3d653cb7` | 写死 | 救援差价基准 {…}（原结算价 {…} + 加价重算多出的 {…}） | 文字 | [rescue-display.ts:121](../../apps/web/src/lib/rescue-display.ts#L121) |
| `rescue-display.0735c95f` | 写死 | 救援结算价{…} {…} − {subtrahend}{…} | 文字 | [rescue-display.ts:122](../../apps/web/src/lib/rescue-display.ts#L122) |
| `rescue-display.4e512230` | 写死 | （按两边报价时的汇率换算） | 文字 | [rescue-display.ts:122](../../apps/web/src/lib/rescue-display.ts#L122) |
| `rescue-display.e188d4a3` | 写死 | ，为负记 0 | 文字 | [rescue-display.ts:122](../../apps/web/src/lib/rescue-display.ts#L122) |
| `rescue-display.33828273` | 写死 | 找不到下单时的报价 | 文字 | [rescue-display.ts:127](../../apps/web/src/lib/rescue-display.ts#L127) |
| `rescue-display.74ceb28e` | 写死 | 原订单的商品已经不在了 | 文字 | [rescue-display.ts:128](../../apps/web/src/lib/rescue-display.ts#L128) |
| `rescue-display.6cd78b59` | 写死 | 原商品的结算币种变了 | 文字 | [rescue-display.ts:129](../../apps/web/src/lib/rescue-display.ts#L129) |
| `rescue-display.234e3bae` | 写死 | 原商品按现在的规则报不出这个车型 | 文字 | [rescue-display.ts:130](../../apps/web/src/lib/rescue-display.ts#L130) |
| `rescue-display.af394755` | 写死 | 重算时出错 | 提示 | [rescue-display.ts:131](../../apps/web/src/lib/rescue-display.ts#L131) |
| `rescue-display.835f1a3e` | 写死 | 原商品按现在的规则报不出（{reason}） | 文字 | [rescue-display.ts:135](../../apps/web/src/lib/rescue-display.ts#L135) |
| `rescue-display.8b589246` | 写死 | 按原结算价 {…} | 文字 | [rescue-display.ts:146](../../apps/web/src/lib/rescue-display.ts#L146) |
| `rescue-display.8a9153b8` | 写死 | 订单上的加价合计 {…}，按现在的规则重算 {…} | 文字 | [rescue-display.ts:147](../../apps/web/src/lib/rescue-display.ts#L147) |
| `rescue-display.32c5b925` | 写死 | {…}，就是原结算价（加价重算失败：{…}） | 文字 | [rescue-display.ts:148](../../apps/web/src/lib/rescue-display.ts#L148) |
| `rescue-display.e296ba6f` | 写死 | {…}，就是原结算价（{totals}） | 文字 | [rescue-display.ts:150](../../apps/web/src/lib/rescue-display.ts#L150) |
| `rescue-display.574da017` | 写死 | {…} = 原结算价 {…} + 加价重算多出的 {…}（{totals}） | 文字 | [rescue-display.ts:151](../../apps/web/src/lib/rescue-display.ts#L151) |
| `rescue-display.a90feff2` | 写死 | 已过期 | 文字 | [rescue-display.ts:171](../../apps/web/src/lib/rescue-display.ts#L171) |
| `rescue-display.2c998ddd` | 写死 | 还剩 {…} 秒 | 文字 | [rescue-display.ts:174](../../apps/web/src/lib/rescue-display.ts#L174) |
| `rescue-display.2ff3af19` | 写死 | 还剩 {minutes} 分钟 | 文字 | [rescue-display.ts:174](../../apps/web/src/lib/rescue-display.ts#L174) |
| `rescue-display.31d4137c` | 写死 | 供应商来电说接不了：写清楚是谁、什么时候说的、什么原因 | 文字 | [rescue-display.ts:179](../../apps/web/src/lib/rescue-display.ts#L179) |
| `rescue-display.f633e4bf` | 写死 | 用车前 6 小时仍未派车（系统每分钟会自动发起；没到时间不能发起） | 文字 | [rescue-display.ts:180](../../apps/web/src/lib/rescue-display.ts#L180) |
| `rescue-display.db778ff2` | 写死 | 到点 15 分钟司机仍未到达、联系不上：写清楚联系了谁、几次 | 文字 | [rescue-display.ts:181](../../apps/web/src/lib/rescue-display.ts#L181) |
| `rescue-display.30e90267` | 写死 | 供应商在暂停中、这是它的未来订单 | 文字 | [rescue-display.ts:182](../../apps/web/src/lib/rescue-display.ts#L182) |

## 点对点「线路价」（route-prices.ts）

用在：供应商后台 · 商品编辑；运营后台 · 商品（只读查看）

文件：`apps/web/src/lib/route-prices.ts`

| key | 状态 | 中文 | 类型 | 位置 |
| --- | --- | --- | --- | --- |
| `route-prices.9c96caa7` | 写死 | 给「从哪个区域上车、到哪个区域下车」单独定价，只管这一个方向。 | 说明 | [route-prices.ts:28](../../apps/web/src/lib/route-prices.ts#L28) |
| `route-prices.ef192a53` | 写死 | 有线路价的线路就用线路价，不再和区域价比谁低；没有线路价的线路照常用上面的区域价。 | 说明 | [route-prices.ts:29](../../apps/web/src/lib/route-prices.ts#L29) |
| `route-prices.8944f3dc` | 写死 | 填了会同时建反方向的线路价，车型组、含公里数、生效日期、启用都和去程一样。建好以后是两条独立的价格，各自改、停用、删除。 | 说明 | [route-prices.ts:30](../../apps/web/src/lib/route-prices.ts#L30) |
| `route-prices.6f7667e3` | 写死 | 一口价里含多少公里。报价时按客人这一单的路线距离算，超出的部分加进一口价。 | 说明 | [route-prices.ts:31](../../apps/web/src/lib/route-prices.ts#L31) |
| `route-prices.7142dbd7` | 写死 | 超过含的公里数以后每公里加多少。不足 1 公里按 1 公里算（和「里程 + 时长」的按比例不同）。 | 说明 | [route-prices.ts:32](../../apps/web/src/lib/route-prices.ts#L32) |
| `route-prices.02f0e562` | 写死 | 拿不到路线距离时（地图服务暂时不可用），这条价格不报价——宁可报不出，也不少收。 | 说明 | [route-prices.ts:37](../../apps/web/src/lib/route-prices.ts#L37) |
| `route-prices.fb5cb649` | 写死 | 至少选一个车型组 | 文字 | [route-prices.ts:89](../../apps/web/src/lib/route-prices.ts#L89) |
| `route-prices.1ae80656` | 写死 | 请填价格 | 文字 | [route-prices.ts:92](../../apps/web/src/lib/route-prices.ts#L92) |
| `route-prices.a4f7ecbd` | 写死 | 请填起步价 | 文字 | [route-prices.ts:92](../../apps/web/src/lib/route-prices.ts#L92) |
| `route-prices.277c7a71` | 写死 | 价格 | 文字 | [route-prices.ts:93](../../apps/web/src/lib/route-prices.ts#L93) |
| `route-prices.692a3ef3` | 写死 | 返程价格 | 文字 | [route-prices.ts:97](../../apps/web/src/lib/route-prices.ts#L97) |
| `route-prices.3b70732a` | 写死 | 会建 {length} 条线路价。 | 文字 | [route-prices.ts:145](../../apps/web/src/lib/route-prices.ts#L145) |
| `route-prices.a1566679` | 写死 | 会建 {length} 条线路价，返程 {length} 条，共 {…} 条。 | 文字 | [route-prices.ts:146](../../apps/web/src/lib/route-prices.ts#L146) |
| `route-prices.9badb279` | 写死 | 请选上车区域和下车区域 | 文字 | [route-prices.ts:187](../../apps/web/src/lib/route-prices.ts#L187) |
| `route-prices.4a049bee` | 写死 | 上车区域和下车区域不能相同 | 文字 | [route-prices.ts:188](../../apps/web/src/lib/route-prices.ts#L188) |
| `route-prices.e9ed46c7` | 写死 | 要复制到另一条线路 | 文字 | [route-prices.ts:189](../../apps/web/src/lib/route-prices.ts#L189) |
| `route-prices.4a5d1c6a` | 写死 | 至少勾一个车型组 | 文字 | [route-prices.ts:190](../../apps/web/src/lib/route-prices.ts#L190) |
| `route-prices.3583afca` | 写死 | 请填大于 0 的金额（{currency}） | 文字 | [route-prices.ts:191](../../apps/web/src/lib/route-prices.ts#L191) |
| `route-prices.3a88bf90` | 写死 | 请填 0.01 到 100 之间的百分比，最多 2 位小数 | 文字 | [route-prices.ts:191](../../apps/web/src/lib/route-prices.ts#L191) |
| `route-prices.a6c859c9` | 写死 | 会填 {length} 条 | 文字 | [route-prices.ts:260](../../apps/web/src/lib/route-prices.ts#L260) |
| `route-prices.cb34cf34` | 写死 | 跳过 {skipped} 条已经有线路价的 | 文字 | [route-prices.ts:261](../../apps/web/src/lib/route-prices.ts#L261) |
| `route-prices.66e70cf1` | 写死 | {notPositive} 条调完不大于 0，不填 | 文字 | [route-prices.ts:262](../../apps/web/src/lib/route-prices.ts#L262) |
| `route-prices.d3dcdd3d` | 写死 | 上车区域和下车区域相同，同一个区域请用区域价。 | 文字 | [route-prices.ts:274](../../apps/web/src/lib/route-prices.ts#L274) |
| `route-prices.c5907a66` | 写死 | 「{name}」已经不在这个商品里，这条线路价保存不了。 | 文字 | [route-prices.ts:275](../../apps/web/src/lib/route-prices.ts#L275) |
| `route-prices.2ea6605c` | 写死 | 「{name}」是运营区域，不能用来定价：运营区域只决定能不能接单，不带价格。请换一个报价区域（或到区域页面把它改成「运营 + 报价」）。 | 文字 | [route-prices.ts:276](../../apps/web/src/lib/route-prices.ts#L276) |
| `route-prices.690754bc` | 写死 | 只有点对点能设线路价（下车区域）。 | 文字 | [route-prices.ts:277](../../apps/web/src/lib/route-prices.ts#L277) |
| `route-prices.04de1aa9` | 写死 | 只有点对点的一口价能设含公里数。 | 文字 | [route-prices.ts:282](../../apps/web/src/lib/route-prices.ts#L282) |
| `route-prices.36786b7a` | 写死 | 超出每公里最多 {…} | 文字 | [route-prices.ts:286](../../apps/web/src/lib/route-prices.ts#L286) |
| `route-prices.a3da8453` | 写死 | 只有点对点的一口价能设超出每公里。 | 文字 | [route-prices.ts:287](../../apps/web/src/lib/route-prices.ts#L287) |

## 运营后台「常用线路」（route-template-texts.ts）

用在：供应商后台 · Webhook 设置（运营后台的推送记录也在这里）；供应商后台 · 价格规则总览；供应商后台 · 企业信息；供应商后台 · 公司；供应商后台 · 区域列表；供应商后台 · 区域地图（运营后台也用）；供应商后台 · 区域编辑；供应商后台 · 司机和车辆；供应商后台 · 商品列表；供应商后台 · 商品编辑；供应商后台 · 工单；供应商后台 · 收款账户；供应商后台 · 救援单和扣款；供应商后台 · 服务表现；供应商后台 · 订单（列表、详情）；供应商后台 · 账单；供应商后台 · 通知（运营后台的通知中心、通知模板也在这里）；供应商后台 · 首页；登录和账号（两个后台共用） · 修改密码；登录和账号（两个后台共用） · 找不到页面；运营后台 · 主数据列表（城市、地点、车型组、附加服务）；运营后台 · 主数据编辑（共用表单）；运营后台 · 人工报价；运营后台 · 供应商（列表、新建、详情）；运营后台 · 共享区域去重；运营后台 · 取消政策；运营后台 · 商品（只读查看）；运营后台 · 处理导入的机场；运营后台 · 官网设置；运营后台 · 嵌入组件；运营后台 · 工单详情；运营后台 · 工单（列表、新建）；运营后台 · 常用线路（列表、新建、详情）；运营后台 · 平台员工；运营后台 · 异常队列；运营后台 · 待审核；运营后台 · 报价试算；运营后台 · 收款账户审核和银行文件；运营后台 · 救援；运营后台 · 未覆盖需求；运营后台 · 汇率；运营后台 · 渠道；运营后台 · 系统设置（审计日志、系统状态）；运营后台 · 订单（列表、详情）；运营后台 · 财务结算（账单、付款批次）；运营后台 · 账号安全和角色；运营后台 · 资质审核；运营后台 · 赔付表；运营后台 · 首页

文件：`apps/web/src/lib/route-template-texts.ts`

| key | 状态 | 中文 | 类型 | 位置 |
| --- | --- | --- | --- | --- |
| `route-template.title` | 已走 key | 常用线路 | 标题 | [route-template-texts.ts:6](../../apps/web/src/lib/route-template-texts.ts#L6) |
| `route-template.permissionRead` | 已走 key | 看常用线路（包车行程模板） | 文字 | [route-template-texts.ts:7](../../apps/web/src/lib/route-template-texts.ts#L7) |
| `route-template.permissionManage` | 已走 key | 管理常用线路（新增、编辑、发布、下线） | 文字 | [route-template-texts.ts:8](../../apps/web/src/lib/route-template-texts.ts#L8) |
| `route-template.auditCreate` | 已走 key | 新增常用线路 | 文字 | [route-template-texts.ts:9](../../apps/web/src/lib/route-template-texts.ts#L9) |
| `route-template.auditUpdate` | 已走 key | 修改常用线路（内容、发布、下线） | 文字 | [route-template-texts.ts:10](../../apps/web/src/lib/route-template-texts.ts#L10) |
| `route-template.docTitle` | 已走 key | {page} · NOZOMI {portal} | 标题 | [route-template-texts.ts:13](../../apps/web/src/lib/route-template-texts.ts#L13) |
| `route-template.priceNote` | 已走 key | 线路只存地点和停留，不存价格：价格在客人询价时按现在的规则现算（含行程加价），和客人自己填同样的地点、停留得到的价格一样。 | 说明 | [route-template-texts.ts:14](../../apps/web/src/lib/route-template-texts.ts#L14) |
| `route-template.statusDraft` | 已走 key | 草稿 | 文字 | [route-template-texts.ts:15](../../apps/web/src/lib/route-template-texts.ts#L15) |
| `route-template.statusPublished` | 已走 key | 已发布 | 文字 | [route-template-texts.ts:16](../../apps/web/src/lib/route-template-texts.ts#L16) |
| `route-template.statusArchived` | 已走 key | 已下线 | 文字 | [route-template-texts.ts:17](../../apps/web/src/lib/route-template-texts.ts#L17) |
| `route-template.cityUnavailable` | 已走 key | （城市名称没有取到） | 文字 | [route-template-texts.ts:18](../../apps/web/src/lib/route-template-texts.ts#L18) |
| `route-template.noAccessTitle` | 已走 key | 你没有权限查看这里 | 标题 | [route-template-texts.ts:19](../../apps/web/src/lib/route-template-texts.ts#L19) |
| `route-template.noAccessHint` | 已走 key | 需要的话，请联系管理员开通「常用线路 · 查看」。 | 说明 | [route-template-texts.ts:20](../../apps/web/src/lib/route-template-texts.ts#L20) |
| `route-template.noManageHint` | 已走 key | 需要的话，请联系管理员开通「常用线路 · 编辑」。 | 说明 | [route-template-texts.ts:21](../../apps/web/src/lib/route-template-texts.ts#L21) |
| `route-template.lead` | 已走 key | 运营配好的包车行程（如「东京一日游」：上车点 → 几个经停点和停留 → 下车点）。发布后，官网这个城市的客人可以选一条，预订页预填地点和停留；草稿只在后台，已下线的线路链接打开时提示「这条线路已下线」。 | 说明 | [route-template-texts.ts:24](../../apps/web/src/lib/route-template-texts.ts#L24) |
| `route-template.newButton` | 已走 key | 新建线路 | 按钮 | [route-template-texts.ts:25](../../apps/web/src/lib/route-template-texts.ts#L25) |
| `route-template.filterCity` | 已走 key | 城市 | 文字 | [route-template-texts.ts:26](../../apps/web/src/lib/route-template-texts.ts#L26) |
| `route-template.filterStatus` | 已走 key | 状态 | 文字 | [route-template-texts.ts:27](../../apps/web/src/lib/route-template-texts.ts#L27) |
| `route-template.filterAll` | 已走 key | 全部 | 文字 | [route-template-texts.ts:28](../../apps/web/src/lib/route-template-texts.ts#L28) |
| `route-template.tableLabel` | 已走 key | 常用线路列表 | 名称 | [route-template-texts.ts:29](../../apps/web/src/lib/route-template-texts.ts#L29) |
| `route-template.colName` | 已走 key | 名称 | 名称 | [route-template-texts.ts:30](../../apps/web/src/lib/route-template-texts.ts#L30) |
| `route-template.colCity` | 已走 key | 城市 | 文字 | [route-template-texts.ts:31](../../apps/web/src/lib/route-template-texts.ts#L31) |
| `route-template.colTrip` | 已走 key | 行程 | 文字 | [route-template-texts.ts:32](../../apps/web/src/lib/route-template-texts.ts#L32) |
| `route-template.colStatus` | 已走 key | 状态 | 文字 | [route-template-texts.ts:33](../../apps/web/src/lib/route-template-texts.ts#L33) |
| `route-template.colSort` | 已走 key | 排序号 | 文字 | [route-template-texts.ts:34](../../apps/web/src/lib/route-template-texts.ts#L34) |
| `route-template.tripSummary` | 已走 key | {pickup} → {count} 个经停点 → {dropoff} | 说明 | [route-template-texts.ts:35](../../apps/web/src/lib/route-template-texts.ts#L35) |
| `route-template.tripDirect` | 已走 key | {pickup} → {dropoff} | 文字 | [route-template-texts.ts:36](../../apps/web/src/lib/route-template-texts.ts#L36) |
| `route-template.emptyTitle` | 已走 key | 还没有常用线路 | 标题 | [route-template-texts.ts:37](../../apps/web/src/lib/route-template-texts.ts#L37) |
| `route-template.emptyManage` | 已走 key | 点「新建线路」，填上车点、经停点和下车点后保存为草稿，核对后再发布。 | 空状态 | [route-template-texts.ts:38](../../apps/web/src/lib/route-template-texts.ts#L38) |
| `route-template.emptyRead` | 已走 key | 还没有人建过常用线路。 | 空状态 | [route-template-texts.ts:39](../../apps/web/src/lib/route-template-texts.ts#L39) |
| `route-template.emptyFilteredTitle` | 已走 key | 没有符合条件的线路 | 标题 | [route-template-texts.ts:40](../../apps/web/src/lib/route-template-texts.ts#L40) |
| `route-template.emptyFilteredHint` | 已走 key | 换个城市或状态，或点「清空筛选」。 | 说明 | [route-template-texts.ts:41](../../apps/web/src/lib/route-template-texts.ts#L41) |
| `route-template.truncated` | 已走 key | 线路超过 500 条，这里只列出排在前面的 500 条。请按城市或状态筛选后再找。 | 文字 | [route-template-texts.ts:42](../../apps/web/src/lib/route-template-texts.ts#L42) |
| `route-template.loadFailedTitle` | 已走 key | 线路没有加载出来 | 标题 | [route-template-texts.ts:45](../../apps/web/src/lib/route-template-texts.ts#L45) |
| `route-template.loadFailedHint` | 已走 key | 请检查网络后重试。 | 说明 | [route-template-texts.ts:46](../../apps/web/src/lib/route-template-texts.ts#L46) |
| `route-template.retry` | 已走 key | 重试 | 文字 | [route-template-texts.ts:47](../../apps/web/src/lib/route-template-texts.ts#L47) |
| `route-template.notFoundTitle` | 已走 key | 没有找到这条线路 | 标题 | [route-template-texts.ts:48](../../apps/web/src/lib/route-template-texts.ts#L48) |
| `route-template.notFoundHint` | 已走 key | 链接里的编号可能不对。请回到常用线路列表找。 | 说明 | [route-template-texts.ts:49](../../apps/web/src/lib/route-template-texts.ts#L49) |
| `route-template.backToList` | 已走 key | 返回常用线路列表 | 文字 | [route-template-texts.ts:50](../../apps/web/src/lib/route-template-texts.ts#L50) |
| `route-template.detailCode` | 已走 key | 线路代码 | 文字 | [route-template-texts.ts:51](../../apps/web/src/lib/route-template-texts.ts#L51) |
| `route-template.detailNameZh` | 已走 key | 名称（中文） | 文字 | [route-template-texts.ts:52](../../apps/web/src/lib/route-template-texts.ts#L52) |
| `route-template.detailNameJa` | 已走 key | 名称（日文） | 文字 | [route-template-texts.ts:53](../../apps/web/src/lib/route-template-texts.ts#L53) |
| `route-template.detailNameEn` | 已走 key | 名称（英文） | 文字 | [route-template-texts.ts:54](../../apps/web/src/lib/route-template-texts.ts#L54) |
| `route-template.detailSummaryZh` | 已走 key | 简介（中文） | 说明 | [route-template-texts.ts:55](../../apps/web/src/lib/route-template-texts.ts#L55) |
| `route-template.detailSummaryJa` | 已走 key | 简介（日文） | 说明 | [route-template-texts.ts:56](../../apps/web/src/lib/route-template-texts.ts#L56) |
| `route-template.detailSummaryEn` | 已走 key | 简介（英文） | 说明 | [route-template-texts.ts:57](../../apps/web/src/lib/route-template-texts.ts#L57) |
| `route-template.detailCity` | 已走 key | 城市 | 文字 | [route-template-texts.ts:58](../../apps/web/src/lib/route-template-texts.ts#L58) |
| `route-template.detailTrip` | 已走 key | 行程 | 文字 | [route-template-texts.ts:59](../../apps/web/src/lib/route-template-texts.ts#L59) |
| `route-template.detailSuggestedStart` | 已走 key | 建议出发时间 | 文字 | [route-template-texts.ts:60](../../apps/web/src/lib/route-template-texts.ts#L60) |
| `route-template.detailSort` | 已走 key | 排序号 | 文字 | [route-template-texts.ts:61](../../apps/web/src/lib/route-template-texts.ts#L61) |
| `route-template.detailStatus` | 已走 key | 状态 | 文字 | [route-template-texts.ts:62](../../apps/web/src/lib/route-template-texts.ts#L62) |
| `route-template.detailCreated` | 已走 key | 建立 | 文字 | [route-template-texts.ts:63](../../apps/web/src/lib/route-template-texts.ts#L63) |
| `route-template.detailUpdated` | 已走 key | 最后修改 | 文字 | [route-template-texts.ts:64](../../apps/web/src/lib/route-template-texts.ts#L64) |
| `route-template.byWhom` | 已走 key | {time}，{name} | 文字 | [route-template-texts.ts:65](../../apps/web/src/lib/route-template-texts.ts#L65) |
| `route-template.notFilled` | 已走 key | 未填写 | 文字 | [route-template-texts.ts:66](../../apps/web/src/lib/route-template-texts.ts#L66) |
| `route-template.tripPickup` | 已走 key | 上车：{name} | 文字 | [route-template-texts.ts:67](../../apps/web/src/lib/route-template-texts.ts#L67) |
| `route-template.tripWaypoint` | 已走 key | 经停 {index}：{name}（停留 {stay}） | 文字 | [route-template-texts.ts:68](../../apps/web/src/lib/route-template-texts.ts#L68) |
| `route-template.tripDropoff` | 已走 key | 下车：{name} | 文字 | [route-template-texts.ts:69](../../apps/web/src/lib/route-template-texts.ts#L69) |
| `route-template.coordinates` | 已走 key | {lat}, {lng} | 文字 | [route-template-texts.ts:70](../../apps/web/src/lib/route-template-texts.ts#L70) |
| `route-template.edit` | 已走 key | 修改 | 文字 | [route-template-texts.ts:71](../../apps/web/src/lib/route-template-texts.ts#L71) |
| `route-template.publish` | 已走 key | 发布 | 文字 | [route-template-texts.ts:72](../../apps/web/src/lib/route-template-texts.ts#L72) |
| `route-template.republish` | 已走 key | 重新发布 | 文字 | [route-template-texts.ts:73](../../apps/web/src/lib/route-template-texts.ts#L73) |
| `route-template.archive` | 已走 key | 下线 | 文字 | [route-template-texts.ts:74](../../apps/web/src/lib/route-template-texts.ts#L74) |
| `route-template.toDraft` | 已走 key | 改回草稿 | 文字 | [route-template-texts.ts:75](../../apps/web/src/lib/route-template-texts.ts#L75) |
| `route-template.publishing` | 已走 key | 发布中… | 文字 | [route-template-texts.ts:76](../../apps/web/src/lib/route-template-texts.ts#L76) |
| `route-template.archiving` | 已走 key | 下线中… | 文字 | [route-template-texts.ts:77](../../apps/web/src/lib/route-template-texts.ts#L77) |
| `route-template.draftSaving` | 已走 key | 改回中… | 文字 | [route-template-texts.ts:78](../../apps/web/src/lib/route-template-texts.ts#L78) |
| `route-template.cancel` | 已走 key | 取消 | 按钮 | [route-template-texts.ts:79](../../apps/web/src/lib/route-template-texts.ts#L79) |
| `route-template.confirmArchiveTitle` | 已走 key | 下线「{name}」？ | 标题 | [route-template-texts.ts:80](../../apps/web/src/lib/route-template-texts.ts#L80) |
| `route-template.confirmArchiveBody` | 已走 key | 下线后，官网不再列出这条线路；客人打开这条线路的链接会看到「这条线路已下线」。已经下的订单不受影响。之后可以重新发布。 | 文字 | [route-template-texts.ts:81](../../apps/web/src/lib/route-template-texts.ts#L81) |
| `route-template.confirmDraftTitle` | 已走 key | 把「{name}」改回草稿？ | 标题 | [route-template-texts.ts:82](../../apps/web/src/lib/route-template-texts.ts#L82) |
| `route-template.confirmDraftBody` | 已走 key | 改回草稿后，官网不再列出这条线路；客人打开这条线路的链接会看到「找不到」。已经下的订单不受影响。之后可以再发布。 | 文字 | [route-template-texts.ts:83](../../apps/web/src/lib/route-template-texts.ts#L83) |
| `route-template.toastPublished` | 已走 key | 已发布「{name}」，官网上这个城市的客人可以选了 | 文字 | [route-template-texts.ts:84](../../apps/web/src/lib/route-template-texts.ts#L84) |
| `route-template.toastArchived` | 已走 key | 已下线「{name}」 | 文字 | [route-template-texts.ts:85](../../apps/web/src/lib/route-template-texts.ts#L85) |
| `route-template.toastDraft` | 已走 key | 已把「{name}」改回草稿，官网上不再显示 | 文字 | [route-template-texts.ts:86](../../apps/web/src/lib/route-template-texts.ts#L86) |
| `route-template.toastSaved` | 已走 key | 已保存「{name}」 | 文字 | [route-template-texts.ts:87](../../apps/web/src/lib/route-template-texts.ts#L87) |
| `route-template.toastCreated` | 已走 key | 已新建「{name}」（草稿）。核对后点「发布」，官网才看得到 | 文字 | [route-template-texts.ts:88](../../apps/web/src/lib/route-template-texts.ts#L88) |
| `route-template.actionPublish` | 已走 key | 发布 | 文字 | [route-template-texts.ts:89](../../apps/web/src/lib/route-template-texts.ts#L89) |
| `route-template.actionArchive` | 已走 key | 下线 | 文字 | [route-template-texts.ts:90](../../apps/web/src/lib/route-template-texts.ts#L90) |
| `route-template.actionDraft` | 已走 key | 改回草稿 | 文字 | [route-template-texts.ts:91](../../apps/web/src/lib/route-template-texts.ts#L91) |
| `route-template.actionSave` | 已走 key | 保存 | 文字 | [route-template-texts.ts:92](../../apps/web/src/lib/route-template-texts.ts#L92) |
| `route-template.statusConflict` | 已走 key | 这条线路刚被别人改过，页面已刷新。请看过最新内容再操作。 | 文字 | [route-template-texts.ts:93](../../apps/web/src/lib/route-template-texts.ts#L93) |
| `route-template.newTitle` | 已走 key | 新建线路 | 标题 | [route-template-texts.ts:96](../../apps/web/src/lib/route-template-texts.ts#L96) |
| `route-template.editTitle` | 已走 key | 修改线路 | 标题 | [route-template-texts.ts:97](../../apps/web/src/lib/route-template-texts.ts#L97) |
| `route-template.fieldCode` | 已走 key | 线路代码 | 文字 | [route-template-texts.ts:98](../../apps/web/src/lib/route-template-texts.ts#L98) |
| `route-template.fieldCodeHint` | 已走 key | 写在客人的预订链接 /book/new?route=&lt;代码&gt; 里，建好后不能改。只用小写英文字母、数字和连字符，{min}–{max} 个字符，如 tokyo-day-tour。 | 说明 | [route-template-texts.ts:99](../../apps/web/src/lib/route-template-texts.ts#L99) |
| `route-template.fieldCodeLockedHint` | 已走 key | 写在客人的预订链接里，建好后不能改。 | 说明 | [route-template-texts.ts:100](../../apps/web/src/lib/route-template-texts.ts#L100) |
| `route-template.fieldNameZh` | 已走 key | 名称（中文） | 文字 | [route-template-texts.ts:101](../../apps/web/src/lib/route-template-texts.ts#L101) |
| `route-template.fieldNameJa` | 已走 key | 名称（日文，选填） | 文字 | [route-template-texts.ts:102](../../apps/web/src/lib/route-template-texts.ts#L102) |
| `route-template.fieldNameEn` | 已走 key | 名称（英文，选填） | 文字 | [route-template-texts.ts:103](../../apps/web/src/lib/route-template-texts.ts#L103) |
| `route-template.fieldNameHint` | 已走 key | 客人在官网上看到的线路名称，每种语言最多 {max} 个字。 | 说明 | [route-template-texts.ts:104](../../apps/web/src/lib/route-template-texts.ts#L104) |
| `route-template.fieldSummaryZh` | 已走 key | 简介（中文，选填） | 说明 | [route-template-texts.ts:105](../../apps/web/src/lib/route-template-texts.ts#L105) |
| `route-template.fieldSummaryJa` | 已走 key | 简介（日文，选填） | 说明 | [route-template-texts.ts:106](../../apps/web/src/lib/route-template-texts.ts#L106) |
| `route-template.fieldSummaryEn` | 已走 key | 简介（英文，选填） | 说明 | [route-template-texts.ts:107](../../apps/web/src/lib/route-template-texts.ts#L107) |
| `route-template.fieldSummaryHint` | 已走 key | 一两句话介绍这条线路，每种语言最多 {max} 个字。填了日文或英文简介时，中文简介也要填。 | 说明 | [route-template-texts.ts:108](../../apps/web/src/lib/route-template-texts.ts#L108) |
| `route-template.fieldCity` | 已走 key | 城市 | 文字 | [route-template-texts.ts:109](../../apps/web/src/lib/route-template-texts.ts#L109) |
| `route-template.fieldCityHint` | 已走 key | 官网在这个城市列出这条线路。 | 说明 | [route-template-texts.ts:110](../../apps/web/src/lib/route-template-texts.ts#L110) |
| `route-template.tripTitle` | 已走 key | 行程 | 标题 | [route-template-texts.ts:111](../../apps/web/src/lib/route-template-texts.ts#L111) |
| `route-template.tripHint` | 已走 key | 地点名称是客人在预订页看到的写法。坐标可以从地图上复制「纬度, 经度」粘贴到纬度一栏，会自动分开。 | 说明 | [route-template-texts.ts:112](../../apps/web/src/lib/route-template-texts.ts#L112) |
| `route-template.fieldPickupName` | 已走 key | 上车点名称 | 名称 | [route-template-texts.ts:113](../../apps/web/src/lib/route-template-texts.ts#L113) |
| `route-template.fieldPickupCoordinates` | 已走 key | 上车点坐标 | 文字 | [route-template-texts.ts:114](../../apps/web/src/lib/route-template-texts.ts#L114) |
| `route-template.fieldDropoffName` | 已走 key | 下车点名称 | 名称 | [route-template-texts.ts:115](../../apps/web/src/lib/route-template-texts.ts#L115) |
| `route-template.fieldDropoffCoordinates` | 已走 key | 下车点坐标 | 文字 | [route-template-texts.ts:116](../../apps/web/src/lib/route-template-texts.ts#L116) |
| `route-template.waypointsTitle` | 已走 key | 经停点（{count} / {max}） | 标题 | [route-template-texts.ts:117](../../apps/web/src/lib/route-template-texts.ts#L117) |
| `route-template.waypointsHint` | 已走 key | 按客人经过的顺序排；每个点选停留时间，30 分钟一档。没有经停点就是从上车点直达下车点。 | 说明 | [route-template-texts.ts:118](../../apps/web/src/lib/route-template-texts.ts#L118) |
| `route-template.waypointLegend` | 已走 key | 经停点 {index} | 标题 | [route-template-texts.ts:119](../../apps/web/src/lib/route-template-texts.ts#L119) |
| `route-template.waypointName` | 已走 key | 名称 | 名称 | [route-template-texts.ts:120](../../apps/web/src/lib/route-template-texts.ts#L120) |
| `route-template.waypointCoordinates` | 已走 key | 坐标 | 文字 | [route-template-texts.ts:121](../../apps/web/src/lib/route-template-texts.ts#L121) |
| `route-template.waypointStay` | 已走 key | 停留 | 文字 | [route-template-texts.ts:122](../../apps/web/src/lib/route-template-texts.ts#L122) |
| `route-template.waypointStayPlaceholder` | 已走 key | 请选择 | 文字 | [route-template-texts.ts:123](../../apps/web/src/lib/route-template-texts.ts#L123) |
| `route-template.moveUp` | 已走 key | 上移 | 文字 | [route-template-texts.ts:124](../../apps/web/src/lib/route-template-texts.ts#L124) |
| `route-template.moveDown` | 已走 key | 下移 | 文字 | [route-template-texts.ts:125](../../apps/web/src/lib/route-template-texts.ts#L125) |
| `route-template.remove` | 已走 key | 删除 | 文字 | [route-template-texts.ts:126](../../apps/web/src/lib/route-template-texts.ts#L126) |
| `route-template.waypointUp` | 已走 key | 上移经停点 {index} | 文字 | [route-template-texts.ts:127](../../apps/web/src/lib/route-template-texts.ts#L127) |
| `route-template.waypointDown` | 已走 key | 下移经停点 {index} | 文字 | [route-template-texts.ts:128](../../apps/web/src/lib/route-template-texts.ts#L128) |
| `route-template.waypointRemove` | 已走 key | 删除经停点 {index} | 文字 | [route-template-texts.ts:129](../../apps/web/src/lib/route-template-texts.ts#L129) |
| `route-template.waypointAdd` | 已走 key | 添加经停点 | 文字 | [route-template-texts.ts:130](../../apps/web/src/lib/route-template-texts.ts#L130) |
| `route-template.waypointsFull` | 已走 key | 已经有 {max} 个经停点，不能再加了。 | 文字 | [route-template-texts.ts:131](../../apps/web/src/lib/route-template-texts.ts#L131) |
| `route-template.fieldSuggestedStart` | 已走 key | 建议出发时间（选填） | 文字 | [route-template-texts.ts:132](../../apps/web/src/lib/route-template-texts.ts#L132) |
| `route-template.fieldSuggestedStartHint` | 已走 key | 当地时间，写成 HH:MM，如 09:00。客人选这条线路时预填，可以改。 | 说明 | [route-template-texts.ts:133](../../apps/web/src/lib/route-template-texts.ts#L133) |
| `route-template.fieldSort` | 已走 key | 排序号 | 文字 | [route-template-texts.ts:134](../../apps/web/src/lib/route-template-texts.ts#L134) |
| `route-template.fieldSortHint` | 已走 key | 小的排前面；一样时先建的排前面。 | 说明 | [route-template-texts.ts:135](../../apps/web/src/lib/route-template-texts.ts#L135) |
| `route-template.submitCreate` | 已走 key | 保存为草稿 | 文字 | [route-template-texts.ts:136](../../apps/web/src/lib/route-template-texts.ts#L136) |
| `route-template.submitEdit` | 已走 key | 保存 | 文字 | [route-template-texts.ts:137](../../apps/web/src/lib/route-template-texts.ts#L137) |
| `route-template.saving` | 已走 key | 保存中… | 文字 | [route-template-texts.ts:138](../../apps/web/src/lib/route-template-texts.ts#L138) |
| `route-template.keptInput` | 已走 key | {reason}填的内容还在。 | 文字 | [route-template-texts.ts:139](../../apps/web/src/lib/route-template-texts.ts#L139) |
| `route-template.fixFields` | 已走 key | 有几处要改，见标红的栏。 | 文字 | [route-template-texts.ts:140](../../apps/web/src/lib/route-template-texts.ts#L140) |
| `route-template.conflict` | 已走 key | 这条线路刚被别人保存过，你的修改没有存上。请重新加载，看过最新内容再改（这里填的内容会丢掉）。 | 文字 | [route-template-texts.ts:141](../../apps/web/src/lib/route-template-texts.ts#L141) |
| `route-template.reload` | 已走 key | 重新加载 | 文字 | [route-template-texts.ts:142](../../apps/web/src/lib/route-template-texts.ts#L142) |
| `route-template.codeLength` | 已走 key | 线路代码要 {min}–{max} 个字符 | 文字 | [route-template-texts.ts:145](../../apps/web/src/lib/route-template-texts.ts#L145) |
| `route-template.codeFormat` | 已走 key | 线路代码只能用小写英文字母、数字和连字符（不能以连字符开头或结尾，不能连着两个），如 tokyo-day-tour | 文字 | [route-template-texts.ts:146](../../apps/web/src/lib/route-template-texts.ts#L146) |
| `route-template.codeTaken` | 已走 key | 这个线路代码已经被别的线路用了，请换一个 | 文字 | [route-template-texts.ts:147](../../apps/web/src/lib/route-template-texts.ts#L147) |
| `route-template.nameRequired` | 已走 key | 请填中文名称 | 提示 | [route-template-texts.ts:148](../../apps/web/src/lib/route-template-texts.ts#L148) |
| `route-template.tooLong` | 已走 key | 最多 {max} 个字 | 文字 | [route-template-texts.ts:149](../../apps/web/src/lib/route-template-texts.ts#L149) |
| `route-template.summaryZhRequired` | 已走 key | 填了日文或英文简介时，中文简介也要填 | 说明 | [route-template-texts.ts:150](../../apps/web/src/lib/route-template-texts.ts#L150) |
| `route-template.untrimmed` | 已走 key | 首尾不能有空格 | 文字 | [route-template-texts.ts:151](../../apps/web/src/lib/route-template-texts.ts#L151) |
| `route-template.cityRequired` | 已走 key | 请选城市 | 提示 | [route-template-texts.ts:152](../../apps/web/src/lib/route-template-texts.ts#L152) |
| `route-template.cityUnknown` | 已走 key | 这个城市不存在了，请重新选 | 文字 | [route-template-texts.ts:153](../../apps/web/src/lib/route-template-texts.ts#L153) |
| `route-template.placeNameRequired` | 已走 key | 请填地点名称 | 提示 | [route-template-texts.ts:154](../../apps/web/src/lib/route-template-texts.ts#L154) |
| `route-template.placeNameTooLong` | 已走 key | 地点名称最多 {max} 个字 | 文字 | [route-template-texts.ts:155](../../apps/web/src/lib/route-template-texts.ts#L155) |
| `route-template.latRange` | 已走 key | 纬度要在 -90 到 90 之间，最多 7 位小数 | 文字 | [route-template-texts.ts:156](../../apps/web/src/lib/route-template-texts.ts#L156) |
| `route-template.lngRange` | 已走 key | 经度要在 -180 到 180 之间，最多 7 位小数 | 文字 | [route-template-texts.ts:157](../../apps/web/src/lib/route-template-texts.ts#L157) |
| `route-template.stayRequired` | 已走 key | 请选停留时间 | 提示 | [route-template-texts.ts:158](../../apps/web/src/lib/route-template-texts.ts#L158) |
| `route-template.tooManyWaypoints` | 已走 key | 经停点最多 {max} 个 | 文字 | [route-template-texts.ts:159](../../apps/web/src/lib/route-template-texts.ts#L159) |
| `route-template.suggestedStartFormat` | 已走 key | 写成 HH:MM（00:00–23:59），如 09:00 | 文字 | [route-template-texts.ts:160](../../apps/web/src/lib/route-template-texts.ts#L160) |
| `route-template.sortRange` | 已走 key | 排序号要是 {min} 到 {max} 之间的整数 | 文字 | [route-template-texts.ts:161](../../apps/web/src/lib/route-template-texts.ts#L161) |
| `route-template.invalid` | 已走 key | 这一项的写法不对，请检查 | 提示 | [route-template-texts.ts:162](../../apps/web/src/lib/route-template-texts.ts#L162) |

## ② 服务规则的表单模型（service-rules-form.ts）

用在：供应商后台 · 商品编辑；运营后台 · 商品（只读查看）

文件：`apps/web/src/lib/service-rules-form.ts`

| key | 状态 | 中文 | 类型 | 位置 |
| --- | --- | --- | --- | --- |
| `service-rules-form.73d13b84` | 写死 | 请填时间，例如 {example} | 文字 | [service-rules-form.ts:165](../../apps/web/src/lib/service-rules-form.ts#L165)、166 行 |
| `service-rules-form.9520a269` | 写死 | 请填 00:00 到 23:59 之间的时间 | 文字 | [service-rules-form.ts:165](../../apps/web/src/lib/service-rules-form.ts#L165)、166 行 |
| `service-rules-form.5f501170` | 写死 | 下单有效期：这不是一个日期，请按 2026-10-08 的格式填写 | 文字 | [service-rules-form.ts:225](../../apps/web/src/lib/service-rules-form.ts#L225) |
| `service-rules-form.1a9db6c3` | 写死 | 下单有效期：结束日期不能早于开始日期 | 文字 | [service-rules-form.ts:229](../../apps/web/src/lib/service-rules-form.ts#L229) |
| `service-rules-form.29878308` | 写死 | 开始和结束不能相同。全天都接单请勾「全天 24 小时」 | 文字 | [service-rules-form.ts:233](../../apps/web/src/lib/service-rules-form.ts#L233) |
| `service-rules-form.ddd1a125` | 写死 | 服务时间 | 文字 | [service-rules-form.ts:233](../../apps/web/src/lib/service-rules-form.ts#L233) |
| `service-rules-form.e0df5637` | 写死 | 提前预订时长：请填 0 到 {maxLeadTimeHours} 之间的整数 | 文字 | [service-rules-form.ts:238](../../apps/web/src/lib/service-rules-form.ts#L238) |
| `service-rules-form.8e94639a` | 写死 | 备注最多 {maxNoteLength} 个字 | 文字 | [service-rules-form.ts:241](../../apps/web/src/lib/service-rules-form.ts#L241) |
| `service-rules-form.9fd4dca1` | 写死 | 每日加急库存：要停掉加急，请取消勾选「允许加急预订」 | 文字 | [service-rules-form.ts:248](../../apps/web/src/lib/service-rules-form.ts#L248) |
| `service-rules-form.d1e5306c` | 写死 | 每日加急库存：请填 1 到 {…} 之间的整数，或留空表示不限 | 文字 | [service-rules-form.ts:251](../../apps/web/src/lib/service-rules-form.ts#L251) |
| `service-rules-form.4ed1a621` | 写死 | 加急阶梯第 {…} 档 | 文字 | [service-rules-form.ts:256](../../apps/web/src/lib/service-rules-form.ts#L256) |
| `service-rules-form.de5846d0` | 写死 | {label}：请填写小时数 | 文字 | [service-rules-form.ts:260](../../apps/web/src/lib/service-rules-form.ts#L260) |
| `service-rules-form.41fe6320` | 写死 | {label}：提前预订时长是 0 小时时没有「来不及」的单。请关掉加急，或把提前预订时长改成至少 1 小时 | 文字 | [service-rules-form.ts:261](../../apps/web/src/lib/service-rules-form.ts#L261) |
| `service-rules-form.421e92ff` | 写死 | {label}：提前不足的小时数不能超过提前预订时长（现在是 {limit} 小时），请填 1 到 {limit}；要把更早下的单也算加急，先把提前预订时长改大 | 文字 | [service-rules-form.ts:261](../../apps/web/src/lib/service-rules-form.ts#L261) |
| `service-rules-form.bc2af467` | 写死 | {label}：请填 1 到 {limit} 之间的整数 | 文字 | [service-rules-form.ts:261](../../apps/web/src/lib/service-rules-form.ts#L261) |
| `service-rules-form.79ef7271` | 写死 | 第 {…} 档和第 {…} 档的小时数相同 | 文字 | [service-rules-form.ts:262](../../apps/web/src/lib/service-rules-form.ts#L262) |
| `service-rules-form.5e5c5cb3` | 写死 | {label}：请填写加收的金额，不加收请填 0 | 文字 | [service-rules-form.ts:268](../../apps/web/src/lib/service-rules-form.ts#L268) |
| `service-rules-form.2ca8ce81` | 写死 | 开始和结束不能相同 | 文字 | [service-rules-form.ts:278](../../apps/web/src/lib/service-rules-form.ts#L278) |
| `service-rules-form.876c71a6` | 写死 | 夜间时段 | 文字 | [service-rules-form.ts:278](../../apps/web/src/lib/service-rules-form.ts#L278) |
| `service-rules-form.d596c608` | 写死 | 夜间加价的金额 | 文字 | [service-rules-form.ts:279](../../apps/web/src/lib/service-rules-form.ts#L279) |
| `service-rules-form.107191bb` | 写死 | 免费等待：{…} | 文字 | [service-rules-form.ts:293](../../apps/web/src/lib/service-rules-form.ts#L293) |
| `service-rules-form.9175444d` | 写死 | 不能少于平台规定的 {minimum} 分钟 | 文字 | [service-rules-form.ts:293](../../apps/web/src/lib/service-rules-form.ts#L293) |
| `service-rules-form.c11416b8` | 写死 | 请填 {minimum} 到 1,440 之间的整数 | 文字 | [service-rules-form.ts:293](../../apps/web/src/lib/service-rules-form.ts#L293) |
| `service-rules-form.1bb97377` | 写死 | 附加服务「{…}」 | 文字 | [service-rules-form.ts:302](../../apps/web/src/lib/service-rules-form.ts#L302) |
| `service-rules-form.8f4bdd3b` | 写死 | {label}：请填单价，免费提供请填 0 | 文字 | [service-rules-form.ts:304](../../apps/web/src/lib/service-rules-form.ts#L304) |
| `service-rules-form.ad13869b` | 写死 | 司机语言第 {…} 行：请选择语言 | 文字 | [service-rules-form.ts:317](../../apps/web/src/lib/service-rules-form.ts#L317) |
| `service-rules-form.57b54599` | 写死 | 司机语言：{name}已经在第 {…} 行了 | 文字 | [service-rules-form.ts:318](../../apps/web/src/lib/service-rules-form.ts#L318) |
| `service-rules-form.9bb7f569` | 写死 | 司机语言第 {…} 行：请填单价，免费提供请填 0 | 文字 | [service-rules-form.ts:320](../../apps/web/src/lib/service-rules-form.ts#L320) |
| `service-rules-form.d74c4bc1` | 写死 | 司机语言第 {…} 行 | 文字 | [service-rules-form.ts:321](../../apps/web/src/lib/service-rules-form.ts#L321) |
| `service-rules-form.5ea260df` | 写死 | {label}：请填 0 到 {max} 之间的整数（分钟） | 文字 | [service-rules-form.ts:332](../../apps/web/src/lib/service-rules-form.ts#L332) |
| `service-rules-form.0c6571a1` | 写死 | 经停点默认占用 | 文字 | [service-rules-form.ts:335](../../apps/web/src/lib/service-rules-form.ts#L335) |
| `service-rules-form.3a0958bf` | 写死 | 整单缓冲 | 文字 | [service-rules-form.ts:336](../../apps/web/src/lib/service-rules-form.ts#L336) |
| `service-rules-form.72e3bcb8` | 写死 | 最低套餐：请填 1 到 {maxPackageHours} 之间的整数（小时），不限请留空 | 文字 | [service-rules-form.ts:341](../../apps/web/src/lib/service-rules-form.ts#L341) |
| `service-rules-form.dd6febf1` | 写死 | {label}：请填 {min} 到 {max} 之间的整数（{unit}） | 文字 | [service-rules-form.ts:348](../../apps/web/src/lib/service-rules-form.ts#L348) |
| `service-rules-form.2ccf8751` | 写死 | 分钟 | 文字 | [service-rules-form.ts:351](../../apps/web/src/lib/service-rules-form.ts#L351) |
| `service-rules-form.eb469252` | 写死 | 预计用时提醒线 | 文字 | [service-rules-form.ts:351](../../apps/web/src/lib/service-rules-form.ts#L351) |
| `service-rules-form.f41f7b2d` | 写死 | 全程提醒线 | 文字 | [service-rules-form.ts:352](../../apps/web/src/lib/service-rules-form.ts#L352) |
| `service-rules-form.fb43adfb` | 写死 | 公里 | 文字 | [service-rules-form.ts:352](../../apps/web/src/lib/service-rules-form.ts#L352) |
| `service-rules-form.1baf9869` | 写死 | 加急阶梯：请填 1 到 {…} 之间的整数 | 文字 | [service-rules-form.ts:388](../../apps/web/src/lib/service-rules-form.ts#L388) |
| `service-rules-form.54b8991f` | 写死 | 加急阶梯：提前预订时长是 0 小时时没有「来不及」的单。请关掉加急，或把提前预订时长改成至少 1 小时 | 文字 | [service-rules-form.ts:388](../../apps/web/src/lib/service-rules-form.ts#L388) |
| `service-rules-form.98702c23` | 写死 | 提前预订时长 | 文字 | [service-rules-form.ts:388](../../apps/web/src/lib/service-rules-form.ts#L388) |
| `service-rules-form.b9fe5258` | 写死 | 免费等待：不能少于平台规定的 {…} 分钟 | 文字 | [service-rules-form.ts:390](../../apps/web/src/lib/service-rules-form.ts#L390) |
| `service-rules-form.b3f973ba` | 写死 | 免费等待：包车由平台固定为 {…} 分钟（从约定的开始时间起计入套餐时长），不能改 | 文字 | [service-rules-form.ts:392](../../apps/web/src/lib/service-rules-form.ts#L392) |
| `service-rules-form.bba81998` | 写死 | 请填 {…} 到 {…} 之间的数 | 文字 | [service-rules-form.ts:394](../../apps/web/src/lib/service-rules-form.ts#L394) |
| `service-rules-form.96733c27` | 写死 | 最多 {…} 条 | 文字 | [service-rules-form.ts:396](../../apps/web/src/lib/service-rules-form.ts#L396) |
| `service-rules-form.fd720179` | 写死 | 最多 {…} 个字 | 文字 | [service-rules-form.ts:398](../../apps/web/src/lib/service-rules-form.ts#L398) |
| `service-rules-form.400556ea` | 写死 | 有重复的内容 | 文字 | [service-rules-form.ts:400](../../apps/web/src/lib/service-rules-form.ts#L400) |
| `service-rules-form.b6b40d97` | 写死 | 这一项不符合要求，请检查后重试 | 文字 | [service-rules-form.ts:402](../../apps/web/src/lib/service-rules-form.ts#L402) |

## Stripe.js 的加载和本站用到的那一小部分类型（stripe-js.ts）

用在：官网（客人预订） · 订单页（查订单、管理订单）；嵌入预订（合作网站上的组件和嵌入页） · 嵌入预订页（合作网站里的预订页）

文件：`apps/web/src/lib/stripe-js.ts`

| key | 状态 | 中文 | 类型 | 位置 |
| --- | --- | --- | --- | --- |
| `stripe-js.659ad8de` | 写死 | Stripe.js 没有加载出来 | 文字 | [stripe-js.ts:67](../../apps/web/src/lib/stripe-js.ts#L67) |

## 供应商后台的界面文字（tenant-console-texts.ts）

用在：供应商后台 · Webhook 设置（运营后台的推送记录也在这里）；供应商后台 · 价格规则总览；供应商后台 · 企业信息；供应商后台 · 公司；供应商后台 · 区域列表；供应商后台 · 区域地图（运营后台也用）；供应商后台 · 区域编辑；供应商后台 · 司机和车辆；供应商后台 · 商品列表；供应商后台 · 商品编辑；供应商后台 · 工单；供应商后台 · 收款账户；供应商后台 · 救援单和扣款；供应商后台 · 服务表现；供应商后台 · 订单（列表、详情）；供应商后台 · 账单；供应商后台 · 通知（运营后台的通知中心、通知模板也在这里）；供应商后台 · 首页；司机页 · 司机任务页；官网（客人预订） · 多日行程报价页（/book/trip）；官网（客人预订） · 官网外框（页头、页脚、出错页）；官网（客人预订） · 法律文案（特定商取引法に基づく表記、キャンセルポリシー、プライバシーポリシー）；官网（客人预订） · 订单页（查订单、管理订单）；官网（客人预订） · 预订页（/book）；嵌入预订（合作网站上的组件和嵌入页） · 嵌入预订页（合作网站里的预订页）；登录和账号（两个后台共用） · 两步验证；登录和账号（两个后台共用） · 修改密码；登录和账号（两个后台共用） · 找不到页面；登录和账号（两个后台共用） · 登录；登录和账号（两个后台共用） · 设置密码（接受邀请、重设密码）；运营后台 · 主数据 · 地点；运营后台 · 主数据 · 城市；运营后台 · 主数据 · 车型组和附加服务；运营后台 · 主数据列表（城市、地点、车型组、附加服务）；运营后台 · 主数据编辑（共用表单）；运营后台 · 人工报价；运营后台 · 供应商（列表、新建、详情）；运营后台 · 共享区域去重；运营后台 · 取消政策；运营后台 · 商品（只读查看）；运营后台 · 处理导入的机场；运营后台 · 官网设置；运营后台 · 嵌入组件；运营后台 · 工单详情；运营后台 · 工单（列表、新建）；运营后台 · 常用线路（列表、新建、详情）；运营后台 · 平台员工；运营后台 · 异常队列；运营后台 · 待审核；运营后台 · 报价试算；运营后台 · 收款账户审核和银行文件；运营后台 · 救援；运营后台 · 未覆盖需求；运营后台 · 汇率；运营后台 · 渠道；运营后台 · 系统设置（审计日志、系统状态）；运营后台 · 订单（列表、详情）；运营后台 · 财务结算（账单、付款批次）；运营后台 · 账号安全和角色；运营后台 · 资质审核；运营后台 · 赔付表；运营后台 · 首页

文件：`apps/web/src/lib/tenant-console-texts.ts`

| key | 状态 | 中文 | 类型 | 位置 |
| --- | --- | --- | --- | --- |
| `tenant-console.portalName` | 已走 key | 供应商后台 | 名称 | [tenant-console-texts.ts:8](../../apps/web/src/lib/tenant-console-texts.ts#L8) |
| `tenant-console.skipToMain` | 已走 key | 跳到正文 | 文字 | [tenant-console-texts.ts:10](../../apps/web/src/lib/tenant-console-texts.ts#L10) |
| `tenant-console.mainMenu` | 已走 key | 主菜单 | 文字 | [tenant-console-texts.ts:11](../../apps/web/src/lib/tenant-console-texts.ts#L11) |
| `tenant-console.openMenu` | 已走 key | 打开菜单 | 文字 | [tenant-console-texts.ts:12](../../apps/web/src/lib/tenant-console-texts.ts#L12) |
| `tenant-console.breadcrumb` | 已走 key | 当前位置 | 文字 | [tenant-console-texts.ts:13](../../apps/web/src/lib/tenant-console-texts.ts#L13) |
| `tenant-console.loadingMenu` | 已走 key | 正在加载菜单 | 文字 | [tenant-console-texts.ts:14](../../apps/web/src/lib/tenant-console-texts.ts#L14) |
| `tenant-console.accountMenu` | 已走 key | 账号菜单： | 文字 | [tenant-console-texts.ts:15](../../apps/web/src/lib/tenant-console-texts.ts#L15) |
| `tenant-console.account` | 已走 key | 账号 | 文字 | [tenant-console-texts.ts:16](../../apps/web/src/lib/tenant-console-texts.ts#L16) |
| `tenant-console.accountSecurity` | 已走 key | 账号安全 | 文字 | [tenant-console-texts.ts:17](../../apps/web/src/lib/tenant-console-texts.ts#L17) |
| `tenant-console.changePassword` | 已走 key | 修改密码 | 文字 | [tenant-console-texts.ts:18](../../apps/web/src/lib/tenant-console-texts.ts#L18) |
| `tenant-console.signOut` | 已走 key | 退出登录 | 文字 | [tenant-console-texts.ts:19](../../apps/web/src/lib/tenant-console-texts.ts#L19) |
| `tenant-console.todoCount` | 已走 key | {n} 条待办 | 文字 | [tenant-console-texts.ts:20](../../apps/web/src/lib/tenant-console-texts.ts#L20) |
| `tenant-console.langLabel` | 已走 key | 界面语言 | 名称 | [tenant-console-texts.ts:22](../../apps/web/src/lib/tenant-console-texts.ts#L22) |
| `tenant-console.navHome` | 已走 key | 首页 | 文字 | [tenant-console-texts.ts:24](../../apps/web/src/lib/tenant-console-texts.ts#L24) |
| `tenant-console.navCatalog` | 已走 key | 商品配置 | 文字 | [tenant-console-texts.ts:25](../../apps/web/src/lib/tenant-console-texts.ts#L25) |
| `tenant-console.navAreas` | 已走 key | 区域 | 文字 | [tenant-console-texts.ts:26](../../apps/web/src/lib/tenant-console-texts.ts#L26) |
| `tenant-console.navProducts` | 已走 key | 商品 | 文字 | [tenant-console-texts.ts:27](../../apps/web/src/lib/tenant-console-texts.ts#L27) |
| `tenant-console.navPriceRules` | 已走 key | 价格规则 | 文字 | [tenant-console-texts.ts:28](../../apps/web/src/lib/tenant-console-texts.ts#L28) |
| `tenant-console.navOrders` | 已走 key | 订单 | 文字 | [tenant-console-texts.ts:29](../../apps/web/src/lib/tenant-console-texts.ts#L29) |
| `tenant-console.navRescueOffers` | 已走 key | 救援单 | 文字 | [tenant-console-texts.ts:30](../../apps/web/src/lib/tenant-console-texts.ts#L30) |
| `tenant-console.navDeductions` | 已走 key | 违约金与扣款 | 文字 | [tenant-console-texts.ts:31](../../apps/web/src/lib/tenant-console-texts.ts#L31) |
| `tenant-console.navTickets` | 已走 key | 工单 | 文字 | [tenant-console-texts.ts:32](../../apps/web/src/lib/tenant-console-texts.ts#L32) |
| `tenant-console.navStatements` | 已走 key | 账单 | 文字 | [tenant-console-texts.ts:33](../../apps/web/src/lib/tenant-console-texts.ts#L33) |
| `tenant-console.navFleet` | 已走 key | 车队 | 文字 | [tenant-console-texts.ts:34](../../apps/web/src/lib/tenant-console-texts.ts#L34) |
| `tenant-console.navDrivers` | 已走 key | 司机 | 文字 | [tenant-console-texts.ts:35](../../apps/web/src/lib/tenant-console-texts.ts#L35) |
| `tenant-console.navVehicles` | 已走 key | 车辆 | 文字 | [tenant-console-texts.ts:36](../../apps/web/src/lib/tenant-console-texts.ts#L36) |
| `tenant-console.navCompany` | 已走 key | 企业资质 | 文字 | [tenant-console-texts.ts:37](../../apps/web/src/lib/tenant-console-texts.ts#L37) |
| `tenant-console.navPerformance` | 已走 key | 履约评分 | 文字 | [tenant-console-texts.ts:38](../../apps/web/src/lib/tenant-console-texts.ts#L38) |
| `tenant-console.navSettings` | 已走 key | 设置 | 文字 | [tenant-console-texts.ts:39](../../apps/web/src/lib/tenant-console-texts.ts#L39) |
| `tenant-console.navCompanyInfo` | 已走 key | 企业信息 | 文字 | [tenant-console-texts.ts:40](../../apps/web/src/lib/tenant-console-texts.ts#L40) |
| `tenant-console.navWebhook` | 已走 key | 调度对接（Webhook） | 文字 | [tenant-console-texts.ts:41](../../apps/web/src/lib/tenant-console-texts.ts#L41) |
| `tenant-console.navNotifications` | 已走 key | 通知 | 文字 | [tenant-console-texts.ts:42](../../apps/web/src/lib/tenant-console-texts.ts#L42) |
| `tenant-console.roleAdmin` | 已走 key | 管理员 | 说明 | [tenant-console-texts.ts:44](../../apps/web/src/lib/tenant-console-texts.ts#L44) |
| `tenant-console.rolePricing` | 已走 key | 商品价格 | 文字 | [tenant-console-texts.ts:45](../../apps/web/src/lib/tenant-console-texts.ts#L45) |
| `tenant-console.roleDispatch` | 已走 key | 调度 | 文字 | [tenant-console-texts.ts:46](../../apps/web/src/lib/tenant-console-texts.ts#L46) |
| `tenant-console.roleFinance` | 已走 key | 财务 | 文字 | [tenant-console-texts.ts:47](../../apps/web/src/lib/tenant-console-texts.ts#L47) |
| `tenant-console.roleReadonly` | 已走 key | 只读 | 文字 | [tenant-console-texts.ts:48](../../apps/web/src/lib/tenant-console-texts.ts#L48) |
| `tenant-console.portalName~2` | 已走 key | Supplier console | 名称 | [tenant-console-texts.ts:54](../../apps/web/src/lib/tenant-console-texts.ts#L54) |
| `tenant-console.skipToMain~2` | 已走 key | Skip to main content | 文字 | [tenant-console-texts.ts:55](../../apps/web/src/lib/tenant-console-texts.ts#L55) |
| `tenant-console.mainMenu~2` | 已走 key | Main menu | 文字 | [tenant-console-texts.ts:56](../../apps/web/src/lib/tenant-console-texts.ts#L56) |
| `tenant-console.openMenu~2` | 已走 key | Open menu | 文字 | [tenant-console-texts.ts:57](../../apps/web/src/lib/tenant-console-texts.ts#L57) |
| `tenant-console.breadcrumb~2` | 已走 key | You are here | 文字 | [tenant-console-texts.ts:58](../../apps/web/src/lib/tenant-console-texts.ts#L58) |
| `tenant-console.loadingMenu~2` | 已走 key | Loading menu | 文字 | [tenant-console-texts.ts:59](../../apps/web/src/lib/tenant-console-texts.ts#L59) |
| `tenant-console.accountMenu~2` | 已走 key | Account menu:  | 文字 | [tenant-console-texts.ts:60](../../apps/web/src/lib/tenant-console-texts.ts#L60) |
| `tenant-console.account~2` | 已走 key | Account | 文字 | [tenant-console-texts.ts:61](../../apps/web/src/lib/tenant-console-texts.ts#L61) |
| `tenant-console.accountSecurity~2` | 已走 key | Account security | 文字 | [tenant-console-texts.ts:62](../../apps/web/src/lib/tenant-console-texts.ts#L62) |
| `tenant-console.changePassword~2` | 已走 key | Change password | 文字 | [tenant-console-texts.ts:63](../../apps/web/src/lib/tenant-console-texts.ts#L63) |
| `tenant-console.signOut~2` | 已走 key | Sign out | 文字 | [tenant-console-texts.ts:64](../../apps/web/src/lib/tenant-console-texts.ts#L64) |
| `tenant-console.todoCount~2` | 已走 key | {n} to-dos | 文字 | [tenant-console-texts.ts:65](../../apps/web/src/lib/tenant-console-texts.ts#L65) |
| `tenant-console.langLabel~2` | 已走 key | Language | 名称 | [tenant-console-texts.ts:66](../../apps/web/src/lib/tenant-console-texts.ts#L66) |
| `tenant-console.navHome~2` | 已走 key | Home | 文字 | [tenant-console-texts.ts:67](../../apps/web/src/lib/tenant-console-texts.ts#L67) |
| `tenant-console.navCatalog~2` | 已走 key | Catalog | 文字 | [tenant-console-texts.ts:68](../../apps/web/src/lib/tenant-console-texts.ts#L68) |
| `tenant-console.navAreas~2` | 已走 key | Areas | 文字 | [tenant-console-texts.ts:69](../../apps/web/src/lib/tenant-console-texts.ts#L69) |
| `tenant-console.navProducts~2` | 已走 key | Products | 文字 | [tenant-console-texts.ts:70](../../apps/web/src/lib/tenant-console-texts.ts#L70) |
| `tenant-console.navPriceRules~2` | 已走 key | Price rules | 文字 | [tenant-console-texts.ts:71](../../apps/web/src/lib/tenant-console-texts.ts#L71) |
| `tenant-console.navOrders~2` | 已走 key | Orders | 文字 | [tenant-console-texts.ts:72](../../apps/web/src/lib/tenant-console-texts.ts#L72) |
| `tenant-console.navRescueOffers~2` | 已走 key | Rescue offers | 文字 | [tenant-console-texts.ts:73](../../apps/web/src/lib/tenant-console-texts.ts#L73) |
| `tenant-console.navDeductions~2` | 已走 key | Penalties &amp; deductions | 文字 | [tenant-console-texts.ts:74](../../apps/web/src/lib/tenant-console-texts.ts#L74) |
| `tenant-console.navTickets~2` | 已走 key | Tickets | 文字 | [tenant-console-texts.ts:75](../../apps/web/src/lib/tenant-console-texts.ts#L75) |
| `tenant-console.navStatements~2` | 已走 key | Statements | 文字 | [tenant-console-texts.ts:76](../../apps/web/src/lib/tenant-console-texts.ts#L76) |
| `tenant-console.navFleet~2` | 已走 key | Fleet | 文字 | [tenant-console-texts.ts:77](../../apps/web/src/lib/tenant-console-texts.ts#L77) |
| `tenant-console.navDrivers~2` | 已走 key | Drivers | 文字 | [tenant-console-texts.ts:78](../../apps/web/src/lib/tenant-console-texts.ts#L78) |
| `tenant-console.navVehicles~2` | 已走 key | Vehicles | 文字 | [tenant-console-texts.ts:79](../../apps/web/src/lib/tenant-console-texts.ts#L79) |
| `tenant-console.navCompany~2` | 已走 key | Company documents | 文字 | [tenant-console-texts.ts:80](../../apps/web/src/lib/tenant-console-texts.ts#L80) |
| `tenant-console.navPerformance~2` | 已走 key | Performance | 文字 | [tenant-console-texts.ts:81](../../apps/web/src/lib/tenant-console-texts.ts#L81) |
| `tenant-console.navSettings~2` | 已走 key | Settings | 文字 | [tenant-console-texts.ts:82](../../apps/web/src/lib/tenant-console-texts.ts#L82) |
| `tenant-console.navCompanyInfo~2` | 已走 key | Company profile | 文字 | [tenant-console-texts.ts:83](../../apps/web/src/lib/tenant-console-texts.ts#L83) |
| `tenant-console.navWebhook~2` | 已走 key | Dispatch integration (Webhook) | 文字 | [tenant-console-texts.ts:84](../../apps/web/src/lib/tenant-console-texts.ts#L84) |
| `tenant-console.navNotifications~2` | 已走 key | Notifications | 文字 | [tenant-console-texts.ts:85](../../apps/web/src/lib/tenant-console-texts.ts#L85) |
| `tenant-console.roleAdmin~2` | 已走 key | Admin | 说明 | [tenant-console-texts.ts:86](../../apps/web/src/lib/tenant-console-texts.ts#L86) |
| `tenant-console.rolePricing~2` | 已走 key | Products &amp; pricing | 文字 | [tenant-console-texts.ts:87](../../apps/web/src/lib/tenant-console-texts.ts#L87) |
| `tenant-console.roleDispatch~2` | 已走 key | Dispatcher | 文字 | [tenant-console-texts.ts:88](../../apps/web/src/lib/tenant-console-texts.ts#L88) |
| `tenant-console.roleFinance~2` | 已走 key | Finance | 文字 | [tenant-console-texts.ts:89](../../apps/web/src/lib/tenant-console-texts.ts#L89) |
| `tenant-console.roleReadonly~2` | 已走 key | Read-only | 文字 | [tenant-console-texts.ts:90](../../apps/web/src/lib/tenant-console-texts.ts#L90) |
| `tenant-console.roleKeys.admin` | 已走 key | roleAdmin | 文字 | [tenant-console-texts.ts:102](../../apps/web/src/lib/tenant-console-texts.ts#L102) |
| `tenant-console.roleKeys.pricing` | 已走 key | rolePricing | 文字 | [tenant-console-texts.ts:103](../../apps/web/src/lib/tenant-console-texts.ts#L103) |
| `tenant-console.roleKeys.dispatch` | 已走 key | roleDispatch | 文字 | [tenant-console-texts.ts:104](../../apps/web/src/lib/tenant-console-texts.ts#L104) |
| `tenant-console.roleKeys.finance` | 已走 key | roleFinance | 文字 | [tenant-console-texts.ts:105](../../apps/web/src/lib/tenant-console-texts.ts#L105) |
| `tenant-console.roleKeys.readonly` | 已走 key | roleReadonly | 文字 | [tenant-console-texts.ts:106](../../apps/web/src/lib/tenant-console-texts.ts#L106) |

## 时刻、日期的输入整理和「读回来的话」（time-input.ts）

用在：供应商后台 · 企业信息；供应商后台 · 公司；供应商后台 · 商品编辑；供应商后台 · 工单；供应商后台 · 收款账户；供应商后台 · 救援单和扣款；供应商后台 · 订单（列表、详情）；供应商后台 · 账单；供应商后台 · 首页；运营后台 · 人工报价；运营后台 · 供应商（列表、新建、详情）；运营后台 · 取消政策；运营后台 · 商品（只读查看）；运营后台 · 工单详情；运营后台 · 工单（列表、新建）；运营后台 · 异常队列；运营后台 · 待审核；运营后台 · 报价试算；运营后台 · 收款账户审核和银行文件；运营后台 · 救援；运营后台 · 汇率；运营后台 · 渠道；运营后台 · 系统设置（审计日志、系统状态）；运营后台 · 订单（列表、详情）；运营后台 · 财务结算（账单、付款批次）；运营后台 · 账号安全和角色；运营后台 · 赔付表；运营后台 · 首页

文件：`apps/web/src/lib/time-input.ts`

| key | 状态 | 中文 | 类型 | 位置 |
| --- | --- | --- | --- | --- |
| `time-input.4a478b10` | 写死 | {rest} 分钟 | 文字 | [time-input.ts:36](../../apps/web/src/lib/time-input.ts#L36) |
| `time-input.831c767b` | 写死 | {hours} 小时 {rest} 分钟 | 文字 | [time-input.ts:36](../../apps/web/src/lib/time-input.ts#L36) |
| `time-input.e637ea0b` | 写死 | {hours} 小时 | 文字 | [time-input.ts:36](../../apps/web/src/lib/time-input.ts#L36) |
| `time-input.d31ec9ba` | 写死 | 全天 24 小时 | 文字 | [time-input.ts:51](../../apps/web/src/lib/time-input.ts#L51) |
| `time-input.86017af9` | 写死 | 每天 {start}–{end}，共 {…} | 文字 | [time-input.ts:52](../../apps/web/src/lib/time-input.ts#L52) |
| `time-input.33687955` | 写死 | 每天 {start}–次日 {end}，共 {…}{…} | 文字 | [time-input.ts:53](../../apps/web/src/lib/time-input.ts#L53) |
| `time-input.78499a50` | 写死 | （跨午夜） | 文字 | [time-input.ts:53](../../apps/web/src/lib/time-input.ts#L53) |
| `time-input.5925e5c1` | 写死 | = {days} 天 {rest} 小时 | 文字 | [time-input.ts:61](../../apps/web/src/lib/time-input.ts#L61) |
| `time-input.8bc2dc5c` | 写死 | = {days} 天 | 文字 | [time-input.ts:61](../../apps/web/src/lib/time-input.ts#L61) |
| `time-input.a8d238bc` | 写死 | {from} 至 {to} | 文字 | [time-input.ts:66](../../apps/web/src/lib/time-input.ts#L66) |
| `time-input.55469bca` | 写死 | 从 {from} 起 | 文字 | [time-input.ts:67](../../apps/web/src/lib/time-input.ts#L67) |
| `time-input.153587e9` | 写死 | 到 {to} 为止 | 文字 | [time-input.ts:68](../../apps/web/src/lib/time-input.ts#L68) |

## 配色切换（palette-texts.ts）

用在：供应商后台 · Webhook 设置（运营后台的推送记录也在这里）；供应商后台 · 价格规则总览；供应商后台 · 企业信息；供应商后台 · 公司；供应商后台 · 区域列表；供应商后台 · 区域地图（运营后台也用）；供应商后台 · 区域编辑；供应商后台 · 司机和车辆；供应商后台 · 商品列表；供应商后台 · 商品编辑；供应商后台 · 工单；供应商后台 · 收款账户；供应商后台 · 救援单和扣款；供应商后台 · 服务表现；供应商后台 · 订单（列表、详情）；供应商后台 · 账单；供应商后台 · 通知（运营后台的通知中心、通知模板也在这里）；供应商后台 · 首页；登录和账号（两个后台共用） · 修改密码；登录和账号（两个后台共用） · 找不到页面；运营后台 · 主数据列表（城市、地点、车型组、附加服务）；运营后台 · 主数据编辑（共用表单）；运营后台 · 人工报价；运营后台 · 供应商（列表、新建、详情）；运营后台 · 共享区域去重；运营后台 · 取消政策；运营后台 · 商品（只读查看）；运营后台 · 处理导入的机场；运营后台 · 官网设置；运营后台 · 嵌入组件；运营后台 · 工单详情；运营后台 · 工单（列表、新建）；运营后台 · 常用线路（列表、新建、详情）；运营后台 · 平台员工；运营后台 · 异常队列；运营后台 · 待审核；运营后台 · 报价试算；运营后台 · 收款账户审核和银行文件；运营后台 · 救援；运营后台 · 未覆盖需求；运营后台 · 汇率；运营后台 · 渠道；运营后台 · 系统设置（审计日志、系统状态）；运营后台 · 订单（列表、详情）；运营后台 · 财务结算（账单、付款批次）；运营后台 · 账号安全和角色；运营后台 · 资质审核；运营后台 · 赔付表；运营后台 · 首页

文件：`apps/web/src/theme/palette-texts.ts`

| key | 状态 | 中文 | 类型 | 位置 |
| --- | --- | --- | --- | --- |
| `palette.label` | 已走 key | 配色 | 名称 | [palette-texts.ts:8](../../apps/web/src/theme/palette-texts.ts#L8) |
| `palette.neutral` | 已走 key | 中性 | 文字 | [palette-texts.ts:9](../../apps/web/src/theme/palette-texts.ts#L9) |
| `palette.warm` | 已走 key | 暖橙 | 文字 | [palette-texts.ts:10](../../apps/web/src/theme/palette-texts.ts#L10) |
| `palette.label~2` | 已走 key | Color palette | 名称 | [palette-texts.ts:16](../../apps/web/src/theme/palette-texts.ts#L16) |
| `palette.neutral~2` | 已走 key | Neutral | 文字 | [palette-texts.ts:16](../../apps/web/src/theme/palette-texts.ts#L16) |
| `palette.warm~2` | 已走 key | Warm orange | 文字 | [palette-texts.ts:16](../../apps/web/src/theme/palette-texts.ts#L16) |

## 主题（theme.ts）

用在：供应商后台 · Webhook 设置（运营后台的推送记录也在这里）；供应商后台 · 价格规则总览；供应商后台 · 企业信息；供应商后台 · 公司；供应商后台 · 区域列表；供应商后台 · 区域地图（运营后台也用）；供应商后台 · 区域编辑；供应商后台 · 司机和车辆；供应商后台 · 商品列表；供应商后台 · 商品编辑；供应商后台 · 工单；供应商后台 · 收款账户；供应商后台 · 救援单和扣款；供应商后台 · 服务表现；供应商后台 · 订单（列表、详情）；供应商后台 · 账单；供应商后台 · 通知（运营后台的通知中心、通知模板也在这里）；供应商后台 · 首页；司机页 · 司机任务页；官网（客人预订） · 官网外框（页头、页脚、出错页）；登录和账号（两个后台共用） · 两步验证；登录和账号（两个后台共用） · 修改密码；登录和账号（两个后台共用） · 找不到页面；登录和账号（两个后台共用） · 登录；登录和账号（两个后台共用） · 设置密码（接受邀请、重设密码）；运营后台 · 主数据列表（城市、地点、车型组、附加服务）；运营后台 · 主数据编辑（共用表单）；运营后台 · 人工报价；运营后台 · 供应商（列表、新建、详情）；运营后台 · 共享区域去重；运营后台 · 取消政策；运营后台 · 商品（只读查看）；运营后台 · 处理导入的机场；运营后台 · 官网设置；运营后台 · 嵌入组件；运营后台 · 工单详情；运营后台 · 工单（列表、新建）；运营后台 · 常用线路（列表、新建、详情）；运营后台 · 平台员工；运营后台 · 异常队列；运营后台 · 待审核；运营后台 · 报价试算；运营后台 · 收款账户审核和银行文件；运营后台 · 救援；运营后台 · 未覆盖需求；运营后台 · 汇率；运营后台 · 渠道；运营后台 · 系统设置（审计日志、系统状态）；运营后台 · 订单（列表、详情）；运营后台 · 财务结算（账单、付款批次）；运营后台 · 账号安全和角色；运营后台 · 资质审核；运营后台 · 赔付表；运营后台 · 首页

文件：`apps/web/src/theme/theme.ts`

| key | 状态 | 中文 | 类型 | 位置 |
| --- | --- | --- | --- | --- |
| `theme.2772cbce` | 写死 | 跟随系统 | 名称 | [theme.ts:11](../../apps/web/src/theme/theme.ts#L11) |
| `theme.221df0ba` | 写死 | 亮色 | 名称 | [theme.ts:12](../../apps/web/src/theme/theme.ts#L12) |
| `theme.36bf4150` | 写死 | 暗色 | 名称 | [theme.ts:13](../../apps/web/src/theme/theme.ts#L13) |
