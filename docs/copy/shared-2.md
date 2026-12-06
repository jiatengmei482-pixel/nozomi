# 前端公共组件和共用文案（第 2 / 2 份）

由 `pnpm copy:export` 从代码生成，不要手改。本区域共 2198 条：写死 1490 条，已走 key 708 条。列的意思见 [README](README.md)。

本区域分 2 份：[第 1 份](shared.md) · 第 2 份

## 页面

- [订单中心（order-center-display.ts）](#订单中心order-center-displayts)（53 条）
- [预订页的表单规则里客人看到的固定文案（order-form-texts.ts）](#预订页的表单规则里客人看到的固定文案order-form-textsts)（37 条）
- [取消、改单、事后加收、取消政策在页面上的说法（order-money-display.ts）](#取消改单事后加收取消政策在页面上的说法order-money-displayts)（74 条）
- [付款组件的接入点（payment-driver.ts）](#付款组件的接入点payment-driverts)（4 条）
- [Stripe 的付款错误 → 给客人看的中文（payment-errors.ts）](#stripe-的付款错误--给客人看的中文payment-errorsts)（19 条）
- [运营后台「供应商、平台员工」各页面共用的文字和校验（platform-display.ts）](#运营后台供应商平台员工各页面共用的文字和校验platform-displayts)（78 条）
- [两个后台（portal.ts）](#两个后台portalts)（4 条）
- [价格日历的月份、格子和选日期（price-calendar.ts）](#价格日历的月份格子和选日期price-calendarts)（7 条）
- [「价格规则」页签的表格模型（price-form.ts）](#价格规则页签的表格模型price-formts)（69 条）
- [后台（pricing-basis-display.ts）](#后台pricing-basis-displayts)（9 条）
- [商品在界面上怎么写（product-display.ts）](#商品在界面上怎么写product-displayts)（68 条）
- [商品各页面共用的出错文字（product-failure.ts）](#商品各页面共用的出错文字product-failurets)（5 条）
- [企业信息和资料修改申请（profile-display.ts）](#企业信息和资料修改申请profile-displayts)（17 条）
- [救援改派与违约金在页面上的说法（rescue-display.ts）](#救援改派与违约金在页面上的说法rescue-displayts)（32 条）
- [点对点「线路价」（route-prices.ts）](#点对点线路价route-pricests)（29 条）
- [② 服务规则的表单模型（service-rules-form.ts）](#②-服务规则的表单模型service-rules-formts)（48 条）
- [官网（site-display.ts）](#官网site-displayts)（69 条）
- [主站外框（site-layout-texts.ts）](#主站外框site-layout-textsts)（17 条）
- [新预订页每一步的按钮条（step-bar-texts.ts）](#新预订页每一步的按钮条step-bar-textsts)（4 条）
- [Stripe.js 的加载和本站用到的那一小部分类型（stripe-js.ts）](#stripejs-的加载和本站用到的那一小部分类型stripe-jsts)（1 条）
- [时刻、日期的输入整理和「读回来的话」（time-input.ts）](#时刻日期的输入整理和读回来的话time-inputts)（12 条）
- [官网行程报价页 /book/trip（trip-texts.ts）](#官网行程报价页-booktriptrip-textsts)（202 条）
- [把一段文字写进剪贴板（use-copy-text.tsx）](#把一段文字写进剪贴板use-copy-texttsx)（5 条）
- [主题（theme.ts）](#主题themets)（3 条）

## 订单中心（order-center-display.ts）

用在：供应商后台 · 工单；供应商后台 · 收款账户；供应商后台 · 订单（列表、详情）；供应商后台 · 账单；供应商后台 · 首页；运营后台 · 人工报价；运营后台 · 工单详情；运营后台 · 工单（列表、新建）；运营后台 · 异常队列；运营后台 · 待审核；运营后台 · 收款账户审核和银行文件；运营后台 · 订单（列表、详情）；运营后台 · 财务结算（账单、付款批次）；运营后台 · 赔付表；运营后台 · 首页

文件：`apps/web/src/lib/order-center-display.ts`

| key | 状态 | 中文 | 类型 | 位置 |
| --- | --- | --- | --- | --- |
| `order-center-display.28020208` | 写死 | 已超时 | 名称 | [order-center-display.ts:105](../../apps/web/src/lib/order-center-display.ts#L105) |
| `order-center-display.b903fc32` | 写死 | 人工处理完 | 文字 | [order-center-display.ts:107](../../apps/web/src/lib/order-center-display.ts#L107) |
| `order-center-display.c57c361c` | 写死 | 条件已解除（系统关闭） | 文字 | [order-center-display.ts:107](../../apps/web/src/lib/order-center-display.ts#L107) |
| `order-center-display.69a03116` | 写死 | 取消后才付到钱 | 按钮 | [order-center-display.ts:109](../../apps/web/src/lib/order-center-display.ts#L109) |
| `order-center-display.6c6642a6` | 写死 | 退款失败 | 提示 | [order-center-display.ts:109](../../apps/web/src/lib/order-center-display.ts#L109) |
| `order-center-display.a495df15` | 写死 | 客人拒付 | 文字 | [order-center-display.ts:109](../../apps/web/src/lib/order-center-display.ts#L109) |
| `order-center-display.f2c70f03` | 写死 | 事后加收扣款失败 | 提示 | [order-center-display.ts:109](../../apps/web/src/lib/order-center-display.ts#L109) |
| `order-center-display.2f07a42c` | 写死 | 工单赔付 | 文字 | [order-center-display.ts:110](../../apps/web/src/lib/order-center-display.ts#L110) |
| `order-center-display.680910d1` | 写死 | 取消 | 文字 | [order-center-display.ts:110](../../apps/web/src/lib/order-center-display.ts#L110) |
| `order-center-display.f9a72806` | 写死 | 改期退差价 | 文字 | [order-center-display.ts:110](../../apps/web/src/lib/order-center-display.ts#L110) |
| `order-center-display.0b5d3512` | 写死 | 改期补差价 | 文字 | [order-center-display.ts:111](../../apps/web/src/lib/order-center-display.ts#L111) |
| `order-center-display.9ada6773` | 写死 | 事后加收 | 文字 | [order-center-display.ts:111](../../apps/web/src/lib/order-center-display.ts#L111) |
| `order-center-display.e4de012a` | 写死 | 下单付款 | 文字 | [order-center-display.ts:111](../../apps/web/src/lib/order-center-display.ts#L111) |
| `order-center-display.4e65cb1e` | 写死 | 派车截止 | 文字 | [order-center-display.ts:124](../../apps/web/src/lib/order-center-display.ts#L124) |
| `order-center-display.4e199186` | 写死 | 司机应到 | 文字 | [order-center-display.ts:127](../../apps/web/src/lib/order-center-display.ts#L127) |
| `order-center-display.4f3f725c` | 写死 | 客人报告司机没到 | 文字 | [order-center-display.ts:128](../../apps/web/src/lib/order-center-display.ts#L128) |
| `order-center-display.819859e2` | 写死 | 用车时间 | 文字 | [order-center-display.ts:132](../../apps/web/src/lib/order-center-display.ts#L132)、156 行 |
| `order-center-display.c42a8dbd` | 写死 | 推送的事件 | 文字 | [order-center-display.ts:135](../../apps/web/src/lib/order-center-display.ts#L135) |
| `order-center-display.af61ca4a` | 写死 | 最后一次失败 | 文字 | [order-center-display.ts:136](../../apps/web/src/lib/order-center-display.ts#L136) |
| `order-center-display.1f342135` | 写死 | 对方的应答 | 文字 | [order-center-display.ts:137](../../apps/web/src/lib/order-center-display.ts#L137) |
| `order-center-display.337c1aa2` | 写死 | 供应商提交 no-show | 文字 | [order-center-display.ts:140](../../apps/web/src/lib/order-center-display.ts#L140) |
| `order-center-display.f717b8cd` | 写死 | 加收类型 | 文字 | [order-center-display.ts:143](../../apps/web/src/lib/order-center-display.ts#L143) |
| `order-center-display.75a3f85c` | 写死 | 转人工的原因 | 文字 | [order-center-display.ts:144](../../apps/web/src/lib/order-center-display.ts#L144) |
| `order-center-display.5afcdc28` | 写死 | 客人异议期到 | 文字 | [order-center-display.ts:145](../../apps/web/src/lib/order-center-display.ts#L145) |
| `order-center-display.53d91f88` | 写死 | 原因 | 文字 | [order-center-display.ts:148](../../apps/web/src/lib/order-center-display.ts#L148) |
| `order-center-display.f42e20c7` | 写死 | 退款用途 | 文字 | [order-center-display.ts:149](../../apps/web/src/lib/order-center-display.ts#L149) |
| `order-center-display.d2510542` | 写死 | 收款 | 文字 | [order-center-display.ts:150](../../apps/web/src/lib/order-center-display.ts#L150) |
| `order-center-display.07ba1505` | 写死 | 金额 | 文字 | [order-center-display.ts:151](../../apps/web/src/lib/order-center-display.ts#L151) |
| `order-center-display.5dfd81ff` | 写死 | 已退 | 文字 | [order-center-display.ts:152](../../apps/web/src/lib/order-center-display.ts#L152) |
| `order-center-display.e0c813d5` | 写死 | 救援情形 | 文字 | [order-center-display.ts:155](../../apps/web/src/lib/order-center-display.ts#L155) |
| `order-center-display.e288667b` | 写死 | 你 | 文字 | [order-center-display.ts:165](../../apps/web/src/lib/order-center-display.ts#L165)、237 行 |
| `order-center-display.d7ffc32a` | 写死 | （已停用的同事） | 文字 | [order-center-display.ts:166](../../apps/web/src/lib/order-center-display.ts#L166) |
| `order-center-display.7017a51f` | 写死 | 供应商 | 文字 | [order-center-display.ts:173](../../apps/web/src/lib/order-center-display.ts#L173)、197、199、224 行 |
| `order-center-display.76419952` | 写死 | 租户 | 文字 | [order-center-display.ts:173](../../apps/web/src/lib/order-center-display.ts#L173) |
| `order-center-display.2f8e8a53` | 写死 | 等供应商回复 | 名称 | [order-center-display.ts:178](../../apps/web/src/lib/order-center-display.ts#L178) |
| `order-center-display.1c34b49a` | 写死 | 系统 | 文字 | [order-center-display.ts:197](../../apps/web/src/lib/order-center-display.ts#L197)、230 行 |
| `order-center-display.206698be` | 写死 | 渠道 | 文字 | [order-center-display.ts:197](../../apps/web/src/lib/order-center-display.ts#L197)、226 行 |
| `order-center-display.8b8db200` | 写死 | 客人 | 文字 | [order-center-display.ts:197](../../apps/web/src/lib/order-center-display.ts#L197)、228 行 |
| `order-center-display.990d7f03` | 写死 | 客服 | 文字 | [order-center-display.ts:197](../../apps/web/src/lib/order-center-display.ts#L197) |
| `order-center-display.571c561c` | 写死 | 平台 | 文字 | [order-center-display.ts:199](../../apps/web/src/lib/order-center-display.ts#L199)、222 行 |
| `order-center-display.5fc5152a` | 写死 | 驳回（按未履约处理） | 名称 | [order-center-display.ts:204](../../apps/web/src/lib/order-center-display.ts#L204) |
| `order-center-display.faaaf88b` | 写死 | 通过（客人未出现） | 名称 | [order-center-display.ts:204](../../apps/web/src/lib/order-center-display.ts#L204) |
| `order-center-display.b1fd3f52` | 写死 | 成立 | 名称 | [order-center-display.ts:205](../../apps/web/src/lib/order-center-display.ts#L205) |
| `order-center-display.bc304548` | 写死 | 不成立 | 名称 | [order-center-display.ts:206](../../apps/web/src/lib/order-center-display.ts#L206) |
| `order-center-display.582c00dc` | 写死 | 已处理 | 名称 | [order-center-display.ts:207](../../apps/web/src/lib/order-center-display.ts#L207) |
| `order-center-display.e7736389` | 写死 | 通过 | 名称 | [order-center-display.ts:208](../../apps/web/src/lib/order-center-display.ts#L208) |
| `order-center-display.3e7bba26` | 写死 | 待财务另付 | 文字 | [order-center-display.ts:216](../../apps/web/src/lib/order-center-display.ts#L216) |
| `order-center-display.753e6fcd` | 写死 | 不用另付 | 文字 | [order-center-display.ts:216](../../apps/web/src/lib/order-center-display.ts#L216) |
| `order-center-display.f4a00c8b` | 写死 | 已另付 | 文字 | [order-center-display.ts:216](../../apps/web/src/lib/order-center-display.ts#L216) |
| `order-center-display.2da2b5d0` | 写死 | 平台员工 | 文字 | [order-center-display.ts:222](../../apps/web/src/lib/order-center-display.ts#L222) |
| `order-center-display.9f49836f` | 写死 | 你们 | 文字 | [order-center-display.ts:224](../../apps/web/src/lib/order-center-display.ts#L224) |
| `order-center-display.b04fb95e` | 写死 | （同事） | 名称 | [order-center-display.ts:238](../../apps/web/src/lib/order-center-display.ts#L238) |
| `order-center-display.6d50e5ad` | 写死 | （已超时） | 文字 | [order-center-display.ts:244](../../apps/web/src/lib/order-center-display.ts#L244) |

## 预订页的表单规则里客人看到的固定文案（order-form-texts.ts）

用在：供应商后台 · Webhook 设置（运营后台的推送记录也在这里）；供应商后台 · 价格规则总览；供应商后台 · 企业信息；供应商后台 · 公司；供应商后台 · 区域列表；供应商后台 · 区域地图（运营后台也用）；供应商后台 · 区域编辑；供应商后台 · 司机和车辆；供应商后台 · 商品列表；供应商后台 · 商品编辑；供应商后台 · 工单；供应商后台 · 收款账户；供应商后台 · 救援单和扣款；供应商后台 · 服务表现；供应商后台 · 订单（列表、详情）；供应商后台 · 账单；供应商后台 · 通知（运营后台的通知中心、通知模板也在这里）；供应商后台 · 首页；司机页 · 司机任务页；官网（客人预订） · 多日行程报价页（/book/trip）；官网（客人预订） · 官网外框（页头、页脚、出错页）；官网（客人预订） · 旧预订地址跳转；官网（客人预订） · 法律文案（特定商取引法に基づく表記、キャンセルポリシー、プライバシーポリシー）；官网（客人预订） · 订单页（查订单、管理订单）；官网（客人预订） · 预订页（/book）；嵌入预订（合作网站上的组件和嵌入页） · 嵌入预订页（合作网站里的预订页）；登录和账号（两个后台共用） · 两步验证；登录和账号（两个后台共用） · 修改密码；登录和账号（两个后台共用） · 找不到页面；登录和账号（两个后台共用） · 登录；登录和账号（两个后台共用） · 设置密码（接受邀请、重设密码）；运营后台 · 主数据 · 地点；运营后台 · 主数据 · 车型组和附加服务；运营后台 · 主数据列表（城市、地点、车型组、附加服务）；运营后台 · 主数据编辑（共用表单）；运营后台 · 人工报价；运营后台 · 供应商（列表、新建、详情）；运营后台 · 共享区域去重；运营后台 · 取消政策；运营后台 · 商品（只读查看）；运营后台 · 处理导入的机场；运营后台 · 官网设置；运营后台 · 嵌入组件；运营后台 · 工单详情；运营后台 · 工单（列表、新建）；运营后台 · 平台员工；运营后台 · 异常队列；运营后台 · 待审核；运营后台 · 报价试算；运营后台 · 收款账户审核和银行文件；运营后台 · 救援；运营后台 · 未覆盖需求；运营后台 · 汇率；运营后台 · 渠道；运营后台 · 系统设置（审计日志、系统状态）；运营后台 · 订单（列表、详情）；运营后台 · 财务结算（账单、付款批次）；运营后台 · 账号安全和角色；运营后台 · 资质审核；运营后台 · 赔付表；运营后台 · 首页

文件：`apps/web/src/lib/order-form-texts.ts`

| key | 状态 | 中文 | 类型 | 位置 |
| --- | --- | --- | --- | --- |
| `order-form.messagingWechat` | 已走 key | 微信 | 文字 | [order-form-texts.ts:51](../../apps/web/src/lib/order-form-texts.ts#L51) |
| `order-form.consent` | 已走 key | 同意保存这次付款用的银行卡，用于服务后产生的费用（如超时等候） | 文字 | [order-form-texts.ts:52](../../apps/web/src/lib/order-form-texts.ts#L52) |
| `order-form.consentHelp` | 已走 key | 服务后的费用会先通知您，48 小时内可以在订单页提异议；没有异议才会扣款。 | 说明 | [order-form-texts.ts:53](../../apps/web/src/lib/order-form-texts.ts#L53) |
| `order-form.hintPhone` | 已走 key | 以 + 和国家码开头，如 +81 90-1234-5678。司机和客服用它联系您 | 说明 | [order-form-texts.ts:54](../../apps/web/src/lib/order-form-texts.ts#L54) |
| `order-form.hintEmail` | 已走 key | 订单链接会发到这个邮箱；链接丢了，可以在「查订单」用订单号和这个邮箱重新发 | 说明 | [order-form-texts.ts:55](../../apps/web/src/lib/order-form-texts.ts#L55) |
| `order-form.hintArrivalFlight` | 已走 key | 如 NH211。航班延误时司机按实际落地时间等候 | 说明 | [order-form-texts.ts:56](../../apps/web/src/lib/order-form-texts.ts#L56) |
| `order-form.errName` | 已走 key | 请填写乘车人姓名 | 名称 | [order-form-texts.ts:57](../../apps/web/src/lib/order-form-texts.ts#L57) |
| `order-form.errPhone` | 已走 key | 请填写带国家码的手机号，如 +81 90-1234-5678、+86 138 0000 0000 | 文字 | [order-form-texts.ts:58](../../apps/web/src/lib/order-form-texts.ts#L58) |
| `order-form.errEmail` | 已走 key | 请填写正确的邮箱，订单确认和查看链接会发到这里 | 文字 | [order-form-texts.ts:59](../../apps/web/src/lib/order-form-texts.ts#L59) |
| `order-form.errFlightRequired` | 已走 key | 接机要填航班号，司机按航班落地时间等候 | 提示 | [order-form-texts.ts:60](../../apps/web/src/lib/order-form-texts.ts#L60) |
| `order-form.errFlightFormat` | 已走 key | 航班号的格式不对，如 NH211、MU523 | 文字 | [order-form-texts.ts:61](../../apps/web/src/lib/order-form-texts.ts#L61) |
| `order-form.errFlightKind` | 已走 key | 请选择国际航班还是国内航班：国际航班免费等待更久 | 文字 | [order-form-texts.ts:62](../../apps/web/src/lib/order-form-texts.ts#L62) |
| `order-form.errPickupAddress` | 已走 key | 请填写上车的地址或酒店名 | 文字 | [order-form-texts.ts:63](../../apps/web/src/lib/order-form-texts.ts#L63) |
| `order-form.errDropoffAddress` | 已走 key | 请填写下车的地址或酒店名 | 文字 | [order-form-texts.ts:64](../../apps/web/src/lib/order-form-texts.ts#L64) |
| `order-form.errMessagingHandle` | 已走 key | 已选择即时通讯工具，请填写账号 | 文字 | [order-form-texts.ts:65](../../apps/web/src/lib/order-form-texts.ts#L65) |
| `order-form.errConsent` | 已走 key | 需要同意保存支付方式才能下单 | 文字 | [order-form-texts.ts:66](../../apps/web/src/lib/order-form-texts.ts#L66) |
| `order-form.quoteExpired` | 已走 key | 报价已经过了 30 分钟的有效期，请重新查询价格。 | 文字 | [order-form-texts.ts:67](../../apps/web/src/lib/order-form-texts.ts#L67) |
| `order-form.quoteOrdered` | 已走 key | 这个报价已经下过单了。要再订一辆，请重新查询价格。 | 文字 | [order-form-texts.ts:68](../../apps/web/src/lib/order-form-texts.ts#L68) |
| `order-form.quoteGone` | 已走 key | 这辆车刚刚被订完或暂停预订了，请重新查询价格。 | 文字 | [order-form-texts.ts:69](../../apps/web/src/lib/order-form-texts.ts#L69) |
| `order-form.fieldsMarked` | 已走 key | 有几项没有通过检查，请看标红的地方。 | 文字 | [order-form-texts.ts:70](../../apps/web/src/lib/order-form-texts.ts#L70) |
| `order-form.invalid` | 已走 key | 提交的内容不符合要求，请检查后重试。 | 提示 | [order-form-texts.ts:71](../../apps/web/src/lib/order-form-texts.ts#L71) |
| `order-form.fieldRejected` | 已走 key | 这一项没有通过检查，请修改。 | 文字 | [order-form-texts.ts:72](../../apps/web/src/lib/order-form-texts.ts#L72) |
| `order-form.mqRequired` | 已走 key | 请至少填一项：邮箱或 WhatsApp | 提示 | [order-form-texts.ts:73](../../apps/web/src/lib/order-form-texts.ts#L73) |
| `order-form.mqEmail` | 已走 key | 邮箱的格式不对，请写完整，如 name@example.com | 文字 | [order-form-texts.ts:74](../../apps/web/src/lib/order-form-texts.ts#L74) |
| `order-form.mqWhatsapp` | 已走 key | WhatsApp 号码请以 + 和国家码开头（如日本 +81、中国 +86），共 8 到 15 位数字 | 文字 | [order-form-texts.ts:75](../../apps/web/src/lib/order-form-texts.ts#L75) |
| `order-form.mqWhatsappHint` | 已走 key | 以 + 和国家码开头，如日本 +81、中国 +86；可以有空格 | 说明 | [order-form-texts.ts:76](../../apps/web/src/lib/order-form-texts.ts#L76) |
| `order-form.mqConsent` | 已走 key | 提交即同意客服通过您留下的方式联系您 | 文字 | [order-form-texts.ts:77](../../apps/web/src/lib/order-form-texts.ts#L77) |
| `order-form.mqSuccess` | 已走 key | 已收到。客服会通过您留下的邮箱或 WhatsApp 联系您报价，请留意消息。 | 文字 | [order-form-texts.ts:78](../../apps/web/src/lib/order-form-texts.ts#L78) |
| `order-form.missingPickup` | 已走 key | 上车地点 | 文字 | [order-form-texts.ts:79](../../apps/web/src/lib/order-form-texts.ts#L79) |
| `order-form.missingFrom` | 已走 key | 出发地 | 文字 | [order-form-texts.ts:80](../../apps/web/src/lib/order-form-texts.ts#L80) |
| `order-form.missingTo` | 已走 key | 目的地 | 文字 | [order-form-texts.ts:81](../../apps/web/src/lib/order-form-texts.ts#L81) |
| `order-form.missingHours` | 已走 key | 包车时长 | 文字 | [order-form-texts.ts:82](../../apps/web/src/lib/order-form-texts.ts#L82) |
| `order-form.missingDateTime` | 已走 key | 日期和时间 | 文字 | [order-form-texts.ts:83](../../apps/web/src/lib/order-form-texts.ts#L83) |
| `order-form.whatsappHello` | 已走 key | 您好，我想咨询用车报价。 | 文字 | [order-form-texts.ts:84](../../apps/web/src/lib/order-form-texts.ts#L84) |
| `order-form.addressOnly` | 已走 key | 只填地点，不要填姓名、电话。 | 文字 | [order-form-texts.ts:85](../../apps/web/src/lib/order-form-texts.ts#L85) |
| `order-form.draftExpired` | 已走 key | 预订链接已过期或无效，请在下面重新填写行程。 | 文字 | [order-form-texts.ts:86](../../apps/web/src/lib/order-form-texts.ts#L86) |
| `order-form.draftFailed` | 已走 key | 没能读取预订信息，请重新填写，或稍后刷新页面。 | 提示 | [order-form-texts.ts:87](../../apps/web/src/lib/order-form-texts.ts#L87) |

## 取消、改单、事后加收、取消政策在页面上的说法（order-money-display.ts）

用在：供应商后台 · 企业信息；供应商后台 · 公司；供应商后台 · 商品编辑；供应商后台 · 工单；供应商后台 · 收款账户；供应商后台 · 订单（列表、详情）；供应商后台 · 账单；供应商后台 · 通知（运营后台的通知中心、通知模板也在这里）；供应商后台 · 首页；司机页 · 司机任务页；官网（客人预订） · 订单页（查订单、管理订单）；嵌入预订（合作网站上的组件和嵌入页） · 嵌入预订页（合作网站里的预订页）；运营后台 · 人工报价；运营后台 · 供应商（列表、新建、详情）；运营后台 · 取消政策；运营后台 · 商品（只读查看）；运营后台 · 嵌入组件；运营后台 · 工单详情；运营后台 · 工单（列表、新建）；运营后台 · 异常队列；运营后台 · 待审核；运营后台 · 收款账户审核和银行文件；运营后台 · 救援；运营后台 · 汇率；运营后台 · 渠道；运营后台 · 系统设置（审计日志、系统状态）；运营后台 · 订单（列表、详情）；运营后台 · 财务结算（账单、付款批次）；运营后台 · 账号安全和角色；运营后台 · 赔付表；运营后台 · 首页

文件：`apps/web/src/lib/order-money-display.ts`

| key | 状态 | 中文 | 类型 | 位置 |
| --- | --- | --- | --- | --- |
| `order-money-display.3d386e54` | 写死 | 包车 | 文字 | [order-money-display.ts:32](../../apps/web/src/lib/order-money-display.ts#L32) |
| `order-money-display.4f3a0131` | 写死 | 接送机 | 文字 | [order-money-display.ts:32](../../apps/web/src/lib/order-money-display.ts#L32) |
| `order-money-display.d4a33ffa` | 写死 | 点对点 | 文字 | [order-money-display.ts:32](../../apps/web/src/lib/order-money-display.ts#L32) |
| `order-money-display.572ea3a2` | 写死 | 扣 {…} | 文字 | [order-money-display.ts:39](../../apps/web/src/lib/order-money-display.ts#L39) |
| `order-money-display.d4eb74ec` | 写死 | 免费 | 文字 | [order-money-display.ts:39](../../apps/web/src/lib/order-money-display.ts#L39) |
| `order-money-display.0959ff13` | 写死 | 用车前 ≥ {min\_hours\_before} 小时 | 文字 | [order-money-display.ts:49](../../apps/web/src/lib/order-money-display.ts#L49) |
| `order-money-display.2d9a593f` | 写死 | {min\_hours\_before}–{upper} 小时 | 文字 | [order-money-display.ts:49](../../apps/web/src/lib/order-money-display.ts#L49) |
| `order-money-display.6f9d571b` | 写死 | &lt; {upper} 小时 | 文字 | [order-money-display.ts:49](../../apps/web/src/lib/order-money-display.ts#L49) |
| `order-money-display.a5b1cc1b` | 写死 | 任何时候 | 文字 | [order-money-display.ts:49](../../apps/web/src/lib/order-money-display.ts#L49) |
| `order-money-display.24fd9dac` | 写死 | 改派 | 文字 | [order-money-display.ts:62](../../apps/web/src/lib/order-money-display.ts#L62) |
| `order-money-display.bf4b5c67` | 写死 | 改单 | 文字 | [order-money-display.ts:63](../../apps/web/src/lib/order-money-display.ts#L63) |
| `order-money-display.2e5e89f9` | 写死 | 客人申请修改 | 文字 | [order-money-display.ts:64](../../apps/web/src/lib/order-money-display.ts#L64) |
| `order-money-display.e8400a15` | 写死 | 修改调整中 | 文字 | [order-money-display.ts:65](../../apps/web/src/lib/order-money-display.ts#L65) |
| `order-money-display.181827e7` | 写死 | 修改被拒绝 | 文字 | [order-money-display.ts:66](../../apps/web/src/lib/order-money-display.ts#L66) |
| `order-money-display.f49cefff` | 写死 | 修改没有确认 | 文字 | [order-money-display.ts:67](../../apps/web/src/lib/order-money-display.ts#L67) |
| `order-money-display.1893fcbf` | 写死 | 审核通过 | 文字 | [order-money-display.ts:68](../../apps/web/src/lib/order-money-display.ts#L68) |
| `order-money-display.1aa94b36` | 写死 | 发起救援 | 文字 | [order-money-display.ts:69](../../apps/web/src/lib/order-money-display.ts#L69) |
| `order-money-display.69d8abef` | 写死 | 转给救援供应商 | 文字 | [order-money-display.ts:70](../../apps/web/src/lib/order-money-display.ts#L70) |
| `order-money-display.37eef5b7` | 写死 | 救援接单 | 文字 | [order-money-display.ts:71](../../apps/web/src/lib/order-money-display.ts#L71) |
| `order-money-display.9c51dee9` | 写死 | 客人报告司机未到 | 文字 | [order-money-display.ts:72](../../apps/web/src/lib/order-money-display.ts#L72) |
| `order-money-display.f71f903a` | 写死 | 客人对加收提异议 | 文字 | [order-money-display.ts:73](../../apps/web/src/lib/order-money-display.ts#L73) |
| `order-money-display.c9bc73c9` | 写死 | 还没有收款或退款。客人付款、平台退款后，每一笔都会列在这里。 | 文字 | [order-money-display.ts:77](../../apps/web/src/lib/order-money-display.ts#L77) |
| `order-money-display.89b2e753` | 写死 | 还没有状态变化的记录。 | 文字 | [order-money-display.ts:80](../../apps/web/src/lib/order-money-display.ts#L80) |
| `order-money-display.cf3ae3f4` | 写死 | 客人取消了订单 | 提示 | [order-money-display.ts:92](../../apps/web/src/lib/order-money-display.ts#L92) |
| `order-money-display.bb67509e` | 写死 | 正在建付款 | 文字 | [order-money-display.ts:101](../../apps/web/src/lib/order-money-display.ts#L101) |
| `order-money-display.1e606310` | 写死 | 等客人付款 | 文字 | [order-money-display.ts:102](../../apps/web/src/lib/order-money-display.ts#L102) |
| `order-money-display.3743b00e` | 写死 | 付款处理中 | 文字 | [order-money-display.ts:103](../../apps/web/src/lib/order-money-display.ts#L103) |
| `order-money-display.43629250` | 写死 | 已付款 | 文字 | [order-money-display.ts:104](../../apps/web/src/lib/order-money-display.ts#L104) |
| `order-money-display.aa99e28a` | 写死 | 已作废（没有付款） | 文字 | [order-money-display.ts:105](../../apps/web/src/lib/order-money-display.ts#L105) |
| `order-money-display.2b765973` | 写死 | 扣款失败 | 提示 | [order-money-display.ts:106](../../apps/web/src/lib/order-money-display.ts#L106)、149 行 |
| `order-money-display.9bc45dc3` | 写死 | 补差价中 | 名称 | [order-money-display.ts:114](../../apps/web/src/lib/order-money-display.ts#L114) |
| `order-money-display.655672ba` | 写死 | 修改待确认 | 名称 | [order-money-display.ts:115](../../apps/web/src/lib/order-money-display.ts#L115) |
| `order-money-display.8ccd9c48` | 写死 | 调整中 | 名称 | [order-money-display.ts:116](../../apps/web/src/lib/order-money-display.ts#L116) |
| `order-money-display.4298f1a1` | 写死 | 已生效 | 名称 | [order-money-display.ts:117](../../apps/web/src/lib/order-money-display.ts#L117) |
| `order-money-display.4aa55b6e` | 写死 | 已拒绝 | 名称 | [order-money-display.ts:118](../../apps/web/src/lib/order-money-display.ts#L118) |
| `order-money-display.af26098a` | 写死 | 超时没确认 | 名称 | [order-money-display.ts:119](../../apps/web/src/lib/order-money-display.ts#L119) |
| `order-money-display.95bcab28` | 写死 | 差价没扣到 | 名称 | [order-money-display.ts:120](../../apps/web/src/lib/order-money-display.ts#L120) |
| `order-money-display.b12e9fe6` | 写死 | 已作废 | 名称 | [order-money-display.ts:121](../../apps/web/src/lib/order-money-display.ts#L121) |
| `order-money-display.9bbbc8d4` | 写死 | 客人申请修改，等你处理 | 文字 | [order-money-display.ts:126](../../apps/web/src/lib/order-money-display.ts#L126) |
| `order-money-display.d47500cf` | 写死 | 客人改了联系信息，已生效 | 文字 | [order-money-display.ts:127](../../apps/web/src/lib/order-money-display.ts#L127) |
| `order-money-display.f576427f` | 写死 | 修改已生效 | 文字 | [order-money-display.ts:128](../../apps/web/src/lib/order-money-display.ts#L128) |
| `order-money-display.daf48ea1` | 写死 | 修改没有通过（超时或平台代为拒绝） | 文字 | [order-money-display.ts:129](../../apps/web/src/lib/order-money-display.ts#L129) |
| `order-money-display.ab2e8623` | 写死 | 订单已取消 | 文字 | [order-money-display.ts:130](../../apps/web/src/lib/order-money-display.ts#L130) |
| `order-money-display.d4a453dd` | 写死 | 订单进入救援改派 | 文字 | [order-money-display.ts:131](../../apps/web/src/lib/order-money-display.ts#L131) |
| `order-money-display.d14cda0c` | 写死 | 需调整司机：{driver\_name} 没有邮箱，系统通知不到，请马上联系他。 | 文字 | [order-money-display.ts:137](../../apps/web/src/lib/order-money-display.ts#L137) |
| `order-money-display.80e720dc` | 写死 | 需调整司机：你们设置了手动发送，系统没有给 {driver\_name} 发邮件，请马上联系他。 | 文字 | [order-money-display.ts:138](../../apps/web/src/lib/order-money-display.ts#L138) |
| `order-money-display.80e8cde8` | 写死 | 需调整司机：系统已发邮件给 {driver\_name}，请确认他已经知道。 | 文字 | [order-money-display.ts:139](../../apps/web/src/lib/order-money-display.ts#L139) |
| `order-money-display.ac94679e` | 写死 | 异议期内 | 名称 | [order-money-display.ts:143](../../apps/web/src/lib/order-money-display.ts#L143) |
| `order-money-display.7d3ae224` | 写死 | 待平台审核 | 名称 | [order-money-display.ts:144](../../apps/web/src/lib/order-money-display.ts#L144) |
| `order-money-display.3ce19fa7` | 写死 | 客人有异议 | 名称 | [order-money-display.ts:145](../../apps/web/src/lib/order-money-display.ts#L145) |
| `order-money-display.031bb4df` | 写死 | 等扣款 | 名称 | [order-money-display.ts:146](../../apps/web/src/lib/order-money-display.ts#L146) |
| `order-money-display.83cd4c9a` | 写死 | 扣款中 | 名称 | [order-money-display.ts:147](../../apps/web/src/lib/order-money-display.ts#L147) |
| `order-money-display.db2c1c1d` | 写死 | 已扣款 | 名称 | [order-money-display.ts:148](../../apps/web/src/lib/order-money-display.ts#L148) |
| `order-money-display.6b8e768d` | 写死 | 已驳回 | 名称 | [order-money-display.ts:150](../../apps/web/src/lib/order-money-display.ts#L150) |
| `order-money-display.b072f360` | 写死 | 已撤回 | 名称 | [order-money-display.ts:151](../../apps/web/src/lib/order-money-display.ts#L151) |
| `order-money-display.4b3c69fd` | 写死 | 等着发 | 名称 | [order-money-display.ts:155](../../apps/web/src/lib/order-money-display.ts#L155) |
| `order-money-display.24ca5573` | 写死 | 处理中 | 名称 | [order-money-display.ts:156](../../apps/web/src/lib/order-money-display.ts#L156) |
| `order-money-display.ebe735bd` | 写死 | 已退 | 名称 | [order-money-display.ts:157](../../apps/web/src/lib/order-money-display.ts#L157) |
| `order-money-display.b8c46cc8` | 写死 | 失败 | 名称 | [order-money-display.ts:158](../../apps/web/src/lib/order-money-display.ts#L158) |
| `order-money-display.8029b075` | 写死 | 客人提了异议 | 文字 | [order-money-display.ts:165](../../apps/web/src/lib/order-money-display.ts#L165) |
| `order-money-display.e651eb19` | 写死 | 没有凭证 | 文字 | [order-money-display.ts:165](../../apps/web/src/lib/order-money-display.ts#L165) |
| `order-money-display.fdb57ff6` | 写死 | 超过对外价 50% | 文字 | [order-money-display.ts:165](../../apps/web/src/lib/order-money-display.ts#L165) |
| `order-money-display.746a7d93` | 写死 | 乘客 | 文字 | [order-money-display.ts:182](../../apps/web/src/lib/order-money-display.ts#L182) |
| `order-money-display.f62d813f` | 写死 | 航班号 | 文字 | [order-money-display.ts:183](../../apps/web/src/lib/order-money-display.ts#L183) |
| `order-money-display.15e44e63` | 写死 | 航班类型 | 文字 | [order-money-display.ts:184](../../apps/web/src/lib/order-money-display.ts#L184) |
| `order-money-display.dbcc475a` | 写死 | 即时通讯 | 文字 | [order-money-display.ts:185](../../apps/web/src/lib/order-money-display.ts#L185) |
| `order-money-display.2cde1f2b` | 写死 | 备注 | 说明 | [order-money-display.ts:186](../../apps/web/src/lib/order-money-display.ts#L186) |
| `order-money-display.bb011796` | 写死 | 上车点地址 | 文字 | [order-money-display.ts:187](../../apps/web/src/lib/order-money-display.ts#L187) |
| `order-money-display.b2559e1a` | 写死 | 下车点地址 | 文字 | [order-money-display.ts:188](../../apps/web/src/lib/order-money-display.ts#L188) |
| `order-money-display.d55b1004` | 写死 | 用车时间 | 文字 | [order-money-display.ts:189](../../apps/web/src/lib/order-money-display.ts#L189) |
| `order-money-display.495c1779` | 写死 | 人数 | 文字 | [order-money-display.ts:190](../../apps/web/src/lib/order-money-display.ts#L190) |
| `order-money-display.184c6b62` | 写死 | 行李 | 文字 | [order-money-display.ts:191](../../apps/web/src/lib/order-money-display.ts#L191) |
| `order-money-display.317d9e19` | 写死 | 国际航班 | 文字 | [order-money-display.ts:202](../../apps/web/src/lib/order-money-display.ts#L202) |
| `order-money-display.f7f8c380` | 写死 | 国内航班 | 文字 | [order-money-display.ts:202](../../apps/web/src/lib/order-money-display.ts#L202) |

## 付款组件的接入点（payment-driver.ts）

用在：官网（客人预订） · 订单页（查订单、管理订单）；嵌入预订（合作网站上的组件和嵌入页） · 嵌入预订页（合作网站里的预订页）

文件：`apps/web/src/lib/payment-driver.ts`

| key | 状态 | 中文 | 类型 | 位置 |
| --- | --- | --- | --- | --- |
| `payment-driver.e6c6c3cb` | 写死 | 地址里还有订单令牌 | 错误提示 | [payment-driver.ts:209](../../apps/web/src/lib/payment-driver.ts#L209) |
| `payment-driver.673c3899` | 写死 | Stripe.js 没有加载出来 | 错误提示 | [payment-driver.ts:214](../../apps/web/src/lib/payment-driver.ts#L214) |
| `payment-driver.3f0070eb` | 写死 | 查不到这笔付款 | 错误提示 | [payment-driver.ts:218](../../apps/web/src/lib/payment-driver.ts#L218) |
| `payment-driver.45c8cf1d` | 写死 | 付款表单没有加载出来 | 错误提示 | [payment-driver.ts:229](../../apps/web/src/lib/payment-driver.ts#L229) |

## Stripe 的付款错误 → 给客人看的中文（payment-errors.ts）

用在：官网（客人预订） · 订单页（查订单、管理订单）；嵌入预订（合作网站上的组件和嵌入页） · 嵌入预订页（合作网站里的预订页）

文件：`apps/web/src/lib/payment-errors.ts`

| key | 状态 | 中文 | 类型 | 位置 |
| --- | --- | --- | --- | --- |
| `payment-errors.80440a83` | 写死 | 您的银行卡被拒绝了。请换一张卡，或联系发卡银行。 | 文字 | [payment-errors.ts:16](../../apps/web/src/lib/payment-errors.ts#L16) |
| `payment-errors.59d379fa` | 写死 | 银行没有接受这次付款。请换一张卡，或稍后再试；多次失败请联系客服。 | 文字 | [payment-errors.ts:17](../../apps/web/src/lib/payment-errors.ts#L17) |
| `payment-errors.c945639d` | 写死 | 请检查银行卡信息后再付。 | 文字 | [payment-errors.ts:18](../../apps/web/src/lib/payment-errors.ts#L18) |
| `payment-errors.0290b50f` | 写死 | 卡号不正确。请检查后再付。 | 文字 | [payment-errors.ts:20](../../apps/web/src/lib/payment-errors.ts#L20) |
| `payment-errors.35ece861` | 写死 | 安全码不正确。请检查后再付。 | 文字 | [payment-errors.ts:21](../../apps/web/src/lib/payment-errors.ts#L21) |
| `payment-errors.66133f1d` | 写死 | 有效期不正确。请检查后再付。 | 文字 | [payment-errors.ts:22](../../apps/web/src/lib/payment-errors.ts#L22) |
| `payment-errors.55592fbf` | 写死 | 这张卡已过期。请换一张卡。 | 文字 | [payment-errors.ts:23](../../apps/web/src/lib/payment-errors.ts#L23) |
| `payment-errors.effe7425` | 写死 | 这张卡不支持这笔付款。请换一张卡。 | 文字 | [payment-errors.ts:24](../../apps/web/src/lib/payment-errors.ts#L24) |
| `payment-errors.4b423312` | 写死 | 这张卡已超过可用额度或次数限制。请换一张卡，或联系发卡银行。 | 文字 | [payment-errors.ts:25](../../apps/web/src/lib/payment-errors.ts#L25) |
| `payment-errors.610cdbed` | 写死 | 银行暂时没能处理这笔付款。请稍后再试，或换一张卡。 | 文字 | [payment-errors.ts:26](../../apps/web/src/lib/payment-errors.ts#L26) |
| `payment-errors.3358fe77` | 写死 | 您的银行卡余额不足。请换一张卡。 | 文字 | [payment-errors.ts:31](../../apps/web/src/lib/payment-errors.ts#L31) |
| `payment-errors.bda330ab` | 写死 | 银行刚处理过一笔相同的付款，这次没有受理。请等几分钟，刷新页面看订单状态，还是待付款再重新付款。 | 文字 | [payment-errors.ts:37](../../apps/web/src/lib/payment-errors.ts#L37) |
| `payment-errors.e761921d` | 写死 | 银行验证没有通过。请重新付款并完成验证，或换一张卡。 | 文字 | [payment-errors.ts:42](../../apps/web/src/lib/payment-errors.ts#L42) |
| `payment-errors.674d6475` | 写死 | 银行要求验证，但这次验证没有完成。请重新付款并完成验证，或换一张卡。 | 文字 | [payment-errors.ts:43](../../apps/web/src/lib/payment-errors.ts#L43) |
| `payment-errors.db9bb1e6` | 写死 | 卡号不完整。请检查后再付。 | 文字 | [payment-errors.ts:46](../../apps/web/src/lib/payment-errors.ts#L46) |
| `payment-errors.61917161` | 写死 | 安全码不完整。请检查后再付。 | 文字 | [payment-errors.ts:49](../../apps/web/src/lib/payment-errors.ts#L49) |
| `payment-errors.fba12280` | 写死 | 有效期不完整。请检查后再付。 | 文字 | [payment-errors.ts:52](../../apps/web/src/lib/payment-errors.ts#L52) |
| `payment-errors.5305304f` | 写死 | 邮编不正确。请检查后再付。 | 文字 | [payment-errors.ts:55](../../apps/web/src/lib/payment-errors.ts#L55) |
| `payment-errors.e14d01ac` | 写死 | 邮编不完整。请检查后再付。 | 文字 | [payment-errors.ts:56](../../apps/web/src/lib/payment-errors.ts#L56) |

## 运营后台「供应商、平台员工」各页面共用的文字和校验（platform-display.ts）

用在：供应商后台 · 区域地图（运营后台也用）；运营后台 · 供应商（列表、新建、详情）；运营后台 · 平台员工；运营后台 · 未覆盖需求；运营后台 · 账号安全和角色

文件：`apps/web/src/lib/platform-display.ts`

| key | 状态 | 中文 | 类型 | 位置 |
| --- | --- | --- | --- | --- |
| `platform-display.c44dbe95` | 写死 | {name}（测试） | 名称 | [platform-display.ts:10](../../apps/web/src/lib/platform-display.ts#L10) |
| `platform-display.4471d26a` | 写死 | 测试供应商：只用于验收，不能上架、不参与官网和渠道比价（ADR 0077）。 | 文字 | [platform-display.ts:14](../../apps/web/src/lib/platform-display.ts#L14) |
| `platform-display.cc94f5e6` | 写死 | 请填写邮箱 | 文字 | [platform-display.ts:20](../../apps/web/src/lib/platform-display.ts#L20) |
| `platform-display.87a587fd` | 写死 | 这不是一个邮箱地址 | 文字 | [platform-display.ts:21](../../apps/web/src/lib/platform-display.ts#L21) |
| `platform-display.3623cbfa` | 写死 | 请填写{what} | 文字 | [platform-display.ts:27](../../apps/web/src/lib/platform-display.ts#L27) |
| `platform-display.d1dfbfe3` | 写死 | {what}最多 {NAME\_MAX} 个字 | 文字 | [platform-display.ts:28](../../apps/web/src/lib/platform-display.ts#L28) |
| `platform-display.cbb7ab31` | 写死 | 请填写暂停原因 | 提示 | [platform-display.ts:32](../../apps/web/src/lib/platform-display.ts#L32) |
| `platform-display.a6054e51` | 写死 | 原因最多 {REASON\_MAX} 个字 | 提示 | [platform-display.ts:33](../../apps/web/src/lib/platform-display.ts#L33) |
| `platform-display.6dd5f13e` | 写死 | 待激活 | 名称 | [platform-display.ts:38](../../apps/web/src/lib/platform-display.ts#L38) |
| `platform-display.53caa9ca` | 写死 | 在用 | 名称 | [platform-display.ts:39](../../apps/web/src/lib/platform-display.ts#L39) |
| `platform-display.e2cdeaa4` | 写死 | 已停用 | 名称 | [platform-display.ts:40](../../apps/web/src/lib/platform-display.ts#L40) |
| `platform-display.1f58a648` | 写死 | 什么都能做，包括管理平台员工、看审计日志。人数越少越好，但至少要有两个人，免得一个人忘了密码就没人能处理。 | 文字 | [platform-display.ts:45](../../apps/web/src/lib/platform-display.ts#L45) |
| `platform-display.16c84a6f` | 写死 | 日常运营：管理供应商，处理订单和异常。 | 文字 | [platform-display.ts:46](../../apps/web/src/lib/platform-display.ts#L46) |
| `platform-display.ed836636` | 写死 | 负责供应商入驻：新建供应商、邀请管理员、暂停和恢复。 | 文字 | [platform-display.ts:47](../../apps/web/src/lib/platform-display.ts#L47) |
| `platform-display.c65b1633` | 写死 | 负责销售渠道和加价规则。 | 文字 | [platform-display.ts:48](../../apps/web/src/lib/platform-display.ts#L48) |
| `platform-display.49cca03e` | 写死 | 处理订单、工单和投诉。 | 文字 | [platform-display.ts:49](../../apps/web/src/lib/platform-display.ts#L49) |
| `platform-display.24a5f7b7` | 写死 | 负责对账、结算和付款。 | 文字 | [platform-display.ts:50](../../apps/web/src/lib/platform-display.ts#L50) |
| `platform-display.af026d6d` | 写死 | 负责价格和下单的风险规则。 | 文字 | [platform-display.ts:51](../../apps/web/src/lib/platform-display.ts#L51) |
| `platform-display.e85f5a3f` | 写死 | 维护城市、机场、车站、车型组、附加服务。 | 文字 | [platform-display.ts:52](../../apps/web/src/lib/platform-display.ts#L52) |
| `platform-display.432c98d0` | 写死 | 负责连接器和系统配置，可以看系统状态。 | 文字 | [platform-display.ts:53](../../apps/web/src/lib/platform-display.ts#L53) |
| `platform-display.5d56c9a2` | 写死 | 只能看，不能改。 | 文字 | [platform-display.ts:54](../../apps/web/src/lib/platform-display.ts#L54) |
| `platform-display.063de7ae` | 写死 | 看供应商 | 文字 | [platform-display.ts:62](../../apps/web/src/lib/platform-display.ts#L62) |
| `platform-display.f54867fe` | 写死 | 新建供应商、邀请管理员 | 文字 | [platform-display.ts:63](../../apps/web/src/lib/platform-display.ts#L63) |
| `platform-display.76c5b82a` | 写死 | 改供应商的名称和企业信息 | 文字 | [platform-display.ts:64](../../apps/web/src/lib/platform-display.ts#L64) |
| `platform-display.e0b0b5c5` | 写死 | 签约、开始试运营、暂停和恢复供应商（暂停、清退要另一位同事审核） | 文字 | [platform-display.ts:65](../../apps/web/src/lib/platform-display.ts#L65) |
| `platform-display.0d2576c5` | 写死 | 审核资质、发起合同新版本、处理供应商改名称和登记号的申请 | 文字 | [platform-display.ts:66](../../apps/web/src/lib/platform-display.ts#L66) |
| `platform-display.ac03005e` | 写死 | 审核同事发起的供应商暂停、清退、合同和资料修改（另一位同事审核） | 文字 | [platform-display.ts:67](../../apps/web/src/lib/platform-display.ts#L67) |
| `platform-display.6af9ab07` | 写死 | 查看供应商的商品和价格 | 文字 | [platform-display.ts:68](../../apps/web/src/lib/platform-display.ts#L68) |
| `platform-display.e993b8ea` | 写死 | 报价试算 | 文字 | [platform-display.ts:69](../../apps/web/src/lib/platform-display.ts#L69) |
| `platform-display.7843db97` | 写死 | 看未覆盖需求（客人询价一家都报不出价的地方） | 文字 | [platform-display.ts:70](../../apps/web/src/lib/platform-display.ts#L70) |
| `platform-display.e2798e39` | 写死 | 看主数据 | 文字 | [platform-display.ts:71](../../apps/web/src/lib/platform-display.ts#L71) |
| `platform-display.c2d497c5` | 写死 | 维护主数据 | 文字 | [platform-display.ts:72](../../apps/web/src/lib/platform-display.ts#L72) |
| `platform-display.769c34cb` | 写死 | 管理汇率（立即拉取、确认或放弃变动过大的汇率，发起人工锁定和解锁） | 文字 | [platform-display.ts:73](../../apps/web/src/lib/platform-display.ts#L73) |
| `platform-display.ade773c1` | 写死 | 审核汇率的人工锁定和解锁 | 文字 | [platform-display.ts:74](../../apps/web/src/lib/platform-display.ts#L74) |
| `platform-display.0860d5bb` | 写死 | 看渠道 | 文字 | [platform-display.ts:75](../../apps/web/src/lib/platform-display.ts#L75) |
| `platform-display.ecbf2f05` | 写死 | 管理渠道和加价规则（改加价、停用渠道要另一位同事审核） | 文字 | [platform-display.ts:76](../../apps/web/src/lib/platform-display.ts#L76) |
| `platform-display.1925be2e` | 写死 | 审核渠道的改动 | 文字 | [platform-display.ts:77](../../apps/web/src/lib/platform-display.ts#L77) |
| `platform-display.5654ebc9` | 写死 | 看待审核的改动 | 文字 | [platform-display.ts:78](../../apps/web/src/lib/platform-display.ts#L78) |
| `platform-display.b0546a29` | 写死 | 看订单 | 文字 | [platform-display.ts:79](../../apps/web/src/lib/platform-display.ts#L79) |
| `platform-display.6c8d3518` | 写死 | 手动重推给供应商的 Webhook | 文字 | [platform-display.ts:80](../../apps/web/src/lib/platform-display.ts#L80) |
| `platform-display.73eba78e` | 写死 | 代客人取消和改单、审核事后加收 | 文字 | [platform-display.ts:81](../../apps/web/src/lib/platform-display.ts#L81) |
| `platform-display.e171f93f` | 写死 | 代供应商回传履约（接到客人、完成要另一位同事审核） | 文字 | [platform-display.ts:82](../../apps/web/src/lib/platform-display.ts#L82) |
| `platform-display.2b9e57fa` | 写死 | 审核代传的接到客人和完成 | 文字 | [platform-display.ts:83](../../apps/web/src/lib/platform-display.ts#L83) |
| `platform-display.e32134a9` | 写死 | 代供应商同意或拒绝客人的修改申请（要写原因，有审计） | 文字 | [platform-display.ts:84](../../apps/web/src/lib/platform-display.ts#L84) |
| `platform-display.b02358cc` | 写死 | 核实客人身份后重发官网订单链接（发到新邮箱要另一位同事审核） | 文字 | [platform-display.ts:85](../../apps/web/src/lib/platform-display.ts#L85) |
| `platform-display.fc68cb2c` | 写死 | 审核把订单链接发到新邮箱、代客人改乘客邮箱 | 文字 | [platform-display.ts:86](../../apps/web/src/lib/platform-display.ts#L86) |
| `platform-display.cb1f54ca` | 写死 | 处理退款和扣款的异常、审核多退给客人的取消 | 文字 | [platform-display.ts:87](../../apps/web/src/lib/platform-display.ts#L87) |
| `platform-display.7c33ac7f` | 写死 | 修改平台取消政策（要另一位同事审核） | 文字 | [platform-display.ts:88](../../apps/web/src/lib/platform-display.ts#L88) |
| `platform-display.1db3bff9` | 写死 | 审核平台取消政策的修改 | 文字 | [platform-display.ts:89](../../apps/web/src/lib/platform-display.ts#L89) |
| `platform-display.055f3491` | 写死 | 发起救援改派、给候选供应商发救援单、认定不可抗力 | 文字 | [platform-display.ts:90](../../apps/web/src/lib/platform-display.ts#L90) |
| `platform-display.d0a14f2c` | 写死 | 审核人工指定的救援供应商 | 文字 | [platform-display.ts:91](../../apps/web/src/lib/platform-display.ts#L91) |
| `platform-display.ddd60bf8` | 写死 | 认领和关闭订单异常 | 文字 | [platform-display.ts:92](../../apps/web/src/lib/platform-display.ts#L92) |
| `platform-display.dacb6c41` | 写死 | 看工单 | 文字 | [platform-display.ts:93](../../apps/web/src/lib/platform-display.ts#L93) |
| `platform-display.32c6f074` | 写死 | 处理工单（征求供应商意见、判定和赔付；赔付达到阈值要另一位同事审核） | 文字 | [platform-display.ts:94](../../apps/web/src/lib/platform-display.ts#L94) |
| `platform-display.46e6562a` | 写死 | 审核超过阈值的工单判定 | 文字 | [platform-display.ts:95](../../apps/web/src/lib/platform-display.ts#L95) |
| `platform-display.c6a7a2c1` | 写死 | 修改客人赔付表（要另一位同事审核） | 文字 | [platform-display.ts:96](../../apps/web/src/lib/platform-display.ts#L96) |
| `platform-display.f54ca80e` | 写死 | 审核客人赔付表的修改 | 文字 | [platform-display.ts:97](../../apps/web/src/lib/platform-display.ts#L97) |
| `platform-display.4a833013` | 写死 | 看平台员工 | 文字 | [platform-display.ts:98](../../apps/web/src/lib/platform-display.ts#L98) |
| `platform-display.bab77cc8` | 写死 | 管理平台员工 | 文字 | [platform-display.ts:99](../../apps/web/src/lib/platform-display.ts#L99) |
| `platform-display.3238bf40` | 写死 | 看审计日志 | 文字 | [platform-display.ts:100](../../apps/web/src/lib/platform-display.ts#L100) |
| `platform-display.f53505a5` | 写死 | 看系统状态 | 文字 | [platform-display.ts:101](../../apps/web/src/lib/platform-display.ts#L101) |
| `platform-display.d54c19b0` | 写死 | 管理第三方密钥（在后台填写、更换、清空和测试谷歌地图、Stripe 的密钥） | 文字 | [platform-display.ts:102](../../apps/web/src/lib/platform-display.ts#L102) |
| `platform-display.4aa89762` | 写死 | 看角色 | 文字 | [platform-display.ts:103](../../apps/web/src/lib/platform-display.ts#L103) |
| `platform-display.f5596a7e` | 写死 | 新建角色、发起角色的修改（要另一位超级管理员审核） | 文字 | [platform-display.ts:104](../../apps/web/src/lib/platform-display.ts#L104) |
| `platform-display.4f54702a` | 写死 | 审核角色的修改 | 文字 | [platform-display.ts:105](../../apps/web/src/lib/platform-display.ts#L105) |
| `platform-display.36a1b371` | 写死 | 看供应商账单和付款批次 | 文字 | [platform-display.ts:106](../../apps/web/src/lib/platform-display.ts#L106) |
| `platform-display.b01c742f` | 写死 | 出账、答复供应商的异议、作废重出、发起付款（要另一位同事审核）、锁定付款批次 | 文字 | [platform-display.ts:107](../../apps/web/src/lib/platform-display.ts#L107) |
| `platform-display.d716a2b0` | 写死 | 审核付款给供应商 | 文字 | [platform-display.ts:108](../../apps/web/src/lib/platform-display.ts#L108) |
| `platform-display.997f90b7` | 写死 | 看通知记录和通知模板 | 文字 | [platform-display.ts:109](../../apps/web/src/lib/platform-display.ts#L109) |
| `platform-display.c351d6d2` | 写死 | 手动重试发送失败的通知 | 文字 | [platform-display.ts:110](../../apps/web/src/lib/platform-display.ts#L110) |
| `platform-display.c7bcb45e` | 写死 | 看客人留下联系方式的人工报价申请（打开详情看联系方式，有审计） | 文字 | [platform-display.ts:111](../../apps/web/src/lib/platform-display.ts#L111) |
| `platform-display.d1efb10d` | 写死 | 跟进人工报价申请（指派、改状态、写备注） | 文字 | [platform-display.ts:112](../../apps/web/src/lib/platform-display.ts#L112) |
| `platform-display.deb3bcf6` | 写死 | 看官网设置 | 文字 | [platform-display.ts:113](../../apps/web/src/lib/platform-display.ts#L113) |
| `platform-display.d4582b06` | 写死 | 修改官网设置（客服 WhatsApp 号码） | 文字 | [platform-display.ts:114](../../apps/web/src/lib/platform-display.ts#L114) |
| `platform-display.be714a18` | 写死 | 看嵌入组件（嵌入码和域名白名单） | 文字 | [platform-display.ts:115](../../apps/web/src/lib/platform-display.ts#L115) |
| `platform-display.f83da62a` | 写死 | 管理嵌入组件（生成嵌入码、改域名白名单、停用） | 文字 | [platform-display.ts:116](../../apps/web/src/lib/platform-display.ts#L116) |
| `platform-display.31438f26` | 写死 | 管理供应商（新建、邀请管理员、改名称和企业信息、审核资质和合同、签约和试运营、暂停和恢复；暂停、清退、合同、供应商的资料修改要另一位同事审核） | 文字 | [platform-display.ts:134](../../apps/web/src/lib/platform-display.ts#L134) |
| `platform-display.2148b7b1` | 写死 | 系统不接受这个邮箱地址。请核对有没有写错：@ 前面只能是英文字母、数字和常见符号，@ 后面要是完整的域名（如 example.com）。 | 文字 | [platform-display.ts:168](../../apps/web/src/lib/platform-display.ts#L168) |

## 两个后台（portal.ts）

用在：供应商后台 · Webhook 设置（运营后台的推送记录也在这里）；供应商后台 · 价格规则总览；供应商后台 · 企业信息；供应商后台 · 公司；供应商后台 · 区域列表；供应商后台 · 区域地图（运营后台也用）；供应商后台 · 区域编辑；供应商后台 · 司机和车辆；供应商后台 · 商品列表；供应商后台 · 商品编辑；供应商后台 · 工单；供应商后台 · 收款账户；供应商后台 · 救援单和扣款；供应商后台 · 服务表现；供应商后台 · 订单（列表、详情）；供应商后台 · 账单；供应商后台 · 通知（运营后台的通知中心、通知模板也在这里）；供应商后台 · 首页；司机页 · 司机任务页；官网（客人预订） · 多日行程报价页（/book/trip）；官网（客人预订） · 官网外框（页头、页脚、出错页）；官网（客人预订） · 旧预订地址跳转；官网（客人预订） · 法律文案（特定商取引法に基づく表記、キャンセルポリシー、プライバシーポリシー）；官网（客人预订） · 订单页（查订单、管理订单）；官网（客人预订） · 预订页（/book）；嵌入预订（合作网站上的组件和嵌入页） · 嵌入预订页（合作网站里的预订页）；登录和账号（两个后台共用） · 两步验证；登录和账号（两个后台共用） · 修改密码；登录和账号（两个后台共用） · 找不到页面；登录和账号（两个后台共用） · 登录；登录和账号（两个后台共用） · 设置密码（接受邀请、重设密码）；运营后台 · 主数据 · 地点；运营后台 · 主数据 · 城市；运营后台 · 主数据 · 车型组和附加服务；运营后台 · 主数据列表（城市、地点、车型组、附加服务）；运营后台 · 主数据编辑（共用表单）；运营后台 · 人工报价；运营后台 · 供应商（列表、新建、详情）；运营后台 · 共享区域去重；运营后台 · 取消政策；运营后台 · 商品（只读查看）；运营后台 · 处理导入的机场；运营后台 · 官网设置；运营后台 · 嵌入组件；运营后台 · 工单详情；运营后台 · 工单（列表、新建）；运营后台 · 平台员工；运营后台 · 异常队列；运营后台 · 待审核；运营后台 · 报价试算；运营后台 · 收款账户审核和银行文件；运营后台 · 救援；运营后台 · 未覆盖需求；运营后台 · 汇率；运营后台 · 渠道；运营后台 · 系统设置（审计日志、系统状态）；运营后台 · 订单（列表、详情）；运营后台 · 财务结算（账单、付款批次）；运营后台 · 账号安全和角色；运营后台 · 资质审核；运营后台 · 赔付表；运营后台 · 首页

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
| `price-calendar.649d483e` | 写死 | {…} 年 {…} 月 | 标题 | [price-calendar.ts:50](../../apps/web/src/lib/price-calendar.ts#L50) |
| `price-calendar.7d634b5c` | 写死 | {…} 月 {…} 日{…} | 文字 | [price-calendar.ts:59](../../apps/web/src/lib/price-calendar.ts#L59) |
| `price-calendar.ba163597` | 写死 | 止 | 文字 | [price-calendar.ts:73](../../apps/web/src/lib/price-calendar.ts#L73) |
| `price-calendar.e025cc45` | 写死 | 起 | 文字 | [price-calendar.ts:73](../../apps/web/src/lib/price-calendar.ts#L73) |
| `price-calendar.7f5b8270` | 写死 | 调完和基础价一样 | 文字 | [price-calendar.ts:146](../../apps/web/src/lib/price-calendar.ts#L146) |
| `price-calendar.afce6369` | 写死 | 上调 | 文字 | [price-calendar.ts:146](../../apps/web/src/lib/price-calendar.ts#L146) |
| `price-calendar.ff615c66` | 写死 | 下调 | 文字 | [price-calendar.ts:146](../../apps/web/src/lib/price-calendar.ts#L146) |

## 「价格规则」页签的表格模型（price-form.ts）

用在：供应商后台 · 商品编辑；运营后台 · 商品（只读查看）；运营后台 · 报价试算

文件：`apps/web/src/lib/price-form.ts`

| key | 状态 | 中文 | 类型 | 位置 |
| --- | --- | --- | --- | --- |
| `price-form.1c843ff0` | 写死 | 起步里程 | 文字 | [price-form.ts:75](../../apps/web/src/lib/price-form.ts#L75) |
| `price-form.1c8d737d` | 写死 | 最低消费 | 文字 | [price-form.ts:75](../../apps/web/src/lib/price-form.ts#L75) |
| `price-form.1d4bf233` | 写死 | 套餐公里 | 文字 | [price-form.ts:75](../../apps/web/src/lib/price-form.ts#L75) |
| `price-form.3e5bcc4b` | 写死 | 套餐价 | 文字 | [price-form.ts:75](../../apps/web/src/lib/price-form.ts#L75) |
| `price-form.3fdef88b` | 写死 | 超公里每公里 | 文字 | [price-form.ts:75](../../apps/web/src/lib/price-form.ts#L75) |
| `price-form.48109a89` | 写死 | 含公里数 | 文字 | [price-form.ts:75](../../apps/web/src/lib/price-form.ts#L75) |
| `price-form.525a2a08` | 写死 | 超时每小时 | 文字 | [price-form.ts:75](../../apps/web/src/lib/price-form.ts#L75) |
| `price-form.546e28f0` | 写死 | 超出每分钟 | 文字 | [price-form.ts:75](../../apps/web/src/lib/price-form.ts#L75) |
| `price-form.7fe663b1` | 写死 | 起步时长 | 文字 | [price-form.ts:75](../../apps/web/src/lib/price-form.ts#L75) |
| `price-form.a1e19e23` | 写死 | 超出每公里 | 文字 | [price-form.ts:75](../../apps/web/src/lib/price-form.ts#L75) |
| `price-form.fe37eefa` | 写死 | 基础价 | 文字 | [price-form.ts:75](../../apps/web/src/lib/price-form.ts#L75) |
| `price-form.73f00075` | 写死 | 含公里数和超出每公里要一起填，或者都不填 | 文字 | [price-form.ts:84](../../apps/web/src/lib/price-form.ts#L84) |
| `price-form.68c96492` | 写死 | 含公里数请填 1 到 {…} 之间的整数 | 文字 | [price-form.ts:85](../../apps/web/src/lib/price-form.ts#L85) |
| `price-form.b3fb99d9` | 写死 | 起步价 | 名称 | [price-form.ts:96](../../apps/web/src/lib/price-form.ts#L96) |
| `price-form.5ac71c53` | 写死 | {…}金额不能有小数 | 文字 | [price-form.ts:190](../../apps/web/src/lib/price-form.ts#L190) |
| `price-form.af01883e` | 写死 | {currency} 最多 {digits} 位小数 | 文字 | [price-form.ts:190](../../apps/web/src/lib/price-form.ts#L190) |
| `price-form.64fdb5ae` | 写死 | 请填数字 | 文字 | [price-form.ts:205](../../apps/web/src/lib/price-form.ts#L205)、235、244、248 行 |
| `price-form.ca1ac7de` | 写死 | 超出每公里不能是负数 | 文字 | [price-form.ts:205](../../apps/web/src/lib/price-form.ts#L205) |
| `price-form.d226badf` | 写死 | 超出每公里最多 {…} | 文字 | [price-form.ts:208](../../apps/web/src/lib/price-form.ts#L208) |
| `price-form.168fc2f3` | 写死 | 请填{name}{…} | 文字 | [price-form.ts:227](../../apps/web/src/lib/price-form.ts#L227) |
| `price-form.310082b2` | 写死 | ，不另收请填 0 | 文字 | [price-form.ts:227](../../apps/web/src/lib/price-form.ts#L227) |
| `price-form.373e81b9` | 写死 | {name}不能是负数 | 文字 | [price-form.ts:231](../../apps/web/src/lib/price-form.ts#L231) |
| `price-form.19f749c6` | 写死 | {name}最多 {…} | 文字 | [price-form.ts:238](../../apps/web/src/lib/price-form.ts#L238) |
| `price-form.dfbee73d` | 写死 | {name}要大于 0 | 文字 | [price-form.ts:239](../../apps/web/src/lib/price-form.ts#L239) |
| `price-form.e042e248` | 写死 | 请填 0 到 {…} 之间的数，最多 1 位小数 | 文字 | [price-form.ts:244](../../apps/web/src/lib/price-form.ts#L244) |
| `price-form.fe346593` | 写死 | 请填 {min} 到 {max} 之间的整数 | 文字 | [price-form.ts:248](../../apps/web/src/lib/price-form.ts#L248) |
| `price-form.7e13d9b8` | 写死 | 请填开始日期 | 文字 | [price-form.ts:254](../../apps/web/src/lib/price-form.ts#L254) |
| `price-form.9a67d878` | 写死 | 这不是一个日期，请按 2026-10-08 的格式填写 | 文字 | [price-form.ts:255](../../apps/web/src/lib/price-form.ts#L255)、256 行 |
| `price-form.ee9487c0` | 写死 | 结束日期不能早于开始日期 | 文字 | [price-form.ts:257](../../apps/web/src/lib/price-form.ts#L257) |
| `price-form.c8bf57b3` | 写死 | 起步价是 0 时，请填最低消费 | 文字 | [price-form.ts:259](../../apps/web/src/lib/price-form.ts#L259) |
| `price-form.3cd44cda` | 写死 | 这一行不符合要求（{…}） | 文字 | [price-form.ts:272](../../apps/web/src/lib/price-form.ts#L272) |
| `price-form.3ea88e5e` | 写死 | 最低消费比起步价低，不会起作用。 | 说明 | [price-form.ts:297](../../apps/web/src/lib/price-form.ts#L297) |
| `price-form.0c5a39d3` | 写死 | 将删除 | 文字 | [price-form.ts:430](../../apps/web/src/lib/price-form.ts#L430) |
| `price-form.dbc86be3` | 写死 | 和别的价格日期重叠 | 文字 | [price-form.ts:432](../../apps/web/src/lib/price-form.ts#L432) |
| `price-form.bca47704` | 写死 | 新的，未保存 | 文字 | [price-form.ts:433](../../apps/web/src/lib/price-form.ts#L433) |
| `price-form.9c065ccc` | 写死 | 改过，未保存 | 文字 | [price-form.ts:434](../../apps/web/src/lib/price-form.ts#L434) |
| `price-form.eb143a64` | 写死 | 没有价格 | 文字 | [price-form.ts:435](../../apps/web/src/lib/price-form.ts#L435)、437 行 |
| `price-form.a1118793` | 写死 | 已停用 | 文字 | [price-form.ts:438](../../apps/web/src/lib/price-form.ts#L438) |
| `price-form.5bdeac6f` | 写死 | 已过期 | 文字 | [price-form.ts:439](../../apps/web/src/lib/price-form.ts#L439) |
| `price-form.7c7d646f` | 写死 | {validFrom} 起生效 | 文字 | [price-form.ts:440](../../apps/web/src/lib/price-form.ts#L440) |
| `price-form.f73db8c0` | 写死 | {validTo} 到期，之后没有价格 | 文字 | [price-form.ts:444](../../apps/web/src/lib/price-form.ts#L444) |
| `price-form.78fe2909` | 写死 | 生效中 | 文字 | [price-form.ts:446](../../apps/web/src/lib/price-form.ts#L446) |
| `price-form.ae7c6284` | 写死 | 每单 {…}，不看里程和时长。 | 文字 | [price-form.ts:496](../../apps/web/src/lib/price-form.ts#L496) |
| `price-form.3b6b6f09` | 写死 | {…} 公里 | 文字 | [price-form.ts:498](../../apps/web/src/lib/price-form.ts#L498) |
| `price-form.67d04291` | 写死 | 起步价里不含里程 | 文字 | [price-form.ts:498](../../apps/web/src/lib/price-form.ts#L498) |
| `price-form.9745f356` | 写死 | 起步价里不含时长 | 文字 | [price-form.ts:498](../../apps/web/src/lib/price-form.ts#L498) |
| `price-form.d295942f` | 写死 | {startMinutes} 分钟 | 文字 | [price-form.ts:498](../../apps/web/src/lib/price-form.ts#L498) |
| `price-form.47bf86c2` | 写死 | 起步价 {…}（不含里程和时长） | 文字 | [price-form.ts:499](../../apps/web/src/lib/price-form.ts#L499) |
| `price-form.99866cbb` | 写死 | 以内 | 文字 | [price-form.ts:499](../../apps/web/src/lib/price-form.ts#L499) |
| `price-form.34aa840b` | 写死 | 每公里 {…}（不足 1 公里按比例） | 文字 | [price-form.ts:500](../../apps/web/src/lib/price-form.ts#L500) |
| `price-form.389c7c63` | 写死 | 每分钟 {…} | 文字 | [price-form.ts:500](../../apps/web/src/lib/price-form.ts#L500) |
| `price-form.7a3b5a9b` | 写死 | 超出里程不另收 | 文字 | [price-form.ts:500](../../apps/web/src/lib/price-form.ts#L500) |
| `price-form.e2e7a4d8` | 写死 | 超出时长不另收 | 文字 | [price-form.ts:500](../../apps/web/src/lib/price-form.ts#L500) |
| `price-form.2972af97` | 写死 | ；最少收 {…} | 文字 | [price-form.ts:502](../../apps/web/src/lib/price-form.ts#L502) |
| `price-form.544a45f2` | 写死 | {within}；超出的部分{…}{…}。按预估的里程和时长报价，不按实际跑的结算。例：预估 {…} 公里、{…} 分钟 = {…}。 | 文字 | [price-form.ts:502](../../apps/web/src/lib/price-form.ts#L502) |
| `price-form.1874272f` | 写死 | 经停点在这个区域加 {…}，同一区域一单只加一次（报价时加进一口价）。 | 文字 | [price-form.ts:504](../../apps/web/src/lib/price-form.ts#L504) |
| `price-form.e557024d` | 写死 | {…} 小时机场套餐 {…}（已含这一端的机场加价；含公里、超时、超公里没填的同普通套餐）。 | 文字 | [price-form.ts:506](../../apps/web/src/lib/price-form.ts#L506) |
| `price-form.d8bc74fd` | 写死 | 上车点在这个区域加 {…}，下车点在这个区域加 {…}（报价时加进一口价）。 | 文字 | [price-form.ts:507](../../apps/web/src/lib/price-form.ts#L507) |
| `price-form.5d630933` | 写死 | 超公里每公里 {…} | 文字 | [price-form.ts:508](../../apps/web/src/lib/price-form.ts#L508) |
| `price-form.959dab98` | 写死 | 超时不另收 | 文字 | [price-form.ts:508](../../apps/web/src/lib/price-form.ts#L508) |
| `price-form.bd7036cc` | 写死 | 超时每小时 {…} | 文字 | [price-form.ts:508](../../apps/web/src/lib/price-form.ts#L508) |
| `price-form.d71b3d0d` | 写死 | 超公里不另收 | 文字 | [price-form.ts:508](../../apps/web/src/lib/price-form.ts#L508) |
| `price-form.23754d19` | 写死 | {…} 小时、{packageKm} 公里以内 {…}；{…}（超出的部分服务结束后按实际结算，不足 1 小时、1 公里的按比例算）。 | 文字 | [price-form.ts:509](../../apps/web/src/lib/price-form.ts#L509) |
| `price-form.0f63807b` | 写死 | 现在是停用的，不会用来报价。 | 文字 | [price-form.ts:513](../../apps/web/src/lib/price-form.ts#L513) |
| `price-form.acf757e4` | 写死 | {validFrom} 至 {validTo} 有效。 | 文字 | [price-form.ts:513](../../apps/web/src/lib/price-form.ts#L513) |
| `price-form.d587922a` | 写死 | {validFrom} 起一直有效。 | 文字 | [price-form.ts:513](../../apps/web/src/lib/price-form.ts#L513) |
| `price-form.04152fc4` | 写死 | 每单 {…}，含 {includedKm} 公里，超出不另收。 | 文字 | [price-form.ts:522](../../apps/web/src/lib/price-form.ts#L522) |
| `price-form.69fb2f08` | 写死 | 每单 {…}，含 {includedKm} 公里，超出每公里 {…}（不足 1 公里按 1 公里）。按报价时的路线距离算进一口价，客人付的就是这一个价，车开绕路不另收。例：路线 {…} 公里 = {…} + {over} 公里 × {…} = {…}。 | 文字 | [price-form.ts:526](../../apps/web/src/lib/price-form.ts#L526) |
| `price-form.41f939ca` | 写死 | {text} 起 | 文字 | [price-form.ts:533](../../apps/web/src/lib/price-form.ts#L533) |

## 后台（pricing-basis-display.ts）

用在：供应商后台 · Webhook 设置（运营后台的推送记录也在这里）；供应商后台 · 价格规则总览；供应商后台 · 企业信息；供应商后台 · 公司；供应商后台 · 区域列表；供应商后台 · 区域地图（运营后台也用）；供应商后台 · 区域编辑；供应商后台 · 司机和车辆；供应商后台 · 商品列表；供应商后台 · 商品编辑；供应商后台 · 工单；供应商后台 · 收款账户；供应商后台 · 救援单和扣款；供应商后台 · 服务表现；供应商后台 · 订单（列表、详情）；供应商后台 · 账单；供应商后台 · 通知（运营后台的通知中心、通知模板也在这里）；供应商后台 · 首页；司机页 · 司机任务页；官网（客人预订） · 多日行程报价页（/book/trip）；官网（客人预订） · 官网外框（页头、页脚、出错页）；官网（客人预订） · 旧预订地址跳转；官网（客人预订） · 法律文案（特定商取引法に基づく表記、キャンセルポリシー、プライバシーポリシー）；官网（客人预订） · 订单页（查订单、管理订单）；官网（客人预订） · 预订页（/book）；嵌入预订（合作网站上的组件和嵌入页） · 嵌入预订页（合作网站里的预订页）；登录和账号（两个后台共用） · 两步验证；登录和账号（两个后台共用） · 修改密码；登录和账号（两个后台共用） · 找不到页面；登录和账号（两个后台共用） · 登录；登录和账号（两个后台共用） · 设置密码（接受邀请、重设密码）；运营后台 · 主数据 · 地点；运营后台 · 主数据 · 车型组和附加服务；运营后台 · 主数据列表（城市、地点、车型组、附加服务）；运营后台 · 主数据编辑（共用表单）；运营后台 · 人工报价；运营后台 · 供应商（列表、新建、详情）；运营后台 · 共享区域去重；运营后台 · 取消政策；运营后台 · 商品（只读查看）；运营后台 · 处理导入的机场；运营后台 · 官网设置；运营后台 · 嵌入组件；运营后台 · 工单详情；运营后台 · 工单（列表、新建）；运营后台 · 平台员工；运营后台 · 异常队列；运营后台 · 待审核；运营后台 · 报价试算；运营后台 · 收款账户审核和银行文件；运营后台 · 救援；运营后台 · 未覆盖需求；运营后台 · 汇率；运营后台 · 渠道；运营后台 · 系统设置（审计日志、系统状态）；运营后台 · 订单（列表、详情）；运营后台 · 财务结算（账单、付款批次）；运营后台 · 账号安全和角色；运营后台 · 资质审核；运营后台 · 赔付表；运营后台 · 首页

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
| `product-display.5d953017` | 写死 | 未命名的{…}商品 | 文字 | [product-display.ts:25](../../apps/web/src/lib/product-display.ts#L25) |
| `product-display.64072e32` | 写死 | 港元 | 文字 | [product-display.ts:28](../../apps/web/src/lib/product-display.ts#L28) |
| `product-display.80691f68` | 写死 | 人民币 | 文字 | [product-display.ts:28](../../apps/web/src/lib/product-display.ts#L28) |
| `product-display.a089e7fb` | 写死 | 日元 | 文字 | [product-display.ts:28](../../apps/web/src/lib/product-display.ts#L28) |
| `product-display.a3208885` | 写死 | 新加坡元 | 文字 | [product-display.ts:28](../../apps/web/src/lib/product-display.ts#L28) |
| `product-display.e6d6d344` | 写死 | 新台币 | 文字 | [product-display.ts:28](../../apps/web/src/lib/product-display.ts#L28) |
| `product-display.e96cd5dc` | 写死 | 美元 | 文字 | [product-display.ts:28](../../apps/web/src/lib/product-display.ts#L28) |
| `product-display.efd5fee2` | 写死 | 韩元 | 文字 | [product-display.ts:28](../../apps/web/src/lib/product-display.ts#L28) |
| `product-display.f9488bb2` | 写死 | 泰铢 | 文字 | [product-display.ts:28](../../apps/web/src/lib/product-display.ts#L28) |
| `product-display.cc80f529` | 写死 | 中文 | 文字 | [product-display.ts:31](../../apps/web/src/lib/product-display.ts#L31) |
| `product-display.146494cf` | 写死 | {passengers} 人 {luggage} 件 | 文字 | [product-display.ts:48](../../apps/web/src/lib/product-display.ts#L48) |
| `product-display.0e11520a` | 写死 | 请填金额，只能是数字，不能是负数 | 提示 | [product-display.ts:87](../../apps/web/src/lib/product-display.ts#L87) |
| `product-display.0a4f2588` | 写死 | {currency} 最多 {digits} 位小数 | 提示 | [product-display.ts:93](../../apps/web/src/lib/product-display.ts#L93) |
| `product-display.1c6929d9` | 写死 | {…}没有小数，请填整数 | 提示 | [product-display.ts:93](../../apps/web/src/lib/product-display.ts#L93) |
| `product-display.aee81116` | 写死 | 这种币种 | 提示 | [product-display.ts:93](../../apps/web/src/lib/product-display.ts#L93) |
| `product-display.83a37f86` | 写死 | 金额太大了，请检查是不是多打了几个零 | 提示 | [product-display.ts:94](../../apps/web/src/lib/product-display.ts#L94) |
| `product-display.aa26a9a0` | 写死 | 其他检查 | 名称 | [product-display.ts:103](../../apps/web/src/lib/product-display.ts#L103) |
| `product-display.bb5c8816` | 写死 | 供应商需要的话把它画进基础价、行程加价或上下车加价区域 | 文字 | [product-display.ts:149](../../apps/web/src/lib/product-display.ts#L149) |
| `product-display.f7c96864` | 写死 | 供应商的管理员可以在供应商后台重新启用 | 文字 | [product-display.ts:150](../../apps/web/src/lib/product-display.ts#L150) |
| `product-display.03ab7ae9` | 写死 | 需要平台在主数据里处理 | 文字 | [product-display.ts:151](../../apps/web/src/lib/product-display.ts#L151) |
| `product-display.90c48f5c` | 写死 | 需要平台在主数据里处理，或由供应商在它现在的城市新建一个商品 | 文字 | [product-display.ts:152](../../apps/web/src/lib/product-display.ts#L152) |
| `product-display.ca78ed5b` | 写死 | 需要的话到区域页面把它画进基础价、行程加价或上下车加价区域 | 说明 | [product-display.ts:160](../../apps/web/src/lib/product-display.ts#L160) |
| `product-display.abf4f618` | 写死 | 接站指引 | 文字 | [product-display.ts:170](../../apps/web/src/lib/product-display.ts#L170) |
| `product-display.f084ec31` | 写死 | 接机指引 | 文字 | [product-display.ts:170](../../apps/web/src/lib/product-display.ts#L170) |
| `product-display.c619c76d` | 写死 | 子品牌「{brandName}」已停用 | 文字 | [product-display.ts:182](../../apps/web/src/lib/product-display.ts#L182) |
| `product-display.dfb77e09` | 写死 | 请联系你们的管理员 | 文字 | [product-display.ts:182](../../apps/web/src/lib/product-display.ts#L182) |
| `product-display.1cd12486` | 写死 | 请联系平台运营 | 文字 | [product-display.ts:183](../../apps/web/src/lib/product-display.ts#L183)、184、185 行 |
| `product-display.9486b2c0` | 写死 | 城市「{cityName}」已被平台停用 | 文字 | [product-display.ts:183](../../apps/web/src/lib/product-display.ts#L183) |
| `product-display.a52cfc7c` | 写死 | 这个商品没有接送点 | 文字 | [product-display.ts:184](../../apps/web/src/lib/product-display.ts#L184) |
| `product-display.4e2b2287` | 写死 | 接送点「{…}」已被平台停用 | 文字 | [product-display.ts:185](../../apps/web/src/lib/product-display.ts#L185) |
| `product-display.2500ce7a` | 写死 | 请联系平台运营，或在它现在的城市新建一个商品 | 文字 | [product-display.ts:187](../../apps/web/src/lib/product-display.ts#L187) |
| `product-display.cce0e1ad` | 写死 | 接送点「{…}」已被平台改到了别的城市，不在「{cityName}」了 | 文字 | [product-display.ts:187](../../apps/web/src/lib/product-display.ts#L187) |
| `product-display.7197c537` | 写死 | 还没有选服务区域 | 文字 | [product-display.ts:188](../../apps/web/src/lib/product-display.ts#L188) |
| `product-display.0194aae4` | 写死 | 选的服务区域里有 {disabled} 个已停用，请重新启用或移除 | 文字 | [product-display.ts:190](../../apps/web/src/lib/product-display.ts#L190) |
| `product-display.57cecc5e` | 写死 | 选的服务区域里有 {…} 个的业务类型不再适用于{category}，请移除 | 文字 | [product-display.ts:191](../../apps/web/src/lib/product-display.ts#L191) |
| `product-display.cf1cc4b1` | 写死 | 还没有选车型组 | 文字 | [product-display.ts:192](../../apps/web/src/lib/product-display.ts#L192) |
| `product-display.8823ccd0` | 写死 | 选的车型组里有 {…} 个已被平台停用，请移除 | 文字 | [product-display.ts:193](../../apps/web/src/lib/product-display.ts#L193) |
| `product-display.3d439485` | 写死 | 有 {…} 个车型组选的「人数 / 行李数」平台已经取消，请重新选择 | 文字 | [product-display.ts:194](../../apps/web/src/lib/product-display.ts#L194) |
| `product-display.c194a2ac` | 写死 | 还没有填调度人 | 文字 | [product-display.ts:195](../../apps/web/src/lib/product-display.ts#L195) |
| `product-display.02cb3c77` | 写死 | 还没有填服务时间 | 文字 | [product-display.ts:197](../../apps/web/src/lib/product-display.ts#L197) |
| `product-display.78ebdb20` | 写死 | 还没有填提前预订时长 | 文字 | [product-display.ts:198](../../apps/web/src/lib/product-display.ts#L198) |
| `product-display.13c90eef` | 写死 | 加急预订：还没有填加急阶梯 | 文字 | [product-display.ts:199](../../apps/web/src/lib/product-display.ts#L199) |
| `product-display.0e15cf05` | 写死 | 夜间加价：时段、计费方式、金额还没有填齐 | 文字 | [product-display.ts:200](../../apps/web/src/lib/product-display.ts#L200) |
| `product-display.6aef50b4` | 写死 | 还没有保存过免费等待（打开服务规则，确认后保存即可） | 文字 | [product-display.ts:201](../../apps/web/src/lib/product-display.ts#L201) |
| `product-display.d01d140c` | 写死 | 勾选的附加服务里有 {…} 项平台已停用或不再适用，请取消勾选 | 文字 | [product-display.ts:202](../../apps/web/src/lib/product-display.ts#L202) |
| `product-display.63ea7949` | 写死 | 免费等待比平台规定的最少时间短（平台调整过标准），请改长 | 文字 | [product-display.ts:203](../../apps/web/src/lib/product-display.ts#L203) |
| `product-display.b8babf02` | 写死 | 还没有填标题（至少一种语言） | 文字 | [product-display.ts:205](../../apps/web/src/lib/product-display.ts#L205) |
| `product-display.cecfef24` | 写死 | {…}还没有填{guide} | 文字 | [product-display.ts:207](../../apps/web/src/lib/product-display.ts#L207) |
| `product-display.caa66304` | 写死 | 还没有设价格（至少要有 1 条启用、没过期的价格） | 文字 | [product-display.ts:210](../../apps/web/src/lib/product-display.ts#L210) |
| `product-display.3c9c95d1` | 写死 | 现有的价格都是给已经不在这个商品里的区域或车型组设的。请给现在选着的区域和车型组设价格 | 文字 | [product-display.ts:211](../../apps/web/src/lib/product-display.ts#L211) |
| `product-display.09eb7230` | 写死 | 价格都停用了，至少要启用 1 条 | 文字 | [product-display.ts:212](../../apps/web/src/lib/product-display.ts#L212) |
| `product-display.ae138201` | 写死 | 价格都过期了，请把生效日期延长，或加一段新的 | 文字 | [product-display.ts:213](../../apps/web/src/lib/product-display.ts#L213) |
| `product-display.054a6c30` | 写死 | 调价规则「{name}」会把价格调到不大于 0，这些价格报不出来 | 文字 | [product-display.ts:222](../../apps/web/src/lib/product-display.ts#L222) |
| `product-display.e5cb4da6` | 写死 | 有 {unnamed} 条调价规则会把价格调到不大于 0，这些价格报不出来 | 文字 | [product-display.ts:225](../../apps/web/src/lib/product-display.ts#L225) |
| `product-display.55b13861` | 写死 | 几条调价规则 | 文字 | [product-display.ts:233](../../apps/web/src/lib/product-display.ts#L233) |
| `product-display.24827e6f` | 写死 | （最早是 {…}{…}{…}） | 文字 | [product-display.ts:234](../../apps/web/src/lib/product-display.ts#L234) |
| `product-display.26717e81` | 写死 | ，今后一年里有 {…} 天 | 文字 | [product-display.ts:234](../../apps/web/src/lib/product-display.ts#L234) |
| `product-display.9f1f811c` | 写死 | 有 {…} 条价格 | 文字 | [product-display.ts:235](../../apps/web/src/lib/product-display.ts#L235) |
| `product-display.da8110aa` | 写死 | 有的价格 | 文字 | [product-display.ts:235](../../apps/web/src/lib/product-display.ts#L235) |
| `product-display.0ac4d0a4` | 写死 | {names}同时生效时{when}，{prices}调完超过了结算价的上限，报不出来 | 文字 | [product-display.ts:237](../../apps/web/src/lib/product-display.ts#L237) |
| `product-display.3a7d9aff` | 写死 | {names}同时生效时{when}，{prices}调完不大于 0，报不出来 | 文字 | [product-display.ts:237](../../apps/web/src/lib/product-display.ts#L237) |
| `product-display.e98ccd45` | 写死 | 第 {…} 条 | 名称 | [product-display.ts:238](../../apps/web/src/lib/product-display.ts#L238) |
| `product-display.f03e63e3` | 写死 | 库存是限量的，但从今天起没有一天有库存——上了架也卖不出去。 | 文字 | [product-display.ts:241](../../apps/web/src/lib/product-display.ts#L241) |
| `product-display.d428556d` | 写死 | 热门地标「{name}」不在这个商品的任何区域里（基础价、行程加价、上下车加价区域都没有盖住），客人在这里上下车或经停报不出价 | 文字 | [product-display.ts:251](../../apps/web/src/lib/product-display.ts#L251) |
| `product-display.97fa24c1` | 写死 | 有 {unnamed} 个热门地标不在这个商品的任何区域里（基础价、行程加价、上下车加价区域都没有盖住），客人在那里上下车或经停报不出价 | 文字 | [product-display.ts:254](../../apps/web/src/lib/product-display.ts#L254) |
| `product-display.0db53618` | 写死 | 一部分 | 文字 | [product-display.ts:263](../../apps/web/src/lib/product-display.ts#L263) |
| `product-display.470aed49` | 写死 | 报价区域{…}有{…}不在任何运营区域里，那部分不会报价 | 文字 | [product-display.ts:263](../../apps/web/src/lib/product-display.ts#L263) |
| `product-display.9252469d` | 写死 | 有一项不符合要求 | 文字 | [product-display.ts:270](../../apps/web/src/lib/product-display.ts#L270) |

## 商品各页面共用的出错文字（product-failure.ts）

用在：供应商后台 · 商品列表；供应商后台 · 商品编辑；运营后台 · 商品（只读查看）；运营后台 · 待审核；运营后台 · 报价试算；运营后台 · 汇率；运营后台 · 渠道；运营后台 · 订单（列表、详情）；运营后台 · 赔付表

文件：`apps/web/src/lib/product-failure.ts`

| key | 状态 | 中文 | 类型 | 位置 |
| --- | --- | --- | --- | --- |
| `product-failure.6bbfa92c` | 写死 | 你没有权限修改商品。需要的话，请联系你们的管理员开通。 | 文字 | [product-failure.ts:4](../../apps/web/src/lib/product-failure.ts#L4) |
| `product-failure.848a9d1e` | 写死 | 你填写的内容还在。 | 文字 | [product-failure.ts:8](../../apps/web/src/lib/product-failure.ts#L8) |
| `product-failure.730474a3` | 写死 | 网络连接失败，请检查网络后重试。{tail} | 提示 | [product-failure.ts:9](../../apps/web/src/lib/product-failure.ts#L9) |
| `product-failure.975363e3` | 写死 | 系统暂时无法{action}，请稍后再试。{tail} | 提示 | [product-failure.ts:10](../../apps/web/src/lib/product-failure.ts#L10) |
| `product-failure.6dcd041f` | 写死 | 这一项不符合要求，请检查后重试 | 提示 | [product-failure.ts:28](../../apps/web/src/lib/product-failure.ts#L28) |

## 企业信息和资料修改申请（profile-display.ts）

用在：供应商后台 · 企业信息；运营后台 · 供应商（列表、新建、详情）

文件：`apps/web/src/lib/profile-display.ts`

| key | 状态 | 中文 | 类型 | 位置 |
| --- | --- | --- | --- | --- |
| `profile-display.6a4d05d4` | 写死 | 如 JP、KR。决定要交哪些资质。 | 说明 | [profile-display.ts:10](../../apps/web/src/lib/profile-display.ts#L10) |
| `profile-display.caecf589` | 写死 | {country\_code}（两位代码） | 名称 | [profile-display.ts:10](../../apps/web/src/lib/profile-display.ts#L10) |
| `profile-display.f9b8c2d0` | 写死 | 和营业执照、登记簿上的一致。 | 说明 | [profile-display.ts:11](../../apps/web/src/lib/profile-display.ts#L11) |
| `profile-display.d1e6884b` | 写死 | 营业执照号、法人登记号或统一社会信用代码。 | 说明 | [profile-display.ts:12](../../apps/web/src/lib/profile-display.ts#L12) |
| `profile-display.3d501b6c` | 写死 | 带国家码，如 +81 3-1234-5678。 | 说明 | [profile-display.ts:15](../../apps/web/src/lib/profile-display.ts#L15) |
| `profile-display.ea466eb1` | 写死 | 等平台审核 | 名称 | [profile-display.ts:36](../../apps/web/src/lib/profile-display.ts#L36) |
| `profile-display.5f65c435` | 写死 | 已生效 | 名称 | [profile-display.ts:37](../../apps/web/src/lib/profile-display.ts#L37) |
| `profile-display.45c3f558` | 写死 | 已驳回 | 名称 | [profile-display.ts:38](../../apps/web/src/lib/profile-display.ts#L38) |
| `profile-display.65dba9d6` | 写死 | 已撤回 | 名称 | [profile-display.ts:39](../../apps/web/src/lib/profile-display.ts#L39) |
| `profile-display.4687b4b2` | 写死 | 刚被别人改过。请刷新页面看最新的内容，再改。 | 文字 | [profile-display.ts:47](../../apps/web/src/lib/profile-display.ts#L47) |
| `profile-display.02eb22e1` | 写死 | 有填写不对的地方：国家要两位字母代码，邮箱要是邮箱的格式，名称不能为空、不能和现在一样。 | 文字 | [profile-display.ts:49](../../apps/web/src/lib/profile-display.ts#L49) |
| `profile-display.b8e5de6a` | 写死 | 法定名称、登记号、所在国家不能直接改：法定名称和登记号请用下面的「申请修改」，国家请联系平台。 | 文字 | [profile-display.ts:51](../../apps/web/src/lib/profile-display.ts#L51) |
| `profile-display.877ad523` | 写死 | 已经有一条等平台审核的申请。要改内容，请先撤回那一条再提交。 | 文字 | [profile-display.ts:53](../../apps/web/src/lib/profile-display.ts#L53) |
| `profile-display.1163bab8` | 写死 | 这条申请已经发起了复核：请在「待审核」里批准、驳回或撤回那条复核。 | 文字 | [profile-display.ts:55](../../apps/web/src/lib/profile-display.ts#L55) |
| `profile-display.82aa5a8b` | 写死 | 这条申请已经有结论了。请刷新页面。 | 文字 | [profile-display.ts:57](../../apps/web/src/lib/profile-display.ts#L57) |
| `profile-display.d3932321` | 写死 | 已清退，不能再修改。 | 文字 | [profile-display.ts:59](../../apps/web/src/lib/profile-display.ts#L59) |
| `profile-display.3d2d3e76` | 写死 | 你没有权限做这个操作。 | 文字 | [profile-display.ts:61](../../apps/web/src/lib/profile-display.ts#L61) |

## 救援改派与违约金在页面上的说法（rescue-display.ts）

用在：供应商后台 · 工单；供应商后台 · 收款账户；供应商后台 · 救援单和扣款；供应商后台 · 订单（列表、详情）；供应商后台 · 账单；供应商后台 · 首页；运营后台 · 人工报价；运营后台 · 工单详情；运营后台 · 工单（列表、新建）；运营后台 · 异常队列；运营后台 · 待审核；运营后台 · 收款账户审核和银行文件；运营后台 · 救援；运营后台 · 订单（列表、详情）；运营后台 · 财务结算（账单、付款批次）；运营后台 · 赔付表；运营后台 · 首页

文件：`apps/web/src/lib/rescue-display.ts`

| key | 状态 | 中文 | 类型 | 位置 |
| --- | --- | --- | --- | --- |
| `rescue-display.12436dcb` | 写死 | 原结算价的 30%（用车前 2–24 小时） | 文字 | [rescue-display.ts:63](../../apps/web/src/lib/rescue-display.ts#L63) |
| `rescue-display.aafc70c9` | 写死 | 原结算价的 100% | 文字 | [rescue-display.ts:63](../../apps/web/src/lib/rescue-display.ts#L63) |
| `rescue-display.e8d00203` | 写死 | 0（用车前 24 小时以上） | 文字 | [rescue-display.ts:63](../../apps/web/src/lib/rescue-display.ts#L63) |
| `rescue-display.854d27a3` | 写死 | {…}：原结算价 {…} × {…}% | 文字 | [rescue-display.ts:73](../../apps/web/src/lib/rescue-display.ts#L73) |
| `rescue-display.e17f04cc` | 写死 | 工单 {ticket\_no} | 文字 | [rescue-display.ts:75](../../apps/web/src/lib/rescue-display.ts#L75) |
| `rescue-display.2d6f2756` | 写死 | {…}：结算价 {…} × {…}%{…} | 文字 | [rescue-display.ts:78](../../apps/web/src/lib/rescue-display.ts#L78) |
| `rescue-display.65dd2b87` | 写死 |  + 车型差价 {…} | 文字 | [rescue-display.ts:78](../../apps/web/src/lib/rescue-display.ts#L78) |
| `rescue-display.08baf9f8` | 写死 | （按订单报价时的汇率换成结算币种） | 文字 | [rescue-display.ts:80](../../apps/web/src/lib/rescue-display.ts#L80) |
| `rescue-display.d8a994c4` | 写死 | {…}：客人凭票报销的替代交通，全部由供应商承担{…} | 文字 | [rescue-display.ts:80](../../apps/web/src/lib/rescue-display.ts#L80) |
| `rescue-display.06a9faa2` | 写死 | 原结算价 {…} | 文字 | [rescue-display.ts:84](../../apps/web/src/lib/rescue-display.ts#L84) |
| `rescue-display.3d653cb7` | 写死 | 救援差价基准 {…}（原结算价 {…} + 加价重算多出的 {…}） | 文字 | [rescue-display.ts:84](../../apps/web/src/lib/rescue-display.ts#L84) |
| `rescue-display.0735c95f` | 写死 | 救援结算价{…} {…} − {subtrahend}{…} | 文字 | [rescue-display.ts:85](../../apps/web/src/lib/rescue-display.ts#L85) |
| `rescue-display.4e512230` | 写死 | （按两边报价时的汇率换算） | 文字 | [rescue-display.ts:85](../../apps/web/src/lib/rescue-display.ts#L85) |
| `rescue-display.e188d4a3` | 写死 | ，为负记 0 | 文字 | [rescue-display.ts:85](../../apps/web/src/lib/rescue-display.ts#L85) |
| `rescue-display.33828273` | 写死 | 找不到下单时的报价 | 文字 | [rescue-display.ts:90](../../apps/web/src/lib/rescue-display.ts#L90) |
| `rescue-display.74ceb28e` | 写死 | 原订单的商品已经不在了 | 文字 | [rescue-display.ts:91](../../apps/web/src/lib/rescue-display.ts#L91) |
| `rescue-display.6cd78b59` | 写死 | 原商品的结算币种变了 | 文字 | [rescue-display.ts:92](../../apps/web/src/lib/rescue-display.ts#L92) |
| `rescue-display.234e3bae` | 写死 | 原商品按现在的规则报不出这个车型 | 文字 | [rescue-display.ts:93](../../apps/web/src/lib/rescue-display.ts#L93) |
| `rescue-display.af394755` | 写死 | 重算时出错 | 提示 | [rescue-display.ts:94](../../apps/web/src/lib/rescue-display.ts#L94) |
| `rescue-display.835f1a3e` | 写死 | 原商品按现在的规则报不出（{reason}） | 文字 | [rescue-display.ts:98](../../apps/web/src/lib/rescue-display.ts#L98) |
| `rescue-display.8b589246` | 写死 | 按原结算价 {…} | 文字 | [rescue-display.ts:109](../../apps/web/src/lib/rescue-display.ts#L109) |
| `rescue-display.8a9153b8` | 写死 | 订单上的加价合计 {…}，按现在的规则重算 {…} | 文字 | [rescue-display.ts:110](../../apps/web/src/lib/rescue-display.ts#L110) |
| `rescue-display.32c5b925` | 写死 | {…}，就是原结算价（加价重算失败：{…}） | 文字 | [rescue-display.ts:111](../../apps/web/src/lib/rescue-display.ts#L111) |
| `rescue-display.e296ba6f` | 写死 | {…}，就是原结算价（{totals}） | 文字 | [rescue-display.ts:113](../../apps/web/src/lib/rescue-display.ts#L113) |
| `rescue-display.574da017` | 写死 | {…} = 原结算价 {…} + 加价重算多出的 {…}（{totals}） | 文字 | [rescue-display.ts:114](../../apps/web/src/lib/rescue-display.ts#L114) |
| `rescue-display.a90feff2` | 写死 | 已过期 | 文字 | [rescue-display.ts:134](../../apps/web/src/lib/rescue-display.ts#L134) |
| `rescue-display.2c998ddd` | 写死 | 还剩 {…} 秒 | 文字 | [rescue-display.ts:136](../../apps/web/src/lib/rescue-display.ts#L136) |
| `rescue-display.2ff3af19` | 写死 | 还剩 {minutes} 分钟 | 文字 | [rescue-display.ts:136](../../apps/web/src/lib/rescue-display.ts#L136) |
| `rescue-display.31d4137c` | 写死 | 供应商来电说接不了：写清楚是谁、什么时候说的、什么原因 | 文字 | [rescue-display.ts:141](../../apps/web/src/lib/rescue-display.ts#L141) |
| `rescue-display.f633e4bf` | 写死 | 用车前 6 小时仍未派车（系统每分钟会自动发起；没到时间不能发起） | 文字 | [rescue-display.ts:142](../../apps/web/src/lib/rescue-display.ts#L142) |
| `rescue-display.db778ff2` | 写死 | 到点 15 分钟司机仍未到达、联系不上：写清楚联系了谁、几次 | 文字 | [rescue-display.ts:143](../../apps/web/src/lib/rescue-display.ts#L143) |
| `rescue-display.30e90267` | 写死 | 供应商在暂停中、这是它的未来订单 | 文字 | [rescue-display.ts:144](../../apps/web/src/lib/rescue-display.ts#L144) |

## 点对点「线路价」（route-prices.ts）

用在：供应商后台 · 商品编辑；运营后台 · 商品（只读查看）

文件：`apps/web/src/lib/route-prices.ts`

| key | 状态 | 中文 | 类型 | 位置 |
| --- | --- | --- | --- | --- |
| `route-prices.9c96caa7` | 写死 | 给「从哪个区域上车、到哪个区域下车」单独定价，只管这一个方向。 | 说明 | [route-prices.ts:24](../../apps/web/src/lib/route-prices.ts#L24) |
| `route-prices.ef192a53` | 写死 | 有线路价的线路就用线路价，不再和区域价比谁低；没有线路价的线路照常用上面的区域价。 | 说明 | [route-prices.ts:25](../../apps/web/src/lib/route-prices.ts#L25) |
| `route-prices.8944f3dc` | 写死 | 填了会同时建反方向的线路价，车型组、含公里数、生效日期、启用都和去程一样。建好以后是两条独立的价格，各自改、停用、删除。 | 说明 | [route-prices.ts:26](../../apps/web/src/lib/route-prices.ts#L26) |
| `route-prices.6f7667e3` | 写死 | 一口价里含多少公里。报价时按客人这一单的路线距离算，超出的部分加进一口价。 | 说明 | [route-prices.ts:27](../../apps/web/src/lib/route-prices.ts#L27) |
| `route-prices.7142dbd7` | 写死 | 超过含的公里数以后每公里加多少。不足 1 公里按 1 公里算（和「里程 + 时长」的按比例不同）。 | 说明 | [route-prices.ts:28](../../apps/web/src/lib/route-prices.ts#L28) |
| `route-prices.02f0e562` | 写死 | 拿不到路线距离时（地图服务暂时不可用），这条价格不报价——宁可报不出，也不少收。 | 说明 | [route-prices.ts:29](../../apps/web/src/lib/route-prices.ts#L29) |
| `route-prices.fb5cb649` | 写死 | 至少选一个车型组 | 文字 | [route-prices.ts:81](../../apps/web/src/lib/route-prices.ts#L81) |
| `route-prices.1ae80656` | 写死 | 请填价格 | 文字 | [route-prices.ts:84](../../apps/web/src/lib/route-prices.ts#L84) |
| `route-prices.a4f7ecbd` | 写死 | 请填起步价 | 文字 | [route-prices.ts:84](../../apps/web/src/lib/route-prices.ts#L84) |
| `route-prices.277c7a71` | 写死 | 价格 | 文字 | [route-prices.ts:85](../../apps/web/src/lib/route-prices.ts#L85) |
| `route-prices.692a3ef3` | 写死 | 返程价格 | 文字 | [route-prices.ts:89](../../apps/web/src/lib/route-prices.ts#L89) |
| `route-prices.3b70732a` | 写死 | 会建 {length} 条线路价。 | 文字 | [route-prices.ts:137](../../apps/web/src/lib/route-prices.ts#L137) |
| `route-prices.a1566679` | 写死 | 会建 {length} 条线路价，返程 {length} 条，共 {…} 条。 | 文字 | [route-prices.ts:138](../../apps/web/src/lib/route-prices.ts#L138) |
| `route-prices.9badb279` | 写死 | 请选上车区域和下车区域 | 文字 | [route-prices.ts:179](../../apps/web/src/lib/route-prices.ts#L179) |
| `route-prices.4a049bee` | 写死 | 上车区域和下车区域不能相同 | 文字 | [route-prices.ts:180](../../apps/web/src/lib/route-prices.ts#L180) |
| `route-prices.e9ed46c7` | 写死 | 要复制到另一条线路 | 文字 | [route-prices.ts:181](../../apps/web/src/lib/route-prices.ts#L181) |
| `route-prices.4a5d1c6a` | 写死 | 至少勾一个车型组 | 文字 | [route-prices.ts:182](../../apps/web/src/lib/route-prices.ts#L182) |
| `route-prices.3583afca` | 写死 | 请填大于 0 的金额（{currency}） | 文字 | [route-prices.ts:183](../../apps/web/src/lib/route-prices.ts#L183) |
| `route-prices.3a88bf90` | 写死 | 请填 0.01 到 100 之间的百分比，最多 2 位小数 | 文字 | [route-prices.ts:183](../../apps/web/src/lib/route-prices.ts#L183) |
| `route-prices.a6c859c9` | 写死 | 会填 {length} 条 | 文字 | [route-prices.ts:252](../../apps/web/src/lib/route-prices.ts#L252) |
| `route-prices.cb34cf34` | 写死 | 跳过 {skipped} 条已经有线路价的 | 文字 | [route-prices.ts:253](../../apps/web/src/lib/route-prices.ts#L253) |
| `route-prices.66e70cf1` | 写死 | {notPositive} 条调完不大于 0，不填 | 文字 | [route-prices.ts:254](../../apps/web/src/lib/route-prices.ts#L254) |
| `route-prices.d3dcdd3d` | 写死 | 上车区域和下车区域相同，同一个区域请用区域价。 | 文字 | [route-prices.ts:266](../../apps/web/src/lib/route-prices.ts#L266) |
| `route-prices.c5907a66` | 写死 | 「{name}」已经不在这个商品里，这条线路价保存不了。 | 文字 | [route-prices.ts:267](../../apps/web/src/lib/route-prices.ts#L267) |
| `route-prices.2ea6605c` | 写死 | 「{name}」是运营区域，不能用来定价：运营区域只决定能不能接单，不带价格。请换一个报价区域（或到区域页面把它改成「运营 + 报价」）。 | 文字 | [route-prices.ts:268](../../apps/web/src/lib/route-prices.ts#L268) |
| `route-prices.690754bc` | 写死 | 只有点对点能设线路价（下车区域）。 | 文字 | [route-prices.ts:269](../../apps/web/src/lib/route-prices.ts#L269) |
| `route-prices.04de1aa9` | 写死 | 只有点对点的一口价能设含公里数。 | 文字 | [route-prices.ts:274](../../apps/web/src/lib/route-prices.ts#L274) |
| `route-prices.36786b7a` | 写死 | 超出每公里最多 {…} | 文字 | [route-prices.ts:278](../../apps/web/src/lib/route-prices.ts#L278) |
| `route-prices.a3da8453` | 写死 | 只有点对点的一口价能设超出每公里。 | 文字 | [route-prices.ts:279](../../apps/web/src/lib/route-prices.ts#L279) |

## ② 服务规则的表单模型（service-rules-form.ts）

用在：供应商后台 · 商品编辑；运营后台 · 商品（只读查看）

文件：`apps/web/src/lib/service-rules-form.ts`

| key | 状态 | 中文 | 类型 | 位置 |
| --- | --- | --- | --- | --- |
| `service-rules-form.73d13b84` | 写死 | 请填时间，例如 {example} | 文字 | [service-rules-form.ts:161](../../apps/web/src/lib/service-rules-form.ts#L161)、162 行 |
| `service-rules-form.9520a269` | 写死 | 请填 00:00 到 23:59 之间的时间 | 文字 | [service-rules-form.ts:161](../../apps/web/src/lib/service-rules-form.ts#L161)、162 行 |
| `service-rules-form.5f501170` | 写死 | 下单有效期：这不是一个日期，请按 2026-10-08 的格式填写 | 文字 | [service-rules-form.ts:221](../../apps/web/src/lib/service-rules-form.ts#L221) |
| `service-rules-form.1a9db6c3` | 写死 | 下单有效期：结束日期不能早于开始日期 | 文字 | [service-rules-form.ts:225](../../apps/web/src/lib/service-rules-form.ts#L225) |
| `service-rules-form.29878308` | 写死 | 开始和结束不能相同。全天都接单请勾「全天 24 小时」 | 文字 | [service-rules-form.ts:229](../../apps/web/src/lib/service-rules-form.ts#L229) |
| `service-rules-form.ddd1a125` | 写死 | 服务时间 | 文字 | [service-rules-form.ts:229](../../apps/web/src/lib/service-rules-form.ts#L229) |
| `service-rules-form.e0df5637` | 写死 | 提前预订时长：请填 0 到 {maxLeadTimeHours} 之间的整数 | 文字 | [service-rules-form.ts:234](../../apps/web/src/lib/service-rules-form.ts#L234) |
| `service-rules-form.8e94639a` | 写死 | 备注最多 {maxNoteLength} 个字 | 文字 | [service-rules-form.ts:237](../../apps/web/src/lib/service-rules-form.ts#L237) |
| `service-rules-form.9fd4dca1` | 写死 | 每日加急库存：要停掉加急，请取消勾选「允许加急预订」 | 文字 | [service-rules-form.ts:244](../../apps/web/src/lib/service-rules-form.ts#L244) |
| `service-rules-form.d1e5306c` | 写死 | 每日加急库存：请填 1 到 {…} 之间的整数，或留空表示不限 | 文字 | [service-rules-form.ts:247](../../apps/web/src/lib/service-rules-form.ts#L247) |
| `service-rules-form.4ed1a621` | 写死 | 加急阶梯第 {…} 档 | 名称 | [service-rules-form.ts:252](../../apps/web/src/lib/service-rules-form.ts#L252) |
| `service-rules-form.de5846d0` | 写死 | {label}：请填写小时数 | 文字 | [service-rules-form.ts:256](../../apps/web/src/lib/service-rules-form.ts#L256) |
| `service-rules-form.41fe6320` | 写死 | {label}：提前预订时长是 0 小时时没有「来不及」的单。请关掉加急，或把提前预订时长改成至少 1 小时 | 文字 | [service-rules-form.ts:257](../../apps/web/src/lib/service-rules-form.ts#L257) |
| `service-rules-form.421e92ff` | 写死 | {label}：提前不足的小时数不能超过提前预订时长（现在是 {limit} 小时），请填 1 到 {limit}；要把更早下的单也算加急，先把提前预订时长改大 | 文字 | [service-rules-form.ts:257](../../apps/web/src/lib/service-rules-form.ts#L257) |
| `service-rules-form.bc2af467` | 写死 | {label}：请填 1 到 {limit} 之间的整数 | 文字 | [service-rules-form.ts:257](../../apps/web/src/lib/service-rules-form.ts#L257) |
| `service-rules-form.79ef7271` | 写死 | 第 {…} 档和第 {…} 档的小时数相同 | 文字 | [service-rules-form.ts:258](../../apps/web/src/lib/service-rules-form.ts#L258) |
| `service-rules-form.5e5c5cb3` | 写死 | {label}：请填写加收的金额，不加收请填 0 | 文字 | [service-rules-form.ts:264](../../apps/web/src/lib/service-rules-form.ts#L264) |
| `service-rules-form.2ca8ce81` | 写死 | 开始和结束不能相同 | 文字 | [service-rules-form.ts:274](../../apps/web/src/lib/service-rules-form.ts#L274) |
| `service-rules-form.876c71a6` | 写死 | 夜间时段 | 文字 | [service-rules-form.ts:274](../../apps/web/src/lib/service-rules-form.ts#L274) |
| `service-rules-form.d596c608` | 写死 | 夜间加价的金额 | 文字 | [service-rules-form.ts:275](../../apps/web/src/lib/service-rules-form.ts#L275) |
| `service-rules-form.107191bb` | 写死 | 免费等待：{…} | 文字 | [service-rules-form.ts:289](../../apps/web/src/lib/service-rules-form.ts#L289) |
| `service-rules-form.9175444d` | 写死 | 不能少于平台规定的 {minimum} 分钟 | 文字 | [service-rules-form.ts:289](../../apps/web/src/lib/service-rules-form.ts#L289) |
| `service-rules-form.c11416b8` | 写死 | 请填 {minimum} 到 1,440 之间的整数 | 文字 | [service-rules-form.ts:289](../../apps/web/src/lib/service-rules-form.ts#L289) |
| `service-rules-form.1bb97377` | 写死 | 附加服务「{…}」 | 名称 | [service-rules-form.ts:298](../../apps/web/src/lib/service-rules-form.ts#L298) |
| `service-rules-form.8f4bdd3b` | 写死 | {label}：请填单价，免费提供请填 0 | 文字 | [service-rules-form.ts:300](../../apps/web/src/lib/service-rules-form.ts#L300) |
| `service-rules-form.ad13869b` | 写死 | 司机语言第 {…} 行：请选择语言 | 文字 | [service-rules-form.ts:313](../../apps/web/src/lib/service-rules-form.ts#L313) |
| `service-rules-form.57b54599` | 写死 | 司机语言：{name}已经在第 {…} 行了 | 文字 | [service-rules-form.ts:314](../../apps/web/src/lib/service-rules-form.ts#L314) |
| `service-rules-form.9bb7f569` | 写死 | 司机语言第 {…} 行：请填单价，免费提供请填 0 | 文字 | [service-rules-form.ts:316](../../apps/web/src/lib/service-rules-form.ts#L316) |
| `service-rules-form.d74c4bc1` | 写死 | 司机语言第 {…} 行 | 文字 | [service-rules-form.ts:317](../../apps/web/src/lib/service-rules-form.ts#L317) |
| `service-rules-form.5ea260df` | 写死 | {label}：请填 0 到 {max} 之间的整数（分钟） | 文字 | [service-rules-form.ts:328](../../apps/web/src/lib/service-rules-form.ts#L328) |
| `service-rules-form.0c6571a1` | 写死 | 经停点默认占用 | 文字 | [service-rules-form.ts:331](../../apps/web/src/lib/service-rules-form.ts#L331) |
| `service-rules-form.3a0958bf` | 写死 | 整单缓冲 | 文字 | [service-rules-form.ts:332](../../apps/web/src/lib/service-rules-form.ts#L332) |
| `service-rules-form.72e3bcb8` | 写死 | 最低套餐：请填 1 到 {maxPackageHours} 之间的整数（小时），不限请留空 | 文字 | [service-rules-form.ts:337](../../apps/web/src/lib/service-rules-form.ts#L337) |
| `service-rules-form.dd6febf1` | 写死 | {label}：请填 {min} 到 {max} 之间的整数（{unit}） | 文字 | [service-rules-form.ts:344](../../apps/web/src/lib/service-rules-form.ts#L344) |
| `service-rules-form.2ccf8751` | 写死 | 分钟 | 文字 | [service-rules-form.ts:347](../../apps/web/src/lib/service-rules-form.ts#L347) |
| `service-rules-form.eb469252` | 写死 | 预计用时提醒线 | 文字 | [service-rules-form.ts:347](../../apps/web/src/lib/service-rules-form.ts#L347) |
| `service-rules-form.f41f7b2d` | 写死 | 全程提醒线 | 文字 | [service-rules-form.ts:348](../../apps/web/src/lib/service-rules-form.ts#L348) |
| `service-rules-form.fb43adfb` | 写死 | 公里 | 文字 | [service-rules-form.ts:348](../../apps/web/src/lib/service-rules-form.ts#L348) |
| `service-rules-form.1baf9869` | 写死 | 加急阶梯：请填 1 到 {…} 之间的整数 | 文字 | [service-rules-form.ts:384](../../apps/web/src/lib/service-rules-form.ts#L384) |
| `service-rules-form.54b8991f` | 写死 | 加急阶梯：提前预订时长是 0 小时时没有「来不及」的单。请关掉加急，或把提前预订时长改成至少 1 小时 | 文字 | [service-rules-form.ts:384](../../apps/web/src/lib/service-rules-form.ts#L384) |
| `service-rules-form.98702c23` | 写死 | 提前预订时长 | 文字 | [service-rules-form.ts:384](../../apps/web/src/lib/service-rules-form.ts#L384) |
| `service-rules-form.b9fe5258` | 写死 | 免费等待：不能少于平台规定的 {…} 分钟 | 文字 | [service-rules-form.ts:386](../../apps/web/src/lib/service-rules-form.ts#L386) |
| `service-rules-form.b3f973ba` | 写死 | 免费等待：包车由平台固定为 {…} 分钟（从约定的开始时间起计入套餐时长），不能改 | 文字 | [service-rules-form.ts:388](../../apps/web/src/lib/service-rules-form.ts#L388) |
| `service-rules-form.bba81998` | 写死 | 请填 {…} 到 {…} 之间的数 | 文字 | [service-rules-form.ts:390](../../apps/web/src/lib/service-rules-form.ts#L390) |
| `service-rules-form.96733c27` | 写死 | 最多 {…} 条 | 文字 | [service-rules-form.ts:392](../../apps/web/src/lib/service-rules-form.ts#L392) |
| `service-rules-form.fd720179` | 写死 | 最多 {…} 个字 | 文字 | [service-rules-form.ts:394](../../apps/web/src/lib/service-rules-form.ts#L394) |
| `service-rules-form.400556ea` | 写死 | 有重复的内容 | 文字 | [service-rules-form.ts:396](../../apps/web/src/lib/service-rules-form.ts#L396) |
| `service-rules-form.b6b40d97` | 写死 | 这一项不符合要求，请检查后重试 | 文字 | [service-rules-form.ts:398](../../apps/web/src/lib/service-rules-form.ts#L398) |

## 官网（site-display.ts）

用在：供应商后台 · Webhook 设置（运营后台的推送记录也在这里）；供应商后台 · 价格规则总览；供应商后台 · 企业信息；供应商后台 · 公司；供应商后台 · 区域列表；供应商后台 · 区域地图（运营后台也用）；供应商后台 · 区域编辑；供应商后台 · 司机和车辆；供应商后台 · 商品列表；供应商后台 · 商品编辑；供应商后台 · 工单；供应商后台 · 收款账户；供应商后台 · 救援单和扣款；供应商后台 · 服务表现；供应商后台 · 订单（列表、详情）；供应商后台 · 账单；供应商后台 · 通知（运营后台的通知中心、通知模板也在这里）；供应商后台 · 首页；司机页 · 司机任务页；官网（客人预订） · 多日行程报价页（/book/trip）；官网（客人预订） · 官网外框（页头、页脚、出错页）；官网（客人预订） · 旧预订地址跳转；官网（客人预订） · 法律文案（特定商取引法に基づく表記、キャンセルポリシー、プライバシーポリシー）；官网（客人预订） · 订单页（查订单、管理订单）；官网（客人预订） · 预订页（/book）；嵌入预订（合作网站上的组件和嵌入页） · 嵌入预订页（合作网站里的预订页）；登录和账号（两个后台共用） · 两步验证；登录和账号（两个后台共用） · 修改密码；登录和账号（两个后台共用） · 找不到页面；登录和账号（两个后台共用） · 登录；登录和账号（两个后台共用） · 设置密码（接受邀请、重设密码）；运营后台 · 主数据 · 地点；运营后台 · 主数据 · 车型组和附加服务；运营后台 · 主数据列表（城市、地点、车型组、附加服务）；运营后台 · 主数据编辑（共用表单）；运营后台 · 人工报价；运营后台 · 供应商（列表、新建、详情）；运营后台 · 共享区域去重；运营后台 · 取消政策；运营后台 · 商品（只读查看）；运营后台 · 处理导入的机场；运营后台 · 官网设置；运营后台 · 嵌入组件；运营后台 · 工单详情；运营后台 · 工单（列表、新建）；运营后台 · 平台员工；运营后台 · 异常队列；运营后台 · 待审核；运营后台 · 报价试算；运营后台 · 收款账户审核和银行文件；运营后台 · 救援；运营后台 · 未覆盖需求；运营后台 · 汇率；运营后台 · 渠道；运营后台 · 系统设置（审计日志、系统状态）；运营后台 · 订单（列表、详情）；运营后台 · 财务结算（账单、付款批次）；运营后台 · 账号安全和角色；运营后台 · 资质审核；运营后台 · 赔付表；运营后台 · 首页

文件：`apps/web/src/lib/site-display.ts`

| key | 状态 | 中文 | 类型 | 位置 |
| --- | --- | --- | --- | --- |
| `site-display.4feac32b` | 写死 | 待付款 | 名称 | [site-display.ts:161](../../apps/web/src/lib/site-display.ts#L161) |
| `site-display.f1318fc1` | 写死 | 已确认 | 名称 | [site-display.ts:162](../../apps/web/src/lib/site-display.ts#L162) |
| `site-display.83e4c0e8` | 写死 | 已派车 | 名称 | [site-display.ts:163](../../apps/web/src/lib/site-display.ts#L163) |
| `site-display.0b849b1c` | 写死 | 司机已出发 | 名称 | [site-display.ts:164](../../apps/web/src/lib/site-display.ts#L164)、181 行 |
| `site-display.4c7b3efd` | 写死 | 司机已到达 | 名称 | [site-display.ts:165](../../apps/web/src/lib/site-display.ts#L165) |
| `site-display.87e6df72` | 写死 | 服务中 | 名称 | [site-display.ts:166](../../apps/web/src/lib/site-display.ts#L166) |
| `site-display.01a4551c` | 写死 | 已完成 | 名称 | [site-display.ts:167](../../apps/web/src/lib/site-display.ts#L167) |
| `site-display.099a65df` | 写死 | 司机报告未接到您（审核中） | 名称 | [site-display.ts:168](../../apps/web/src/lib/site-display.ts#L168) |
| `site-display.c70df6b0` | 写死 | 未接到乘客 | 名称 | [site-display.ts:169](../../apps/web/src/lib/site-display.ts#L169) |
| `site-display.c3754310` | 写死 | 已取消 | 名称 | [site-display.ts:170](../../apps/web/src/lib/site-display.ts#L170) |
| `site-display.d0d8a1cb` | 写死 | 正在为您重新安排车辆 | 名称 | [site-display.ts:171](../../apps/web/src/lib/site-display.ts#L171)、188 行 |
| `site-display.ab21fe3e` | 写死 | 已为您重新安排车辆 | 名称 | [site-display.ts:173](../../apps/web/src/lib/site-display.ts#L173)、189 行 |
| `site-display.01e8eaf7` | 写死 | 已下单，等待付款 | 文字 | [site-display.ts:178](../../apps/web/src/lib/site-display.ts#L178) |
| `site-display.d1b06cd7` | 写死 | 付款成功，订单已确认 | 文字 | [site-display.ts:179](../../apps/web/src/lib/site-display.ts#L179) |
| `site-display.4f9ac17b` | 写死 | 已安排司机和车辆 | 文字 | [site-display.ts:180](../../apps/web/src/lib/site-display.ts#L180) |
| `site-display.639c3a60` | 写死 | 司机已到达上车点 | 文字 | [site-display.ts:182](../../apps/web/src/lib/site-display.ts#L182) |
| `site-display.32f4456c` | 写死 | 已上车 | 文字 | [site-display.ts:183](../../apps/web/src/lib/site-display.ts#L183) |
| `site-display.2592906d` | 写死 | 服务完成 | 文字 | [site-display.ts:184](../../apps/web/src/lib/site-display.ts#L184) |
| `site-display.22584916` | 写死 | 司机报告未接到您，平台审核中 | 文字 | [site-display.ts:185](../../apps/web/src/lib/site-display.ts#L185) |
| `site-display.ec584fc5` | 写死 | 审核结果：未接到乘客 | 文字 | [site-display.ts:186](../../apps/web/src/lib/site-display.ts#L186) |
| `site-display.dff330ad` | 写死 | 订单已取消 | 文字 | [site-display.ts:187](../../apps/web/src/lib/site-display.ts#L187) |
| `site-display.551e59e6` | 写死 | 超过付款期限没有付款，系统自动取消 | 文字 | [site-display.ts:198](../../apps/web/src/lib/site-display.ts#L198) |
| `site-display.6e3ec0f5` | 写死 | 付款被取消 | 文字 | [site-display.ts:199](../../apps/web/src/lib/site-display.ts#L199) |
| `site-display.486120c4` | 写死 | 您取消了订单 | 文字 | [site-display.ts:200](../../apps/web/src/lib/site-display.ts#L200) |
| `site-display.7f3ef3b4` | 写死 | 改期没有被确认，免费取消 | 文字 | [site-display.ts:201](../../apps/web/src/lib/site-display.ts#L201) |
| `site-display.21951f79` | 写死 | 航班取消，免费取消 | 文字 | [site-display.ts:202](../../apps/web/src/lib/site-display.ts#L202) |
| `site-display.64a0fae1` | 写死 | 不可抗力，免费取消 | 文字 | [site-display.ts:203](../../apps/web/src/lib/site-display.ts#L203) |
| `site-display.5edfed8b` | 写死 | 服务方原因，免费取消 | 文字 | [site-display.ts:204](../../apps/web/src/lib/site-display.ts#L204) |
| `site-display.ae23cfc4` | 写死 | 平台原因，免费取消 | 文字 | [site-display.ts:205](../../apps/web/src/lib/site-display.ts#L205) |
| `site-display.de317daa` | 写死 | 可提异议 | 名称 | [site-display.ts:272](../../apps/web/src/lib/site-display.ts#L272) |
| `site-display.05dbc1e0` | 写死 | 平台审核中 | 名称 | [site-display.ts:273](../../apps/web/src/lib/site-display.ts#L273) |
| `site-display.d0a62858` | 写死 | 已提异议，平台审核中 | 名称 | [site-display.ts:274](../../apps/web/src/lib/site-display.ts#L274) |
| `site-display.3741d94d` | 写死 | 审核通过，等待扣款 | 名称 | [site-display.ts:275](../../apps/web/src/lib/site-display.ts#L275) |
| `site-display.008940ab` | 写死 | 扣款中 | 名称 | [site-display.ts:276](../../apps/web/src/lib/site-display.ts#L276) |
| `site-display.0e904f78` | 写死 | 已扣款 | 名称 | [site-display.ts:277](../../apps/web/src/lib/site-display.ts#L277) |
| `site-display.e1722f2a` | 写死 | 扣款没有成功，平台会联系您 | 名称 | [site-display.ts:278](../../apps/web/src/lib/site-display.ts#L278) |
| `site-display.38fcf349` | 写死 | 不收取 | 名称 | [site-display.ts:279](../../apps/web/src/lib/site-display.ts#L279) |
| `site-display.c6e9f210` | 写死 | 已撤回 | 名称 | [site-display.ts:280](../../apps/web/src/lib/site-display.ts#L280) |
| `site-display.3c3cb51b` | 写死 | 正在补收差价 | 名称 | [site-display.ts:285](../../apps/web/src/lib/site-display.ts#L285) |
| `site-display.60b30f5f` | 写死 | 修改待确认 | 名称 | [site-display.ts:286](../../apps/web/src/lib/site-display.ts#L286) |
| `site-display.400ae68f` | 写死 | 服务方正在协调 | 名称 | [site-display.ts:287](../../apps/web/src/lib/site-display.ts#L287) |
| `site-display.909d309f` | 写死 | 已修改 | 名称 | [site-display.ts:288](../../apps/web/src/lib/site-display.ts#L288) |
| `site-display.2be73284` | 写死 | 没有被接受，原预约不变 | 名称 | [site-display.ts:289](../../apps/web/src/lib/site-display.ts#L289) |
| `site-display.5b41434d` | 写死 | 超时没有确认，原预约不变 | 名称 | [site-display.ts:290](../../apps/web/src/lib/site-display.ts#L290) |
| `site-display.8e596d21` | 写死 | 没有改成 | 名称 | [site-display.ts:291](../../apps/web/src/lib/site-display.ts#L291) |
| `site-display.1fde6aca` | 写死 | 已作废 | 名称 | [site-display.ts:292](../../apps/web/src/lib/site-display.ts#L292) |
| `site-display.017a1587` | 写死 | 周三 | 文字 | [site-display.ts:330](../../apps/web/src/lib/site-display.ts#L330) |
| `site-display.125f5735` | 写死 | 周二 | 文字 | [site-display.ts:330](../../apps/web/src/lib/site-display.ts#L330) |
| `site-display.95640f0e` | 写死 | 周五 | 文字 | [site-display.ts:330](../../apps/web/src/lib/site-display.ts#L330) |
| `site-display.ca8aff66` | 写死 | 周四 | 文字 | [site-display.ts:330](../../apps/web/src/lib/site-display.ts#L330) |
| `site-display.cdbbdac1` | 写死 | 周六 | 文字 | [site-display.ts:330](../../apps/web/src/lib/site-display.ts#L330) |
| `site-display.e00024a3` | 写死 | 周一 | 文字 | [site-display.ts:330](../../apps/web/src/lib/site-display.ts#L330) |
| `site-display.f49ea301` | 写死 | 周日 | 文字 | [site-display.ts:330](../../apps/web/src/lib/site-display.ts#L330) |
| `site-display.guestDate.otherYear` | 已走 key | {y}年{m}月{d}日（{w}）{t} | 文字 | [site-display.ts:330](../../apps/web/src/lib/site-display.ts#L330) |
| `site-display.guestDate.thisYear` | 已走 key | {m}月{d}日（{w}）{t} | 文字 | [site-display.ts:330](../../apps/web/src/lib/site-display.ts#L330) |
| `site-display.4c248719` | 写死 | 投诉服务 | 文字 | [site-display.ts:397](../../apps/web/src/lib/site-display.ts#L397) |
| `site-display.a6a6dac0` | 写死 | 其他问题 | 文字 | [site-display.ts:397](../../apps/web/src/lib/site-display.ts#L397) |
| `site-display.d93ca0d8` | 写死 | 修改订单 | 文字 | [site-display.ts:397](../../apps/web/src/lib/site-display.ts#L397) |
| `site-display.f032b4e5` | 写死 | 失物招领 | 文字 | [site-display.ts:397](../../apps/web/src/lib/site-display.ts#L397) |
| `site-display.864fe989` | 写死 | 司机迟到、没举牌、车况或态度不好、车型不对等，服务结束后 14 天内可以投诉 | 文字 | [site-display.ts:399](../../apps/web/src/lib/site-display.ts#L399) |
| `site-display.3989488b` | 写死 | 网上改不了的内容（时间、地址以外的） | 文字 | [site-display.ts:400](../../apps/web/src/lib/site-display.ts#L400) |
| `site-display.4ad31495` | 写死 | 东西落在车上了：写清楚是什么、坐的哪一程 | 文字 | [site-display.ts:401](../../apps/web/src/lib/site-display.ts#L401) |
| `site-display.c8437113` | 写死 | 别的问题 | 文字 | [site-display.ts:402](../../apps/web/src/lib/site-display.ts#L402) |
| `site-display.3713ec02` | 写死 | 已有结果 | 名称 | [site-display.ts:407](../../apps/web/src/lib/site-display.ts#L407) |
| `site-display.3a0adc6d` | 写死 | 已结束 | 名称 | [site-display.ts:408](../../apps/web/src/lib/site-display.ts#L408) |
| `site-display.1c8303c5` | 写死 | 处理中 | 名称 | [site-display.ts:409](../../apps/web/src/lib/site-display.ts#L409) |
| `site-display.4fb16a6b` | 写死 | 投诉成立，平台按赔付标准给您补偿 | 文字 | [site-display.ts:415](../../apps/web/src/lib/site-display.ts#L415) |
| `site-display.97059e34` | 写死 | 经核实投诉不成立 | 文字 | [site-display.ts:415](../../apps/web/src/lib/site-display.ts#L415) |
| `site-display.ab110e5e` | 写死 | 已处理 | 文字 | [site-display.ts:416](../../apps/web/src/lib/site-display.ts#L416) |

## 主站外框（site-layout-texts.ts）

用在：供应商后台 · Webhook 设置（运营后台的推送记录也在这里）；供应商后台 · 价格规则总览；供应商后台 · 企业信息；供应商后台 · 公司；供应商后台 · 区域列表；供应商后台 · 区域地图（运营后台也用）；供应商后台 · 区域编辑；供应商后台 · 司机和车辆；供应商后台 · 商品列表；供应商后台 · 商品编辑；供应商后台 · 工单；供应商后台 · 收款账户；供应商后台 · 救援单和扣款；供应商后台 · 服务表现；供应商后台 · 订单（列表、详情）；供应商后台 · 账单；供应商后台 · 通知（运营后台的通知中心、通知模板也在这里）；供应商后台 · 首页；司机页 · 司机任务页；官网（客人预订） · 多日行程报价页（/book/trip）；官网（客人预订） · 官网外框（页头、页脚、出错页）；官网（客人预订） · 旧预订地址跳转；官网（客人预订） · 法律文案（特定商取引法に基づく表記、キャンセルポリシー、プライバシーポリシー）；官网（客人预订） · 订单页（查订单、管理订单）；官网（客人预订） · 预订页（/book）；嵌入预订（合作网站上的组件和嵌入页） · 嵌入预订页（合作网站里的预订页）；登录和账号（两个后台共用） · 两步验证；登录和账号（两个后台共用） · 修改密码；登录和账号（两个后台共用） · 找不到页面；登录和账号（两个后台共用） · 登录；登录和账号（两个后台共用） · 设置密码（接受邀请、重设密码）；运营后台 · 主数据 · 地点；运营后台 · 主数据 · 车型组和附加服务；运营后台 · 主数据列表（城市、地点、车型组、附加服务）；运营后台 · 主数据编辑（共用表单）；运营后台 · 人工报价；运营后台 · 供应商（列表、新建、详情）；运营后台 · 共享区域去重；运营后台 · 取消政策；运营后台 · 商品（只读查看）；运营后台 · 处理导入的机场；运营后台 · 官网设置；运营后台 · 嵌入组件；运营后台 · 工单详情；运营后台 · 工单（列表、新建）；运营后台 · 平台员工；运营后台 · 异常队列；运营后台 · 待审核；运营后台 · 报价试算；运营后台 · 收款账户审核和银行文件；运营后台 · 救援；运营后台 · 未覆盖需求；运营后台 · 汇率；运营后台 · 渠道；运营后台 · 系统设置（审计日志、系统状态）；运营后台 · 订单（列表、详情）；运营后台 · 财务结算（账单、付款批次）；运营后台 · 账号安全和角色；运营后台 · 资质审核；运营后台 · 赔付表；运营后台 · 首页

文件：`apps/web/src/lib/site-layout-texts.ts`

| key | 状态 | 中文 | 类型 | 位置 |
| --- | --- | --- | --- | --- |
| `site-layout.brandService` | 已走 key | 用车 | 文字 | [site-layout-texts.ts:32](../../apps/web/src/lib/site-layout-texts.ts#L32) |
| `site-layout.navLabel` | 已走 key | 官网 | 名称 | [site-layout-texts.ts:33](../../apps/web/src/lib/site-layout-texts.ts#L33) |
| `site-layout.navBook` | 已走 key | 预订用车 | 文字 | [site-layout-texts.ts:34](../../apps/web/src/lib/site-layout-texts.ts#L34) |
| `site-layout.navOrder` | 已走 key | 查订单 | 文字 | [site-layout-texts.ts:35](../../apps/web/src/lib/site-layout-texts.ts#L35) |
| `site-layout.legalLabel` | 已走 key | 法律文案 | 名称 | [site-layout-texts.ts:36](../../apps/web/src/lib/site-layout-texts.ts#L36) |
| `site-layout.crashTitle` | 已走 key | 页面出了点问题 | 标题 | [site-layout-texts.ts:37](../../apps/web/src/lib/site-layout-texts.ts#L37) |
| `site-layout.crashDescription` | 已走 key | 请刷新重试。您的订单不受影响，可以随时在「查订单」里找到。 | 说明 | [site-layout-texts.ts:38](../../apps/web/src/lib/site-layout-texts.ts#L38) |
| `site-layout.crashReload` | 已走 key | 刷新页面 | 文字 | [site-layout-texts.ts:39](../../apps/web/src/lib/site-layout-texts.ts#L39) |
| `site-layout.actionOpenPage` | 已走 key | 打开页面 | 文字 | [site-layout-texts.ts:40](../../apps/web/src/lib/site-layout-texts.ts#L40) |
| `site-layout.siteNotOpen` | 已走 key | 官网暂未开放预订，请稍后再来。 | 文字 | [site-layout-texts.ts:41](../../apps/web/src/lib/site-layout-texts.ts#L41) |
| `site-layout.orderLinkInvalid` | 已走 key | 订单链接无效或已过期，请在「查订单」填订单号和下单邮箱，我们会把新链接发到您的邮箱。 | 提示 | [site-layout-texts.ts:42](../../apps/web/src/lib/site-layout-texts.ts#L42) |
| `site-layout.throttledSeconds` | 已走 key | 操作太频繁了，请 {seconds} 秒后再试。 | 文字 | [site-layout-texts.ts:43](../../apps/web/src/lib/site-layout-texts.ts#L43) |
| `site-layout.throttledMinutes` | 已走 key | 操作太频繁了，请 {minutes} 分钟后再试。 | 文字 | [site-layout-texts.ts:44](../../apps/web/src/lib/site-layout-texts.ts#L44) |
| `site-layout.throttled` | 已走 key | 操作太频繁了，请稍后再试。 | 文字 | [site-layout-texts.ts:45](../../apps/web/src/lib/site-layout-texts.ts#L45) |
| `site-layout.networkFailed` | 已走 key | 网络连接失败，请检查网络后重试。 | 提示 | [site-layout-texts.ts:46](../../apps/web/src/lib/site-layout-texts.ts#L46) |
| `site-layout.requestRejected` | 已走 key | 提交的内容不符合要求，请检查后重试。 | 文字 | [site-layout-texts.ts:47](../../apps/web/src/lib/site-layout-texts.ts#L47) |
| `site-layout.serverFailed` | 已走 key | 系统暂时无法处理，请稍后再试。 | 提示 | [site-layout-texts.ts:48](../../apps/web/src/lib/site-layout-texts.ts#L48) |

## 新预订页每一步的按钮条（step-bar-texts.ts）

用在：供应商后台 · Webhook 设置（运营后台的推送记录也在这里）；供应商后台 · 价格规则总览；供应商后台 · 企业信息；供应商后台 · 公司；供应商后台 · 区域列表；供应商后台 · 区域地图（运营后台也用）；供应商后台 · 区域编辑；供应商后台 · 司机和车辆；供应商后台 · 商品列表；供应商后台 · 商品编辑；供应商后台 · 工单；供应商后台 · 收款账户；供应商后台 · 救援单和扣款；供应商后台 · 服务表现；供应商后台 · 订单（列表、详情）；供应商后台 · 账单；供应商后台 · 通知（运营后台的通知中心、通知模板也在这里）；供应商后台 · 首页；司机页 · 司机任务页；官网（客人预订） · 多日行程报价页（/book/trip）；官网（客人预订） · 官网外框（页头、页脚、出错页）；官网（客人预订） · 旧预订地址跳转；官网（客人预订） · 法律文案（特定商取引法に基づく表記、キャンセルポリシー、プライバシーポリシー）；官网（客人预订） · 订单页（查订单、管理订单）；官网（客人预订） · 预订页（/book）；嵌入预订（合作网站上的组件和嵌入页） · 嵌入预订页（合作网站里的预订页）；登录和账号（两个后台共用） · 两步验证；登录和账号（两个后台共用） · 修改密码；登录和账号（两个后台共用） · 找不到页面；登录和账号（两个后台共用） · 登录；登录和账号（两个后台共用） · 设置密码（接受邀请、重设密码）；运营后台 · 主数据 · 地点；运营后台 · 主数据 · 车型组和附加服务；运营后台 · 主数据列表（城市、地点、车型组、附加服务）；运营后台 · 主数据编辑（共用表单）；运营后台 · 人工报价；运营后台 · 供应商（列表、新建、详情）；运营后台 · 共享区域去重；运营后台 · 取消政策；运营后台 · 商品（只读查看）；运营后台 · 处理导入的机场；运营后台 · 官网设置；运营后台 · 嵌入组件；运营后台 · 工单详情；运营后台 · 工单（列表、新建）；运营后台 · 平台员工；运营后台 · 异常队列；运营后台 · 待审核；运营后台 · 报价试算；运营后台 · 收款账户审核和银行文件；运营后台 · 救援；运营后台 · 未覆盖需求；运营后台 · 汇率；运营后台 · 渠道；运营后台 · 系统设置（审计日志、系统状态）；运营后台 · 订单（列表、详情）；运营后台 · 财务结算（账单、付款批次）；运营后台 · 账号安全和角色；运营后台 · 资质审核；运营后台 · 赔付表；运营后台 · 首页

文件：`apps/web/src/lib/step-bar-texts.ts`

| key | 状态 | 中文 | 类型 | 位置 |
| --- | --- | --- | --- | --- |
| `step-bar.label` | 已走 key | 本步操作 | 名称 | [step-bar-texts.ts:13](../../apps/web/src/lib/step-bar-texts.ts#L13) |
| `step-bar.needVehicle` | 已走 key | 请先选择车型 | 文字 | [step-bar-texts.ts:14](../../apps/web/src/lib/step-bar-texts.ts#L14) |
| `step-bar.quoting` | 已走 key | 正在查询价格，查好后请选择车型 | 文字 | [step-bar-texts.ts:15](../../apps/web/src/lib/step-bar-texts.ts#L15) |
| `step-bar.quoteFailed` | 已走 key | 价格查询失败，请先点「重试」 | 提示 | [step-bar-texts.ts:16](../../apps/web/src/lib/step-bar-texts.ts#L16) |

## Stripe.js 的加载和本站用到的那一小部分类型（stripe-js.ts）

用在：官网（客人预订） · 订单页（查订单、管理订单）；嵌入预订（合作网站上的组件和嵌入页） · 嵌入预订页（合作网站里的预订页）

文件：`apps/web/src/lib/stripe-js.ts`

| key | 状态 | 中文 | 类型 | 位置 |
| --- | --- | --- | --- | --- |
| `stripe-js.659ad8de` | 写死 | Stripe.js 没有加载出来 | 文字 | [stripe-js.ts:67](../../apps/web/src/lib/stripe-js.ts#L67) |

## 时刻、日期的输入整理和「读回来的话」（time-input.ts）

用在：供应商后台 · 企业信息；供应商后台 · 公司；供应商后台 · 商品编辑；供应商后台 · 工单；供应商后台 · 收款账户；供应商后台 · 救援单和扣款；供应商后台 · 订单（列表、详情）；供应商后台 · 账单；供应商后台 · 首页；运营后台 · 人工报价；运营后台 · 供应商（列表、新建、详情）；运营后台 · 取消政策；运营后台 · 商品（只读查看）；运营后台 · 工单详情；运营后台 · 工单（列表、新建）；运营后台 · 异常队列；运营后台 · 待审核；运营后台 · 报价试算；运营后台 · 收款账户审核和银行文件；运营后台 · 救援；运营后台 · 汇率；运营后台 · 渠道；运营后台 · 系统设置（审计日志、系统状态）；运营后台 · 订单（列表、详情）；运营后台 · 财务结算（账单、付款批次）；运营后台 · 账号安全和角色；运营后台 · 赔付表；运营后台 · 首页

文件：`apps/web/src/lib/time-input.ts`

| key | 状态 | 中文 | 类型 | 位置 |
| --- | --- | --- | --- | --- |
| `time-input.4a478b10` | 写死 | {rest} 分钟 | 文字 | [time-input.ts:32](../../apps/web/src/lib/time-input.ts#L32) |
| `time-input.831c767b` | 写死 | {hours} 小时 {rest} 分钟 | 文字 | [time-input.ts:32](../../apps/web/src/lib/time-input.ts#L32) |
| `time-input.e637ea0b` | 写死 | {hours} 小时 | 文字 | [time-input.ts:32](../../apps/web/src/lib/time-input.ts#L32) |
| `time-input.d31ec9ba` | 写死 | 全天 24 小时 | 文字 | [time-input.ts:47](../../apps/web/src/lib/time-input.ts#L47) |
| `time-input.86017af9` | 写死 | 每天 {start}–{end}，共 {…} | 文字 | [time-input.ts:48](../../apps/web/src/lib/time-input.ts#L48) |
| `time-input.33687955` | 写死 | 每天 {start}–次日 {end}，共 {…}{…} | 文字 | [time-input.ts:49](../../apps/web/src/lib/time-input.ts#L49) |
| `time-input.78499a50` | 写死 | （跨午夜） | 文字 | [time-input.ts:49](../../apps/web/src/lib/time-input.ts#L49) |
| `time-input.5925e5c1` | 写死 | = {days} 天 {rest} 小时 | 说明 | [time-input.ts:57](../../apps/web/src/lib/time-input.ts#L57) |
| `time-input.8bc2dc5c` | 写死 | = {days} 天 | 说明 | [time-input.ts:57](../../apps/web/src/lib/time-input.ts#L57) |
| `time-input.a8d238bc` | 写死 | {from} 至 {to} | 文字 | [time-input.ts:62](../../apps/web/src/lib/time-input.ts#L62) |
| `time-input.55469bca` | 写死 | 从 {from} 起 | 文字 | [time-input.ts:63](../../apps/web/src/lib/time-input.ts#L63) |
| `time-input.153587e9` | 写死 | 到 {to} 为止 | 文字 | [time-input.ts:64](../../apps/web/src/lib/time-input.ts#L64) |

## 官网行程报价页 /book/trip（trip-texts.ts）

用在：供应商后台 · Webhook 设置（运营后台的推送记录也在这里）；供应商后台 · 价格规则总览；供应商后台 · 企业信息；供应商后台 · 公司；供应商后台 · 区域列表；供应商后台 · 区域地图（运营后台也用）；供应商后台 · 区域编辑；供应商后台 · 司机和车辆；供应商后台 · 商品列表；供应商后台 · 商品编辑；供应商后台 · 工单；供应商后台 · 收款账户；供应商后台 · 救援单和扣款；供应商后台 · 服务表现；供应商后台 · 订单（列表、详情）；供应商后台 · 账单；供应商后台 · 通知（运营后台的通知中心、通知模板也在这里）；供应商后台 · 首页；司机页 · 司机任务页；官网（客人预订） · 多日行程报价页（/book/trip）；官网（客人预订） · 官网外框（页头、页脚、出错页）；官网（客人预订） · 旧预订地址跳转；官网（客人预订） · 法律文案（特定商取引法に基づく表記、キャンセルポリシー、プライバシーポリシー）；官网（客人预订） · 订单页（查订单、管理订单）；官网（客人预订） · 预订页（/book）；嵌入预订（合作网站上的组件和嵌入页） · 嵌入预订页（合作网站里的预订页）；登录和账号（两个后台共用） · 两步验证；登录和账号（两个后台共用） · 修改密码；登录和账号（两个后台共用） · 找不到页面；登录和账号（两个后台共用） · 登录；登录和账号（两个后台共用） · 设置密码（接受邀请、重设密码）；运营后台 · 主数据 · 地点；运营后台 · 主数据 · 车型组和附加服务；运营后台 · 主数据列表（城市、地点、车型组、附加服务）；运营后台 · 主数据编辑（共用表单）；运营后台 · 人工报价；运营后台 · 供应商（列表、新建、详情）；运营后台 · 共享区域去重；运营后台 · 取消政策；运营后台 · 商品（只读查看）；运营后台 · 处理导入的机场；运营后台 · 官网设置；运营后台 · 嵌入组件；运营后台 · 工单详情；运营后台 · 工单（列表、新建）；运营后台 · 平台员工；运营后台 · 异常队列；运营后台 · 待审核；运营后台 · 报价试算；运营后台 · 收款账户审核和银行文件；运营后台 · 救援；运营后台 · 未覆盖需求；运营后台 · 汇率；运营后台 · 渠道；运营后台 · 系统设置（审计日志、系统状态）；运营后台 · 订单（列表、详情）；运营后台 · 财务结算（账单、付款批次）；运营后台 · 账号安全和角色；运营后台 · 资质审核；运营后台 · 赔付表；运营后台 · 首页

文件：`apps/web/src/lib/trip-texts.ts`

| key | 状态 | 中文 | 类型 | 位置 |
| --- | --- | --- | --- | --- |
| `trip.title` | 已走 key | 多日行程报价 | 标题 | [trip-texts.ts:223](../../apps/web/src/lib/trip-texts.ts#L223) |
| `trip.day` | 已走 key | 第 {n} 天 | 文字 | [trip-texts.ts:224](../../apps/web/src/lib/trip-texts.ts#L224) |
| `trip.addDay` | 已走 key | 加一天 | 文字 | [trip-texts.ts:225](../../apps/web/src/lib/trip-texts.ts#L225) |
| `trip.addStop` | 已走 key | 加一个地点 | 文字 | [trip-texts.ts:226](../../apps/web/src/lib/trip-texts.ts#L226) |
| `trip.quote` | 已走 key | 查看报价 | 文字 | [trip-texts.ts:227](../../apps/web/src/lib/trip-texts.ts#L227) |
| `trip.plan.one_car` | 已走 key | 同一辆车跑完全程 | 文字 | [trip-texts.ts:228](../../apps/web/src/lib/trip-texts.ts#L228) |
| `trip.plan.daily_best` | 已走 key | 每天选最划算的车 | 文字 | [trip-texts.ts:229](../../apps/web/src/lib/trip-texts.ts#L229) |
| `trip.recommended` | 已走 key | 推荐 | 文字 | [trip-texts.ts:230](../../apps/web/src/lib/trip-texts.ts#L230) |
| `trip.unquoted` | 已走 key | 这个方案暂时报不出：{reason} | 文字 | [trip-texts.ts:231](../../apps/web/src/lib/trip-texts.ts#L231) |
| `trip.manual.title` | 已走 key | 这个行程需要客服人工报价 | 标题 | [trip-texts.ts:232](../../apps/web/src/lib/trip-texts.ts#L232) |
| `trip.manual.cta` | 已走 key | 转人工报价 | 文字 | [trip-texts.ts:233](../../apps/web/src/lib/trip-texts.ts#L233) |
| `trip.book` | 已走 key | 预订这个方案 | 文字 | [trip-texts.ts:234](../../apps/web/src/lib/trip-texts.ts#L234) |
| `trip.bookManual` | 已走 key | 提交预订，客服确认 | 文字 | [trip-texts.ts:235](../../apps/web/src/lib/trip-texts.ts#L235) |
| `trip.ai.title` | 已走 key | 一句话描述您的行程 | 标题 | [trip-texts.ts:237](../../apps/web/src/lib/trip-texts.ts#L237) |
| `trip.ai.placeholder` | 已走 key | 例如：11 月 25 日成田接机，先去浅草寺再去新宿酒店，第二天包车 8 小时去日光，第三天送羽田，4 个人 6 件行李 | 输入框占位 | [trip-texts.ts:238](../../apps/web/src/lib/trip-texts.ts#L238) |
| `trip.ai.submit` | 已走 key | 帮我填好 | 按钮 | [trip-texts.ts:239](../../apps/web/src/lib/trip-texts.ts#L239) |
| `trip.ai.working` | 已走 key | 正在整理… | 文字 | [trip-texts.ts:240](../../apps/web/src/lib/trip-texts.ts#L240) |
| `trip.ai.note` | 已走 key | 由 AI 整理，价格由系统按规则计算；请勿填写姓名、电话等个人信息 | 说明 | [trip-texts.ts:241](../../apps/web/src/lib/trip-texts.ts#L241) |
| `trip.ai.replaceConfirm` | 已走 key | 用 AI 整理的结果替换现在填的内容吗？ | 按钮 | [trip-texts.ts:242](../../apps/web/src/lib/trip-texts.ts#L242) |
| `trip.ai.summary` | 已走 key | 已按您的描述填好 {days} 天行程。标黄的地方请补填或确认，然后点「查看报价」 | 说明 | [trip-texts.ts:243](../../apps/web/src/lib/trip-texts.ts#L243) |
| `trip.ai.filled` | 已走 key | AI 填的，可改 | 文字 | [trip-texts.ts:244](../../apps/web/src/lib/trip-texts.ts#L244) |
| `trip.ai.missing` | 已走 key | 请补填 | 文字 | [trip-texts.ts:245](../../apps/web/src/lib/trip-texts.ts#L245) |
| `trip.ai.pickOne` | 已走 key | 找到几个地点，请选一个 | 文字 | [trip-texts.ts:246](../../apps/web/src/lib/trip-texts.ts#L246) |
| `trip.ai.notFound` | 已走 key | 没找到「{name}」，请重新搜索 | 文字 | [trip-texts.ts:247](../../apps/web/src/lib/trip-texts.ts#L247) |
| `trip.ai.vague` | 已走 key | 「{name}」有多家，请搜索选择具体是哪一家 | 文字 | [trip-texts.ts:248](../../apps/web/src/lib/trip-texts.ts#L248) |
| `trip.ai.unused.FLIGHT_NUMBER` | 已走 key | 航班号 {value}：行程报价暂不用航班号，下单时可以填在备注里 | 文字 | [trip-texts.ts:249](../../apps/web/src/lib/trip-texts.ts#L249) |
| `trip.ai.unused.CHARTER_HOURS` | 已走 key | 您说的「包车 {value} 小时」会按实际路线自动选套餐，报价里能看到 | 文字 | [trip-texts.ts:250](../../apps/web/src/lib/trip-texts.ts#L250) |
| `trip.ai.outOfScope` | 已走 key | 行程里有暂时报不了价的部分（{what}），可以转人工报价 | 文字 | [trip-texts.ts:251](../../apps/web/src/lib/trip-texts.ts#L251) |
| `trip.ai.failed` | 已走 key | 暂时无法自动整理，请直接在下面填写 | 提示 | [trip-texts.ts:252](../../apps/web/src/lib/trip-texts.ts#L252) |
| `trip.ai.dailyLimit` | 已走 key | 今天的自动整理次数已满，请直接填写 | 文字 | [trip-texts.ts:253](../../apps/web/src/lib/trip-texts.ts#L253) |
| `trip.ai.notATrip` | 已走 key | 没能识别出行程，请写上日期、地点，或直接在下面填写 | 文字 | [trip-texts.ts:254](../../apps/web/src/lib/trip-texts.ts#L254) |
| `trip.ai.tooLong` | 已走 key | 行程较长，请分段报价或转人工 | 文字 | [trip-texts.ts:255](../../apps/web/src/lib/trip-texts.ts#L255) |
| `trip.ai.label` | 已走 key | 行程描述 | 名称 | [trip-texts.ts:257](../../apps/web/src/lib/trip-texts.ts#L257) |
| `trip.ai.count` | 已走 key | {n} / {max} 字 | 文字 | [trip-texts.ts:258](../../apps/web/src/lib/trip-texts.ts#L258) |
| `trip.ai.tooManyChars` | 已走 key | 最多 {max} 字，请删短一些 | 文字 | [trip-texts.ts:259](../../apps/web/src/lib/trip-texts.ts#L259) |
| `trip.ai.empty` | 已走 key | 请先写一句行程 | 空状态 | [trip-texts.ts:260](../../apps/web/src/lib/trip-texts.ts#L260) |
| `trip.ai.replace` | 已走 key | 替换 | 文字 | [trip-texts.ts:261](../../apps/web/src/lib/trip-texts.ts#L261) |
| `trip.ai.cancel` | 已走 key | 取消 | 按钮 | [trip-texts.ts:262](../../apps/web/src/lib/trip-texts.ts#L262) |
| `trip.ai.rateLimited` | 已走 key | 请稍后再试 | 文字 | [trip-texts.ts:263](../../apps/web/src/lib/trip-texts.ts#L263) |
| `trip.ai.rateLimitedSeconds` | 已走 key | 请 {n} 秒后再试 | 文字 | [trip-texts.ts:264](../../apps/web/src/lib/trip-texts.ts#L264) |
| `trip.ai.rateLimitedMinutes` | 已走 key | 请 {n} 分钟后再试 | 文字 | [trip-texts.ts:265](../../apps/web/src/lib/trip-texts.ts#L265) |
| `trip.ai.summaryMissing` | 已走 key | 请补填 | 说明 | [trip-texts.ts:266](../../apps/web/src/lib/trip-texts.ts#L266) |
| `trip.ai.summaryConfirm` | 已走 key | 请确认 | 按钮 | [trip-texts.ts:267](../../apps/web/src/lib/trip-texts.ts#L267) |
| `trip.ai.summaryUnused` | 已走 key | 没有用上的信息 | 说明 | [trip-texts.ts:268](../../apps/web/src/lib/trip-texts.ts#L268) |
| `trip.ai.summaryOutOfScope` | 已走 key | 不在报价范围 | 说明 | [trip-texts.ts:269](../../apps/web/src/lib/trip-texts.ts#L269) |
| `trip.ai.field.date` | 已走 key | 第 1 天的日期 | 文字 | [trip-texts.ts:270](../../apps/web/src/lib/trip-texts.ts#L270) |
| `trip.ai.field.passengers` | 已走 key | 人数（暂按 {n} 人） | 文字 | [trip-texts.ts:271](../../apps/web/src/lib/trip-texts.ts#L271) |
| `trip.ai.field.luggage` | 已走 key | 行李件数（暂按 {n} 件） | 文字 | [trip-texts.ts:272](../../apps/web/src/lib/trip-texts.ts#L272) |
| `trip.ai.field.time` | 已走 key | 第 {n} 天的上车时间 | 文字 | [trip-texts.ts:273](../../apps/web/src/lib/trip-texts.ts#L273) |
| `trip.ai.field.start` | 已走 key | 第 {n} 天的上车地点 | 文字 | [trip-texts.ts:274](../../apps/web/src/lib/trip-texts.ts#L274) |
| `trip.ai.field.stop` | 已走 key | 第 {n} 天第 {m} 个中间地点 | 文字 | [trip-texts.ts:275](../../apps/web/src/lib/trip-texts.ts#L275) |
| `trip.ai.field.end` | 已走 key | 第 {n} 天的最后下车地点 | 文字 | [trip-texts.ts:276](../../apps/web/src/lib/trip-texts.ts#L276) |
| `trip.ai.field.stay` | 已走 key | 第 {n} 天第 {m} 个中间地点的停留时长 | 文字 | [trip-texts.ts:277](../../apps/web/src/lib/trip-texts.ts#L277) |
| `trip.ai.field.other` | 已走 key | 标黄的地方 | 文字 | [trip-texts.ts:278](../../apps/web/src/lib/trip-texts.ts#L278) |
| `trip.ai.assume.DATE_FROM_RELATIVE` | 已走 key | 第 1 天的日期按 {value}填 | 文字 | [trip-texts.ts:279](../../apps/web/src/lib/trip-texts.ts#L279) |
| `trip.ai.assume.DATE_YEAR_INFERRED` | 已走 key | 第 1 天的日期按 {value}填（没说年份，取今天以后最近的那天） | 文字 | [trip-texts.ts:280](../../apps/web/src/lib/trip-texts.ts#L280) |
| `trip.ai.assume.stay` | 已走 key | 第 {n} 天第 {m} 个中间地点的停留时长没有对应的选项，请自己选 | 文字 | [trip-texts.ts:281](../../apps/web/src/lib/trip-texts.ts#L281) |
| `trip.ai.assume.other` | 已走 key | {field}是推算出来的 | 文字 | [trip-texts.ts:282](../../apps/web/src/lib/trip-texts.ts#L282) |
| `trip.ai.assume.STAY_DEFAULT` | 已走 key | 没说停留多久的地点先按 {value}填了，可改 | 文字 | [trip-texts.ts:283](../../apps/web/src/lib/trip-texts.ts#L283) |
| `trip.ai.assume.STAY_DEFAULT_MIXED` | 已走 key | 没说停留多久的地点先按常见时长填了，可改 | 文字 | [trip-texts.ts:284](../../apps/web/src/lib/trip-texts.ts#L284) |
| `trip.ai.unused.VEHICLE_TYPE` | 已走 key | 指定车型：报价后在方案里选车型 | 文字 | [trip-texts.ts:285](../../apps/web/src/lib/trip-texts.ts#L285) |
| `trip.ai.unused.DRIVER_LANGUAGE` | 已走 key | 司机语言：下单时可以填在备注里 | 文字 | [trip-texts.ts:286](../../apps/web/src/lib/trip-texts.ts#L286) |
| `trip.ai.unused.CHILD_SEAT` | 已走 key | 儿童座椅：报价后在附加服务里选 | 文字 | [trip-texts.ts:287](../../apps/web/src/lib/trip-texts.ts#L287) |
| `trip.ai.unused.OTHER_REQUEST` | 已走 key | 其他要求：下单时可以填在备注里 | 文字 | [trip-texts.ts:288](../../apps/web/src/lib/trip-texts.ts#L288) |
| `trip.ai.unused.other` | 已走 key | 有一些信息报价用不上，下单时可以填在备注里 | 文字 | [trip-texts.ts:289](../../apps/web/src/lib/trip-texts.ts#L289) |
| `trip.ai.scope.BUS` | 已走 key | 大巴 | 文字 | [trip-texts.ts:290](../../apps/web/src/lib/trip-texts.ts#L290) |
| `trip.ai.scope.ACCESSIBLE_VEHICLE` | 已走 key | 无障碍车 | 文字 | [trip-texts.ts:291](../../apps/web/src/lib/trip-texts.ts#L291) |
| `trip.ai.scope.OVERSEAS` | 已走 key | 海外段 | 文字 | [trip-texts.ts:292](../../apps/web/src/lib/trip-texts.ts#L292) |
| `trip.ai.scope.OTHER` | 已走 key | 其他 | 文字 | [trip-texts.ts:293](../../apps/web/src/lib/trip-texts.ts#L293) |
| `trip.documentTitle` | 已走 key | 多日行程报价 · NOZOMI 用车 | 标题 | [trip-texts.ts:295](../../apps/web/src/lib/trip-texts.ts#L295) |
| `trip.intro` | 已走 key | 按天填写每天的用车时间和要去的地点，我们按整个行程给出报价 | 说明 | [trip-texts.ts:296](../../apps/web/src/lib/trip-texts.ts#L296) |
| `trip.stepsLabel` | 已走 key | 行程报价步骤 | 名称 | [trip-texts.ts:297](../../apps/web/src/lib/trip-texts.ts#L297) |
| `trip.step1` | 已走 key | 填写行程 | 文字 | [trip-texts.ts:298](../../apps/web/src/lib/trip-texts.ts#L298) |
| `trip.step2` | 已走 key | 报价结果 | 文字 | [trip-texts.ts:299](../../apps/web/src/lib/trip-texts.ts#L299) |
| `trip.stepCurrent` | 已走 key | 第 {n} 步：{name}（当前） | 文字 | [trip-texts.ts:300](../../apps/web/src/lib/trip-texts.ts#L300) |
| `trip.stepDone` | 已走 key | 第 {n} 步：{name}（已完成，回到这一步） | 文字 | [trip-texts.ts:301](../../apps/web/src/lib/trip-texts.ts#L301) |
| `trip.stepTodo` | 已走 key | 第 {n} 步：{name} | 文字 | [trip-texts.ts:302](../../apps/web/src/lib/trip-texts.ts#L302) |
| `trip.back` | 已走 key | 上一步 | 文字 | [trip-texts.ts:303](../../apps/web/src/lib/trip-texts.ts#L303) |
| `trip.loadingPage` | 已走 key | 正在打开行程报价页 | 文字 | [trip-texts.ts:304](../../apps/web/src/lib/trip-texts.ts#L304) |
| `trip.pageFailed` | 已走 key | 页面没有打开 | 提示 | [trip-texts.ts:305](../../apps/web/src/lib/trip-texts.ts#L305) |
| `trip.retry` | 已走 key | 重试 | 文字 | [trip-texts.ts:306](../../apps/web/src/lib/trip-texts.ts#L306) |
| `trip.notOpenTitle` | 已走 key | 暂未开放预订 | 标题 | [trip-texts.ts:307](../../apps/web/src/lib/trip-texts.ts#L307) |
| `trip.notOpenText` | 已走 key | 官网的在线预订还没有开放，请稍后再来。 | 文字 | [trip-texts.ts:308](../../apps/web/src/lib/trip-texts.ts#L308) |
| `trip.citiesFailed` | 已走 key | 城市列表加载失败，请刷新重试 | 提示 | [trip-texts.ts:309](../../apps/web/src/lib/trip-texts.ts#L309) |
| `trip.noCitiesTitle` | 已走 key | 暂时没有可预订的城市 | 标题 | [trip-texts.ts:310](../../apps/web/src/lib/trip-texts.ts#L310) |
| `trip.noCitiesText` | 已走 key | 现在还没有可以在线预订用车的城市，请稍后再来。 | 文字 | [trip-texts.ts:311](../../apps/web/src/lib/trip-texts.ts#L311) |
| `trip.tripSection` | 已走 key | 您的行程 | 文字 | [trip-texts.ts:312](../../apps/web/src/lib/trip-texts.ts#L312) |
| `trip.date` | 已走 key | 日期（当地） | 文字 | [trip-texts.ts:313](../../apps/web/src/lib/trip-texts.ts#L313) |
| `trip.dateAuto` | 已走 key | 日期：{date}（接着前一天） | 文字 | [trip-texts.ts:314](../../apps/web/src/lib/trip-texts.ts#L314) |
| `trip.time` | 已走 key | 第 {n} 天 上车时间（当地） | 文字 | [trip-texts.ts:315](../../apps/web/src/lib/trip-texts.ts#L315) |
| `trip.timeHint` | 已走 key | 当天第一个地点的出发时间；之后各点的时间按路线自动推算 | 说明 | [trip-texts.ts:316](../../apps/web/src/lib/trip-texts.ts#L316) |
| `trip.idle` | 已走 key | 这天不用车 | 文字 | [trip-texts.ts:317](../../apps/web/src/lib/trip-texts.ts#L317) |
| `trip.idleHint` | 已走 key | 车和司机留在当地，第二天接着用 | 说明 | [trip-texts.ts:318](../../apps/web/src/lib/trip-texts.ts#L318) |
| `trip.start` | 已走 key | 第 {n} 天 上车地点 | 文字 | [trip-texts.ts:319](../../apps/web/src/lib/trip-texts.ts#L319) |
| `trip.stop` | 已走 key | 第 {n} 天 第 {m} 个地点 | 文字 | [trip-texts.ts:320](../../apps/web/src/lib/trip-texts.ts#L320) |
| `trip.end` | 已走 key | 第 {n} 天 最后下车地点 | 文字 | [trip-texts.ts:321](../../apps/web/src/lib/trip-texts.ts#L321) |
| `trip.stay` | 已走 key | 第 {n} 天 第 {m} 个地点 停留时长 | 文字 | [trip-texts.ts:322](../../apps/web/src/lib/trip-texts.ts#L322) |
| `trip.stayPlaceholder` | 已走 key | 请选择停留时长 | 文字 | [trip-texts.ts:323](../../apps/web/src/lib/trip-texts.ts#L323) |
| `trip.stayNone` | 已走 key | 不停留（只路过） | 文字 | [trip-texts.ts:324](../../apps/web/src/lib/trip-texts.ts#L324) |
| `trip.lodging` | 已走 key | 当晚为司机安排住宿 | 文字 | [trip-texts.ts:325](../../apps/web/src/lib/trip-texts.ts#L325) |
| `trip.lodgingHint` | 已走 key | 您为司机提供当晚住宿时勾选，这一晚不收司机住宿费 | 说明 | [trip-texts.ts:326](../../apps/web/src/lib/trip-texts.ts#L326) |
| `trip.removeDay` | 已走 key | 删除第 {n} 天 | 文字 | [trip-texts.ts:327](../../apps/web/src/lib/trip-texts.ts#L327) |
| `trip.removeStop` | 已走 key | 删除第 {n} 天 第 {m} 个地点 | 文字 | [trip-texts.ts:328](../../apps/web/src/lib/trip-texts.ts#L328) |
| `trip.maxDays` | 已走 key | 最多 {max} 天，更长的行程请联系客服 | 文字 | [trip-texts.ts:329](../../apps/web/src/lib/trip-texts.ts#L329) |
| `trip.maxStops` | 已走 key | 每天最多加 {max} 个中间地点，更多请联系客服 | 文字 | [trip-texts.ts:330](../../apps/web/src/lib/trip-texts.ts#L330) |
| `trip.dayRemoved` | 已走 key | 已删除第 {n} 天 | 文字 | [trip-texts.ts:331](../../apps/web/src/lib/trip-texts.ts#L331) |
| `trip.mapTitle` | 已走 key | 行程地图 | 标题 | [trip-texts.ts:332](../../apps/web/src/lib/trip-texts.ts#L332) |
| `trip.mapAlt` | 已走 key | 第 {n} 天路线图：{chain} | 文字 | [trip-texts.ts:333](../../apps/web/src/lib/trip-texts.ts#L333) |
| `trip.mapFigure` | 已走 key | 第 {n} 天路线图 | 文字 | [trip-texts.ts:334](../../apps/web/src/lib/trip-texts.ts#L334) |
| `trip.mapEmpty` | 已走 key | 选好地点后在这里显示每天的路线 | 空状态 | [trip-texts.ts:335](../../apps/web/src/lib/trip-texts.ts#L335) |
| `trip.mapAside` | 已走 key | 每天的路线 | 文字 | [trip-texts.ts:336](../../apps/web/src/lib/trip-texts.ts#L336) |
| `trip.error.date` | 已走 key | 请选择日期 | 文字 | [trip-texts.ts:338](../../apps/web/src/lib/trip-texts.ts#L338) |
| `trip.error.time` | 已走 key | 请填写上车时间 | 文字 | [trip-texts.ts:339](../../apps/web/src/lib/trip-texts.ts#L339) |
| `trip.error.start` | 已走 key | 请选择上车地点 | 文字 | [trip-texts.ts:340](../../apps/web/src/lib/trip-texts.ts#L340) |
| `trip.error.end` | 已走 key | 请选择最后下车地点 | 文字 | [trip-texts.ts:341](../../apps/web/src/lib/trip-texts.ts#L341) |
| `trip.error.stopPlace` | 已走 key | 请选择这个地点 | 文字 | [trip-texts.ts:342](../../apps/web/src/lib/trip-texts.ts#L342) |
| `trip.error.stay` | 已走 key | 请选择停留时长 | 文字 | [trip-texts.ts:343](../../apps/web/src/lib/trip-texts.ts#L343) |
| `trip.error.firstDayIdle` | 已走 key | 第一天要用车 | 文字 | [trip-texts.ts:344](../../apps/web/src/lib/trip-texts.ts#L344) |
| `trip.error.lastDayIdle` | 已走 key | 最后一天要用车 | 文字 | [trip-texts.ts:345](../../apps/web/src/lib/trip-texts.ts#L345) |
| `trip.error.tooManyPlaces` | 已走 key | 整个行程最多 {max} 个不同的地点，请减少一些地点，或联系客服 | 文字 | [trip-texts.ts:346](../../apps/web/src/lib/trip-texts.ts#L346) |
| `trip.error.summary` | 已走 key | 行程还有没填好的地方，请按提示修改 | 说明 | [trip-texts.ts:347](../../apps/web/src/lib/trip-texts.ts#L347) |
| `trip.error.invalid` | 已走 key | 行程里有填写不对的地方，请检查日期、时间和地点 | 提示 | [trip-texts.ts:348](../../apps/web/src/lib/trip-texts.ts#L348) |
| `trip.creating` | 已走 key | 正在保存行程 | 文字 | [trip-texts.ts:350](../../apps/web/src/lib/trip-texts.ts#L350) |
| `trip.quoting` | 已走 key | 正在按整个行程报价，地点多时要多等一会儿 | 文字 | [trip-texts.ts:351](../../apps/web/src/lib/trip-texts.ts#L351) |
| `trip.resultSection` | 已走 key | 报价结果 | 文字 | [trip-texts.ts:352](../../apps/web/src/lib/trip-texts.ts#L352) |
| `trip.total` | 已走 key | 合计 | 文字 | [trip-texts.ts:353](../../apps/web/src/lib/trip-texts.ts#L353) |
| `trip.vehicleGroup` | 已走 key | 车型：{name} | 文字 | [trip-texts.ts:354](../../apps/web/src/lib/trip-texts.ts#L354) |
| `trip.expired` | 已走 key | 报价已过有效期，请重新报价 | 文字 | [trip-texts.ts:355](../../apps/web/src/lib/trip-texts.ts#L355) |
| `trip.requote` | 已走 key | 重新报价 | 文字 | [trip-texts.ts:356](../../apps/web/src/lib/trip-texts.ts#L356) |
| `trip.degraded` | 已走 key | 行程较长，后面几天按整天用车报价，没有再拆开比较 | 文字 | [trip-texts.ts:357](../../apps/web/src/lib/trip-texts.ts#L357) |
| `trip.unquotedTitle` | 已走 key | 报不出的方案 | 标题 | [trip-texts.ts:358](../../apps/web/src/lib/trip-texts.ts#L358) |
| `trip.unquotedDay` | 已走 key | {plan}（第 {n} 天）： | 文字 | [trip-texts.ts:359](../../apps/web/src/lib/trip-texts.ts#L359) |
| `trip.unquotedWhole` | 已走 key | {plan}： | 文字 | [trip-texts.ts:360](../../apps/web/src/lib/trip-texts.ts#L360) |
| `trip.notQuoted` | 已走 key | 这个行程还没有报价 | 文字 | [trip-texts.ts:361](../../apps/web/src/lib/trip-texts.ts#L361) |
| `trip.manual.hint` | 已走 key | 客服会按您填的行程人工报价 | 说明 | [trip-texts.ts:362](../../apps/web/src/lib/trip-texts.ts#L362) |
| `trip.editTrip` | 已走 key | 修改行程 | 文字 | [trip-texts.ts:363](../../apps/web/src/lib/trip-texts.ts#L363) |
| `trip.dayList` | 已走 key | 每天的行程 | 文字 | [trip-texts.ts:364](../../apps/web/src/lib/trip-texts.ts#L364) |
| `trip.announce.plans` | 已走 key | 报价已出来，共 {n} 个方案 | 文字 | [trip-texts.ts:365](../../apps/web/src/lib/trip-texts.ts#L365) |
| `trip.announce.none` | 已走 key | 这次没有报出方案 | 文字 | [trip-texts.ts:366](../../apps/web/src/lib/trip-texts.ts#L366) |
| `trip.dayHeading` | 已走 key | 第 {n} 天 · {date} | 标题 | [trip-texts.ts:367](../../apps/web/src/lib/trip-texts.ts#L367) |
| `trip.segment.airport_pickup` | 已走 key | 接机 | 文字 | [trip-texts.ts:368](../../apps/web/src/lib/trip-texts.ts#L368) |
| `trip.segment.airport_dropoff` | 已走 key | 送机 | 文字 | [trip-texts.ts:369](../../apps/web/src/lib/trip-texts.ts#L369) |
| `trip.segment.p2p` | 已走 key | 点对点用车 | 文字 | [trip-texts.ts:370](../../apps/web/src/lib/trip-texts.ts#L370) |
| `trip.segment.charter` | 已走 key | 包车 | 文字 | [trip-texts.ts:371](../../apps/web/src/lib/trip-texts.ts#L371) |
| `trip.segment.charterHours` | 已走 key | 包车 {hours} 小时 | 文字 | [trip-texts.ts:372](../../apps/web/src/lib/trip-texts.ts#L372) |
| `trip.segment.idle_day` | 已走 key | 不用车（车和司机留在当地） | 文字 | [trip-texts.ts:373](../../apps/web/src/lib/trip-texts.ts#L373) |
| `trip.segmentTime` | 已走 key | {start}–{end} | 文字 | [trip-texts.ts:374](../../apps/web/src/lib/trip-texts.ts#L374) |
| `trip.otherVehicle` | 已走 key | 这一天换了别的车 | 文字 | [trip-texts.ts:375](../../apps/web/src/lib/trip-texts.ts#L375) |
| `trip.planFees` | 已走 key | 其他费用 | 文字 | [trip-texts.ts:376](../../apps/web/src/lib/trip-texts.ts#L376) |
| `trip.warning.SECOND_DRIVER` | 已走 key | 第 {n} 天用车时间较长，已加第二位司机 | 文字 | [trip-texts.ts:377](../../apps/web/src/lib/trip-texts.ts#L377) |
| `trip.warning.SECOND_DRIVERWhole` | 已走 key | 用车时间较长，已加第二位司机 | 文字 | [trip-texts.ts:378](../../apps/web/src/lib/trip-texts.ts#L378) |
| `trip.warning.SEGMENT_OTHER_VEHICLE` | 已走 key | 第 {n} 天换了别的车 | 文字 | [trip-texts.ts:379](../../apps/web/src/lib/trip-texts.ts#L379) |
| `trip.warning.SEGMENT_OTHER_VEHICLEWhole` | 已走 key | 有几天换了别的车 | 文字 | [trip-texts.ts:380](../../apps/web/src/lib/trip-texts.ts#L380) |
| `trip.warning.WORK_HOURS_HARD_LIMIT` | 已走 key | 第 {n} 天用车时间接近上限 | 文字 | [trip-texts.ts:381](../../apps/web/src/lib/trip-texts.ts#L381) |
| `trip.warning.WORK_HOURS_HARD_LIMITWhole` | 已走 key | 用车时间接近上限 | 文字 | [trip-texts.ts:382](../../apps/web/src/lib/trip-texts.ts#L382) |
| `trip.compare` | 已走 key | 两个方案对比 | 文字 | [trip-texts.ts:383](../../apps/web/src/lib/trip-texts.ts#L383) |
| `trip.manual.cardHint` | 已走 key | 留下邮箱或 WhatsApp，客服按整张行程单报价，不用再填行程 | 说明 | [trip-texts.ts:384](../../apps/web/src/lib/trip-texts.ts#L384) |
| `trip.manual.noTrip` | 已走 key | 第一天的行程不完整，无法转人工报价，请返回修改行程 | 文字 | [trip-texts.ts:385](../../apps/web/src/lib/trip-texts.ts#L385) |
| `trip.manual.unnamedPlace` | 已走 key | 地图上选的位置 | 文字 | [trip-texts.ts:386](../../apps/web/src/lib/trip-texts.ts#L386) |
| `trip.dayListOf` | 已走 key | {plan}：每天的行程 | 文字 | [trip-texts.ts:387](../../apps/web/src/lib/trip-texts.ts#L387) |
| `trip.failure.tooComplex` | 已走 key | 这个行程太复杂，暂时无法在线报价。 | 文字 | [trip-texts.ts:389](../../apps/web/src/lib/trip-texts.ts#L389) |
| `trip.failure.notFound` | 已走 key | 这个行程已过期或不存在，请重新填写。 | 文字 | [trip-texts.ts:390](../../apps/web/src/lib/trip-texts.ts#L390) |
| `trip.failure.rateLimited` | 已走 key | 操作太频繁了，请稍后再试。 | 文字 | [trip-texts.ts:391](../../apps/web/src/lib/trip-texts.ts#L391) |
| `trip.failure.rateLimitedSeconds` | 已走 key | 操作太频繁了，请 {n} 秒后再试。 | 文字 | [trip-texts.ts:392](../../apps/web/src/lib/trip-texts.ts#L392) |
| `trip.failure.rateLimitedMinutes` | 已走 key | 操作太频繁了，请 {n} 分钟后再试。 | 文字 | [trip-texts.ts:393](../../apps/web/src/lib/trip-texts.ts#L393) |
| `trip.failure.quote` | 已走 key | 价格查询失败，请重试 | 文字 | [trip-texts.ts:394](../../apps/web/src/lib/trip-texts.ts#L394) |
| `trip.failure.create` | 已走 key | 行程保存失败，请重试 | 文字 | [trip-texts.ts:395](../../apps/web/src/lib/trip-texts.ts#L395) |
| `trip.failure.read` | 已走 key | 行程加载失败，请重试 | 文字 | [trip-texts.ts:396](../../apps/web/src/lib/trip-texts.ts#L396) |
| `trip.action.create` | 已走 key | 保存行程 | 文字 | [trip-texts.ts:397](../../apps/web/src/lib/trip-texts.ts#L397) |
| `trip.action.quote` | 已走 key | 报价 | 文字 | [trip-texts.ts:398](../../apps/web/src/lib/trip-texts.ts#L398) |
| `trip.action.read` | 已走 key | 读取行程 | 文字 | [trip-texts.ts:399](../../apps/web/src/lib/trip-texts.ts#L399) |
| `trip.action.cities` | 已走 key | 读取城市 | 文字 | [trip-texts.ts:400](../../apps/web/src/lib/trip-texts.ts#L400) |
| `trip.action.book` | 已走 key | 打开预订 | 文字 | [trip-texts.ts:401](../../apps/web/src/lib/trip-texts.ts#L401) |
| `trip.book.hint` | 已走 key | 接着填写乘客信息，然后在线付款 | 说明 | [trip-texts.ts:403](../../apps/web/src/lib/trip-texts.ts#L403) |
| `trip.book.busy` | 已走 key | 正在准备预订 | 文字 | [trip-texts.ts:404](../../apps/web/src/lib/trip-texts.ts#L404) |
| `trip.book.failed` | 已走 key | 预订没有打开 | 提示 | [trip-texts.ts:405](../../apps/web/src/lib/trip-texts.ts#L405) |
| `trip.book.priceChanged` | 已走 key | 价格有变化，请重新报价 | 文字 | [trip-texts.ts:406](../../apps/web/src/lib/trip-texts.ts#L406) |
| `trip.book.priceChangedManual` | 已走 key | 价格有变化，请重新报价；也可以转人工报价，由客服按这个方案核对 | 文字 | [trip-texts.ts:407](../../apps/web/src/lib/trip-texts.ts#L407) |
| `trip.book.planGone` | 已走 key | 这个方案已经更新，请重新报价 | 文字 | [trip-texts.ts:408](../../apps/web/src/lib/trip-texts.ts#L408) |
| `trip.book.notSingle` | 已走 key | 这个方案不能直接在线下单，请提交预订，由客服确认 | 文字 | [trip-texts.ts:409](../../apps/web/src/lib/trip-texts.ts#L409) |
| `trip.bookManual.hint` | 已走 key | 留下邮箱或 WhatsApp，客服按这个方案核对后联系您确认价格和预订 | 说明 | [trip-texts.ts:410](../../apps/web/src/lib/trip-texts.ts#L410) |
| `trip.reason.NO_OFFER` | 已走 key | 没有可用的车 | 文字 | [trip-texts.ts:413](../../apps/web/src/lib/trip-texts.ts#L413) |
| `trip.reason.NO_PRODUCT` | 已走 key | 这里暂时没有在线报价 | 文字 | [trip-texts.ts:414](../../apps/web/src/lib/trip-texts.ts#L414) |
| `trip.reason.OUT_OF_SERVICE_AREA` | 已走 key | 有地点不在服务范围内 | 文字 | [trip-texts.ts:415](../../apps/web/src/lib/trip-texts.ts#L415) |
| `trip.reason.ROUTE_UNAVAILABLE` | 已走 key | 路线暂时算不出来 | 文字 | [trip-texts.ts:416](../../apps/web/src/lib/trip-texts.ts#L416) |
| `trip.reason.ONE_CAR_NOT_AVAILABLE` | 已走 key | 没有一辆车能覆盖全部天数 | 文字 | [trip-texts.ts:417](../../apps/web/src/lib/trip-texts.ts#L417) |
| `trip.reason.CROSS_CITY_ONE_CAR` | 已走 key | 行程跨了城市，暂时不能同一辆车跑完 | 文字 | [trip-texts.ts:418](../../apps/web/src/lib/trip-texts.ts#L418) |
| `trip.reason.WORK_HOURS_EXCEEDED` | 已走 key | 用车时间太长，司机工作时间不够 | 文字 | [trip-texts.ts:419](../../apps/web/src/lib/trip-texts.ts#L419) |
| `trip.reason.WORK_HOURS_HARD_LIMIT` | 已走 key | 用车时间太长，请拆成两天或减少地点 | 文字 | [trip-texts.ts:420](../../apps/web/src/lib/trip-texts.ts#L420) |
| `trip.reason.SECOND_DRIVER_PRICE_UNAVAILABLE` | 已走 key | 需要第二位司机，暂时无法在线报价 | 文字 | [trip-texts.ts:421](../../apps/web/src/lib/trip-texts.ts#L421) |
| `trip.reason.LODGING_PRICE_UNAVAILABLE` | 已走 key | 司机住宿费暂时无法在线报价 | 文字 | [trip-texts.ts:422](../../apps/web/src/lib/trip-texts.ts#L422) |
| `trip.reason.IDLE_DAY_PRICE_UNAVAILABLE` | 已走 key | 不用车那天的停驻费暂时无法在线报价 | 文字 | [trip-texts.ts:423](../../apps/web/src/lib/trip-texts.ts#L423) |
| `trip.reason.FEE_PRICE_UNAVAILABLE` | 已走 key | 部分费用暂时无法在线报价 | 文字 | [trip-texts.ts:424](../../apps/web/src/lib/trip-texts.ts#L424) |
| `trip.reason.ITINERARY_TOO_LONG` | 已走 key | 行程太长 | 文字 | [trip-texts.ts:425](../../apps/web/src/lib/trip-texts.ts#L425) |
| `trip.reason.LEAD_TIME_TOO_SHORT` | 已走 key | 离用车时间太近，来不及安排 | 说明 | [trip-texts.ts:426](../../apps/web/src/lib/trip-texts.ts#L426) |
| `trip.reason.SOLD_OUT` | 已走 key | 车已经订满 | 文字 | [trip-texts.ts:427](../../apps/web/src/lib/trip-texts.ts#L427) |
| `trip.reason.CAPACITY_EXCEEDED` | 已走 key | 人数或行李超出了可选车型能坐、能装的范围 | 文字 | [trip-texts.ts:428](../../apps/web/src/lib/trip-texts.ts#L428) |
| `trip.reason.SERVICE_TIME_PASSED` | 已走 key | 用车时间已经过了 | 文字 | [trip-texts.ts:429](../../apps/web/src/lib/trip-texts.ts#L429) |
| `trip.reason.OUTSIDE_SERVICE_TIME` | 已走 key | 用车时间不在服务时间内 | 文字 | [trip-texts.ts:430](../../apps/web/src/lib/trip-texts.ts#L430) |
| `trip.reason.WAYPOINT_NOT_PRICED` | 已走 key | 途经的地点暂时无法在线报价 | 文字 | [trip-texts.ts:431](../../apps/web/src/lib/trip-texts.ts#L431) |
| `trip.reason.ADDON_NOT_OFFERED` | 已走 key | 所选的附加服务暂时不能提供 | 文字 | [trip-texts.ts:432](../../apps/web/src/lib/trip-texts.ts#L432) |
| `trip.reason.other` | 已走 key | 暂时没有合适的车 | 文字 | [trip-texts.ts:433](../../apps/web/src/lib/trip-texts.ts#L433) |

## 把一段文字写进剪贴板（use-copy-text.tsx）

用在：供应商后台 · 区域编辑；供应商后台 · 收款账户；官网（客人预订） · 订单页（查订单、管理订单）；登录和账号（两个后台共用） · 两步验证；登录和账号（两个后台共用） · 修改密码；运营后台 · 系统设置（审计日志、系统状态）；运营后台 · 账号安全和角色

文件：`apps/web/src/lib/use-copy-text.tsx`

| key | 状态 | 中文 | 类型 | 位置 |
| --- | --- | --- | --- | --- |
| `use-copy-text.6b7a7a0e` | 写死 | 已复制 | 提示 | [use-copy-text.tsx:18](../../apps/web/src/lib/use-copy-text.tsx#L18) |
| `use-copy-text.f8b40db0` | 写死 | 没有复制成功 | 标题 | [use-copy-text.tsx:24](../../apps/web/src/lib/use-copy-text.tsx#L24) |
| `use-copy-text.fe6b0da4` | 写死 | 我已经复制好了 | 按钮 | [use-copy-text.tsx:29](../../apps/web/src/lib/use-copy-text.tsx#L29) |
| `use-copy-text.524baa24` | 写死 | 浏览器没有允许自动复制。内容在下面，已经全选好了，请按 Ctrl + C（Mac 上是 ⌘ + C）复制，再粘贴到别处存好。 | 提示 | [use-copy-text.tsx:33](../../apps/web/src/lib/use-copy-text.tsx#L33) |
| `use-copy-text.883ce19f` | 写死 | 要复制的内容 | 表单标签 | [use-copy-text.tsx:38](../../apps/web/src/lib/use-copy-text.tsx#L38) |

## 主题（theme.ts）

用在：供应商后台 · Webhook 设置（运营后台的推送记录也在这里）；供应商后台 · 价格规则总览；供应商后台 · 企业信息；供应商后台 · 公司；供应商后台 · 区域列表；供应商后台 · 区域地图（运营后台也用）；供应商后台 · 区域编辑；供应商后台 · 司机和车辆；供应商后台 · 商品列表；供应商后台 · 商品编辑；供应商后台 · 工单；供应商后台 · 收款账户；供应商后台 · 救援单和扣款；供应商后台 · 服务表现；供应商后台 · 订单（列表、详情）；供应商后台 · 账单；供应商后台 · 通知（运营后台的通知中心、通知模板也在这里）；供应商后台 · 首页；司机页 · 司机任务页；官网（客人预订） · 官网外框（页头、页脚、出错页）；登录和账号（两个后台共用） · 两步验证；登录和账号（两个后台共用） · 修改密码；登录和账号（两个后台共用） · 找不到页面；登录和账号（两个后台共用） · 登录；登录和账号（两个后台共用） · 设置密码（接受邀请、重设密码）；运营后台 · 主数据列表（城市、地点、车型组、附加服务）；运营后台 · 主数据编辑（共用表单）；运营后台 · 人工报价；运营后台 · 供应商（列表、新建、详情）；运营后台 · 共享区域去重；运营后台 · 取消政策；运营后台 · 商品（只读查看）；运营后台 · 处理导入的机场；运营后台 · 官网设置；运营后台 · 嵌入组件；运营后台 · 工单详情；运营后台 · 工单（列表、新建）；运营后台 · 平台员工；运营后台 · 异常队列；运营后台 · 待审核；运营后台 · 报价试算；运营后台 · 收款账户审核和银行文件；运营后台 · 救援；运营后台 · 未覆盖需求；运营后台 · 汇率；运营后台 · 渠道；运营后台 · 系统设置（审计日志、系统状态）；运营后台 · 订单（列表、详情）；运营后台 · 财务结算（账单、付款批次）；运营后台 · 账号安全和角色；运营后台 · 资质审核；运营后台 · 赔付表；运营后台 · 首页

文件：`apps/web/src/theme/theme.ts`

| key | 状态 | 中文 | 类型 | 位置 |
| --- | --- | --- | --- | --- |
| `theme.2772cbce` | 写死 | 跟随系统 | 名称 | [theme.ts:11](../../apps/web/src/theme/theme.ts#L11) |
| `theme.221df0ba` | 写死 | 亮色 | 名称 | [theme.ts:12](../../apps/web/src/theme/theme.ts#L12) |
| `theme.36bf4150` | 写死 | 暗色 | 名称 | [theme.ts:13](../../apps/web/src/theme/theme.ts#L13) |
