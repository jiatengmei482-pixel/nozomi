# 前端公共组件和共用文案（第 1 / 2 份）

由 `pnpm copy:export` 从代码生成，不要手改。本区域共 2323 条：写死 1360 条，已走 key 963 条。列的意思见 [README](README.md)。

本区域分 2 份：第 1 份 · [第 2 份](shared-2.md)

## 页面

- [登录相关接口的客户端（client.ts）](#登录相关接口的客户端clientts)（1 条）
- [账号信息（AccountLoadFailed.tsx）](#账号信息accountloadfailedtsx)（3 条）
- [后台框架（AppShell.tsx）](#后台框架appshelltsx)（37 条）
- [公开数据源的署名（Attribution.tsx）](#公开数据源的署名attributiontsx)（3 条）
- [组合框（Combobox.tsx）](#组合框comboboxtsx)（3 条）
- [表格（DataTable.tsx）](#表格datatabletsx)（12 条）
- [对话框（Dialog.tsx）](#对话框dialogtsx)（1 条）
- [入口卡片（EntryCard.tsx）](#入口卡片entrycardtsx)（1 条）
- [整个页面出错（ErrorBoundary.tsx）](#整个页面出错errorboundarytsx)（3 条）
- [筛选条（FilterBar.tsx）](#筛选条filterbartsx)（6 条）
- [表单里除了普通输入框以外的字段部件（FormFields.tsx）](#表单里除了普通输入框以外的字段部件formfieldstsx)（10 条）
- [两步验证的几块界面（MfaParts.tsx）](#两步验证的几块界面mfapartstsx)（16 条）
- [月历与日期范围选择（MonthGrid.tsx）](#月历与日期范围选择monthgridtsx)（15 条）
- [「写一段说明再提交」的对话框（NoteDialog.tsx）](#写一段说明再提交的对话框notedialogtsx)（4 条）
- [订单详情里的「附加服务」一项（OrderAddons.tsx）](#订单详情里的附加服务一项orderaddonstsx)（4 条）
- [订单详情「行程」卡片里的「用的价格」「计价方式」「公里数」「…（OrderAreaPriceItems.tsx）](#订单详情行程卡片里的用的价格计价方式公里数orderareapriceitemstsx)（5 条）
- [多选面板（PickerPanel.tsx）](#多选面板pickerpaneltsx)（2 条）
- [加载状态与错误状态（States.tsx）](#加载状态与错误状态statestsx)（1 条）
- [状态徽标（StatusBadge.tsx）](#状态徽标statusbadgetsx)（12 条）
- [步骤导航（StepNav.tsx）](#步骤导航stepnavtsx)（2 条）
- [输入框 + 标签 + 帮助说明 + 出错文字（TextField.tsx）](#输入框--标签--帮助说明--出错文字textfieldtsx)（3 条）
- [Toast.tsx](#toasttsx)（1 条）
- [包车行程（TripStops.tsx）](#包车行程tripstopstsx)（2 条）
- [车型标识的 4 项（VehicleLabelFacts.tsx）](#车型标识的-4-项vehiclelabelfactstsx)（1 条）
- [后台外壳（shell-texts.ts）](#后台外壳shell-textsts)（8 条）
- [调价规则的表单模型和读回的话（adjust-form.ts）](#调价规则的表单模型和读回的话adjust-formts)（52 条）
- [金额输入框里的字 → 一个干净的十进制写法（amount-input.ts）](#金额输入框里的字--一个干净的十进制写法amount-inputts)（6 条）
- [区域地图（area-overview.ts）](#区域地图area-overviewts)（16 条）
- [区域的用途（area-roles.ts）](#区域的用途area-rolests)（19 条）
- [包车「区域加价」块的表格模型（area-surcharge.ts）](#包车区域加价块的表格模型area-surchargets)（33 条）
- [收款账户和银行转账文件在页面上的说法（bank-file-display.ts）](#收款账户和银行转账文件在页面上的说法bank-file-displayts)（12 条）
- [账单和付款批次在页面上的说法（billing-display.ts）](#账单和付款批次在页面上的说法billing-displayts)（22 条）
- [预订页（book-display-texts.ts）](#预订页book-display-textsts)（61 条）
- [预订页（book-new.ts）](#预订页book-newts)（1 条）
- [渠道、加价规则、双人复核在页面上的写法（channel-display.ts）](#渠道加价规则双人复核在页面上的写法channel-displayts)（160 条）
- [包车机场开始 / 机场结束套餐的固定文案（charter-airport-copy.ts）](#包车机场开始--机场结束套餐的固定文案charter-airport-copyts)（196 条）
- [包车三层区域的价格页模型（charter-layers.ts）](#包车三层区域的价格页模型charter-layersts)（32 条）
- [供应商后台的界面语言（console-lang.ts）](#供应商后台的界面语言console-langts)（1 条）
- [「复制」没复制成功时的提示（copy-text-texts.ts）](#复制没复制成功时的提示copy-text-textsts)（5 条）
- [派车、司机 H5、Webhook 页面上的显示（dispatch-display.ts）](#派车司机-h5webhook-页面上的显示dispatch-displayts)（45 条）
- [distance.ts](#distancets)（2 条）
- [把一次失败的请求变成给用户看的话（failure.ts）](#把一次失败的请求变成给用户看的话failurets)（5 条）
- [免费等待按航班定（free-wait-display.ts）](#免费等待按航班定free-wait-displayts)（15 条）
- [运营后台「功能区域」（functional-area-texts.ts）](#运营后台功能区域functional-area-textsts)（59 条）
- [汇率页、首页的显示规则（fx-display.ts）](#汇率页首页的显示规则fx-displayts)（35 条）
- [客人在 /book 看到的共用小组件的固定文案（guest-ui-texts.ts）](#客人在-book-看到的共用小组件的固定文案guest-ui-textsts)（19 条）
- [库存日历每一格的话、改一天和批量设置的表单、导入页的文字（inventory-form.ts）](#库存日历每一格的话改一天和批量设置的表单导入页的文字inventory-formts)（74 条）
- [包车行程在预订页上的说法（itinerary-display-texts.ts）](#包车行程在预订页上的说法itinerary-display-textsts)（43 条）
- [包车行程地图和编号（itinerary-texts.ts）](#包车行程地图和编号itinerary-textsts)（54 条）
- [主数据各种值在界面上的写法（master-display.ts）](#主数据各种值在界面上的写法master-displayts)（29 条）
- [两步验证的文案（mfa-display.ts）](#两步验证的文案mfa-displayts)（14 条）
- [供应商账号两步验证（mfa-texts.ts）](#供应商账号两步验证mfa-textsts)（137 条）
- [司机未到的固定补偿（no-show-compensation-texts.ts）](#司机未到的固定补偿no-show-compensation-textsts)（25 条）

## 登录相关接口的客户端（client.ts）

用在：供应商后台 · Webhook 设置（运营后台的推送记录也在这里）；供应商后台 · 价格规则总览；供应商后台 · 企业信息；供应商后台 · 公司；供应商后台 · 区域列表；供应商后台 · 区域地图（运营后台也用）；供应商后台 · 区域编辑；供应商后台 · 司机和车辆；供应商后台 · 商品列表；供应商后台 · 商品编辑；供应商后台 · 工单；供应商后台 · 收款账户；供应商后台 · 救援单和扣款；供应商后台 · 服务表现；供应商后台 · 订单（列表、详情）；供应商后台 · 账单；供应商后台 · 通知（运营后台的通知中心、通知模板也在这里）；供应商后台 · 首页；司机页 · 司机任务页；官网（客人预订） · 多日行程报价页（/book/trip）；官网（客人预订） · 官网外框（页头、页脚、出错页）；官网（客人预订） · 旧预订地址跳转；官网（客人预订） · 法律文案（特定商取引法に基づく表記、キャンセルポリシー、プライバシーポリシー）；官网（客人预订） · 订单页（查订单、管理订单）；官网（客人预订） · 预订页（/book）；嵌入预订（合作网站上的组件和嵌入页） · 嵌入预订页（合作网站里的预订页）；登录和账号（两个后台共用） · 两步验证；登录和账号（两个后台共用） · 修改密码；登录和账号（两个后台共用） · 找不到页面；登录和账号（两个后台共用） · 登录；登录和账号（两个后台共用） · 设置密码（接受邀请、重设密码）；运营后台 · 主数据 · 地点；运营后台 · 主数据 · 城市；运营后台 · 主数据 · 车型组和附加服务；运营后台 · 主数据列表（城市、地点、车型组、附加服务）；运营后台 · 主数据编辑（共用表单）；运营后台 · 人工报价；运营后台 · 供应商（列表、新建、详情）；运营后台 · 共享区域去重；运营后台 · 取消政策；运营后台 · 商品（只读查看）；运营后台 · 处理导入的机场；运营后台 · 官网设置；运营后台 · 嵌入组件；运营后台 · 工单详情；运营后台 · 工单（列表、新建）；运营后台 · 常用线路（列表、新建、详情）；运营后台 · 平台员工；运营后台 · 异常队列；运营后台 · 待审核；运营后台 · 报价试算；运营后台 · 收款账户审核和银行文件；运营后台 · 救援；运营后台 · 未覆盖需求；运营后台 · 汇率；运营后台 · 渠道；运营后台 · 系统设置（审计日志、系统状态）；运营后台 · 订单（列表、详情）；运营后台 · 财务结算（账单、付款批次）；运营后台 · 账号安全和角色；运营后台 · 资质审核；运营后台 · 赔付表；运营后台 · 首页

文件：`apps/web/src/api/client.ts`

| key | 状态 | 中文 | 类型 | 位置 |
| --- | --- | --- | --- | --- |
| `client.0785929c` | 写死 | 网络连接失败 | 文字 | [client.ts:49](../../apps/web/src/api/client.ts#L49) |

## 账号信息（AccountLoadFailed.tsx）

用在：供应商后台 · 商品编辑；运营后台 · 商品（只读查看）；运营后台 · 报价试算；运营后台 · 渠道

文件：`apps/web/src/components/AccountLoadFailed.tsx`

| key | 状态 | 中文 | 类型 | 位置 |
| --- | --- | --- | --- | --- |
| `AccountLoadFailed.ce0341d6` | 写死 | 加载失败 | 文字 | [AccountLoadFailed.tsx:16](../../apps/web/src/components/AccountLoadFailed.tsx#L16) |
| `AccountLoadFailed.d54bfbd2` | 写死 | 请检查网络后重试。 | 文字 | [AccountLoadFailed.tsx:17](../../apps/web/src/components/AccountLoadFailed.tsx#L17) |
| `AccountLoadFailed.04dd86e5` | 写死 | 重试 | 文字 | [AccountLoadFailed.tsx:20](../../apps/web/src/components/AccountLoadFailed.tsx#L20) |

## 后台框架（AppShell.tsx）

用在：供应商后台 · Webhook 设置（运营后台的推送记录也在这里）；供应商后台 · 价格规则总览；供应商后台 · 企业信息；供应商后台 · 公司；供应商后台 · 区域列表；供应商后台 · 区域地图（运营后台也用）；供应商后台 · 区域编辑；供应商后台 · 司机和车辆；供应商后台 · 商品列表；供应商后台 · 商品编辑；供应商后台 · 工单；供应商后台 · 收款账户；供应商后台 · 救援单和扣款；供应商后台 · 服务表现；供应商后台 · 订单（列表、详情）；供应商后台 · 账单；供应商后台 · 通知（运营后台的通知中心、通知模板也在这里）；供应商后台 · 首页；登录和账号（两个后台共用） · 修改密码；登录和账号（两个后台共用） · 找不到页面；运营后台 · 主数据列表（城市、地点、车型组、附加服务）；运营后台 · 主数据编辑（共用表单）；运营后台 · 人工报价；运营后台 · 供应商（列表、新建、详情）；运营后台 · 共享区域去重；运营后台 · 取消政策；运营后台 · 商品（只读查看）；运营后台 · 处理导入的机场；运营后台 · 官网设置；运营后台 · 嵌入组件；运营后台 · 工单详情；运营后台 · 工单（列表、新建）；运营后台 · 常用线路（列表、新建、详情）；运营后台 · 平台员工；运营后台 · 异常队列；运营后台 · 待审核；运营后台 · 报价试算；运营后台 · 收款账户审核和银行文件；运营后台 · 救援；运营后台 · 未覆盖需求；运营后台 · 汇率；运营后台 · 渠道；运营后台 · 系统设置（审计日志、系统状态）；运营后台 · 订单（列表、详情）；运营后台 · 财务结算（账单、付款批次）；运营后台 · 账号安全和角色；运营后台 · 资质审核；运营后台 · 赔付表；运营后台 · 首页

文件：`apps/web/src/components/AppShell.tsx`

| key | 状态 | 中文 | 类型 | 位置 |
| --- | --- | --- | --- | --- |
| `AppShell.7e535b95` | 写死 | 供应商 | 名称 | [AppShell.tsx:66](../../apps/web/src/components/AppShell.tsx#L66) |
| `AppShell.e08e7115` | 写死 | 资质审核 | 名称 | [AppShell.tsx:67](../../apps/web/src/components/AppShell.tsx#L67) |
| `AppShell.a19c6540` | 写死 | 商品 | 名称 | [AppShell.tsx:68](../../apps/web/src/components/AppShell.tsx#L68) |
| `AppShell.8e8916ae` | 写死 | 区域地图 | 名称 | [AppShell.tsx:70](../../apps/web/src/components/AppShell.tsx#L70) |
| `AppShell.bfaf2057` | 写死 | 报价试算 | 名称 | [AppShell.tsx:71](../../apps/web/src/components/AppShell.tsx#L71) |
| `AppShell.e3c8fb0c` | 写死 | 未覆盖需求 | 名称 | [AppShell.tsx:73](../../apps/web/src/components/AppShell.tsx#L73) |
| `AppShell.60719d4e` | 写死 | 渠道 | 名称 | [AppShell.tsx:74](../../apps/web/src/components/AppShell.tsx#L74) |
| `AppShell.67a9995d` | 写死 | 嵌入组件 | 名称 | [AppShell.tsx:76](../../apps/web/src/components/AppShell.tsx#L76) |
| `AppShell.c66927a3` | 写死 | 待审核 | 名称 | [AppShell.tsx:79](../../apps/web/src/components/AppShell.tsx#L79) |
| `AppShell.cfe8dbbc` | 写死 | 订单 | 名称 | [AppShell.tsx:80](../../apps/web/src/components/AppShell.tsx#L80) |
| `AppShell.109af5ce` | 写死 | 异常队列 | 名称 | [AppShell.tsx:82](../../apps/web/src/components/AppShell.tsx#L82) |
| `AppShell.7fa647dc` | 写死 | 工单 | 名称 | [AppShell.tsx:83](../../apps/web/src/components/AppShell.tsx#L83) |
| `AppShell.b53b8857` | 写死 | 人工报价 | 名称 | [AppShell.tsx:85](../../apps/web/src/components/AppShell.tsx#L85) |
| `AppShell.b73611c3` | 写死 | 救援 | 名称 | [AppShell.tsx:87](../../apps/web/src/components/AppShell.tsx#L87) |
| `AppShell.a3db04c5` | 写死 | 取消政策 | 名称 | [AppShell.tsx:89](../../apps/web/src/components/AppShell.tsx#L89) |
| `AppShell.5038b870` | 写死 | 赔付表 | 名称 | [AppShell.tsx:90](../../apps/web/src/components/AppShell.tsx#L90) |
| `AppShell.bd3f682e` | 写死 | 推送记录 | 名称 | [AppShell.tsx:91](../../apps/web/src/components/AppShell.tsx#L91) |
| `AppShell.470c7d40` | 写死 | 通知中心 | 名称 | [AppShell.tsx:94](../../apps/web/src/components/AppShell.tsx#L94) |
| `AppShell.8ed83f31` | 写死 | 通知记录 | 名称 | [AppShell.tsx:94](../../apps/web/src/components/AppShell.tsx#L94) |
| `AppShell.d0db52a4` | 写死 | 通知模板 | 名称 | [AppShell.tsx:94](../../apps/web/src/components/AppShell.tsx#L94) |
| `AppShell.6efe1820` | 写死 | 财务结算 | 名称 | [AppShell.tsx:100](../../apps/web/src/components/AppShell.tsx#L100) |
| `AppShell.d5adca56` | 写死 | 账单 | 名称 | [AppShell.tsx:103](../../apps/web/src/components/AppShell.tsx#L103) |
| `AppShell.51d3ff5c` | 写死 | 付款批次 | 名称 | [AppShell.tsx:104](../../apps/web/src/components/AppShell.tsx#L104) |
| `AppShell.ebe03a25` | 写死 | 收款账户 | 名称 | [AppShell.tsx:105](../../apps/web/src/components/AppShell.tsx#L105) |
| `AppShell.e7957cf6` | 写死 | 主数据 | 名称 | [AppShell.tsx:112](../../apps/web/src/components/AppShell.tsx#L112) |
| `AppShell.1eb300ec` | 写死 | 城市 | 名称 | [AppShell.tsx:115](../../apps/web/src/components/AppShell.tsx#L115) |
| `AppShell.6535f17c` | 写死 | 地点 | 名称 | [AppShell.tsx:116](../../apps/web/src/components/AppShell.tsx#L116) |
| `AppShell.92f52517` | 写死 | 车型组 | 名称 | [AppShell.tsx:117](../../apps/web/src/components/AppShell.tsx#L117) |
| `AppShell.761a98a3` | 写死 | 附加服务 | 名称 | [AppShell.tsx:118](../../apps/web/src/components/AppShell.tsx#L118) |
| `AppShell.b46928ff` | 写死 | 汇率 | 名称 | [AppShell.tsx:119](../../apps/web/src/components/AppShell.tsx#L119) |
| `AppShell.60a29c94` | 写死 | 共享区域 | 名称 | [AppShell.tsx:121](../../apps/web/src/components/AppShell.tsx#L121) |
| `AppShell.e8459459` | 写死 | 平台员工 | 名称 | [AppShell.tsx:130](../../apps/web/src/components/AppShell.tsx#L130) |
| `AppShell.6b18ae98` | 写死 | 角色 | 名称 | [AppShell.tsx:131](../../apps/web/src/components/AppShell.tsx#L131) |
| `AppShell.0af0dd6e` | 写死 | 审计日志 | 名称 | [AppShell.tsx:132](../../apps/web/src/components/AppShell.tsx#L132) |
| `AppShell.45520825` | 写死 | 系统状态 | 名称 | [AppShell.tsx:133](../../apps/web/src/components/AppShell.tsx#L133) |
| `AppShell.c64fdcee` | 写死 | 官网设置 | 名称 | [AppShell.tsx:134](../../apps/web/src/components/AppShell.tsx#L134) |
| `AppShell.2a2b543e` | 写死 | 系统设置 | 名称 | [AppShell.tsx:136](../../apps/web/src/components/AppShell.tsx#L136) |

## 公开数据源的署名（Attribution.tsx）

用在：供应商后台 · 价格规则总览；供应商后台 · 区域列表；供应商后台 · 区域编辑；供应商后台 · 商品列表；供应商后台 · 商品编辑；官网（客人预订） · 官网外框（页头、页脚、出错页）；运营后台 · 主数据列表（城市、地点、车型组、附加服务）；运营后台 · 主数据编辑（共用表单）；运营后台 · 商品（只读查看）；运营后台 · 处理导入的机场；运营后台 · 报价试算；运营后台 · 渠道

文件：`apps/web/src/components/Attribution.tsx`

| key | 状态 | 中文 | 类型 | 位置 |
| --- | --- | --- | --- | --- |
| `Attribution.70663dd4` | 写死 | GeoNames | 链接 | [Attribution.tsx:14](../../apps/web/src/components/Attribution.tsx#L14) |
| `Attribution.adbdeeba` | 写死 | CC BY 4.0 | 链接 | [Attribution.tsx:15](../../apps/web/src/components/Attribution.tsx#L15) |
| `Attribution.7cd7ff21` | 写死 | OurAirports | 链接 | [Attribution.tsx:16](../../apps/web/src/components/Attribution.tsx#L16) |

## 组合框（Combobox.tsx）

用在：供应商后台 · 企业信息；供应商后台 · 公司；供应商后台 · 区域列表；供应商后台 · 区域地图（运营后台也用）；供应商后台 · 区域编辑；供应商后台 · 商品列表；供应商后台 · 商品编辑；供应商后台 · 工单；运营后台 · 主数据 · 地点；运营后台 · 主数据 · 城市；运营后台 · 主数据列表（城市、地点、车型组、附加服务）；运营后台 · 主数据编辑（共用表单）；运营后台 · 人工报价；运营后台 · 供应商（列表、新建、详情）；运营后台 · 共享区域去重；运营后台 · 取消政策；运营后台 · 商品（只读查看）；运营后台 · 处理导入的机场；运营后台 · 工单详情；运营后台 · 工单（列表、新建）；运营后台 · 常用线路（列表、新建、详情）；运营后台 · 异常队列；运营后台 · 待审核；运营后台 · 报价试算；运营后台 · 收款账户审核和银行文件；运营后台 · 未覆盖需求；运营后台 · 汇率；运营后台 · 渠道；运营后台 · 系统设置（审计日志、系统状态）；运营后台 · 订单（列表、详情）；运营后台 · 财务结算（账单、付款批次）；运营后台 · 账号安全和角色；运营后台 · 赔付表；运营后台 · 首页

文件：`apps/web/src/components/Combobox.tsx`

| key | 状态 | 中文 | 类型 | 位置 |
| --- | --- | --- | --- | --- |
| `Combobox.b508d16b` | 写死 | 加载中… | 文字 | [Combobox.tsx:217](../../apps/web/src/components/Combobox.tsx#L217) |
| `Combobox.d779dd45` | 写死 | 加载失败 | 文字 | [Combobox.tsx:218](../../apps/web/src/components/Combobox.tsx#L218) |
| `Combobox.082f7821` | 写死 | 没有匹配的选项 | 文字 | [Combobox.tsx:219](../../apps/web/src/components/Combobox.tsx#L219) |

## 表格（DataTable.tsx）

用在：供应商后台 · Webhook 设置（运营后台的推送记录也在这里）；供应商后台 · 价格规则总览；供应商后台 · 区域列表；供应商后台 · 司机和车辆；供应商后台 · 商品列表；供应商后台 · 工单；供应商后台 · 收款账户；供应商后台 · 订单（列表、详情）；供应商后台 · 账单；供应商后台 · 通知（运营后台的通知中心、通知模板也在这里）；运营后台 · 主数据 · 地点；运营后台 · 主数据列表（城市、地点、车型组、附加服务）；运营后台 · 人工报价；运营后台 · 供应商（列表、新建、详情）；运营后台 · 共享区域去重；运营后台 · 商品（只读查看）；运营后台 · 工单（列表、新建）；运营后台 · 常用线路（列表、新建、详情）；运营后台 · 平台员工；运营后台 · 异常队列；运营后台 · 收款账户审核和银行文件；运营后台 · 未覆盖需求；运营后台 · 汇率；运营后台 · 渠道；运营后台 · 系统设置（审计日志、系统状态）；运营后台 · 订单（列表、详情）；运营后台 · 财务结算（账单、付款批次）；运营后台 · 资质审核

文件：`apps/web/src/components/DataTable.tsx`

| key | 状态 | 中文 | 类型 | 位置 |
| --- | --- | --- | --- | --- |
| `DataTable.96f27506` | 写死 | 加载中 | 文字 | [DataTable.tsx:120](../../apps/web/src/components/DataTable.tsx#L120) |
| `DataTable.d7c78cf3` | 写死 | 加载失败 | 文字 | [DataTable.tsx:125](../../apps/web/src/components/DataTable.tsx#L125) |
| `DataTable.4d23e600` | 写死 | 请检查网络后重试。 | 文字 | [DataTable.tsx:126](../../apps/web/src/components/DataTable.tsx#L126) |
| `DataTable.8fbbfc70` | 写死 | 重试 | 文字 | [DataTable.tsx:129](../../apps/web/src/components/DataTable.tsx#L129) |
| `DataTable.94cf4993` | 写死 | 你没有权限查看这里 | 文字 | [DataTable.tsx:134](../../apps/web/src/components/DataTable.tsx#L134) |
| `DataTable.9a1e7d2c` | 写死 | 需要的话，请联系管理员开通。 | 文字 | [DataTable.tsx:134](../../apps/web/src/components/DataTable.tsx#L134) |
| `DataTable.fa477f23` | 写死 | 分页 | 文字 | [DataTable.tsx:158](../../apps/web/src/components/DataTable.tsx#L158) |
| `DataTable.890a7f35` | 写死 | 共 {…} 条 | 文字 | [DataTable.tsx:160](../../apps/web/src/components/DataTable.tsx#L160) |
| `DataTable.577c936c` | 写死 | 每页 | 文字 | [DataTable.tsx:162](../../apps/web/src/components/DataTable.tsx#L162) |
| `DataTable.c42fdc76` | 写死 | 条 | 文字 | [DataTable.tsx:170](../../apps/web/src/components/DataTable.tsx#L170) |
| `DataTable.d0e36479` | 写死 | 上一页 | 文字 | [DataTable.tsx:175](../../apps/web/src/components/DataTable.tsx#L175) |
| `DataTable.abf879fe` | 写死 | 下一页 | 文字 | [DataTable.tsx:178](../../apps/web/src/components/DataTable.tsx#L178) |

## 对话框（Dialog.tsx）

用在：供应商后台 · Webhook 设置（运营后台的推送记录也在这里）；供应商后台 · 价格规则总览；供应商后台 · 企业信息；供应商后台 · 公司；供应商后台 · 区域列表；供应商后台 · 区域地图（运营后台也用）；供应商后台 · 区域编辑；供应商后台 · 司机和车辆；供应商后台 · 商品列表；供应商后台 · 商品编辑；供应商后台 · 工单；供应商后台 · 收款账户；供应商后台 · 救援单和扣款；供应商后台 · 订单（列表、详情）；供应商后台 · 账单；官网（客人预订） · 订单页（查订单、管理订单）；登录和账号（两个后台共用） · 两步验证；登录和账号（两个后台共用） · 修改密码；运营后台 · 主数据 · 地点；运营后台 · 主数据列表（城市、地点、车型组、附加服务）；运营后台 · 主数据编辑（共用表单）；运营后台 · 人工报价；运营后台 · 供应商（列表、新建、详情）；运营后台 · 共享区域去重；运营后台 · 商品（只读查看）；运营后台 · 处理导入的机场；运营后台 · 嵌入组件；运营后台 · 工单详情；运营后台 · 工单（列表、新建）；运营后台 · 常用线路（列表、新建、详情）；运营后台 · 平台员工；运营后台 · 异常队列；运营后台 · 待审核；运营后台 · 收款账户审核和银行文件；运营后台 · 救援；运营后台 · 未覆盖需求；运营后台 · 汇率；运营后台 · 渠道；运营后台 · 系统设置（审计日志、系统状态）；运营后台 · 订单（列表、详情）；运营后台 · 财务结算（账单、付款批次）；运营后台 · 账号安全和角色

文件：`apps/web/src/components/Dialog.tsx`

| key | 状态 | 中文 | 类型 | 位置 |
| --- | --- | --- | --- | --- |
| `Dialog.fa130520` | 写死 | 关闭 | 文字 | [Dialog.tsx:85](../../apps/web/src/components/Dialog.tsx#L85) |

## 入口卡片（EntryCard.tsx）

用在：供应商后台 · 首页；运营后台 · 首页

文件：`apps/web/src/components/EntryCard.tsx`

| key | 状态 | 中文 | 类型 | 位置 |
| --- | --- | --- | --- | --- |
| `EntryCard.2ecd72dd` | 写死 | 数量没有加载出来 | 文字 | [EntryCard.tsx:65](../../apps/web/src/components/EntryCard.tsx#L65) |

## 整个页面出错（ErrorBoundary.tsx）

文件：`apps/web/src/components/ErrorBoundary.tsx`

| key | 状态 | 中文 | 类型 | 位置 |
| --- | --- | --- | --- | --- |
| `ErrorBoundary.6a679327` | 写死 | 页面出了点问题 | 标题 | [ErrorBoundary.tsx:19](../../apps/web/src/components/ErrorBoundary.tsx#L19) |
| `ErrorBoundary.0b313a9f` | 写死 | 请刷新重试。如果一直这样，请联系管理员。 | 说明 | [ErrorBoundary.tsx:20](../../apps/web/src/components/ErrorBoundary.tsx#L20) |
| `ErrorBoundary.ac27ee6a` | 写死 | 刷新页面 | 按钮 | [ErrorBoundary.tsx:24](../../apps/web/src/components/ErrorBoundary.tsx#L24) |

## 筛选条（FilterBar.tsx）

用在：供应商后台 · 价格规则总览；供应商后台 · 区域列表；供应商后台 · 商品列表；运营后台 · 主数据列表（城市、地点、车型组、附加服务）；运营后台 · 人工报价；运营后台 · 供应商（列表、新建、详情）；运营后台 · 共享区域去重；运营后台 · 商品（只读查看）；运营后台 · 工单（列表、新建）；运营后台 · 常用线路（列表、新建、详情）；运营后台 · 平台员工；运营后台 · 异常队列；运营后台 · 未覆盖需求；运营后台 · 渠道；运营后台 · 订单（列表、详情）；运营后台 · 财务结算（账单、付款批次）

文件：`apps/web/src/components/FilterBar.tsx`

| key | 状态 | 中文 | 类型 | 位置 |
| --- | --- | --- | --- | --- |
| `FilterBar.aa18ec31` | 写死 | 清除搜索 | 文字 | [FilterBar.tsx:85](../../apps/web/src/components/FilterBar.tsx#L85) |
| `FilterBar.4cf5dbd1` | 写死 | 筛选 · {activeCount} | 文字 | [FilterBar.tsx:161](../../apps/web/src/components/FilterBar.tsx#L161) |
| `FilterBar.5f2a4bc4` | 写死 | 筛选 | 文字 | [FilterBar.tsx:161](../../apps/web/src/components/FilterBar.tsx#L161)、172 行 |
| `FilterBar.fe407cd8` | 写死 | 清空筛选 | 文字 | [FilterBar.tsx:167](../../apps/web/src/components/FilterBar.tsx#L167) |
| `FilterBar.be082903` | 写死 | 清空 | 文字 | [FilterBar.tsx:177](../../apps/web/src/components/FilterBar.tsx#L177) |
| `FilterBar.55df5c83` | 写死 | 查看结果 | 文字 | [FilterBar.tsx:180](../../apps/web/src/components/FilterBar.tsx#L180) |

## 表单里除了普通输入框以外的字段部件（FormFields.tsx）

用在：供应商后台 · Webhook 设置（运营后台的推送记录也在这里）；供应商后台 · 价格规则总览；供应商后台 · 企业信息；供应商后台 · 公司；供应商后台 · 区域列表；供应商后台 · 区域地图（运营后台也用）；供应商后台 · 区域编辑；供应商后台 · 司机和车辆；供应商后台 · 商品列表；供应商后台 · 商品编辑；供应商后台 · 工单；供应商后台 · 收款账户；供应商后台 · 订单（列表、详情）；供应商后台 · 账单；供应商后台 · 通知（运营后台的通知中心、通知模板也在这里）；官网（客人预订） · 多日行程报价页（/book/trip）；官网（客人预订） · 订单页（查订单、管理订单）；官网（客人预订） · 预订页（/book）；嵌入预订（合作网站上的组件和嵌入页） · 嵌入预订页（合作网站里的预订页）；运营后台 · 主数据 · 地点；运营后台 · 主数据 · 城市；运营后台 · 主数据 · 车型组和附加服务；运营后台 · 主数据列表（城市、地点、车型组、附加服务）；运营后台 · 人工报价；运营后台 · 供应商（列表、新建、详情）；运营后台 · 共享区域去重；运营后台 · 商品（只读查看）；运营后台 · 处理导入的机场；运营后台 · 嵌入组件；运营后台 · 工单详情；运营后台 · 工单（列表、新建）；运营后台 · 常用线路（列表、新建、详情）；运营后台 · 平台员工；运营后台 · 异常队列；运营后台 · 待审核；运营后台 · 报价试算；运营后台 · 收款账户审核和银行文件；运营后台 · 救援；运营后台 · 未覆盖需求；运营后台 · 汇率；运营后台 · 渠道；运营后台 · 系统设置（审计日志、系统状态）；运营后台 · 订单（列表、详情）；运营后台 · 财务结算（账单、付款批次）；运营后台 · 账号安全和角色；运营后台 · 资质审核

文件：`apps/web/src/components/FormFields.tsx`

| key | 状态 | 中文 | 类型 | 位置 |
| --- | --- | --- | --- | --- |
| `FormFields.a6da98be` | 写死 | 已复制 | 文字 | [FormFields.tsx:289](../../apps/web/src/components/FormFields.tsx#L289) |
| `FormFields.98433987` | 写死 | 编码 {…} | 表单标签 | [FormFields.tsx:325](../../apps/web/src/components/FormFields.tsx#L325) |
| `FormFields.b913bde3` | 写死 | 复制编码 | 名称 | [FormFields.tsx:354](../../apps/web/src/components/FormFields.tsx#L354) |
| `FormFields.d6473f92` | 写死 | 编码创建后不能修改。 | 正文 | [FormFields.tsx:358](../../apps/web/src/components/FormFields.tsx#L358) |
| `FormFields.54fc7b07` | 写死 | 纬度 | 名称 | [FormFields.tsx:388](../../apps/web/src/components/FormFields.tsx#L388)、462 行 |
| `FormFields.d65b4dc5` | 写死 | 经度 | 名称 | [FormFields.tsx:388](../../apps/web/src/components/FormFields.tsx#L388)、463 行 |
| `FormFields.3694193a` | 写死 | 请输入{name} | 文字 | [FormFields.tsx:397](../../apps/web/src/components/FormFields.tsx#L397) |
| `FormFields.82c87c10` | 写死 | {name}要填数字，例如 {…} | 文字 | [FormFields.tsx:398](../../apps/web/src/components/FormFields.tsx#L398) |
| `FormFields.7690ad76` | 写死 | {name}必须在 -{limit} 到 {limit} 之间 | 文字 | [FormFields.tsx:400](../../apps/web/src/components/FormFields.tsx#L400) |
| `FormFields.0d8b6a93` | 写死 | 看起来是经度在前，已自动对调。请核对。 | 文字 | [FormFields.tsx:465](../../apps/web/src/components/FormFields.tsx#L465) |

## 两步验证的几块界面（MfaParts.tsx）

用在：供应商后台 · 收款账户；登录和账号（两个后台共用） · 两步验证；登录和账号（两个后台共用） · 修改密码；运营后台 · 账号安全和角色

文件：`apps/web/src/components/MfaParts.tsx`

| key | 状态 | 中文 | 类型 | 位置 |
| --- | --- | --- | --- | --- |
| `MfaParts.22e05160` | 写死 | 动态码 | 文字 | [MfaParts.tsx:23](../../apps/web/src/components/MfaParts.tsx#L23) |
| `MfaParts.728aa5b4` | 写死 | 打开手机上的验证器 App，输入「NOZOMI 运营后台」这一项现在显示的 6 位数字。 | 文字 | [MfaParts.tsx:35](../../apps/web/src/components/MfaParts.tsx#L35) |
| `MfaParts.235fff1f` | 写死 | 在手机上装一个验证器 App（如 Google Authenticator、Microsoft Authenticator，或你在用的密码管理器）。 | 文字 | [MfaParts.tsx:61](../../apps/web/src/components/MfaParts.tsx#L61) |
| `MfaParts.59a91f15` | 写死 | 用它扫下面的二维码。扫不了的话，选「手动输入」，把下面的密钥输进去。 | 文字 | [MfaParts.tsx:63](../../apps/web/src/components/MfaParts.tsx#L63) |
| `MfaParts.fabca725` | 写死 | 绑定两步验证的二维码 | 文字 | [MfaParts.tsx:65](../../apps/web/src/components/MfaParts.tsx#L65) |
| `MfaParts.61d370ba` | 写死 | 密钥 | 文字 | [MfaParts.tsx:68](../../apps/web/src/components/MfaParts.tsx#L68) |
| `MfaParts.24246ea4` | 写死 | 输入 App 里显示的 6 位数字，完成绑定。 | 文字 | [MfaParts.tsx:72](../../apps/web/src/components/MfaParts.tsx#L72) |
| `MfaParts.9e9c201c` | 写死 | 正在绑定… | 文字 | [MfaParts.tsx:76](../../apps/web/src/components/MfaParts.tsx#L76) |
| `MfaParts.3c3d23e9` | 写死 | 完成绑定 | 文字 | [MfaParts.tsx:77](../../apps/web/src/components/MfaParts.tsx#L77) |
| `MfaParts.b072191b` | 写死 | 这些恢复码只显示这一次。 | 文字 | [MfaParts.tsx:104](../../apps/web/src/components/MfaParts.tsx#L104) |
| `MfaParts.b7c407c6` | 写死 | 手机丢了或验证器打不开时，登录时可以用其中一个代替动态码，每个只能用一次。请现在就存在只有你自己能打开的地方。 | 文字 | [MfaParts.tsx:105](../../apps/web/src/components/MfaParts.tsx#L105) |
| `MfaParts.e42a6660` | 写死 | 恢复码 | 文字 | [MfaParts.tsx:107](../../apps/web/src/components/MfaParts.tsx#L107) |
| `MfaParts.f884ebbe` | 写死 | 复制 | 文字 | [MfaParts.tsx:116](../../apps/web/src/components/MfaParts.tsx#L116) |
| `MfaParts.d3440557` | 写死 | 存成文件 | 文字 | [MfaParts.tsx:119](../../apps/web/src/components/MfaParts.tsx#L119) |
| `MfaParts.f5a2d882` | 写死 | 我已经把恢复码存好了 | 文字 | [MfaParts.tsx:124](../../apps/web/src/components/MfaParts.tsx#L124) |
| `MfaParts.f5ccbc17` | 写死 | 继续 | 文字 | [MfaParts.tsx:128](../../apps/web/src/components/MfaParts.tsx#L128) |

## 月历与日期范围选择（MonthGrid.tsx）

用在：供应商后台 · 商品编辑；运营后台 · 商品（只读查看）

文件：`apps/web/src/components/MonthGrid.tsx`

| key | 状态 | 中文 | 类型 | 位置 |
| --- | --- | --- | --- | --- |
| `MonthGrid.6a48e10b` | 写死 | {…} 月 {…} 日 | 标题 | [MonthGrid.tsx:194](../../apps/web/src/components/MonthGrid.tsx#L194) |
| `MonthGrid.eab138f6` | 写死 | {…} 月 {…} 日 – {…} 日 | 标题 | [MonthGrid.tsx:194](../../apps/web/src/components/MonthGrid.tsx#L194) |
| `MonthGrid.4282ea0b` | 写死 | 终点 | 文字 | [MonthGrid.tsx:206](../../apps/web/src/components/MonthGrid.tsx#L206) |
| `MonthGrid.9bb32397` | 写死 | 起点 | 文字 | [MonthGrid.tsx:206](../../apps/web/src/components/MonthGrid.tsx#L206) |
| `MonthGrid.c24214de` | 写死 | 今天， | 文字 | [MonthGrid.tsx:206](../../apps/web/src/components/MonthGrid.tsx#L206) |
| `MonthGrid.d02f5e33` | 写死 | ，已选 | 文字 | [MonthGrid.tsx:206](../../apps/web/src/components/MonthGrid.tsx#L206) |
| `MonthGrid.e56c4b93` | 写死 | ，选中的{…} | 文字 | [MonthGrid.tsx:206](../../apps/web/src/components/MonthGrid.tsx#L206) |
| `MonthGrid.7f37c749` | 写死 | 今天 | 正文 | [MonthGrid.tsx:236](../../apps/web/src/components/MonthGrid.tsx#L236) |
| `MonthGrid.1c19d1af` | 写死 | 周四 | 正文 | [MonthGrid.tsx:247](../../apps/web/src/components/MonthGrid.tsx#L247) |
| `MonthGrid.2701e6b7` | 写死 | 周六 | 正文 | [MonthGrid.tsx:247](../../apps/web/src/components/MonthGrid.tsx#L247) |
| `MonthGrid.42910b28` | 写死 | 周二 | 正文 | [MonthGrid.tsx:247](../../apps/web/src/components/MonthGrid.tsx#L247) |
| `MonthGrid.69540dd6` | 写死 | 周三 | 正文 | [MonthGrid.tsx:247](../../apps/web/src/components/MonthGrid.tsx#L247) |
| `MonthGrid.79ba24d4` | 写死 | 周一 | 正文 | [MonthGrid.tsx:247](../../apps/web/src/components/MonthGrid.tsx#L247) |
| `MonthGrid.c6328e7e` | 写死 | 周五 | 正文 | [MonthGrid.tsx:247](../../apps/web/src/components/MonthGrid.tsx#L247) |
| `MonthGrid.dc8fab92` | 写死 | 周日 | 正文 | [MonthGrid.tsx:247](../../apps/web/src/components/MonthGrid.tsx#L247) |

## 「写一段说明再提交」的对话框（NoteDialog.tsx）

用在：供应商后台 · 账单；运营后台 · 共享区域去重；运营后台 · 工单详情；运营后台 · 异常队列；运营后台 · 收款账户审核和银行文件；运营后台 · 财务结算（账单、付款批次）

文件：`apps/web/src/components/NoteDialog.tsx`

| key | 状态 | 中文 | 类型 | 位置 |
| --- | --- | --- | --- | --- |
| `NoteDialog.9a46b134` | 写死 | 请写{label} | 文字 | [NoteDialog.tsx:57](../../apps/web/src/components/NoteDialog.tsx#L57) |
| `NoteDialog.8734a8f6` | 写死 | {…}你写的内容还在。 | 文字 | [NoteDialog.tsx:68](../../apps/web/src/components/NoteDialog.tsx#L68) |
| `NoteDialog.168859b5` | 写死 | 知道了 | 文字 | [NoteDialog.tsx:84](../../apps/web/src/components/NoteDialog.tsx#L84) |
| `NoteDialog.ef4866ff` | 写死 | 取消 | 文字 | [NoteDialog.tsx:84](../../apps/web/src/components/NoteDialog.tsx#L84) |

## 订单详情里的「附加服务」一项（OrderAddons.tsx）

用在：供应商后台 · 订单（列表、详情）；运营后台 · 订单（列表、详情）

文件：`apps/web/src/components/OrderAddons.tsx`

| key | 状态 | 中文 | 类型 | 位置 |
| --- | --- | --- | --- | --- |
| `OrderAddons.88be7db1` | 写死 | 已删除的附加服务 | 文字 | [OrderAddons.tsx:24](../../apps/web/src/components/OrderAddons.tsx#L24) |
| `OrderAddons.be089096` | 写死 | 附加服务 {…} | 文字 | [OrderAddons.tsx:24](../../apps/web/src/components/OrderAddons.tsx#L24) |
| `OrderAddons.84830c42` | 写死 | 附加服务 | 文字 | [OrderAddons.tsx:37](../../apps/web/src/components/OrderAddons.tsx#L37) |
| `OrderAddons.f872a5fd` | 写死 | 正在读取附加服务… | 文字 | [OrderAddons.tsx:38](../../apps/web/src/components/OrderAddons.tsx#L38) |

## 订单详情「行程」卡片里的「用的价格」「计价方式」「公里数」「…（OrderAreaPriceItems.tsx）

用在：供应商后台 · 订单（列表、详情）；运营后台 · 订单（列表、详情）

文件：`apps/web/src/components/OrderAreaPriceItems.tsx`

| key | 状态 | 中文 | 类型 | 位置 |
| --- | --- | --- | --- | --- |
| `OrderAreaPriceItems.2cfe6a12` | 写死 | 用的价格 | 文字 | [OrderAreaPriceItems.tsx:76](../../apps/web/src/components/OrderAreaPriceItems.tsx#L76) |
| `OrderAreaPriceItems.686784e5` | 写死 | 计价方式 | 文字 | [OrderAreaPriceItems.tsx:78](../../apps/web/src/components/OrderAreaPriceItems.tsx#L78) |
| `OrderAreaPriceItems.0a1977a4` | 写死 | 公里数 | 文字 | [OrderAreaPriceItems.tsx:83](../../apps/web/src/components/OrderAreaPriceItems.tsx#L83)、92 行 |
| `OrderAreaPriceItems.e294a9dd` | 写死 | 区域加价 | 文字 | [OrderAreaPriceItems.tsx:100](../../apps/web/src/components/OrderAreaPriceItems.tsx#L100) |
| `OrderAreaPriceItems.001f1d33` | 写死 | 超公里 / 超时 | 文字 | [OrderAreaPriceItems.tsx:105](../../apps/web/src/components/OrderAreaPriceItems.tsx#L105) |

## 多选面板（PickerPanel.tsx）

用在：供应商后台 · 商品编辑；运营后台 · 商品（只读查看）

文件：`apps/web/src/components/PickerPanel.tsx`

| key | 状态 | 中文 | 类型 | 位置 |
| --- | --- | --- | --- | --- |
| `PickerPanel.7c369f31` | 写死 | 没有匹配的选项 | 正文 | [PickerPanel.tsx:72](../../apps/web/src/components/PickerPanel.tsx#L72) |
| `PickerPanel.0853af68` | 写死 | 完成 | 按钮 | [PickerPanel.tsx:97](../../apps/web/src/components/PickerPanel.tsx#L97) |

## 加载状态与错误状态（States.tsx）

用在：供应商后台 · Webhook 设置（运营后台的推送记录也在这里）；供应商后台 · 价格规则总览；供应商后台 · 企业信息；供应商后台 · 公司；供应商后台 · 区域列表；供应商后台 · 区域地图（运营后台也用）；供应商后台 · 区域编辑；供应商后台 · 司机和车辆；供应商后台 · 商品列表；供应商后台 · 商品编辑；供应商后台 · 工单；供应商后台 · 收款账户；供应商后台 · 救援单和扣款；供应商后台 · 服务表现；供应商后台 · 订单（列表、详情）；供应商后台 · 账单；供应商后台 · 通知（运营后台的通知中心、通知模板也在这里）；供应商后台 · 首页；官网（客人预订） · 多日行程报价页（/book/trip）；官网（客人预订） · 官网外框（页头、页脚、出错页）；官网（客人预订） · 法律文案（特定商取引法に基づく表記、キャンセルポリシー、プライバシーポリシー）；官网（客人预订） · 订单页（查订单、管理订单）；官网（客人预订） · 预订页（/book）；嵌入预订（合作网站上的组件和嵌入页） · 嵌入预订页（合作网站里的预订页）；登录和账号（两个后台共用） · 两步验证；登录和账号（两个后台共用） · 修改密码；登录和账号（两个后台共用） · 找不到页面；登录和账号（两个后台共用） · 登录；登录和账号（两个后台共用） · 设置密码（接受邀请、重设密码）；运营后台 · 主数据 · 地点；运营后台 · 主数据列表（城市、地点、车型组、附加服务）；运营后台 · 主数据编辑（共用表单）；运营后台 · 人工报价；运营后台 · 供应商（列表、新建、详情）；运营后台 · 共享区域去重；运营后台 · 取消政策；运营后台 · 商品（只读查看）；运营后台 · 处理导入的机场；运营后台 · 官网设置；运营后台 · 嵌入组件；运营后台 · 工单详情；运营后台 · 工单（列表、新建）；运营后台 · 常用线路（列表、新建、详情）；运营后台 · 平台员工；运营后台 · 异常队列；运营后台 · 待审核；运营后台 · 报价试算；运营后台 · 收款账户审核和银行文件；运营后台 · 救援；运营后台 · 未覆盖需求；运营后台 · 汇率；运营后台 · 渠道；运营后台 · 系统设置（审计日志、系统状态）；运营后台 · 订单（列表、详情）；运营后台 · 财务结算（账单、付款批次）；运营后台 · 账号安全和角色；运营后台 · 资质审核；运营后台 · 赔付表；运营后台 · 首页

文件：`apps/web/src/components/States.tsx`

| key | 状态 | 中文 | 类型 | 位置 |
| --- | --- | --- | --- | --- |
| `States.5ccffd11` | 写死 | 加载中 | 文字 | [States.tsx:15](../../apps/web/src/components/States.tsx#L15) |

## 状态徽标（StatusBadge.tsx）

用在：供应商后台 · Webhook 设置（运营后台的推送记录也在这里）；供应商后台 · 价格规则总览；供应商后台 · 企业信息；供应商后台 · 公司；供应商后台 · 区域列表；供应商后台 · 区域地图（运营后台也用）；供应商后台 · 区域编辑；供应商后台 · 司机和车辆；供应商后台 · 商品列表；供应商后台 · 商品编辑；供应商后台 · 工单；供应商后台 · 收款账户；供应商后台 · 救援单和扣款；供应商后台 · 服务表现；供应商后台 · 订单（列表、详情）；供应商后台 · 账单；供应商后台 · 通知（运营后台的通知中心、通知模板也在这里）；供应商后台 · 首页；司机页 · 司机任务页；官网（客人预订） · 多日行程报价页（/book/trip）；官网（客人预订） · 官网外框（页头、页脚、出错页）；官网（客人预订） · 旧预订地址跳转；官网（客人预订） · 法律文案（特定商取引法に基づく表記、キャンセルポリシー、プライバシーポリシー）；官网（客人预订） · 订单页（查订单、管理订单）；官网（客人预订） · 预订页（/book）；嵌入预订（合作网站上的组件和嵌入页） · 嵌入预订页（合作网站里的预订页）；登录和账号（两个后台共用） · 修改密码；登录和账号（两个后台共用） · 找不到页面；运营后台 · 主数据 · 地点；运营后台 · 主数据 · 城市；运营后台 · 主数据 · 车型组和附加服务；运营后台 · 主数据列表（城市、地点、车型组、附加服务）；运营后台 · 主数据编辑（共用表单）；运营后台 · 人工报价；运营后台 · 供应商（列表、新建、详情）；运营后台 · 共享区域去重；运营后台 · 取消政策；运营后台 · 商品（只读查看）；运营后台 · 处理导入的机场；运营后台 · 官网设置；运营后台 · 嵌入组件；运营后台 · 工单详情；运营后台 · 工单（列表、新建）；运营后台 · 常用线路（列表、新建、详情）；运营后台 · 平台员工；运营后台 · 异常队列；运营后台 · 待审核；运营后台 · 报价试算；运营后台 · 收款账户审核和银行文件；运营后台 · 救援；运营后台 · 未覆盖需求；运营后台 · 汇率；运营后台 · 渠道；运营后台 · 系统设置（审计日志、系统状态）；运营后台 · 订单（列表、详情）；运营后台 · 财务结算（账单、付款批次）；运营后台 · 账号安全和角色；运营后台 · 资质审核；运营后台 · 赔付表；运营后台 · 首页

文件：`apps/web/src/components/StatusBadge.tsx`

| key | 状态 | 中文 | 类型 | 位置 |
| --- | --- | --- | --- | --- |
| `StatusBadge.57f30f43` | 写死 | 申请中 | 名称 | [StatusBadge.tsx:20](../../apps/web/src/components/StatusBadge.tsx#L20) |
| `StatusBadge.f9f52900` | 写死 | 审核中 | 名称 | [StatusBadge.tsx:21](../../apps/web/src/components/StatusBadge.tsx#L21) |
| `StatusBadge.3bd96d52` | 写死 | 已签约 | 名称 | [StatusBadge.tsx:22](../../apps/web/src/components/StatusBadge.tsx#L22) |
| `StatusBadge.d86cab9f` | 写死 | 试运营 | 名称 | [StatusBadge.tsx:23](../../apps/web/src/components/StatusBadge.tsx#L23) |
| `StatusBadge.7541b915` | 写死 | 正常 | 名称 | [StatusBadge.tsx:24](../../apps/web/src/components/StatusBadge.tsx#L24) |
| `StatusBadge.9fcd1b76` | 写死 | 已暂停 | 名称 | [StatusBadge.tsx:25](../../apps/web/src/components/StatusBadge.tsx#L25) |
| `StatusBadge.e86d1303` | 写死 | 已清退 | 名称 | [StatusBadge.tsx:26](../../apps/web/src/components/StatusBadge.tsx#L26) |
| `StatusBadge.5a3411df` | 写死 | 测试 | 名称 | [StatusBadge.tsx:36](../../apps/web/src/components/StatusBadge.tsx#L36) |
| `StatusBadge.9258cebe` | 写死 | 待派车 | 名称 | [StatusBadge.tsx:50](../../apps/web/src/components/StatusBadge.tsx#L50) |
| `StatusBadge.3fe1e24b` | 写死 | 等待投递 | 名称 | [StatusBadge.tsx:114](../../apps/web/src/components/StatusBadge.tsx#L114) |
| `StatusBadge.4eadd8df` | 写死 | 成功 | 名称 | [StatusBadge.tsx:115](../../apps/web/src/components/StatusBadge.tsx#L115) |
| `StatusBadge.93021ede` | 写死 | 失败 | 名称 | [StatusBadge.tsx:116](../../apps/web/src/components/StatusBadge.tsx#L116) |

## 步骤导航（StepNav.tsx）

用在：供应商后台 · 商品编辑；运营后台 · 商品（只读查看）

文件：`apps/web/src/components/StepNav.tsx`

| key | 状态 | 中文 | 类型 | 位置 |
| --- | --- | --- | --- | --- |
| `StepNav.fdaa1174` | 写死 | 第 {number} 步， | 文字 | [StepNav.tsx:52](../../apps/web/src/components/StepNav.tsx#L52) |
| `StepNav.bb3b3b4e` | 写死 | 第 {number} 步，共 {length} 步 · {name}{statusText} | 文字 | [StepNav.tsx:80](../../apps/web/src/components/StepNav.tsx#L80) |

## 输入框 + 标签 + 帮助说明 + 出错文字（TextField.tsx）

用在：供应商后台 · Webhook 设置（运营后台的推送记录也在这里）；供应商后台 · 企业信息；供应商后台 · 公司；供应商后台 · 区域编辑；供应商后台 · 司机和车辆；供应商后台 · 商品编辑；供应商后台 · 工单；供应商后台 · 收款账户；供应商后台 · 救援单和扣款；供应商后台 · 订单（列表、详情）；供应商后台 · 账单；供应商后台 · 通知（运营后台的通知中心、通知模板也在这里）；司机页 · 司机任务页；官网（客人预订） · 多日行程报价页（/book/trip）；官网（客人预订） · 订单页（查订单、管理订单）；官网（客人预订） · 预订页（/book）；嵌入预订（合作网站上的组件和嵌入页） · 嵌入预订页（合作网站里的预订页）；登录和账号（两个后台共用） · 两步验证；登录和账号（两个后台共用） · 修改密码；登录和账号（两个后台共用） · 登录；登录和账号（两个后台共用） · 设置密码（接受邀请、重设密码）；运营后台 · 主数据 · 地点；运营后台 · 主数据 · 车型组和附加服务；运营后台 · 供应商（列表、新建、详情）；运营后台 · 共享区域去重；运营后台 · 取消政策；运营后台 · 商品（只读查看）；运营后台 · 官网设置；运营后台 · 嵌入组件；运营后台 · 工单详情；运营后台 · 工单（列表、新建）；运营后台 · 常用线路（列表、新建、详情）；运营后台 · 异常队列；运营后台 · 待审核；运营后台 · 报价试算；运营后台 · 收款账户审核和银行文件；运营后台 · 救援；运营后台 · 汇率；运营后台 · 渠道；运营后台 · 系统设置（审计日志、系统状态）；运营后台 · 订单（列表、详情）；运营后台 · 财务结算（账单、付款批次）；运营后台 · 账号安全和角色；运营后台 · 赔付表

文件：`apps/web/src/components/TextField.tsx`

| key | 状态 | 中文 | 类型 | 位置 |
| --- | --- | --- | --- | --- |
| `TextField.524a6063` | 写死 | 密码 | 文字 | [TextField.tsx:73](../../apps/web/src/components/TextField.tsx#L73) |
| `TextField.bb381edc` | 写死 | 隐藏{noun} | 文字 | [TextField.tsx:76](../../apps/web/src/components/TextField.tsx#L76) |
| `TextField.d6cbe837` | 写死 | 显示{noun} | 文字 | [TextField.tsx:76](../../apps/web/src/components/TextField.tsx#L76) |

## Toast.tsx

用在：供应商后台 · Webhook 设置（运营后台的推送记录也在这里）；供应商后台 · 价格规则总览；供应商后台 · 企业信息；供应商后台 · 公司；供应商后台 · 区域列表；供应商后台 · 区域地图（运营后台也用）；供应商后台 · 区域编辑；供应商后台 · 司机和车辆；供应商后台 · 商品列表；供应商后台 · 商品编辑；供应商后台 · 工单；供应商后台 · 收款账户；供应商后台 · 救援单和扣款；供应商后台 · 订单（列表、详情）；供应商后台 · 账单；供应商后台 · 通知（运营后台的通知中心、通知模板也在这里）；供应商后台 · 首页；官网（客人预订） · 多日行程报价页（/book/trip）；官网（客人预订） · 订单页（查订单、管理订单）；官网（客人预订） · 预订页（/book）；嵌入预订（合作网站上的组件和嵌入页） · 嵌入预订页（合作网站里的预订页）；登录和账号（两个后台共用） · 两步验证；登录和账号（两个后台共用） · 修改密码；运营后台 · 主数据 · 地点；运营后台 · 主数据 · 城市；运营后台 · 主数据 · 车型组和附加服务；运营后台 · 主数据列表（城市、地点、车型组、附加服务）；运营后台 · 主数据编辑（共用表单）；运营后台 · 人工报价；运营后台 · 供应商（列表、新建、详情）；运营后台 · 共享区域去重；运营后台 · 取消政策；运营后台 · 商品（只读查看）；运营后台 · 处理导入的机场；运营后台 · 官网设置；运营后台 · 嵌入组件；运营后台 · 工单详情；运营后台 · 工单（列表、新建）；运营后台 · 常用线路（列表、新建、详情）；运营后台 · 平台员工；运营后台 · 异常队列；运营后台 · 待审核；运营后台 · 报价试算；运营后台 · 收款账户审核和银行文件；运营后台 · 救援；运营后台 · 未覆盖需求；运营后台 · 汇率；运营后台 · 渠道；运营后台 · 系统设置（审计日志、系统状态）；运营后台 · 订单（列表、详情）；运营后台 · 财务结算（账单、付款批次）；运营后台 · 账号安全和角色；运营后台 · 资质审核；运营后台 · 赔付表

文件：`apps/web/src/components/Toast.tsx`

| key | 状态 | 中文 | 类型 | 位置 |
| --- | --- | --- | --- | --- |
| `Toast.ec4c8907` | 写死 | 关闭提示 | 文字 | [Toast.tsx:61](../../apps/web/src/components/Toast.tsx#L61) |

## 包车行程（TripStops.tsx）

用在：供应商后台 · 订单（列表、详情）；官网（客人预订） · 订单页（查订单、管理订单）；官网（客人预订） · 预订页（/book）；嵌入预订（合作网站上的组件和嵌入页） · 嵌入预订页（合作网站里的预订页）；运营后台 · 订单（列表、详情）

文件：`apps/web/src/components/TripStops.tsx`

| key | 状态 | 中文 | 类型 | 位置 |
| --- | --- | --- | --- | --- |
| `TripStops.73257f8a` | 写死 | 经停点 | 文字 | [TripStops.tsx:73](../../apps/web/src/components/TripStops.tsx#L73) |
| `TripStops.c9f5da04` | 写死 | 包车行程 | 文字 | [TripStops.tsx:75](../../apps/web/src/components/TripStops.tsx#L75) |

## 车型标识的 4 项（VehicleLabelFacts.tsx）

用在：供应商后台 · 订单（列表、详情）；官网（客人预订） · 订单页（查订单、管理订单）；官网（客人预订） · 预订页（/book）；嵌入预订（合作网站上的组件和嵌入页） · 嵌入预订页（合作网站里的预订页）；运营后台 · 主数据 · 车型组和附加服务；运营后台 · 主数据列表（城市、地点、车型组、附加服务）；运营后台 · 订单（列表、详情）

文件：`apps/web/src/components/VehicleLabelFacts.tsx`

| key | 状态 | 中文 | 类型 | 位置 |
| --- | --- | --- | --- | --- |
| `VehicleLabelFacts.e02dbf60` | 写死 | 车型 | 正文 | [VehicleLabelFacts.tsx:85](../../apps/web/src/components/VehicleLabelFacts.tsx#L85) |

## 后台外壳（shell-texts.ts）

用在：供应商后台 · Webhook 设置（运营后台的推送记录也在这里）；供应商后台 · 价格规则总览；供应商后台 · 企业信息；供应商后台 · 公司；供应商后台 · 区域列表；供应商后台 · 区域地图（运营后台也用）；供应商后台 · 区域编辑；供应商后台 · 司机和车辆；供应商后台 · 商品列表；供应商后台 · 商品编辑；供应商后台 · 工单；供应商后台 · 收款账户；供应商后台 · 救援单和扣款；供应商后台 · 服务表现；供应商后台 · 订单（列表、详情）；供应商后台 · 账单；供应商后台 · 通知（运营后台的通知中心、通知模板也在这里）；供应商后台 · 首页；登录和账号（两个后台共用） · 修改密码；登录和账号（两个后台共用） · 找不到页面；运营后台 · 主数据列表（城市、地点、车型组、附加服务）；运营后台 · 主数据编辑（共用表单）；运营后台 · 人工报价；运营后台 · 供应商（列表、新建、详情）；运营后台 · 共享区域去重；运营后台 · 取消政策；运营后台 · 商品（只读查看）；运营后台 · 处理导入的机场；运营后台 · 官网设置；运营后台 · 嵌入组件；运营后台 · 工单详情；运营后台 · 工单（列表、新建）；运营后台 · 常用线路（列表、新建、详情）；运营后台 · 平台员工；运营后台 · 异常队列；运营后台 · 待审核；运营后台 · 报价试算；运营后台 · 收款账户审核和银行文件；运营后台 · 救援；运营后台 · 未覆盖需求；运营后台 · 汇率；运营后台 · 渠道；运营后台 · 系统设置（审计日志、系统状态）；运营后台 · 订单（列表、详情）；运营后台 · 财务结算（账单、付款批次）；运营后台 · 账号安全和角色；运营后台 · 资质审核；运营后台 · 赔付表；运营后台 · 首页

文件：`apps/web/src/components/shell-texts.ts`

| key | 状态 | 中文 | 类型 | 位置 |
| --- | --- | --- | --- | --- |
| `shell.collapseSidebar` | 已走 key | 收起菜单 | 文字 | [shell-texts.ts:8](../../apps/web/src/components/shell-texts.ts#L8) |
| `shell.expandSidebar` | 已走 key | 展开菜单 | 文字 | [shell-texts.ts:9](../../apps/web/src/components/shell-texts.ts#L9) |
| `shell.homeTodo` | 已走 key | 待办 | 文字 | [shell-texts.ts:10](../../apps/web/src/components/shell-texts.ts#L10) |
| `shell.homeTodoStatements` | 已走 key | 账单待确认 | 文字 | [shell-texts.ts:11](../../apps/web/src/components/shell-texts.ts#L11) |
| `shell.collapseSidebar~2` | 已走 key | Collapse menu | 文字 | [shell-texts.ts:18](../../apps/web/src/components/shell-texts.ts#L18) |
| `shell.expandSidebar~2` | 已走 key | Expand menu | 文字 | [shell-texts.ts:19](../../apps/web/src/components/shell-texts.ts#L19) |
| `shell.homeTodo~2` | 已走 key | To-do | 文字 | [shell-texts.ts:20](../../apps/web/src/components/shell-texts.ts#L20) |
| `shell.homeTodoStatements~2` | 已走 key | Statements to confirm | 文字 | [shell-texts.ts:21](../../apps/web/src/components/shell-texts.ts#L21) |

## 调价规则的表单模型和读回的话（adjust-form.ts）

用在：供应商后台 · 企业信息；供应商后台 · 公司；供应商后台 · 商品编辑；供应商后台 · 工单；供应商后台 · 收款账户；供应商后台 · 救援单和扣款；供应商后台 · 订单（列表、详情）；供应商后台 · 账单；供应商后台 · 首页；运营后台 · 人工报价；运营后台 · 供应商（列表、新建、详情）；运营后台 · 取消政策；运营后台 · 商品（只读查看）；运营后台 · 工单详情；运营后台 · 工单（列表、新建）；运营后台 · 异常队列；运营后台 · 待审核；运营后台 · 报价试算；运营后台 · 收款账户审核和银行文件；运营后台 · 救援；运营后台 · 汇率；运营后台 · 渠道；运营后台 · 系统设置（审计日志、系统状态）；运营后台 · 订单（列表、详情）；运营后台 · 财务结算（账单、付款批次）；运营后台 · 账号安全和角色；运营后台 · 赔付表；运营后台 · 首页

文件：`apps/web/src/lib/adjust-form.ts`

| key | 状态 | 中文 | 类型 | 位置 |
| --- | --- | --- | --- | --- |
| `adjust-form.2f16ee82` | 写死 | 周三 | 文字 | [adjust-form.ts:53](../../apps/web/src/lib/adjust-form.ts#L53) |
| `adjust-form.35c65991` | 写死 | 周一 | 文字 | [adjust-form.ts:53](../../apps/web/src/lib/adjust-form.ts#L53) |
| `adjust-form.4e0e49ea` | 写死 | 周五 | 文字 | [adjust-form.ts:53](../../apps/web/src/lib/adjust-form.ts#L53) |
| `adjust-form.c70ef2a7` | 写死 | 周二 | 文字 | [adjust-form.ts:53](../../apps/web/src/lib/adjust-form.ts#L53) |
| `adjust-form.d79d216c` | 写死 | 周四 | 文字 | [adjust-form.ts:53](../../apps/web/src/lib/adjust-form.ts#L53) |
| `adjust-form.e622d1ba` | 写死 | 周六 | 文字 | [adjust-form.ts:53](../../apps/web/src/lib/adjust-form.ts#L53) |
| `adjust-form.ed5d7178` | 写死 | 周日 | 文字 | [adjust-form.ts:53](../../apps/web/src/lib/adjust-form.ts#L53) |
| `adjust-form.7cc312f2` | 写死 | 请填写名称 | 文字 | [adjust-form.ts:123](../../apps/web/src/lib/adjust-form.ts#L123) |
| `adjust-form.2325c0c5` | 写死 | 名称最多 {maxAdjustNameLength} 个字 | 文字 | [adjust-form.ts:124](../../apps/web/src/lib/adjust-form.ts#L124) |
| `adjust-form.00a8111d` | 写死 | 出行日期：这不是一个日期，请按 2026-10-08 的格式填写 | 文字 | [adjust-form.ts:129](../../apps/web/src/lib/adjust-form.ts#L129)、130 行 |
| `adjust-form.c99ca889` | 写死 | 出行日期：结束日期不能早于开始日期 | 文字 | [adjust-form.ts:131](../../apps/web/src/lib/adjust-form.ts#L131) |
| `adjust-form.64c8b64f` | 写死 | 周期：请至少选一天 | 文字 | [adjust-form.ts:133](../../apps/web/src/lib/adjust-form.ts#L133) |
| `adjust-form.2b673e6b` | 写死 | 周期：请至少添加一个日期 | 文字 | [adjust-form.ts:134](../../apps/web/src/lib/adjust-form.ts#L134) |
| `adjust-form.66dcb1e6` | 写死 | 周期：最多 {maxAdjustDates} 个日期 | 文字 | [adjust-form.ts:135](../../apps/web/src/lib/adjust-form.ts#L135) |
| `adjust-form.94ea9797` | 写死 | 周期：请至少选一个国家的节假日 | 文字 | [adjust-form.ts:136](../../apps/web/src/lib/adjust-form.ts#L136) |
| `adjust-form.ef7f4d07` | 写死 | 时段：请填时间，例如 22:00 | 文字 | [adjust-form.ts:142](../../apps/web/src/lib/adjust-form.ts#L142) |
| `adjust-form.64525c22` | 写死 | 时段：请填时间，例如 06:00 | 文字 | [adjust-form.ts:143](../../apps/web/src/lib/adjust-form.ts#L143) |
| `adjust-form.ec7e4659` | 写死 | 时段：开始和结束不能相同。全天都调请选「全天」 | 文字 | [adjust-form.ts:145](../../apps/web/src/lib/adjust-form.ts#L145) |
| `adjust-form.4fd2648d` | 写死 | 区域：请至少选一个区域，或改成「全部区域」 | 文字 | [adjust-form.ts:149](../../apps/web/src/lib/adjust-form.ts#L149) |
| `adjust-form.5f9f2622` | 写死 | 车型组：请至少选一个车型组，或改成「全部车型组」 | 文字 | [adjust-form.ts:150](../../apps/web/src/lib/adjust-form.ts#L150) |
| `adjust-form.1dbea238` | 写死 | 套餐：请至少选一个套餐，或改成「全部套餐」 | 文字 | [adjust-form.ts:151](../../apps/web/src/lib/adjust-form.ts#L151) |
| `adjust-form.f216cd6b` | 写死 | 第 {…} 步 | 文字 | [adjust-form.ts:156](../../apps/web/src/lib/adjust-form.ts#L156) |
| `adjust-form.43035b03` | 写死 | {label}：请填大于 0 的数。不想调，请删掉这一步 | 文字 | [adjust-form.ts:157](../../apps/web/src/lib/adjust-form.ts#L157)、161、168 行 |
| `adjust-form.4a600309` | 写死 | {label}：请填数字，最多两位小数 | 文字 | [adjust-form.ts:160](../../apps/web/src/lib/adjust-form.ts#L160) |
| `adjust-form.a462ebee` | 写死 | {label}：上调最多 {…}% | 文字 | [adjust-form.ts:162](../../apps/web/src/lib/adjust-form.ts#L162) |
| `adjust-form.e478b564` | 写死 | {label}：下调要小于 100% | 文字 | [adjust-form.ts:163](../../apps/web/src/lib/adjust-form.ts#L163) |
| `adjust-form.b45e796a` | 写死 | 怎么调：至少要有一步 | 文字 | [adjust-form.ts:172](../../apps/web/src/lib/adjust-form.ts#L172) |
| `adjust-form.313255ba` | 写死 | 这条规则不符合要求（{…}） | 文字 | [adjust-form.ts:189](../../apps/web/src/lib/adjust-form.ts#L189) |
| `adjust-form.268f2fdd` | 写死 | 下调 | 文字 | [adjust-form.ts:204](../../apps/web/src/lib/adjust-form.ts#L204) |
| `adjust-form.7708ed27` | 写死 | 上调 | 文字 | [adjust-form.ts:204](../../apps/web/src/lib/adjust-form.ts#L204) |
| `adjust-form.44db6b5a` | 写死 | 再 | 文字 | [adjust-form.ts:210](../../apps/web/src/lib/adjust-form.ts#L210) |
| `adjust-form.5dbc693f` | 写死 | {from} 至 {to} | 文字 | [adjust-form.ts:214](../../apps/web/src/lib/adjust-form.ts#L214) |
| `adjust-form.1137832c` | 写死 | {from} 起 | 文字 | [adjust-form.ts:215](../../apps/web/src/lib/adjust-form.ts#L215) |
| `adjust-form.177569ff` | 写死 | 到 {to} 为止 | 文字 | [adjust-form.ts:216](../../apps/web/src/lib/adjust-form.ts#L216) |
| `adjust-form.1ef529f9` | 写死 | 不限日期 | 文字 | [adjust-form.ts:216](../../apps/web/src/lib/adjust-form.ts#L216) |
| `adjust-form.381ab3c7` | 写死 | 每天 | 文字 | [adjust-form.ts:220](../../apps/web/src/lib/adjust-form.ts#L220) |
| `adjust-form.6cfddd79` | 写死 | 每{…} | 文字 | [adjust-form.ts:221](../../apps/web/src/lib/adjust-form.ts#L221) |
| `adjust-form.391ff66c` | 写死 | 指定的 {length} 天 | 文字 | [adjust-form.ts:222](../../apps/web/src/lib/adjust-form.ts#L222) |
| `adjust-form.c4bc5583` | 写死 | 指定日期 {…} | 文字 | [adjust-form.ts:222](../../apps/web/src/lib/adjust-form.ts#L222) |
| `adjust-form.e89d62c2` | 写死 | {…}的节假日 | 文字 | [adjust-form.ts:223](../../apps/web/src/lib/adjust-form.ts#L223) |
| `adjust-form.5d3b2987` | 写死 | 全天 | 文字 | [adjust-form.ts:228](../../apps/web/src/lib/adjust-form.ts#L228) |
| `adjust-form.78ea2a0f` | 写死 | {start}–次日 {end} | 文字 | [adjust-form.ts:231](../../apps/web/src/lib/adjust-form.ts#L231) |
| `adjust-form.252f0294` | 写死 | ，其余 {…} 天同样 | 文字 | [adjust-form.ts:248](../../apps/web/src/lib/adjust-form.ts#L248) |
| `adjust-form.92e6f988` | 写死 | 每个假日 | 文字 | [adjust-form.ts:250](../../apps/web/src/lib/adjust-form.ts#L250) |
| `adjust-form.148b68c0` | 写死 | 已启用 | 文字 | [adjust-form.ts:275](../../apps/web/src/lib/adjust-form.ts#L275) |
| `adjust-form.dca80f16` | 写死 | 已停用 | 文字 | [adjust-form.ts:275](../../apps/web/src/lib/adjust-form.ts#L275) |
| `adjust-form.03318fc6` | 写死 | 适用范围里现在没有价格，这条规则暂时调不到任何东西。 | 文字 | [adjust-form.ts:284](../../apps/web/src/lib/adjust-form.ts#L284) |
| `adjust-form.bb040ba9` | 写死 | 这段出行日期里，适用范围内没有生效的价格。 | 文字 | [adjust-form.ts:289](../../apps/web/src/lib/adjust-form.ts#L289) |
| `adjust-form.80fbbd42` | 写死 | 出行日期里没有{…}，这条规则不会生效。 | 文字 | [adjust-form.ts:294](../../apps/web/src/lib/adjust-form.ts#L294) |
| `adjust-form.86ac5947` | 写死 | {…}等 {length} 个 | 文字 | [adjust-form.ts:301](../../apps/web/src/lib/adjust-form.ts#L301) |
| `adjust-form.d15194d4` | 写死 | {pickup}和{dropoff} | 文字 | [adjust-form.ts:307](../../apps/web/src/lib/adjust-form.ts#L307) |
| `adjust-form.f132c623` | 写死 | 只{…} | 文字 | [adjust-form.ts:307](../../apps/web/src/lib/adjust-form.ts#L307) |

## 金额输入框里的字 → 一个干净的十进制写法（amount-input.ts）

用在：供应商后台 · 价格规则总览；供应商后台 · 企业信息；供应商后台 · 公司；供应商后台 · 区域地图（运营后台也用）；供应商后台 · 区域编辑；供应商后台 · 商品列表；供应商后台 · 商品编辑；供应商后台 · 工单；供应商后台 · 收款账户；供应商后台 · 救援单和扣款；供应商后台 · 订单（列表、详情）；供应商后台 · 账单；供应商后台 · 通知（运营后台的通知中心、通知模板也在这里）；供应商后台 · 首页；司机页 · 司机任务页；官网（客人预订） · 订单页（查订单、管理订单）；嵌入预订（合作网站上的组件和嵌入页） · 嵌入预订页（合作网站里的预订页）；运营后台 · 人工报价；运营后台 · 供应商（列表、新建、详情）；运营后台 · 取消政策；运营后台 · 商品（只读查看）；运营后台 · 嵌入组件；运营后台 · 工单详情；运营后台 · 工单（列表、新建）；运营后台 · 异常队列；运营后台 · 待审核；运营后台 · 报价试算；运营后台 · 收款账户审核和银行文件；运营后台 · 救援；运营后台 · 汇率；运营后台 · 渠道；运营后台 · 系统设置（审计日志、系统状态）；运营后台 · 订单（列表、详情）；运营后台 · 财务结算（账单、付款批次）；运营后台 · 账号安全和角色；运营后台 · 赔付表；运营后台 · 首页

文件：`apps/web/src/lib/amount-input.ts`

| key | 状态 | 中文 | 类型 | 位置 |
| --- | --- | --- | --- | --- |
| `amount-input.0961f29a` | 写死 | 元 | 文字 | [amount-input.ts:16](../../apps/web/src/lib/amount-input.ts#L16) |
| `amount-input.a0e6bba3` | 写死 | 원 | 文字 | [amount-input.ts:16](../../apps/web/src/lib/amount-input.ts#L16) |
| `amount-input.cf7ac0fd` | 写死 | 円 | 文字 | [amount-input.ts:16](../../apps/web/src/lib/amount-input.ts#L16) |
| `amount-input.84581a3b` | 写死 | 逗号的位置不对：千分位的逗号前面不能以 0 开头、后面要正好三位（如 12,500）；小数点请用「.」 | 文字 | [amount-input.ts:56](../../apps/web/src/lib/amount-input.ts#L56) |
| `amount-input.17e0771e` | 写死 | 这一格的币种是 {…}，请不要带别的币种的符号，只填数字 | 文字 | [amount-input.ts:65](../../apps/web/src/lib/amount-input.ts#L65) |
| `amount-input.3890e376` | 写死 | 商品的币种 | 文字 | [amount-input.ts:65](../../apps/web/src/lib/amount-input.ts#L65) |

## 区域地图（area-overview.ts）

用在：供应商后台 · 价格规则总览；供应商后台 · 企业信息；供应商后台 · 公司；供应商后台 · 区域列表；供应商后台 · 区域地图（运营后台也用）；供应商后台 · 区域编辑；供应商后台 · 商品列表；供应商后台 · 商品编辑；供应商后台 · 工单；供应商后台 · 收款账户；供应商后台 · 救援单和扣款；供应商后台 · 订单（列表、详情）；供应商后台 · 账单；供应商后台 · 首页；运营后台 · 人工报价；运营后台 · 供应商（列表、新建、详情）；运营后台 · 取消政策；运营后台 · 商品（只读查看）；运营后台 · 工单详情；运营后台 · 工单（列表、新建）；运营后台 · 异常队列；运营后台 · 待审核；运营后台 · 报价试算；运营后台 · 收款账户审核和银行文件；运营后台 · 救援；运营后台 · 汇率；运营后台 · 渠道；运营后台 · 系统设置（审计日志、系统状态）；运营后台 · 订单（列表、详情）；运营后台 · 财务结算（账单、付款批次）；运营后台 · 账号安全和角色；运营后台 · 赔付表；运营后台 · 首页

文件：`apps/web/src/lib/area-overview.ts`

| key | 状态 | 中文 | 类型 | 位置 |
| --- | --- | --- | --- | --- |
| `area-overview.fc88e57f` | 写死 | 圆 · 半径 {…} 公里 | 说明 | [area-overview.ts:25](../../apps/web/src/lib/area-overview.ts#L25) |
| `area-overview.b665931f` | 写死 | 多边形 · {points} 个点 | 说明 | [area-overview.ts:26](../../apps/web/src/lib/area-overview.ts#L26) |
| `area-overview.67a2c1ed` | 写死 | 营运区 {length} 块 · 禁行区 {length} 块 · 共 {points} 个点 | 说明 | [area-overview.ts:27](../../apps/web/src/lib/area-overview.ts#L27) |
| `area-overview.74d20f1c` | 写死 | 与{shown}等 {length} 个区域重叠 | 文字 | [area-overview.ts:38](../../apps/web/src/lib/area-overview.ts#L38) |
| `area-overview.ad8c0562` | 写死 | 与{shown}重叠 | 文字 | [area-overview.ts:38](../../apps/web/src/lib/area-overview.ts#L38) |
| `area-overview.8c9dddcd` | 写死 | 约 {…} 平方米 | 文字 | [area-overview.ts:44](../../apps/web/src/lib/area-overview.ts#L44) |
| `area-overview.2a74ad9b` | 写死 | 约 {…} 平方公里 | 文字 | [area-overview.ts:46](../../apps/web/src/lib/area-overview.ts#L46) |
| `area-overview.af0b7407` | 写死 | 系统 | 文字 | [area-overview.ts:102](../../apps/web/src/lib/area-overview.ts#L102) |
| `area-overview.4e69ef9c` | 写死 | 已删除的账号 | 文字 | [area-overview.ts:103](../../apps/web/src/lib/area-overview.ts#L103) |
| `area-overview.5a302e6c` | 写死 | 营运 | 名称 | [area-overview.ts:122](../../apps/web/src/lib/area-overview.ts#L122) |
| `area-overview.b296cf1d` | 写死 | 禁行 | 名称 | [area-overview.ts:122](../../apps/web/src/lib/area-overview.ts#L122) |
| `area-overview.016ab07c` | 写死 | 区域地图-{…}-{…}-{…}.geojson | 名称 | [area-overview.ts:134](../../apps/web/src/lib/area-overview.ts#L134) |
| `area-overview.21a5723c` | 写死 | 只能导入 .geojson 或 .json 文件。 | 提示 | [area-overview.ts:155](../../apps/web/src/lib/area-overview.ts#L155) |
| `area-overview.5c1d7556` | 写死 | 文件超过 2 MB，读不了。 | 提示 | [area-overview.ts:156](../../apps/web/src/lib/area-overview.ts#L156) |
| `area-overview.b8c9f4ba` | 写死 | 这个文件读不出文字内容。 | 提示 | [area-overview.ts:157](../../apps/web/src/lib/area-overview.ts#L157) |
| `area-overview.0f9a6924` | 写死 | 这个文件里有 {areas} 个区域。一次只能导入一个区域：请在区域地图里只导出一个区域，或把文件拆开。 | 提示 | [area-overview.ts:159](../../apps/web/src/lib/area-overview.ts#L159) |

## 区域的用途（area-roles.ts）

用在：供应商后台 · 区域列表；供应商后台 · 区域地图（运营后台也用）；供应商后台 · 区域编辑；供应商后台 · 商品编辑；运营后台 · 商品（只读查看）

文件：`apps/web/src/lib/area-roles.ts`

| key | 状态 | 中文 | 类型 | 位置 |
| --- | --- | --- | --- | --- |
| `area-roles.0c35ae4b` | 写死 | 只决定这一单能不能接，不带价格。可以画得很大（例如整个服务城市）；商品不勾选它，也不给它填价格。 | 说明 | [area-roles.ts:43](../../apps/web/src/lib/area-roles.ts#L43) |
| `area-roles.1e4fc4aa` | 写死 | 商品勾选后给它填价格或加价。要画在运营区域里面：超出运营区域的那部分不会报价。 | 说明 | [area-roles.ts:44](../../apps/web/src/lib/area-roles.ts#L44) |
| `area-roles.5d834978` | 写死 | 这块地方就是接单范围，也按它定价。只想画一个区域、按一个价时选它（以前画的区域都是这一种）。 | 说明 | [area-roles.ts:45](../../apps/web/src/lib/area-roles.ts#L45) |
| `area-roles.0dbccebe` | 写死 | 可以报价 | 标题 | [area-roles.ts:54](../../apps/web/src/lib/area-roles.ts#L54) |
| `area-roles.1d076167` | 写死 | 能接单的范围，不带价格 | 标题 | [area-roles.ts:54](../../apps/web/src/lib/area-roles.ts#L54) |
| `area-roles.46d730ae` | 写死 | 一个地点要同时在你的某个运营区域里、又在商品勾选的报价区域里，这个商品才报价。没勾选的地方不会被按别处的价格报出去。 | 说明 | [area-roles.ts:63](../../apps/web/src/lib/area-roles.ts#L63) |
| `area-roles.0c9f9582` | 写死 | 另有 {count} 个运营区域没有列出：运营区域只决定能不能接单，不带价格，所以不能给商品勾选。要在那里报价，请画一个报价区域（或把它改成「运营 + 报价」）。 | 文字 | [area-roles.ts:74](../../apps/web/src/lib/area-roles.ts#L74) |
| `area-roles.c7145dec` | 写死 | 这个报价区域有{…}不在任何运营区域里，那部分不会报价 | 文字 | [area-roles.ts:80](../../apps/web/src/lib/area-roles.ts#L80) |
| `area-roles.03c7b89a` | 写死 | 商品 {productCode} | 文字 | [area-roles.ts:150](../../apps/web/src/lib/area-roles.ts#L150) |
| `area-roles.73de2a5b` | 写死 | 一个已上架的商品 | 文字 | [area-roles.ts:150](../../apps/web/src/lib/area-roles.ts#L150) |
| `area-roles.60694713` | 写死 | {product}：报价区域{…}将有{…}不在任何运营区域里 | 文字 | [area-roles.ts:151](../../apps/web/src/lib/area-roles.ts#L151) |
| `area-roles.32c5a5e5` | 写死 | 保存 | 文字 | [area-roles.ts:163](../../apps/web/src/lib/area-roles.ts#L163) |
| `area-roles.bb7a98aa` | 写死 | 停用 | 文字 | [area-roles.ts:163](../../apps/web/src/lib/area-roles.ts#L163) |
| `area-roles.ebff1ff4` | 写死 | 删除 | 文字 | [area-roles.ts:163](../../apps/web/src/lib/area-roles.ts#L163) |
| `area-roles.232f20a8` | 写死 | 现在不能{verb}：已上架的商品会有地方报不出价。 | 标题 | [area-roles.ts:165](../../apps/web/src/lib/area-roles.ts#L165) |
| `area-roles.7e828e68` | 写死 | {verb}之后，下面这些已上架商品勾选的报价区域会有一部分不在任何运营区域里，那部分将报不出价。请先补画（或启用）覆盖它们的运营区域，或先把这些商品下架。 | 文字 | [area-roles.ts:166](../../apps/web/src/lib/area-roles.ts#L166) |
| `area-roles.5206ebb7` | 写死 | 有商品 | 文字 | [area-roles.ts:174](../../apps/web/src/lib/area-roles.ts#L174) |
| `area-roles.658b9226` | 写死 | 有 {count} 个商品 | 文字 | [area-roles.ts:174](../../apps/web/src/lib/area-roles.ts#L174) |
| `area-roles.9c753585` | 写死 | {who}把这个区域当报价区域用着（服务区域、包车区域加价或点对点线路价），不能改成运营区域：运营区域不带价格。请先在这些商品里换掉它，或改选「运营 + 报价」。 | 文字 | [area-roles.ts:175](../../apps/web/src/lib/area-roles.ts#L175) |

## 包车「区域加价」块的表格模型（area-surcharge.ts）

用在：供应商后台 · 商品编辑；运营后台 · 商品（只读查看）

文件：`apps/web/src/lib/area-surcharge.ts`

| key | 状态 | 中文 | 类型 | 位置 |
| --- | --- | --- | --- | --- |
| `area-surcharge.1b549d3b` | 写死 | 上车加价 | 文字 | [area-surcharge.ts:23](../../apps/web/src/lib/area-surcharge.ts#L23) |
| `area-surcharge.df48fd64` | 写死 | 下车加价 | 文字 | [area-surcharge.ts:26](../../apps/web/src/lib/area-surcharge.ts#L26) |
| `area-surcharge.56f436c4` | 写死 | 途经加价 | 文字 | [area-surcharge.ts:29](../../apps/web/src/lib/area-surcharge.ts#L29) |
| `area-surcharge.9a19a116` | 写死 | 请填{name}，不加钱请填 0 | 文字 | [area-surcharge.ts:117](../../apps/web/src/lib/area-surcharge.ts#L117) |
| `area-surcharge.b06ce921` | 写死 | {name}不能是负数 | 文字 | [area-surcharge.ts:118](../../apps/web/src/lib/area-surcharge.ts#L118) |
| `area-surcharge.30389132` | 写死 | {name}请填数字 | 文字 | [area-surcharge.ts:121](../../apps/web/src/lib/area-surcharge.ts#L121) |
| `area-surcharge.18d9ca38` | 写死 | {currency} 最多 {digits} 位小数 | 文字 | [area-surcharge.ts:126](../../apps/web/src/lib/area-surcharge.ts#L126) |
| `area-surcharge.2e616a5d` | 写死 | {name}最多 {…} | 文字 | [area-surcharge.ts:126](../../apps/web/src/lib/area-surcharge.ts#L126)、128 行 |
| `area-surcharge.7ed4b68d` | 写死 | {…}金额不能有小数 | 文字 | [area-surcharge.ts:126](../../apps/web/src/lib/area-surcharge.ts#L126) |
| `area-surcharge.973dc520` | 写死 | 请填开始日期 | 文字 | [area-surcharge.ts:150](../../apps/web/src/lib/area-surcharge.ts#L150) |
| `area-surcharge.93f4e5ce` | 写死 | 这不是一个日期，请按 2026-10-08 的格式填写 | 文字 | [area-surcharge.ts:151](../../apps/web/src/lib/area-surcharge.ts#L151)、152 行 |
| `area-surcharge.01212f99` | 写死 | 结束日期不能早于开始日期 | 文字 | [area-surcharge.ts:153](../../apps/web/src/lib/area-surcharge.ts#L153) |
| `area-surcharge.ef6cf444` | 写死 | 这一行不符合要求（{…}） | 文字 | [area-surcharge.ts:158](../../apps/web/src/lib/area-surcharge.ts#L158) |
| `area-surcharge.84defb3e` | 写死 | {end}在{areaName}时加 {…} | 文字 | [area-surcharge.ts:415](../../apps/web/src/lib/area-surcharge.ts#L415) |
| `area-surcharge.b77d01ca` | 写死 | {end}在{areaName}时不加钱 | 文字 | [area-surcharge.ts:415](../../apps/web/src/lib/area-surcharge.ts#L415) |
| `area-surcharge.38ae49de` | 写死 | 途经景点在{areaName}的单（没设途经加价）不报价 | 文字 | [area-surcharge.ts:416](../../apps/web/src/lib/area-surcharge.ts#L416) |
| `area-surcharge.6d223acd` | 写死 | {…}（几个景点都在这里只加一次；上车或下车已经在{areaName}的不再加） | 文字 | [area-surcharge.ts:416](../../apps/web/src/lib/area-surcharge.ts#L416) |
| `area-surcharge.c02d37ac` | 写死 | 途经景点 | 文字 | [area-surcharge.ts:416](../../apps/web/src/lib/area-surcharge.ts#L416) |
| `area-surcharge.563c52e2` | 写死 | 下车点 | 文字 | [area-surcharge.ts:417](../../apps/web/src/lib/area-surcharge.ts#L417) |
| `area-surcharge.7795a8b1` | 写死 | 上车点 | 文字 | [area-surcharge.ts:417](../../apps/web/src/lib/area-surcharge.ts#L417) |
| `area-surcharge.24c6119c` | 写死 | {validFrom} 至 {validTo} 有效。 | 文字 | [area-surcharge.ts:422](../../apps/web/src/lib/area-surcharge.ts#L422) |
| `area-surcharge.be73a9e7` | 写死 | {validFrom} 起一直有效。 | 文字 | [area-surcharge.ts:422](../../apps/web/src/lib/area-surcharge.ts#L422) |
| `area-surcharge.fe7ddedc` | 写死 | 现在是停用的，不会用来报价。 | 文字 | [area-surcharge.ts:422](../../apps/web/src/lib/area-surcharge.ts#L422) |
| `area-surcharge.0bcaa28b` | 写死 | 将删除 | 文字 | [area-surcharge.ts:428](../../apps/web/src/lib/area-surcharge.ts#L428) |
| `area-surcharge.ba07b26a` | 写死 | 和别的区域加价日期重叠 | 文字 | [area-surcharge.ts:430](../../apps/web/src/lib/area-surcharge.ts#L430) |
| `area-surcharge.641182fc` | 写死 | 新的，未保存 | 文字 | [area-surcharge.ts:431](../../apps/web/src/lib/area-surcharge.ts#L431) |
| `area-surcharge.3f6df6f3` | 写死 | 改过，未保存 | 文字 | [area-surcharge.ts:432](../../apps/web/src/lib/area-surcharge.ts#L432) |
| `area-surcharge.11957c6e` | 写死 | 没填 | 文字 | [area-surcharge.ts:434](../../apps/web/src/lib/area-surcharge.ts#L434) |
| `area-surcharge.e541e49a` | 写死 | 已停用 | 文字 | [area-surcharge.ts:435](../../apps/web/src/lib/area-surcharge.ts#L435) |
| `area-surcharge.69d4900f` | 写死 | 已过期 | 文字 | [area-surcharge.ts:436](../../apps/web/src/lib/area-surcharge.ts#L436) |
| `area-surcharge.875a54e4` | 写死 | {validFrom} 起生效 | 文字 | [area-surcharge.ts:437](../../apps/web/src/lib/area-surcharge.ts#L437) |
| `area-surcharge.0365d415` | 写死 | 生效中，{validTo} 到期 | 文字 | [area-surcharge.ts:438](../../apps/web/src/lib/area-surcharge.ts#L438) |
| `area-surcharge.dec0c3f9` | 写死 | 生效中 | 文字 | [area-surcharge.ts:439](../../apps/web/src/lib/area-surcharge.ts#L439) |

## 收款账户和银行转账文件在页面上的说法（bank-file-display.ts）

用在：供应商后台 · 收款账户；供应商后台 · 账单；运营后台 · 待审核；运营后台 · 收款账户审核和银行文件

文件：`apps/web/src/lib/bank-file-display.ts`

| key | 状态 | 中文 | 类型 | 位置 |
| --- | --- | --- | --- | --- |
| `bank-file-display.e1f05470` | 写死 | 已生成，待下载 | 名称 | [bank-file-display.ts:17](../../apps/web/src/lib/bank-file-display.ts#L17) |
| `bank-file-display.e5f83ba8` | 写死 | 已下载，待回填 | 名称 | [bank-file-display.ts:18](../../apps/web/src/lib/bank-file-display.ts#L18) |
| `bank-file-display.0c1f1a03` | 写死 | 已付款 | 名称 | [bank-file-display.ts:19](../../apps/web/src/lib/bank-file-display.ts#L19) |
| `bank-file-display.d0dc7e9a` | 写死 | 已作废 | 名称 | [bank-file-display.ts:20](../../apps/web/src/lib/bank-file-display.ts#L20) |
| `bank-file-display.d683c941` | 写死 | 待审核 | 名称 | [bank-file-display.ts:24](../../apps/web/src/lib/bank-file-display.ts#L24) |
| `bank-file-display.6fe8ef13` | 写死 | 生效中 | 名称 | [bank-file-display.ts:25](../../apps/web/src/lib/bank-file-display.ts#L25) |
| `bank-file-display.dcf7179e` | 写死 | 已被替换 | 名称 | [bank-file-display.ts:26](../../apps/web/src/lib/bank-file-display.ts#L26) |
| `bank-file-display.b0c41d2e` | 写死 | 已驳回 | 名称 | [bank-file-display.ts:27](../../apps/web/src/lib/bank-file-display.ts#L27) |
| `bank-file-display.d37ac17a` | 写死 | 已撤回 | 名称 | [bank-file-display.ts:28](../../apps/web/src/lib/bank-file-display.ts#L28) |
| `bank-file-display.7c18fe6f` | 写死 | SHA：各付各的（常用） | 文字 | [bank-file-display.ts:40](../../apps/web/src/lib/bank-file-display.ts#L40) |
| `bank-file-display.b39b6db2` | 写死 | OUR：手续费都由平台付 | 文字 | [bank-file-display.ts:41](../../apps/web/src/lib/bank-file-display.ts#L41) |
| `bank-file-display.de1caff6` | 写死 | BEN：手续费都由收款人付 | 文字 | [bank-file-display.ts:42](../../apps/web/src/lib/bank-file-display.ts#L42) |

## 账单和付款批次在页面上的说法（billing-display.ts）

用在：供应商后台 · 收款账户；供应商后台 · 账单；供应商后台 · 首页；运营后台 · 待审核；运营后台 · 收款账户审核和银行文件；运营后台 · 财务结算（账单、付款批次）；运营后台 · 首页

文件：`apps/web/src/lib/billing-display.ts`

| key | 状态 | 中文 | 类型 | 位置 |
| --- | --- | --- | --- | --- |
| `billing-display.dd5df4e8` | 写死 | 收账单中 | 名称 | [billing-display.ts:40](../../apps/web/src/lib/billing-display.ts#L40) |
| `billing-display.c2d880ba` | 写死 | 已锁定，待转账 | 名称 | [billing-display.ts:41](../../apps/web/src/lib/billing-display.ts#L41) |
| `billing-display.f56d1257` | 写死 | 已付款 | 名称 | [billing-display.ts:42](../../apps/web/src/lib/billing-display.ts#L42)、69 行 |
| `billing-display.82d228c7` | 写死 | 出账 | 文字 | [billing-display.ts:61](../../apps/web/src/lib/billing-display.ts#L61) |
| `billing-display.1b611bea` | 写死 | 供应商确认 | 按钮 | [billing-display.ts:62](../../apps/web/src/lib/billing-display.ts#L62) |
| `billing-display.136b28ba` | 写死 | 确认期满，视为确认 | 按钮 | [billing-display.ts:63](../../apps/web/src/lib/billing-display.ts#L63) |
| `billing-display.60990711` | 写死 | 供应商提出异议 | 文字 | [billing-display.ts:64](../../apps/web/src/lib/billing-display.ts#L64) |
| `billing-display.86b3bbdb` | 写死 | 平台答复异议 | 文字 | [billing-display.ts:65](../../apps/web/src/lib/billing-display.ts#L65) |
| `billing-display.fea1cdd1` | 写死 | 作废 | 文字 | [billing-display.ts:66](../../apps/web/src/lib/billing-display.ts#L66) |
| `billing-display.d0643803` | 写死 | 已提交付款复核 | 文字 | [billing-display.ts:67](../../apps/web/src/lib/billing-display.ts#L67) |
| `billing-display.3027dc8d` | 写死 | 付款复核通过 | 文字 | [billing-display.ts:68](../../apps/web/src/lib/billing-display.ts#L68) |
| `billing-display.3f5a4cb3` | 写死 | 系统 | 文字 | [billing-display.ts:72](../../apps/web/src/lib/billing-display.ts#L72) |
| `billing-display.42ae84be` | 写死 | 供应商 | 文字 | [billing-display.ts:72](../../apps/web/src/lib/billing-display.ts#L72) |
| `billing-display.75b5f0b6` | 写死 | 平台 | 文字 | [billing-display.ts:72](../../apps/web/src/lib/billing-display.ts#L72) |
| `billing-display.6d7714a5` | 写死 | 结算价 {…} | 文字 | [billing-display.ts:99](../../apps/web/src/lib/billing-display.ts#L99) |
| `billing-display.a7f170a0` | 写死 | 结算价 {…} × 扣款 {…}{…} | 文字 | [billing-display.ts:101](../../apps/web/src/lib/billing-display.ts#L101) |
| `billing-display.03c3b1de` | 写死 | 事后加收 | 文字 | [billing-display.ts:103](../../apps/web/src/lib/billing-display.ts#L103) |
| `billing-display.eb7a6cc1` | 写死 | ，报的 {…} | 文字 | [billing-display.ts:103](../../apps/web/src/lib/billing-display.ts#L103) |
| `billing-display.9ce5267e` | 写死 | {…}免除{…} | 文字 | [billing-display.ts:107](../../apps/web/src/lib/billing-display.ts#L107) |
| `billing-display.aae2306d` | 写死 | 扣款 | 文字 | [billing-display.ts:107](../../apps/web/src/lib/billing-display.ts#L107) |
| `billing-display.a4512393` | 写死 | 上期账单 {…}（{…}） | 文字 | [billing-display.ts:109](../../apps/web/src/lib/billing-display.ts#L109) |
| `billing-display.a21d29cd` | 写死 | {…} 年 {…} 月 | 文字 | [billing-display.ts:117](../../apps/web/src/lib/billing-display.ts#L117) |

## 预订页（book-display-texts.ts）

用在：供应商后台 · Webhook 设置（运营后台的推送记录也在这里）；供应商后台 · 价格规则总览；供应商后台 · 企业信息；供应商后台 · 公司；供应商后台 · 区域列表；供应商后台 · 区域地图（运营后台也用）；供应商后台 · 区域编辑；供应商后台 · 司机和车辆；供应商后台 · 商品列表；供应商后台 · 商品编辑；供应商后台 · 工单；供应商后台 · 收款账户；供应商后台 · 救援单和扣款；供应商后台 · 服务表现；供应商后台 · 订单（列表、详情）；供应商后台 · 账单；供应商后台 · 通知（运营后台的通知中心、通知模板也在这里）；供应商后台 · 首页；司机页 · 司机任务页；官网（客人预订） · 多日行程报价页（/book/trip）；官网（客人预订） · 官网外框（页头、页脚、出错页）；官网（客人预订） · 旧预订地址跳转；官网（客人预订） · 法律文案（特定商取引法に基づく表記、キャンセルポリシー、プライバシーポリシー）；官网（客人预订） · 订单页（查订单、管理订单）；官网（客人预订） · 预订页（/book）；嵌入预订（合作网站上的组件和嵌入页） · 嵌入预订页（合作网站里的预订页）；登录和账号（两个后台共用） · 修改密码；登录和账号（两个后台共用） · 找不到页面；运营后台 · 主数据 · 车型组和附加服务；运营后台 · 主数据列表（城市、地点、车型组、附加服务）；运营后台 · 主数据编辑（共用表单）；运营后台 · 人工报价；运营后台 · 供应商（列表、新建、详情）；运营后台 · 共享区域去重；运营后台 · 取消政策；运营后台 · 商品（只读查看）；运营后台 · 处理导入的机场；运营后台 · 官网设置；运营后台 · 嵌入组件；运营后台 · 工单详情；运营后台 · 工单（列表、新建）；运营后台 · 常用线路（列表、新建、详情）；运营后台 · 平台员工；运营后台 · 异常队列；运营后台 · 待审核；运营后台 · 报价试算；运营后台 · 收款账户审核和银行文件；运营后台 · 救援；运营后台 · 未覆盖需求；运营后台 · 汇率；运营后台 · 渠道；运营后台 · 系统设置（审计日志、系统状态）；运营后台 · 订单（列表、详情）；运营后台 · 财务结算（账单、付款批次）；运营后台 · 账号安全和角色；运营后台 · 资质审核；运营后台 · 赔付表；运营后台 · 首页

文件：`apps/web/src/lib/book-display-texts.ts`

| key | 状态 | 中文 | 类型 | 位置 |
| --- | --- | --- | --- | --- |
| `book-display.travellers` | 已走 key | {passengers} 人 · {luggage} 件 | 文字 | [book-display-texts.ts:62](../../apps/web/src/lib/book-display-texts.ts#L62) |
| `book-display.tabTransfer` | 已走 key | 区间 | 文字 | [book-display-texts.ts:63](../../apps/web/src/lib/book-display-texts.ts#L63) |
| `book-display.tabCharter` | 已走 key | 包车 | 文字 | [book-display-texts.ts:64](../../apps/web/src/lib/book-display-texts.ts#L64) |
| `book-display.step1` | 已走 key | 行程 | 文字 | [book-display-texts.ts:65](../../apps/web/src/lib/book-display-texts.ts#L65) |
| `book-display.step2` | 已走 key | 车型和价格 | 文字 | [book-display-texts.ts:66](../../apps/web/src/lib/book-display-texts.ts#L66) |
| `book-display.step3` | 已走 key | 乘客信息 | 文字 | [book-display-texts.ts:67](../../apps/web/src/lib/book-display-texts.ts#L67) |
| `book-display.step4` | 已走 key | 核对并付款 | 文字 | [book-display-texts.ts:68](../../apps/web/src/lib/book-display-texts.ts#L68) |
| `book-display.arrivalMinutes` | 已走 key | 已识别为接机：司机按航班落地时间等候，落地后免费等待 {minutes} 分钟 | 文字 | [book-display-texts.ts:69](../../apps/web/src/lib/book-display-texts.ts#L69) |
| `book-display.arrivalRange` | 已走 key | 已识别为接机：司机按航班落地时间等候，落地后免费等待：国际线最长 {international} 分钟、国内线最长 {domestic} 分钟 | 文字 | [book-display-texts.ts:70](../../apps/web/src/lib/book-display-texts.ts#L70) |
| `book-display.arrivalUnlimited` | 已走 key | 已识别为接机：司机按航班落地时间等候，不限时免费等待 | 文字 | [book-display-texts.ts:71](../../apps/web/src/lib/book-display-texts.ts#L71) |
| `book-display.flightInternational` | 已走 key | 国际航班 | 文字 | [book-display-texts.ts:72](../../apps/web/src/lib/book-display-texts.ts#L72) |
| `book-display.flightDomestic` | 已走 key | 国内航班 | 文字 | [book-display-texts.ts:73](../../apps/web/src/lib/book-display-texts.ts#L73) |
| `book-display.pointName` | 已走 key | 地图上选的位置（{lat}, {lng}） | 名称 | [book-display-texts.ts:74](../../apps/web/src/lib/book-display-texts.ts#L74) |
| `book-display.newLeadTime` | 已走 key | 时间太近，请选更晚的时间或联系客服 | 说明 | [book-display-texts.ts:75](../../apps/web/src/lib/book-display-texts.ts#L75) |
| `book-display.newCapacity` | 已走 key | 人数或行李超过所有车型，可以分两辆车预订或联系客服 | 文字 | [book-display-texts.ts:76](../../apps/web/src/lib/book-display-texts.ts#L76) |
| `book-display.newNoOnline` | 已走 key | 这个地址暂时没有在线报价，请联系客服 | 文字 | [book-display-texts.ts:77](../../apps/web/src/lib/book-display-texts.ts#L77) |
| `book-display.routeSummary` | 已走 key | 约 {minutes} 分钟 · {km} 公里 | 说明 | [book-display-texts.ts:78](../../apps/web/src/lib/book-display-texts.ts#L78) |
| `book-display.fxNote` | 已走 key | 按当前汇率换算，仅供参考，实际以支付金额为准 | 说明 | [book-display-texts.ts:79](../../apps/web/src/lib/book-display-texts.ts#L79) |
| `book-display.addressPickup` | 已走 key | 上车地址或酒店名 | 文字 | [book-display-texts.ts:80](../../apps/web/src/lib/book-display-texts.ts#L80) |
| `book-display.addressDropoff` | 已走 key | 下车地址或酒店名 | 文字 | [book-display-texts.ts:81](../../apps/web/src/lib/book-display-texts.ts#L81) |
| `book-display.timeArrivalDate` | 已走 key | 航班到达日期（当地） | 文字 | [book-display-texts.ts:82](../../apps/web/src/lib/book-display-texts.ts#L82) |
| `book-display.timeArrivalTime` | 已走 key | 航班计划到达时间（当地） | 文字 | [book-display-texts.ts:83](../../apps/web/src/lib/book-display-texts.ts#L83) |
| `book-display.timeArrivalFact` | 已走 key | 航班计划到达 | 文字 | [book-display-texts.ts:84](../../apps/web/src/lib/book-display-texts.ts#L84) |
| `book-display.timeDate` | 已走 key | 用车日期（当地） | 文字 | [book-display-texts.ts:85](../../apps/web/src/lib/book-display-texts.ts#L85) |
| `book-display.timeTime` | 已走 key | 上车时间（当地） | 文字 | [book-display-texts.ts:86](../../apps/web/src/lib/book-display-texts.ts#L86) |
| `book-display.timeFact` | 已走 key | 上车时间 | 文字 | [book-display-texts.ts:87](../../apps/web/src/lib/book-display-texts.ts#L87) |
| `book-display.freeWaitUnlimited` | 已走 key | 不限时 | 文字 | [book-display-texts.ts:88](../../apps/web/src/lib/book-display-texts.ts#L88) |
| `book-display.freeWaitCharter` | 已走 key | 不另计免费等待（从约定的开始时间起计入包车时长） | 文字 | [book-display-texts.ts:89](../../apps/web/src/lib/book-display-texts.ts#L89) |
| `book-display.freeWaitFromLanding` | 已走 key | {minutes} 分钟（从航班落地起算） | 文字 | [book-display-texts.ts:90](../../apps/web/src/lib/book-display-texts.ts#L90) |
| `book-display.freeWaitFromPickup` | 已走 key | {minutes} 分钟（从约定的上车时间起算） | 文字 | [book-display-texts.ts:91](../../apps/web/src/lib/book-display-texts.ts#L91) |
| `book-display.packageHours` | 已走 key | {hours} 小时 | 文字 | [book-display-texts.ts:92](../../apps/web/src/lib/book-display-texts.ts#L92) |
| `book-display.packageHoursKm` | 已走 key | {hours} 小时，含 {km} 公里 | 文字 | [book-display-texts.ts:93](../../apps/web/src/lib/book-display-texts.ts#L93) |
| `book-display.overageNote` | 已走 key | {overage}：先通知您，48 小时内可以在订单页提异议。 | 说明 | [book-display-texts.ts:94](../../apps/web/src/lib/book-display-texts.ts#L94) |
| `book-display.flightKindLegend` | 已走 key | 航班类型 | 标题 | [book-display-texts.ts:95](../../apps/web/src/lib/book-display-texts.ts#L95) |
| `book-display.flightKindHint` | 已走 key | 按航班定免费等待：国际航班等得更久 | 说明 | [book-display-texts.ts:96](../../apps/web/src/lib/book-display-texts.ts#L96) |
| `book-display.flightKindOption` | 已走 key | 落地后免费等待 {minutes} 分钟 | 文字 | [book-display-texts.ts:97](../../apps/web/src/lib/book-display-texts.ts#L97) |
| `book-display.cancelAnyTime` | 已走 key | 任何时候取消 | 文字 | [book-display-texts.ts:98](../../apps/web/src/lib/book-display-texts.ts#L98) |
| `book-display.cancelBefore` | 已走 key | 用车前 {hours} 小时以上取消 | 文字 | [book-display-texts.ts:99](../../apps/web/src/lib/book-display-texts.ts#L99) |
| `book-display.cancelWithin` | 已走 key | {hours} 小时内取消 | 文字 | [book-display-texts.ts:100](../../apps/web/src/lib/book-display-texts.ts#L100) |
| `book-display.cancelBetween` | 已走 key | {from}–{to} 小时内取消 | 文字 | [book-display-texts.ts:101](../../apps/web/src/lib/book-display-texts.ts#L101) |
| `book-display.cancelFree` | 已走 key | 免费 | 文字 | [book-display-texts.ts:102](../../apps/web/src/lib/book-display-texts.ts#L102) |
| `book-display.cancelFull` | 已走 key | 收全额 | 文字 | [book-display-texts.ts:103](../../apps/web/src/lib/book-display-texts.ts#L103) |
| `book-display.cancelPercent` | 已走 key | 收 {percent} | 文字 | [book-display-texts.ts:104](../../apps/web/src/lib/book-display-texts.ts#L104) |
| `book-display.cancelTier` | 已走 key | {when}{fee} | 文字 | [book-display-texts.ts:105](../../apps/web/src/lib/book-display-texts.ts#L105) |
| `book-display.cancelSeparator` | 已走 key | ； | 文字 | [book-display-texts.ts:106](../../apps/web/src/lib/book-display-texts.ts#L106) |
| `book-display.reason.NO_PRODUCT` | 已走 key | 这里暂时没有这种服务可预订，请换一种服务或换一个城市。 | 文字 | [book-display-texts.ts:107](../../apps/web/src/lib/book-display-texts.ts#L107) |
| `book-display.reason.OUT_OF_SERVICE_AREA` | 已走 key | 这个地址不在服务范围内，请换一个更靠近市区的地址。 | 文字 | [book-display-texts.ts:108](../../apps/web/src/lib/book-display-texts.ts#L108) |
| `book-display.reason.DROPOFF_REQUIRED` | 已走 key | 包车请填写下车地点。 | 提示 | [book-display-texts.ts:109](../../apps/web/src/lib/book-display-texts.ts#L109) |
| `book-display.reason.WAYPOINT_NOT_PRICED` | 已走 key | 有途经景点暂时没有在线报价，请联系客服人工报价，或去掉这个景点再试。 | 文字 | [book-display-texts.ts:110](../../apps/web/src/lib/book-display-texts.ts#L110) |
| `book-display.reason.PACKAGE_TOO_SHORT` | 已走 key | 所选的套餐时长太短，请选更长的套餐。 | 文字 | [book-display-texts.ts:111](../../apps/web/src/lib/book-display-texts.ts#L111) |
| `book-display.reason.ITINERARY_TOO_LONG` | 已走 key | 该行程超出司机单日法定工作时长，无法在线预订。请缩减行程，或联系客服安排分两天用车。 | 文字 | [book-display-texts.ts:112](../../apps/web/src/lib/book-display-texts.ts#L112) |
| `book-display.reason.LEAD_TIME_TOO_SHORT` | 已走 key | 离用车时间太近了，请选晚一些的时间。 | 说明 | [book-display-texts.ts:113](../../apps/web/src/lib/book-display-texts.ts#L113) |
| `book-display.reason.SOLD_OUT` | 已走 key | 这一天已经订满了，请换一天。 | 文字 | [book-display-texts.ts:114](../../apps/web/src/lib/book-display-texts.ts#L114) |
| `book-display.reason.OUTSIDE_SERVICE_TIME` | 已走 key | 这个时间不在服务时间内，请换一个时间。 | 文字 | [book-display-texts.ts:115](../../apps/web/src/lib/book-display-texts.ts#L115) |
| `book-display.reason.SERVICE_TIME_PASSED` | 已走 key | 用车时间已经过了，请选一个以后的时间。 | 文字 | [book-display-texts.ts:116](../../apps/web/src/lib/book-display-texts.ts#L116) |
| `book-display.reason.CAPACITY_EXCEEDED` | 已走 key | 人数或行李超出了车辆能坐下的数量，请减少人数或行李。 | 文字 | [book-display-texts.ts:117](../../apps/web/src/lib/book-display-texts.ts#L117) |
| `book-display.reason.ADDON_NOT_OFFERED` | 已走 key | 所选的附加服务暂不提供。 | 文字 | [book-display-texts.ts:118](../../apps/web/src/lib/book-display-texts.ts#L118) |
| `book-display.reason.DRIVER_LANGUAGE_NOT_OFFERED` | 已走 key | 所选的司机语言暂不提供。 | 文字 | [book-display-texts.ts:119](../../apps/web/src/lib/book-display-texts.ts#L119) |
| `book-display.reason.NO_ROUTE` | 已走 key | 这两个地点之间没有可行驶的路线，请换一个地址。 | 文字 | [book-display-texts.ts:120](../../apps/web/src/lib/book-display-texts.ts#L120) |
| `book-display.reason.TEMPORARILY_UNAVAILABLE` | 已走 key | 暂时算不出这段路程的价格，请稍后再试，或改订包车。 | 文字 | [book-display-texts.ts:121](../../apps/web/src/lib/book-display-texts.ts#L121) |
| `book-display.reason.NOT_AVAILABLE` | 已走 key | 这个行程暂时无法在线报价，请联系客服人工报价，或调整行程后再试。 | 文字 | [book-display-texts.ts:122](../../apps/web/src/lib/book-display-texts.ts#L122) |

## 预订页（book-new.ts）

用在：供应商后台 · Webhook 设置（运营后台的推送记录也在这里）；供应商后台 · 价格规则总览；供应商后台 · 企业信息；供应商后台 · 公司；供应商后台 · 区域列表；供应商后台 · 区域地图（运营后台也用）；供应商后台 · 区域编辑；供应商后台 · 司机和车辆；供应商后台 · 商品列表；供应商后台 · 商品编辑；供应商后台 · 工单；供应商后台 · 收款账户；供应商后台 · 救援单和扣款；供应商后台 · 服务表现；供应商后台 · 订单（列表、详情）；供应商后台 · 账单；供应商后台 · 通知（运营后台的通知中心、通知模板也在这里）；供应商后台 · 首页；司机页 · 司机任务页；官网（客人预订） · 多日行程报价页（/book/trip）；官网（客人预订） · 官网外框（页头、页脚、出错页）；官网（客人预订） · 旧预订地址跳转；官网（客人预订） · 法律文案（特定商取引法に基づく表記、キャンセルポリシー、プライバシーポリシー）；官网（客人预订） · 订单页（查订单、管理订单）；官网（客人预订） · 预订页（/book）；嵌入预订（合作网站上的组件和嵌入页） · 嵌入预订页（合作网站里的预订页）；登录和账号（两个后台共用） · 修改密码；登录和账号（两个后台共用） · 找不到页面；运营后台 · 主数据 · 车型组和附加服务；运营后台 · 主数据列表（城市、地点、车型组、附加服务）；运营后台 · 主数据编辑（共用表单）；运营后台 · 人工报价；运营后台 · 供应商（列表、新建、详情）；运营后台 · 共享区域去重；运营后台 · 取消政策；运营后台 · 商品（只读查看）；运营后台 · 处理导入的机场；运营后台 · 官网设置；运营后台 · 嵌入组件；运营后台 · 工单详情；运营后台 · 工单（列表、新建）；运营后台 · 常用线路（列表、新建、详情）；运营后台 · 平台员工；运营后台 · 异常队列；运营后台 · 待审核；运营后台 · 报价试算；运营后台 · 收款账户审核和银行文件；运营后台 · 救援；运营后台 · 未覆盖需求；运营后台 · 汇率；运营后台 · 渠道；运营后台 · 系统设置（审计日志、系统状态）；运营后台 · 订单（列表、详情）；运营后台 · 财务结算（账单、付款批次）；运营后台 · 账号安全和角色；运营后台 · 资质审核；运营后台 · 赔付表；运营后台 · 首页

文件：`apps/web/src/lib/book-new.ts`

| key | 状态 | 中文 | 类型 | 位置 |
| --- | --- | --- | --- | --- |
| `book-new.07f469b7` | 写死 | 航班号：{flight} | 说明 | [book-new.ts:227](../../apps/web/src/lib/book-new.ts#L227) |

## 渠道、加价规则、双人复核在页面上的写法（channel-display.ts）

用在：供应商后台 · 企业信息；供应商后台 · 公司；运营后台 · 人工报价；运营后台 · 供应商（列表、新建、详情）；运营后台 · 取消政策；运营后台 · 工单详情；运营后台 · 工单（列表、新建）；运营后台 · 异常队列；运营后台 · 待审核；运营后台 · 收款账户审核和银行文件；运营后台 · 汇率；运营后台 · 渠道；运营后台 · 系统设置（审计日志、系统状态）；运营后台 · 订单（列表、详情）；运营后台 · 财务结算（账单、付款批次）；运营后台 · 账号安全和角色；运营后台 · 赔付表；运营后台 · 首页

文件：`apps/web/src/lib/channel-display.ts`

| key | 状态 | 中文 | 类型 | 位置 |
| --- | --- | --- | --- | --- |
| `channel-display.2237353c` | 写死 | 线下代理 | 文字 | [channel-display.ts:28](../../apps/web/src/lib/channel-display.ts#L28) |
| `channel-display.25109934` | 写死 | 自营 | 文字 | [channel-display.ts:28](../../apps/web/src/lib/channel-display.ts#L28) |
| `channel-display.5de74acc` | 写死 | API 分销商 | 文字 | [channel-display.ts:28](../../apps/web/src/lib/channel-display.ts#L28) |
| `channel-display.deb7236d` | 写死 | OTA（连接器） | 文字 | [channel-display.ts:28](../../apps/web/src/lib/channel-display.ts#L28) |
| `channel-display.44104b21` | 写死 | 自己的官网、App，直接调用销售端接口 | 文字 | [channel-display.ts:30](../../apps/web/src/lib/channel-display.ts#L30) |
| `channel-display.209e14e6` | 写死 | 旅行社、企业差旅平台，按我们的销售端接口对接 | 文字 | [channel-display.ts:31](../../apps/web/src/lib/channel-display.ts#L31) |
| `channel-display.6b87f986` | 写死 | Klook、Trip.com 等，由我们开发连接器适配对方的规范 | 文字 | [channel-display.ts:32](../../apps/web/src/lib/channel-display.ts#L32) |
| `channel-display.8cfc3bbf` | 写死 | 实体旅行社、酒店前台，在后台手工下单 | 文字 | [channel-display.ts:33](../../apps/web/src/lib/channel-display.ts#L33) |
| `channel-display.fbd0624f` | 写死 | 测试 | 名称 | [channel-display.ts:37](../../apps/web/src/lib/channel-display.ts#L37)、418 行 |
| `channel-display.9fc49eca` | 写死 | 启用 | 名称 | [channel-display.ts:38](../../apps/web/src/lib/channel-display.ts#L38)、418 行 |
| `channel-display.7678ed5d` | 写死 | 暂停 | 名称 | [channel-display.ts:39](../../apps/web/src/lib/channel-display.ts#L39)、418 行 |
| `channel-display.0c6c1efd` | 写死 | 名单里的不卖 | 文字 | [channel-display.ts:42](../../apps/web/src/lib/channel-display.ts#L42) |
| `channel-display.d24b37da` | 写死 | 只卖名单里的 | 文字 | [channel-display.ts:42](../../apps/web/src/lib/channel-display.ts#L42) |
| `channel-display.e52987b9` | 写死 | 全部供应商 | 文字 | [channel-display.ts:42](../../apps/web/src/lib/channel-display.ts#L42) |
| `channel-display.dffac038` | 写死 | 改定价参数 | 文字 | [channel-display.ts:46](../../apps/web/src/lib/channel-display.ts#L46) |
| `channel-display.d1de40a3` | 写死 | 暂停渠道 | 文字 | [channel-display.ts:47](../../apps/web/src/lib/channel-display.ts#L47) |
| `channel-display.90bf47bb` | 写死 | 新增加价规则 | 文字 | [channel-display.ts:48](../../apps/web/src/lib/channel-display.ts#L48) |
| `channel-display.3c70be11` | 写死 | 修改加价规则 | 文字 | [channel-display.ts:49](../../apps/web/src/lib/channel-display.ts#L49) |
| `channel-display.9e770733` | 写死 | 删除加价规则 | 文字 | [channel-display.ts:50](../../apps/web/src/lib/channel-display.ts#L50) |
| `channel-display.2c042c3c` | 写死 | 锁定汇率 | 文字 | [channel-display.ts:51](../../apps/web/src/lib/channel-display.ts#L51) |
| `channel-display.0148cdfa` | 写死 | 解除汇率锁定 | 文字 | [channel-display.ts:52](../../apps/web/src/lib/channel-display.ts#L52) |
| `channel-display.ab66253f` | 写死 | 暂停供应商 | 文字 | [channel-display.ts:53](../../apps/web/src/lib/channel-display.ts#L53) |
| `channel-display.cfbb0caa` | 写死 | 清退供应商 | 文字 | [channel-display.ts:54](../../apps/web/src/lib/channel-display.ts#L54) |
| `channel-display.a86a3a15` | 写死 | 供应商合同新版本 | 文字 | [channel-display.ts:55](../../apps/web/src/lib/channel-display.ts#L55) |
| `channel-display.379f7e2a` | 写死 | 供应商资料修改（名称、法定名称、登记号） | 文字 | [channel-display.ts:56](../../apps/web/src/lib/channel-display.ts#L56) |
| `channel-display.d8c400f1` | 写死 | 修改平台取消政策 | 文字 | [channel-display.ts:57](../../apps/web/src/lib/channel-display.ts#L57) |
| `channel-display.512f87b6` | 写死 | 代取消（多退给客人） | 文字 | [channel-display.ts:58](../../apps/web/src/lib/channel-display.ts#L58) |
| `channel-display.2b3aa226` | 写死 | 代供应商回传「已接到客人」 | 文字 | [channel-display.ts:59](../../apps/web/src/lib/channel-display.ts#L59) |
| `channel-display.9f778eef` | 写死 | 代供应商回传「已完成」 | 文字 | [channel-display.ts:60](../../apps/web/src/lib/channel-display.ts#L60) |
| `channel-display.910df256` | 写死 | 把官网订单链接发到新邮箱 | 文字 | [channel-display.ts:61](../../apps/web/src/lib/channel-display.ts#L61) |
| `channel-display.92b48618` | 写死 | 代客人改乘客邮箱 | 文字 | [channel-display.ts:62](../../apps/web/src/lib/channel-display.ts#L62) |
| `channel-display.0a46c1b6` | 写死 | 救援改派：人工指定供应商 | 文字 | [channel-display.ts:63](../../apps/web/src/lib/channel-display.ts#L63) |
| `channel-display.79fc01a8` | 写死 | 修改客人赔付表 | 文字 | [channel-display.ts:64](../../apps/web/src/lib/channel-display.ts#L64) |
| `channel-display.d6911c33` | 写死 | 工单判定（赔付达到复核阈值） | 文字 | [channel-display.ts:65](../../apps/web/src/lib/channel-display.ts#L65) |
| `channel-display.5cce160b` | 写死 | 修改角色 | 文字 | [channel-display.ts:66](../../apps/web/src/lib/channel-display.ts#L66) |
| `channel-display.c909b685` | 写死 | 重置两步验证 | 文字 | [channel-display.ts:67](../../apps/web/src/lib/channel-display.ts#L67) |
| `channel-display.7c693b93` | 写死 | 付款给供应商 | 文字 | [channel-display.ts:69](../../apps/web/src/lib/channel-display.ts#L69) |
| `channel-display.f6e312bf` | 写死 | 启用供应商收款账户 | 文字 | [channel-display.ts:70](../../apps/web/src/lib/channel-display.ts#L70) |
| `channel-display.9e3744ca` | 写死 | 生成银行转账文件 | 文字 | [channel-display.ts:71](../../apps/web/src/lib/channel-display.ts#L71) |
| `channel-display.bdaf304d` | 写死 | 待审核 | 名称 | [channel-display.ts:85](../../apps/web/src/lib/channel-display.ts#L85) |
| `channel-display.5854f502` | 写死 | 已批准 | 名称 | [channel-display.ts:86](../../apps/web/src/lib/channel-display.ts#L86) |
| `channel-display.47bced17` | 写死 | 已驳回 | 名称 | [channel-display.ts:87](../../apps/web/src/lib/channel-display.ts#L87) |
| `channel-display.8ff480cf` | 写死 | 已撤回 | 名称 | [channel-display.ts:88](../../apps/web/src/lib/channel-display.ts#L88) |
| `channel-display.716885b2` | 写死 | 供应商 × 城市 × 品类 × 车型组 | 文字 | [channel-display.ts:92](../../apps/web/src/lib/channel-display.ts#L92) |
| `channel-display.dd201f6c` | 写死 | 供应商 | 文字 | [channel-display.ts:93](../../apps/web/src/lib/channel-display.ts#L93)、294、305、361 行 |
| `channel-display.e73f8a0f` | 写死 | 城市 × 品类 × 车型组 | 文字 | [channel-display.ts:94](../../apps/web/src/lib/channel-display.ts#L94) |
| `channel-display.bf7e748a` | 写死 | 城市 × 品类 | 文字 | [channel-display.ts:95](../../apps/web/src/lib/channel-display.ts#L95) |
| `channel-display.5020e82e` | 写死 | 全渠道（促销期） | 文字 | [channel-display.ts:96](../../apps/web/src/lib/channel-display.ts#L96) |
| `channel-display.1b9981bb` | 写死 | （供应商） | 文字 | [channel-display.ts:113](../../apps/web/src/lib/channel-display.ts#L113) |
| `channel-display.acd5ef84` | 写死 | （城市） | 文字 | [channel-display.ts:113](../../apps/web/src/lib/channel-display.ts#L113) |
| `channel-display.f5921fb0` | 写死 | （车型组） | 文字 | [channel-display.ts:113](../../apps/web/src/lib/channel-display.ts#L113) |
| `channel-display.c564bf43` | 写死 | 全渠道 | 文字 | [channel-display.ts:114](../../apps/web/src/lib/channel-display.ts#L114) |
| `channel-display.59707033` | 写死 | 不限 | 文字 | [channel-display.ts:118](../../apps/web/src/lib/channel-display.ts#L118)、120、192、407 行 |
| `channel-display.d934b5e4` | 写死 | {…} 至 {…} | 文字 | [channel-display.ts:120](../../apps/web/src/lib/channel-display.ts#L120) |
| `channel-display.1e387913` | 写死 | 默认加价比例 | 名称 | [channel-display.ts:137](../../apps/web/src/lib/channel-display.ts#L137)、411 行 |
| `channel-display.be2f228c` | 写死 | 加价下限 | 名称 | [channel-display.ts:138](../../apps/web/src/lib/channel-display.ts#L138)、412 行 |
| `channel-display.3686ff08` | 写死 | 价格带 δ | 名称 | [channel-display.ts:139](../../apps/web/src/lib/channel-display.ts#L139)、413 行 |
| `channel-display.40e41926` | 写死 | 最低毛利 | 名称 | [channel-display.ts:140](../../apps/web/src/lib/channel-display.ts#L140)、414 行 |
| `channel-display.d1311928` | 写死 | 不设 | 文字 | [channel-display.ts:140](../../apps/web/src/lib/channel-display.ts#L140)、401 行 |
| `channel-display.2f00ee7b` | 写死 | 不取整（四舍五入到最小单位） | 文字 | [channel-display.ts:141](../../apps/web/src/lib/channel-display.ts#L141) |
| `channel-display.4bc00b24` | 写死 | 向上取整到 {…} | 文字 | [channel-display.ts:141](../../apps/web/src/lib/channel-display.ts#L141)、405 行 |
| `channel-display.beb0cb57` | 写死 | 对外价取整 | 名称 | [channel-display.ts:141](../../apps/web/src/lib/channel-display.ts#L141)、415 行 |
| `channel-display.009b3d4c` | 写死 | 试运营 | 文字 | [channel-display.ts:145](../../apps/web/src/lib/channel-display.ts#L145) |
| `channel-display.0765e309` | 写死 | 申请中 | 文字 | [channel-display.ts:145](../../apps/web/src/lib/channel-display.ts#L145) |
| `channel-display.0bc5c8d2` | 写死 | 审核中 | 文字 | [channel-display.ts:145](../../apps/web/src/lib/channel-display.ts#L145) |
| `channel-display.79f5e1f8` | 写死 | 已暂停 | 文字 | [channel-display.ts:145](../../apps/web/src/lib/channel-display.ts#L145) |
| `channel-display.96a8e6d1` | 写死 | 已签约 | 文字 | [channel-display.ts:145](../../apps/web/src/lib/channel-display.ts#L145) |
| `channel-display.9b8c7574` | 写死 | 已清退 | 文字 | [channel-display.ts:145](../../apps/web/src/lib/channel-display.ts#L145)、151 行 |
| `channel-display.f9f8b992` | 写死 | 正式 | 文字 | [channel-display.ts:145](../../apps/web/src/lib/channel-display.ts#L145) |
| `channel-display.25565d71` | 写死 | 状态 | 名称 | [channel-display.ts:150](../../apps/web/src/lib/channel-display.ts#L150)、151、364、418 行 |
| `channel-display.8481ca98` | 写死 | 已暂停（人工暂停） | 文字 | [channel-display.ts:150](../../apps/web/src/lib/channel-display.ts#L150) |
| `channel-display.1780cd07` | 写死 | 版本 | 名称 | [channel-display.ts:154](../../apps/web/src/lib/channel-display.ts#L154) |
| `channel-display.b8caa837` | 写死 | （还没有合同） | 文字 | [channel-display.ts:154](../../apps/web/src/lib/channel-display.ts#L154) |
| `channel-display.cc29c798` | 写死 | 第 {…} 版 | 文字 | [channel-display.ts:154](../../apps/web/src/lib/channel-display.ts#L154) |
| `channel-display.3b66c91d` | 写死 | 生效日期 | 名称 | [channel-display.ts:155](../../apps/web/src/lib/channel-display.ts#L155) |
| `channel-display.664a89c5` | 写死 | 结算币种 | 名称 | [channel-display.ts:156](../../apps/web/src/lib/channel-display.ts#L156) |
| `channel-display.3bab9076` | 写死 | 月结，次月 20 日付款 | 文字 | [channel-display.ts:157](../../apps/web/src/lib/channel-display.ts#L157) |
| `channel-display.b0a56060` | 写死 | 结算周期 | 名称 | [channel-display.ts:157](../../apps/web/src/lib/channel-display.ts#L157) |
| `channel-display.eff87594` | 写死 | 未锁定（中央汇率 {…}） | 文字 | [channel-display.ts:175](../../apps/web/src/lib/channel-display.ts#L175) |
| `channel-display.58858220` | 写死 | 锁定值 | 名称 | [channel-display.ts:178](../../apps/web/src/lib/channel-display.ts#L178)、183 行 |
| `channel-display.5971d917` | 写死 | 解除，恢复用中央汇率（发起时 {…}） | 文字 | [channel-display.ts:178](../../apps/web/src/lib/channel-display.ts#L178) |
| `channel-display.bbd7cb22` | 写死 | 到期时间 | 名称 | [channel-display.ts:179](../../apps/web/src/lib/channel-display.ts#L179)、184 行 |
| `channel-display.09686f75` | 写死 | 和发起时中央汇率的偏离 | 名称 | [channel-display.ts:185](../../apps/web/src/lib/channel-display.ts#L185) |
| `channel-display.822cb3a7` | 写死 | {length} 个 | 文字 | [channel-display.ts:192](../../apps/web/src/lib/channel-display.ts#L192) |
| `channel-display.bf8a15b7` | 写死 | 一个都不看 | 文字 | [channel-display.ts:192](../../apps/web/src/lib/channel-display.ts#L192) |
| `channel-display.4c7968ef` | 写死 | 名字 | 名称 | [channel-display.ts:195](../../apps/web/src/lib/channel-display.ts#L195) |
| `channel-display.0adc62ea` | 写死 | 说明 | 名称 | [channel-display.ts:196](../../apps/web/src/lib/channel-display.ts#L196) |
| `channel-display.93c34514` | 写死 | （没有勾选） | 文字 | [channel-display.ts:197](../../apps/web/src/lib/channel-display.ts#L197) |
| `channel-display.cffd1e31` | 写死 | 权限 | 名称 | [channel-display.ts:197](../../apps/web/src/lib/channel-display.ts#L197) |
| `channel-display.bac43370` | 写死 | 数据范围：城市 | 名称 | [channel-display.ts:198](../../apps/web/src/lib/channel-display.ts#L198) |
| `channel-display.8456297d` | 写死 | 数据范围：渠道 | 名称 | [channel-display.ts:199](../../apps/web/src/lib/channel-display.ts#L199) |
| `channel-display.25601b83` | 写死 | IP 白名单 | 名称 | [channel-display.ts:200](../../apps/web/src/lib/channel-display.ts#L200) |
| `channel-display.29a78970` | 写死 | 不限制 | 文字 | [channel-display.ts:200](../../apps/web/src/lib/channel-display.ts#L200) |
| `channel-display.59411f0e` | 写死 | （免收取消费） | 文字 | [channel-display.ts:234](../../apps/web/src/lib/channel-display.ts#L234) |
| `channel-display.f5a679e7` | 写死 | 取消原因 | 名称 | [channel-display.ts:234](../../apps/web/src/lib/channel-display.ts#L234) |
| `channel-display.30db7528` | 写死 | {…}（按取消政策） | 文字 | [channel-display.ts:235](../../apps/web/src/lib/channel-display.ts#L235) |
| `channel-display.ea9beac4` | 写死 | 退给客人 | 名称 | [channel-display.ts:235](../../apps/web/src/lib/channel-display.ts#L235) |
| `channel-display.0e08df62` | 写死 | 订单状态 | 名称 | [channel-display.ts:243](../../apps/web/src/lib/channel-display.ts#L243)、273 行 |
| `channel-display.c82a4e66` | 写死 | 服务中 | 文字 | [channel-display.ts:243](../../apps/web/src/lib/channel-display.ts#L243)、273 行 |
| `channel-display.faffb46f` | 写死 | 司机已到达 | 文字 | [channel-display.ts:243](../../apps/web/src/lib/channel-display.ts#L243) |
| `channel-display.9f095acc` | 写死 | 发生时间（当地） | 名称 | [channel-display.ts:244](../../apps/web/src/lib/channel-display.ts#L244)、274 行 |
| `channel-display.9400ae52` | 写死 | 订单 | 名称 | [channel-display.ts:253](../../apps/web/src/lib/channel-display.ts#L253)、263、284 行 |
| `channel-display.008769b1` | 写死 | 收件邮箱 | 名称 | [channel-display.ts:254](../../apps/web/src/lib/channel-display.ts#L254) |
| `channel-display.a8dfb160` | 写死 | {…}（下单邮箱） | 文字 | [channel-display.ts:254](../../apps/web/src/lib/channel-display.ts#L254) |
| `channel-display.faaa871f` | 写死 | 没有下单邮箱 | 文字 | [channel-display.ts:254](../../apps/web/src/lib/channel-display.ts#L254) |
| `channel-display.c32b6f67` | 写死 | 核实方式 | 名称 | [channel-display.ts:255](../../apps/web/src/lib/channel-display.ts#L255)、265 行 |
| `channel-display.67aa44f6` | 写死 | 没有邮箱 | 文字 | [channel-display.ts:264](../../apps/web/src/lib/channel-display.ts#L264) |
| `channel-display.6d949a1f` | 写死 | 乘客邮箱 | 名称 | [channel-display.ts:264](../../apps/web/src/lib/channel-display.ts#L264) |
| `channel-display.8241dd39` | 写死 | 已完成 | 文字 | [channel-display.ts:273](../../apps/web/src/lib/channel-display.ts#L273) |
| `channel-display.6004ae35` | 写死 | 进供应商账单的结算价 | 名称 | [channel-display.ts:275](../../apps/web/src/lib/channel-display.ts#L275) |
| `channel-display.5f46a295` | 写死 | 实际时长和里程 | 名称 | [channel-display.ts:276](../../apps/web/src/lib/channel-display.ts#L276) |
| `channel-display.ca58d796` | 写死 | {…} 分钟、{…} 公里 | 文字 | [channel-display.ts:276](../../apps/web/src/lib/channel-display.ts#L276) |
| `channel-display.2f92b8a9` | 写死 | 救援供应商 | 名称 | [channel-display.ts:285](../../apps/web/src/lib/channel-display.ts#L285) |
| `channel-display.d20fef52` | 写死 | 候选都不接 | 文字 | [channel-display.ts:285](../../apps/web/src/lib/channel-display.ts#L285) |
| `channel-display.540f9e82` | 写死 | 结算价 | 名称 | [channel-display.ts:286](../../apps/web/src/lib/channel-display.ts#L286) |
| `channel-display.4941be52` | 写死 | 账单 | 名称 | [channel-display.ts:295](../../apps/web/src/lib/channel-display.ts#L295) |
| `channel-display.96467213` | 写死 | 合计 | 名称 | [channel-display.ts:296](../../apps/web/src/lib/channel-display.ts#L296)、323 行 |
| `channel-display.68de358d` | 写死 | 应付日 | 名称 | [channel-display.ts:297](../../apps/web/src/lib/channel-display.ts#L297) |
| `channel-display.9495f265` | 写死 | 币种 | 名称 | [channel-display.ts:306](../../apps/web/src/lib/channel-display.ts#L306) |
| `channel-display.cf10e3f6` | 写死 | 收款人 | 名称 | [channel-display.ts:307](../../apps/web/src/lib/channel-display.ts#L307) |
| `channel-display.351dd187` | 写死 | 收款人地址 | 名称 | [channel-display.ts:308](../../apps/web/src/lib/channel-display.ts#L308) |
| `channel-display.5db081eb` | 写死 | 银行 | 名称 | [channel-display.ts:309](../../apps/web/src/lib/channel-display.ts#L309) |
| `channel-display.fe6c58cb` | 写死 | 银行地址 | 名称 | [channel-display.ts:310](../../apps/web/src/lib/channel-display.ts#L310) |
| `channel-display.eb48bd39` | 写死 | 账号 | 名称 | [channel-display.ts:312](../../apps/web/src/lib/channel-display.ts#L312) |
| `channel-display.f4c802f0` | 写死 | 付款日 | 名称 | [channel-display.ts:322](../../apps/web/src/lib/channel-display.ts#L322) |
| `channel-display.c4842254` | 写死 | {currency} {…}（{length} 笔） | 文字 | [channel-display.ts:323](../../apps/web/src/lib/channel-display.ts#L323) |
| `channel-display.e69284c8` | 写死 | 手续费 | 名称 | [channel-display.ts:324](../../apps/web/src/lib/channel-display.ts#L324) |
| `channel-display.0f2562b9` | 写死 | 付款：{…} | 名称 | [channel-display.ts:326](../../apps/web/src/lib/channel-display.ts#L326) |
| `channel-display.39156643` | 写死 |  · 账户最近变更，请核实 | 文字 | [channel-display.ts:328](../../apps/web/src/lib/channel-display.ts#L328) |
| `channel-display.8b051920` | 写死 | 排除：{…} | 名称 | [channel-display.ts:330](../../apps/web/src/lib/channel-display.ts#L330) |
| `channel-display.5d166eae` | 写死 | {…}（赔对外价） | 名称 | [channel-display.ts:342](../../apps/web/src/lib/channel-display.ts#L342) |
| `channel-display.04df7d0a` | 写死 | 对外价的 {…} | 文字 | [channel-display.ts:344](../../apps/web/src/lib/channel-display.ts#L344) |
| `channel-display.d58fa8ca` | 写死 | 每笔至少等值 | 名称 | [channel-display.ts:345](../../apps/web/src/lib/channel-display.ts#L345) |
| `channel-display.10613d38` | 写死 | 替代交通报销上限 | 名称 | [channel-display.ts:346](../../apps/web/src/lib/channel-display.ts#L346) |
| `channel-display.7498cb69` | 写死 | 判定要复核的阈值（赔客人达到） | 名称 | [channel-display.ts:347](../../apps/web/src/lib/channel-display.ts#L347) |
| `channel-display.a70b2400` | 写死 | 成立 | 文字 | [channel-display.ts:353](../../apps/web/src/lib/channel-display.ts#L353) |
| `channel-display.a7de6ca4` | 写死 | 通过 | 文字 | [channel-display.ts:353](../../apps/web/src/lib/channel-display.ts#L353) |
| `channel-display.b8f8a537` | 写死 | 不成立 / 驳回 | 文字 | [channel-display.ts:353](../../apps/web/src/lib/channel-display.ts#L353) |
| `channel-display.cfe74088` | 写死 | 已处理 | 文字 | [channel-display.ts:353](../../apps/web/src/lib/channel-display.ts#L353) |
| `channel-display.99493d16` | 写死 | 平台 | 文字 | [channel-display.ts:361](../../apps/web/src/lib/channel-display.ts#L361) |
| `channel-display.f97d0a2b` | 写死 | 工单 | 名称 | [channel-display.ts:363](../../apps/web/src/lib/channel-display.ts#L363) |
| `channel-display.915dfca2` | 写死 | 已判定 | 文字 | [channel-display.ts:364](../../apps/web/src/lib/channel-display.ts#L364) |
| `channel-display.24dcf164` | 写死 | 结论 | 名称 | [channel-display.ts:365](../../apps/web/src/lib/channel-display.ts#L365) |
| `channel-display.c8e6b2ae` | 写死 | 情形 · 责任方 | 名称 | [channel-display.ts:366](../../apps/web/src/lib/channel-display.ts#L366) |
| `channel-display.b4d3c13d` | 写死 | 赔客人 | 名称 | [channel-display.ts:367](../../apps/web/src/lib/channel-display.ts#L367) |
| `channel-display.1ca24d4c` | 写死 | 其中退回原卡 | 名称 | [channel-display.ts:368](../../apps/web/src/lib/channel-display.ts#L368) |
| `channel-display.ce34662f` | 写死 | 其中财务另付 | 名称 | [channel-display.ts:369](../../apps/web/src/lib/channel-display.ts#L369) |
| `channel-display.55737ed1` | 写死 | （空） | 文字 | [channel-display.ts:377](../../apps/web/src/lib/channel-display.ts#L377) |
| `channel-display.8d7dbeee` | 写死 | 两步验证 | 名称 | [channel-display.ts:392](../../apps/web/src/lib/channel-display.ts#L392) |
| `channel-display.a686fb30` | 写死 | 已绑定 | 文字 | [channel-display.ts:392](../../apps/web/src/lib/channel-display.ts#L392) |
| `channel-display.bd38175f` | 写死 | 清掉（下次登录重新绑定） | 文字 | [channel-display.ts:392](../../apps/web/src/lib/channel-display.ts#L392) |
| `channel-display.e55b9a06` | 写死 | 不取整 | 文字 | [channel-display.ts:405](../../apps/web/src/lib/channel-display.ts#L405) |
| `channel-display.441fd601` | 写死 | 加价比例 | 名称 | [channel-display.ts:420](../../apps/web/src/lib/channel-display.ts#L420) |
| `channel-display.b00e5304` | 写死 | 开始日期 | 名称 | [channel-display.ts:421](../../apps/web/src/lib/channel-display.ts#L421) |
| `channel-display.4ca3f3a3` | 写死 | 结束日期 | 名称 | [channel-display.ts:422](../../apps/web/src/lib/channel-display.ts#L422) |
| `channel-display.46ac8cba` | 写死 | 备注 | 名称 | [channel-display.ts:423](../../apps/web/src/lib/channel-display.ts#L423) |
| `channel-display.927bdf62` | 写死 | （删除） | 文字 | [channel-display.ts:426](../../apps/web/src/lib/channel-display.ts#L426) |
| `channel-display.ba4cf1fe` | 写死 | 全部品类 | 文字 | [channel-display.ts:431](../../apps/web/src/lib/channel-display.ts#L431) |
| `channel-display.72a35632` | 写死 | 第 {level} 级 · {…} = {…}（用车日期 {…}） | 文字 | [channel-display.ts:455](../../apps/web/src/lib/channel-display.ts#L455) |
| `channel-display.c29f2f1a` | 写死 | 有一条规则这里还没有显示（可能刚被改过），刷新页面后再看 | 文字 | [channel-display.ts:455](../../apps/web/src/lib/channel-display.ts#L455) |

## 包车机场开始 / 机场结束套餐的固定文案（charter-airport-copy.ts）

用在：供应商后台 · Webhook 设置（运营后台的推送记录也在这里）；供应商后台 · 价格规则总览；供应商后台 · 企业信息；供应商后台 · 公司；供应商后台 · 区域列表；供应商后台 · 区域地图（运营后台也用）；供应商后台 · 区域编辑；供应商后台 · 司机和车辆；供应商后台 · 商品列表；供应商后台 · 商品编辑；供应商后台 · 工单；供应商后台 · 收款账户；供应商后台 · 救援单和扣款；供应商后台 · 服务表现；供应商后台 · 订单（列表、详情）；供应商后台 · 账单；供应商后台 · 通知（运营后台的通知中心、通知模板也在这里）；供应商后台 · 首页；司机页 · 司机任务页；官网（客人预订） · 多日行程报价页（/book/trip）；官网（客人预订） · 官网外框（页头、页脚、出错页）；官网（客人预订） · 旧预订地址跳转；官网（客人预订） · 法律文案（特定商取引法に基づく表記、キャンセルポリシー、プライバシーポリシー）；官网（客人预订） · 订单页（查订单、管理订单）；官网（客人预订） · 预订页（/book）；嵌入预订（合作网站上的组件和嵌入页） · 嵌入预订页（合作网站里的预订页）；登录和账号（两个后台共用） · 修改密码；登录和账号（两个后台共用） · 找不到页面；运营后台 · 主数据 · 车型组和附加服务；运营后台 · 主数据列表（城市、地点、车型组、附加服务）；运营后台 · 主数据编辑（共用表单）；运营后台 · 人工报价；运营后台 · 供应商（列表、新建、详情）；运营后台 · 共享区域去重；运营后台 · 取消政策；运营后台 · 商品（只读查看）；运营后台 · 处理导入的机场；运营后台 · 官网设置；运营后台 · 嵌入组件；运营后台 · 工单详情；运营后台 · 工单（列表、新建）；运营后台 · 常用线路（列表、新建、详情）；运营后台 · 平台员工；运营后台 · 异常队列；运营后台 · 待审核；运营后台 · 报价试算；运营后台 · 收款账户审核和银行文件；运营后台 · 救援；运营后台 · 未覆盖需求；运营后台 · 汇率；运营后台 · 渠道；运营后台 · 系统设置（审计日志、系统状态）；运营后台 · 订单（列表、详情）；运营后台 · 财务结算（账单、付款批次）；运营后台 · 账号安全和角色；运营后台 · 资质审核；运营后台 · 赔付表；运营后台 · 首页

文件：`apps/web/src/lib/charter-airport-copy.ts`

| key | 状态 | 中文 | 类型 | 位置 |
| --- | --- | --- | --- | --- |
| `charter.scenario.airportStart` | 已走 key | {airport}接机 + {hours} 小时包车 | 文字 | [charter-airport-copy.ts:11](../../apps/web/src/lib/charter-airport-copy.ts#L11) |
| `charter.scenario.airportEnd` | 已走 key | {hours} 小时包车 + {airport}送机 | 文字 | [charter-airport-copy.ts:12](../../apps/web/src/lib/charter-airport-copy.ts#L12) |
| `book.charter.quickAirportStart` | 已走 key | 机场接机开始 | 文字 | [charter-airport-copy.ts:13](../../apps/web/src/lib/charter-airport-copy.ts#L13) |
| `book.charter.quickAirportEnd` | 已走 key | 机场送机结束 | 文字 | [charter-airport-copy.ts:14](../../apps/web/src/lib/charter-airport-copy.ts#L14) |
| `book.charter.searchAirportHint` | 已走 key | 在上面的「{label}」里输入机场名称或地址（任何语言都可以，如 成田机场、Narita Airport、羽田第 3 ターミナル），选中后自动识别机场和航站楼 | 说明 | [charter-airport-copy.ts:15](../../apps/web/src/lib/charter-airport-copy.ts#L15) |
| `book.charter.matchingAirport` | 已走 key | 正在识别机场… | 文字 | [charter-airport-copy.ts:16](../../apps/web/src/lib/charter-airport-copy.ts#L16) |
| `book.charter.recognized` | 已走 key | 已识别：{place} | 文字 | [charter-airport-copy.ts:17](../../apps/web/src/lib/charter-airport-copy.ts#L17) |
| `book.charter.noAirport` | 已走 key | 没有认出这是哪个机场。可以照常询价（价格按这个地点算），也可以换一个地点 | 文字 | [charter-airport-copy.ts:18](../../apps/web/src/lib/charter-airport-copy.ts#L18) |
| `book.charter.matchFailed` | 已走 key | 机场识别暂时用不了，可以照常询价（价格按这个地点算） | 提示 | [charter-airport-copy.ts:19](../../apps/web/src/lib/charter-airport-copy.ts#L19) |
| `book.charter.anyTerminal` | 已走 key | 不指定航站楼 | 文字 | [charter-airport-copy.ts:20](../../apps/web/src/lib/charter-airport-copy.ts#L20) |
| `book.charter.terminalOptional` | 已走 key | 航站楼，选填 | 文字 | [charter-airport-copy.ts:21](../../apps/web/src/lib/charter-airport-copy.ts#L21) |
| `book.charter.terminalFreeHint` | 已走 key | 这个机场没有登记航站楼，知道的话写上（如 第 1 航站楼），不知道可以空着 | 说明 | [charter-airport-copy.ts:22](../../apps/web/src/lib/charter-airport-copy.ts#L22) |
| `book.charter.terminalFromName` | 已走 key | 已按选中地点的名称填上航站楼，不对可以改 | 名称 | [charter-airport-copy.ts:23](../../apps/web/src/lib/charter-airport-copy.ts#L23) |
| `book.charter.quickExit` | 已走 key | 改填其他地点 | 文字 | [charter-airport-copy.ts:24](../../apps/web/src/lib/charter-airport-copy.ts#L24) |
| `book.notes.flightHint` | 已走 key | 如需司机知道航班号，请填在这里 | 说明 | [charter-airport-copy.ts:25](../../apps/web/src/lib/charter-airport-copy.ts#L25) |
| `book.charter.airportTimingHint` | 已走 key | 包车从预约的上车时间开始计时，没有免费等待。建议把上车时间定在航班落地后 60–90 分钟（国内航班约 60 分钟，国际航班约 90 分钟，留出入境和取行李的时间）；航班可能延误时请再多留一些，或下单前联系客服 | 说明 | [charter-airport-copy.ts:26](../../apps/web/src/lib/charter-airport-copy.ts#L26) |
| `order.charterScenario.airportStart` | 已走 key | {airport}接机 | 文字 | [charter-airport-copy.ts:27](../../apps/web/src/lib/charter-airport-copy.ts#L27) |
| `order.charterScenario.airportEnd` | 已走 key | {airport}送机 | 文字 | [charter-airport-copy.ts:28](../../apps/web/src/lib/charter-airport-copy.ts#L28) |
| `order.charterScenario.own` | 已走 key | 单独定价，已含{end}加价 | 文字 | [charter-airport-copy.ts:29](../../apps/web/src/lib/charter-airport-copy.ts#L29) |
| `order.charterScenario.inherit` | 已走 key | 继承普通套餐价 | 文字 | [charter-airport-copy.ts:30](../../apps/web/src/lib/charter-airport-copy.ts#L30) |
| `order.charterScenario.line` | 已走 key | 机场套餐：{what}（{how}） | 文字 | [charter-airport-copy.ts:31](../../apps/web/src/lib/charter-airport-copy.ts#L31) |
| `order.charterScenario.endPickup` | 已走 key | 上车 | 文字 | [charter-airport-copy.ts:32](../../apps/web/src/lib/charter-airport-copy.ts#L32) |
| `order.charterScenario.endDropoff` | 已走 key | 下车 | 文字 | [charter-airport-copy.ts:33](../../apps/web/src/lib/charter-airport-copy.ts#L33) |
| `order.charterScenario.included` | 已走 key | 含在机场套餐里，不另加 | 文字 | [charter-airport-copy.ts:34](../../apps/web/src/lib/charter-airport-copy.ts#L34) |
| `tenant.charterAirport.title` | 已走 key | 机场套餐 | 标题 | [charter-airport-copy.ts:36](../../apps/web/src/lib/charter-airport-copy.ts#L36) |
| `tenant.charterAirport.lead` | 已走 key | 上车点在这里绑定的机场区域里 = 机场接机开始，下车点在里面 = 机场送机结束；价格页第四张表「机场套餐价」可以按机场单独定价。机场区域只用来判断上下车点在不在机场，要整块落在本商品的服务区域或上下车加价区域里。 | 说明 | [charter-airport-copy.ts:37](../../apps/web/src/lib/charter-airport-copy.ts#L37) |
| `tenant.charterAirport.leadPlatform` | 已走 key | 上车点在这些机场区域里 = 机场接机开始，下车点在里面 = 机场送机结束；机场套餐价见价格页第四张表。 | 说明 | [charter-airport-copy.ts:38](../../apps/web/src/lib/charter-airport-copy.ts#L38) |
| `tenant.charterAirport.notMigrated` | 已走 key | 迁移三层区域后可用 | 文字 | [charter-airport-copy.ts:39](../../apps/web/src/lib/charter-airport-copy.ts#L39) |
| `tenant.charterAirport.group.airportStart` | 已走 key | 机场开始（机场接机开始） | 文字 | [charter-airport-copy.ts:40](../../apps/web/src/lib/charter-airport-copy.ts#L40) |
| `tenant.charterAirport.group.airportEnd` | 已走 key | 机场结束（机场送机结束） | 文字 | [charter-airport-copy.ts:41](../../apps/web/src/lib/charter-airport-copy.ts#L41) |
| `tenant.charterAirport.scenario` | 已走 key | 场景 | 文字 | [charter-airport-copy.ts:42](../../apps/web/src/lib/charter-airport-copy.ts#L42) |
| `tenant.charterAirport.status` | 已走 key | 状态 | 文字 | [charter-airport-copy.ts:43](../../apps/web/src/lib/charter-airport-copy.ts#L43) |
| `tenant.charterAirport.scenario.airportStart` | 已走 key | 机场开始 | 文字 | [charter-airport-copy.ts:44](../../apps/web/src/lib/charter-airport-copy.ts#L44) |
| `tenant.charterAirport.scenario.airportEnd` | 已走 key | 机场结束 | 文字 | [charter-airport-copy.ts:45](../../apps/web/src/lib/charter-airport-copy.ts#L45) |
| `tenant.charterAirport.airport` | 已走 key | 机场 | 文字 | [charter-airport-copy.ts:46](../../apps/web/src/lib/charter-airport-copy.ts#L46) |
| `tenant.charterAirport.area` | 已走 key | 机场区域 | 文字 | [charter-airport-copy.ts:47](../../apps/web/src/lib/charter-airport-copy.ts#L47) |
| `tenant.charterAirport.shortName` | 已走 key | 中文简称（选填） | 名称 | [charter-airport-copy.ts:48](../../apps/web/src/lib/charter-airport-copy.ts#L48) |
| `tenant.charterAirport.shortNameHint` | 已走 key | 前台名称里的机场名，如「成田机场」；不填用主数据的中文名，最多 {max} 字 | 说明 | [charter-airport-copy.ts:49](../../apps/web/src/lib/charter-airport-copy.ts#L49) |
| `tenant.charterAirport.pickAirport` | 已走 key | 选择机场 | 文字 | [charter-airport-copy.ts:50](../../apps/web/src/lib/charter-airport-copy.ts#L50) |
| `tenant.charterAirport.pickArea` | 已走 key | 选择机场区域 | 文字 | [charter-airport-copy.ts:51](../../apps/web/src/lib/charter-airport-copy.ts#L51) |
| `tenant.charterAirport.disabledOption` | 已走 key | {name}（已停用） | 文字 | [charter-airport-copy.ts:52](../../apps/web/src/lib/charter-airport-copy.ts#L52) |
| `tenant.charterAirport.add` | 已走 key | 添加机场 | 文字 | [charter-airport-copy.ts:53](../../apps/web/src/lib/charter-airport-copy.ts#L53) |
| `tenant.charterAirport.remove` | 已走 key | 删除 | 文字 | [charter-airport-copy.ts:54](../../apps/web/src/lib/charter-airport-copy.ts#L54) |
| `tenant.charterAirport.removeLabel` | 已走 key | 删除{group}第 {index} 个机场 | 名称 | [charter-airport-copy.ts:55](../../apps/web/src/lib/charter-airport-copy.ts#L55) |
| `tenant.charterAirport.rowLabel` | 已走 key | {group}第 {index} 个机场的{field} | 名称 | [charter-airport-copy.ts:56](../../apps/web/src/lib/charter-airport-copy.ts#L56) |
| `tenant.charterAirport.save` | 已走 key | 保存机场套餐 | 文字 | [charter-airport-copy.ts:57](../../apps/web/src/lib/charter-airport-copy.ts#L57) |
| `tenant.charterAirport.saved` | 已走 key | 机场套餐已保存 | 文字 | [charter-airport-copy.ts:58](../../apps/web/src/lib/charter-airport-copy.ts#L58) |
| `tenant.charterAirport.unsaved` | 已走 key | 机场套餐有未保存的修改 | 文字 | [charter-airport-copy.ts:59](../../apps/web/src/lib/charter-airport-copy.ts#L59) |
| `tenant.charterAirport.empty` | 已走 key | 还没有绑定机场 | 空状态 | [charter-airport-copy.ts:60](../../apps/web/src/lib/charter-airport-copy.ts#L60) |
| `tenant.charterAirport.ineffective` | 已走 key | 机场区域或机场已停用，报价时这条不生效 | 文字 | [charter-airport-copy.ts:61](../../apps/web/src/lib/charter-airport-copy.ts#L61) |
| `tenant.charterAirport.loadFailed` | 已走 key | 机场套餐没有加载出来 | 提示 | [charter-airport-copy.ts:62](../../apps/web/src/lib/charter-airport-copy.ts#L62) |
| `tenant.charterAirport.retry` | 已走 key | 重试 | 文字 | [charter-airport-copy.ts:63](../../apps/web/src/lib/charter-airport-copy.ts#L63) |
| `tenant.charterAirport.reload` | 已走 key | 重新读取 | 文字 | [charter-airport-copy.ts:64](../../apps/web/src/lib/charter-airport-copy.ts#L64) |
| `tenant.charterAirport.required.airport` | 已走 key | 请选择机场 | 文字 | [charter-airport-copy.ts:65](../../apps/web/src/lib/charter-airport-copy.ts#L65) |
| `tenant.charterAirport.required.area` | 已走 key | 请选择机场区域 | 文字 | [charter-airport-copy.ts:66](../../apps/web/src/lib/charter-airport-copy.ts#L66) |
| `tenant.charterAirport.shortNameTooLong` | 已走 key | 中文简称最多 {max} 字 | 文字 | [charter-airport-copy.ts:67](../../apps/web/src/lib/charter-airport-copy.ts#L67) |
| `tenant.charterAirport.tooMany` | 已走 key | 一个场景最多绑 {max} 个机场 | 文字 | [charter-airport-copy.ts:68](../../apps/web/src/lib/charter-airport-copy.ts#L68) |
| `tenant.charterAirport.duplicateAirport` | 已走 key | 同一场景里这个机场绑了两次 | 文字 | [charter-airport-copy.ts:69](../../apps/web/src/lib/charter-airport-copy.ts#L69) |
| `tenant.charterAirport.duplicateArea` | 已走 key | 同一场景里一个机场区域只能绑一个机场 | 文字 | [charter-airport-copy.ts:70](../../apps/web/src/lib/charter-airport-copy.ts#L70) |
| `tenant.charterAirport.notSaved` | 已走 key | 没有保存。 | 文字 | [charter-airport-copy.ts:71](../../apps/web/src/lib/charter-airport-copy.ts#L71) |
| `tenant.charterAirport.fixBelow` | 已走 key | 有 {count} 处要改，见下面标红的地方。 | 文字 | [charter-airport-copy.ts:72](../../apps/web/src/lib/charter-airport-copy.ts#L72) |
| `tenant.charterAirport.versionConflict` | 已走 key | 别人刚改过这个商品，请点「重新读取」后再保存。 | 文字 | [charter-airport-copy.ts:73](../../apps/web/src/lib/charter-airport-copy.ts#L73) |
| `tenant.charterAirport.pricesExist` | 已走 key | 解绑的机场还有机场套餐价，请先在价格页删掉这些机场的机场套餐价，再解绑。 | 文字 | [charter-airport-copy.ts:74](../../apps/web/src/lib/charter-airport-copy.ts#L74) |
| `tenant.charterAirport.layoutNotMigrated` | 已走 key | 这个商品还没有迁移到三层区域，不能设机场套餐。 | 文字 | [charter-airport-copy.ts:75](../../apps/web/src/lib/charter-airport-copy.ts#L75) |
| `tenant.charterAirport.platformEmpty` | 已走 key | 没有绑定机场 | 空状态 | [charter-airport-copy.ts:76](../../apps/web/src/lib/charter-airport-copy.ts#L76) |
| `tenant.charterAirport.prices.title` | 已走 key | 机场套餐价 | 标题 | [charter-airport-copy.ts:78](../../apps/web/src/lib/charter-airport-copy.ts#L78) |
| `tenant.charterAirport.prices.lead` | 已走 key | 按场景 × 机场 × 车型组填，列是套餐时长。填了的格是单独价：替换普通套餐价，免掉这一端的上 / 下车加价；空格 = 继承（普通套餐价 + 这一端的加价），灰字是继承后的价。单独价高于继承价的格标黄。含公里、超公里、超时单价不填 = 同普通套餐。 | 说明 | [charter-airport-copy.ts:79](../../apps/web/src/lib/charter-airport-copy.ts#L79) |
| `tenant.charterAirport.prices.import` | 已走 key | 也可以用价格表导入：「机场场景」一列填「机场开始 / 机场结束」的行就是机场套餐价。 | 文字 | [charter-airport-copy.ts:80](../../apps/web/src/lib/charter-airport-copy.ts#L80) |
| `tenant.charterAirport.prices.noBindings` | 已走 key | 还没有绑定机场。先在「① 基础信息」的「机场套餐」里绑定机场，再回来填机场套餐价。 | 文字 | [charter-airport-copy.ts:81](../../apps/web/src/lib/charter-airport-copy.ts#L81) |
| `tenant.charterAirport.prices.noPackages` | 已走 key | 还没有套餐时长：先在上面「套餐价」里加套餐。 | 文字 | [charter-airport-copy.ts:82](../../apps/web/src/lib/charter-airport-copy.ts#L82) |
| `tenant.charterAirport.prices.loadFailed` | 已走 key | 机场套餐价要用的机场绑定没有加载出来 | 提示 | [charter-airport-copy.ts:83](../../apps/web/src/lib/charter-airport-copy.ts#L83) |
| `tenant.charterAirport.prices.groupHeader` | 已走 key | 车型组 | 文字 | [charter-airport-copy.ts:84](../../apps/web/src/lib/charter-airport-copy.ts#L84) |
| `tenant.charterAirport.prices.hoursHeader` | 已走 key | {hours} 小时（{currency}） | 文字 | [charter-airport-copy.ts:85](../../apps/web/src/lib/charter-airport-copy.ts#L85) |
| `tenant.charterAirport.prices.rowLabel` | 已走 key | {title} · {scenario} · {airport} · {group} · {hours} 小时 | 名称 | [charter-airport-copy.ts:86](../../apps/web/src/lib/charter-airport-copy.ts#L86) |
| `tenant.charterAirport.prices.groupRow` | 已走 key | {scenario} · {airport}（机场区域：{area}） | 文字 | [charter-airport-copy.ts:87](../../apps/web/src/lib/charter-airport-copy.ts#L87) |
| `tenant.charterAirport.prices.cellLabel` | 已走 key | {scenario} · {airport} · {group} · {hours} 小时 的单独价 | 名称 | [charter-airport-copy.ts:88](../../apps/web/src/lib/charter-airport-copy.ts#L88) |
| `tenant.charterAirport.prices.unitLabel` | 已走 key | {scenario} · {airport} · {group} · {hours} 小时 的{field} | 名称 | [charter-airport-copy.ts:89](../../apps/web/src/lib/charter-airport-copy.ts#L89) |
| `tenant.charterAirport.prices.inherit` | 已走 key | 继承：{parts} | 文字 | [charter-airport-copy.ts:90](../../apps/web/src/lib/charter-airport-copy.ts#L90) |
| `tenant.charterAirport.prices.inheritTotal` | 已走 key | 继承 {amount} | 文字 | [charter-airport-copy.ts:91](../../apps/web/src/lib/charter-airport-copy.ts#L91) |
| `tenant.charterAirport.prices.part.normal` | 已走 key | 普通 {amount} | 文字 | [charter-airport-copy.ts:92](../../apps/web/src/lib/charter-airport-copy.ts#L92) |
| `tenant.charterAirport.prices.part.pickup` | 已走 key | 上车加价 {amount} | 文字 | [charter-airport-copy.ts:93](../../apps/web/src/lib/charter-airport-copy.ts#L93) |
| `tenant.charterAirport.prices.part.dropoff` | 已走 key | 下车加价 {amount} | 文字 | [charter-airport-copy.ts:94](../../apps/web/src/lib/charter-airport-copy.ts#L94) |
| `tenant.charterAirport.prices.inheritUnknown` | 已走 key | 继承：{reason} | 文字 | [charter-airport-copy.ts:95](../../apps/web/src/lib/charter-airport-copy.ts#L95) |
| `tenant.charterAirport.prices.reason.noNormal` | 已走 key | 这个时长没有普通套餐价，空着报不出 | 文字 | [charter-airport-copy.ts:96](../../apps/web/src/lib/charter-airport-copy.ts#L96) |
| `tenant.charterAirport.prices.reason.noLocation` | 已走 key | 机场位置或区域图形没有取到，算不出继承价 | 文字 | [charter-airport-copy.ts:97](../../apps/web/src/lib/charter-airport-copy.ts#L97) |
| `tenant.charterAirport.prices.reason.noSurcharge` | 已走 key | 这一端没有能用的上 / 下车加价，空着报不出 | 文字 | [charter-airport-copy.ts:98](../../apps/web/src/lib/charter-airport-copy.ts#L98) |
| `tenant.charterAirport.prices.higher` | 已走 key | 高于继承价 {amount} | 文字 | [charter-airport-copy.ts:99](../../apps/web/src/lib/charter-airport-copy.ts#L99) |
| `tenant.charterAirport.prices.units` | 已走 key | 单价 | 文字 | [charter-airport-copy.ts:100](../../apps/web/src/lib/charter-airport-copy.ts#L100) |
| `tenant.charterAirport.prices.unitsOpen` | 已走 key | 展开单价：{label} | 文字 | [charter-airport-copy.ts:101](../../apps/web/src/lib/charter-airport-copy.ts#L101) |
| `tenant.charterAirport.prices.unitsHint` | 已走 key | 不填 = 同普通套餐 | 说明 | [charter-airport-copy.ts:102](../../apps/web/src/lib/charter-airport-copy.ts#L102) |
| `tenant.charterAirport.prices.field.price` | 已走 key | 单独价 | 文字 | [charter-airport-copy.ts:103](../../apps/web/src/lib/charter-airport-copy.ts#L103) |
| `tenant.charterAirport.prices.field.km` | 已走 key | 含公里 | 文字 | [charter-airport-copy.ts:104](../../apps/web/src/lib/charter-airport-copy.ts#L104) |
| `tenant.charterAirport.prices.field.overKm` | 已走 key | 超公里每公里 | 文字 | [charter-airport-copy.ts:105](../../apps/web/src/lib/charter-airport-copy.ts#L105) |
| `tenant.charterAirport.prices.field.overtime` | 已走 key | 超时每小时 | 文字 | [charter-airport-copy.ts:106](../../apps/web/src/lib/charter-airport-copy.ts#L106) |
| `tenant.charterAirport.prices.priceRequired` | 已走 key | 填了单价就要填单独价（单价只在单独定价时有用） | 提示 | [charter-airport-copy.ts:107](../../apps/web/src/lib/charter-airport-copy.ts#L107) |
| `tenant.charterAirport.prices.kmInvalid` | 已走 key | 含公里请填 1–{max} 的整数 | 提示 | [charter-airport-copy.ts:108](../../apps/web/src/lib/charter-airport-copy.ts#L108) |
| `tenant.charterAirport.prices.otherSegments` | 已走 key | 另有 {count} 段其他日期的价格，用价格表导入导出修改 | 文字 | [charter-airport-copy.ts:109](../../apps/web/src/lib/charter-airport-copy.ts#L109) |
| `tenant.charterAirport.prices.unsaved` | 已走 key | 改过，未保存 | 文字 | [charter-airport-copy.ts:110](../../apps/web/src/lib/charter-airport-copy.ts#L110) |
| `tenant.charterAirport.prices.deleted` | 已走 key | 将删除，改回继承 | 文字 | [charter-airport-copy.ts:111](../../apps/web/src/lib/charter-airport-copy.ts#L111) |
| `tenant.charterAirport.prices.enabled` | 已走 key | 启用 | 文字 | [charter-airport-copy.ts:112](../../apps/web/src/lib/charter-airport-copy.ts#L112) |
| `tenant.charterAirport.prices.disabled` | 已走 key | 已停用 | 文字 | [charter-airport-copy.ts:113](../../apps/web/src/lib/charter-airport-copy.ts#L113) |
| `tenant.charterAirport.prices.upcoming` | 已走 key | {date} 起生效 | 文字 | [charter-airport-copy.ts:114](../../apps/web/src/lib/charter-airport-copy.ts#L114) |
| `tenant.charterAirport.prices.expired` | 已走 key | 已过期 | 文字 | [charter-airport-copy.ts:115](../../apps/web/src/lib/charter-airport-copy.ts#L115) |
| `tenant.charterAirport.prices.expiring` | 已走 key | {date} 到期 | 文字 | [charter-airport-copy.ts:116](../../apps/web/src/lib/charter-airport-copy.ts#L116) |
| `tenant.charterAirport.prices.overlap` | 已走 key | 和这一格别的日期的价格重叠 | 文字 | [charter-airport-copy.ts:117](../../apps/web/src/lib/charter-airport-copy.ts#L117) |
| `tenant.charterAirport.prices.ineffective` | 已走 key | 绑定已停用，报价时不生效 | 文字 | [charter-airport-copy.ts:118](../../apps/web/src/lib/charter-airport-copy.ts#L118) |
| `order.charterScenario.airportStart~2` | 已走 key | {airport} pickup | 文字 | [charter-airport-copy.ts:168](../../apps/web/src/lib/charter-airport-copy.ts#L168) |
| `order.charterScenario.airportEnd~2` | 已走 key | {airport} drop-off | 文字 | [charter-airport-copy.ts:169](../../apps/web/src/lib/charter-airport-copy.ts#L169) |
| `order.charterScenario.own~2` | 已走 key | Priced separately, includes the {end} surcharge | 文字 | [charter-airport-copy.ts:170](../../apps/web/src/lib/charter-airport-copy.ts#L170) |
| `order.charterScenario.inherit~2` | 已走 key | Uses the regular package price | 文字 | [charter-airport-copy.ts:171](../../apps/web/src/lib/charter-airport-copy.ts#L171) |
| `order.charterScenario.line~2` | 已走 key | Airport package: {what} ({how}) | 文字 | [charter-airport-copy.ts:172](../../apps/web/src/lib/charter-airport-copy.ts#L172) |
| `order.charterScenario.endPickup~2` | 已走 key | pickup | 文字 | [charter-airport-copy.ts:173](../../apps/web/src/lib/charter-airport-copy.ts#L173) |
| `order.charterScenario.endDropoff~2` | 已走 key | drop-off | 文字 | [charter-airport-copy.ts:174](../../apps/web/src/lib/charter-airport-copy.ts#L174) |
| `order.charterScenario.included~2` | 已走 key | Included in the airport package, no extra charge | 文字 | [charter-airport-copy.ts:175](../../apps/web/src/lib/charter-airport-copy.ts#L175) |
| `tenant.charterAirport.title~2` | 已走 key | Airport packages | 标题 | [charter-airport-copy.ts:176](../../apps/web/src/lib/charter-airport-copy.ts#L176) |
| `tenant.charterAirport.lead~2` | 已走 key | Pickup inside an airport area bound here = starts with airport pickup; drop-off inside = ends with airport drop-off. The fourth table on the prices page, “Airport package prices”, can price by airport. Airport areas only decide whether pickup or drop-off is at the airport, and must lie entirely within this product’s service areas or pickup/drop-off surcharge areas. | 说明 | [charter-airport-copy.ts:177](../../apps/web/src/lib/charter-airport-copy.ts#L177) |
| `tenant.charterAirport.leadPlatform~2` | 已走 key | Pickup inside these airport areas = starts with airport pickup; drop-off inside = ends with airport drop-off. See the fourth table on the prices page for airport package prices. | 说明 | [charter-airport-copy.ts:178](../../apps/web/src/lib/charter-airport-copy.ts#L178) |
| `tenant.charterAirport.notMigrated~2` | 已走 key | Available after migrating to the three area layers | 文字 | [charter-airport-copy.ts:179](../../apps/web/src/lib/charter-airport-copy.ts#L179) |
| `tenant.charterAirport.group.airportStart~2` | 已走 key | Airport start (starts with airport pickup) | 文字 | [charter-airport-copy.ts:180](../../apps/web/src/lib/charter-airport-copy.ts#L180) |
| `tenant.charterAirport.group.airportEnd~2` | 已走 key | Airport end (ends with airport drop-off) | 文字 | [charter-airport-copy.ts:181](../../apps/web/src/lib/charter-airport-copy.ts#L181) |
| `tenant.charterAirport.scenario~2` | 已走 key | Scenario | 文字 | [charter-airport-copy.ts:182](../../apps/web/src/lib/charter-airport-copy.ts#L182) |
| `tenant.charterAirport.status~2` | 已走 key | Status | 文字 | [charter-airport-copy.ts:183](../../apps/web/src/lib/charter-airport-copy.ts#L183) |
| `tenant.charterAirport.scenario.airportStart~2` | 已走 key | Airport start | 文字 | [charter-airport-copy.ts:184](../../apps/web/src/lib/charter-airport-copy.ts#L184) |
| `tenant.charterAirport.scenario.airportEnd~2` | 已走 key | Airport end | 文字 | [charter-airport-copy.ts:185](../../apps/web/src/lib/charter-airport-copy.ts#L185) |
| `tenant.charterAirport.airport~2` | 已走 key | Airport | 文字 | [charter-airport-copy.ts:186](../../apps/web/src/lib/charter-airport-copy.ts#L186) |
| `tenant.charterAirport.area~2` | 已走 key | Airport area | 文字 | [charter-airport-copy.ts:187](../../apps/web/src/lib/charter-airport-copy.ts#L187) |
| `tenant.charterAirport.shortName~2` | 已走 key | Chinese short name (optional) | 名称 | [charter-airport-copy.ts:188](../../apps/web/src/lib/charter-airport-copy.ts#L188) |
| `tenant.charterAirport.shortNameHint~2` | 已走 key | The airport name in the customer-facing name, e.g. “成田机场”; if empty, the master data’s Chinese name is used. Up to {max} characters | 说明 | [charter-airport-copy.ts:189](../../apps/web/src/lib/charter-airport-copy.ts#L189) |
| `tenant.charterAirport.pickAirport~2` | 已走 key | Choose an airport | 文字 | [charter-airport-copy.ts:190](../../apps/web/src/lib/charter-airport-copy.ts#L190) |
| `tenant.charterAirport.pickArea~2` | 已走 key | Choose an airport area | 文字 | [charter-airport-copy.ts:191](../../apps/web/src/lib/charter-airport-copy.ts#L191) |
| `tenant.charterAirport.disabledOption~2` | 已走 key | {name} (disabled) | 文字 | [charter-airport-copy.ts:192](../../apps/web/src/lib/charter-airport-copy.ts#L192) |
| `tenant.charterAirport.add~2` | 已走 key | Add airport | 文字 | [charter-airport-copy.ts:193](../../apps/web/src/lib/charter-airport-copy.ts#L193) |
| `tenant.charterAirport.remove~2` | 已走 key | Delete | 文字 | [charter-airport-copy.ts:194](../../apps/web/src/lib/charter-airport-copy.ts#L194) |
| `tenant.charterAirport.removeLabel~2` | 已走 key | Delete airport {index} of {group} | 名称 | [charter-airport-copy.ts:195](../../apps/web/src/lib/charter-airport-copy.ts#L195) |
| `tenant.charterAirport.rowLabel~2` | 已走 key | {field} of airport {index} in {group} | 名称 | [charter-airport-copy.ts:196](../../apps/web/src/lib/charter-airport-copy.ts#L196) |
| `tenant.charterAirport.save~2` | 已走 key | Save airport packages | 文字 | [charter-airport-copy.ts:197](../../apps/web/src/lib/charter-airport-copy.ts#L197) |
| `tenant.charterAirport.saved~2` | 已走 key | Airport packages saved | 文字 | [charter-airport-copy.ts:198](../../apps/web/src/lib/charter-airport-copy.ts#L198) |
| `tenant.charterAirport.unsaved~2` | 已走 key | Airport packages have unsaved changes | 文字 | [charter-airport-copy.ts:199](../../apps/web/src/lib/charter-airport-copy.ts#L199) |
| `tenant.charterAirport.empty~2` | 已走 key | No airports bound yet | 空状态 | [charter-airport-copy.ts:200](../../apps/web/src/lib/charter-airport-copy.ts#L200) |
| `tenant.charterAirport.ineffective~2` | 已走 key | The airport area or airport is disabled, so this doesn’t apply to quotes | 文字 | [charter-airport-copy.ts:201](../../apps/web/src/lib/charter-airport-copy.ts#L201) |
| `tenant.charterAirport.loadFailed~2` | 已走 key | Airport packages couldn’t be loaded | 提示 | [charter-airport-copy.ts:202](../../apps/web/src/lib/charter-airport-copy.ts#L202) |
| `tenant.charterAirport.retry~2` | 已走 key | Try again | 文字 | [charter-airport-copy.ts:203](../../apps/web/src/lib/charter-airport-copy.ts#L203) |
| `tenant.charterAirport.reload~2` | 已走 key | Reload | 文字 | [charter-airport-copy.ts:204](../../apps/web/src/lib/charter-airport-copy.ts#L204) |
| `tenant.charterAirport.required.airport~2` | 已走 key | Choose an airport | 文字 | [charter-airport-copy.ts:205](../../apps/web/src/lib/charter-airport-copy.ts#L205) |
| `tenant.charterAirport.required.area~2` | 已走 key | Choose an airport area | 文字 | [charter-airport-copy.ts:206](../../apps/web/src/lib/charter-airport-copy.ts#L206) |
| `tenant.charterAirport.shortNameTooLong~2` | 已走 key | The Chinese short name can have at most {max} characters | 文字 | [charter-airport-copy.ts:207](../../apps/web/src/lib/charter-airport-copy.ts#L207) |
| `tenant.charterAirport.tooMany~2` | 已走 key | A scenario can bind at most {max} airports | 文字 | [charter-airport-copy.ts:208](../../apps/web/src/lib/charter-airport-copy.ts#L208) |
| `tenant.charterAirport.duplicateAirport~2` | 已走 key | This airport is bound twice in the same scenario | 文字 | [charter-airport-copy.ts:209](../../apps/web/src/lib/charter-airport-copy.ts#L209) |
| `tenant.charterAirport.duplicateArea~2` | 已走 key | In one scenario, an airport area can be bound to only one airport | 文字 | [charter-airport-copy.ts:210](../../apps/web/src/lib/charter-airport-copy.ts#L210) |
| `tenant.charterAirport.notSaved~2` | 已走 key | Not saved. | 文字 | [charter-airport-copy.ts:211](../../apps/web/src/lib/charter-airport-copy.ts#L211) |
| `tenant.charterAirport.fixBelow~2` | 已走 key | {count} item(s) to fix; see the red marks below. | 文字 | [charter-airport-copy.ts:212](../../apps/web/src/lib/charter-airport-copy.ts#L212) |
| `tenant.charterAirport.versionConflict~2` | 已走 key | Someone just changed this product. Click “Reload” and save again. | 文字 | [charter-airport-copy.ts:213](../../apps/web/src/lib/charter-airport-copy.ts#L213) |
| `tenant.charterAirport.pricesExist~2` | 已走 key | The unbound airport still has airport package prices. Delete them on the prices page first, then unbind. | 文字 | [charter-airport-copy.ts:214](../../apps/web/src/lib/charter-airport-copy.ts#L214) |
| `tenant.charterAirport.layoutNotMigrated~2` | 已走 key | This product hasn’t been migrated to the three area layers, so airport packages can’t be set. | 文字 | [charter-airport-copy.ts:215](../../apps/web/src/lib/charter-airport-copy.ts#L215) |
| `tenant.charterAirport.platformEmpty~2` | 已走 key | No airports bound | 空状态 | [charter-airport-copy.ts:216](../../apps/web/src/lib/charter-airport-copy.ts#L216) |
| `tenant.charterAirport.prices.title~2` | 已走 key | Airport package prices | 标题 | [charter-airport-copy.ts:217](../../apps/web/src/lib/charter-airport-copy.ts#L217) |
| `tenant.charterAirport.prices.lead~2` | 已走 key | Fill by scenario × airport × vehicle group; columns are package hours. A filled cell is a separate price: it replaces the regular package price and waives this end’s pickup/drop-off surcharge. Empty = inherited (regular package price + this end’s surcharge), shown in grey. Separate prices above the inherited price are highlighted. Unit prices for included km, extra km and overtime left empty = same as the regular package. | 说明 | [charter-airport-copy.ts:218](../../apps/web/src/lib/charter-airport-copy.ts#L218) |
| `tenant.charterAirport.prices.import~2` | 已走 key | You can also import with the price sheet: rows whose “Airport scenario” column is “Airport start / Airport end” are airport package prices. | 文字 | [charter-airport-copy.ts:219](../../apps/web/src/lib/charter-airport-copy.ts#L219) |
| `tenant.charterAirport.prices.noBindings~2` | 已走 key | No airports bound yet. Bind airports under “Airport packages” in “① Basics” first, then come back to fill airport package prices. | 文字 | [charter-airport-copy.ts:220](../../apps/web/src/lib/charter-airport-copy.ts#L220) |
| `tenant.charterAirport.prices.noPackages~2` | 已走 key | No package hours yet: add packages under “Package prices” above first. | 文字 | [charter-airport-copy.ts:221](../../apps/web/src/lib/charter-airport-copy.ts#L221) |
| `tenant.charterAirport.prices.loadFailed~2` | 已走 key | The airport bindings needed for airport package prices couldn’t be loaded | 提示 | [charter-airport-copy.ts:222](../../apps/web/src/lib/charter-airport-copy.ts#L222) |
| `tenant.charterAirport.prices.groupHeader~2` | 已走 key | Vehicle group | 文字 | [charter-airport-copy.ts:223](../../apps/web/src/lib/charter-airport-copy.ts#L223) |
| `tenant.charterAirport.prices.hoursHeader~2` | 已走 key | {hours} h ({currency}) | 文字 | [charter-airport-copy.ts:224](../../apps/web/src/lib/charter-airport-copy.ts#L224) |
| `tenant.charterAirport.prices.rowLabel~2` | 已走 key | {title} · {scenario} · {airport} · {group} · {hours} h | 名称 | [charter-airport-copy.ts:225](../../apps/web/src/lib/charter-airport-copy.ts#L225) |
| `tenant.charterAirport.prices.groupRow~2` | 已走 key | {scenario} · {airport} (airport area: {area}) | 文字 | [charter-airport-copy.ts:226](../../apps/web/src/lib/charter-airport-copy.ts#L226) |
| `tenant.charterAirport.prices.cellLabel~2` | 已走 key | Separate price for {scenario} · {airport} · {group} · {hours} h | 名称 | [charter-airport-copy.ts:227](../../apps/web/src/lib/charter-airport-copy.ts#L227) |
| `tenant.charterAirport.prices.unitLabel~2` | 已走 key | {field} for {scenario} · {airport} · {group} · {hours} h | 名称 | [charter-airport-copy.ts:228](../../apps/web/src/lib/charter-airport-copy.ts#L228) |
| `tenant.charterAirport.prices.inherit~2` | 已走 key | Inherited: {parts} | 文字 | [charter-airport-copy.ts:229](../../apps/web/src/lib/charter-airport-copy.ts#L229) |
| `tenant.charterAirport.prices.inheritTotal~2` | 已走 key | Inherited {amount} | 文字 | [charter-airport-copy.ts:230](../../apps/web/src/lib/charter-airport-copy.ts#L230) |
| `tenant.charterAirport.prices.part.normal~2` | 已走 key | regular {amount} | 文字 | [charter-airport-copy.ts:231](../../apps/web/src/lib/charter-airport-copy.ts#L231) |
| `tenant.charterAirport.prices.part.pickup~2` | 已走 key | pickup surcharge {amount} | 文字 | [charter-airport-copy.ts:232](../../apps/web/src/lib/charter-airport-copy.ts#L232) |
| `tenant.charterAirport.prices.part.dropoff~2` | 已走 key | drop-off surcharge {amount} | 文字 | [charter-airport-copy.ts:233](../../apps/web/src/lib/charter-airport-copy.ts#L233) |
| `tenant.charterAirport.prices.inheritUnknown~2` | 已走 key | Inherited: {reason} | 文字 | [charter-airport-copy.ts:234](../../apps/web/src/lib/charter-airport-copy.ts#L234) |
| `tenant.charterAirport.prices.reason.noNormal~2` | 已走 key | No regular package price for these hours, so empty can’t quote | 文字 | [charter-airport-copy.ts:235](../../apps/web/src/lib/charter-airport-copy.ts#L235) |
| `tenant.charterAirport.prices.reason.noLocation~2` | 已走 key | The airport location or area shape couldn’t be obtained, so the inherited price can’t be calculated | 文字 | [charter-airport-copy.ts:236](../../apps/web/src/lib/charter-airport-copy.ts#L236) |
| `tenant.charterAirport.prices.reason.noSurcharge~2` | 已走 key | This end has no usable pickup/drop-off surcharge, so empty can’t quote | 文字 | [charter-airport-copy.ts:237](../../apps/web/src/lib/charter-airport-copy.ts#L237) |
| `tenant.charterAirport.prices.higher~2` | 已走 key | Higher than inherited {amount} | 文字 | [charter-airport-copy.ts:238](../../apps/web/src/lib/charter-airport-copy.ts#L238) |
| `tenant.charterAirport.prices.units~2` | 已走 key | Unit prices | 文字 | [charter-airport-copy.ts:239](../../apps/web/src/lib/charter-airport-copy.ts#L239) |
| `tenant.charterAirport.prices.unitsOpen~2` | 已走 key | Show unit prices: {label} | 文字 | [charter-airport-copy.ts:240](../../apps/web/src/lib/charter-airport-copy.ts#L240) |
| `tenant.charterAirport.prices.unitsHint~2` | 已走 key | Empty = same as the regular package | 说明 | [charter-airport-copy.ts:241](../../apps/web/src/lib/charter-airport-copy.ts#L241) |
| `tenant.charterAirport.prices.field.price~2` | 已走 key | Separate price | 文字 | [charter-airport-copy.ts:242](../../apps/web/src/lib/charter-airport-copy.ts#L242) |
| `tenant.charterAirport.prices.field.km~2` | 已走 key | Included km | 文字 | [charter-airport-copy.ts:243](../../apps/web/src/lib/charter-airport-copy.ts#L243) |
| `tenant.charterAirport.prices.field.overKm~2` | 已走 key | Extra per km | 文字 | [charter-airport-copy.ts:244](../../apps/web/src/lib/charter-airport-copy.ts#L244) |
| `tenant.charterAirport.prices.field.overtime~2` | 已走 key | Overtime per hour | 文字 | [charter-airport-copy.ts:245](../../apps/web/src/lib/charter-airport-copy.ts#L245) |
| `tenant.charterAirport.prices.priceRequired~2` | 已走 key | Unit prices need a separate price (unit prices only apply to separate pricing) | 提示 | [charter-airport-copy.ts:246](../../apps/web/src/lib/charter-airport-copy.ts#L246) |
| `tenant.charterAirport.prices.kmInvalid~2` | 已走 key | Included km must be a whole number from 1 to {max} | 提示 | [charter-airport-copy.ts:247](../../apps/web/src/lib/charter-airport-copy.ts#L247) |
| `tenant.charterAirport.prices.otherSegments~2` | 已走 key | {count} more price period(s) on other dates; change them with price sheet import/export | 文字 | [charter-airport-copy.ts:248](../../apps/web/src/lib/charter-airport-copy.ts#L248) |
| `tenant.charterAirport.prices.unsaved~2` | 已走 key | Changed, unsaved | 文字 | [charter-airport-copy.ts:249](../../apps/web/src/lib/charter-airport-copy.ts#L249) |
| `tenant.charterAirport.prices.deleted~2` | 已走 key | Will be deleted, back to inherited | 文字 | [charter-airport-copy.ts:250](../../apps/web/src/lib/charter-airport-copy.ts#L250) |
| `tenant.charterAirport.prices.enabled~2` | 已走 key | Active | 文字 | [charter-airport-copy.ts:251](../../apps/web/src/lib/charter-airport-copy.ts#L251) |
| `tenant.charterAirport.prices.disabled~2` | 已走 key | Disabled | 文字 | [charter-airport-copy.ts:252](../../apps/web/src/lib/charter-airport-copy.ts#L252) |
| `tenant.charterAirport.prices.upcoming~2` | 已走 key | Effective from {date} | 文字 | [charter-airport-copy.ts:253](../../apps/web/src/lib/charter-airport-copy.ts#L253) |
| `tenant.charterAirport.prices.expired~2` | 已走 key | Expired | 文字 | [charter-airport-copy.ts:254](../../apps/web/src/lib/charter-airport-copy.ts#L254) |
| `tenant.charterAirport.prices.expiring~2` | 已走 key | Expires {date} | 文字 | [charter-airport-copy.ts:255](../../apps/web/src/lib/charter-airport-copy.ts#L255) |
| `tenant.charterAirport.prices.overlap~2` | 已走 key | Overlaps another period of this cell | 文字 | [charter-airport-copy.ts:256](../../apps/web/src/lib/charter-airport-copy.ts#L256) |
| `tenant.charterAirport.prices.ineffective~2` | 已走 key | Binding disabled, doesn’t apply to quotes | 文字 | [charter-airport-copy.ts:257](../../apps/web/src/lib/charter-airport-copy.ts#L257) |

## 包车三层区域的价格页模型（charter-layers.ts）

用在：供应商后台 · 商品编辑；运营后台 · 商品（只读查看）

文件：`apps/web/src/lib/charter-layers.ts`

| key | 状态 | 中文 | 类型 | 位置 |
| --- | --- | --- | --- | --- |
| `charter-layers.4b64d28f` | 写死 | 行程加价 | 文字 | [charter-layers.ts:30](../../apps/web/src/lib/charter-layers.ts#L30)、43 行 |
| `charter-layers.24210ca8` | 写死 | 上车加价 | 文字 | [charter-layers.ts:33](../../apps/web/src/lib/charter-layers.ts#L33) |
| `charter-layers.a36c4b87` | 写死 | 下车加价 | 文字 | [charter-layers.ts:36](../../apps/web/src/lib/charter-layers.ts#L36) |
| `charter-layers.0b1f8899` | 写死 | 上下车加价 | 文字 | [charter-layers.ts:46](../../apps/web/src/lib/charter-layers.ts#L46) |
| `charter-layers.aee2f9ca` | 写死 | 套餐价 | 文字 | [charter-layers.ts:49](../../apps/web/src/lib/charter-layers.ts#L49) |
| `charter-layers.894122e3` | 写死 | 空 = 不报价 | 文字 | [charter-layers.ts:52](../../apps/web/src/lib/charter-layers.ts#L52) |
| `charter-layers.578e31f5` | 写死 | 旧的按区域套餐价（只读，迁移前的数据） | 文字 | [charter-layers.ts:55](../../apps/web/src/lib/charter-layers.ts#L55) |
| `charter-layers.2c930c13` | 写死 | 基础价区域，不能设上下车加价 | 文字 | [charter-layers.ts:58](../../apps/web/src/lib/charter-layers.ts#L58) |
| `charter-layers.fd5a3015` | 写死 | 这个区域是商品的基础价区域（服务区域），在这里上下车不加价，不能再设上下车加价。 | 文字 | [charter-layers.ts:61](../../apps/web/src/lib/charter-layers.ts#L61) |
| `charter-layers.5c3f6d33` | 写死 | 删除这一行 | 文字 | [charter-layers.ts:64](../../apps/web/src/lib/charter-layers.ts#L64) |
| `charter-layers.39e16c9e` | 写死 | 所有套餐 | 文字 | [charter-layers.ts:67](../../apps/web/src/lib/charter-layers.ts#L67) |
| `charter-layers.7af58208` | 写死 | {count} 格没填 | 文字 | [charter-layers.ts:71](../../apps/web/src/lib/charter-layers.ts#L71) |
| `charter-layers.eadb348e` | 写死 | 迁移差异 {count} 条 | 文字 | [charter-layers.ts:72](../../apps/web/src/lib/charter-layers.ts#L72) |
| `charter-layers.590a8735` | 写死 | 请填开始日期 | 文字 | [charter-layers.ts:180](../../apps/web/src/lib/charter-layers.ts#L180) |
| `charter-layers.5d3cd4ab` | 写死 | 这不是一个日期，请按 2026-10-08 的格式填写 | 文字 | [charter-layers.ts:181](../../apps/web/src/lib/charter-layers.ts#L181)、182 行 |
| `charter-layers.f73c6b07` | 写死 | 结束日期不能早于开始日期 | 文字 | [charter-layers.ts:183](../../apps/web/src/lib/charter-layers.ts#L183) |
| `charter-layers.13e81024` | 写死 | 将删除 | 文字 | [charter-layers.ts:300](../../apps/web/src/lib/charter-layers.ts#L300) |
| `charter-layers.b039e9ef` | 写死 | 和别的加价日期重叠 | 文字 | [charter-layers.ts:302](../../apps/web/src/lib/charter-layers.ts#L302) |
| `charter-layers.0651fc29` | 写死 | 新的，未保存 | 文字 | [charter-layers.ts:303](../../apps/web/src/lib/charter-layers.ts#L303) |
| `charter-layers.661e7c78` | 写死 | 改过，未保存 | 文字 | [charter-layers.ts:304](../../apps/web/src/lib/charter-layers.ts#L304) |
| `charter-layers.b30d1d32` | 写死 | 没填 | 文字 | [charter-layers.ts:306](../../apps/web/src/lib/charter-layers.ts#L306) |
| `charter-layers.357aa1bd` | 写死 | 已停用 | 文字 | [charter-layers.ts:307](../../apps/web/src/lib/charter-layers.ts#L307) |
| `charter-layers.1dce79b8` | 写死 | 已过期 | 文字 | [charter-layers.ts:308](../../apps/web/src/lib/charter-layers.ts#L308) |
| `charter-layers.e7de9457` | 写死 | {validFrom} 起生效 | 文字 | [charter-layers.ts:309](../../apps/web/src/lib/charter-layers.ts#L309) |
| `charter-layers.737c92bb` | 写死 | 生效中，{validTo} 到期 | 文字 | [charter-layers.ts:310](../../apps/web/src/lib/charter-layers.ts#L310) |
| `charter-layers.09757216` | 写死 | 生效中 | 文字 | [charter-layers.ts:311](../../apps/web/src/lib/charter-layers.ts#L311) |
| `charter-layers.a8c960ad` | 写死 | 重叠约 {km2} 平方公里 | 文字 | [charter-layers.ts:341](../../apps/web/src/lib/charter-layers.ts#L341) |
| `charter-layers.ac3fdf98` | 写死 | 基础价区域「{a}」和上下车加价的区域「{b}」{area}：在基础价区域里上下车不加价，两者不能重叠。请先在区域页面切掉重叠的部分 | 文字 | [charter-layers.ts:342](../../apps/web/src/lib/charter-layers.ts#L342) |
| `charter-layers.19432972` | 写死 | 基础价区域 | 文字 | [charter-layers.ts:343](../../apps/web/src/lib/charter-layers.ts#L343) |
| `charter-layers.2840064a` | 写死 | 上下车加价的区域 | 文字 | [charter-layers.ts:343](../../apps/web/src/lib/charter-layers.ts#L343) |
| `charter-layers.3b6df015` | 写死 | 行程加价的区域 | 文字 | [charter-layers.ts:343](../../apps/web/src/lib/charter-layers.ts#L343) |
| `charter-layers.8d1610e7` | 写死 | 「{a}」和「{b}」{area}：同一个商品的{where}不能重叠（一个点只能有一个答案）。请先在区域页面切掉重叠的部分 | 文字 | [charter-layers.ts:344](../../apps/web/src/lib/charter-layers.ts#L344) |

## 供应商后台的界面语言（console-lang.ts）

用在：供应商后台 · Webhook 设置（运营后台的推送记录也在这里）；供应商后台 · 价格规则总览；供应商后台 · 企业信息；供应商后台 · 公司；供应商后台 · 区域列表；供应商后台 · 区域地图（运营后台也用）；供应商后台 · 区域编辑；供应商后台 · 司机和车辆；供应商后台 · 商品列表；供应商后台 · 商品编辑；供应商后台 · 工单；供应商后台 · 收款账户；供应商后台 · 救援单和扣款；供应商后台 · 服务表现；供应商后台 · 订单（列表、详情）；供应商后台 · 账单；供应商后台 · 通知（运营后台的通知中心、通知模板也在这里）；供应商后台 · 首页；司机页 · 司机任务页；官网（客人预订） · 多日行程报价页（/book/trip）；官网（客人预订） · 官网外框（页头、页脚、出错页）；官网（客人预订） · 旧预订地址跳转；官网（客人预订） · 法律文案（特定商取引法に基づく表記、キャンセルポリシー、プライバシーポリシー）；官网（客人预订） · 订单页（查订单、管理订单）；官网（客人预订） · 预订页（/book）；嵌入预订（合作网站上的组件和嵌入页） · 嵌入预订页（合作网站里的预订页）；登录和账号（两个后台共用） · 两步验证；登录和账号（两个后台共用） · 修改密码；登录和账号（两个后台共用） · 找不到页面；登录和账号（两个后台共用） · 登录；登录和账号（两个后台共用） · 设置密码（接受邀请、重设密码）；运营后台 · 主数据 · 地点；运营后台 · 主数据 · 城市；运营后台 · 主数据 · 车型组和附加服务；运营后台 · 主数据列表（城市、地点、车型组、附加服务）；运营后台 · 主数据编辑（共用表单）；运营后台 · 人工报价；运营后台 · 供应商（列表、新建、详情）；运营后台 · 共享区域去重；运营后台 · 取消政策；运营后台 · 商品（只读查看）；运营后台 · 处理导入的机场；运营后台 · 官网设置；运营后台 · 嵌入组件；运营后台 · 工单详情；运营后台 · 工单（列表、新建）；运营后台 · 常用线路（列表、新建、详情）；运营后台 · 平台员工；运营后台 · 异常队列；运营后台 · 待审核；运营后台 · 报价试算；运营后台 · 收款账户审核和银行文件；运营后台 · 救援；运营后台 · 未覆盖需求；运营后台 · 汇率；运营后台 · 渠道；运营后台 · 系统设置（审计日志、系统状态）；运营后台 · 订单（列表、详情）；运营后台 · 财务结算（账单、付款批次）；运营后台 · 账号安全和角色；运营后台 · 资质审核；运营后台 · 赔付表；运营后台 · 首页

文件：`apps/web/src/lib/console-lang.ts`

| key | 状态 | 中文 | 类型 | 位置 |
| --- | --- | --- | --- | --- |
| `console-lang.d64a0226` | 写死 | 中文 | 文字 | [console-lang.ts:13](../../apps/web/src/lib/console-lang.ts#L13) |

## 「复制」没复制成功时的提示（copy-text-texts.ts）

用在：供应商后台 · 区域编辑；供应商后台 · 收款账户；官网（客人预订） · 订单页（查订单、管理订单）；登录和账号（两个后台共用） · 两步验证；登录和账号（两个后台共用） · 修改密码；运营后台 · 系统设置（审计日志、系统状态）；运营后台 · 账号安全和角色

文件：`apps/web/src/lib/copy-text-texts.ts`

| key | 状态 | 中文 | 类型 | 位置 |
| --- | --- | --- | --- | --- |
| `copy-text.copied` | 已走 key | 已复制 | 文字 | [copy-text-texts.ts:12](../../apps/web/src/lib/copy-text-texts.ts#L12) |
| `copy-text.failedTitle` | 已走 key | 没有复制成功 | 标题 | [copy-text-texts.ts:13](../../apps/web/src/lib/copy-text-texts.ts#L13) |
| `copy-text.done` | 已走 key | 我已经复制好了 | 文字 | [copy-text-texts.ts:14](../../apps/web/src/lib/copy-text-texts.ts#L14) |
| `copy-text.failedBody` | 已走 key | 浏览器没有允许自动复制。内容在下面，已经全选好了，请按 Ctrl + C（Mac 上是 ⌘ + C）复制，再粘贴到别处存好。 | 提示 | [copy-text-texts.ts:15](../../apps/web/src/lib/copy-text-texts.ts#L15) |
| `copy-text.boxLabel` | 已走 key | 要复制的内容 | 名称 | [copy-text-texts.ts:16](../../apps/web/src/lib/copy-text-texts.ts#L16) |

## 派车、司机 H5、Webhook 页面上的显示（dispatch-display.ts）

用在：供应商后台 · Webhook 设置（运营后台的推送记录也在这里）；供应商后台 · 价格规则总览；供应商后台 · 企业信息；供应商后台 · 公司；供应商后台 · 区域列表；供应商后台 · 区域地图（运营后台也用）；供应商后台 · 区域编辑；供应商后台 · 司机和车辆；供应商后台 · 商品列表；供应商后台 · 商品编辑；供应商后台 · 工单；供应商后台 · 收款账户；供应商后台 · 救援单和扣款；供应商后台 · 服务表现；供应商后台 · 订单（列表、详情）；供应商后台 · 账单；供应商后台 · 通知（运营后台的通知中心、通知模板也在这里）；供应商后台 · 首页；司机页 · 司机任务页；官网（客人预订） · 多日行程报价页（/book/trip）；官网（客人预订） · 官网外框（页头、页脚、出错页）；官网（客人预订） · 旧预订地址跳转；官网（客人预订） · 法律文案（特定商取引法に基づく表記、キャンセルポリシー、プライバシーポリシー）；官网（客人预订） · 订单页（查订单、管理订单）；官网（客人预订） · 预订页（/book）；嵌入预订（合作网站上的组件和嵌入页） · 嵌入预订页（合作网站里的预订页）；登录和账号（两个后台共用） · 修改密码；登录和账号（两个后台共用） · 找不到页面；运营后台 · 主数据 · 车型组和附加服务；运营后台 · 主数据列表（城市、地点、车型组、附加服务）；运营后台 · 主数据编辑（共用表单）；运营后台 · 人工报价；运营后台 · 供应商（列表、新建、详情）；运营后台 · 共享区域去重；运营后台 · 取消政策；运营后台 · 商品（只读查看）；运营后台 · 处理导入的机场；运营后台 · 官网设置；运营后台 · 嵌入组件；运营后台 · 工单详情；运营后台 · 工单（列表、新建）；运营后台 · 常用线路（列表、新建、详情）；运营后台 · 平台员工；运营后台 · 异常队列；运营后台 · 待审核；运营后台 · 报价试算；运营后台 · 收款账户审核和银行文件；运营后台 · 救援；运营后台 · 未覆盖需求；运营后台 · 汇率；运营后台 · 渠道；运营后台 · 系统设置（审计日志、系统状态）；运营后台 · 订单（列表、详情）；运营后台 · 财务结算（账单、付款批次）；运营后台 · 账号安全和角色；运营后台 · 资质审核；运营后台 · 赔付表；运营后台 · 首页

文件：`apps/web/src/lib/dispatch-display.ts`

| key | 状态 | 中文 | 类型 | 位置 |
| --- | --- | --- | --- | --- |
| `dispatch-display.78300f91` | 写死 | 司机的邮箱 | 文字 | [dispatch-display.ts:32](../../apps/web/src/lib/dispatch-display.ts#L32) |
| `dispatch-display.b5f07fdd` | 写死 | 已自动发到 {to}（邮件服务器已接收）。司机没有回应的话，请再联系他。 | 文字 | [dispatch-display.ts:35](../../apps/web/src/lib/dispatch-display.ts#L35) |
| `dispatch-display.548815ac` | 写死 | 邮件发送还没有配置好，请先复制链接手动发给司机 | 文字 | [dispatch-display.ts:37](../../apps/web/src/lib/dispatch-display.ts#L37) |
| `dispatch-display.74a6a2de` | 写死 | {…}。配置好后系统会发到 {to}。 | 文字 | [dispatch-display.ts:37](../../apps/web/src/lib/dispatch-display.ts#L37) |
| `dispatch-display.62fc9099` | 写死 | 暂时没发出去，系统会自动重试（发到 {to}）。着急的话请复制链接手动发。 | 文字 | [dispatch-display.ts:38](../../apps/web/src/lib/dispatch-display.ts#L38) |
| `dispatch-display.57fb0d18` | 写死 | 正在自动发到 {to}，等待邮件服务器接收。 | 文字 | [dispatch-display.ts:39](../../apps/web/src/lib/dispatch-display.ts#L39) |
| `dispatch-display.2fa0190b` | 写死 | 请复制链接手动发给司机 | 文字 | [dispatch-display.ts:41](../../apps/web/src/lib/dispatch-display.ts#L41) |
| `dispatch-display.965eaafd` | 写死 | 发送失败：{…} | 文字 | [dispatch-display.ts:41](../../apps/web/src/lib/dispatch-display.ts#L41) |
| `dispatch-display.a0d68984` | 写死 | 当前设置是手动发送，请复制链接发给司机。 | 文字 | [dispatch-display.ts:43](../../apps/web/src/lib/dispatch-display.ts#L43) |
| `dispatch-display.513059f2` | 写死 | 这位司机没有邮箱，请复制链接手动发。需要自动发的话，到「车队 → 司机」补上邮箱。 | 文字 | [dispatch-display.ts:45](../../apps/web/src/lib/dispatch-display.ts#L45) |
| `dispatch-display.dad520ec` | 写死 | 司机的邮箱改过了，之前那封邮件里的链接已作废。请点「重发邮件」发到 {to}，或复制链接手动发。 | 文字 | [dispatch-display.ts:47](../../apps/web/src/lib/dispatch-display.ts#L47) |
| `dispatch-display.b5140a54` | 写死 | 这条链接还没有发邮件。可以点「重发邮件」发到 {to}，或复制链接手动发。 | 文字 | [dispatch-display.ts:48](../../apps/web/src/lib/dispatch-display.ts#L48) |
| `dispatch-display.b97ca5bc` | 写死 | 现在没有有效的司机链接，要先重新生成才能发。 | 文字 | [dispatch-display.ts:50](../../apps/web/src/lib/dispatch-display.ts#L50) |
| `dispatch-display.00044525` | 写死 | 机场 | 文字 | [dispatch-display.ts:101](../../apps/web/src/lib/dispatch-display.ts#L101) |
| `dispatch-display.0f012dcf` | 写死 | 包车 | 文字 | [dispatch-display.ts:103](../../apps/web/src/lib/dispatch-display.ts#L103)、113 行 |
| `dispatch-display.930520a5` | 写死 | 包车 {package\_hours} 小时 | 文字 | [dispatch-display.ts:103](../../apps/web/src/lib/dispatch-display.ts#L103) |
| `dispatch-display.91cbc5dd` | 写死 | {head} · 上车：{from} | 文字 | [dispatch-display.ts:106](../../apps/web/src/lib/dispatch-display.ts#L106) |
| `dispatch-display.18f29a93` | 写死 | 点对点 | 文字 | [dispatch-display.ts:113](../../apps/web/src/lib/dispatch-display.ts#L113) |
| `dispatch-display.63a3c075` | 写死 | 接送机 | 文字 | [dispatch-display.ts:113](../../apps/web/src/lib/dispatch-display.ts#L113) |
| `dispatch-display.0324eb3b` | 写死 | 送机 | 名称 | [dispatch-display.ts:120](../../apps/web/src/lib/dispatch-display.ts#L120) |
| `dispatch-display.9e462641` | 写死 | 接机 | 名称 | [dispatch-display.ts:120](../../apps/web/src/lib/dispatch-display.ts#L120) |
| `dispatch-display.a548af54` | 写死 | {package\_hours} 小时 | 文字 | [dispatch-display.ts:126](../../apps/web/src/lib/dispatch-display.ts#L126) |
| `dispatch-display.6a4b60aa` | 写死 | 测试事件 | 名称 | [dispatch-display.ts:150](../../apps/web/src/lib/dispatch-display.ts#L150) |
| `dispatch-display.4598af70` | 写死 | 5 秒内没有应答 | 文字 | [dispatch-display.ts:157](../../apps/web/src/lib/dispatch-display.ts#L157) |
| `dispatch-display.412e467b` | 写死 | 对方返回的不是 2xx | 文字 | [dispatch-display.ts:158](../../apps/web/src/lib/dispatch-display.ts#L158) |
| `dispatch-display.07920953` | 写死 | 对方返回了重定向（不跟随） | 文字 | [dispatch-display.ts:159](../../apps/web/src/lib/dispatch-display.ts#L159) |
| `dispatch-display.ca9066b2` | 写死 | 连不上对方 | 提示 | [dispatch-display.ts:160](../../apps/web/src/lib/dispatch-display.ts#L160) |
| `dispatch-display.1516aa4e` | 写死 | HTTPS 证书有问题 | 提示 | [dispatch-display.ts:161](../../apps/web/src/lib/dispatch-display.ts#L161) |
| `dispatch-display.0272db14` | 写死 | 域名解析不了 | 提示 | [dispatch-display.ts:162](../../apps/web/src/lib/dispatch-display.ts#L162) |
| `dispatch-display.a3a9d2c7` | 写死 | 地址指向内网或本机，不允许推送 | 文字 | [dispatch-display.ts:163](../../apps/web/src/lib/dispatch-display.ts#L163) |
| `dispatch-display.68c34a9c` | 写死 | 接收地址不正确 | 提示 | [dispatch-display.ts:164](../../apps/web/src/lib/dispatch-display.ts#L164) |
| `dispatch-display.e8a8300b` | 写死 | 签名密钥读不出来，请换一把新的 | 文字 | [dispatch-display.ts:165](../../apps/web/src/lib/dispatch-display.ts#L165) |
| `dispatch-display.dff036cc` | 写死 | Webhook 已删除或暂停 | 文字 | [dispatch-display.ts:166](../../apps/web/src/lib/dispatch-display.ts#L166) |
| `dispatch-display.bfe55662` | 写死 | 乘客信息解不开，没有发送，请联系平台 | 提示 | [dispatch-display.ts:167](../../apps/web/src/lib/dispatch-display.ts#L167) |
| `dispatch-display.3ff72bf5` | 写死 | {…} 天 | 文字 | [dispatch-display.ts:199](../../apps/web/src/lib/dispatch-display.ts#L199) |
| `dispatch-display.29f6f408` | 写死 | {…} 小时 | 文字 | [dispatch-display.ts:200](../../apps/web/src/lib/dispatch-display.ts#L200) |
| `dispatch-display.9fece990` | 写死 | {…} 分钟 | 文字 | [dispatch-display.ts:201](../../apps/web/src/lib/dispatch-display.ts#L201) |
| `dispatch-display.7ce78b3d` | 写死 | {seconds} 秒 | 文字 | [dispatch-display.ts:202](../../apps/web/src/lib/dispatch-display.ts#L202) |
| `dispatch-display.befab289` | 写死 | 这条推送正在发送，稍后刷新查看结果 | 文字 | [dispatch-display.ts:220](../../apps/web/src/lib/dispatch-display.ts#L220) |
| `dispatch-display.2994c1aa` | 写死 | 供应商的 Webhook 设置已删除或暂停，没有发送 | 文字 | [dispatch-display.ts:221](../../apps/web/src/lib/dispatch-display.ts#L221) |
| `dispatch-display.20927102` | 写死 | 重推了，对方还是没收到 | 文字 | [dispatch-display.ts:222](../../apps/web/src/lib/dispatch-display.ts#L222) |
| `dispatch-display.859291d0` | 写死 | 已重推成功 | 文字 | [dispatch-display.ts:222](../../apps/web/src/lib/dispatch-display.ts#L222) |
| `dispatch-display.8c53a778` | 写死 | {minutes} 分钟 | 文字 | [dispatch-display.ts:232](../../apps/web/src/lib/dispatch-display.ts#L232) |
| `dispatch-display.dcd14161` | 写死 | 不限 | 文字 | [dispatch-display.ts:232](../../apps/web/src/lib/dispatch-display.ts#L232) |
| `dispatch-display.d44304b3` | 写死 | 商品设的「不限时」 | 文字 | [dispatch-display.ts:238](../../apps/web/src/lib/dispatch-display.ts#L238) |

## distance.ts

用在：供应商后台 · Webhook 设置（运营后台的推送记录也在这里）；供应商后台 · 价格规则总览；供应商后台 · 企业信息；供应商后台 · 公司；供应商后台 · 区域列表；供应商后台 · 区域地图（运营后台也用）；供应商后台 · 区域编辑；供应商后台 · 司机和车辆；供应商后台 · 商品列表；供应商后台 · 商品编辑；供应商后台 · 工单；供应商后台 · 收款账户；供应商后台 · 救援单和扣款；供应商后台 · 服务表现；供应商后台 · 订单（列表、详情）；供应商后台 · 账单；供应商后台 · 通知（运营后台的通知中心、通知模板也在这里）；供应商后台 · 首页；司机页 · 司机任务页；官网（客人预订） · 多日行程报价页（/book/trip）；官网（客人预订） · 官网外框（页头、页脚、出错页）；官网（客人预订） · 旧预订地址跳转；官网（客人预订） · 法律文案（特定商取引法に基づく表記、キャンセルポリシー、プライバシーポリシー）；官网（客人预订） · 订单页（查订单、管理订单）；官网（客人预订） · 预订页（/book）；嵌入预订（合作网站上的组件和嵌入页） · 嵌入预订页（合作网站里的预订页）；登录和账号（两个后台共用） · 修改密码；登录和账号（两个后台共用） · 找不到页面；运营后台 · 主数据 · 车型组和附加服务；运营后台 · 主数据列表（城市、地点、车型组、附加服务）；运营后台 · 主数据编辑（共用表单）；运营后台 · 人工报价；运营后台 · 供应商（列表、新建、详情）；运营后台 · 共享区域去重；运营后台 · 取消政策；运营后台 · 商品（只读查看）；运营后台 · 处理导入的机场；运营后台 · 官网设置；运营后台 · 嵌入组件；运营后台 · 工单详情；运营后台 · 工单（列表、新建）；运营后台 · 常用线路（列表、新建、详情）；运营后台 · 平台员工；运营后台 · 异常队列；运营后台 · 待审核；运营后台 · 报价试算；运营后台 · 收款账户审核和银行文件；运营后台 · 救援；运营后台 · 未覆盖需求；运营后台 · 汇率；运营后台 · 渠道；运营后台 · 系统设置（审计日志、系统状态）；运营后台 · 订单（列表、详情）；运营后台 · 财务结算（账单、付款批次）；运营后台 · 账号安全和角色；运营后台 · 资质审核；运营后台 · 赔付表；运营后台 · 首页

文件：`apps/web/src/lib/distance.ts`

| key | 状态 | 中文 | 类型 | 位置 |
| --- | --- | --- | --- | --- |
| `distance.840a1088` | 写死 | 不到 1 公里 | 文字 | [distance.ts:5](../../apps/web/src/lib/distance.ts#L5) |
| `distance.ff051e79` | 写死 | 约 {…} 公里 | 文字 | [distance.ts:5](../../apps/web/src/lib/distance.ts#L5) |

## 把一次失败的请求变成给用户看的话（failure.ts）

用在：供应商后台 · Webhook 设置（运营后台的推送记录也在这里）；供应商后台 · 价格规则总览；供应商后台 · 企业信息；供应商后台 · 公司；供应商后台 · 区域列表；供应商后台 · 区域地图（运营后台也用）；供应商后台 · 区域编辑；供应商后台 · 司机和车辆；供应商后台 · 商品列表；供应商后台 · 商品编辑；供应商后台 · 工单；供应商后台 · 收款账户；供应商后台 · 救援单和扣款；供应商后台 · 服务表现；供应商后台 · 订单（列表、详情）；供应商后台 · 账单；供应商后台 · 通知（运营后台的通知中心、通知模板也在这里）；供应商后台 · 首页；官网（客人预订） · 多日行程报价页（/book/trip）；官网（客人预订） · 官网外框（页头、页脚、出错页）；官网（客人预订） · 预订页（/book）；登录和账号（两个后台共用） · 两步验证；登录和账号（两个后台共用） · 修改密码；登录和账号（两个后台共用） · 找不到页面；登录和账号（两个后台共用） · 登录；登录和账号（两个后台共用） · 设置密码（接受邀请、重设密码）；运营后台 · 主数据 · 地点；运营后台 · 主数据 · 城市；运营后台 · 主数据列表（城市、地点、车型组、附加服务）；运营后台 · 主数据编辑（共用表单）；运营后台 · 人工报价；运营后台 · 供应商（列表、新建、详情）；运营后台 · 共享区域去重；运营后台 · 取消政策；运营后台 · 商品（只读查看）；运营后台 · 处理导入的机场；运营后台 · 官网设置；运营后台 · 嵌入组件；运营后台 · 工单详情；运营后台 · 工单（列表、新建）；运营后台 · 常用线路（列表、新建、详情）；运营后台 · 平台员工；运营后台 · 异常队列；运营后台 · 待审核；运营后台 · 报价试算；运营后台 · 收款账户审核和银行文件；运营后台 · 救援；运营后台 · 未覆盖需求；运营后台 · 汇率；运营后台 · 渠道；运营后台 · 系统设置（审计日志、系统状态）；运营后台 · 订单（列表、详情）；运营后台 · 财务结算（账单、付款批次）；运营后台 · 账号安全和角色；运营后台 · 资质审核；运营后台 · 赔付表；运营后台 · 首页

文件：`apps/web/src/lib/failure.ts`

| key | 状态 | 中文 | 类型 | 位置 |
| --- | --- | --- | --- | --- |
| `failure.94a2f0fa` | 写死 | 网络连接失败，请检查网络后重试。 | 提示 | [failure.ts:8](../../apps/web/src/lib/failure.ts#L8) |
| `failure.a3fdf8f1` | 写死 | 尝试次数过多，请稍后再试。 | 文字 | [failure.ts:18](../../apps/web/src/lib/failure.ts#L18) |
| `failure.a243c760` | 写死 | 尝试次数过多，请 {minutes} 分钟后再试。 | 文字 | [failure.ts:21](../../apps/web/src/lib/failure.ts#L21) |
| `failure.b0342f9c` | 写死 | 提交的内容不符合要求，请检查后重试。 | 文字 | [failure.ts:53](../../apps/web/src/lib/failure.ts#L53) |
| `failure.d818495f` | 写死 | 系统暂时无法{action}，请稍后再试。 | 文字 | [failure.ts:57](../../apps/web/src/lib/failure.ts#L57) |

## 免费等待按航班定（free-wait-display.ts）

用在：供应商后台 · Webhook 设置（运营后台的推送记录也在这里）；供应商后台 · 价格规则总览；供应商后台 · 企业信息；供应商后台 · 公司；供应商后台 · 区域列表；供应商后台 · 区域地图（运营后台也用）；供应商后台 · 区域编辑；供应商后台 · 司机和车辆；供应商后台 · 商品列表；供应商后台 · 商品编辑；供应商后台 · 工单；供应商后台 · 收款账户；供应商后台 · 救援单和扣款；供应商后台 · 服务表现；供应商后台 · 订单（列表、详情）；供应商后台 · 账单；供应商后台 · 通知（运营后台的通知中心、通知模板也在这里）；供应商后台 · 首页；司机页 · 司机任务页；官网（客人预订） · 多日行程报价页（/book/trip）；官网（客人预订） · 官网外框（页头、页脚、出错页）；官网（客人预订） · 旧预订地址跳转；官网（客人预订） · 法律文案（特定商取引法に基づく表記、キャンセルポリシー、プライバシーポリシー）；官网（客人预订） · 订单页（查订单、管理订单）；官网（客人预订） · 预订页（/book）；嵌入预订（合作网站上的组件和嵌入页） · 嵌入预订页（合作网站里的预订页）；登录和账号（两个后台共用） · 修改密码；登录和账号（两个后台共用） · 找不到页面；运营后台 · 主数据 · 车型组和附加服务；运营后台 · 主数据列表（城市、地点、车型组、附加服务）；运营后台 · 主数据编辑（共用表单）；运营后台 · 人工报价；运营后台 · 供应商（列表、新建、详情）；运营后台 · 共享区域去重；运营后台 · 取消政策；运营后台 · 商品（只读查看）；运营后台 · 处理导入的机场；运营后台 · 官网设置；运营后台 · 嵌入组件；运营后台 · 工单详情；运营后台 · 工单（列表、新建）；运营后台 · 常用线路（列表、新建、详情）；运营后台 · 平台员工；运营后台 · 异常队列；运营后台 · 待审核；运营后台 · 报价试算；运营后台 · 收款账户审核和银行文件；运营后台 · 救援；运营后台 · 未覆盖需求；运营后台 · 汇率；运营后台 · 渠道；运营后台 · 系统设置（审计日志、系统状态）；运营后台 · 订单（列表、详情）；运营后台 · 财务结算（账单、付款批次）；运营后台 · 账号安全和角色；运营后台 · 资质审核；运营后台 · 赔付表；运营后台 · 首页

文件：`apps/web/src/lib/free-wait-display.ts`

| key | 状态 | 中文 | 类型 | 位置 |
| --- | --- | --- | --- | --- |
| `free-wait-display.freeWait.minutes.1` | 已走 key | 不限时 | 文字 | [free-wait-display.ts:17](../../apps/web/src/lib/free-wait-display.ts#L17) |
| `free-wait-display.freeWait.minutes.2` | 已走 key | {minutes} 分钟 | 文字 | [free-wait-display.ts:17](../../apps/web/src/lib/free-wait-display.ts#L17) |
| `free-wait-display.freeWait.previewDispatched` | 已走 key | 已派车：同意后免费等待不变（{current}） | 文字 | [free-wait-display.ts:18](../../apps/web/src/lib/free-wait-display.ts#L18) |
| `free-wait-display.freeWait.previewUnchanged` | 已走 key | 同意后免费等待不变（{current}） | 文字 | [free-wait-display.ts:19](../../apps/web/src/lib/free-wait-display.ts#L19) |
| `free-wait-display.freeWait.previewChange` | 已走 key | 同意后免费等待 {from} → {to} | 文字 | [free-wait-display.ts:20](../../apps/web/src/lib/free-wait-display.ts#L20) |
| `free-wait-display.freeWait.basisKind.domestic` | 已走 key | 国内航班 | 文字 | [free-wait-display.ts:21](../../apps/web/src/lib/free-wait-display.ts#L21) |
| `free-wait-display.freeWait.basisKind.international` | 已走 key | 国际航班 | 文字 | [free-wait-display.ts:21](../../apps/web/src/lib/free-wait-display.ts#L21) |
| `free-wait-display.freeWait.basisKind.unconfirmed` | 已走 key | 航班类型未确认，按国内线 | 文字 | [free-wait-display.ts:21](../../apps/web/src/lib/free-wait-display.ts#L21) |
| `free-wait-display.freeWait.basisRaised` | 已走 key | ；{base}，按平台规定补到 {minutes} 分钟 | 文字 | [free-wait-display.ts:22](../../apps/web/src/lib/free-wait-display.ts#L22) |
| `free-wait-display.freeWait.basisFixed` | 已走 key | ；机场接机按平台统一标准，{base}不适用 | 文字 | [free-wait-display.ts:23](../../apps/web/src/lib/free-wait-display.ts#L23) |
| `free-wait-display.freeWait.baseNotSet` | 已走 key | 商品没设 | 文字 | [free-wait-display.ts:24](../../apps/web/src/lib/free-wait-display.ts#L24) |
| `free-wait-display.freeWait.baseSet` | 已走 key | 商品设 {minutes} 分钟 | 文字 | [free-wait-display.ts:25](../../apps/web/src/lib/free-wait-display.ts#L25) |
| `free-wait-display.freeWait.airportFixedValue` | 已走 key | 国际航班 90 分钟、国内航班 60 分钟 | 文字 | [free-wait-display.ts:29](../../apps/web/src/lib/free-wait-display.ts#L29) |
| `free-wait-display.freeWait.airportFixedTag` | 已走 key | 平台统一 · 不能修改 | 文字 | [free-wait-display.ts:30](../../apps/web/src/lib/free-wait-display.ts#L30) |
| `free-wait-display.freeWait.airportFixedHint` | 已走 key | 机场接机的免费等待按客人的航班由平台统一定（所有机场、所有供应商相同），从航班落地起算{…} | 说明 | [free-wait-display.ts:31](../../apps/web/src/lib/free-wait-display.ts#L31) |

## 运营后台「功能区域」（functional-area-texts.ts）

用在：供应商后台 · Webhook 设置（运营后台的推送记录也在这里）；供应商后台 · 价格规则总览；供应商后台 · 企业信息；供应商后台 · 公司；供应商后台 · 区域列表；供应商后台 · 区域地图（运营后台也用）；供应商后台 · 区域编辑；供应商后台 · 司机和车辆；供应商后台 · 商品列表；供应商后台 · 商品编辑；供应商后台 · 工单；供应商后台 · 收款账户；供应商后台 · 救援单和扣款；供应商后台 · 服务表现；供应商后台 · 订单（列表、详情）；供应商后台 · 账单；供应商后台 · 通知（运营后台的通知中心、通知模板也在这里）；供应商后台 · 首页；登录和账号（两个后台共用） · 修改密码；登录和账号（两个后台共用） · 找不到页面；运营后台 · 主数据列表（城市、地点、车型组、附加服务）；运营后台 · 主数据编辑（共用表单）；运营后台 · 人工报价；运营后台 · 供应商（列表、新建、详情）；运营后台 · 共享区域去重；运营后台 · 取消政策；运营后台 · 商品（只读查看）；运营后台 · 处理导入的机场；运营后台 · 官网设置；运营后台 · 嵌入组件；运营后台 · 工单详情；运营后台 · 工单（列表、新建）；运营后台 · 常用线路（列表、新建、详情）；运营后台 · 平台员工；运营后台 · 异常队列；运营后台 · 待审核；运营后台 · 报价试算；运营后台 · 收款账户审核和银行文件；运营后台 · 救援；运营后台 · 未覆盖需求；运营后台 · 汇率；运营后台 · 渠道；运营后台 · 系统设置（审计日志、系统状态）；运营后台 · 订单（列表、详情）；运营后台 · 财务结算（账单、付款批次）；运营后台 · 账号安全和角色；运营后台 · 资质审核；运营后台 · 赔付表；运营后台 · 首页

文件：`apps/web/src/lib/functional-area-texts.ts`

| key | 状态 | 中文 | 类型 | 位置 |
| --- | --- | --- | --- | --- |
| `functional-area.title` | 已走 key | 功能区域 | 标题 | [functional-area-texts.ts:67](../../apps/web/src/lib/functional-area-texts.ts#L67) |
| `functional-area.intro` | 已走 key | 在地图上画出航站楼、上车区等区域，起名、选类型后保存。现在只画和存，还不用于报价、订单和地址搜索；机场的 3 公里覆盖规则不变。 | 说明 | [functional-area-texts.ts:68](../../apps/web/src/lib/functional-area-texts.ts#L68) |
| `functional-area.newButton` | 已走 key | 新建功能区域 | 按钮 | [functional-area-texts.ts:69](../../apps/web/src/lib/functional-area-texts.ts#L69) |
| `functional-area.colName` | 已走 key | 名称 | 名称 | [functional-area-texts.ts:70](../../apps/web/src/lib/functional-area-texts.ts#L70) |
| `functional-area.colKind` | 已走 key | 类型 | 文字 | [functional-area-texts.ts:71](../../apps/web/src/lib/functional-area-texts.ts#L71) |
| `functional-area.colStatus` | 已走 key | 状态 | 文字 | [functional-area-texts.ts:72](../../apps/web/src/lib/functional-area-texts.ts#L72) |
| `functional-area.colUpdated` | 已走 key | 最近修改 | 文字 | [functional-area-texts.ts:73](../../apps/web/src/lib/functional-area-texts.ts#L73) |
| `functional-area.colPoints` | 已走 key | 顶点 | 文字 | [functional-area-texts.ts:74](../../apps/web/src/lib/functional-area-texts.ts#L74) |
| `functional-area.statusActive` | 已走 key | 启用 | 文字 | [functional-area-texts.ts:75](../../apps/web/src/lib/functional-area-texts.ts#L75) |
| `functional-area.statusDisabled` | 已走 key | 已停用 | 文字 | [functional-area-texts.ts:76](../../apps/web/src/lib/functional-area-texts.ts#L76) |
| `functional-area.filterStatus` | 已走 key | 状态 | 文字 | [functional-area-texts.ts:77](../../apps/web/src/lib/functional-area-texts.ts#L77) |
| `functional-area.filterKind` | 已走 key | 类型 | 文字 | [functional-area-texts.ts:78](../../apps/web/src/lib/functional-area-texts.ts#L78) |
| `functional-area.filterAll` | 已走 key | 全部 | 文字 | [functional-area-texts.ts:79](../../apps/web/src/lib/functional-area-texts.ts#L79) |
| `functional-area.searchLabel` | 已走 key | 按名称搜索 | 名称 | [functional-area-texts.ts:80](../../apps/web/src/lib/functional-area-texts.ts#L80) |
| `functional-area.emptyTitle` | 已走 key | 还没有功能区域 | 标题 | [functional-area-texts.ts:81](../../apps/web/src/lib/functional-area-texts.ts#L81) |
| `functional-area.emptyDescription` | 已走 key | 点「新建功能区域」，在地图上画出第一块。 | 说明 | [functional-area-texts.ts:82](../../apps/web/src/lib/functional-area-texts.ts#L82) |
| `functional-area.noMatchTitle` | 已走 key | 没有符合条件的功能区域 | 标题 | [functional-area-texts.ts:83](../../apps/web/src/lib/functional-area-texts.ts#L83) |
| `functional-area.noMatchDescription` | 已走 key | 换个条件试试，或清空筛选。 | 说明 | [functional-area-texts.ts:84](../../apps/web/src/lib/functional-area-texts.ts#L84) |
| `functional-area.truncated` | 已走 key | 超过 500 个，只列出了最近修改的 500 个。 | 文字 | [functional-area-texts.ts:85](../../apps/web/src/lib/functional-area-texts.ts#L85) |
| `functional-area.noPermissionTitle` | 已走 key | 你没有权限查看这里 | 标题 | [functional-area-texts.ts:86](../../apps/web/src/lib/functional-area-texts.ts#L86) |
| `functional-area.noPermissionDescription` | 已走 key | 需要的话，请联系管理员开通「主数据 · 查看」。 | 说明 | [functional-area-texts.ts:87](../../apps/web/src/lib/functional-area-texts.ts#L87) |
| `functional-area.newTitle` | 已走 key | 新建功能区域 | 标题 | [functional-area-texts.ts:88](../../apps/web/src/lib/functional-area-texts.ts#L88) |
| `functional-area.editTitle` | 已走 key | 编辑功能区域 | 标题 | [functional-area-texts.ts:89](../../apps/web/src/lib/functional-area-texts.ts#L89) |
| `functional-area.nameLabel` | 已走 key | 名称 | 名称 | [functional-area-texts.ts:90](../../apps/web/src/lib/functional-area-texts.ts#L90) |
| `functional-area.kindLabel` | 已走 key | 类型 | 名称 | [functional-area-texts.ts:91](../../apps/web/src/lib/functional-area-texts.ts#L91) |
| `functional-area.shapeTitle` | 已走 key | 图形 | 标题 | [functional-area-texts.ts:92](../../apps/web/src/lib/functional-area-texts.ts#L92) |
| `functional-area.drawButton` | 已走 key | 画多边形 | 按钮 | [functional-area-texts.ts:93](../../apps/web/src/lib/functional-area-texts.ts#L93) |
| `functional-area.redrawButton` | 已走 key | 清除重画 | 按钮 | [functional-area-texts.ts:94](../../apps/web/src/lib/functional-area-texts.ts#L94) |
| `functional-area.undo` | 已走 key | 撤销 | 文字 | [functional-area-texts.ts:95](../../apps/web/src/lib/functional-area-texts.ts#L95) |
| `functional-area.drawHint` | 已走 key | 点「画多边形」，在地图上依次点出各个角，最后点回第一个点完成；画好后可以拖动顶点调整。一个功能区域只有一块图形。 | 说明 | [functional-area-texts.ts:96](../../apps/web/src/lib/functional-area-texts.ts#L96) |
| `functional-area.pasteLabel` | 已走 key | 或粘贴坐标（GeoJSON、WKT，或每行一个「纬度, 经度」） | 名称 | [functional-area-texts.ts:97](../../apps/web/src/lib/functional-area-texts.ts#L97) |
| `functional-area.pasteButton` | 已走 key | 用这些坐标 | 按钮 | [functional-area-texts.ts:98](../../apps/web/src/lib/functional-area-texts.ts#L98) |
| `functional-area.pasteFailed` | 已走 key | 没能读出多边形，请检查格式。 | 提示 | [functional-area-texts.ts:99](../../apps/web/src/lib/functional-area-texts.ts#L99) |
| `functional-area.centerLabel` | 已走 key | 地图移到机场（三字码，如 NRT） | 名称 | [functional-area-texts.ts:100](../../apps/web/src/lib/functional-area-texts.ts#L100) |
| `functional-area.centerButton` | 已走 key | 移过去 | 按钮 | [functional-area-texts.ts:101](../../apps/web/src/lib/functional-area-texts.ts#L101) |
| `functional-area.centerNotFound` | 已走 key | 没有找到这个机场。 | 文字 | [functional-area-texts.ts:102](../../apps/web/src/lib/functional-area-texts.ts#L102) |
| `functional-area.noTiles` | 已走 key | 这个环境没有配置地图底图，可以用下面的粘贴坐标。 | 文字 | [functional-area-texts.ts:103](../../apps/web/src/lib/functional-area-texts.ts#L103) |
| `functional-area.mapBroken` | 已走 key | 地图没有加载出来，可以用下面的粘贴坐标。 | 文字 | [functional-area-texts.ts:104](../../apps/web/src/lib/functional-area-texts.ts#L104) |
| `functional-area.mapLoading` | 已走 key | 正在加载地图… | 文字 | [functional-area-texts.ts:105](../../apps/web/src/lib/functional-area-texts.ts#L105) |
| `functional-area.save` | 已走 key | 保存 | 文字 | [functional-area-texts.ts:106](../../apps/web/src/lib/functional-area-texts.ts#L106) |
| `functional-area.saving` | 已走 key | 正在保存… | 文字 | [functional-area-texts.ts:107](../../apps/web/src/lib/functional-area-texts.ts#L107) |
| `functional-area.saved` | 已走 key | 已保存 | 文字 | [functional-area-texts.ts:108](../../apps/web/src/lib/functional-area-texts.ts#L108) |
| `functional-area.created` | 已走 key | 已新建 | 文字 | [functional-area-texts.ts:109](../../apps/web/src/lib/functional-area-texts.ts#L109) |
| `functional-area.disable` | 已走 key | 停用 | 文字 | [functional-area-texts.ts:110](../../apps/web/src/lib/functional-area-texts.ts#L110) |
| `functional-area.enable` | 已走 key | 启用 | 文字 | [functional-area-texts.ts:111](../../apps/web/src/lib/functional-area-texts.ts#L111) |
| `functional-area.disabledDone` | 已走 key | 已停用 | 文字 | [functional-area-texts.ts:112](../../apps/web/src/lib/functional-area-texts.ts#L112) |
| `functional-area.enabledDone` | 已走 key | 已启用 | 文字 | [functional-area-texts.ts:113](../../apps/web/src/lib/functional-area-texts.ts#L113) |
| `functional-area.needShape` | 已走 key | 请先画出图形。 | 文字 | [functional-area-texts.ts:114](../../apps/web/src/lib/functional-area-texts.ts#L114) |
| `functional-area.conflict` | 已走 key | 别人刚改过这个区域，请刷新页面后再改。 | 文字 | [functional-area-texts.ts:115](../../apps/web/src/lib/functional-area-texts.ts#L115) |
| `functional-area.notFoundTitle` | 已走 key | 这个功能区域不存在 | 标题 | [functional-area-texts.ts:116](../../apps/web/src/lib/functional-area-texts.ts#L116) |
| `functional-area.back` | 已走 key | 返回列表 | 文字 | [functional-area-texts.ts:117](../../apps/web/src/lib/functional-area-texts.ts#L117) |
| `functional-area.readonlyHint` | 已走 key | 你只有查看权限，不能修改。 | 说明 | [functional-area-texts.ts:118](../../apps/web/src/lib/functional-area-texts.ts#L118) |
| `functional-area.points` | 已走 key | {count} 个点 | 文字 | [functional-area-texts.ts:119](../../apps/web/src/lib/functional-area-texts.ts#L119) |
| `functional-area.masterTrail` | 已走 key | 主数据 | 文字 | [functional-area-texts.ts:120](../../apps/web/src/lib/functional-area-texts.ts#L120) |
| `functional-area.lastEdited` | 已走 key | 最近由 {name} 修改于 {at} | 文字 | [functional-area-texts.ts:121](../../apps/web/src/lib/functional-area-texts.ts#L121) |
| `functional-area.auditCreate` | 已走 key | 新建功能区域 | 文字 | [functional-area-texts.ts:122](../../apps/web/src/lib/functional-area-texts.ts#L122) |
| `functional-area.auditUpdate` | 已走 key | 修改功能区域（名称、类型、图形） | 文字 | [functional-area-texts.ts:123](../../apps/web/src/lib/functional-area-texts.ts#L123) |
| `functional-area.auditDisable` | 已走 key | 停用功能区域 | 文字 | [functional-area-texts.ts:124](../../apps/web/src/lib/functional-area-texts.ts#L124) |
| `functional-area.auditEnable` | 已走 key | 启用功能区域 | 文字 | [functional-area-texts.ts:125](../../apps/web/src/lib/functional-area-texts.ts#L125) |

## 汇率页、首页的显示规则（fx-display.ts）

用在：供应商后台 · 企业信息；供应商后台 · 公司；运营后台 · 人工报价；运营后台 · 供应商（列表、新建、详情）；运营后台 · 取消政策；运营后台 · 工单详情；运营后台 · 工单（列表、新建）；运营后台 · 异常队列；运营后台 · 待审核；运营后台 · 收款账户审核和银行文件；运营后台 · 汇率；运营后台 · 渠道；运营后台 · 系统设置（审计日志、系统状态）；运营后台 · 订单（列表、详情）；运营后台 · 财务结算（账单、付款批次）；运营后台 · 账号安全和角色；运营后台 · 赔付表；运营后台 · 首页

文件：`apps/web/src/lib/fx-display.ts`

| key | 状态 | 中文 | 类型 | 位置 |
| --- | --- | --- | --- | --- |
| `fx-display.0cbdaf88` | 写死 | 日元 | 文字 | [fx-display.ts:13](../../apps/web/src/lib/fx-display.ts#L13) |
| `fx-display.e39c795d` | 写死 | 韩元 | 文字 | [fx-display.ts:14](../../apps/web/src/lib/fx-display.ts#L14) |
| `fx-display.ea90c447` | 写死 | 人民币 | 文字 | [fx-display.ts:15](../../apps/web/src/lib/fx-display.ts#L15) |
| `fx-display.5d757960` | 写死 | 美元 | 文字 | [fx-display.ts:16](../../apps/web/src/lib/fx-display.ts#L16) |
| `fx-display.2475901c` | 写死 | 港币 | 文字 | [fx-display.ts:17](../../apps/web/src/lib/fx-display.ts#L17) |
| `fx-display.17f4a6bd` | 写死 | 新台币 | 文字 | [fx-display.ts:18](../../apps/web/src/lib/fx-display.ts#L18) |
| `fx-display.677fb314` | 写死 | 泰铢 | 文字 | [fx-display.ts:19](../../apps/web/src/lib/fx-display.ts#L19) |
| `fx-display.74812b0c` | 写死 | 新加坡元 | 文字 | [fx-display.ts:20](../../apps/web/src/lib/fx-display.ts#L20) |
| `fx-display.72323e5c` | 写死 | 正常 | 名称 | [fx-display.ts:27](../../apps/web/src/lib/fx-display.ts#L27) |
| `fx-display.c30dbef7` | 写死 | 已过期 | 名称 | [fx-display.ts:28](../../apps/web/src/lib/fx-display.ts#L28) |
| `fx-display.7cdde69e` | 写死 | 还没有汇率 | 名称 | [fx-display.ts:29](../../apps/web/src/lib/fx-display.ts#L29) |
| `fx-display.f57e2963` | 写死 | 正在拉取 | 名称 | [fx-display.ts:33](../../apps/web/src/lib/fx-display.ts#L33) |
| `fx-display.8e121cc2` | 写死 | 已更新 | 名称 | [fx-display.ts:34](../../apps/web/src/lib/fx-display.ts#L34) |
| `fx-display.c84c0a06` | 写死 | 数据源未更新 | 名称 | [fx-display.ts:35](../../apps/web/src/lib/fx-display.ts#L35) |
| `fx-display.fd93e8fc` | 写死 | 变动过大，待确认 | 名称 | [fx-display.ts:36](../../apps/web/src/lib/fx-display.ts#L36) |
| `fx-display.a2b48c04` | 写死 | 已确认生效 | 名称 | [fx-display.ts:37](../../apps/web/src/lib/fx-display.ts#L37) |
| `fx-display.b8a92a85` | 写死 | 已放弃 | 名称 | [fx-display.ts:38](../../apps/web/src/lib/fx-display.ts#L38) |
| `fx-display.3c944adc` | 写死 | 内容不对，未采用 | 名称 | [fx-display.ts:39](../../apps/web/src/lib/fx-display.ts#L39) |
| `fx-display.ad3b1f1d` | 写死 | 没有拉到 | 名称 | [fx-display.ts:40](../../apps/web/src/lib/fx-display.ts#L40) |
| `fx-display.03403863` | 写死 | 生效中 | 名称 | [fx-display.ts:45](../../apps/web/src/lib/fx-display.ts#L45) |
| `fx-display.df8a8861` | 写死 | 已解锁 | 名称 | [fx-display.ts:46](../../apps/web/src/lib/fx-display.ts#L46) |
| `fx-display.67536370` | 写死 | 已被取代 | 名称 | [fx-display.ts:47](../../apps/web/src/lib/fx-display.ts#L47) |
| `fx-display.7896000a` | 写死 | 已到期 | 名称 | [fx-display.ts:48](../../apps/web/src/lib/fx-display.ts#L48) |
| `fx-display.d45ab969` | 写死 | 定时 | 文字 | [fx-display.ts:53](../../apps/web/src/lib/fx-display.ts#L53) |
| `fx-display.6ca8f9a1` | 写死 | 手动（{name}） | 文字 | [fx-display.ts:54](../../apps/web/src/lib/fx-display.ts#L54) |
| `fx-display.9398d7de` | 写死 | 手动 | 文字 | [fx-display.ts:54](../../apps/web/src/lib/fx-display.ts#L54) |
| `fx-display.e57bc812` | 写死 | 基准币种 {base} 还没有汇率，所以全部显示「—」：刚加入的币种要等数据源下一次更新才有值，这不是拉取失败。到时候页面会自动有值，也可以先换一个基准币种看。 | 说明 | [fx-display.ts:69](../../apps/web/src/lib/fx-display.ts#L69) |
| `fx-display.6daca726` | 写死 | 显示「—」的币种还没有汇率：刚加入的币种要等数据源下一次更新才有值，这不是拉取失败。 | 说明 | [fx-display.ts:70](../../apps/web/src/lib/fx-display.ts#L70) |
| `fx-display.5f6be53c` | 写死 | 数据源在时限内没有应答 | 文字 | [fx-display.ts:136](../../apps/web/src/lib/fx-display.ts#L136) |
| `fx-display.7b8a194e` | 写死 | 连不上数据源，或数据源暂时出错 | 文字 | [fx-display.ts:137](../../apps/web/src/lib/fx-display.ts#L137) |
| `fx-display.123590ef` | 写死 | 数据源返回的内容不对，没有采用 | 文字 | [fx-display.ts:138](../../apps/web/src/lib/fx-display.ts#L138) |
| `fx-display.c1bd55df` | 写死 | 数据源给的汇率比现在这批还旧，没有采用 | 文字 | [fx-display.ts:139](../../apps/web/src/lib/fx-display.ts#L139) |
| `fx-display.4b22a720` | 写死 | 这批汇率变动超过 3%，已挂起，等人确认 | 文字 | [fx-display.ts:140](../../apps/web/src/lib/fx-display.ts#L140) |
| `fx-display.6ceb421b` | 写死 | 上一次拉取中途断了 | 文字 | [fx-display.ts:141](../../apps/web/src/lib/fx-display.ts#L141) |
| `fx-display.78772123` | 写死 | 原因见汇率页的「最近的拉取记录」 | 提示 | [fx-display.ts:143](../../apps/web/src/lib/fx-display.ts#L143) |

## 客人在 /book 看到的共用小组件的固定文案（guest-ui-texts.ts）

用在：供应商后台 · Webhook 设置（运营后台的推送记录也在这里）；供应商后台 · 价格规则总览；供应商后台 · 企业信息；供应商后台 · 公司；供应商后台 · 区域列表；供应商后台 · 区域地图（运营后台也用）；供应商后台 · 区域编辑；供应商后台 · 司机和车辆；供应商后台 · 商品列表；供应商后台 · 商品编辑；供应商后台 · 工单；供应商后台 · 收款账户；供应商后台 · 救援单和扣款；供应商后台 · 服务表现；供应商后台 · 订单（列表、详情）；供应商后台 · 账单；供应商后台 · 通知（运营后台的通知中心、通知模板也在这里）；供应商后台 · 首页；司机页 · 司机任务页；官网（客人预订） · 多日行程报价页（/book/trip）；官网（客人预订） · 官网外框（页头、页脚、出错页）；官网（客人预订） · 法律文案（特定商取引法に基づく表記、キャンセルポリシー、プライバシーポリシー）；官网（客人预订） · 订单页（查订单、管理订单）；官网（客人预订） · 预订页（/book）；嵌入预订（合作网站上的组件和嵌入页） · 嵌入预订页（合作网站里的预订页）；登录和账号（两个后台共用） · 两步验证；登录和账号（两个后台共用） · 修改密码；登录和账号（两个后台共用） · 找不到页面；登录和账号（两个后台共用） · 登录；登录和账号（两个后台共用） · 设置密码（接受邀请、重设密码）；运营后台 · 主数据 · 地点；运营后台 · 主数据列表（城市、地点、车型组、附加服务）；运营后台 · 主数据编辑（共用表单）；运营后台 · 人工报价；运营后台 · 供应商（列表、新建、详情）；运营后台 · 共享区域去重；运营后台 · 取消政策；运营后台 · 商品（只读查看）；运营后台 · 处理导入的机场；运营后台 · 官网设置；运营后台 · 嵌入组件；运营后台 · 工单详情；运营后台 · 工单（列表、新建）；运营后台 · 常用线路（列表、新建、详情）；运营后台 · 平台员工；运营后台 · 异常队列；运营后台 · 待审核；运营后台 · 报价试算；运营后台 · 收款账户审核和银行文件；运营后台 · 救援；运营后台 · 未覆盖需求；运营后台 · 汇率；运营后台 · 渠道；运营后台 · 系统设置（审计日志、系统状态）；运营后台 · 订单（列表、详情）；运营后台 · 财务结算（账单、付款批次）；运营后台 · 账号安全和角色；运营后台 · 资质审核；运营后台 · 赔付表；运营后台 · 首页

文件：`apps/web/src/lib/guest-ui-texts.ts`

| key | 状态 | 中文 | 类型 | 位置 |
| --- | --- | --- | --- | --- |
| `guest-ui.newTab` | 已走 key | （在新标签页打开） | 文字 | [guest-ui-texts.ts:35](../../apps/web/src/lib/guest-ui-texts.ts#L35) |
| `guest-ui.cancel` | 已走 key | 取消 | 按钮 | [guest-ui-texts.ts:36](../../apps/web/src/lib/guest-ui-texts.ts#L36) |
| `guest-ui.tripLabel` | 已走 key | 行程 | 名称 | [guest-ui-texts.ts:37](../../apps/web/src/lib/guest-ui-texts.ts#L37) |
| `guest-ui.stay` | 已走 key | 停留 {duration} | 文字 | [guest-ui-texts.ts:38](../../apps/web/src/lib/guest-ui-texts.ts#L38) |
| `guest-ui.attributionGeonames` | 已走 key | 城市数据和机场的中文、日文名称来自 {geonames}（geonames.org），{license} | 文字 | [guest-ui-texts.ts:39](../../apps/web/src/lib/guest-ui-texts.ts#L39) |
| `guest-ui.attributionOurairports` | 已走 key | 机场数据来自 {ourairports}（ourairports.com），公有领域 | 文字 | [guest-ui-texts.ts:40](../../apps/web/src/lib/guest-ui-texts.ts#L40) |
| `guest-ui.legalTokushoho` | 已走 key | 特定商交易法标示 | 文字 | [guest-ui-texts.ts:41](../../apps/web/src/lib/guest-ui-texts.ts#L41) |
| `guest-ui.legalCancellation` | 已走 key | 取消政策 | 文字 | [guest-ui-texts.ts:42](../../apps/web/src/lib/guest-ui-texts.ts#L42) |
| `guest-ui.legalPrivacy` | 已走 key | 隐私政策 | 文字 | [guest-ui-texts.ts:43](../../apps/web/src/lib/guest-ui-texts.ts#L43) |
| `guest-ui.legalPersonalInfo` | 已走 key | 个人信息处理说明 | 文字 | [guest-ui-texts.ts:44](../../apps/web/src/lib/guest-ui-texts.ts#L44) |
| `guest-ui.legalTerms` | 已走 key | 服务条款 | 文字 | [guest-ui-texts.ts:45](../../apps/web/src/lib/guest-ui-texts.ts#L45) |
| `guest-ui.themeLabel` | 已走 key | 切换主题 | 名称 | [guest-ui-texts.ts:46](../../apps/web/src/lib/guest-ui-texts.ts#L46) |
| `guest-ui.themeSystem` | 已走 key | 跟随系统 | 文字 | [guest-ui-texts.ts:47](../../apps/web/src/lib/guest-ui-texts.ts#L47) |
| `guest-ui.themeLight` | 已走 key | 亮色 | 文字 | [guest-ui-texts.ts:48](../../apps/web/src/lib/guest-ui-texts.ts#L48) |
| `guest-ui.themeDark` | 已走 key | 暗色 | 文字 | [guest-ui-texts.ts:49](../../apps/web/src/lib/guest-ui-texts.ts#L49) |
| `guest-ui.langLabel` | 已走 key | 语言：{name} | 名称 | [guest-ui-texts.ts:50](../../apps/web/src/lib/guest-ui-texts.ts#L50) |
| `guest-ui.langZh` | 已走 key | 中文 | 文字 | [guest-ui-texts.ts:51](../../apps/web/src/lib/guest-ui-texts.ts#L51) |
| `guest-ui.langJa` | 已走 key | 日本語 | 文字 | [guest-ui-texts.ts:52](../../apps/web/src/lib/guest-ui-texts.ts#L52) |
| `guest-ui.langEn` | 已走 key | English | 文字 | [guest-ui-texts.ts:53](../../apps/web/src/lib/guest-ui-texts.ts#L53) |

## 库存日历每一格的话、改一天和批量设置的表单、导入页的文字（inventory-form.ts）

用在：供应商后台 · 商品编辑；运营后台 · 商品（只读查看）

文件：`apps/web/src/lib/inventory-form.ts`

| key | 状态 | 中文 | 类型 | 位置 |
| --- | --- | --- | --- | --- |
| `inventory-form.529e3453` | 写死 | 待付款 {…}{unit} | 文字 | [inventory-form.ts:34](../../apps/web/src/lib/inventory-form.ts#L34) |
| `inventory-form.5b5cac41` | 写死 | 共 {…}{unit} | 文字 | [inventory-form.ts:34](../../apps/web/src/lib/inventory-form.ts#L34) |
| `inventory-form.87e98046` | 写死 | 已售 {…}{unit} | 文字 | [inventory-form.ts:34](../../apps/web/src/lib/inventory-form.ts#L34) |
| `inventory-form.bcff151e` | 写死 | 超出可以设库存的范围 | 文字 | [inventory-form.ts:45](../../apps/web/src/lib/inventory-form.ts#L45) |
| `inventory-form.0d54b4cd` | 写死 | 已设停售，限量时生效 | 文字 | [inventory-form.ts:47](../../apps/web/src/lib/inventory-form.ts#L47) |
| `inventory-form.d07ec55f` | 写死 | 已设 {…}，限量时生效 | 文字 | [inventory-form.ts:47](../../apps/web/src/lib/inventory-form.ts#L47) |
| `inventory-form.5b986657` | 写死 | 不限量 | 文字 | [inventory-form.ts:48](../../apps/web/src/lib/inventory-form.ts#L48) |
| `inventory-form.d10f3925` | 写死 | 不限量，{preset} | 文字 | [inventory-form.ts:48](../../apps/web/src/lib/inventory-form.ts#L48) |
| `inventory-form.199e95c8` | 写死 | 没设，卖不出去 | 文字 | [inventory-form.ts:50](../../apps/web/src/lib/inventory-form.ts#L50) |
| `inventory-form.24973e18` | 写死 | 卖不出去 | 文字 | [inventory-form.ts:50](../../apps/web/src/lib/inventory-form.ts#L50) |
| `inventory-form.5e98a533` | 写死 | 没设 | 文字 | [inventory-form.ts:50](../../apps/web/src/lib/inventory-form.ts#L50) |
| `inventory-form.383132d8` | 写死 | 停售 | 文字 | [inventory-form.ts:51](../../apps/web/src/lib/inventory-form.ts#L51)、80、291 行 |
| `inventory-form.6a267fbd` | 写死 | 共 {…} 单 | 文字 | [inventory-form.ts:52](../../apps/web/src/lib/inventory-form.ts#L52) |
| `inventory-form.a21988c7` | 写死 | 已售 {…} 单 | 文字 | [inventory-form.ts:52](../../apps/web/src/lib/inventory-form.ts#L52) |
| `inventory-form.de080b05` | 写死 | 待付款 {…} 单 | 文字 | [inventory-form.ts:52](../../apps/web/src/lib/inventory-form.ts#L52) |
| `inventory-form.3c8575be` | 写死 | 已订满 | 文字 | [inventory-form.ts:53](../../apps/web/src/lib/inventory-form.ts#L53) |
| `inventory-form.7beb72e9` | 写死 | 已订满，{detail} | 文字 | [inventory-form.ts:53](../../apps/web/src/lib/inventory-form.ts#L53) |
| `inventory-form.5ec03349` | 写死 | 剩 {…} | 文字 | [inventory-form.ts:54](../../apps/web/src/lib/inventory-form.ts#L54) |
| `inventory-form.aee2c87b` | 写死 | 还剩 {…} 单，{detail} | 文字 | [inventory-form.ts:54](../../apps/web/src/lib/inventory-form.ts#L54) |
| `inventory-form.50f056ca` | 写死 | 请填 1 到 {…} 之间的整数。要停售请选「停售」 | 文字 | [inventory-form.ts:60](../../apps/web/src/lib/inventory-form.ts#L60) |
| `inventory-form.07fd8cab` | 写死 | 请选择要设成什么 | 文字 | [inventory-form.ts:70](../../apps/web/src/lib/inventory-form.ts#L70) |
| `inventory-form.3e14ea31` | 写死 | 清除 | 文字 | [inventory-form.ts:80](../../apps/web/src/lib/inventory-form.ts#L80)、176、291 行 |
| `inventory-form.b57d351a` | 写死 | 可售 {…} 单 | 文字 | [inventory-form.ts:80](../../apps/web/src/lib/inventory-form.ts#L80) |
| `inventory-form.2fd6b04d` | 写死 | 这一天已经有 {…} 单（已售 {…} 单、待付款 {…} 单），可售单数不能少于 {…}。 | 文字 | [inventory-form.ts:86](../../apps/web/src/lib/inventory-form.ts#L86) |
| `inventory-form.778c0f84` | 写死 | 请填结束日期 | 文字 | [inventory-form.ts:113](../../apps/web/src/lib/inventory-form.ts#L113)、141 行 |
| `inventory-form.e4ab134d` | 写死 | 请填开始日期 | 文字 | [inventory-form.ts:113](../../apps/web/src/lib/inventory-form.ts#L113)、140 行 |
| `inventory-form.cc8e000f` | 写死 | 结束日期不能早于开始日期 | 文字 | [inventory-form.ts:115](../../apps/web/src/lib/inventory-form.ts#L115) |
| `inventory-form.716bf453` | 写死 | 过去的日子不能改，最早从今天（{today}）开始 | 文字 | [inventory-form.ts:117](../../apps/web/src/lib/inventory-form.ts#L117) |
| `inventory-form.c42a4634` | 写死 | 最远只能设到 {…}（今天之后 {maxDaysAhead} 天） | 文字 | [inventory-form.ts:119](../../apps/web/src/lib/inventory-form.ts#L119) |
| `inventory-form.5cecf033` | 写死 | 一次最多设 {maxRangeDays} 天，请分几次 | 文字 | [inventory-form.ts:121](../../apps/web/src/lib/inventory-form.ts#L121) |
| `inventory-form.74985fb4` | 写死 | 请至少选一天 | 文字 | [inventory-form.ts:123](../../apps/web/src/lib/inventory-form.ts#L123)、142 行 |
| `inventory-form.eb13a4fb` | 写死 | 这段日期里没有{…}，请改日期或换一天 | 文字 | [inventory-form.ts:123](../../apps/web/src/lib/inventory-form.ts#L123) |
| `inventory-form.ddb3463e` | 写死 | 这一项不符合要求，请检查后重试 | 文字 | [inventory-form.ts:125](../../apps/web/src/lib/inventory-form.ts#L125) |
| `inventory-form.f1e5db4c` | 写死 | {from} 至 {to} | 文字 | [inventory-form.ts:161](../../apps/web/src/lib/inventory-form.ts#L161)、268 行 |
| `inventory-form.7ee1b4e4` | 写死 |  的每个{…} | 文字 | [inventory-form.ts:162](../../apps/web/src/lib/inventory-form.ts#L162) |
| `inventory-form.96e07cad` | 写死 |  的每一天 | 文字 | [inventory-form.ts:162](../../apps/web/src/lib/inventory-form.ts#L162) |
| `inventory-form.e5df60c0` | 写死 | {span}{which}，共 {…} 天 | 文字 | [inventory-form.ts:163](../../apps/web/src/lib/inventory-form.ts#L163) |
| `inventory-form.2ee24b05` | 写死 | 停售，这些天不接单。 | 文字 | [inventory-form.ts:167](../../apps/web/src/lib/inventory-form.ts#L167) |
| `inventory-form.32da5797` | 写死 | 清除，改回「没设」。 | 文字 | [inventory-form.ts:167](../../apps/web/src/lib/inventory-form.ts#L167) |
| `inventory-form.45fbb365` | 写死 | 每天可售 {…} 单。 | 文字 | [inventory-form.ts:167](../../apps/web/src/lib/inventory-form.ts#L167) |
| `inventory-form.0ab91299` | 写死 | 改成 {…} | 文字 | [inventory-form.ts:176](../../apps/web/src/lib/inventory-form.ts#L176) |
| `inventory-form.b00a1576` | 写死 | 其中 {…} 天现在已经有数，会被{…}。 | 文字 | [inventory-form.ts:176](../../apps/web/src/lib/inventory-form.ts#L176) |
| `inventory-form.e2dbc3ef` | 写死 | 改成停售 | 文字 | [inventory-form.ts:176](../../apps/web/src/lib/inventory-form.ts#L176) |
| `inventory-form.4196d49b` | 写死 | 现在是不限量，这些数要改成限量后才起作用。 | 文字 | [inventory-form.ts:177](../../apps/web/src/lib/inventory-form.ts#L177) |
| `inventory-form.fe638d22` | 写死 | {date} {…}：已占用 {…} 单 | 文字 | [inventory-form.ts:204](../../apps/web/src/lib/inventory-form.ts#L204) |
| `inventory-form.6ea4ff0c` | 写死 | 一次只能导入一个文件。 | 文字 | [inventory-form.ts:222](../../apps/web/src/lib/inventory-form.ts#L222) |
| `inventory-form.cd7fda9c` | 写死 | 只能导入 .xlsx 文件。「{name}」不是。如果是 .xls 或 .csv，请在 Excel 里另存为「Excel 工作簿（.xlsx）」。 | 文字 | [inventory-form.ts:225](../../apps/web/src/lib/inventory-form.ts#L225) |
| `inventory-form.df036044` | 写死 | 这个文件是空的。 | 文字 | [inventory-form.ts:226](../../apps/web/src/lib/inventory-form.ts#L226) |
| `inventory-form.b7dc5598` | 写死 | 「{name}」有 {…}，超过了 1 MB。请删掉用不到的行和工作表，或分成几份。 | 文字 | [inventory-form.ts:227](../../apps/web/src/lib/inventory-form.ts#L227) |
| `inventory-form.b59914c3` | 写死 | 文件超过了 1 MB。 | 文字 | [inventory-form.ts:233](../../apps/web/src/lib/inventory-form.ts#L233) |
| `inventory-form.62f8d5ef` | 写死 | 这不是一个 .xlsx 文件（可能只是改了扩展名）。请在 Excel 里另存为「Excel 工作簿（.xlsx）」再传。 | 文字 | [inventory-form.ts:236](../../apps/web/src/lib/inventory-form.ts#L236) |
| `inventory-form.43f46b68` | 写死 | 这个文件打不开，可能已经损坏。请在 Excel 里重新保存一份再传。 | 文字 | [inventory-form.ts:238](../../apps/web/src/lib/inventory-form.ts#L238) |
| `inventory-form.fceb9eae` | 写死 | 这个文件的内容太多（行、列或某个格子里的字超过了上限）。请只保留要导入的那张表和那些行。 | 文字 | [inventory-form.ts:240](../../apps/web/src/lib/inventory-form.ts#L240) |
| `inventory-form.b90fc396` | 写死 | 这个文件里有不允许的内容，不能导入。请把数据复制到刚下载的模版里再传。 | 文字 | [inventory-form.ts:242](../../apps/web/src/lib/inventory-form.ts#L242) |
| `inventory-form.80b17e61` | 写死 | 第一张表是空的，没有表头。请用下载的模版来填。 | 文字 | [inventory-form.ts:244](../../apps/web/src/lib/inventory-form.ts#L244) |
| `inventory-form.b9a51e1a` | 写死 | 表头里少了几列。第一行的表头不能改，请对照模版补上。 | 文字 | [inventory-form.ts:247](../../apps/web/src/lib/inventory-form.ts#L247) |
| `inventory-form.cbee0e93` | 写死 | 表头里少了这几列：{…}。第一行的表头不能改，请对照模版补上。 | 文字 | [inventory-form.ts:247](../../apps/web/src/lib/inventory-form.ts#L247) |
| `inventory-form.ef7ffc4b` | 写死 | 这个文件有效的行超过了{…}行。请分成几份，一份一份导入。 | 文字 | [inventory-form.ts:250](../../apps/web/src/lib/inventory-form.ts#L250) |
| `inventory-form.f6526125` | 写死 | 上限的 | 文字 | [inventory-form.ts:250](../../apps/web/src/lib/inventory-form.ts#L250) |
| `inventory-form.c9a16c12` | 写死 | 这个文件读不了，请用下载的模版重新填。 | 文字 | [inventory-form.ts:252](../../apps/web/src/lib/inventory-form.ts#L252) |
| `inventory-form.980ba45e` | 写死 | {…} 小时 | 文字 | [inventory-form.ts:260](../../apps/web/src/lib/inventory-form.ts#L260) |
| `inventory-form.7d562d6a` | 写死 | {from} 起一直有效 | 文字 | [inventory-form.ts:268](../../apps/web/src/lib/inventory-form.ts#L268) |
| `inventory-form.67670011` | 写死 | 含 {…} 公里{…} | 文字 | [inventory-form.ts:276](../../apps/web/src/lib/inventory-form.ts#L276) |
| `inventory-form.d7568031` | 写死 | ，超出每公里 {…} | 文字 | [inventory-form.ts:276](../../apps/web/src/lib/inventory-form.ts#L276) |
| `inventory-form.5bd843f8` | 写死 | 上车加价 {…} | 文字 | [inventory-form.ts:277](../../apps/web/src/lib/inventory-form.ts#L277) |
| `inventory-form.994f7a2a` | 写死 | 下车加价 {…} | 文字 | [inventory-form.ts:277](../../apps/web/src/lib/inventory-form.ts#L277) |
| `inventory-form.5f428125` | 写死 | 停用 | 文字 | [inventory-form.ts:278](../../apps/web/src/lib/inventory-form.ts#L278) |
| `inventory-form.89350700` | 写死 | 生效日期和第 {row} 行重叠{…} | 文字 | [inventory-form.ts:284](../../apps/web/src/lib/inventory-form.ts#L284) |
| `inventory-form.37943c5a` | 写死 | 生效日期和已有的一条价格重叠{…} | 文字 | [inventory-form.ts:286](../../apps/web/src/lib/inventory-form.ts#L286) |
| `inventory-form.97ec192b` | 写死 | 生效日期和已有的价格重叠：{…} | 文字 | [inventory-form.ts:286](../../apps/web/src/lib/inventory-form.ts#L286) |
| `inventory-form.5ab3875b` | 写死 | 设成 {…} 单 | 文字 | [inventory-form.ts:291](../../apps/web/src/lib/inventory-form.ts#L291) |
| `inventory-form.0ae60605` | 写死 | 这一天已经有 {…} 单，{…} | 文字 | [inventory-form.ts:296](../../apps/web/src/lib/inventory-form.ts#L296) |
| `inventory-form.aaca58fb` | 写死 | 不能改成 {…} | 文字 | [inventory-form.ts:296](../../apps/web/src/lib/inventory-form.ts#L296) |
| `inventory-form.eedd8347` | 写死 | 不能清除 | 文字 | [inventory-form.ts:296](../../apps/web/src/lib/inventory-form.ts#L296) |

## 包车行程在预订页上的说法（itinerary-display-texts.ts）

用在：供应商后台 · Webhook 设置（运营后台的推送记录也在这里）；供应商后台 · 价格规则总览；供应商后台 · 企业信息；供应商后台 · 公司；供应商后台 · 区域列表；供应商后台 · 区域地图（运营后台也用）；供应商后台 · 区域编辑；供应商后台 · 司机和车辆；供应商后台 · 商品列表；供应商后台 · 商品编辑；供应商后台 · 工单；供应商后台 · 收款账户；供应商后台 · 救援单和扣款；供应商后台 · 服务表现；供应商后台 · 订单（列表、详情）；供应商后台 · 账单；供应商后台 · 通知（运营后台的通知中心、通知模板也在这里）；供应商后台 · 首页；司机页 · 司机任务页；官网（客人预订） · 多日行程报价页（/book/trip）；官网（客人预订） · 官网外框（页头、页脚、出错页）；官网（客人预订） · 旧预订地址跳转；官网（客人预订） · 法律文案（特定商取引法に基づく表記、キャンセルポリシー、プライバシーポリシー）；官网（客人预订） · 订单页（查订单、管理订单）；官网（客人预订） · 预订页（/book）；嵌入预订（合作网站上的组件和嵌入页） · 嵌入预订页（合作网站里的预订页）；登录和账号（两个后台共用） · 修改密码；登录和账号（两个后台共用） · 找不到页面；运营后台 · 主数据 · 车型组和附加服务；运营后台 · 主数据列表（城市、地点、车型组、附加服务）；运营后台 · 主数据编辑（共用表单）；运营后台 · 人工报价；运营后台 · 供应商（列表、新建、详情）；运营后台 · 共享区域去重；运营后台 · 取消政策；运营后台 · 商品（只读查看）；运营后台 · 处理导入的机场；运营后台 · 官网设置；运营后台 · 嵌入组件；运营后台 · 工单详情；运营后台 · 工单（列表、新建）；运营后台 · 常用线路（列表、新建、详情）；运营后台 · 平台员工；运营后台 · 异常队列；运营后台 · 待审核；运营后台 · 报价试算；运营后台 · 收款账户审核和银行文件；运营后台 · 救援；运营后台 · 未覆盖需求；运营后台 · 汇率；运营后台 · 渠道；运营后台 · 系统设置（审计日志、系统状态）；运营后台 · 订单（列表、详情）；运营后台 · 财务结算（账单、付款批次）；运营后台 · 账号安全和角色；运营后台 · 资质审核；运营后台 · 赔付表；运营后台 · 首页

文件：`apps/web/src/lib/itinerary-display-texts.ts`

| key | 状态 | 中文 | 类型 | 位置 |
| --- | --- | --- | --- | --- |
| `itinerary-display.note` | 已走 key | 价格按您填的经停点计算；当天临时去其他区域或超出预计可能会加收。 | 说明 | [itinerary-display-texts.ts:57](../../apps/web/src/lib/itinerary-display-texts.ts#L57) |
| `itinerary-display.minutes` | 已走 key | {minutes} 分钟 | 文字 | [itinerary-display-texts.ts:58](../../apps/web/src/lib/itinerary-display-texts.ts#L58) |
| `itinerary-display.hours` | 已走 key | {hours} 小时 | 文字 | [itinerary-display-texts.ts:59](../../apps/web/src/lib/itinerary-display-texts.ts#L59) |
| `itinerary-display.hoursMinutes` | 已走 key | {hours} 小时 {minutes} 分 | 文字 | [itinerary-display-texts.ts:60](../../apps/web/src/lib/itinerary-display-texts.ts#L60) |
| `itinerary-display.hoursMinutesLong` | 已走 key | {hours} 小时 {minutes} 分钟 | 文字 | [itinerary-display-texts.ts:61](../../apps/web/src/lib/itinerary-display-texts.ts#L61) |
| `itinerary-display.estimate` | 已走 key | 预计用时 {duration} | 文字 | [itinerary-display-texts.ts:62](../../apps/web/src/lib/itinerary-display-texts.ts#L62) |
| `itinerary-display.estimateBuffer` | 已走 key | 预计用时 {duration}（含缓冲） | 文字 | [itinerary-display-texts.ts:63](../../apps/web/src/lib/itinerary-display-texts.ts#L63) |
| `itinerary-display.estimateOver` | 已走 key | {estimate}，超过套餐时长，超出部分服务后按实际收取 | 文字 | [itinerary-display-texts.ts:64](../../apps/web/src/lib/itinerary-display-texts.ts#L64) |
| `itinerary-display.pointRequired` | 已走 key | 请选择第 {n} 个经停点，或删除这一行 | 提示 | [itinerary-display-texts.ts:65](../../apps/web/src/lib/itinerary-display-texts.ts#L65) |
| `itinerary-display.stayRequired` | 已走 key | 请选择停留时长 | 提示 | [itinerary-display-texts.ts:66](../../apps/web/src/lib/itinerary-display-texts.ts#L66) |
| `itinerary-display.autoHours` | 已走 key | 自动（{hours} 小时） | 文字 | [itinerary-display-texts.ts:67](../../apps/web/src/lib/itinerary-display-texts.ts#L67) |
| `itinerary-display.autoRange` | 已走 key | 自动（按车型 {low}–{high} 小时） | 文字 | [itinerary-display-texts.ts:68](../../apps/web/src/lib/itinerary-display-texts.ts#L68) |
| `itinerary-display.km` | 已走 key | {km} 公里 | 文字 | [itinerary-display-texts.ts:69](../../apps/web/src/lib/itinerary-display-texts.ts#L69) |
| `itinerary-display.itinerary` | 已走 key | 按行程预计 {total}，全程约 {km} | 文字 | [itinerary-display-texts.ts:70](../../apps/web/src/lib/itinerary-display-texts.ts#L70) |
| `itinerary-display.itineraryParts` | 已走 key | 按行程预计 {total}（行驶 {drive} + 停留 {stay}），全程约 {km} | 文字 | [itinerary-display-texts.ts:71](../../apps/web/src/lib/itinerary-display-texts.ts#L71) |
| `itinerary-display.itineraryPackage` | 已走 key | {text}，套餐 {hours} 小时 | 文字 | [itinerary-display-texts.ts:72](../../apps/web/src/lib/itinerary-display-texts.ts#L72) |
| `itinerary-display.routeFailure` | 已走 key | {where}路线暂时算不出来，没有在线报价。请联系客服人工报价，或调整经停点再试。 | 提示 | [itinerary-display-texts.ts:73](../../apps/web/src/lib/itinerary-display-texts.ts#L73) |
| `itinerary-display.routeFailureUnknown` | 已走 key | 有一段路线暂时算不出来，没有在线报价。请联系客服人工报价，或调整经停点再试。 | 提示 | [itinerary-display-texts.ts:74](../../apps/web/src/lib/itinerary-display-texts.ts#L74) |
| `itinerary-display.kind.pickup` | 已走 key | 上车加价 | 文字 | [itinerary-display-texts.ts:75](../../apps/web/src/lib/itinerary-display-texts.ts#L75) |
| `itinerary-display.kind.dropoff` | 已走 key | 下车加价 | 文字 | [itinerary-display-texts.ts:76](../../apps/web/src/lib/itinerary-display-texts.ts#L76) |
| `itinerary-display.kind.waypoint` | 已走 key | 行程加价 | 文字 | [itinerary-display-texts.ts:77](../../apps/web/src/lib/itinerary-display-texts.ts#L77) |
| `itinerary-display.kind.over_km` | 已走 key | 超公里费 | 文字 | [itinerary-display-texts.ts:78](../../apps/web/src/lib/itinerary-display-texts.ts#L78) |
| `itinerary-display.kind.overtime` | 已走 key | 超时费 | 文字 | [itinerary-display-texts.ts:79](../../apps/web/src/lib/itinerary-display-texts.ts#L79) |
| `itinerary-display.kind.adjust` | 已走 key | 调价 | 文字 | [itinerary-display-texts.ts:80](../../apps/web/src/lib/itinerary-display-texts.ts#L80) |
| `itinerary-display.kind.other` | 已走 key | 其他费用（加急、夜间、附加服务等） | 文字 | [itinerary-display-texts.ts:81](../../apps/web/src/lib/itinerary-display-texts.ts#L81) |
| `itinerary-display.kindFallback` | 已走 key | 其他费用 | 文字 | [itinerary-display-texts.ts:82](../../apps/web/src/lib/itinerary-display-texts.ts#L82) |
| `itinerary-display.basePrice` | 已走 key | 基础价 | 文字 | [itinerary-display-texts.ts:83](../../apps/web/src/lib/itinerary-display-texts.ts#L83) |
| `itinerary-display.basePackage` | 已走 key | 包车套餐 {hours} 小时 | 文字 | [itinerary-display-texts.ts:84](../../apps/web/src/lib/itinerary-display-texts.ts#L84) |
| `itinerary-display.whereDropoff` | 已走 key | 下车点 | 文字 | [itinerary-display-texts.ts:85](../../apps/web/src/lib/itinerary-display-texts.ts#L85) |
| `itinerary-display.labelDetail` | 已走 key | {label}（{detail}） | 名称 | [itinerary-display-texts.ts:86](../../apps/web/src/lib/itinerary-display-texts.ts#L86) |
| `itinerary-display.detailSeparator` | 已走 key | ， | 文字 | [itinerary-display-texts.ts:87](../../apps/web/src/lib/itinerary-display-texts.ts#L87) |
| `itinerary-display.listSeparator` | 已走 key | 、 | 文字 | [itinerary-display-texts.ts:88](../../apps/web/src/lib/itinerary-display-texts.ts#L88) |
| `itinerary-display.waypointUnpriced` | 已走 key | {stops}暂时没有在线报价，请联系客服人工报价，或去掉这个经停点再试。 | 文字 | [itinerary-display-texts.ts:89](../../apps/web/src/lib/itinerary-display-texts.ts#L89) |
| `itinerary-display.waypointUnpricedAny` | 已走 key | 有经停点暂时没有在线报价，请联系客服人工报价，或去掉这个经停点再试。 | 文字 | [itinerary-display-texts.ts:90](../../apps/web/src/lib/itinerary-display-texts.ts#L90) |
| `itinerary-display.minOne` | 已走 key | 有一个车型最短 {hours} 小时。 | 文字 | [itinerary-display-texts.ts:91](../../apps/web/src/lib/itinerary-display-texts.ts#L91) |
| `itinerary-display.minMany` | 已走 key | 有 {count} 个车型最短 {hours} 小时。 | 文字 | [itinerary-display-texts.ts:92](../../apps/web/src/lib/itinerary-display-texts.ts#L92) |
| `itinerary-display.minOneChosen` | 已走 key | 有一个车型最短 {hours} 小时，选 {chosen} 小时订不了。 | 文字 | [itinerary-display-texts.ts:93](../../apps/web/src/lib/itinerary-display-texts.ts#L93) |
| `itinerary-display.minManyChosen` | 已走 key | 有 {count} 个车型最短 {hours} 小时，选 {chosen} 小时订不了。 | 文字 | [itinerary-display-texts.ts:94](../../apps/web/src/lib/itinerary-display-texts.ts#L94) |
| `itinerary-display.longDuration` | 已走 key | 您的行程预计用时 {duration}，已超出司机单日法定工作时长的建议范围。建议适当缩减行程或减少经停点，让旅途更轻松舒适。 | 文字 | [itinerary-display-texts.ts:95](../../apps/web/src/lib/itinerary-display-texts.ts#L95) |
| `itinerary-display.longDistance` | 已走 key | 您的行程全程约 {km} 公里，超出单日包车的建议距离，将产生较多超公里费。建议适当缩减行程或减少经停点，让旅途更轻松舒适。 | 文字 | [itinerary-display-texts.ts:96](../../apps/web/src/lib/itinerary-display-texts.ts#L96) |
| `itinerary-display.longestByTime` | 已走 key | 耗时最长的一段：{from} → {to}，行驶约 {duration}。 | 文字 | [itinerary-display-texts.ts:97](../../apps/web/src/lib/itinerary-display-texts.ts#L97) |
| `itinerary-display.longestByDistance` | 已走 key | 距离最长的一段：{from} → {to}，约 {km} 公里。 | 文字 | [itinerary-display-texts.ts:98](../../apps/web/src/lib/itinerary-display-texts.ts#L98) |
| `itinerary-display.waypointLimit` | 已走 key | 最多 {max} 个经停点，更多请联系客服定制。 | 文字 | [itinerary-display-texts.ts:99](../../apps/web/src/lib/itinerary-display-texts.ts#L99) |

## 包车行程地图和编号（itinerary-texts.ts）

用在：供应商后台 · Webhook 设置（运营后台的推送记录也在这里）；供应商后台 · 价格规则总览；供应商后台 · 企业信息；供应商后台 · 公司；供应商后台 · 区域列表；供应商后台 · 区域地图（运营后台也用）；供应商后台 · 区域编辑；供应商后台 · 司机和车辆；供应商后台 · 商品列表；供应商后台 · 商品编辑；供应商后台 · 工单；供应商后台 · 收款账户；供应商后台 · 救援单和扣款；供应商后台 · 服务表现；供应商后台 · 订单（列表、详情）；供应商后台 · 账单；供应商后台 · 通知（运营后台的通知中心、通知模板也在这里）；供应商后台 · 首页；司机页 · 司机任务页；官网（客人预订） · 多日行程报价页（/book/trip）；官网（客人预订） · 官网外框（页头、页脚、出错页）；官网（客人预订） · 旧预订地址跳转；官网（客人预订） · 法律文案（特定商取引法に基づく表記、キャンセルポリシー、プライバシーポリシー）；官网（客人预订） · 订单页（查订单、管理订单）；官网（客人预订） · 预订页（/book）；嵌入预订（合作网站上的组件和嵌入页） · 嵌入预订页（合作网站里的预订页）；登录和账号（两个后台共用） · 修改密码；登录和账号（两个后台共用） · 找不到页面；运营后台 · 主数据 · 车型组和附加服务；运营后台 · 主数据列表（城市、地点、车型组、附加服务）；运营后台 · 主数据编辑（共用表单）；运营后台 · 人工报价；运营后台 · 供应商（列表、新建、详情）；运营后台 · 共享区域去重；运营后台 · 取消政策；运营后台 · 商品（只读查看）；运营后台 · 处理导入的机场；运营后台 · 官网设置；运营后台 · 嵌入组件；运营后台 · 工单详情；运营后台 · 工单（列表、新建）；运营后台 · 常用线路（列表、新建、详情）；运营后台 · 平台员工；运营后台 · 异常队列；运营后台 · 待审核；运营后台 · 报价试算；运营后台 · 收款账户审核和银行文件；运营后台 · 救援；运营后台 · 未覆盖需求；运营后台 · 汇率；运营后台 · 渠道；运营后台 · 系统设置（审计日志、系统状态）；运营后台 · 订单（列表、详情）；运营后台 · 财务结算（账单、付款批次）；运营后台 · 账号安全和角色；运营后台 · 资质审核；运营后台 · 赔付表；运营后台 · 首页

文件：`apps/web/src/lib/itinerary-texts.ts`

| key | 状态 | 中文 | 类型 | 位置 |
| --- | --- | --- | --- | --- |
| `itinerary.pickup` | 已走 key | 上车 | 文字 | [itinerary-texts.ts:68](../../apps/web/src/lib/itinerary-texts.ts#L68) |
| `itinerary.stop` | 已走 key | 经停 | 文字 | [itinerary-texts.ts:69](../../apps/web/src/lib/itinerary-texts.ts#L69) |
| `itinerary.dropoff` | 已走 key | 下车 | 文字 | [itinerary-texts.ts:70](../../apps/web/src/lib/itinerary-texts.ts#L70) |
| `itinerary.routeTitle` | 已走 key | 行程路线 | 标题 | [itinerary-texts.ts:71](../../apps/web/src/lib/itinerary-texts.ts#L71) |
| `itinerary.listOnly` | 已走 key | 经停较多，仅显示列表 | 文字 | [itinerary-texts.ts:72](../../apps/web/src/lib/itinerary-texts.ts#L72) |
| `itinerary.updating` | 已走 key | 路线更新中 | 文字 | [itinerary-texts.ts:73](../../apps/web/src/lib/itinerary-texts.ts#L73) |
| `itinerary.mapAlt` | 已走 key | 路线图：{chain} | 文字 | [itinerary-texts.ts:74](../../apps/web/src/lib/itinerary-texts.ts#L74) |
| `itinerary.mapAltTotal` | 已走 key | 路线图：{chain}，约 {duration} · {km} | 文字 | [itinerary-texts.ts:75](../../apps/web/src/lib/itinerary-texts.ts#L75) |
| `itinerary.drive` | 已走 key | 行驶约 {duration} | 文字 | [itinerary-texts.ts:76](../../apps/web/src/lib/itinerary-texts.ts#L76) |
| `itinerary.driveKm` | 已走 key | 行驶约 {duration} · {km} | 文字 | [itinerary-texts.ts:77](../../apps/web/src/lib/itinerary-texts.ts#L77) |
| `itinerary.breakdownStops` | 已走 key | {numbers} · 经停 | 文字 | [itinerary-texts.ts:78](../../apps/web/src/lib/itinerary-texts.ts#L78) |
| `itinerary.unavailableStop` | 已走 key | {number} 号点「{name}」 | 文字 | [itinerary-texts.ts:79](../../apps/web/src/lib/itinerary-texts.ts#L79) |
| `itinerary.legFailure` | 已走 key | 第 {leg} 段（{from}「{fromName}」→ {to}「{toName}」） | 提示 | [itinerary-texts.ts:80](../../apps/web/src/lib/itinerary-texts.ts#L80) |
| `itinerary.areaStops` | 已走 key | 经停（{numbers} 号点） | 文字 | [itinerary-texts.ts:81](../../apps/web/src/lib/itinerary-texts.ts#L81) |
| `itinerary.navigateTo` | 已走 key | 导航到 {number} 号点 | 文字 | [itinerary-texts.ts:82](../../apps/web/src/lib/itinerary-texts.ts#L82) |
| `itinerary.suggestTitle` | 已走 key | 建议顺序，可省 {saved} | 标题 | [itinerary-texts.ts:83](../../apps/web/src/lib/itinerary-texts.ts#L83) |
| `itinerary.suggestTitleSame` | 已走 key | 建议顺序，可省 {saved}，价格不变 | 标题 | [itinerary-texts.ts:84](../../apps/web/src/lib/itinerary-texts.ts#L84) |
| `itinerary.suggestTooLong` | 已走 key | 当前顺序超过在线下单时长，按建议顺序约 {duration}，可以在线下单 | 文字 | [itinerary-texts.ts:85](../../apps/web/src/lib/itinerary-texts.ts#L85) |
| `itinerary.suggestPending` | 已走 key | 建议顺序：计算中… | 文字 | [itinerary-texts.ts:86](../../apps/web/src/lib/itinerary-texts.ts#L86) |
| `itinerary.suggestCurrent` | 已走 key | 当前顺序 | 文字 | [itinerary-texts.ts:87](../../apps/web/src/lib/itinerary-texts.ts#L87) |
| `itinerary.suggestSuggested` | 已走 key | 建议顺序 | 文字 | [itinerary-texts.ts:88](../../apps/web/src/lib/itinerary-texts.ts#L88) |
| `itinerary.suggestAdopt` | 已走 key | 采用建议顺序 | 文字 | [itinerary-texts.ts:89](../../apps/web/src/lib/itinerary-texts.ts#L89) |
| `itinerary.suggestKeep` | 已走 key | 保持我的顺序 | 文字 | [itinerary-texts.ts:90](../../apps/web/src/lib/itinerary-texts.ts#L90) |
| `itinerary.suggestRecomputing` | 已走 key | 正在按最新行程重算建议… | 文字 | [itinerary-texts.ts:91](../../apps/web/src/lib/itinerary-texts.ts#L91) |
| `itinerary.suggestRestore` | 已走 key | 恢复原来的顺序 | 文字 | [itinerary-texts.ts:92](../../apps/web/src/lib/itinerary-texts.ts#L92) |
| `itinerary.suggestAdopted` | 已走 key | 已按建议顺序排列：{chain} | 文字 | [itinerary-texts.ts:93](../../apps/web/src/lib/itinerary-texts.ts#L93) |
| `itinerary.suggestRestored` | 已走 key | 已恢复原来的顺序 | 文字 | [itinerary-texts.ts:94](../../apps/web/src/lib/itinerary-texts.ts#L94) |
| `itinerary.suggestPriceUpdated` | 已走 key | 价格已更新：{vehicle} {price} | 文字 | [itinerary-texts.ts:95](../../apps/web/src/lib/itinerary-texts.ts#L95) |
| `itinerary.suggestPrice` | 已走 key | {vehicle} {price} | 文字 | [itinerary-texts.ts:96](../../apps/web/src/lib/itinerary-texts.ts#L96) |
| `itinerary.suggestRegion` | 已走 key | 经停顺序建议 | 文字 | [itinerary-texts.ts:97](../../apps/web/src/lib/itinerary-texts.ts#L97) |
| `itinerary.optimizeTitle` | 已走 key | 经停顺序建议（谷歌地图） | 标题 | [itinerary-texts.ts:98](../../apps/web/src/lib/itinerary-texts.ts#L98) |
| `itinerary.optimizeIntro` | 已走 key | 包车客人填 2 个以上经停时，用谷歌地图算更省路程的顺序（按调用次数计费，比路线预估贵一倍）。同一组经停 24 小时内不再调用；次数按东京时间每天 0 点重新计。 | 说明 | [itinerary-texts.ts:99](../../apps/web/src/lib/itinerary-texts.ts#L99) |
| `itinerary.optimizeCalls` | 已走 key | 今天的调用（{day}） | 文字 | [itinerary-texts.ts:100](../../apps/web/src/lib/itinerary-texts.ts#L100) |
| `itinerary.optimizeLimit` | 已走 key | {calls} / {limit} 次（含重试） | 文字 | [itinerary-texts.ts:101](../../apps/web/src/lib/itinerary-texts.ts#L101) |
| `itinerary.optimizeRefused` | 已走 key | 今天被上限挡下 | 文字 | [itinerary-texts.ts:102](../../apps/web/src/lib/itinerary-texts.ts#L102) |
| `itinerary.rulesSuggestLegend` | 已走 key | 经停顺序建议 | 标题 | [itinerary-texts.ts:103](../../apps/web/src/lib/itinerary-texts.ts#L103) |
| `itinerary.rulesSuggestLabel` | 已走 key | 提示更省路程的经停顺序 | 名称 | [itinerary-texts.ts:104](../../apps/web/src/lib/itinerary-texts.ts#L104) |
| `itinerary.rulesSuggestHint` | 已走 key | 客人填 2 个以上经停时，提示更省路程的顺序，并给出按建议顺序的价格。关了只是这个商品不显示建议价，客人自己排的任何顺序照常报价。默认开。 | 说明 | [itinerary-texts.ts:105](../../apps/web/src/lib/itinerary-texts.ts#L105) |
| `itinerary.arriveByLabel` | 已走 key | 经停点 {number} 指定到达时间（选填） | 名称 | [itinerary-texts.ts:106](../../apps/web/src/lib/itinerary-texts.ts#L106) |
| `itinerary.arriveByNextDay` | 已走 key | 次日 {time} | 文字 | [itinerary-texts.ts:107](../../apps/web/src/lib/itinerary-texts.ts#L107) |
| `itinerary.arriveByLaterDay` | 已走 key | 第 {day} 天 {time} | 文字 | [itinerary-texts.ts:108](../../apps/web/src/lib/itinerary-texts.ts#L108) |
| `itinerary.arriveByFormat` | 已走 key | 请按 HH:MM 填写到达时间，或清空 | 文字 | [itinerary-texts.ts:109](../../apps/web/src/lib/itinerary-texts.ts#L109) |
| `itinerary.arriveByDeadline` | 已走 key | 须在 {time} 前到达 | 文字 | [itinerary-texts.ts:110](../../apps/web/src/lib/itinerary-texts.ts#L110) |
| `itinerary.arriveByLocked` | 已走 key | {name}，须在 {time} 前到达，已锁定，不参与建议顺序，只能用上移 / 下移调整 | 文字 | [itinerary-texts.ts:111](../../apps/web/src/lib/itinerary-texts.ts#L111) |
| `itinerary.arriveByLockedIcon` | 已走 key | 已锁定 | 文字 | [itinerary-texts.ts:112](../../apps/web/src/lib/itinerary-texts.ts#L112) |
| `itinerary.arriveByLate` | 已走 key | 预计 {eta} 到，晚于指定的 {time} | 文字 | [itinerary-texts.ts:113](../../apps/web/src/lib/itinerary-texts.ts#L113) |
| `itinerary.arriveByLateStop` | 已走 key | {name}：预计 {eta} 到，晚于指定的 {time} | 文字 | [itinerary-texts.ts:114](../../apps/web/src/lib/itinerary-texts.ts#L114) |
| `itinerary.arriveByLateAdjust` | 已走 key | 预计 {eta} 到，晚于指定的 {time}，来不及。请把上车时间提前到 {start} 或更早，或减少前面的经停、缩短停留 | 文字 | [itinerary-texts.ts:115](../../apps/web/src/lib/itinerary-texts.ts#L115) |
| `itinerary.timeDepart` | 已走 key | {time} 出发 | 文字 | [itinerary-texts.ts:116](../../apps/web/src/lib/itinerary-texts.ts#L116) |
| `itinerary.timeArrive` | 已走 key | 预计 {time} 到 | 文字 | [itinerary-texts.ts:117](../../apps/web/src/lib/itinerary-texts.ts#L117) |
| `itinerary.timeArriveDepart` | 已走 key | 预计 {arrive} 到 · {depart} 出发 | 文字 | [itinerary-texts.ts:118](../../apps/web/src/lib/itinerary-texts.ts#L118) |
| `itinerary.arriveByFieldHint` | 已走 key | 填了指定到达时间的经停会锁定位置，不参与建议顺序。 | 说明 | [itinerary-texts.ts:119](../../apps/web/src/lib/itinerary-texts.ts#L119) |
| `itinerary.overKmLine` | 已走 key | 超公里：全程 {route} 公里，套餐含 {packageKm} 公里，超出 {over} 公里 × 每公里 {perKm} = {fee}{note} | 文字 | [itinerary-texts.ts:120](../../apps/web/src/lib/itinerary-texts.ts#L120) |
| `itinerary.overKmByMeter` | 已走 key | （按米计，四舍五入） | 文字 | [itinerary-texts.ts:121](../../apps/web/src/lib/itinerary-texts.ts#L121) |

## 主数据各种值在界面上的写法（master-display.ts）

用在：供应商后台 · Webhook 设置（运营后台的推送记录也在这里）；供应商后台 · 价格规则总览；供应商后台 · 企业信息；供应商后台 · 公司；供应商后台 · 区域列表；供应商后台 · 区域地图（运营后台也用）；供应商后台 · 区域编辑；供应商后台 · 司机和车辆；供应商后台 · 商品列表；供应商后台 · 商品编辑；供应商后台 · 工单；供应商后台 · 收款账户；供应商后台 · 救援单和扣款；供应商后台 · 服务表现；供应商后台 · 订单（列表、详情）；供应商后台 · 账单；供应商后台 · 通知（运营后台的通知中心、通知模板也在这里）；供应商后台 · 首页；司机页 · 司机任务页；官网（客人预订） · 多日行程报价页（/book/trip）；官网（客人预订） · 官网外框（页头、页脚、出错页）；官网（客人预订） · 旧预订地址跳转；官网（客人预订） · 法律文案（特定商取引法に基づく表記、キャンセルポリシー、プライバシーポリシー）；官网（客人预订） · 订单页（查订单、管理订单）；官网（客人预订） · 预订页（/book）；嵌入预订（合作网站上的组件和嵌入页） · 嵌入预订页（合作网站里的预订页）；登录和账号（两个后台共用） · 修改密码；登录和账号（两个后台共用） · 找不到页面；运营后台 · 主数据 · 地点；运营后台 · 主数据 · 城市；运营后台 · 主数据 · 车型组和附加服务；运营后台 · 主数据列表（城市、地点、车型组、附加服务）；运营后台 · 主数据编辑（共用表单）；运营后台 · 人工报价；运营后台 · 供应商（列表、新建、详情）；运营后台 · 共享区域去重；运营后台 · 取消政策；运营后台 · 商品（只读查看）；运营后台 · 处理导入的机场；运营后台 · 官网设置；运营后台 · 嵌入组件；运营后台 · 工单详情；运营后台 · 工单（列表、新建）；运营后台 · 常用线路（列表、新建、详情）；运营后台 · 平台员工；运营后台 · 异常队列；运营后台 · 待审核；运营后台 · 报价试算；运营后台 · 收款账户审核和银行文件；运营后台 · 救援；运营后台 · 未覆盖需求；运营后台 · 汇率；运营后台 · 渠道；运营后台 · 系统设置（审计日志、系统状态）；运营后台 · 订单（列表、详情）；运营后台 · 财务结算（账单、付款批次）；运营后台 · 账号安全和角色；运营后台 · 资质审核；运营后台 · 赔付表；运营后台 · 首页

文件：`apps/web/src/lib/master-display.ts`

| key | 状态 | 中文 | 类型 | 位置 |
| --- | --- | --- | --- | --- |
| `master-display.7dd41fc5` | 写死 | 中文 | 名称 | [master-display.ts:26](../../apps/web/src/lib/master-display.ts#L26) |
| `master-display.70e9ef0b` | 写死 | 日语 | 名称 | [master-display.ts:27](../../apps/web/src/lib/master-display.ts#L27) |
| `master-display.f835a065` | 写死 | 英语 | 名称 | [master-display.ts:28](../../apps/web/src/lib/master-display.ts#L28) |
| `master-display.0bfbaa07` | 写死 | 韩语 | 名称 | [master-display.ts:29](../../apps/web/src/lib/master-display.ts#L29) |
| `master-display.dabe6eaa` | 写死 | 启用 | 名称 | [master-display.ts:78](../../apps/web/src/lib/master-display.ts#L78) |
| `master-display.cdc4807e` | 写死 | 已停用 | 名称 | [master-display.ts:79](../../apps/web/src/lib/master-display.ts#L79) |
| `master-display.5484a98c` | 写死 | 车站 | 文字 | [master-display.ts:134](../../apps/web/src/lib/master-display.ts#L134) |
| `master-display.6e184a92` | 写死 | 出口 | 文字 | [master-display.ts:134](../../apps/web/src/lib/master-display.ts#L134) |
| `master-display.c19bf469` | 写死 | 机场 | 文字 | [master-display.ts:134](../../apps/web/src/lib/master-display.ts#L134) |
| `master-display.da32d373` | 写死 | 地标 | 文字 | [master-display.ts:134](../../apps/web/src/lib/master-display.ts#L134) |
| `master-display.ec9f0917` | 写死 | 航站楼 | 文字 | [master-display.ts:134](../../apps/web/src/lib/master-display.ts#L134) |
| `master-display.02a72fc5` | 写死 | 国际 | 文字 | [master-display.ts:135](../../apps/web/src/lib/master-display.ts#L135) |
| `master-display.0d7bd247` | 写死 | 国际和国内 | 文字 | [master-display.ts:135](../../apps/web/src/lib/master-display.ts#L135) |
| `master-display.a88b9440` | 写死 | 国内 | 文字 | [master-display.ts:135](../../apps/web/src/lib/master-display.ts#L135) |
| `master-display.68dfbf4d` | 写死 | 电动 | 文字 | [master-display.ts:136](../../apps/web/src/lib/master-display.ts#L136) |
| `master-display.aa38388c` | 写死 | 燃油 | 文字 | [master-display.ts:136](../../apps/web/src/lib/master-display.ts#L136) |
| `master-display.17939b03` | 写死 | 接送机 | 文字 | [master-display.ts:137](../../apps/web/src/lib/master-display.ts#L137) |
| `master-display.17cce1d5` | 写死 | 点对点 | 文字 | [master-display.ts:137](../../apps/web/src/lib/master-display.ts#L137) |
| `master-display.234c0ca1` | 写死 | 包车 | 文字 | [master-display.ts:137](../../apps/web/src/lib/master-display.ts#L137) |
| `master-display.2c66fbd9` | 写死 | 按时长 | 文字 | [master-display.ts:138](../../apps/web/src/lib/master-display.ts#L138) |
| `master-display.396969fd` | 写死 | 按个 | 文字 | [master-display.ts:138](../../apps/web/src/lib/master-display.ts#L138) |
| `master-display.4cecc991` | 写死 | 按人 | 文字 | [master-display.ts:138](../../apps/web/src/lib/master-display.ts#L138) |
| `master-display.9606e945` | 写死 | 按次 | 文字 | [master-display.ts:138](../../apps/web/src/lib/master-display.ts#L138) |
| `master-display.dd9e5639` | 写死 | 每个订单收一次 | 文字 | [master-display.ts:140](../../apps/web/src/lib/master-display.ts#L140) |
| `master-display.9d7cf241` | 写死 | 按数量收，例如每个座椅 | 文字 | [master-display.ts:141](../../apps/web/src/lib/master-display.ts#L141) |
| `master-display.dc29f913` | 写死 | 按乘客人数收 | 文字 | [master-display.ts:142](../../apps/web/src/lib/master-display.ts#L142) |
| `master-display.476b72cd` | 写死 | 按服务时长收 | 文字 | [master-display.ts:143](../../apps/web/src/lib/master-display.ts#L143) |
| `master-display.e2dff6c5` | 写死 | 没有名称或三字代码里带「{query}」的接送点。 | 文字 | [master-display.ts:200](../../apps/web/src/lib/master-display.ts#L200) |
| `master-display.ba3dc59c` | 写死 | 没有名称里带「{query}」的接送点。有 {length} 个机场或车站目前只有英文名（例如 {code} {text}），请输入英文名或三字代码查找；要用中文名搜，请联系平台运营在「主数据 → 地点」里补上中文名。 | 文字 | [master-display.ts:202](../../apps/web/src/lib/master-display.ts#L202) |

## 两步验证的文案（mfa-display.ts）

用在：供应商后台 · 收款账户；登录和账号（两个后台共用） · 两步验证；登录和账号（两个后台共用） · 修改密码；运营后台 · 账号安全和角色

文件：`apps/web/src/lib/mfa-display.ts`

| key | 状态 | 中文 | 类型 | 位置 |
| --- | --- | --- | --- | --- |
| `mfa-display.d9a7f74a` | 写死 | 请输入验证器上显示的 6 位数字 | 文字 | [mfa-display.ts:14](../../apps/web/src/lib/mfa-display.ts#L14) |
| `mfa-display.ece5d222` | 写死 | 恢复码是 16 个字母和数字（可以不带连字符） | 文字 | [mfa-display.ts:18](../../apps/web/src/lib/mfa-display.ts#L18) |
| `mfa-display.a348d5fa` | 写死 | 动态码或恢复码不对。请看验证器上现在显示的数字再输一次；手机时间不准也会对不上。 | 提示 | [mfa-display.ts:29](../../apps/web/src/lib/mfa-display.ts#L29) |
| `mfa-display.77e32d6d` | 写死 | 这个动态码刚刚用过了。请等验证器上出现下一个（最多 30 秒）再输入。 | 提示 | [mfa-display.ts:31](../../apps/web/src/lib/mfa-display.ts#L31) |
| `mfa-display.dbd7e5a9` | 写死 | 这个二维码已经过期（15 分钟），请重新生成一个再扫。 | 提示 | [mfa-display.ts:33](../../apps/web/src/lib/mfa-display.ts#L33) |
| `mfa-display.c37edbc7` | 写死 | 平台还没有配置好两步验证需要的加密密钥，现在不能绑定或验证。请联系技术人员。 | 提示 | [mfa-display.ts:35](../../apps/web/src/lib/mfa-display.ts#L35) |
| `mfa-display.63294e87` | 写死 | 读不出你的两步验证密钥。请联系超级管理员重置你的两步验证，然后重新绑定。 | 提示 | [mfa-display.ts:37](../../apps/web/src/lib/mfa-display.ts#L37) |
| `mfa-display.66883ba0` | 写死 | 请先输入现在验证器上的动态码（或一个恢复码），确认是你本人。 | 提示 | [mfa-display.ts:39](../../apps/web/src/lib/mfa-display.ts#L39) |
| `mfa-display.270264db` | 写死 | 系统暂时无法完成两步验证，请稍后再试。 | 提示 | [mfa-display.ts:44](../../apps/web/src/lib/mfa-display.ts#L44) |
| `mfa-display.7f412dc0` | 写死 | NOZOMI 运营后台 · 两步验证恢复码 | 文字 | [mfa-display.ts:73](../../apps/web/src/lib/mfa-display.ts#L73) |
| `mfa-display.b36384da` | 写死 | 账号：{email} | 文字 | [mfa-display.ts:74](../../apps/web/src/lib/mfa-display.ts#L74) |
| `mfa-display.039066b8` | 写死 | 生成时间：{…} | 文字 | [mfa-display.ts:75](../../apps/web/src/lib/mfa-display.ts#L75) |
| `mfa-display.c1ebe351` | 写死 | 手机丢了或验证器打不开时，登录时可以用其中一个代替动态码。每个只能用一次。 | 文字 | [mfa-display.ts:77](../../apps/web/src/lib/mfa-display.ts#L77) |
| `mfa-display.44911451` | 写死 | 请存在只有你自己能打开的地方（密码管理器、打印出来锁好），不要发给任何人。 | 文字 | [mfa-display.ts:78](../../apps/web/src/lib/mfa-display.ts#L78) |

## 供应商账号两步验证（mfa-texts.ts）

用在：供应商后台 · 企业信息；供应商后台 · 公司；供应商后台 · 收款账户；登录和账号（两个后台共用） · 两步验证；登录和账号（两个后台共用） · 修改密码；运营后台 · 人工报价；运营后台 · 供应商（列表、新建、详情）；运营后台 · 取消政策；运营后台 · 工单详情；运营后台 · 工单（列表、新建）；运营后台 · 异常队列；运营后台 · 待审核；运营后台 · 收款账户审核和银行文件；运营后台 · 汇率；运营后台 · 渠道；运营后台 · 系统设置（审计日志、系统状态）；运营后台 · 订单（列表、详情）；运营后台 · 财务结算（账单、付款批次）；运营后台 · 账号安全和角色；运营后台 · 赔付表；运营后台 · 首页

文件：`apps/web/src/lib/mfa-texts.ts`

| key | 状态 | 中文 | 类型 | 位置 |
| --- | --- | --- | --- | --- |
| `mfa.docTitleEnroll` | 已走 key | 绑定两步验证 · NOZOMI 供应商后台 | 标题 | [mfa-texts.ts:10](../../apps/web/src/lib/mfa-texts.ts#L10) |
| `mfa.docTitleVerify` | 已走 key | 两步验证 · NOZOMI 供应商后台 | 标题 | [mfa-texts.ts:11](../../apps/web/src/lib/mfa-texts.ts#L11) |
| `mfa.verifyIntro` | 已走 key | 这个账号开启了两步验证：每次登录都要输入验证器上的动态码。 | 说明 | [mfa-texts.ts:12](../../apps/web/src/lib/mfa-texts.ts#L12) |
| `mfa.enrollIntro` | 已走 key | 你们已经在平台填了收款账户，供应商后台的所有账号都必须开启两步验证：以后每次登录，除了密码，还要输入手机验证器上的 6 位动态码。只需要设置这一次。 | 说明 | [mfa-texts.ts:13](../../apps/web/src/lib/mfa-texts.ts#L13) |
| `mfa.lostHelp` | 已走 key | 手机和恢复码都找不到了：请联系平台客服，由平台核对身份后重置你的两步验证。 | 说明 | [mfa-texts.ts:14](../../apps/web/src/lib/mfa-texts.ts#L14) |
| `mfa.codeHint` | 已走 key | 打开手机上的验证器 App，输入「NOZOMI 供应商后台」这一项现在显示的 6 位数字。 | 说明 | [mfa-texts.ts:15](../../apps/web/src/lib/mfa-texts.ts#L15) |
| `mfa.recoveryFileTitle` | 已走 key | NOZOMI 供应商后台 · 两步验证恢复码 | 标题 | [mfa-texts.ts:16](../../apps/web/src/lib/mfa-texts.ts#L16) |
| `mfa.pageTitle` | 已走 key | 账号安全 | 标题 | [mfa-texts.ts:19](../../apps/web/src/lib/mfa-texts.ts#L19) |
| `mfa.docTitle` | 已走 key | 账号安全 · NOZOMI 供应商后台 | 标题 | [mfa-texts.ts:20](../../apps/web/src/lib/mfa-texts.ts#L20) |
| `mfa.cardTitle` | 已走 key | 两步验证 | 标题 | [mfa-texts.ts:21](../../apps/web/src/lib/mfa-texts.ts#L21) |
| `mfa.introRequired` | 已走 key | 你们已经填了收款账户，供应商后台的所有账号都必须开启两步验证，不能关闭。 | 说明 | [mfa-texts.ts:22](../../apps/web/src/lib/mfa-texts.ts#L22) |
| `mfa.introOptional` | 已走 key | 开启后，每次登录除了密码还要输入手机验证器上的动态码。填了收款账户以后所有账号都必须开启；提交、修改收款账户也要输入一次动态码。 | 说明 | [mfa-texts.ts:23](../../apps/web/src/lib/mfa-texts.ts#L23) |
| `mfa.statusLabel` | 已走 key | 状态 | 名称 | [mfa-texts.ts:24](../../apps/web/src/lib/mfa-texts.ts#L24) |
| `mfa.statusOn` | 已走 key | 已开启 | 文字 | [mfa-texts.ts:25](../../apps/web/src/lib/mfa-texts.ts#L25) |
| `mfa.statusOff` | 已走 key | 未开启 | 文字 | [mfa-texts.ts:26](../../apps/web/src/lib/mfa-texts.ts#L26) |
| `mfa.enabledAtLabel` | 已走 key | 绑定时间 | 名称 | [mfa-texts.ts:27](../../apps/web/src/lib/mfa-texts.ts#L27) |
| `mfa.remainingLabel` | 已走 key | 剩余恢复码 | 名称 | [mfa-texts.ts:28](../../apps/web/src/lib/mfa-texts.ts#L28) |
| `mfa.remainingValue` | 已走 key | {n} 个 | 文字 | [mfa-texts.ts:29](../../apps/web/src/lib/mfa-texts.ts#L29) |
| `mfa.lowCodes` | 已走 key | 恢复码只剩 {n} 个了，建议重新生成一组。 | 文字 | [mfa-texts.ts:30](../../apps/web/src/lib/mfa-texts.ts#L30) |
| `mfa.noCodes` | 已走 key | 恢复码已经用完了。手机丢了的话只能请平台重置，请现在重新生成一组。 | 文字 | [mfa-texts.ts:31](../../apps/web/src/lib/mfa-texts.ts#L31) |
| `mfa.enable` | 已走 key | 开启两步验证 | 文字 | [mfa-texts.ts:32](../../apps/web/src/lib/mfa-texts.ts#L32) |
| `mfa.rebind` | 已走 key | 换手机（重新绑定验证器） | 文字 | [mfa-texts.ts:33](../../apps/web/src/lib/mfa-texts.ts#L33) |
| `mfa.regenerate` | 已走 key | 重新生成恢复码 | 文字 | [mfa-texts.ts:34](../../apps/web/src/lib/mfa-texts.ts#L34) |
| `mfa.disable` | 已走 key | 关闭两步验证 | 文字 | [mfa-texts.ts:35](../../apps/web/src/lib/mfa-texts.ts#L35) |
| `mfa.confirmTitleRebind` | 已走 key | 换手机：先确认是你本人 | 标题 | [mfa-texts.ts:36](../../apps/web/src/lib/mfa-texts.ts#L36) |
| `mfa.confirmTitleCodes` | 已走 key | 重新生成恢复码：先确认是你本人 | 标题 | [mfa-texts.ts:37](../../apps/web/src/lib/mfa-texts.ts#L37) |
| `mfa.confirmTitleDisable` | 已走 key | 关闭两步验证：先确认是你本人 | 标题 | [mfa-texts.ts:38](../../apps/web/src/lib/mfa-texts.ts#L38) |
| `mfa.confirmBodyRebind` | 已走 key | 输入现在验证器上的动态码（旧手机丢了的话用一个恢复码）。新的验证器绑好之前，旧的照常可用。 | 文字 | [mfa-texts.ts:39](../../apps/web/src/lib/mfa-texts.ts#L39) |
| `mfa.confirmBodyCodes` | 已走 key | 输入现在验证器上的动态码（或一个恢复码）。生成以后，旧的一组恢复码全部作废。 | 文字 | [mfa-texts.ts:40](../../apps/web/src/lib/mfa-texts.ts#L40) |
| `mfa.confirmBodyDisable` | 已走 key | 输入现在验证器上的动态码（或一个恢复码）。关闭以后，登录只要密码。 | 文字 | [mfa-texts.ts:41](../../apps/web/src/lib/mfa-texts.ts#L41) |
| `mfa.useRecovery` | 已走 key | 用恢复码 | 文字 | [mfa-texts.ts:42](../../apps/web/src/lib/mfa-texts.ts#L42) |
| `mfa.useCode` | 已走 key | 用验证器的动态码 | 文字 | [mfa-texts.ts:43](../../apps/web/src/lib/mfa-texts.ts#L43) |
| `mfa.recoveryLabel` | 已走 key | 恢复码 | 名称 | [mfa-texts.ts:44](../../apps/web/src/lib/mfa-texts.ts#L44) |
| `mfa.confirm` | 已走 key | 确认 | 按钮 | [mfa-texts.ts:45](../../apps/web/src/lib/mfa-texts.ts#L45) |
| `mfa.confirming` | 已走 key | 正在确认… | 文字 | [mfa-texts.ts:46](../../apps/web/src/lib/mfa-texts.ts#L46) |
| `mfa.cancel` | 已走 key | 取消 | 按钮 | [mfa-texts.ts:47](../../apps/web/src/lib/mfa-texts.ts#L47) |
| `mfa.enrollTitle` | 已走 key | 绑定验证器 | 标题 | [mfa-texts.ts:48](../../apps/web/src/lib/mfa-texts.ts#L48) |
| `mfa.rebindTitle` | 已走 key | 绑定新的验证器 | 标题 | [mfa-texts.ts:49](../../apps/web/src/lib/mfa-texts.ts#L49) |
| `mfa.codesTitle` | 已走 key | 恢复码 | 标题 | [mfa-texts.ts:50](../../apps/web/src/lib/mfa-texts.ts#L50) |
| `mfa.done` | 已走 key | 完成 | 文字 | [mfa-texts.ts:51](../../apps/web/src/lib/mfa-texts.ts#L51) |
| `mfa.toastEnabled` | 已走 key | 两步验证已开启，其他设备上的登录都已退出 | 文字 | [mfa-texts.ts:52](../../apps/web/src/lib/mfa-texts.ts#L52) |
| `mfa.toastRebind` | 已走 key | 已换上新的验证器，其他设备上的登录都已退出 | 文字 | [mfa-texts.ts:53](../../apps/web/src/lib/mfa-texts.ts#L53) |
| `mfa.toastDisabled` | 已走 key | 两步验证已关闭 | 文字 | [mfa-texts.ts:54](../../apps/web/src/lib/mfa-texts.ts#L54) |
| `mfa.loadFailed` | 已走 key | 加载失败 | 提示 | [mfa-texts.ts:55](../../apps/web/src/lib/mfa-texts.ts#L55) |
| `mfa.loadFailedHint` | 已走 key | 请检查网络后重试。 | 说明 | [mfa-texts.ts:56](../../apps/web/src/lib/mfa-texts.ts#L56) |
| `mfa.retry` | 已走 key | 重试 | 文字 | [mfa-texts.ts:57](../../apps/web/src/lib/mfa-texts.ts#L57) |
| `mfa.menuLabel` | 已走 key | 账号安全 | 名称 | [mfa-texts.ts:58](../../apps/web/src/lib/mfa-texts.ts#L58) |
| `mfa.stepUpLabel` | 已走 key | 两步验证动态码 | 名称 | [mfa-texts.ts:61](../../apps/web/src/lib/mfa-texts.ts#L61) |
| `mfa.payoutStepUpHint` | 已走 key | 改收款账户要再确认一次是你本人：输入验证器上现在的 6 位数字。 | 说明 | [mfa-texts.ts:62](../../apps/web/src/lib/mfa-texts.ts#L62) |
| `mfa.payoutEnrollFirstTitle` | 已走 key | 提交收款账户之前，要先开启两步验证。 | 标题 | [mfa-texts.ts:63](../../apps/web/src/lib/mfa-texts.ts#L63) |
| `mfa.payoutEnrollFirstBody` | 已走 key | 收款账户关系到打款，提交、修改都要输入一次验证器上的动态码；提交之后，你们所有账号登录都要两步验证。 | 文字 | [mfa-texts.ts:64](../../apps/web/src/lib/mfa-texts.ts#L64) |
| `mfa.goEnroll` | 已走 key | 去开启两步验证 | 文字 | [mfa-texts.ts:65](../../apps/web/src/lib/mfa-texts.ts#L65) |
| `mfa.passwordStepUpHint` | 已走 key | 这个账号开启了两步验证：改密码要再输入一次验证器上的动态码。 | 说明 | [mfa-texts.ts:66](../../apps/web/src/lib/mfa-texts.ts#L66) |
| `mfa.stepUpUseRecovery` | 已走 key | 手机不在身边？用恢复码 | 文字 | [mfa-texts.ts:67](../../apps/web/src/lib/mfa-texts.ts#L67) |
| `mfa.stepUpRecoveryHint` | 已走 key | 输入你保存的恢复码中的一个，用过就作废。 | 说明 | [mfa-texts.ts:68](../../apps/web/src/lib/mfa-texts.ts#L68) |
| `mfa.accountsTitle` | 已走 key | 账号与两步验证 | 标题 | [mfa-texts.ts:71](../../apps/web/src/lib/mfa-texts.ts#L71) |
| `mfa.accountsRequired` | 已走 key | 这家供应商已填收款账户，所有账号都必须开启两步验证；没开的下次登录会被要求先绑定。 | 提示 | [mfa-texts.ts:72](../../apps/web/src/lib/mfa-texts.ts#L72) |
| `mfa.accountsOptional` | 已走 key | 这家供应商还没填收款账户，两步验证由各账号自愿开启。 | 文字 | [mfa-texts.ts:73](../../apps/web/src/lib/mfa-texts.ts#L73) |
| `mfa.colName` | 已走 key | 姓名 | 名称 | [mfa-texts.ts:74](../../apps/web/src/lib/mfa-texts.ts#L74) |
| `mfa.colEmail` | 已走 key | 邮箱 | 文字 | [mfa-texts.ts:75](../../apps/web/src/lib/mfa-texts.ts#L75) |
| `mfa.colRole` | 已走 key | 角色 | 文字 | [mfa-texts.ts:76](../../apps/web/src/lib/mfa-texts.ts#L76) |
| `mfa.colStatus` | 已走 key | 账号状态 | 文字 | [mfa-texts.ts:77](../../apps/web/src/lib/mfa-texts.ts#L77) |
| `mfa.colMfa` | 已走 key | 两步验证 | 文字 | [mfa-texts.ts:78](../../apps/web/src/lib/mfa-texts.ts#L78) |
| `mfa.colActions` | 已走 key | 操作 | 文字 | [mfa-texts.ts:79](../../apps/web/src/lib/mfa-texts.ts#L79) |
| `mfa.mfaSince` | 已走 key | {date} 开启，剩 {n} 个恢复码 | 文字 | [mfa-texts.ts:80](../../apps/web/src/lib/mfa-texts.ts#L80) |
| `mfa.resetButton` | 已走 key | 重置两步验证 | 按钮 | [mfa-texts.ts:81](../../apps/web/src/lib/mfa-texts.ts#L81) |
| `mfa.resetTitle` | 已走 key | 重置「{name}」的两步验证 | 标题 | [mfa-texts.ts:82](../../apps/web/src/lib/mfa-texts.ts#L82) |
| `mfa.resetBody` | 已走 key | 提交后由另一位有审核权限的同事批准。批准后他的两步验证立即清掉，已经登录着的也会退出；下次用密码登录时按需要重新绑定验证器。请先通过电话等方式确认提出要求的就是他本人。 | 文字 | [mfa-texts.ts:83](../../apps/web/src/lib/mfa-texts.ts#L83) |
| `mfa.resetNote` | 已走 key | 说明（审核人看得到） | 说明 | [mfa-texts.ts:84](../../apps/web/src/lib/mfa-texts.ts#L84) |
| `mfa.resetSubmit` | 已走 key | 提交审核 | 按钮 | [mfa-texts.ts:85](../../apps/web/src/lib/mfa-texts.ts#L85) |
| `mfa.resetSubmitting` | 已走 key | 正在提交… | 文字 | [mfa-texts.ts:86](../../apps/web/src/lib/mfa-texts.ts#L86) |
| `mfa.resetRequested` | 已走 key | 已提交审核，等另一位同事批准 | 文字 | [mfa-texts.ts:87](../../apps/web/src/lib/mfa-texts.ts#L87) |
| `mfa.accountsEmpty` | 已走 key | 还没有账号 | 空状态 | [mfa-texts.ts:88](../../apps/web/src/lib/mfa-texts.ts#L88) |
| `mfa.approvalKind` | 已走 key | 重置供应商账号的两步验证 | 文字 | [mfa-texts.ts:89](../../apps/web/src/lib/mfa-texts.ts#L89) |
| `mfa.approvalNotice` | 已走 key | 批准后这个供应商账号的两步验证立即清掉，已经登录着的也会退出；下次用密码登录时按需要重新绑定。请先确认提出要求的就是他本人。 | 文字 | [mfa-texts.ts:90](../../apps/web/src/lib/mfa-texts.ts#L90) |
| `mfa.approvalDiffLabel` | 已走 key | 两步验证 | 名称 | [mfa-texts.ts:91](../../apps/web/src/lib/mfa-texts.ts#L91) |
| `mfa.approvalDiffBefore` | 已走 key | 已开启 | 文字 | [mfa-texts.ts:92](../../apps/web/src/lib/mfa-texts.ts#L92) |
| `mfa.approvalDiffAfter` | 已走 key | 清掉（按需要重新绑定） | 文字 | [mfa-texts.ts:93](../../apps/web/src/lib/mfa-texts.ts#L93) |
| `mfa.enrollmentRequiredError` | 已走 key | 这个操作要先开启两步验证：请先在「账号安全」里绑定验证器，再回来操作。 | 提示 | [mfa-texts.ts:94](../../apps/web/src/lib/mfa-texts.ts#L94) |
| `mfa.requiredByTenantError` | 已走 key | 你们已经填了收款账户，所有账号都必须开启两步验证，不能关闭。 | 提示 | [mfa-texts.ts:95](../../apps/web/src/lib/mfa-texts.ts#L95) |
| `mfa.docTitleEnroll~2` | 已走 key | Set up two-step verification · NOZOMI Supplier console | 标题 | [mfa-texts.ts:102](../../apps/web/src/lib/mfa-texts.ts#L102) |
| `mfa.docTitleVerify~2` | 已走 key | Two-step verification · NOZOMI Supplier console | 标题 | [mfa-texts.ts:103](../../apps/web/src/lib/mfa-texts.ts#L103) |
| `mfa.verifyIntro~2` | 已走 key | This account uses two-step verification: enter the code from your authenticator app each time you sign in. | 说明 | [mfa-texts.ts:104](../../apps/web/src/lib/mfa-texts.ts#L104) |
| `mfa.enrollIntro~2` | 已走 key | Your company has added a payout account, so every supplier console account must use two-step verification. From now on you sign in with your password plus a 6-digit code from an authenticator app on your phone. You only need to set this up once. | 说明 | [mfa-texts.ts:105](../../apps/web/src/lib/mfa-texts.ts#L105) |
| `mfa.lostHelp~2` | 已走 key | Lost both your phone and your recovery codes? Contact platform support. After checking your identity they will reset your two-step verification. | 说明 | [mfa-texts.ts:106](../../apps/web/src/lib/mfa-texts.ts#L106) |
| `mfa.codeHint~2` | 已走 key | Open the authenticator app on your phone and enter the 6 digits now shown for “NOZOMI Supplier console”. | 说明 | [mfa-texts.ts:107](../../apps/web/src/lib/mfa-texts.ts#L107) |
| `mfa.recoveryFileTitle~2` | 已走 key | NOZOMI Supplier console · Two-step verification recovery codes | 标题 | [mfa-texts.ts:108](../../apps/web/src/lib/mfa-texts.ts#L108) |
| `mfa.pageTitle~2` | 已走 key | Account security | 标题 | [mfa-texts.ts:109](../../apps/web/src/lib/mfa-texts.ts#L109) |
| `mfa.docTitle~2` | 已走 key | Account security · NOZOMI Supplier console | 标题 | [mfa-texts.ts:110](../../apps/web/src/lib/mfa-texts.ts#L110) |
| `mfa.cardTitle~2` | 已走 key | Two-step verification | 标题 | [mfa-texts.ts:111](../../apps/web/src/lib/mfa-texts.ts#L111) |
| `mfa.introRequired~2` | 已走 key | Your company has added a payout account, so every supplier console account must use two-step verification. It cannot be turned off. | 说明 | [mfa-texts.ts:112](../../apps/web/src/lib/mfa-texts.ts#L112) |
| `mfa.introOptional~2` | 已走 key | When it is on, you enter a code from an authenticator app on your phone in addition to your password each time you sign in. Once a payout account is added, every account must turn it on; submitting or changing the payout account also needs a code. | 说明 | [mfa-texts.ts:113](../../apps/web/src/lib/mfa-texts.ts#L113) |
| `mfa.statusLabel~2` | 已走 key | Status | 名称 | [mfa-texts.ts:114](../../apps/web/src/lib/mfa-texts.ts#L114) |
| `mfa.statusOn~2` | 已走 key | On | 文字 | [mfa-texts.ts:115](../../apps/web/src/lib/mfa-texts.ts#L115) |
| `mfa.statusOff~2` | 已走 key | Off | 文字 | [mfa-texts.ts:116](../../apps/web/src/lib/mfa-texts.ts#L116) |
| `mfa.enabledAtLabel~2` | 已走 key | Set up on | 名称 | [mfa-texts.ts:117](../../apps/web/src/lib/mfa-texts.ts#L117) |
| `mfa.remainingLabel~2` | 已走 key | Recovery codes left | 名称 | [mfa-texts.ts:118](../../apps/web/src/lib/mfa-texts.ts#L118) |
| `mfa.remainingValue~2` | 已走 key | {n} | 文字 | [mfa-texts.ts:119](../../apps/web/src/lib/mfa-texts.ts#L119) |
| `mfa.lowCodes~2` | 已走 key | Only {n} recovery codes are left. We recommend generating a new set. | 文字 | [mfa-texts.ts:120](../../apps/web/src/lib/mfa-texts.ts#L120) |
| `mfa.noCodes~2` | 已走 key | You have used all your recovery codes. If you lose your phone, only the platform can reset you. Generate a new set now. | 文字 | [mfa-texts.ts:121](../../apps/web/src/lib/mfa-texts.ts#L121) |
| `mfa.enable~2` | 已走 key | Turn on two-step verification | 文字 | [mfa-texts.ts:122](../../apps/web/src/lib/mfa-texts.ts#L122) |
| `mfa.rebind~2` | 已走 key | Change phone (set up the authenticator again) | 文字 | [mfa-texts.ts:123](../../apps/web/src/lib/mfa-texts.ts#L123) |
| `mfa.regenerate~2` | 已走 key | Generate new recovery codes | 文字 | [mfa-texts.ts:124](../../apps/web/src/lib/mfa-texts.ts#L124) |
| `mfa.disable~2` | 已走 key | Turn off two-step verification | 文字 | [mfa-texts.ts:125](../../apps/web/src/lib/mfa-texts.ts#L125) |
| `mfa.confirmTitleRebind~2` | 已走 key | Change phone: confirm it is you | 标题 | [mfa-texts.ts:126](../../apps/web/src/lib/mfa-texts.ts#L126) |
| `mfa.confirmTitleCodes~2` | 已走 key | New recovery codes: confirm it is you | 标题 | [mfa-texts.ts:127](../../apps/web/src/lib/mfa-texts.ts#L127) |
| `mfa.confirmTitleDisable~2` | 已走 key | Turn off two-step verification: confirm it is you | 标题 | [mfa-texts.ts:128](../../apps/web/src/lib/mfa-texts.ts#L128) |
| `mfa.confirmBodyRebind~2` | 已走 key | Enter the code now shown in your authenticator (or a recovery code if you lost the old phone). The old authenticator keeps working until the new one is set up. | 文字 | [mfa-texts.ts:129](../../apps/web/src/lib/mfa-texts.ts#L129) |
| `mfa.confirmBodyCodes~2` | 已走 key | Enter the code now shown in your authenticator (or a recovery code). After this, all your old recovery codes stop working. | 文字 | [mfa-texts.ts:130](../../apps/web/src/lib/mfa-texts.ts#L130) |
| `mfa.confirmBodyDisable~2` | 已走 key | Enter the code now shown in your authenticator (or a recovery code). After this, signing in only needs your password. | 文字 | [mfa-texts.ts:131](../../apps/web/src/lib/mfa-texts.ts#L131) |
| `mfa.useRecovery~2` | 已走 key | Use a recovery code | 文字 | [mfa-texts.ts:132](../../apps/web/src/lib/mfa-texts.ts#L132) |
| `mfa.useCode~2` | 已走 key | Use the authenticator code | 文字 | [mfa-texts.ts:133](../../apps/web/src/lib/mfa-texts.ts#L133) |
| `mfa.recoveryLabel~2` | 已走 key | Recovery code | 名称 | [mfa-texts.ts:134](../../apps/web/src/lib/mfa-texts.ts#L134) |
| `mfa.confirm~2` | 已走 key | Confirm | 按钮 | [mfa-texts.ts:135](../../apps/web/src/lib/mfa-texts.ts#L135) |
| `mfa.confirming~2` | 已走 key | Confirming… | 文字 | [mfa-texts.ts:136](../../apps/web/src/lib/mfa-texts.ts#L136) |
| `mfa.cancel~2` | 已走 key | Cancel | 按钮 | [mfa-texts.ts:137](../../apps/web/src/lib/mfa-texts.ts#L137) |
| `mfa.enrollTitle~2` | 已走 key | Set up the authenticator | 标题 | [mfa-texts.ts:138](../../apps/web/src/lib/mfa-texts.ts#L138) |
| `mfa.rebindTitle~2` | 已走 key | Set up the new authenticator | 标题 | [mfa-texts.ts:139](../../apps/web/src/lib/mfa-texts.ts#L139) |
| `mfa.codesTitle~2` | 已走 key | Recovery codes | 标题 | [mfa-texts.ts:140](../../apps/web/src/lib/mfa-texts.ts#L140) |
| `mfa.done~2` | 已走 key | Done | 文字 | [mfa-texts.ts:141](../../apps/web/src/lib/mfa-texts.ts#L141) |
| `mfa.toastEnabled~2` | 已走 key | Two-step verification is on. You have been signed out on other devices. | 文字 | [mfa-texts.ts:142](../../apps/web/src/lib/mfa-texts.ts#L142) |
| `mfa.toastRebind~2` | 已走 key | The new authenticator is set up. You have been signed out on other devices. | 文字 | [mfa-texts.ts:143](../../apps/web/src/lib/mfa-texts.ts#L143) |
| `mfa.toastDisabled~2` | 已走 key | Two-step verification is off | 文字 | [mfa-texts.ts:144](../../apps/web/src/lib/mfa-texts.ts#L144) |
| `mfa.loadFailed~2` | 已走 key | Could not load | 提示 | [mfa-texts.ts:145](../../apps/web/src/lib/mfa-texts.ts#L145) |
| `mfa.loadFailedHint~2` | 已走 key | Check your network and try again. | 说明 | [mfa-texts.ts:146](../../apps/web/src/lib/mfa-texts.ts#L146) |
| `mfa.retry~2` | 已走 key | Try again | 文字 | [mfa-texts.ts:147](../../apps/web/src/lib/mfa-texts.ts#L147) |
| `mfa.menuLabel~2` | 已走 key | Account security | 名称 | [mfa-texts.ts:148](../../apps/web/src/lib/mfa-texts.ts#L148) |
| `mfa.stepUpLabel~2` | 已走 key | Two-step verification code | 名称 | [mfa-texts.ts:149](../../apps/web/src/lib/mfa-texts.ts#L149) |
| `mfa.payoutStepUpHint~2` | 已走 key | Changing the payout account needs one more check that it is you: enter the 6 digits now shown in your authenticator. | 说明 | [mfa-texts.ts:150](../../apps/web/src/lib/mfa-texts.ts#L150) |
| `mfa.payoutEnrollFirstTitle~2` | 已走 key | Turn on two-step verification before submitting a payout account. | 标题 | [mfa-texts.ts:151](../../apps/web/src/lib/mfa-texts.ts#L151) |
| `mfa.payoutEnrollFirstBody~2` | 已走 key | The payout account decides where we pay you, so submitting or changing it needs an authenticator code. After you submit it, every account of your company must use two-step verification to sign in. | 文字 | [mfa-texts.ts:152](../../apps/web/src/lib/mfa-texts.ts#L152) |
| `mfa.goEnroll~2` | 已走 key | Turn on two-step verification | 文字 | [mfa-texts.ts:153](../../apps/web/src/lib/mfa-texts.ts#L153) |
| `mfa.passwordStepUpHint~2` | 已走 key | This account uses two-step verification: changing the password also needs the code from your authenticator. | 说明 | [mfa-texts.ts:154](../../apps/web/src/lib/mfa-texts.ts#L154) |
| `mfa.stepUpUseRecovery~2` | 已走 key | Phone not with you? Use a recovery code | 文字 | [mfa-texts.ts:155](../../apps/web/src/lib/mfa-texts.ts#L155) |
| `mfa.stepUpRecoveryHint~2` | 已走 key | Enter one of the recovery codes you saved. Each code works only once. | 说明 | [mfa-texts.ts:156](../../apps/web/src/lib/mfa-texts.ts#L156) |
| `mfa.enrollmentRequiredError~2` | 已走 key | Turn on two-step verification first: set up an authenticator under “Account security”, then come back. | 提示 | [mfa-texts.ts:157](../../apps/web/src/lib/mfa-texts.ts#L157) |
| `mfa.requiredByTenantError~2` | 已走 key | Your company has added a payout account, so every account must use two-step verification. It cannot be turned off. | 提示 | [mfa-texts.ts:158](../../apps/web/src/lib/mfa-texts.ts#L158) |

## 司机未到的固定补偿（no-show-compensation-texts.ts）

用在：供应商后台 · 企业信息；供应商后台 · 公司；供应商后台 · 工单；供应商后台 · 收款账户；供应商后台 · 救援单和扣款；供应商后台 · 订单（列表、详情）；供应商后台 · 账单；供应商后台 · 首页；运营后台 · 人工报价；运营后台 · 供应商（列表、新建、详情）；运营后台 · 取消政策；运营后台 · 工单详情；运营后台 · 工单（列表、新建）；运营后台 · 异常队列；运营后台 · 待审核；运营后台 · 收款账户审核和银行文件；运营后台 · 救援；运营后台 · 汇率；运营后台 · 渠道；运营后台 · 系统设置（审计日志、系统状态）；运营后台 · 订单（列表、详情）；运营后台 · 财务结算（账单、付款批次）；运营后台 · 账号安全和角色；运营后台 · 赔付表；运营后台 · 首页

文件：`apps/web/src/lib/no-show-compensation-texts.ts`

| key | 状态 | 中文 | 类型 | 位置 |
| --- | --- | --- | --- | --- |
| `no-show-compensation.tableFieldLabel` | 已走 key | 司机未到固定补偿（美元） | 名称 | [no-show-compensation-texts.ts:8](../../apps/web/src/lib/no-show-compensation-texts.ts#L8) |
| `no-show-compensation.tableFieldHint` | 已走 key | 另付给客人；客人付别的币种时按判定那一刻的汇率换算、向上取整。0 = 不付，最多 {max} | 说明 | [no-show-compensation-texts.ts:9](../../apps/web/src/lib/no-show-compensation-texts.ts#L9) |
| `no-show-compensation.tableFieldError` | 已走 key | 填 0 到 {max} 之间的美元金额，最多两位小数 | 提示 | [no-show-compensation-texts.ts:10](../../apps/web/src/lib/no-show-compensation-texts.ts#L10) |
| `no-show-compensation.tableDetailLabel` | 已走 key | 司机未到固定补偿 | 名称 | [no-show-compensation-texts.ts:11](../../apps/web/src/lib/no-show-compensation-texts.ts#L11) |
| `no-show-compensation.tableDetailValue` | 已走 key | {usd}（另付给客人；客人付别的币种时按判定那一刻的汇率换算、向上取整） | 文字 | [no-show-compensation-texts.ts:12](../../apps/web/src/lib/no-show-compensation-texts.ts#L12) |
| `no-show-compensation.tableDetailNone` | 已走 key | 不付（US$0.00） | 文字 | [no-show-compensation-texts.ts:13](../../apps/web/src/lib/no-show-compensation-texts.ts#L13) |
| `no-show-compensation.tableCustomerNoShow` | 已走 key | 全额退款 + 固定补偿 {usd} + 凭票报销替代交通（上限对外价的 {cap}） | 文字 | [no-show-compensation-texts.ts:14](../../apps/web/src/lib/no-show-compensation-texts.ts#L14) |
| `no-show-compensation.tableTenantNoShow` | 已走 key | 结算价 × 100%（违约金）+ 固定补偿（{usd} 按订单报价时的汇率换成结算币种）+ 客人的替代交通报销 | 文字 | [no-show-compensation-texts.ts:15](../../apps/web/src/lib/no-show-compensation-texts.ts#L15) |
| `no-show-compensation.fixedLabel` | 已走 key | 司机未到固定补偿 | 名称 | [no-show-compensation-texts.ts:18](../../apps/web/src/lib/no-show-compensation-texts.ts#L18) |
| `no-show-compensation.fixedValueFx` | 已走 key | {usd} → {amount}（汇率 1 USD = {rate} {to}，汇率时间 {asOf}，向上取整） | 文字 | [no-show-compensation-texts.ts:19](../../apps/web/src/lib/no-show-compensation-texts.ts#L19) |
| `no-show-compensation.fixedValueUsd` | 已走 key | {amount}（客人付美元，不用换算） | 文字 | [no-show-compensation-texts.ts:20](../../apps/web/src/lib/no-show-compensation-texts.ts#L20) |
| `no-show-compensation.customerTotalLabel` | 已走 key | 客人一共拿到 | 名称 | [no-show-compensation-texts.ts:21](../../apps/web/src/lib/no-show-compensation-texts.ts#L21) |
| `no-show-compensation.customerTotalValue` | 已走 key | {amount}（赔客人合计 + 固定补偿 + 替代交通报销） | 文字 | [no-show-compensation-texts.ts:22](../../apps/web/src/lib/no-show-compensation-texts.ts#L22) |
| `no-show-compensation.tenantShareValue` | 已走 key | {total}（结算价 × 同一比例 {ratio}{difference}{fixed}{reimbursement}） | 文字 | [no-show-compensation-texts.ts:23](../../apps/web/src/lib/no-show-compensation-texts.ts#L23) |
| `no-show-compensation.tenantFixedPart` | 已走 key |  + 固定补偿 {amount} | 文字 | [no-show-compensation-texts.ts:24](../../apps/web/src/lib/no-show-compensation-texts.ts#L24) |
| `no-show-compensation.reimbursementLabel` | 已走 key | 客人凭票申请报销的替代交通（{currency}，选填） | 名称 | [no-show-compensation-texts.ts:25](../../apps/web/src/lib/no-show-compensation-texts.ts#L25) |
| `no-show-compensation.reimbursementHint` | 已走 key | 要有客人上传的交通费凭证，没有凭证不填或填 0。上限是对外价的 1.5 倍，超出的不给；退不回卡上，由财务另付 | 说明 | [no-show-compensation-texts.ts:26](../../apps/web/src/lib/no-show-compensation-texts.ts#L26) |
| `no-show-compensation.reimbursementError` | 已走 key | 报销金额写成数字（{currency}），没有凭证不填或填 0 | 提示 | [no-show-compensation-texts.ts:27](../../apps/web/src/lib/no-show-compensation-texts.ts#L27) |
| `no-show-compensation.receiptRequired` | 已走 key | 客人还没有上传交通费凭证，不能批交通费；可以把交通费填 0，只赔全额退款和固定补偿。 | 提示 | [no-show-compensation-texts.ts:28](../../apps/web/src/lib/no-show-compensation-texts.ts#L28) |
| `no-show-compensation.fixedFxUnavailable` | 已走 key | 汇率中心最近 48 小时没有美元对客人支付币种（{currency}）的汇率，算不出司机未到的固定补偿。请先到汇率页处理，再试算、判定。 | 文字 | [no-show-compensation-texts.ts:29](../../apps/web/src/lib/no-show-compensation-texts.ts#L29) |
| `no-show-compensation.approvalTableFixed` | 已走 key | 司机未到固定补偿 | 文字 | [no-show-compensation-texts.ts:32](../../apps/web/src/lib/no-show-compensation-texts.ts#L32) |
| `no-show-compensation.approvalDecisionFixed` | 已走 key | 其中司机未到固定补偿 | 文字 | [no-show-compensation-texts.ts:33](../../apps/web/src/lib/no-show-compensation-texts.ts#L33) |
| `no-show-compensation.compensationBasis` | 已走 key | {head}：结算价 {settlement} × {percent}%{difference}{fixed} | 文字 | [no-show-compensation-texts.ts:36](../../apps/web/src/lib/no-show-compensation-texts.ts#L36) |
| `no-show-compensation.basisFixedPart` | 已走 key |  + 司机未到固定补偿 {amount} | 文字 | [no-show-compensation-texts.ts:37](../../apps/web/src/lib/no-show-compensation-texts.ts#L37) |
| `no-show-compensation.basisFixedOnly` | 已走 key | {head}：司机未到固定补偿 {amount}（结算价 × 100% 的违约金已按救援记过，这里不再记） | 文字 | [no-show-compensation-texts.ts:38](../../apps/web/src/lib/no-show-compensation-texts.ts#L38) |
