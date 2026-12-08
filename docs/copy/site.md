# 官网（客人预订）

由 `pnpm copy:export` 从代码生成，不要手改。本区域共 1363 条：写死 6 条，已走 key 1357 条。列的意思见 [README](README.md)。

## 页面

- [预订页（/book）](#预订页book)（23 条）
- [订单页（查订单、管理订单）](#订单页查订单管理订单)（90 条）
- [法律文案（特定商取引法に基づく表記、キャンセルポリシー、プライバシーポリシー）](#法律文案特定商取引法に基づく表記キャンセルポリシープライバシーポリシー)（141 条）
- [多个页面共用：官网报不出价时「留下联系方式、人工报价」（manual-quote-form.ts）](#多个页面共用官网报不出价时留下联系方式人工报价manual-quote-formts)（1 条）
- [多个页面共用：预订页的表单规则里客人看到的固定文案（order-form-texts.ts）](#多个页面共用预订页的表单规则里客人看到的固定文案order-form-textsts)（37 条）
- [多个页面共用：主站外框（site-layout-texts.ts）](#多个页面共用主站外框site-layout-textsts)（18 条）
- [多个页面共用：新预订页每一步的按钮条（step-bar-texts.ts）](#多个页面共用新预订页每一步的按钮条step-bar-textsts)（4 条）
- [多个页面共用：官网行程报价页 /book/trip（trip-texts.ts）](#多个页面共用官网行程报价页-booktriptrip-textsts)（618 条）
- [多个页面共用：官网报不出价时的「留下联系方式、人工报价」和「通过 What…（ManualQuote.tsx）](#多个页面共用官网报不出价时的留下联系方式人工报价和通过-whatmanualquotetsx)（1 条）
- [多个页面共用：官网订单页的各个区块（OrderSections.tsx）](#多个页面共用官网订单页的各个区块ordersectionstsx)（3 条）
- [多个页面共用：官网的地图选点（book-form-texts.ts）](#多个页面共用官网的地图选点book-form-textsts)（13 条）
- [多个页面共用：预订页 /book 四步主组件（book-page-texts.ts）](#多个页面共用预订页-book-四步主组件book-page-textsts)（129 条）
- [多个页面共用：新预订页 /book 四步里的各个小块（book-parts-texts.ts）](#多个页面共用新预订页-book-四步里的各个小块book-parts-textsts)（67 条）
- [多个页面共用：地址框（place-field-texts.ts）](#多个页面共用地址框place-field-textsts)（27 条）
- [多个页面共用：官网订单页各区块（order-sections-texts.ts）](#多个页面共用官网订单页各区块order-sections-textsts)（191 条）

## 预订页（/book）

文件：`apps/web/src/lib/checkout-texts.ts`、`apps/web/src/lib/route-template-book-texts.ts`、`apps/web/src/lib/terminal-from-name.ts`

| key | 状态 | 中文 | 类型 | 位置 |
| --- | --- | --- | --- | --- |
| `checkout.tripTitle` | 已走 key | 行程 | 标题 | [checkout-texts.ts:24](../../apps/web/src/lib/checkout-texts.ts#L24) |
| `checkout.vehicle` | 已走 key | 车型 | 文字 | [checkout-texts.ts:25](../../apps/web/src/lib/checkout-texts.ts#L25) |
| `checkout.passengerTitle` | 已走 key | 乘客信息 | 标题 | [checkout-texts.ts:26](../../apps/web/src/lib/checkout-texts.ts#L26) |
| `checkout.priceTitle` | 已走 key | 价格和总价 | 标题 | [checkout-texts.ts:27](../../apps/web/src/lib/checkout-texts.ts#L27) |
| `checkout.termsTitle` | 已走 key | 取消政策和注意事项 | 标题 | [checkout-texts.ts:28](../../apps/web/src/lib/checkout-texts.ts#L28) |
| `checkout.payDueNote` | 已走 key | 点「去付款」后订单即提交，请在 30 分钟内完成付款，超时订单会自动取消。 | 说明 | [checkout-texts.ts:29](../../apps/web/src/lib/checkout-texts.ts#L29) |
| `checkout.cardNote` | 已走 key | 付款信息由 Stripe 处理，本站不保存卡号。 | 说明 | [checkout-texts.ts:30](../../apps/web/src/lib/checkout-texts.ts#L30) |
| `checkout.payTitle` | 已走 key | 付款 | 标题 | [checkout-texts.ts:31](../../apps/web/src/lib/checkout-texts.ts#L31) |
| `checkout.back` | 已走 key | 上一步 | 文字 | [checkout-texts.ts:32](../../apps/web/src/lib/checkout-texts.ts#L32) |
| `route-template-book.title` | 已走 key | 常用线路 | 标题 | [route-template-book-texts.ts:12](../../apps/web/src/lib/route-template-book-texts.ts#L12) |
| `route-template-book.intro` | 已走 key | 选一条线路，自动填好上车地点、经停点和停留时间、下车地点。填好后都可以修改；价格和平常一样按地点计算。 | 说明 | [route-template-book-texts.ts:13](../../apps/web/src/lib/route-template-book-texts.ts#L13) |
| `route-template-book.noStops` | 已走 key | 不经停 | 文字 | [route-template-book-texts.ts:14](../../apps/web/src/lib/route-template-book-texts.ts#L14) |
| `route-template-book.oneStop` | 已走 key | 1 个经停点 | 文字 | [route-template-book-texts.ts:15](../../apps/web/src/lib/route-template-book-texts.ts#L15) |
| `route-template-book.stops` | 已走 key | {count} 个经停点 | 文字 | [route-template-book-texts.ts:16](../../apps/web/src/lib/route-template-book-texts.ts#L16) |
| `route-template-book.totalStay` | 已走 key | 共停留 {stay} | 文字 | [route-template-book-texts.ts:17](../../apps/web/src/lib/route-template-book-texts.ts#L17) |
| `route-template-book.suggestedStart` | 已走 key | 建议 {time} 出发 | 文字 | [route-template-book-texts.ts:18](../../apps/web/src/lib/route-template-book-texts.ts#L18) |
| `route-template-book.use` | 已走 key | 用这条线路 | 文字 | [route-template-book-texts.ts:19](../../apps/web/src/lib/route-template-book-texts.ts#L19) |
| `route-template-book.useLabel` | 已走 key | 用这条线路：{name} | 名称 | [route-template-book-texts.ts:20](../../apps/web/src/lib/route-template-book-texts.ts#L20) |
| `route-template-book.applied` | 已走 key | 已按「{name}」填好行程，可以继续修改，价格照常计算。 | 文字 | [route-template-book-texts.ts:21](../../apps/web/src/lib/route-template-book-texts.ts#L21) |
| `route-template-book.archived` | 已走 key | 这条线路已下线。请选其他线路，或自己填写行程。 | 文字 | [route-template-book-texts.ts:22](../../apps/web/src/lib/route-template-book-texts.ts#L22) |
| `route-template-book.notFound` | 已走 key | 没有找到这条线路，请检查链接是否完整；也可以选其他线路，或自己填写行程。 | 文字 | [route-template-book-texts.ts:23](../../apps/web/src/lib/route-template-book-texts.ts#L23) |
| `route-template-book.failed` | 已走 key | 线路暂时没有读出来，请稍后刷新页面重试；也可以自己填写行程。 | 提示 | [route-template-book-texts.ts:24](../../apps/web/src/lib/route-template-book-texts.ts#L24) |
| `terminal-from-name.b735a89e` | 写死 | (\\d{1,2}\|\[一二三四五六七八九\]) | 文字 | [terminal-from-name.ts:12](../../apps/web/src/lib/terminal-from-name.ts#L12) |

## 订单页（查订单、管理订单）

文件：`apps/web/src/pages/book/feedback-texts.ts`、`apps/web/src/pages/book/order-page-texts.ts`

| key | 状态 | 中文 | 类型 | 位置 |
| --- | --- | --- | --- | --- |
| `feedback.title` | 已走 key | 投诉和反馈 | 标题 | [feedback-texts.ts:62](../../apps/web/src/pages/book/feedback-texts.ts#L62) |
| `feedback.intro` | 已走 key | 对这次用车不满意、东西落在车上，或者有别的问题，可以在这里告诉平台。平台核实后会在这里答复；投诉成立的按统一的赔付标准补偿。 | 说明 | [feedback-texts.ts:63](../../apps/web/src/pages/book/feedback-texts.ts#L63) |
| `feedback.loading` | 已走 key | 正在读取已提交的反馈 | 文字 | [feedback-texts.ts:64](../../apps/web/src/pages/book/feedback-texts.ts#L64) |
| `feedback.loadFailed` | 已走 key | 已提交的反馈加载失败，请刷新重试。 | 提示 | [feedback-texts.ts:65](../../apps/web/src/pages/book/feedback-texts.ts#L65) |
| `feedback.retry` | 已走 key | 重试 | 文字 | [feedback-texts.ts:66](../../apps/web/src/pages/book/feedback-texts.ts#L66) |
| `feedback.listLabel` | 已走 key | 已提交的反馈 | 名称 | [feedback-texts.ts:67](../../apps/web/src/pages/book/feedback-texts.ts#L67) |
| `feedback.itemName` | 已走 key | {type}：{subject} | 名称 | [feedback-texts.ts:68](../../apps/web/src/pages/book/feedback-texts.ts#L68) |
| `feedback.typeFallback` | 已走 key | 反馈 | 文字 | [feedback-texts.ts:69](../../apps/web/src/pages/book/feedback-texts.ts#L69) |
| `feedback.itemMeta` | 已走 key | 编号 {ticketNo} · 提交于 {time} | 文字 | [feedback-texts.ts:70](../../apps/web/src/pages/book/feedback-texts.ts#L70) |
| `feedback.compensation` | 已走 key | 补偿 {amount} | 文字 | [feedback-texts.ts:71](../../apps/web/src/pages/book/feedback-texts.ts#L71) |
| `feedback.compensationRefund` | 已走 key | ，其中 {amount} 原路退回您的银行卡 | 文字 | [feedback-texts.ts:72](../../apps/web/src/pages/book/feedback-texts.ts#L72) |
| `feedback.compensationPayoutPaid` | 已走 key | ，{amount} 由平台另行支付（已支付） | 文字 | [feedback-texts.ts:73](../../apps/web/src/pages/book/feedback-texts.ts#L73) |
| `feedback.compensationPayoutPending` | 已走 key | ，{amount} 由平台另行支付（处理中） | 文字 | [feedback-texts.ts:74](../../apps/web/src/pages/book/feedback-texts.ts#L74) |
| `feedback.compensationEnd` | 已走 key | 。 | 文字 | [feedback-texts.ts:75](../../apps/web/src/pages/book/feedback-texts.ts#L75) |
| `feedback.repliesLabel` | 已走 key | 平台对「{subject}」的回复 | 名称 | [feedback-texts.ts:76](../../apps/web/src/pages/book/feedback-texts.ts#L76) |
| `feedback.replyMeta` | 已走 key | 平台的回复 · {time} | 文字 | [feedback-texts.ts:77](../../apps/web/src/pages/book/feedback-texts.ts#L77) |
| `feedback.typeLegend` | 已走 key | 是哪类问题 | 标题 | [feedback-texts.ts:78](../../apps/web/src/pages/book/feedback-texts.ts#L78) |
| `feedback.typeRequired` | 已走 key | 请选择是哪类问题 | 提示 | [feedback-texts.ts:79](../../apps/web/src/pages/book/feedback-texts.ts#L79) |
| `feedback.subjectLabel` | 已走 key | 一句话说明 | 名称 | [feedback-texts.ts:80](../../apps/web/src/pages/book/feedback-texts.ts#L80) |
| `feedback.subjectHint` | 已走 key | 如「司机迟到了 30 分钟」 | 说明 | [feedback-texts.ts:81](../../apps/web/src/pages/book/feedback-texts.ts#L81) |
| `feedback.subjectRequired` | 已走 key | 请用一句话写是什么问题 | 提示 | [feedback-texts.ts:82](../../apps/web/src/pages/book/feedback-texts.ts#L82) |
| `feedback.descriptionLabel` | 已走 key | 经过 | 名称 | [feedback-texts.ts:83](../../apps/web/src/pages/book/feedback-texts.ts#L83) |
| `feedback.descriptionHint` | 已走 key | 什么时间、在哪里、发生了什么。平台会联系司机和服务方核实。 | 说明 | [feedback-texts.ts:84](../../apps/web/src/pages/book/feedback-texts.ts#L84) |
| `feedback.descriptionRequired` | 已走 key | 请写清楚经过，方便平台核实 | 说明 | [feedback-texts.ts:85](../../apps/web/src/pages/book/feedback-texts.ts#L85) |
| `feedback.submit` | 已走 key | 提交 | 按钮 | [feedback-texts.ts:86](../../apps/web/src/pages/book/feedback-texts.ts#L86) |
| `feedback.submitting` | 已走 key | 正在提交 | 文字 | [feedback-texts.ts:87](../../apps/web/src/pages/book/feedback-texts.ts#L87) |
| `feedback.cancel` | 已走 key | 取消 | 按钮 | [feedback-texts.ts:88](../../apps/web/src/pages/book/feedback-texts.ts#L88) |
| `feedback.open` | 已走 key | 提交投诉或反馈 | 文字 | [feedback-texts.ts:89](../../apps/web/src/pages/book/feedback-texts.ts#L89) |
| `feedback.submitted` | 已走 key | 已提交。平台一般 2 小时内答复（用车当天的 15 分钟内），3 个工作日内处理完；答复会显示在这里，请稍后回到这个页面查看。（编号 {ticketNo}） | 文字 | [feedback-texts.ts:90](../../apps/web/src/pages/book/feedback-texts.ts#L90) |
| `feedback.windowClosed` | 已走 key | 已超过投诉时限：服务结束后 14 天内可以投诉。如果还有问题，请联系客服。 | 文字 | [feedback-texts.ts:91](../../apps/web/src/pages/book/feedback-texts.ts#L91) |
| `feedback.limitReached` | 已走 key | 这张订单的反馈次数已达上限，请直接联系客服。 | 文字 | [feedback-texts.ts:92](../../apps/web/src/pages/book/feedback-texts.ts#L92) |
| `feedback.driverMissingTitle` | 已走 key | 司机没有到？ | 标题 | [feedback-texts.ts:93](../../apps/web/src/pages/book/feedback-texts.ts#L93) |
| `feedback.driverMissingIntro` | 已走 key | 到了用车时间还没见到司机，请点下面的按钮告诉我们，客服会马上联系司机和服务方。如果您只能自己另找交通，请保留收据，并在下面的反馈里上传：司机未到时全额退款，另找交通的费用由我们负担，另外补偿 US$70。 | 说明 | [feedback-texts.ts:94](../../apps/web/src/pages/book/feedback-texts.ts#L94) |
| `feedback.driverMissingButton` | 已走 key | 司机没有到 | 按钮 | [feedback-texts.ts:95](../../apps/web/src/pages/book/feedback-texts.ts#L95) |
| `feedback.driverMissingSending` | 已走 key | 正在通知客服 | 文字 | [feedback-texts.ts:96](../../apps/web/src/pages/book/feedback-texts.ts#L96) |
| `feedback.driverMissingDone` | 已走 key | 已通知客服，我们会马上联系司机。如果另找了交通，请在下面这条反馈里补充说明并上传收据。 | 文字 | [feedback-texts.ts:97](../../apps/web/src/pages/book/feedback-texts.ts#L97) |
| `feedback.driverMissingAgain` | 已走 key | 已经通知过客服了，我们正在处理。 | 文字 | [feedback-texts.ts:98](../../apps/web/src/pages/book/feedback-texts.ts#L98) |
| `feedback.followUpOpen` | 已走 key | 补充说明或上传收据 | 文字 | [feedback-texts.ts:99](../../apps/web/src/pages/book/feedback-texts.ts#L99) |
| `feedback.followUpLabel` | 已走 key | 补充说明 | 名称 | [feedback-texts.ts:100](../../apps/web/src/pages/book/feedback-texts.ts#L100) |
| `feedback.followUpHint` | 已走 key | 例如另找交通花了多少钱、从哪里到哪里。 | 说明 | [feedback-texts.ts:101](../../apps/web/src/pages/book/feedback-texts.ts#L101) |
| `feedback.followUpRequired` | 已走 key | 请写补充说明 | 提示 | [feedback-texts.ts:102](../../apps/web/src/pages/book/feedback-texts.ts#L102) |
| `feedback.filesLabel` | 已走 key | 收据照片（可选，最多 5 张） | 名称 | [feedback-texts.ts:103](../../apps/web/src/pages/book/feedback-texts.ts#L103) |
| `feedback.filesHint` | 已走 key | JPEG、PNG、WebP 或 HEIC，每张不超过 5 MB。 | 说明 | [feedback-texts.ts:104](../../apps/web/src/pages/book/feedback-texts.ts#L104) |
| `feedback.fileTooLarge` | 已走 key | 「{name}」超过 5 MB，请换一张。 | 文字 | [feedback-texts.ts:105](../../apps/web/src/pages/book/feedback-texts.ts#L105) |
| `feedback.fileNotImage` | 已走 key | 「{name}」不是照片，请上传 JPEG、PNG、WebP 或 HEIC。 | 文字 | [feedback-texts.ts:106](../../apps/web/src/pages/book/feedback-texts.ts#L106) |
| `feedback.tooManyFiles` | 已走 key | 最多上传 5 张照片。 | 文字 | [feedback-texts.ts:107](../../apps/web/src/pages/book/feedback-texts.ts#L107) |
| `feedback.followUpSubmit` | 已走 key | 发送 | 按钮 | [feedback-texts.ts:108](../../apps/web/src/pages/book/feedback-texts.ts#L108) |
| `feedback.followUpSending` | 已走 key | 正在发送 | 文字 | [feedback-texts.ts:109](../../apps/web/src/pages/book/feedback-texts.ts#L109) |
| `feedback.followUpSent` | 已走 key | 已发送，客服会在这里答复。 | 文字 | [feedback-texts.ts:110](../../apps/web/src/pages/book/feedback-texts.ts#L110) |
| `feedback.removeFile` | 已走 key | 移除「{name}」 | 文字 | [feedback-texts.ts:111](../../apps/web/src/pages/book/feedback-texts.ts#L111) |
| `order-page.throttled` | 已走 key | 尝试次数过多，请稍后再试，或联系客服。 | 文字 | [order-page-texts.ts:52](../../apps/web/src/pages/book/order-page-texts.ts#L52) |
| `order-page.throttledSeconds` | 已走 key | 尝试次数过多，请 {count} 秒后再试，或联系客服。 | 文字 | [order-page-texts.ts:53](../../apps/web/src/pages/book/order-page-texts.ts#L53) |
| `order-page.throttledMinutes` | 已走 key | 尝试次数过多，请 {count} 分钟后再试，或联系客服。 | 文字 | [order-page-texts.ts:54](../../apps/web/src/pages/book/order-page-texts.ts#L54) |
| `order-page.throttledHours` | 已走 key | 尝试次数过多，请 {count} 小时后再试，或联系客服。 | 文字 | [order-page-texts.ts:55](../../apps/web/src/pages/book/order-page-texts.ts#L55) |
| `order-page.returnLost` | 已走 key | 付款结果已交给银行处理。这个页面没能自动打开您的订单：请在下面填订单号和下单邮箱，我们会把订单链接发到您的邮箱，打开后可以看到付款结果；请不要重复付款。 | 文字 | [order-page-texts.ts:56](../../apps/web/src/pages/book/order-page-texts.ts#L56) |
| `order-page.returnFailedLost` | 已走 key | 银行返回的结果是这次付款没有成功。这个页面没能自动打开您的订单：请在下面填订单号和下单邮箱，我们会把订单链接发到您的邮箱。订单页会显示最新的付款状态，还是待付款的话可以在那里重新付款。找不到订单号请联系客服。 | 提示 | [order-page-texts.ts:57](../../apps/web/src/pages/book/order-page-texts.ts#L57) |
| `order-page.lookupSent` | 已走 key | 如信息匹配，链接已发送到下单邮箱。请查收邮件（也看看垃圾邮件），打开邮件里的链接查看订单。 | 文字 | [order-page-texts.ts:58](../../apps/web/src/pages/book/order-page-texts.ts#L58) |
| `order-page.expiredHint` | 已走 key | 已结束超过 180 天的订单，链接和联系方式可能已按隐私规则清除，收不到新链接，需要帮助请联系客服。 | 说明 | [order-page-texts.ts:59](../../apps/web/src/pages/book/order-page-texts.ts#L59) |
| `order-page.expiredLink` | 已走 key | 订单链接无效或已过期。请填订单号和下单邮箱，我们会把新的订单链接发到您的邮箱。 | 文字 | [order-page-texts.ts:60](../../apps/web/src/pages/book/order-page-texts.ts#L60) |
| `order-page.mailUnavailable` | 已走 key | 邮件暂时无法发送，请联系客服找回订单。 | 文字 | [order-page-texts.ts:61](../../apps/web/src/pages/book/order-page-texts.ts#L61) |
| `order-page.actionSendLink` | 已走 key | 发送订单链接 | 文字 | [order-page-texts.ts:62](../../apps/web/src/pages/book/order-page-texts.ts#L62) |
| `order-page.errOrderNo` | 已走 key | 订单号是 NZ 开头的 18 位，如 NZ20261026AB12CD34 | 提示 | [order-page-texts.ts:63](../../apps/web/src/pages/book/order-page-texts.ts#L63) |
| `order-page.errEmailPhoneOnly` | 已走 key | 请填写下单时的邮箱。只留了手机号的，请联系客服 | 文字 | [order-page-texts.ts:64](../../apps/web/src/pages/book/order-page-texts.ts#L64) |
| `order-page.errEmail` | 已走 key | 请填写下单时的邮箱 | 文字 | [order-page-texts.ts:65](../../apps/web/src/pages/book/order-page-texts.ts#L65) |
| `order-page.orderNoLabel` | 已走 key | 订单号 | 名称 | [order-page-texts.ts:66](../../apps/web/src/pages/book/order-page-texts.ts#L66) |
| `order-page.orderNoHint` | 已走 key | NZ 开头的 18 位，在下单成功页和订单邮件里 | 说明 | [order-page-texts.ts:67](../../apps/web/src/pages/book/order-page-texts.ts#L67) |
| `order-page.emailLabel` | 已走 key | 下单时的邮箱 | 名称 | [order-page-texts.ts:68](../../apps/web/src/pages/book/order-page-texts.ts#L68) |
| `order-page.sending` | 已走 key | 正在发送 | 文字 | [order-page-texts.ts:69](../../apps/web/src/pages/book/order-page-texts.ts#L69) |
| `order-page.sendLink` | 已走 key | 发送订单链接 | 文字 | [order-page-texts.ts:70](../../apps/web/src/pages/book/order-page-texts.ts#L70) |
| `order-page.helpTitle` | 已走 key | 收不到邮件？ | 标题 | [order-page-texts.ts:71](../../apps/web/src/pages/book/order-page-texts.ts#L71) |
| `order-page.helpBody` | 已走 key | 下单时只留了手机号、邮箱填错了，或者过了十几分钟还没收到邮件，请联系客服。客服核实是您本人后，会把订单链接发给您。 | 说明 | [order-page-texts.ts:72](../../apps/web/src/pages/book/order-page-texts.ts#L72) |
| `order-page.callSupport` | 已走 key | 打电话给客服 {phone} | 文字 | [order-page-texts.ts:73](../../apps/web/src/pages/book/order-page-texts.ts#L73) |
| `order-page.helpNote` | 已走 key | 联系时请提供订单号，并准备好下单时的电话、用车时间等信息，方便核实。 | 说明 | [order-page-texts.ts:74](../../apps/web/src/pages/book/order-page-texts.ts#L74) |
| `order-page.copyLink` | 已走 key | 复制链接 | 文字 | [order-page-texts.ts:75](../../apps/web/src/pages/book/order-page-texts.ts#L75) |
| `order-page.hiddenLinkNote` | 已走 key | 为保护您的订单，付款时地址栏不显示订单链接。要保存或转发这张单，请用这个按钮。 | 说明 | [order-page-texts.ts:76](../../apps/web/src/pages/book/order-page-texts.ts#L76) |
| `order-page.copyOrderLink` | 已走 key | 复制订单链接 | 文字 | [order-page-texts.ts:77](../../apps/web/src/pages/book/order-page-texts.ts#L77) |
| `order-page.titleLookup` | 已走 key | 查订单 · MoveGlobal 用车 | 标题 | [order-page-texts.ts:78](../../apps/web/src/pages/book/order-page-texts.ts#L78) |
| `order-page.titleOrder` | 已走 key | 订单 {orderNo} · MoveGlobal 用车 | 标题 | [order-page-texts.ts:79](../../apps/web/src/pages/book/order-page-texts.ts#L79) |
| `order-page.orderHeading` | 已走 key | 订单 | 标题 | [order-page-texts.ts:80](../../apps/web/src/pages/book/order-page-texts.ts#L80) |
| `order-page.loadingOrder` | 已走 key | 正在读取订单 | 文字 | [order-page-texts.ts:81](../../apps/web/src/pages/book/order-page-texts.ts#L81) |
| `order-page.lookupHeading` | 已走 key | 查订单 | 标题 | [order-page-texts.ts:82](../../apps/web/src/pages/book/order-page-texts.ts#L82) |
| `order-page.lookupIntro` | 已走 key | 输入订单号和下单时填的邮箱，我们会把订单链接发到这个邮箱。打开链接就能查看订单、付款、取消或修改。 | 说明 | [order-page-texts.ts:83](../../apps/web/src/pages/book/order-page-texts.ts#L83) |
| `order-page.actionReadOrder` | 已走 key | 读取订单 | 文字 | [order-page-texts.ts:84](../../apps/web/src/pages/book/order-page-texts.ts#L84) |
| `order-page.loadFailedTitle` | 已走 key | 订单加载失败，请刷新重试 | 标题 | [order-page-texts.ts:85](../../apps/web/src/pages/book/order-page-texts.ts#L85) |
| `order-page.retry` | 已走 key | 重试 | 文字 | [order-page-texts.ts:86](../../apps/web/src/pages/book/order-page-texts.ts#L86) |
| `order-page.orderNoHeading` | 已走 key | 订单 {orderNo} | 标题 | [order-page-texts.ts:87](../../apps/web/src/pages/book/order-page-texts.ts#L87) |
| `order-page.justPaid` | 已走 key | 付款成功，订单已确认。派车后这里会显示司机和车辆。 | 文字 | [order-page-texts.ts:88](../../apps/web/src/pages/book/order-page-texts.ts#L88) |
| `order-page.placedCopyLink` | 已走 key | 订单已提交。请复制下面的链接保存，之后凭这个链接查看订单；链接丢了，可以在「查订单」填订单号和邮箱，我们会把链接发到您的邮箱。 | 文字 | [order-page-texts.ts:89](../../apps/web/src/pages/book/order-page-texts.ts#L89) |
| `order-page.placedBookmark` | 已走 key | 订单已提交。请收藏这个页面，之后凭这个链接查看订单；链接丢了，可以在「查订单」填订单号和邮箱，我们会把链接发到您的邮箱。 | 文字 | [order-page-texts.ts:90](../../apps/web/src/pages/book/order-page-texts.ts#L90) |
| `order-page.backToSite` | 已走 key | 返回原网站 | 文字 | [order-page-texts.ts:91](../../apps/web/src/pages/book/order-page-texts.ts#L91) |

## 法律文案（特定商取引法に基づく表記、キャンセルポリシー、プライバシーポリシー）

文件：`apps/web/src/pages/legal/legal-moveglobal-texts.ts`、`apps/web/src/pages/legal/legal-page-texts.ts`

| key | 状态 | 中文 | 类型 | 位置 |
| --- | --- | --- | --- | --- |
| `legal-moveglobal.legalCompany.seller` | 已走 key | MOVE GLOBAL Pte. Ltd. | 文字 | [legal-moveglobal-texts.ts:14](../../apps/web/src/pages/legal/legal-moveglobal-texts.ts#L14) |
| `legal-moveglobal.legalCompany.manager` | 已走 key | LU HONGSHENG | 文字 | [legal-moveglobal-texts.ts:15](../../apps/web/src/pages/legal/legal-moveglobal-texts.ts#L15) |
| `legal-moveglobal.legalCompany.serviceName` | 已走 key | MOVE GLOBAL | 名称 | [legal-moveglobal-texts.ts:16](../../apps/web/src/pages/legal/legal-moveglobal-texts.ts#L16) |
| `legal-moveglobal.legalCompany.address` | 已走 key | 68 Circular Road, \#02-01, Singapore 049422 | 文字 | [legal-moveglobal-texts.ts:17](../../apps/web/src/pages/legal/legal-moveglobal-texts.ts#L17) |
| `legal-moveglobal.legalCompany.phone` | 已走 key | +65 3107 2664 | 文字 | [legal-moveglobal-texts.ts:18](../../apps/web/src/pages/legal/legal-moveglobal-texts.ts#L18) |
| `legal-moveglobal.legalCompany.hours` | 已走 key | 24/7 | 文字 | [legal-moveglobal-texts.ts:19](../../apps/web/src/pages/legal/legal-moveglobal-texts.ts#L19) |
| `legal-moveglobal.legalCompany.email` | 已走 key | service@moveglobal.io | 文字 | [legal-moveglobal-texts.ts:20](../../apps/web/src/pages/legal/legal-moveglobal-texts.ts#L20) |
| `legal-moveglobal.legalCommerce.intro` | 已走 key | MOVE GLOBAL Pte. Ltd.では、「特定商取引に関する法律」第 11 条（通信販売についての広告）に基づき、以下の通り明示します。 | 说明 | [legal-moveglobal-texts.ts:25](../../apps/web/src/pages/legal/legal-moveglobal-texts.ts#L25) |
| `legal-moveglobal.legalCommerce.sellerLabel` | 已走 key | 販売業者 | 名称 | [legal-moveglobal-texts.ts:26](../../apps/web/src/pages/legal/legal-moveglobal-texts.ts#L26) |
| `legal-moveglobal.legalCommerce.managerLabel` | 已走 key | 運営統括責任者 | 名称 | [legal-moveglobal-texts.ts:27](../../apps/web/src/pages/legal/legal-moveglobal-texts.ts#L27) |
| `legal-moveglobal.legalCommerce.addressLabel` | 已走 key | 所在地 | 名称 | [legal-moveglobal-texts.ts:28](../../apps/web/src/pages/legal/legal-moveglobal-texts.ts#L28) |
| `legal-moveglobal.legalCommerce.phoneLabel` | 已走 key | 電話番号 | 名称 | [legal-moveglobal-texts.ts:29](../../apps/web/src/pages/legal/legal-moveglobal-texts.ts#L29) |
| `legal-moveglobal.legalCommerce.hoursLabel` | 已走 key | 受付時間（サポート） | 名称 | [legal-moveglobal-texts.ts:30](../../apps/web/src/pages/legal/legal-moveglobal-texts.ts#L30) |
| `legal-moveglobal.legalCommerce.emailLabel` | 已走 key | メールアドレス | 名称 | [legal-moveglobal-texts.ts:31](../../apps/web/src/pages/legal/legal-moveglobal-texts.ts#L31) |
| `legal-moveglobal.legalCommerce.serviceLabel` | 已走 key | サービスの提供形態 | 名称 | [legal-moveglobal-texts.ts:32](../../apps/web/src/pages/legal/legal-moveglobal-texts.ts#L32) |
| `legal-moveglobal.legalCommerce.service` | 已走 key | 当社は送迎・貸切車両の予約プラットフォームを運営しています。実際の運送は、各国・地域で必要な許可を受けた提携運送事業者が行います。 | 文字 | [legal-moveglobal-texts.ts:33](../../apps/web/src/pages/legal/legal-moveglobal-texts.ts#L33) |
| `legal-moveglobal.legalCommerce.priceLabel` | 已走 key | 販売価格 | 名称 | [legal-moveglobal-texts.ts:34](../../apps/web/src/pages/legal/legal-moveglobal-texts.ts#L34) |
| `legal-moveglobal.legalCommerce.price` | 已走 key | 各商品詳細ページに表示 | 文字 | [legal-moveglobal-texts.ts:35](../../apps/web/src/pages/legal/legal-moveglobal-texts.ts#L35) |
| `legal-moveglobal.legalCommerce.extraLabel` | 已走 key | 販売価格以外に必要な費用 | 名称 | [legal-moveglobal-texts.ts:36](../../apps/web/src/pages/legal/legal-moveglobal-texts.ts#L36) |
| `legal-moveglobal.legalCommerce.extra` | 已走 key | 予約時に表示します。表示した運賃・料金以外の費用が発生する場合は、予約確認ページに記載します。 | 文字 | [legal-moveglobal-texts.ts:37](../../apps/web/src/pages/legal/legal-moveglobal-texts.ts#L37) |
| `legal-moveglobal.legalCommerce.paymentLabel` | 已走 key | 支払方法と支払期限 | 名称 | [legal-moveglobal-texts.ts:38](../../apps/web/src/pages/legal/legal-moveglobal-texts.ts#L38) |
| `legal-moveglobal.legalCommerce.payment` | 已走 key | 各種クレジットカードでの決済となります。ご利用代金はお申し込み日をご利用日として、カードご利用代金と同様に自動振替となります。カード利用代金のご請求日は、ご利用いただいたカードによって異なります。 | 文字 | [legal-moveglobal-texts.ts:39](../../apps/web/src/pages/legal/legal-moveglobal-texts.ts#L39) |
| `legal-moveglobal.legalCommerce.deliveryLabel` | 已走 key | 役務の提供時期 | 名称 | [legal-moveglobal-texts.ts:40](../../apps/web/src/pages/legal/legal-moveglobal-texts.ts#L40) |
| `legal-moveglobal.legalCommerce.delivery` | 已走 key | ご予約いただいた日時に、提携運送事業者が運送サービスを提供します。 | 文字 | [legal-moveglobal-texts.ts:41](../../apps/web/src/pages/legal/legal-moveglobal-texts.ts#L41) |
| `legal-moveglobal.legalCommerce.cancelLabel` | 已走 key | キャンセル・変更ポリシー | 按钮 | [legal-moveglobal-texts.ts:42](../../apps/web/src/pages/legal/legal-moveglobal-texts.ts#L42) |
| `legal-moveglobal.legalCommerce.cancel` | 已走 key | 利用開始の 12 時間前までのキャンセル・変更は無料です。利用開始の 12 時間以内のキャンセルは、お支払い金額の 100% を申し受けます。すでにお支払い済みの場合、利用開始の 12 時間以内のキャンセルは返金いたしかねます。当社の都合によりサービスを提供できない場合は、全額返金します。 | 按钮 | [legal-moveglobal-texts.ts:43](../../apps/web/src/pages/legal/legal-moveglobal-texts.ts#L43) |
| `legal-moveglobal.legalCommerce.limitLabel` | 已走 key | 販売数量の制限 | 名称 | [legal-moveglobal-texts.ts:44](../../apps/web/src/pages/legal/legal-moveglobal-texts.ts#L44) |
| `legal-moveglobal.legalCommerce.limit` | 已走 key | 数量限定または期間限定の商品等については、商品詳細ページに記載しております。 | 文字 | [legal-moveglobal-texts.ts:45](../../apps/web/src/pages/legal/legal-moveglobal-texts.ts#L45) |
| `legal-moveglobal.legalCommerce.tableLabel` | 已走 key | 特定商取引法に基づく表示 | 名称 | [legal-moveglobal-texts.ts:46](../../apps/web/src/pages/legal/legal-moveglobal-texts.ts#L46) |
| `legal-moveglobal.legalCommerce.itemHeader` | 已走 key | 項目 | 文字 | [legal-moveglobal-texts.ts:47](../../apps/web/src/pages/legal/legal-moveglobal-texts.ts#L47) |
| `legal-moveglobal.legalCommerce.contentHeader` | 已走 key | 内容 | 文字 | [legal-moveglobal-texts.ts:48](../../apps/web/src/pages/legal/legal-moveglobal-texts.ts#L48) |
| `legal-moveglobal.legalCancellation.intro` | 已走 key | 以下の規定は、フライトの変更、ドライバーの不着、お客様ご自身によるキャンセルなどの場合の取り扱いを定めるものです。具体的な金額および条件は予約確認ページの記載に従います。 | 说明 | [legal-moveglobal-texts.ts:53](../../apps/web/src/pages/legal/legal-moveglobal-texts.ts#L53) |
| `legal-moveglobal.legalCancellation.waitingHeading` | 已走 key | 無料待機 | 标题 | [legal-moveglobal-texts.ts:54](../../apps/web/src/pages/legal/legal-moveglobal-texts.ts#L54) |
| `legal-moveglobal.legalCancellation.waiting` | 已走 key | 着陸後の無料待機時間は、国際線 90 分、国内線 60 分です。フライトが遅延した場合は、実際の到着時刻から起算します。 | 文字 | [legal-moveglobal-texts.ts:55](../../apps/web/src/pages/legal/legal-moveglobal-texts.ts#L55) |
| `legal-moveglobal.legalCancellation.flightHeading` | 已走 key | フライトの欠航・日程変更 | 标题 | [legal-moveglobal-texts.ts:56](../../apps/web/src/pages/legal/legal-moveglobal-texts.ts#L56) |
| `legal-moveglobal.legalCancellation.flight` | 已走 key | フライトが欠航した場合または別の日に変更された場合は、航空会社からの通知または新しいフライト情報をご提出いただくことで、無料での日程変更または全額返金のいずれかをお選びいただけます。 | 文字 | [legal-moveglobal-texts.ts:57](../../apps/web/src/pages/legal/legal-moveglobal-texts.ts#L57) |
| `legal-moveglobal.legalCancellation.noShowHeading` | 已走 key | ドライバー不着保証 | 标题 | [legal-moveglobal-texts.ts:58](../../apps/web/src/pages/legal/legal-moveglobal-texts.ts#L58) |
| `legal-moveglobal.legalCancellation.noShow` | 已走 key | ドライバーが予定どおり到着しなかった場合、全額を返金し、お客様が他の交通手段を利用された費用を負担するとともに、別途 US$70 の補償をお支払いします。 | 文字 | [legal-moveglobal-texts.ts:59](../../apps/web/src/pages/legal/legal-moveglobal-texts.ts#L59) |
| `legal-moveglobal.legalCancellation.selfHeading` | 已走 key | お客様ご自身によるキャンセル | 标题 | [legal-moveglobal-texts.ts:60](../../apps/web/src/pages/legal/legal-moveglobal-texts.ts#L60) |
| `legal-moveglobal.legalCancellation.self` | 已走 key | キャンセルは予約詳細ページから行ってください。キャンセル料の有無および返金額は、予約確認ページに表示されるキャンセル規定に従います。返金は元のお支払い方法に対して行われます。 | 文字 | [legal-moveglobal-texts.ts:61](../../apps/web/src/pages/legal/legal-moveglobal-texts.ts#L61) |
| `legal-moveglobal.legalCancellation.feeCaption` | 已走 key | （ご利用日時までの時間に応じ、ご予約総額に対する割合） | 标题 | [legal-moveglobal-texts.ts:62](../../apps/web/src/pages/legal/legal-moveglobal-texts.ts#L62) |
| `legal-moveglobal.legalCancellation.feeTableLabel` | 已走 key | キャンセル料 | 名称 | [legal-moveglobal-texts.ts:63](../../apps/web/src/pages/legal/legal-moveglobal-texts.ts#L63) |
| `legal-moveglobal.legalCancellation.serviceHeader` | 已走 key | サービス | 文字 | [legal-moveglobal-texts.ts:64](../../apps/web/src/pages/legal/legal-moveglobal-texts.ts#L64) |
| `legal-moveglobal.legalCancellation.vehicleHeader` | 已走 key | 車種 | 文字 | [legal-moveglobal-texts.ts:65](../../apps/web/src/pages/legal/legal-moveglobal-texts.ts#L65) |
| `legal-moveglobal.legalCancellation.operatorHeading` | 已走 key | 運営者情報 | 标题 | [legal-moveglobal-texts.ts:66](../../apps/web/src/pages/legal/legal-moveglobal-texts.ts#L66) |
| `legal-moveglobal.legalCancellation.operatorTableLabel` | 已走 key | 運営者情報 | 名称 | [legal-moveglobal-texts.ts:67](../../apps/web/src/pages/legal/legal-moveglobal-texts.ts#L67) |
| `legal-moveglobal.legalCancellation.operatorLabel` | 已走 key | 運営者 | 名称 | [legal-moveglobal-texts.ts:68](../../apps/web/src/pages/legal/legal-moveglobal-texts.ts#L68) |
| `legal-moveglobal.legalCancellation.managerLabel` | 已走 key | 運営統括責任者 | 名称 | [legal-moveglobal-texts.ts:69](../../apps/web/src/pages/legal/legal-moveglobal-texts.ts#L69) |
| `legal-moveglobal.legalCancellation.serviceNameLabel` | 已走 key | サービス名 | 名称 | [legal-moveglobal-texts.ts:70](../../apps/web/src/pages/legal/legal-moveglobal-texts.ts#L70) |
| `legal-moveglobal.legalCancellation.addressLabel` | 已走 key | 所在地 | 名称 | [legal-moveglobal-texts.ts:71](../../apps/web/src/pages/legal/legal-moveglobal-texts.ts#L71) |
| `legal-moveglobal.legalCancellation.phoneLabel` | 已走 key | お問い合わせ電話番号 | 名称 | [legal-moveglobal-texts.ts:72](../../apps/web/src/pages/legal/legal-moveglobal-texts.ts#L72) |
| `legal-moveglobal.legalCancellation.emailLabel` | 已走 key | お問い合わせメール | 名称 | [legal-moveglobal-texts.ts:73](../../apps/web/src/pages/legal/legal-moveglobal-texts.ts#L73) |
| `legal-moveglobal.legalCancellation.hoursLabel` | 已走 key | 受付時間 | 名称 | [legal-moveglobal-texts.ts:74](../../apps/web/src/pages/legal/legal-moveglobal-texts.ts#L74) |
| `legal-moveglobal.legalCancellation.closing` | 已走 key | このページは、サービスの計画と理解にお役立ていただくためのものです。実際の料金、車種、空き状況、合流、変更、待機、返金および適用条件は、お見積もり結果、予約確認ページ、利用規約に記載された内容が優先されます。 | 文字 | [legal-moveglobal-texts.ts:75](../../apps/web/src/pages/legal/legal-moveglobal-texts.ts#L75) |
| `legal-moveglobal.legalPageName.personalInfo` | 已走 key | お客様の個人情報の取扱いについて | 文字 | [legal-moveglobal-texts.ts:80](../../apps/web/src/pages/legal/legal-moveglobal-texts.ts#L80) |
| `legal-moveglobal.legalPageName.cancellation` | 已走 key | キャンセル・返金規定 | 文字 | [legal-moveglobal-texts.ts:81](../../apps/web/src/pages/legal/legal-moveglobal-texts.ts#L81) |
| `legal-moveglobal.legalPageName.privacy` | 已走 key | プライバシーポリシー | 文字 | [legal-moveglobal-texts.ts:82](../../apps/web/src/pages/legal/legal-moveglobal-texts.ts#L82) |
| `legal-moveglobal.legalPrivacy.introLead` | 已走 key | MOVE GLOBAL Pte. Ltd.（以下「当社」といいます。）が運営する本ウェブサイトにおける reCAPTCHA の利用およびアクセス解析について、以下のとおりご説明します。個人情報の取扱いの詳細は「 | 说明 | [legal-moveglobal-texts.ts:87](../../apps/web/src/pages/legal/legal-moveglobal-texts.ts#L87) |
| `legal-moveglobal.legalPrivacy.introTail` | 已走 key | 」をご覧ください。 | 说明 | [legal-moveglobal-texts.ts:88](../../apps/web/src/pages/legal/legal-moveglobal-texts.ts#L88) |
| `legal-moveglobal.legalPrivacy.recaptchaHeading` | 已走 key | reCAPTCHA | 标题 | [legal-moveglobal-texts.ts:89](../../apps/web/src/pages/legal/legal-moveglobal-texts.ts#L89) |
| `legal-moveglobal.legalPrivacy.recaptcha1` | 已走 key | このホームページはインターネット上のフォームへ投稿されるスパムなどからサイトを守るため、Google Inc.（グーグル）が提供している reCAPTCHA サービスを採用しています。このサービスは投稿者が人間なのかロボットなのかを判定するもので、Google は IP アドレスの取得を含むその他のデータをこのサービスのために収集します。またこの目的のため、入力されたデータは Google によって利用されます。ただし、EU または欧州経済領域の場合、IP アドレスはあらかじめ匿名化されます。例外的なケースとして、US では IP アドレスが Google に送信されたあとに匿名化されます。 | 文字 | [legal-moveglobal-texts.ts:90](../../apps/web/src/pages/legal/legal-moveglobal-texts.ts#L90) |
| `legal-moveglobal.legalPrivacy.recaptcha2` | 已走 key | Google はお客様によるサイトの利用を評価するため、サイトの運営者に代わって、この情報を利用します。 | 文字 | [legal-moveglobal-texts.ts:91](../../apps/web/src/pages/legal/legal-moveglobal-texts.ts#L91) |
| `legal-moveglobal.legalPrivacy.recaptcha3` | 已走 key | お客様のブラウザから reCAPTCHA によって収集された IP アドレスと Google が保有する他のデータを関連付けることはありません。 | 文字 | [legal-moveglobal-texts.ts:92](../../apps/web/src/pages/legal/legal-moveglobal-texts.ts#L92) |
| `legal-moveglobal.legalPrivacy.recaptcha4` | 已走 key | このデータ収集は Google のデータ保護規則のもと行われています。Google プライバシーポリシーの詳細については以下の URL にてご確認ください。 | 文字 | [legal-moveglobal-texts.ts:93](../../apps/web/src/pages/legal/legal-moveglobal-texts.ts#L93) |
| `legal-moveglobal.legalPrivacy.recaptcha5` | 已走 key | reCAPTCHA サービスを利用することによって、上述した Google の目的およびデータ収集に同意したことになります。 | 文字 | [legal-moveglobal-texts.ts:94](../../apps/web/src/pages/legal/legal-moveglobal-texts.ts#L94) |
| `legal-moveglobal.legalPrivacy.analyticsHeading` | 已走 key | アクセス解析 | 标题 | [legal-moveglobal-texts.ts:95](../../apps/web/src/pages/legal/legal-moveglobal-texts.ts#L95) |
| `legal-moveglobal.legalPrivacy.analytics1` | 已走 key | お客様が当社のウェブサイトを訪問するとき、当社はホスティングサービスによって提供されるウェブ分析ツールを介してお客様の使用状況に関する情報を収集します。このツールは、お客様の IP アドレスとユーザーエージェントを収集し、結合し、それを短縮し、ハッシュ関数を使用して、このデータを格納します。このプロセスは、24 時間ごとに変更されるランダムに生成された値（SALT）で暗号化された訪問者識別子を作成します。この方法により、保存された訪問者識別子から IP アドレスが再構築できないことが保証され、匿名性が維持されます。また、当社はこの情報を他のデータと統合することはなく、ホスティングプロバイダーのサーバーにのみ保存されます。 | 文字 | [legal-moveglobal-texts.ts:96](../../apps/web/src/pages/legal/legal-moveglobal-texts.ts#L96) |
| `legal-moveglobal.legalPrivacy.analytics2` | 已走 key | 当社はまた、ウェブ分析データ、HTTP データ、ウェブ分析プロファイルデータも処理します。当社が使用するウェブ解析ツールは、ウェブ解析プロファイルを作成し、保存します。このプロファイルには、ページビュー、訪問頻度、各ページの滞在時間、お客様のデバイスのユーザーエージェントなど、お客様のウェブサイト利用に関する詳細が含まれます。これには、利用データ（訪問したウェブページやアクセス時間など）や通信データ（ブラウザの種類、オペレーティングシステム、IP アドレスなど）が含まれます。 | 文字 | [legal-moveglobal-texts.ts:97](../../apps/web/src/pages/legal/legal-moveglobal-texts.ts#L97) |
| `legal-moveglobal.legalPrivacy.analytics3` | 已走 key | 当社がこのデータを処理する目的は、当社のウェブサイトの表示と内容を改善するために、集計形式でユーザーの行動を分析することです。この処理の法的根拠は、当社の正当な利益（GDPR 第 6 条第 1 項 (f)）であり、特に当社の製品およびウェブサイトを改善するためのウェブ測定にあります。 | 文字 | [legal-moveglobal-texts.ts:98](../../apps/web/src/pages/legal/legal-moveglobal-texts.ts#L98) |
| `legal-moveglobal.legalPrivacy.analytics4` | 已走 key | 収集されたデータは、当社のウェブサイトホスティングプロバイダーと共有され、処理されます。 | 文字 | [legal-moveglobal-texts.ts:99](../../apps/web/src/pages/legal/legal-moveglobal-texts.ts#L99) |
| `legal-moveglobal.legalPersonalInfo.intro` | 已走 key | MOVE GLOBAL Pte. Ltd.（以下「当社」といいます。）は、お客様の個人情報を以下のとおり取り扱います。 | 说明 | [legal-moveglobal-texts.ts:104](../../apps/web/src/pages/legal/legal-moveglobal-texts.ts#L104) |
| `legal-moveglobal.legalPersonalInfo.s1Heading` | 已走 key | 1. 個人情報の取得・利用について | 标题 | [legal-moveglobal-texts.ts:105](../../apps/web/src/pages/legal/legal-moveglobal-texts.ts#L105) |
| `legal-moveglobal.legalPersonalInfo.s1p1` | 已走 key | お客様からお預かりした個人情報は、予め通知又は公表させていただいた目的の達成のために必要な範囲内で利用いたします。目的の範囲を超えて利用する必要が生じた場合は、その旨お客様にご連絡(通知)し、かつ同意をいただきます。 | 文字 | [legal-moveglobal-texts.ts:106](../../apps/web/src/pages/legal/legal-moveglobal-texts.ts#L106) |
| `legal-moveglobal.legalPersonalInfo.s1p2` | 已走 key | また、お客様から個人情報をご提供いただく場合は、その利用又は提供の目的を明らかにし、お客さまの同意を得た上で取得させていただきます。なお、お客様から個人情報をご提供いただけない場合は、ご利用できないサービスがありますことを予めご了承ください。 | 文字 | [legal-moveglobal-texts.ts:107](../../apps/web/src/pages/legal/legal-moveglobal-texts.ts#L107) |
| `legal-moveglobal.legalPersonalInfo.s2Heading` | 已走 key | 2. 個人情報の利用目的について | 标题 | [legal-moveglobal-texts.ts:108](../../apps/web/src/pages/legal/legal-moveglobal-texts.ts#L108) |
| `legal-moveglobal.legalPersonalInfo.s2p1` | 已走 key | (1) 当社は、ご提供いただいた個人情報について、①お客様との間の連絡のため、②ご予約いただいたサービスを提携運送事業者に手配し、配車するため、③運送の安全管理のため、④事故時の対応及び保険の手続きのため、⑤当社の商品やサービス、キャンペーン情報の提供のため、⑥ご利用後のご意見やご感想のお願いのため、⑦アンケートのお願いのため、⑧統計資料作成のために利用させていただきます。 | 文字 | [legal-moveglobal-texts.ts:109](../../apps/web/src/pages/legal/legal-moveglobal-texts.ts#L109) |
| `legal-moveglobal.legalPersonalInfo.s2p2` | 已走 key | (2) 当社は取得した購買履歴や WEB での閲覧履歴等の情報を分析して、当社及び当社と提携する企業の商品やサービス、キャンペーン情報のご案内及び広告の表示のために利用させていただきます。 | 文字 | [legal-moveglobal-texts.ts:110](../../apps/web/src/pages/legal/legal-moveglobal-texts.ts#L110) |
| `legal-moveglobal.legalPersonalInfo.s3Heading` | 已走 key | 3. 個人情報の第三者への提供について | 标题 | [legal-moveglobal-texts.ts:111](../../apps/web/src/pages/legal/legal-moveglobal-texts.ts#L111) |
| `legal-moveglobal.legalPersonalInfo.s3p1` | 已走 key | 当社は、ご予約いただいたサービスを提供するために必要な範囲で、お客様の氏名、電話番号、搭乗便名、待ち合わせ場所等を、実際に運送を行う提携運送事業者（日本国外の事業者を含みます）、空港その他の施設に、書類又は電子データにより提供することがあります。これらの場合及び法令に基づく場合を除き、お客様の同意なく個人情報を第三者に提供することはありません。 | 文字 | [legal-moveglobal-texts.ts:112](../../apps/web/src/pages/legal/legal-moveglobal-texts.ts#L112) |
| `legal-moveglobal.legalPersonalInfo.s4Heading` | 已走 key | 4. 個人情報の委託について | 标题 | [legal-moveglobal-texts.ts:113](../../apps/web/src/pages/legal/legal-moveglobal-texts.ts#L113) |
| `legal-moveglobal.legalPersonalInfo.s4p1` | 已走 key | 当社は、お客様からお預かりした個人情報を取扱う業務の全部又は一部を、第三者に外部委託することがあります。委託業者は一定の基準により選定し、秘密保持等の個人情報保護に関する契約を締結した上で、定期的にお客様の個人情報が安全に管理されているかの確認を行う等、委託業者に対する必要かつ適切な監督を行います。 | 文字 | [legal-moveglobal-texts.ts:114](../../apps/web/src/pages/legal/legal-moveglobal-texts.ts#L114) |
| `legal-moveglobal.legalPersonalInfo.s5Heading` | 已走 key | 5. 外国にある第三者への個人情報の提供等について | 标题 | [legal-moveglobal-texts.ts:115](../../apps/web/src/pages/legal/legal-moveglobal-texts.ts#L115) |
| `legal-moveglobal.legalPersonalInfo.s5p1` | 已走 key | (1) 当社は、個人情報を外国にある第三者へ提供することがあります。この場合、お客様の同意を得て、以下についてお知らせした上で、個人情報の提供を行います。 | 文字 | [legal-moveglobal-texts.ts:116](../../apps/web/src/pages/legal/legal-moveglobal-texts.ts#L116) |
| `legal-moveglobal.legalPersonalInfo.s5item1` | 已走 key | 提供先たる国又は地域：ウェブサイトや電子メール等の電磁的方法によりお客様にお知らせいたします | 文字 | [legal-moveglobal-texts.ts:117](../../apps/web/src/pages/legal/legal-moveglobal-texts.ts#L117) |
| `legal-moveglobal.legalPersonalInfo.s5item2` | 已走 key | 当該国又は地域における個人情報の保護に関する制度等：当社ホームページの「外国にある第三者の個人情報の保護に関する情報等について」をご参照ください。 | 文字 | [legal-moveglobal-texts.ts:118](../../apps/web/src/pages/legal/legal-moveglobal-texts.ts#L118) |
| `legal-moveglobal.legalPersonalInfo.s5p2` | 已走 key | (2) 当社は、個人情報を外国にある業者に委託することがあります。委託先国又は地域及び当該国又は地域における個人情報の保護に関する制度等については、当社ホームページの「外国にある第三者の個人情報の保護に関する情報等について」をご参照ください。 | 文字 | [legal-moveglobal-texts.ts:119](../../apps/web/src/pages/legal/legal-moveglobal-texts.ts#L119) |
| `legal-moveglobal.legalPersonalInfo.s6Heading` | 已走 key | 6. 個人情報の共同利用について | 标题 | [legal-moveglobal-texts.ts:120](../../apps/web/src/pages/legal/legal-moveglobal-texts.ts#L120) |
| `legal-moveglobal.legalPersonalInfo.s6p1` | 已走 key | 当社はお客様からご提供いただいた個人情報のうち、氏名、住所、電話番号、メールアドレス等の連絡先を、当社・グループ会社等の営業案内、キャンペーン等のご案内のために、共同して利用させていただきます。 | 文字 | [legal-moveglobal-texts.ts:121](../../apps/web/src/pages/legal/legal-moveglobal-texts.ts#L121) |
| `legal-moveglobal.legalPersonalInfo.s7Heading` | 已走 key | 7. 個人情報の管理について | 标题 | [legal-moveglobal-texts.ts:122](../../apps/web/src/pages/legal/legal-moveglobal-texts.ts#L122) |
| `legal-moveglobal.legalPersonalInfo.s7p1` | 已走 key | 当社は、お客様の個人情報を常に正確かつ最新の状態で管理するよう努めると共に、以下の安全管理のための措置を講じます。 | 文字 | [legal-moveglobal-texts.ts:123](../../apps/web/src/pages/legal/legal-moveglobal-texts.ts#L123) |
| `legal-moveglobal.legalPersonalInfo.s7item1` | 已走 key | お客様の個人情報に関する不正アクセス、漏えい、滅失、き損等に対する予防措置及び是正措置を実施いたします。 | 文字 | [legal-moveglobal-texts.ts:124](../../apps/web/src/pages/legal/legal-moveglobal-texts.ts#L124) |
| `legal-moveglobal.legalPersonalInfo.s7item2` | 已走 key | お客様の個人情報の保護と適切な取扱いに関して、社員等に対する必要な教育及び監督を行います。 | 文字 | [legal-moveglobal-texts.ts:125](../../apps/web/src/pages/legal/legal-moveglobal-texts.ts#L125) |
| `legal-moveglobal.legalPersonalInfo.s7item3` | 已走 key | お客様の個人情報の取扱状況等について定期的な監査を実施し、個人情報保護マネジメントシステムの検証及び必要に応じた安全措置の改善を行います。 | 文字 | [legal-moveglobal-texts.ts:126](../../apps/web/src/pages/legal/legal-moveglobal-texts.ts#L126) |
| `legal-moveglobal.legalPersonalInfo.s8Heading` | 已走 key | 8. お客様からの問い合わせについて | 标题 | [legal-moveglobal-texts.ts:127](../../apps/web/src/pages/legal/legal-moveglobal-texts.ts#L127) |
| `legal-moveglobal.legalPersonalInfo.s8p1` | 已走 key | 当社が保有するお客様の個人データの利用目的の通知、開示、その内容の訂正、追加、若しくは削除、その利用の停止等、又は第三者への提供の停止をご希望の方は、必要となる手続きについてご案内いたしますので、次のお問合わせ窓口までお申し出ください。 | 文字 | [legal-moveglobal-texts.ts:128](../../apps/web/src/pages/legal/legal-moveglobal-texts.ts#L128) |
| `legal-moveglobal.legalPersonalInfo.contactHeading` | 已走 key | 個人情報に関するお問い合わせ窓口 | 标题 | [legal-moveglobal-texts.ts:129](../../apps/web/src/pages/legal/legal-moveglobal-texts.ts#L129) |
| `legal-moveglobal.legalPersonalInfo.contactPersonLabel` | 已走 key | 担当者：個人情報保護管理責任者　 | 名称 | [legal-moveglobal-texts.ts:130](../../apps/web/src/pages/legal/legal-moveglobal-texts.ts#L130) |
| `legal-moveglobal.legalPersonalInfo.contactPhoneLabel` | 已走 key | 電話： | 名称 | [legal-moveglobal-texts.ts:131](../../apps/web/src/pages/legal/legal-moveglobal-texts.ts#L131) |
| `legal-moveglobal.legalPersonalInfo.contactHoursLabel` | 已走 key | 営業時間： | 名称 | [legal-moveglobal-texts.ts:132](../../apps/web/src/pages/legal/legal-moveglobal-texts.ts#L132) |
| `legal-moveglobal.legalPersonalInfo.s9Heading` | 已走 key | 9. ホームページのセキュリティについて | 标题 | [legal-moveglobal-texts.ts:133](../../apps/web/src/pages/legal/legal-moveglobal-texts.ts#L133) |
| `legal-moveglobal.legalPersonalInfo.s9p1` | 已走 key | 当社ホームページにおいて個人情報を送受信する際は、「SSL」と呼ばれる暗号化通信を採用しております。さらに、「ファイア・ウォール」を設けて不正アクセスを防止しており、ご登録いただいた個人情報が外部に漏れることのないよう、情報の管理・保護に努めております。 | 文字 | [legal-moveglobal-texts.ts:134](../../apps/web/src/pages/legal/legal-moveglobal-texts.ts#L134) |
| `legal-moveglobal.legalPersonalInfo.s10Heading` | 已走 key | 10. 個人関連情報の取得・利用について | 标题 | [legal-moveglobal-texts.ts:135](../../apps/web/src/pages/legal/legal-moveglobal-texts.ts#L135) |
| `legal-moveglobal.legalPersonalInfo.s10p1` | 已走 key | 当社ホームページでは、お客様に一層便利にご利用いただくため、一部サイトで個人関連情報（Cookie 等）を使用しております。なお、お客様のご利用のブラウザが「Cookie」の機能を制限している場合は、一部のサービスがご利用になれないことがあります。 | 文字 | [legal-moveglobal-texts.ts:136](../../apps/web/src/pages/legal/legal-moveglobal-texts.ts#L136) |
| `legal-moveglobal.legalPersonalInfo.s11Heading` | 已走 key | 11. ホームページの準拠法について | 标题 | [legal-moveglobal-texts.ts:137](../../apps/web/src/pages/legal/legal-moveglobal-texts.ts#L137) |
| `legal-moveglobal.legalPersonalInfo.s11p1` | 已走 key | 当社ホームページは、法律の異なる全世界の国々からアクセスすることが可能ですが、当社ホームページのご利用に関しては、日本国の法律が適用されるものといたします。従いまして、当社ホームページ上の掲載物が違法となる地域からのアクセスは禁止いたします。 | 文字 | [legal-moveglobal-texts.ts:138](../../apps/web/src/pages/legal/legal-moveglobal-texts.ts#L138) |
| `legal-moveglobal.legalPersonalInfo.s12Heading` | 已走 key | 12. 管轄裁判所について | 标题 | [legal-moveglobal-texts.ts:139](../../apps/web/src/pages/legal/legal-moveglobal-texts.ts#L139) |
| `legal-moveglobal.legalPersonalInfo.s12p1` | 已走 key | 個人情報の取扱いに関する紛議が生じ仲裁及び訴訟にて解決する場合は、東京簡易裁判所又は東京地方裁判所を第一審の管轄裁判所といたします。 | 文字 | [legal-moveglobal-texts.ts:140](../../apps/web/src/pages/legal/legal-moveglobal-texts.ts#L140) |
| `legal-moveglobal.legalTerms.intro` | 已走 key | 本規約は、MOVE GLOBAL Pte. Ltd.（以下「当社」といいます。）が当サイトで提供する空港送迎・貸切車両等の予約サービス（以下「本サービス」といいます。）のご利用条件を定めるものです。 | 说明 | [legal-moveglobal-texts.ts:145](../../apps/web/src/pages/legal/legal-moveglobal-texts.ts#L145) |
| `legal-moveglobal.legalTerms.a1Heading` | 已走 key | 第 1 条（適用） | 标题 | [legal-moveglobal-texts.ts:146](../../apps/web/src/pages/legal/legal-moveglobal-texts.ts#L146) |
| `legal-moveglobal.legalTerms.a1` | 已走 key | 本規約は、お客様が当サイトを通じて本サービスを予約・利用される場合に適用されます。ご予約をもって、本規約及び予約確認ページに表示される条件に同意したものとみなします。 | 文字 | [legal-moveglobal-texts.ts:147](../../apps/web/src/pages/legal/legal-moveglobal-texts.ts#L147) |
| `legal-moveglobal.legalTerms.a2Heading` | 已走 key | 第 2 条（当社の役割） | 标题 | [legal-moveglobal-texts.ts:148](../../apps/web/src/pages/legal/legal-moveglobal-texts.ts#L148) |
| `legal-moveglobal.legalTerms.a2` | 已走 key | 当社は、送迎・貸切車両の予約プラットフォームを運営し、ご予約いただいたサービスを、各国・地域で必要な許可を受けた提携運送事業者に手配します。実際の運送は提携運送事業者が行い、当社は運送事業者ではありません。運送の実施については、本規約のほか、提携運送事業者の運送約款及び運送が行われる国・地域の法令が適用されます。 | 文字 | [legal-moveglobal-texts.ts:149](../../apps/web/src/pages/legal/legal-moveglobal-texts.ts#L149) |
| `legal-moveglobal.legalTerms.a3Heading` | 已走 key | 第 3 条（予約の成立） | 标题 | [legal-moveglobal-texts.ts:150](../../apps/web/src/pages/legal/legal-moveglobal-texts.ts#L150) |
| `legal-moveglobal.legalTerms.a3` | 已走 key | 予約は、お客様が予約手続きを完了し、当社から予約確認を受け取った時点で成立します。車種、日時、乗車・降車場所、人数、手荷物及び料金は、予約確認ページの記載に従います。 | 文字 | [legal-moveglobal-texts.ts:151](../../apps/web/src/pages/legal/legal-moveglobal-texts.ts#L151) |
| `legal-moveglobal.legalTerms.a4Heading` | 已走 key | 第 4 条（料金と支払い） | 标题 | [legal-moveglobal-texts.ts:152](../../apps/web/src/pages/legal/legal-moveglobal-texts.ts#L152) |
| `legal-moveglobal.legalTerms.a4` | 已走 key | 料金は、予約時に表示し予約確認ページに記載する金額とします。支払方法及び支払時期は予約手続き中に表示します。予約成立後に経由地の追加、ルートや時間の変更が生じた場合は、事前にお見積りを提示し、お客様のご承諾を得た上で請求します。 | 文字 | [legal-moveglobal-texts.ts:153](../../apps/web/src/pages/legal/legal-moveglobal-texts.ts#L153) |
| `legal-moveglobal.legalTerms.a5Heading` | 已走 key | 第 5 条（無料待機時間） | 标题 | [legal-moveglobal-texts.ts:154](../../apps/web/src/pages/legal/legal-moveglobal-texts.ts#L154) |
| `legal-moveglobal.legalTerms.a5` | 已走 key | 空港でのお出迎えは、航空便の到着時刻から国際線は 90 分、国内線は 60 分まで無料でお待ちします。超過した場合の取扱いは予約確認ページの記載に従います。 | 文字 | [legal-moveglobal-texts.ts:155](../../apps/web/src/pages/legal/legal-moveglobal-texts.ts#L155) |
| `legal-moveglobal.legalTerms.a6Heading` | 已走 key | 第 6 条（変更・キャンセル） | 标题 | [legal-moveglobal-texts.ts:156](../../apps/web/src/pages/legal/legal-moveglobal-texts.ts#L156) |
| `legal-moveglobal.legalTerms.a6Lead` | 已走 key | ご予約の変更・キャンセル及び返金は、当サイトの「 | 说明 | [legal-moveglobal-texts.ts:157](../../apps/web/src/pages/legal/legal-moveglobal-texts.ts#L157) |
| `legal-moveglobal.legalTerms.a6Tail` | 已走 key | 」及び予約確認ページに記載する条件によります。当社又は提携運送事業者の都合によりサービスを提供できない場合は、お支払いいただいた金額の全額を返金します。 | 文字 | [legal-moveglobal-texts.ts:158](../../apps/web/src/pages/legal/legal-moveglobal-texts.ts#L158) |
| `legal-moveglobal.legalTerms.a7Heading` | 已走 key | 第 7 条（お客様の義務） | 标题 | [legal-moveglobal-texts.ts:159](../../apps/web/src/pages/legal/legal-moveglobal-texts.ts#L159) |
| `legal-moveglobal.legalTerms.a7` | 已走 key | お客様は、正確な予約情報（氏名、連絡先、便名、人数、手荷物等）を提供し、変更があれば速やかに当社に連絡するものとします。乗車中は、運転者が運送の安全確保のために行う指示に従い、シートベルトを着用してください。法令で持込みが禁止されている物品は持ち込むことができません。 | 文字 | [legal-moveglobal-texts.ts:160](../../apps/web/src/pages/legal/legal-moveglobal-texts.ts#L160) |
| `legal-moveglobal.legalTerms.a8Heading` | 已走 key | 第 8 条（責任） | 标题 | [legal-moveglobal-texts.ts:161](../../apps/web/src/pages/legal/legal-moveglobal-texts.ts#L161) |
| `legal-moveglobal.legalTerms.a8` | 已走 key | 当社は、本サービスの手配について善良な管理者の注意をもって行います。運送中の事故等による損害の賠償は、提携運送事業者の運送約款及び適用される法令に従います。天災、交通規制、航空便の大幅な遅延その他当社の責めに帰することができない事由によりサービスを提供できなかった場合、当社はこれによる損害について責任を負いません。ただし、法令上排除できない責任及び当社の故意又は重大な過失による責任はこの限りではありません。 | 文字 | [legal-moveglobal-texts.ts:162](../../apps/web/src/pages/legal/legal-moveglobal-texts.ts#L162) |
| `legal-moveglobal.legalTerms.a9Heading` | 已走 key | 第 9 条（個人情報） | 标题 | [legal-moveglobal-texts.ts:163](../../apps/web/src/pages/legal/legal-moveglobal-texts.ts#L163) |
| `legal-moveglobal.legalTerms.a9Lead` | 已走 key | 当社は、お客様の個人情報を当サイトの「 | 说明 | [legal-moveglobal-texts.ts:164](../../apps/web/src/pages/legal/legal-moveglobal-texts.ts#L164) |
| `legal-moveglobal.legalTerms.a9Middle` | 已走 key | 」及び「 | 文字 | [legal-moveglobal-texts.ts:165](../../apps/web/src/pages/legal/legal-moveglobal-texts.ts#L165) |
| `legal-moveglobal.legalTerms.a9Tail` | 已走 key | 」に従って取り扱います。 | 文字 | [legal-moveglobal-texts.ts:166](../../apps/web/src/pages/legal/legal-moveglobal-texts.ts#L166) |
| `legal-moveglobal.legalTerms.a10Heading` | 已走 key | 第 10 条（準拠法） | 标题 | [legal-moveglobal-texts.ts:167](../../apps/web/src/pages/legal/legal-moveglobal-texts.ts#L167) |
| `legal-moveglobal.legalTerms.a10` | 已走 key | 本規約はシンガポール法に準拠します。ただし、お客様が居住する国・地域の消費者保護に関する強行法規による保護は妨げられません。 | 文字 | [legal-moveglobal-texts.ts:168](../../apps/web/src/pages/legal/legal-moveglobal-texts.ts#L168) |
| `legal-moveglobal.legalTerms.a11Heading` | 已走 key | 第 11 条（規約の変更） | 标题 | [legal-moveglobal-texts.ts:169](../../apps/web/src/pages/legal/legal-moveglobal-texts.ts#L169) |
| `legal-moveglobal.legalTerms.a11` | 已走 key | 当社は、必要に応じて本規約を変更することがあります。変更後の規約は当サイトに掲載した時点から効力を生じ、変更前に成立した予約には変更前の規約を適用します。 | 文字 | [legal-moveglobal-texts.ts:170](../../apps/web/src/pages/legal/legal-moveglobal-texts.ts#L170) |
| `legal-moveglobal.legalTerms.contactHeading` | 已走 key | お問い合わせ | 标题 | [legal-moveglobal-texts.ts:171](../../apps/web/src/pages/legal/legal-moveglobal-texts.ts#L171) |
| `legal-moveglobal.legalTerms.addressLabel` | 已走 key | 所在地:  | 名称 | [legal-moveglobal-texts.ts:172](../../apps/web/src/pages/legal/legal-moveglobal-texts.ts#L172) |
| `legal-moveglobal.legalTerms.phoneLabel` | 已走 key | TEL:  | 名称 | [legal-moveglobal-texts.ts:173](../../apps/web/src/pages/legal/legal-moveglobal-texts.ts#L173) |
| `legal-moveglobal.legalTerms.emailLabel` | 已走 key | 　E-mail:  | 名称 | [legal-moveglobal-texts.ts:174](../../apps/web/src/pages/legal/legal-moveglobal-texts.ts#L174) |
| `legal-page.loading` | 已走 key | 正在加载 | 文字 | [legal-page-texts.ts:12](../../apps/web/src/pages/legal/legal-page-texts.ts#L12) |
| `legal-page.failedTitle` | 已走 key | 内容加载失败 | 标题 | [legal-page-texts.ts:13](../../apps/web/src/pages/legal/legal-page-texts.ts#L13) |
| `legal-page.failedBody` | 已走 key | 请检查网络后点「重新加载」。 | 提示 | [legal-page-texts.ts:14](../../apps/web/src/pages/legal/legal-page-texts.ts#L14) |
| `legal-page.reload` | 已走 key | 重新加载 | 文字 | [legal-page-texts.ts:15](../../apps/web/src/pages/legal/legal-page-texts.ts#L15) |

## 多个页面共用：官网报不出价时「留下联系方式、人工报价」（manual-quote-form.ts）

用在：官网（客人预订） · 多日行程报价页（/book/trip）；官网（客人预订） · 预订页（/book）

文件：`apps/web/src/lib/manual-quote-form.ts`

| key | 状态 | 中文 | 类型 | 位置 |
| --- | --- | --- | --- | --- |
| `manual-quote-form.740f0dfa` | 写死 | 地图上选的位置 | 名称 | [manual-quote-form.ts:101](../../apps/web/src/lib/manual-quote-form.ts#L101) |

## 多个页面共用：预订页的表单规则里客人看到的固定文案（order-form-texts.ts）

用在：官网（客人预订） · 多日行程报价页（/book/trip）；官网（客人预订） · 预订页（/book）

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

## 多个页面共用：主站外框（site-layout-texts.ts）

用在：官网（客人预订） · 多日行程报价页（/book/trip）；官网（客人预订） · 官网外框（页头、页脚、出错页）；官网（客人预订） · 预订页（/book）

文件：`apps/web/src/lib/site-layout-texts.ts`

| key | 状态 | 中文 | 类型 | 位置 |
| --- | --- | --- | --- | --- |
| `site-layout.brandService` | 已走 key | 用车 | 文字 | [site-layout-texts.ts:33](../../apps/web/src/lib/site-layout-texts.ts#L33) |
| `site-layout.navLabel` | 已走 key | 官网 | 名称 | [site-layout-texts.ts:34](../../apps/web/src/lib/site-layout-texts.ts#L34) |
| `site-layout.navBook` | 已走 key | 预订用车 | 文字 | [site-layout-texts.ts:35](../../apps/web/src/lib/site-layout-texts.ts#L35) |
| `site-layout.navOrder` | 已走 key | 查订单 | 文字 | [site-layout-texts.ts:36](../../apps/web/src/lib/site-layout-texts.ts#L36) |
| `site-layout.legalLabel` | 已走 key | 法律文案 | 名称 | [site-layout-texts.ts:37](../../apps/web/src/lib/site-layout-texts.ts#L37) |
| `site-layout.crashTitle` | 已走 key | 页面出了点问题 | 标题 | [site-layout-texts.ts:38](../../apps/web/src/lib/site-layout-texts.ts#L38) |
| `site-layout.crashDescription` | 已走 key | 请刷新重试。您的订单不受影响，可以随时在「查订单」里找到。 | 说明 | [site-layout-texts.ts:39](../../apps/web/src/lib/site-layout-texts.ts#L39) |
| `site-layout.crashReload` | 已走 key | 刷新页面 | 文字 | [site-layout-texts.ts:40](../../apps/web/src/lib/site-layout-texts.ts#L40) |
| `site-layout.actionOpenPage` | 已走 key | 打开页面 | 文字 | [site-layout-texts.ts:41](../../apps/web/src/lib/site-layout-texts.ts#L41) |
| `site-layout.siteNotOpen` | 已走 key | 官网暂未开放预订，请稍后再来。 | 文字 | [site-layout-texts.ts:42](../../apps/web/src/lib/site-layout-texts.ts#L42) |
| `site-layout.orderLinkInvalid` | 已走 key | 订单链接无效或已过期，请在「查订单」填订单号和下单邮箱，我们会把新链接发到您的邮箱。 | 提示 | [site-layout-texts.ts:43](../../apps/web/src/lib/site-layout-texts.ts#L43) |
| `site-layout.throttledSeconds` | 已走 key | 操作太频繁了，请 {seconds} 秒后再试。 | 文字 | [site-layout-texts.ts:44](../../apps/web/src/lib/site-layout-texts.ts#L44) |
| `site-layout.throttledMinutes` | 已走 key | 操作太频繁了，请 {minutes} 分钟后再试。 | 文字 | [site-layout-texts.ts:45](../../apps/web/src/lib/site-layout-texts.ts#L45) |
| `site-layout.throttled` | 已走 key | 操作太频繁了，请稍后再试。 | 文字 | [site-layout-texts.ts:46](../../apps/web/src/lib/site-layout-texts.ts#L46) |
| `site-layout.networkFailed` | 已走 key | 网络连接失败，请检查网络后重试。 | 提示 | [site-layout-texts.ts:47](../../apps/web/src/lib/site-layout-texts.ts#L47) |
| `site-layout.requestRejected` | 已走 key | 提交的内容不符合要求，请检查后重试。 | 文字 | [site-layout-texts.ts:48](../../apps/web/src/lib/site-layout-texts.ts#L48) |
| `site-layout.serverFailed` | 已走 key | 系统暂时无法处理，请稍后再试。 | 提示 | [site-layout-texts.ts:49](../../apps/web/src/lib/site-layout-texts.ts#L49) |
| `site-layout.tripLoading` | 已走 key | 正在打开行程报价页 | 文字 | [site-layout-texts.ts:50](../../apps/web/src/lib/site-layout-texts.ts#L50) |

## 多个页面共用：新预订页每一步的按钮条（step-bar-texts.ts）

用在：官网（客人预订） · 多日行程报价页（/book/trip）；官网（客人预订） · 预订页（/book）

文件：`apps/web/src/lib/step-bar-texts.ts`

| key | 状态 | 中文 | 类型 | 位置 |
| --- | --- | --- | --- | --- |
| `step-bar.label` | 已走 key | 本步操作 | 名称 | [step-bar-texts.ts:13](../../apps/web/src/lib/step-bar-texts.ts#L13) |
| `step-bar.needVehicle` | 已走 key | 请先选择车型 | 文字 | [step-bar-texts.ts:14](../../apps/web/src/lib/step-bar-texts.ts#L14) |
| `step-bar.quoting` | 已走 key | 正在查询价格，查好后请选择车型 | 文字 | [step-bar-texts.ts:15](../../apps/web/src/lib/step-bar-texts.ts#L15) |
| `step-bar.quoteFailed` | 已走 key | 价格查询失败，请先点「重试」 | 提示 | [step-bar-texts.ts:16](../../apps/web/src/lib/step-bar-texts.ts#L16) |

## 多个页面共用：官网行程报价页 /book/trip（trip-texts.ts）

用在：官网（客人预订） · 多日行程报价页（/book/trip）；官网（客人预订） · 预订页（/book）

文件：`apps/web/src/lib/trip-texts.ts`

| key | 状态 | 中文 | 类型 | 位置 |
| --- | --- | --- | --- | --- |
| `trip.title` | 已走 key | 多日行程报价 | 标题 | [trip-texts.ts:229](../../apps/web/src/lib/trip-texts.ts#L229) |
| `trip.day` | 已走 key | 第 {n} 天 | 文字 | [trip-texts.ts:230](../../apps/web/src/lib/trip-texts.ts#L230) |
| `trip.addDay` | 已走 key | 加一天 | 文字 | [trip-texts.ts:231](../../apps/web/src/lib/trip-texts.ts#L231) |
| `trip.addStop` | 已走 key | 加一个地点 | 文字 | [trip-texts.ts:232](../../apps/web/src/lib/trip-texts.ts#L232) |
| `trip.quote` | 已走 key | 查看报价 | 文字 | [trip-texts.ts:233](../../apps/web/src/lib/trip-texts.ts#L233) |
| `trip.plan.one_car` | 已走 key | 同一辆车跑完全程 | 文字 | [trip-texts.ts:234](../../apps/web/src/lib/trip-texts.ts#L234) |
| `trip.plan.daily_best` | 已走 key | 每天选最划算的车 | 文字 | [trip-texts.ts:235](../../apps/web/src/lib/trip-texts.ts#L235) |
| `trip.recommended` | 已走 key | 推荐 | 文字 | [trip-texts.ts:236](../../apps/web/src/lib/trip-texts.ts#L236) |
| `trip.unquoted` | 已走 key | 这个方案暂时报不出：{reason} | 文字 | [trip-texts.ts:237](../../apps/web/src/lib/trip-texts.ts#L237) |
| `trip.manual.title` | 已走 key | 这个行程需要客服人工报价 | 标题 | [trip-texts.ts:238](../../apps/web/src/lib/trip-texts.ts#L238) |
| `trip.manual.cta` | 已走 key | 转人工报价 | 文字 | [trip-texts.ts:239](../../apps/web/src/lib/trip-texts.ts#L239) |
| `trip.book` | 已走 key | 预订这个方案 | 文字 | [trip-texts.ts:240](../../apps/web/src/lib/trip-texts.ts#L240) |
| `trip.bookManual` | 已走 key | 提交预订，客服确认 | 文字 | [trip-texts.ts:241](../../apps/web/src/lib/trip-texts.ts#L241) |
| `trip.ai.title` | 已走 key | 一句话描述您的行程 | 标题 | [trip-texts.ts:243](../../apps/web/src/lib/trip-texts.ts#L243) |
| `trip.ai.placeholder` | 已走 key | 例如：11 月 25 日成田接机，先去浅草寺再去新宿酒店，第二天包车 8 小时去日光，第三天送羽田，4 个人 6 件行李 | 输入框占位 | [trip-texts.ts:244](../../apps/web/src/lib/trip-texts.ts#L244) |
| `trip.ai.submit` | 已走 key | 帮我填好 | 按钮 | [trip-texts.ts:245](../../apps/web/src/lib/trip-texts.ts#L245) |
| `trip.ai.working` | 已走 key | 正在整理… | 文字 | [trip-texts.ts:246](../../apps/web/src/lib/trip-texts.ts#L246) |
| `trip.ai.note` | 已走 key | 由 AI 整理，价格由系统按规则计算；请勿填写姓名、电话等个人信息 | 说明 | [trip-texts.ts:247](../../apps/web/src/lib/trip-texts.ts#L247) |
| `trip.ai.replaceConfirm` | 已走 key | 用 AI 整理的结果替换现在填的内容吗？ | 按钮 | [trip-texts.ts:248](../../apps/web/src/lib/trip-texts.ts#L248) |
| `trip.ai.summary` | 已走 key | 已按您的描述填好 {days} 天行程。标黄的地方请补填或确认，然后点「查看报价」 | 说明 | [trip-texts.ts:249](../../apps/web/src/lib/trip-texts.ts#L249) |
| `trip.ai.filled` | 已走 key | AI 填的，可改 | 文字 | [trip-texts.ts:250](../../apps/web/src/lib/trip-texts.ts#L250) |
| `trip.ai.missing` | 已走 key | 请补填 | 文字 | [trip-texts.ts:251](../../apps/web/src/lib/trip-texts.ts#L251) |
| `trip.ai.pickOne` | 已走 key | 找到几个地点，请选一个 | 文字 | [trip-texts.ts:252](../../apps/web/src/lib/trip-texts.ts#L252) |
| `trip.ai.notFound` | 已走 key | 没找到「{name}」，请重新搜索 | 文字 | [trip-texts.ts:253](../../apps/web/src/lib/trip-texts.ts#L253) |
| `trip.ai.vague` | 已走 key | 「{name}」有多家，请搜索选择具体是哪一家 | 文字 | [trip-texts.ts:254](../../apps/web/src/lib/trip-texts.ts#L254) |
| `trip.ai.unused.FLIGHT_NUMBER` | 已走 key | 航班号 {value}：行程报价暂不用航班号，下单时可以填在备注里 | 文字 | [trip-texts.ts:255](../../apps/web/src/lib/trip-texts.ts#L255) |
| `trip.ai.unused.CHARTER_HOURS` | 已走 key | 您说的「包车 {value} 小时」会按实际路线自动选套餐，报价里能看到 | 文字 | [trip-texts.ts:256](../../apps/web/src/lib/trip-texts.ts#L256) |
| `trip.ai.outOfScope` | 已走 key | 行程里有暂时报不了价的部分（{what}），可以转人工报价 | 文字 | [trip-texts.ts:257](../../apps/web/src/lib/trip-texts.ts#L257) |
| `trip.ai.failed` | 已走 key | 暂时无法自动整理，请直接在下面填写 | 提示 | [trip-texts.ts:258](../../apps/web/src/lib/trip-texts.ts#L258) |
| `trip.ai.dailyLimit` | 已走 key | 今天的自动整理次数已满，请直接填写 | 文字 | [trip-texts.ts:259](../../apps/web/src/lib/trip-texts.ts#L259) |
| `trip.ai.notATrip` | 已走 key | 没能识别出行程，请写上日期、地点，或直接在下面填写 | 文字 | [trip-texts.ts:260](../../apps/web/src/lib/trip-texts.ts#L260) |
| `trip.ai.tooLong` | 已走 key | 行程较长，请分段报价或转人工 | 文字 | [trip-texts.ts:261](../../apps/web/src/lib/trip-texts.ts#L261) |
| `trip.ai.label` | 已走 key | 行程描述 | 名称 | [trip-texts.ts:263](../../apps/web/src/lib/trip-texts.ts#L263) |
| `trip.ai.count` | 已走 key | {n} / {max} 字 | 文字 | [trip-texts.ts:264](../../apps/web/src/lib/trip-texts.ts#L264) |
| `trip.ai.tooManyChars` | 已走 key | 最多 {max} 字，请删短一些 | 文字 | [trip-texts.ts:265](../../apps/web/src/lib/trip-texts.ts#L265) |
| `trip.ai.empty` | 已走 key | 请先写一句行程 | 空状态 | [trip-texts.ts:266](../../apps/web/src/lib/trip-texts.ts#L266) |
| `trip.ai.replace` | 已走 key | 替换 | 文字 | [trip-texts.ts:267](../../apps/web/src/lib/trip-texts.ts#L267) |
| `trip.ai.cancel` | 已走 key | 取消 | 按钮 | [trip-texts.ts:268](../../apps/web/src/lib/trip-texts.ts#L268) |
| `trip.ai.rateLimited` | 已走 key | 请稍后再试 | 文字 | [trip-texts.ts:269](../../apps/web/src/lib/trip-texts.ts#L269) |
| `trip.ai.rateLimitedSeconds` | 已走 key | 请 {n} 秒后再试 | 文字 | [trip-texts.ts:270](../../apps/web/src/lib/trip-texts.ts#L270) |
| `trip.ai.rateLimitedMinutes` | 已走 key | 请 {n} 分钟后再试 | 文字 | [trip-texts.ts:271](../../apps/web/src/lib/trip-texts.ts#L271) |
| `trip.ai.summaryMissing` | 已走 key | 请补填 | 说明 | [trip-texts.ts:272](../../apps/web/src/lib/trip-texts.ts#L272) |
| `trip.ai.summaryConfirm` | 已走 key | 请确认 | 按钮 | [trip-texts.ts:273](../../apps/web/src/lib/trip-texts.ts#L273) |
| `trip.ai.summaryUnused` | 已走 key | 没有用上的信息 | 说明 | [trip-texts.ts:274](../../apps/web/src/lib/trip-texts.ts#L274) |
| `trip.ai.summaryOutOfScope` | 已走 key | 不在报价范围 | 说明 | [trip-texts.ts:275](../../apps/web/src/lib/trip-texts.ts#L275) |
| `trip.ai.field.date` | 已走 key | 第 1 天的日期 | 文字 | [trip-texts.ts:276](../../apps/web/src/lib/trip-texts.ts#L276) |
| `trip.ai.field.passengers` | 已走 key | 人数（暂按 {n} 人） | 文字 | [trip-texts.ts:277](../../apps/web/src/lib/trip-texts.ts#L277) |
| `trip.ai.field.luggage` | 已走 key | 行李件数（暂按 {n} 件） | 文字 | [trip-texts.ts:278](../../apps/web/src/lib/trip-texts.ts#L278) |
| `trip.ai.field.time` | 已走 key | 第 {n} 天的上车时间 | 文字 | [trip-texts.ts:279](../../apps/web/src/lib/trip-texts.ts#L279) |
| `trip.ai.field.start` | 已走 key | 第 {n} 天的上车地点 | 文字 | [trip-texts.ts:280](../../apps/web/src/lib/trip-texts.ts#L280) |
| `trip.ai.field.stop` | 已走 key | 第 {n} 天第 {m} 个中间地点 | 文字 | [trip-texts.ts:281](../../apps/web/src/lib/trip-texts.ts#L281) |
| `trip.ai.field.end` | 已走 key | 第 {n} 天的最后下车地点 | 文字 | [trip-texts.ts:282](../../apps/web/src/lib/trip-texts.ts#L282) |
| `trip.ai.field.stay` | 已走 key | 第 {n} 天第 {m} 个中间地点的停留时长 | 文字 | [trip-texts.ts:283](../../apps/web/src/lib/trip-texts.ts#L283) |
| `trip.ai.field.other` | 已走 key | 标黄的地方 | 文字 | [trip-texts.ts:284](../../apps/web/src/lib/trip-texts.ts#L284) |
| `trip.ai.assume.DATE_FROM_RELATIVE` | 已走 key | 第 1 天的日期按 {value}填 | 文字 | [trip-texts.ts:285](../../apps/web/src/lib/trip-texts.ts#L285) |
| `trip.ai.assume.DATE_YEAR_INFERRED` | 已走 key | 第 1 天的日期按 {value}填（没说年份，取今天以后最近的那天） | 文字 | [trip-texts.ts:286](../../apps/web/src/lib/trip-texts.ts#L286) |
| `trip.ai.assume.stay` | 已走 key | 第 {n} 天第 {m} 个中间地点的停留时长没有对应的选项，请自己选 | 文字 | [trip-texts.ts:287](../../apps/web/src/lib/trip-texts.ts#L287) |
| `trip.ai.assume.other` | 已走 key | {field}是推算出来的 | 文字 | [trip-texts.ts:288](../../apps/web/src/lib/trip-texts.ts#L288) |
| `trip.ai.assume.STAY_DEFAULT` | 已走 key | 没说停留多久的地点先按 {value}填了，可改 | 文字 | [trip-texts.ts:289](../../apps/web/src/lib/trip-texts.ts#L289) |
| `trip.ai.assume.STAY_DEFAULT_MIXED` | 已走 key | 没说停留多久的地点先按常见时长填了，可改 | 文字 | [trip-texts.ts:290](../../apps/web/src/lib/trip-texts.ts#L290) |
| `trip.ai.unused.VEHICLE_TYPE` | 已走 key | 指定车型：报价后在方案里选车型 | 文字 | [trip-texts.ts:291](../../apps/web/src/lib/trip-texts.ts#L291) |
| `trip.ai.unused.DRIVER_LANGUAGE` | 已走 key | 司机语言：下单时可以填在备注里 | 文字 | [trip-texts.ts:292](../../apps/web/src/lib/trip-texts.ts#L292) |
| `trip.ai.unused.CHILD_SEAT` | 已走 key | 儿童座椅：报价后在附加服务里选 | 文字 | [trip-texts.ts:293](../../apps/web/src/lib/trip-texts.ts#L293) |
| `trip.ai.unused.OTHER_REQUEST` | 已走 key | 其他要求：下单时可以填在备注里 | 文字 | [trip-texts.ts:294](../../apps/web/src/lib/trip-texts.ts#L294) |
| `trip.ai.unused.other` | 已走 key | 有一些信息报价用不上，下单时可以填在备注里 | 文字 | [trip-texts.ts:295](../../apps/web/src/lib/trip-texts.ts#L295) |
| `trip.ai.scope.BUS` | 已走 key | 大巴 | 文字 | [trip-texts.ts:296](../../apps/web/src/lib/trip-texts.ts#L296) |
| `trip.ai.scope.ACCESSIBLE_VEHICLE` | 已走 key | 无障碍车 | 文字 | [trip-texts.ts:297](../../apps/web/src/lib/trip-texts.ts#L297) |
| `trip.ai.scope.OVERSEAS` | 已走 key | 海外段 | 文字 | [trip-texts.ts:298](../../apps/web/src/lib/trip-texts.ts#L298) |
| `trip.ai.scope.OTHER` | 已走 key | 其他 | 文字 | [trip-texts.ts:299](../../apps/web/src/lib/trip-texts.ts#L299) |
| `trip.documentTitle` | 已走 key | 多日行程报价 · MoveGlobal 用车 | 标题 | [trip-texts.ts:301](../../apps/web/src/lib/trip-texts.ts#L301) |
| `trip.intro` | 已走 key | 按天填写每天的用车时间和要去的地点，我们按整个行程给出报价 | 说明 | [trip-texts.ts:302](../../apps/web/src/lib/trip-texts.ts#L302) |
| `trip.stepsLabel` | 已走 key | 行程报价步骤 | 名称 | [trip-texts.ts:303](../../apps/web/src/lib/trip-texts.ts#L303) |
| `trip.step1` | 已走 key | 填写行程 | 文字 | [trip-texts.ts:304](../../apps/web/src/lib/trip-texts.ts#L304) |
| `trip.step2` | 已走 key | 报价结果 | 文字 | [trip-texts.ts:305](../../apps/web/src/lib/trip-texts.ts#L305) |
| `trip.stepCurrent` | 已走 key | 第 {n} 步：{name}（当前） | 文字 | [trip-texts.ts:306](../../apps/web/src/lib/trip-texts.ts#L306) |
| `trip.stepDone` | 已走 key | 第 {n} 步：{name}（已完成，回到这一步） | 文字 | [trip-texts.ts:307](../../apps/web/src/lib/trip-texts.ts#L307) |
| `trip.stepTodo` | 已走 key | 第 {n} 步：{name} | 文字 | [trip-texts.ts:308](../../apps/web/src/lib/trip-texts.ts#L308) |
| `trip.back` | 已走 key | 上一步 | 文字 | [trip-texts.ts:309](../../apps/web/src/lib/trip-texts.ts#L309) |
| `trip.loadingPage` | 已走 key | 正在打开行程报价页 | 文字 | [trip-texts.ts:310](../../apps/web/src/lib/trip-texts.ts#L310) |
| `trip.pageFailed` | 已走 key | 页面没有打开 | 提示 | [trip-texts.ts:311](../../apps/web/src/lib/trip-texts.ts#L311) |
| `trip.retry` | 已走 key | 重试 | 文字 | [trip-texts.ts:312](../../apps/web/src/lib/trip-texts.ts#L312) |
| `trip.notOpenTitle` | 已走 key | 暂未开放预订 | 标题 | [trip-texts.ts:313](../../apps/web/src/lib/trip-texts.ts#L313) |
| `trip.notOpenText` | 已走 key | 官网的在线预订还没有开放，请稍后再来。 | 文字 | [trip-texts.ts:314](../../apps/web/src/lib/trip-texts.ts#L314) |
| `trip.citiesFailed` | 已走 key | 城市列表加载失败，请刷新重试 | 提示 | [trip-texts.ts:315](../../apps/web/src/lib/trip-texts.ts#L315) |
| `trip.noCitiesTitle` | 已走 key | 暂时没有可预订的城市 | 标题 | [trip-texts.ts:316](../../apps/web/src/lib/trip-texts.ts#L316) |
| `trip.noCitiesText` | 已走 key | 现在还没有可以在线预订用车的城市，请稍后再来。 | 文字 | [trip-texts.ts:317](../../apps/web/src/lib/trip-texts.ts#L317) |
| `trip.tripSection` | 已走 key | 您的行程 | 文字 | [trip-texts.ts:318](../../apps/web/src/lib/trip-texts.ts#L318) |
| `trip.date` | 已走 key | 日期（当地） | 文字 | [trip-texts.ts:319](../../apps/web/src/lib/trip-texts.ts#L319) |
| `trip.dateAuto` | 已走 key | 日期：{date}（接着前一天） | 文字 | [trip-texts.ts:320](../../apps/web/src/lib/trip-texts.ts#L320) |
| `trip.time` | 已走 key | 第 {n} 天 上车时间（当地） | 文字 | [trip-texts.ts:321](../../apps/web/src/lib/trip-texts.ts#L321) |
| `trip.timeHint` | 已走 key | 当天第一个地点的出发时间；之后各点的时间按路线自动推算 | 说明 | [trip-texts.ts:322](../../apps/web/src/lib/trip-texts.ts#L322) |
| `trip.idle` | 已走 key | 这天不用车 | 文字 | [trip-texts.ts:323](../../apps/web/src/lib/trip-texts.ts#L323) |
| `trip.idleHint` | 已走 key | 车和司机留在当地，第二天接着用 | 说明 | [trip-texts.ts:324](../../apps/web/src/lib/trip-texts.ts#L324) |
| `trip.start` | 已走 key | 第 {n} 天 上车地点 | 文字 | [trip-texts.ts:325](../../apps/web/src/lib/trip-texts.ts#L325) |
| `trip.stop` | 已走 key | 第 {n} 天 第 {m} 个地点 | 文字 | [trip-texts.ts:326](../../apps/web/src/lib/trip-texts.ts#L326) |
| `trip.end` | 已走 key | 第 {n} 天 最后下车地点 | 文字 | [trip-texts.ts:327](../../apps/web/src/lib/trip-texts.ts#L327) |
| `trip.stay` | 已走 key | 第 {n} 天 第 {m} 个地点 停留时长 | 文字 | [trip-texts.ts:328](../../apps/web/src/lib/trip-texts.ts#L328) |
| `trip.stayPlaceholder` | 已走 key | 请选择停留时长 | 文字 | [trip-texts.ts:329](../../apps/web/src/lib/trip-texts.ts#L329) |
| `trip.stayNone` | 已走 key | 不停留（只路过） | 文字 | [trip-texts.ts:330](../../apps/web/src/lib/trip-texts.ts#L330) |
| `trip.lodging` | 已走 key | 当晚为司机安排住宿 | 文字 | [trip-texts.ts:331](../../apps/web/src/lib/trip-texts.ts#L331) |
| `trip.lodgingHint` | 已走 key | 您为司机提供当晚住宿时勾选，这一晚不收司机住宿费 | 说明 | [trip-texts.ts:332](../../apps/web/src/lib/trip-texts.ts#L332) |
| `trip.removeDay` | 已走 key | 删除第 {n} 天 | 文字 | [trip-texts.ts:333](../../apps/web/src/lib/trip-texts.ts#L333) |
| `trip.removeStop` | 已走 key | 删除第 {n} 天 第 {m} 个地点 | 文字 | [trip-texts.ts:334](../../apps/web/src/lib/trip-texts.ts#L334) |
| `trip.maxDays` | 已走 key | 最多 {max} 天，更长的行程请联系客服 | 文字 | [trip-texts.ts:335](../../apps/web/src/lib/trip-texts.ts#L335) |
| `trip.maxStops` | 已走 key | 每天最多加 {max} 个中间地点，更多请联系客服 | 文字 | [trip-texts.ts:336](../../apps/web/src/lib/trip-texts.ts#L336) |
| `trip.dayRemoved` | 已走 key | 已删除第 {n} 天 | 文字 | [trip-texts.ts:337](../../apps/web/src/lib/trip-texts.ts#L337) |
| `trip.mapTitle` | 已走 key | 行程地图 | 标题 | [trip-texts.ts:338](../../apps/web/src/lib/trip-texts.ts#L338) |
| `trip.mapAlt` | 已走 key | 第 {n} 天路线图：{chain} | 文字 | [trip-texts.ts:339](../../apps/web/src/lib/trip-texts.ts#L339) |
| `trip.mapFigure` | 已走 key | 第 {n} 天路线图 | 文字 | [trip-texts.ts:340](../../apps/web/src/lib/trip-texts.ts#L340) |
| `trip.mapEmpty` | 已走 key | 选好地点后在这里显示每天的路线 | 空状态 | [trip-texts.ts:341](../../apps/web/src/lib/trip-texts.ts#L341) |
| `trip.mapAside` | 已走 key | 每天的路线 | 文字 | [trip-texts.ts:342](../../apps/web/src/lib/trip-texts.ts#L342) |
| `trip.error.date` | 已走 key | 请选择日期 | 文字 | [trip-texts.ts:344](../../apps/web/src/lib/trip-texts.ts#L344) |
| `trip.error.time` | 已走 key | 请填写上车时间 | 文字 | [trip-texts.ts:345](../../apps/web/src/lib/trip-texts.ts#L345) |
| `trip.error.start` | 已走 key | 请选择上车地点 | 文字 | [trip-texts.ts:346](../../apps/web/src/lib/trip-texts.ts#L346) |
| `trip.error.end` | 已走 key | 请选择最后下车地点 | 文字 | [trip-texts.ts:347](../../apps/web/src/lib/trip-texts.ts#L347) |
| `trip.error.stopPlace` | 已走 key | 请选择这个地点 | 文字 | [trip-texts.ts:348](../../apps/web/src/lib/trip-texts.ts#L348) |
| `trip.error.stay` | 已走 key | 请选择停留时长 | 文字 | [trip-texts.ts:349](../../apps/web/src/lib/trip-texts.ts#L349) |
| `trip.error.firstDayIdle` | 已走 key | 第一天要用车 | 文字 | [trip-texts.ts:350](../../apps/web/src/lib/trip-texts.ts#L350) |
| `trip.error.lastDayIdle` | 已走 key | 最后一天要用车 | 文字 | [trip-texts.ts:351](../../apps/web/src/lib/trip-texts.ts#L351) |
| `trip.error.tooManyPlaces` | 已走 key | 整个行程最多 {max} 个不同的地点，请减少一些地点，或联系客服 | 文字 | [trip-texts.ts:352](../../apps/web/src/lib/trip-texts.ts#L352) |
| `trip.error.summary` | 已走 key | 行程还有没填好的地方，请按提示修改 | 说明 | [trip-texts.ts:353](../../apps/web/src/lib/trip-texts.ts#L353) |
| `trip.error.invalid` | 已走 key | 行程里有填写不对的地方，请检查日期、时间和地点 | 提示 | [trip-texts.ts:354](../../apps/web/src/lib/trip-texts.ts#L354) |
| `trip.creating` | 已走 key | 正在保存行程 | 文字 | [trip-texts.ts:356](../../apps/web/src/lib/trip-texts.ts#L356) |
| `trip.quoting` | 已走 key | 正在按整个行程报价，地点多时要多等一会儿 | 文字 | [trip-texts.ts:357](../../apps/web/src/lib/trip-texts.ts#L357) |
| `trip.resultSection` | 已走 key | 报价结果 | 文字 | [trip-texts.ts:358](../../apps/web/src/lib/trip-texts.ts#L358) |
| `trip.total` | 已走 key | 合计 | 文字 | [trip-texts.ts:359](../../apps/web/src/lib/trip-texts.ts#L359) |
| `trip.vehicleGroup` | 已走 key | 车型：{name} | 文字 | [trip-texts.ts:360](../../apps/web/src/lib/trip-texts.ts#L360) |
| `trip.expired` | 已走 key | 报价已过有效期，请重新报价 | 文字 | [trip-texts.ts:361](../../apps/web/src/lib/trip-texts.ts#L361) |
| `trip.requote` | 已走 key | 重新报价 | 文字 | [trip-texts.ts:362](../../apps/web/src/lib/trip-texts.ts#L362) |
| `trip.degraded` | 已走 key | 行程较长，后面几天按整天用车报价，没有再拆开比较 | 文字 | [trip-texts.ts:363](../../apps/web/src/lib/trip-texts.ts#L363) |
| `trip.unquotedTitle` | 已走 key | 报不出的方案 | 标题 | [trip-texts.ts:364](../../apps/web/src/lib/trip-texts.ts#L364) |
| `trip.unquotedDay` | 已走 key | {plan}（第 {n} 天）： | 文字 | [trip-texts.ts:365](../../apps/web/src/lib/trip-texts.ts#L365) |
| `trip.unquotedWhole` | 已走 key | {plan}： | 文字 | [trip-texts.ts:366](../../apps/web/src/lib/trip-texts.ts#L366) |
| `trip.notQuoted` | 已走 key | 这个行程还没有报价 | 文字 | [trip-texts.ts:367](../../apps/web/src/lib/trip-texts.ts#L367) |
| `trip.manual.hint` | 已走 key | 客服会按您填的行程人工报价 | 说明 | [trip-texts.ts:368](../../apps/web/src/lib/trip-texts.ts#L368) |
| `trip.editTrip` | 已走 key | 修改行程 | 文字 | [trip-texts.ts:369](../../apps/web/src/lib/trip-texts.ts#L369) |
| `trip.dayList` | 已走 key | 每天的行程 | 文字 | [trip-texts.ts:370](../../apps/web/src/lib/trip-texts.ts#L370) |
| `trip.announce.plans` | 已走 key | 报价已出来，共 {n} 个方案 | 文字 | [trip-texts.ts:371](../../apps/web/src/lib/trip-texts.ts#L371) |
| `trip.announce.none` | 已走 key | 这次没有报出方案 | 文字 | [trip-texts.ts:372](../../apps/web/src/lib/trip-texts.ts#L372) |
| `trip.dayHeading` | 已走 key | 第 {n} 天 · {date} | 标题 | [trip-texts.ts:373](../../apps/web/src/lib/trip-texts.ts#L373) |
| `trip.segment.airport_pickup` | 已走 key | 接机 | 文字 | [trip-texts.ts:374](../../apps/web/src/lib/trip-texts.ts#L374) |
| `trip.segment.airport_dropoff` | 已走 key | 送机 | 文字 | [trip-texts.ts:375](../../apps/web/src/lib/trip-texts.ts#L375) |
| `trip.segment.p2p` | 已走 key | 点对点用车 | 文字 | [trip-texts.ts:376](../../apps/web/src/lib/trip-texts.ts#L376) |
| `trip.segment.charter` | 已走 key | 包车 | 文字 | [trip-texts.ts:377](../../apps/web/src/lib/trip-texts.ts#L377) |
| `trip.segment.charterHours` | 已走 key | 包车 {hours} 小时 | 文字 | [trip-texts.ts:378](../../apps/web/src/lib/trip-texts.ts#L378) |
| `trip.segment.idle_day` | 已走 key | 不用车（车和司机留在当地） | 文字 | [trip-texts.ts:379](../../apps/web/src/lib/trip-texts.ts#L379) |
| `trip.segmentTime` | 已走 key | {start}–{end} | 文字 | [trip-texts.ts:380](../../apps/web/src/lib/trip-texts.ts#L380) |
| `trip.otherVehicle` | 已走 key | 这一天换了别的车 | 文字 | [trip-texts.ts:381](../../apps/web/src/lib/trip-texts.ts#L381) |
| `trip.planFees` | 已走 key | 其他费用 | 文字 | [trip-texts.ts:382](../../apps/web/src/lib/trip-texts.ts#L382) |
| `trip.warning.SECOND_DRIVER` | 已走 key | 第 {n} 天用车时间较长，已加第二位司机 | 文字 | [trip-texts.ts:383](../../apps/web/src/lib/trip-texts.ts#L383) |
| `trip.warning.SECOND_DRIVERWhole` | 已走 key | 用车时间较长，已加第二位司机 | 文字 | [trip-texts.ts:384](../../apps/web/src/lib/trip-texts.ts#L384) |
| `trip.warning.SEGMENT_OTHER_VEHICLE` | 已走 key | 第 {n} 天换了别的车 | 文字 | [trip-texts.ts:385](../../apps/web/src/lib/trip-texts.ts#L385) |
| `trip.warning.SEGMENT_OTHER_VEHICLEWhole` | 已走 key | 有几天换了别的车 | 文字 | [trip-texts.ts:386](../../apps/web/src/lib/trip-texts.ts#L386) |
| `trip.warning.WORK_HOURS_HARD_LIMIT` | 已走 key | 第 {n} 天用车时间接近上限 | 文字 | [trip-texts.ts:387](../../apps/web/src/lib/trip-texts.ts#L387) |
| `trip.warning.WORK_HOURS_HARD_LIMITWhole` | 已走 key | 用车时间接近上限 | 文字 | [trip-texts.ts:388](../../apps/web/src/lib/trip-texts.ts#L388) |
| `trip.compare` | 已走 key | 两个方案对比 | 文字 | [trip-texts.ts:389](../../apps/web/src/lib/trip-texts.ts#L389) |
| `trip.manual.cardHint` | 已走 key | 留下邮箱或 WhatsApp，客服按整张行程单报价，不用再填行程 | 说明 | [trip-texts.ts:390](../../apps/web/src/lib/trip-texts.ts#L390) |
| `trip.manual.noTrip` | 已走 key | 第一天的行程不完整，无法转人工报价，请返回修改行程 | 文字 | [trip-texts.ts:391](../../apps/web/src/lib/trip-texts.ts#L391) |
| `trip.manual.unnamedPlace` | 已走 key | 地图上选的位置 | 文字 | [trip-texts.ts:392](../../apps/web/src/lib/trip-texts.ts#L392) |
| `trip.dayListOf` | 已走 key | {plan}：每天的行程 | 文字 | [trip-texts.ts:393](../../apps/web/src/lib/trip-texts.ts#L393) |
| `trip.failureLine` | 已走 key | {title}：{text} | 提示 | [trip-texts.ts:394](../../apps/web/src/lib/trip-texts.ts#L394) |
| `trip.manual.failedDescription` | 已走 key | {reason}{hint} | 说明 | [trip-texts.ts:395](../../apps/web/src/lib/trip-texts.ts#L395) |
| `trip.monthDay` | 已走 key | {month} 月 {day} 日 | 文字 | [trip-texts.ts:396](../../apps/web/src/lib/trip-texts.ts#L396) |
| `trip.listSeparator` | 已走 key | 、 | 文字 | [trip-texts.ts:397](../../apps/web/src/lib/trip-texts.ts#L397) |
| `trip.failure.tooComplex` | 已走 key | 这个行程太复杂，暂时无法在线报价。 | 文字 | [trip-texts.ts:399](../../apps/web/src/lib/trip-texts.ts#L399) |
| `trip.failure.notFound` | 已走 key | 这个行程已过期或不存在，请重新填写。 | 文字 | [trip-texts.ts:400](../../apps/web/src/lib/trip-texts.ts#L400) |
| `trip.failure.rateLimited` | 已走 key | 操作太频繁了，请稍后再试。 | 文字 | [trip-texts.ts:401](../../apps/web/src/lib/trip-texts.ts#L401) |
| `trip.failure.rateLimitedSeconds` | 已走 key | 操作太频繁了，请 {n} 秒后再试。 | 文字 | [trip-texts.ts:402](../../apps/web/src/lib/trip-texts.ts#L402) |
| `trip.failure.rateLimitedMinutes` | 已走 key | 操作太频繁了，请 {n} 分钟后再试。 | 文字 | [trip-texts.ts:403](../../apps/web/src/lib/trip-texts.ts#L403) |
| `trip.failure.quote` | 已走 key | 价格查询失败，请重试 | 文字 | [trip-texts.ts:404](../../apps/web/src/lib/trip-texts.ts#L404) |
| `trip.failure.create` | 已走 key | 行程保存失败，请重试 | 文字 | [trip-texts.ts:405](../../apps/web/src/lib/trip-texts.ts#L405) |
| `trip.failure.read` | 已走 key | 行程加载失败，请重试 | 文字 | [trip-texts.ts:406](../../apps/web/src/lib/trip-texts.ts#L406) |
| `trip.action.create` | 已走 key | 保存行程 | 文字 | [trip-texts.ts:407](../../apps/web/src/lib/trip-texts.ts#L407) |
| `trip.action.quote` | 已走 key | 报价 | 文字 | [trip-texts.ts:408](../../apps/web/src/lib/trip-texts.ts#L408) |
| `trip.action.read` | 已走 key | 读取行程 | 文字 | [trip-texts.ts:409](../../apps/web/src/lib/trip-texts.ts#L409) |
| `trip.action.cities` | 已走 key | 读取城市 | 文字 | [trip-texts.ts:410](../../apps/web/src/lib/trip-texts.ts#L410) |
| `trip.action.book` | 已走 key | 打开预订 | 文字 | [trip-texts.ts:411](../../apps/web/src/lib/trip-texts.ts#L411) |
| `trip.book.hint` | 已走 key | 接着填写乘客信息，然后在线付款 | 说明 | [trip-texts.ts:413](../../apps/web/src/lib/trip-texts.ts#L413) |
| `trip.book.busy` | 已走 key | 正在准备预订 | 文字 | [trip-texts.ts:414](../../apps/web/src/lib/trip-texts.ts#L414) |
| `trip.book.failed` | 已走 key | 预订没有打开 | 提示 | [trip-texts.ts:415](../../apps/web/src/lib/trip-texts.ts#L415) |
| `trip.book.priceChanged` | 已走 key | 价格有变化，请重新报价 | 文字 | [trip-texts.ts:416](../../apps/web/src/lib/trip-texts.ts#L416) |
| `trip.book.priceChangedManual` | 已走 key | 价格有变化，请重新报价；也可以转人工报价，由客服按这个方案核对 | 文字 | [trip-texts.ts:417](../../apps/web/src/lib/trip-texts.ts#L417) |
| `trip.book.planGone` | 已走 key | 这个方案已经更新，请重新报价 | 文字 | [trip-texts.ts:418](../../apps/web/src/lib/trip-texts.ts#L418) |
| `trip.book.notSingle` | 已走 key | 这个方案不能直接在线下单，请提交预订，由客服确认 | 文字 | [trip-texts.ts:419](../../apps/web/src/lib/trip-texts.ts#L419) |
| `trip.bookManual.hint` | 已走 key | 留下邮箱或 WhatsApp，客服按这个方案核对后联系您确认价格和预订 | 说明 | [trip-texts.ts:420](../../apps/web/src/lib/trip-texts.ts#L420) |
| `trip.reason.NO_OFFER` | 已走 key | 没有可用的车 | 文字 | [trip-texts.ts:423](../../apps/web/src/lib/trip-texts.ts#L423) |
| `trip.reason.NO_PRODUCT` | 已走 key | 这里暂时没有在线报价 | 文字 | [trip-texts.ts:424](../../apps/web/src/lib/trip-texts.ts#L424) |
| `trip.reason.OUT_OF_SERVICE_AREA` | 已走 key | 有地点不在服务范围内 | 文字 | [trip-texts.ts:425](../../apps/web/src/lib/trip-texts.ts#L425) |
| `trip.reason.ROUTE_UNAVAILABLE` | 已走 key | 路线暂时算不出来 | 文字 | [trip-texts.ts:426](../../apps/web/src/lib/trip-texts.ts#L426) |
| `trip.reason.ONE_CAR_NOT_AVAILABLE` | 已走 key | 没有一辆车能覆盖全部天数 | 文字 | [trip-texts.ts:427](../../apps/web/src/lib/trip-texts.ts#L427) |
| `trip.reason.CROSS_CITY_ONE_CAR` | 已走 key | 行程跨了城市，暂时不能同一辆车跑完 | 文字 | [trip-texts.ts:428](../../apps/web/src/lib/trip-texts.ts#L428) |
| `trip.reason.WORK_HOURS_EXCEEDED` | 已走 key | 用车时间太长，司机工作时间不够 | 文字 | [trip-texts.ts:429](../../apps/web/src/lib/trip-texts.ts#L429) |
| `trip.reason.WORK_HOURS_HARD_LIMIT` | 已走 key | 用车时间太长，请拆成两天或减少地点 | 文字 | [trip-texts.ts:430](../../apps/web/src/lib/trip-texts.ts#L430) |
| `trip.reason.SECOND_DRIVER_PRICE_UNAVAILABLE` | 已走 key | 需要第二位司机，暂时无法在线报价 | 文字 | [trip-texts.ts:431](../../apps/web/src/lib/trip-texts.ts#L431) |
| `trip.reason.LODGING_PRICE_UNAVAILABLE` | 已走 key | 司机住宿费暂时无法在线报价 | 文字 | [trip-texts.ts:432](../../apps/web/src/lib/trip-texts.ts#L432) |
| `trip.reason.IDLE_DAY_PRICE_UNAVAILABLE` | 已走 key | 不用车那天的停驻费暂时无法在线报价 | 文字 | [trip-texts.ts:433](../../apps/web/src/lib/trip-texts.ts#L433) |
| `trip.reason.FEE_PRICE_UNAVAILABLE` | 已走 key | 部分费用暂时无法在线报价 | 文字 | [trip-texts.ts:434](../../apps/web/src/lib/trip-texts.ts#L434) |
| `trip.reason.ITINERARY_TOO_LONG` | 已走 key | 行程太长 | 文字 | [trip-texts.ts:435](../../apps/web/src/lib/trip-texts.ts#L435) |
| `trip.reason.LEAD_TIME_TOO_SHORT` | 已走 key | 离用车时间太近，来不及安排 | 说明 | [trip-texts.ts:436](../../apps/web/src/lib/trip-texts.ts#L436) |
| `trip.reason.SOLD_OUT` | 已走 key | 车已经订满 | 文字 | [trip-texts.ts:437](../../apps/web/src/lib/trip-texts.ts#L437) |
| `trip.reason.CAPACITY_EXCEEDED` | 已走 key | 人数或行李超出了可选车型能坐、能装的范围 | 文字 | [trip-texts.ts:438](../../apps/web/src/lib/trip-texts.ts#L438) |
| `trip.reason.SERVICE_TIME_PASSED` | 已走 key | 用车时间已经过了 | 文字 | [trip-texts.ts:439](../../apps/web/src/lib/trip-texts.ts#L439) |
| `trip.reason.OUTSIDE_SERVICE_TIME` | 已走 key | 用车时间不在服务时间内 | 文字 | [trip-texts.ts:440](../../apps/web/src/lib/trip-texts.ts#L440) |
| `trip.reason.WAYPOINT_NOT_PRICED` | 已走 key | 途经的地点暂时无法在线报价 | 文字 | [trip-texts.ts:441](../../apps/web/src/lib/trip-texts.ts#L441) |
| `trip.reason.ADDON_NOT_OFFERED` | 已走 key | 所选的附加服务暂时不能提供 | 文字 | [trip-texts.ts:442](../../apps/web/src/lib/trip-texts.ts#L442) |
| `trip.reason.other` | 已走 key | 暂时没有合适的车 | 文字 | [trip-texts.ts:443](../../apps/web/src/lib/trip-texts.ts#L443) |
| `trip.title~2` | 已走 key | 複数日の行程見積もり | 标题 | [trip-texts.ts:448](../../apps/web/src/lib/trip-texts.ts#L448) |
| `trip.day~2` | 已走 key | {n} 日目 | 文字 | [trip-texts.ts:449](../../apps/web/src/lib/trip-texts.ts#L449) |
| `trip.addDay~2` | 已走 key | 1 日追加 | 文字 | [trip-texts.ts:450](../../apps/web/src/lib/trip-texts.ts#L450) |
| `trip.addStop~2` | 已走 key | 地点を追加 | 文字 | [trip-texts.ts:451](../../apps/web/src/lib/trip-texts.ts#L451) |
| `trip.quote~2` | 已走 key | 見積もりを見る | 文字 | [trip-texts.ts:452](../../apps/web/src/lib/trip-texts.ts#L452) |
| `trip.plan.one_car~2` | 已走 key | 1 台の車で全行程 | 文字 | [trip-texts.ts:453](../../apps/web/src/lib/trip-texts.ts#L453) |
| `trip.plan.daily_best~2` | 已走 key | 日ごとに最もお得な車 | 文字 | [trip-texts.ts:454](../../apps/web/src/lib/trip-texts.ts#L454) |
| `trip.recommended~2` | 已走 key | おすすめ | 文字 | [trip-texts.ts:455](../../apps/web/src/lib/trip-texts.ts#L455) |
| `trip.unquoted~2` | 已走 key | このプランは現在お見積もりできません：{reason} | 文字 | [trip-texts.ts:456](../../apps/web/src/lib/trip-texts.ts#L456) |
| `trip.manual.title~2` | 已走 key | この行程はスタッフによるお見積もりが必要です | 标题 | [trip-texts.ts:457](../../apps/web/src/lib/trip-texts.ts#L457) |
| `trip.manual.cta~2` | 已走 key | スタッフに見積もりを依頼 | 文字 | [trip-texts.ts:458](../../apps/web/src/lib/trip-texts.ts#L458) |
| `trip.book~2` | 已走 key | このプランを予約 | 文字 | [trip-texts.ts:459](../../apps/web/src/lib/trip-texts.ts#L459) |
| `trip.bookManual~2` | 已走 key | 予約を申し込む（スタッフが確認） | 文字 | [trip-texts.ts:460](../../apps/web/src/lib/trip-texts.ts#L460) |
| `trip.ai.title~2` | 已走 key | 行程をひとことで入力 | 标题 | [trip-texts.ts:461](../../apps/web/src/lib/trip-texts.ts#L461) |
| `trip.ai.placeholder~2` | 已走 key | 例：11 月 25 日に成田空港でお迎え、浅草寺に寄ってから新宿のホテルへ。2 日目は日光まで 8 時間の貸切、3 日目は羽田空港へお送り。4 名、荷物 6 個 | 输入框占位 | [trip-texts.ts:462](../../apps/web/src/lib/trip-texts.ts#L462) |
| `trip.ai.submit~2` | 已走 key | 自動で入力 | 按钮 | [trip-texts.ts:463](../../apps/web/src/lib/trip-texts.ts#L463) |
| `trip.ai.working~2` | 已走 key | 整理しています… | 文字 | [trip-texts.ts:464](../../apps/web/src/lib/trip-texts.ts#L464) |
| `trip.ai.note~2` | 已走 key | AI が整理し、料金はシステムがルールに沿って計算します。氏名や電話番号などの個人情報は入力しないでください | 说明 | [trip-texts.ts:465](../../apps/web/src/lib/trip-texts.ts#L465) |
| `trip.ai.replaceConfirm~2` | 已走 key | 今の入力内容を AI の整理結果に置き換えますか？ | 按钮 | [trip-texts.ts:466](../../apps/web/src/lib/trip-texts.ts#L466) |
| `trip.ai.summary~2` | 已走 key | ご説明に沿って {days} 日分の行程を入力しました。黄色の箇所を入力・確認してから「見積もりを見る」を押してください | 说明 | [trip-texts.ts:467](../../apps/web/src/lib/trip-texts.ts#L467) |
| `trip.ai.filled~2` | 已走 key | AI が入力（変更可） | 文字 | [trip-texts.ts:468](../../apps/web/src/lib/trip-texts.ts#L468) |
| `trip.ai.missing~2` | 已走 key | 入力してください | 文字 | [trip-texts.ts:469](../../apps/web/src/lib/trip-texts.ts#L469) |
| `trip.ai.pickOne~2` | 已走 key | 候補が複数あります。1 つ選んでください | 文字 | [trip-texts.ts:470](../../apps/web/src/lib/trip-texts.ts#L470) |
| `trip.ai.notFound~2` | 已走 key | 「{name}」が見つかりませんでした。もう一度検索してください | 文字 | [trip-texts.ts:471](../../apps/web/src/lib/trip-texts.ts#L471) |
| `trip.ai.vague~2` | 已走 key | 「{name}」は複数あります。検索して具体的な場所を選んでください | 文字 | [trip-texts.ts:472](../../apps/web/src/lib/trip-texts.ts#L472) |
| `trip.ai.unused.FLIGHT_NUMBER~2` | 已走 key | 便名 {value}：行程の見積もりには便名を使いません。ご予約時に備考に入力できます | 文字 | [trip-texts.ts:473](../../apps/web/src/lib/trip-texts.ts#L473) |
| `trip.ai.unused.CHARTER_HOURS~2` | 已走 key | 「{value} 時間の貸切」は実際のルートに合わせて自動でプランを選びます。見積もりでご確認いただけます | 文字 | [trip-texts.ts:474](../../apps/web/src/lib/trip-texts.ts#L474) |
| `trip.ai.outOfScope~2` | 已走 key | 行程に現在お見積もりできない部分（{what}）があります。スタッフに見積もりを依頼できます | 文字 | [trip-texts.ts:475](../../apps/web/src/lib/trip-texts.ts#L475) |
| `trip.ai.failed~2` | 已走 key | 現在自動で整理できません。下に直接入力してください | 提示 | [trip-texts.ts:476](../../apps/web/src/lib/trip-texts.ts#L476) |
| `trip.ai.dailyLimit~2` | 已走 key | 本日の自動整理の回数が上限に達しました。直接入力してください | 文字 | [trip-texts.ts:477](../../apps/web/src/lib/trip-texts.ts#L477) |
| `trip.ai.notATrip~2` | 已走 key | 行程を読み取れませんでした。日付や場所を書き添えるか、下に直接入力してください | 文字 | [trip-texts.ts:478](../../apps/web/src/lib/trip-texts.ts#L478) |
| `trip.ai.tooLong~2` | 已走 key | 行程が長いため、分けてお見積もりするか、スタッフに見積もりを依頼してください | 文字 | [trip-texts.ts:479](../../apps/web/src/lib/trip-texts.ts#L479) |
| `trip.ai.label~2` | 已走 key | 行程の説明 | 名称 | [trip-texts.ts:480](../../apps/web/src/lib/trip-texts.ts#L480) |
| `trip.ai.count~2` | 已走 key | {n} / {max} 文字 | 文字 | [trip-texts.ts:481](../../apps/web/src/lib/trip-texts.ts#L481) |
| `trip.ai.tooManyChars~2` | 已走 key | {max} 文字以内で入力してください | 文字 | [trip-texts.ts:482](../../apps/web/src/lib/trip-texts.ts#L482) |
| `trip.ai.empty~2` | 已走 key | 先に行程を入力してください | 空状态 | [trip-texts.ts:483](../../apps/web/src/lib/trip-texts.ts#L483) |
| `trip.ai.replace~2` | 已走 key | 置き換える | 文字 | [trip-texts.ts:484](../../apps/web/src/lib/trip-texts.ts#L484) |
| `trip.ai.cancel~2` | 已走 key | キャンセル | 按钮 | [trip-texts.ts:485](../../apps/web/src/lib/trip-texts.ts#L485) |
| `trip.ai.rateLimited~2` | 已走 key | しばらくしてからもう一度お試しください | 文字 | [trip-texts.ts:486](../../apps/web/src/lib/trip-texts.ts#L486) |
| `trip.ai.rateLimitedSeconds~2` | 已走 key | {n} 秒後にもう一度お試しください | 文字 | [trip-texts.ts:487](../../apps/web/src/lib/trip-texts.ts#L487) |
| `trip.ai.rateLimitedMinutes~2` | 已走 key | {n} 分後にもう一度お試しください | 文字 | [trip-texts.ts:488](../../apps/web/src/lib/trip-texts.ts#L488) |
| `trip.ai.summaryMissing~2` | 已走 key | 入力してください | 说明 | [trip-texts.ts:489](../../apps/web/src/lib/trip-texts.ts#L489) |
| `trip.ai.summaryConfirm~2` | 已走 key | ご確認ください | 按钮 | [trip-texts.ts:490](../../apps/web/src/lib/trip-texts.ts#L490) |
| `trip.ai.summaryUnused~2` | 已走 key | 使わなかった情報 | 说明 | [trip-texts.ts:491](../../apps/web/src/lib/trip-texts.ts#L491) |
| `trip.ai.summaryOutOfScope~2` | 已走 key | お見積もりの対象外 | 说明 | [trip-texts.ts:492](../../apps/web/src/lib/trip-texts.ts#L492) |
| `trip.ai.field.date~2` | 已走 key | 1 日目の日付 | 文字 | [trip-texts.ts:493](../../apps/web/src/lib/trip-texts.ts#L493) |
| `trip.ai.field.passengers~2` | 已走 key | 人数（ひとまず {n} 名） | 文字 | [trip-texts.ts:494](../../apps/web/src/lib/trip-texts.ts#L494) |
| `trip.ai.field.luggage~2` | 已走 key | 荷物の数（ひとまず {n} 個） | 文字 | [trip-texts.ts:495](../../apps/web/src/lib/trip-texts.ts#L495) |
| `trip.ai.field.time~2` | 已走 key | {n} 日目の乗車時刻 | 文字 | [trip-texts.ts:496](../../apps/web/src/lib/trip-texts.ts#L496) |
| `trip.ai.field.start~2` | 已走 key | {n} 日目の乗車場所 | 文字 | [trip-texts.ts:497](../../apps/web/src/lib/trip-texts.ts#L497) |
| `trip.ai.field.stop~2` | 已走 key | {n} 日目の {m} か所目の経由地 | 文字 | [trip-texts.ts:498](../../apps/web/src/lib/trip-texts.ts#L498) |
| `trip.ai.field.end~2` | 已走 key | {n} 日目の最終降車場所 | 文字 | [trip-texts.ts:499](../../apps/web/src/lib/trip-texts.ts#L499) |
| `trip.ai.field.stay~2` | 已走 key | {n} 日目の {m} か所目の経由地の滞在時間 | 文字 | [trip-texts.ts:500](../../apps/web/src/lib/trip-texts.ts#L500) |
| `trip.ai.field.other~2` | 已走 key | 黄色の箇所 | 文字 | [trip-texts.ts:501](../../apps/web/src/lib/trip-texts.ts#L501) |
| `trip.ai.assume.DATE_FROM_RELATIVE~2` | 已走 key | 1 日目の日付を {value}にしました | 文字 | [trip-texts.ts:502](../../apps/web/src/lib/trip-texts.ts#L502) |
| `trip.ai.assume.DATE_YEAR_INFERRED~2` | 已走 key | 1 日目の日付を {value}にしました（年の指定がないため、今日以降で最も近い日にしました） | 文字 | [trip-texts.ts:503](../../apps/web/src/lib/trip-texts.ts#L503) |
| `trip.ai.assume.stay~2` | 已走 key | {n} 日目の {m} か所目の経由地の滞在時間に合う選択肢がありません。ご自身で選んでください | 文字 | [trip-texts.ts:504](../../apps/web/src/lib/trip-texts.ts#L504) |
| `trip.ai.assume.other~2` | 已走 key | {field}は推定した内容です | 文字 | [trip-texts.ts:505](../../apps/web/src/lib/trip-texts.ts#L505) |
| `trip.ai.assume.STAY_DEFAULT~2` | 已走 key | 滞在時間の指定がない場所は、ひとまず {value}にしました（変更できます） | 文字 | [trip-texts.ts:506](../../apps/web/src/lib/trip-texts.ts#L506) |
| `trip.ai.assume.STAY_DEFAULT_MIXED~2` | 已走 key | 滞在時間の指定がない場所は、ひとまず一般的な時間にしました（変更できます） | 文字 | [trip-texts.ts:507](../../apps/web/src/lib/trip-texts.ts#L507) |
| `trip.ai.unused.VEHICLE_TYPE~2` | 已走 key | 車種の指定：見積もり後にプランで車種を選んでください | 文字 | [trip-texts.ts:508](../../apps/web/src/lib/trip-texts.ts#L508) |
| `trip.ai.unused.DRIVER_LANGUAGE~2` | 已走 key | ドライバーの言語：ご予約時に備考に入力できます | 文字 | [trip-texts.ts:509](../../apps/web/src/lib/trip-texts.ts#L509) |
| `trip.ai.unused.CHILD_SEAT~2` | 已走 key | チャイルドシート：見積もり後にオプションで選んでください | 文字 | [trip-texts.ts:510](../../apps/web/src/lib/trip-texts.ts#L510) |
| `trip.ai.unused.OTHER_REQUEST~2` | 已走 key | その他のご要望：ご予約時に備考に入力できます | 文字 | [trip-texts.ts:511](../../apps/web/src/lib/trip-texts.ts#L511) |
| `trip.ai.unused.other~2` | 已走 key | 見積もりに使わない情報があります。ご予約時に備考に入力できます | 文字 | [trip-texts.ts:512](../../apps/web/src/lib/trip-texts.ts#L512) |
| `trip.ai.scope.BUS~2` | 已走 key | 大型バス | 文字 | [trip-texts.ts:513](../../apps/web/src/lib/trip-texts.ts#L513) |
| `trip.ai.scope.ACCESSIBLE_VEHICLE~2` | 已走 key | 福祉車両 | 文字 | [trip-texts.ts:514](../../apps/web/src/lib/trip-texts.ts#L514) |
| `trip.ai.scope.OVERSEAS~2` | 已走 key | 海外の区間 | 文字 | [trip-texts.ts:515](../../apps/web/src/lib/trip-texts.ts#L515) |
| `trip.ai.scope.OTHER~2` | 已走 key | その他 | 文字 | [trip-texts.ts:516](../../apps/web/src/lib/trip-texts.ts#L516) |
| `trip.documentTitle~2` | 已走 key | 複数日の行程見積もり · MoveGlobal 配車 | 标题 | [trip-texts.ts:518](../../apps/web/src/lib/trip-texts.ts#L518) |
| `trip.intro~2` | 已走 key | 日ごとにご利用時刻と行き先を入力してください。行程全体でお見積もりします | 说明 | [trip-texts.ts:519](../../apps/web/src/lib/trip-texts.ts#L519) |
| `trip.stepsLabel~2` | 已走 key | 行程見積もりの手順 | 名称 | [trip-texts.ts:520](../../apps/web/src/lib/trip-texts.ts#L520) |
| `trip.step1~2` | 已走 key | 行程の入力 | 文字 | [trip-texts.ts:521](../../apps/web/src/lib/trip-texts.ts#L521) |
| `trip.step2~2` | 已走 key | 見積もり結果 | 文字 | [trip-texts.ts:522](../../apps/web/src/lib/trip-texts.ts#L522) |
| `trip.stepCurrent~2` | 已走 key | ステップ {n}：{name}（現在） | 文字 | [trip-texts.ts:523](../../apps/web/src/lib/trip-texts.ts#L523) |
| `trip.stepDone~2` | 已走 key | ステップ {n}：{name}（完了。このステップに戻る） | 文字 | [trip-texts.ts:524](../../apps/web/src/lib/trip-texts.ts#L524) |
| `trip.stepTodo~2` | 已走 key | ステップ {n}：{name} | 文字 | [trip-texts.ts:525](../../apps/web/src/lib/trip-texts.ts#L525) |
| `trip.back~2` | 已走 key | 戻る | 文字 | [trip-texts.ts:526](../../apps/web/src/lib/trip-texts.ts#L526) |
| `trip.loadingPage~2` | 已走 key | 行程見積もりページを開いています | 文字 | [trip-texts.ts:527](../../apps/web/src/lib/trip-texts.ts#L527) |
| `trip.pageFailed~2` | 已走 key | ページを開けませんでした | 提示 | [trip-texts.ts:528](../../apps/web/src/lib/trip-texts.ts#L528) |
| `trip.retry~2` | 已走 key | 再試行 | 文字 | [trip-texts.ts:529](../../apps/web/src/lib/trip-texts.ts#L529) |
| `trip.notOpenTitle~2` | 已走 key | 予約受付はまだ始まっていません | 标题 | [trip-texts.ts:530](../../apps/web/src/lib/trip-texts.ts#L530) |
| `trip.notOpenText~2` | 已走 key | 公式サイトのオンライン予約はまだ始まっていません。しばらくしてから再度お越しください。 | 文字 | [trip-texts.ts:531](../../apps/web/src/lib/trip-texts.ts#L531) |
| `trip.citiesFailed~2` | 已走 key | 都市の一覧を読み込めませんでした。ページを再読み込みしてください | 提示 | [trip-texts.ts:532](../../apps/web/src/lib/trip-texts.ts#L532) |
| `trip.noCitiesTitle~2` | 已走 key | 現在ご予約いただける都市はありません | 标题 | [trip-texts.ts:533](../../apps/web/src/lib/trip-texts.ts#L533) |
| `trip.noCitiesText~2` | 已走 key | オンラインで配車を予約できる都市はまだありません。しばらくしてから再度お越しください。 | 文字 | [trip-texts.ts:534](../../apps/web/src/lib/trip-texts.ts#L534) |
| `trip.tripSection~2` | 已走 key | お客様の行程 | 文字 | [trip-texts.ts:535](../../apps/web/src/lib/trip-texts.ts#L535) |
| `trip.date~2` | 已走 key | 日付（現地） | 文字 | [trip-texts.ts:536](../../apps/web/src/lib/trip-texts.ts#L536) |
| `trip.dateAuto~2` | 已走 key | 日付：{date}（前日の翌日） | 文字 | [trip-texts.ts:537](../../apps/web/src/lib/trip-texts.ts#L537) |
| `trip.time~2` | 已走 key | {n} 日目 乗車時刻（現地） | 文字 | [trip-texts.ts:538](../../apps/web/src/lib/trip-texts.ts#L538) |
| `trip.timeHint~2` | 已走 key | その日の最初の地点を出発する時刻です。以降の各地点の時刻はルートから自動で計算します | 说明 | [trip-texts.ts:539](../../apps/web/src/lib/trip-texts.ts#L539) |
| `trip.idle~2` | 已走 key | この日は車を利用しない | 文字 | [trip-texts.ts:540](../../apps/web/src/lib/trip-texts.ts#L540) |
| `trip.idleHint~2` | 已走 key | 車とドライバーは現地で待機し、翌日も続けてご利用いただけます | 说明 | [trip-texts.ts:541](../../apps/web/src/lib/trip-texts.ts#L541) |
| `trip.start~2` | 已走 key | {n} 日目 乗車場所 | 文字 | [trip-texts.ts:542](../../apps/web/src/lib/trip-texts.ts#L542) |
| `trip.stop~2` | 已走 key | {n} 日目 {m} か所目の地点 | 文字 | [trip-texts.ts:543](../../apps/web/src/lib/trip-texts.ts#L543) |
| `trip.end~2` | 已走 key | {n} 日目 最終降車場所 | 文字 | [trip-texts.ts:544](../../apps/web/src/lib/trip-texts.ts#L544) |
| `trip.stay~2` | 已走 key | {n} 日目 {m} か所目の地点の滞在時間 | 文字 | [trip-texts.ts:545](../../apps/web/src/lib/trip-texts.ts#L545) |
| `trip.stayPlaceholder~2` | 已走 key | 滞在時間を選んでください | 文字 | [trip-texts.ts:546](../../apps/web/src/lib/trip-texts.ts#L546) |
| `trip.stayNone~2` | 已走 key | 滞在なし（通過のみ） | 文字 | [trip-texts.ts:547](../../apps/web/src/lib/trip-texts.ts#L547) |
| `trip.lodging~2` | 已走 key | この夜のドライバーの宿泊先を手配する | 文字 | [trip-texts.ts:548](../../apps/web/src/lib/trip-texts.ts#L548) |
| `trip.lodgingHint~2` | 已走 key | この夜のドライバーの宿泊先をお客様がご用意する場合はチェックしてください。この夜のドライバー宿泊費はかかりません | 说明 | [trip-texts.ts:549](../../apps/web/src/lib/trip-texts.ts#L549) |
| `trip.removeDay~2` | 已走 key | {n} 日目を削除 | 文字 | [trip-texts.ts:550](../../apps/web/src/lib/trip-texts.ts#L550) |
| `trip.removeStop~2` | 已走 key | {n} 日目 {m} か所目の地点を削除 | 文字 | [trip-texts.ts:551](../../apps/web/src/lib/trip-texts.ts#L551) |
| `trip.maxDays~2` | 已走 key | 最大 {max} 日までです。これより長い行程はカスタマーサポートにお問い合わせください | 文字 | [trip-texts.ts:552](../../apps/web/src/lib/trip-texts.ts#L552) |
| `trip.maxStops~2` | 已走 key | 1 日に追加できる地点は最大 {max} か所です。それ以上はカスタマーサポートにお問い合わせください | 文字 | [trip-texts.ts:553](../../apps/web/src/lib/trip-texts.ts#L553) |
| `trip.dayRemoved~2` | 已走 key | {n} 日目を削除しました | 文字 | [trip-texts.ts:554](../../apps/web/src/lib/trip-texts.ts#L554) |
| `trip.mapTitle~2` | 已走 key | 行程の地図 | 标题 | [trip-texts.ts:555](../../apps/web/src/lib/trip-texts.ts#L555) |
| `trip.mapAlt~2` | 已走 key | {n} 日目のルート図：{chain} | 文字 | [trip-texts.ts:556](../../apps/web/src/lib/trip-texts.ts#L556) |
| `trip.mapFigure~2` | 已走 key | {n} 日目のルート図 | 文字 | [trip-texts.ts:557](../../apps/web/src/lib/trip-texts.ts#L557) |
| `trip.mapEmpty~2` | 已走 key | 地点を選ぶと、ここに日ごとのルートが表示されます | 空状态 | [trip-texts.ts:558](../../apps/web/src/lib/trip-texts.ts#L558) |
| `trip.mapAside~2` | 已走 key | 日ごとのルート | 文字 | [trip-texts.ts:559](../../apps/web/src/lib/trip-texts.ts#L559) |
| `trip.error.date~2` | 已走 key | 日付を選んでください | 文字 | [trip-texts.ts:561](../../apps/web/src/lib/trip-texts.ts#L561) |
| `trip.error.time~2` | 已走 key | 乗車時刻を入力してください | 文字 | [trip-texts.ts:562](../../apps/web/src/lib/trip-texts.ts#L562) |
| `trip.error.start~2` | 已走 key | 乗車場所を選んでください | 文字 | [trip-texts.ts:563](../../apps/web/src/lib/trip-texts.ts#L563) |
| `trip.error.end~2` | 已走 key | 最終降車場所を選んでください | 文字 | [trip-texts.ts:564](../../apps/web/src/lib/trip-texts.ts#L564) |
| `trip.error.stopPlace~2` | 已走 key | この地点を選んでください | 文字 | [trip-texts.ts:565](../../apps/web/src/lib/trip-texts.ts#L565) |
| `trip.error.stay~2` | 已走 key | 滞在時間を選んでください | 文字 | [trip-texts.ts:566](../../apps/web/src/lib/trip-texts.ts#L566) |
| `trip.error.firstDayIdle~2` | 已走 key | 1 日目は車をご利用ください | 文字 | [trip-texts.ts:567](../../apps/web/src/lib/trip-texts.ts#L567) |
| `trip.error.lastDayIdle~2` | 已走 key | 最終日は車をご利用ください | 文字 | [trip-texts.ts:568](../../apps/web/src/lib/trip-texts.ts#L568) |
| `trip.error.tooManyPlaces~2` | 已走 key | 行程全体で異なる地点は最大 {max} か所です。地点を減らすか、カスタマーサポートにお問い合わせください | 文字 | [trip-texts.ts:569](../../apps/web/src/lib/trip-texts.ts#L569) |
| `trip.error.summary~2` | 已走 key | 行程に未入力の箇所があります。案内に沿って修正してください | 说明 | [trip-texts.ts:570](../../apps/web/src/lib/trip-texts.ts#L570) |
| `trip.error.invalid~2` | 已走 key | 行程の入力に誤りがあります。日付・時刻・地点をご確認ください | 提示 | [trip-texts.ts:571](../../apps/web/src/lib/trip-texts.ts#L571) |
| `trip.creating~2` | 已走 key | 行程を保存しています | 文字 | [trip-texts.ts:573](../../apps/web/src/lib/trip-texts.ts#L573) |
| `trip.quoting~2` | 已走 key | 行程全体でお見積もりしています。地点が多いと少し時間がかかります | 文字 | [trip-texts.ts:574](../../apps/web/src/lib/trip-texts.ts#L574) |
| `trip.resultSection~2` | 已走 key | 見積もり結果 | 文字 | [trip-texts.ts:575](../../apps/web/src/lib/trip-texts.ts#L575) |
| `trip.total~2` | 已走 key | 合計 | 文字 | [trip-texts.ts:576](../../apps/web/src/lib/trip-texts.ts#L576) |
| `trip.vehicleGroup~2` | 已走 key | 車種：{name} | 文字 | [trip-texts.ts:577](../../apps/web/src/lib/trip-texts.ts#L577) |
| `trip.expired~2` | 已走 key | 見積もりの有効期限が切れました。もう一度お見積もりしてください | 文字 | [trip-texts.ts:578](../../apps/web/src/lib/trip-texts.ts#L578) |
| `trip.requote~2` | 已走 key | 再見積もり | 文字 | [trip-texts.ts:579](../../apps/web/src/lib/trip-texts.ts#L579) |
| `trip.degraded~2` | 已走 key | 行程が長いため、後半の日は終日利用としてお見積もりし、分けての比較はしていません | 文字 | [trip-texts.ts:580](../../apps/web/src/lib/trip-texts.ts#L580) |
| `trip.unquotedTitle~2` | 已走 key | お見積もりできなかったプラン | 标题 | [trip-texts.ts:581](../../apps/web/src/lib/trip-texts.ts#L581) |
| `trip.unquotedDay~2` | 已走 key | {plan}（{n} 日目）： | 文字 | [trip-texts.ts:582](../../apps/web/src/lib/trip-texts.ts#L582) |
| `trip.unquotedWhole~2` | 已走 key | {plan}： | 文字 | [trip-texts.ts:583](../../apps/web/src/lib/trip-texts.ts#L583) |
| `trip.notQuoted~2` | 已走 key | この行程はまだお見積もりしていません | 文字 | [trip-texts.ts:584](../../apps/web/src/lib/trip-texts.ts#L584) |
| `trip.manual.hint~2` | 已走 key | ご入力の行程をもとに、スタッフがお見積もりします | 说明 | [trip-texts.ts:585](../../apps/web/src/lib/trip-texts.ts#L585) |
| `trip.editTrip~2` | 已走 key | 行程を修正 | 文字 | [trip-texts.ts:586](../../apps/web/src/lib/trip-texts.ts#L586) |
| `trip.dayList~2` | 已走 key | 日ごとの行程 | 文字 | [trip-texts.ts:587](../../apps/web/src/lib/trip-texts.ts#L587) |
| `trip.announce.plans~2` | 已走 key | お見積もりが出ました。全 {n} プランです | 文字 | [trip-texts.ts:588](../../apps/web/src/lib/trip-texts.ts#L588) |
| `trip.announce.none~2` | 已走 key | 今回はお見積もりできるプランがありませんでした | 文字 | [trip-texts.ts:589](../../apps/web/src/lib/trip-texts.ts#L589) |
| `trip.dayHeading~2` | 已走 key | {n} 日目 · {date} | 标题 | [trip-texts.ts:590](../../apps/web/src/lib/trip-texts.ts#L590) |
| `trip.segment.airport_pickup~2` | 已走 key | 空港お迎え | 文字 | [trip-texts.ts:591](../../apps/web/src/lib/trip-texts.ts#L591) |
| `trip.segment.airport_dropoff~2` | 已走 key | 空港お送り | 文字 | [trip-texts.ts:592](../../apps/web/src/lib/trip-texts.ts#L592) |
| `trip.segment.p2p~2` | 已走 key | 地点間送迎 | 文字 | [trip-texts.ts:593](../../apps/web/src/lib/trip-texts.ts#L593) |
| `trip.segment.charter~2` | 已走 key | 貸切 | 文字 | [trip-texts.ts:594](../../apps/web/src/lib/trip-texts.ts#L594) |
| `trip.segment.charterHours~2` | 已走 key | 貸切 {hours} 時間 | 文字 | [trip-texts.ts:595](../../apps/web/src/lib/trip-texts.ts#L595) |
| `trip.segment.idle_day~2` | 已走 key | 車の利用なし（車とドライバーは現地で待機） | 文字 | [trip-texts.ts:596](../../apps/web/src/lib/trip-texts.ts#L596) |
| `trip.segmentTime~2` | 已走 key | {start}–{end} | 文字 | [trip-texts.ts:597](../../apps/web/src/lib/trip-texts.ts#L597) |
| `trip.otherVehicle~2` | 已走 key | この日は別の車になります | 文字 | [trip-texts.ts:598](../../apps/web/src/lib/trip-texts.ts#L598) |
| `trip.planFees~2` | 已走 key | その他の料金 | 文字 | [trip-texts.ts:599](../../apps/web/src/lib/trip-texts.ts#L599) |
| `trip.warning.SECOND_DRIVER~2` | 已走 key | {n} 日目は利用時間が長いため、2 人目のドライバーを追加しました | 文字 | [trip-texts.ts:600](../../apps/web/src/lib/trip-texts.ts#L600) |
| `trip.warning.SECOND_DRIVERWhole~2` | 已走 key | 利用時間が長いため、2 人目のドライバーを追加しました | 文字 | [trip-texts.ts:601](../../apps/web/src/lib/trip-texts.ts#L601) |
| `trip.warning.SEGMENT_OTHER_VEHICLE~2` | 已走 key | {n} 日目は別の車になります | 文字 | [trip-texts.ts:602](../../apps/web/src/lib/trip-texts.ts#L602) |
| `trip.warning.SEGMENT_OTHER_VEHICLEWhole~2` | 已走 key | 一部の日は別の車になります | 文字 | [trip-texts.ts:603](../../apps/web/src/lib/trip-texts.ts#L603) |
| `trip.warning.WORK_HOURS_HARD_LIMIT~2` | 已走 key | {n} 日目は利用時間が上限に近づいています | 文字 | [trip-texts.ts:604](../../apps/web/src/lib/trip-texts.ts#L604) |
| `trip.warning.WORK_HOURS_HARD_LIMITWhole~2` | 已走 key | 利用時間が上限に近づいています | 文字 | [trip-texts.ts:605](../../apps/web/src/lib/trip-texts.ts#L605) |
| `trip.compare~2` | 已走 key | 2 つのプランの比較 | 文字 | [trip-texts.ts:606](../../apps/web/src/lib/trip-texts.ts#L606) |
| `trip.manual.cardHint~2` | 已走 key | メールアドレスか WhatsApp をご入力ください。スタッフが行程全体をもとにお見積もりします。行程を入力し直す必要はありません | 说明 | [trip-texts.ts:607](../../apps/web/src/lib/trip-texts.ts#L607) |
| `trip.manual.noTrip~2` | 已走 key | 1 日目の行程が不完全なため、スタッフに見積もりを依頼できません。戻って行程を修正してください | 文字 | [trip-texts.ts:608](../../apps/web/src/lib/trip-texts.ts#L608) |
| `trip.manual.unnamedPlace~2` | 已走 key | 地図上で選んだ位置 | 文字 | [trip-texts.ts:609](../../apps/web/src/lib/trip-texts.ts#L609) |
| `trip.dayListOf~2` | 已走 key | {plan}：日ごとの行程 | 文字 | [trip-texts.ts:610](../../apps/web/src/lib/trip-texts.ts#L610) |
| `trip.failureLine~2` | 已走 key | {title}：{text} | 提示 | [trip-texts.ts:611](../../apps/web/src/lib/trip-texts.ts#L611) |
| `trip.manual.failedDescription~2` | 已走 key | {reason}{hint} | 说明 | [trip-texts.ts:612](../../apps/web/src/lib/trip-texts.ts#L612) |
| `trip.monthDay~2` | 已走 key | {month}月{day}日 | 文字 | [trip-texts.ts:613](../../apps/web/src/lib/trip-texts.ts#L613) |
| `trip.listSeparator~2` | 已走 key | 、 | 文字 | [trip-texts.ts:614](../../apps/web/src/lib/trip-texts.ts#L614) |
| `trip.failure.tooComplex~2` | 已走 key | この行程は複雑なため、現在オンラインでお見積もりできません。 | 文字 | [trip-texts.ts:616](../../apps/web/src/lib/trip-texts.ts#L616) |
| `trip.failure.notFound~2` | 已走 key | この行程は有効期限が切れたか、存在しません。もう一度入力してください。 | 文字 | [trip-texts.ts:617](../../apps/web/src/lib/trip-texts.ts#L617) |
| `trip.failure.rateLimited~2` | 已走 key | 操作が多すぎます。しばらくしてからもう一度お試しください。 | 文字 | [trip-texts.ts:618](../../apps/web/src/lib/trip-texts.ts#L618) |
| `trip.failure.rateLimitedSeconds~2` | 已走 key | 操作が多すぎます。{n} 秒後にもう一度お試しください。 | 文字 | [trip-texts.ts:619](../../apps/web/src/lib/trip-texts.ts#L619) |
| `trip.failure.rateLimitedMinutes~2` | 已走 key | 操作が多すぎます。{n} 分後にもう一度お試しください。 | 文字 | [trip-texts.ts:620](../../apps/web/src/lib/trip-texts.ts#L620) |
| `trip.failure.quote~2` | 已走 key | 料金を取得できませんでした。もう一度お試しください | 文字 | [trip-texts.ts:621](../../apps/web/src/lib/trip-texts.ts#L621) |
| `trip.failure.create~2` | 已走 key | 行程を保存できませんでした。もう一度お試しください | 文字 | [trip-texts.ts:622](../../apps/web/src/lib/trip-texts.ts#L622) |
| `trip.failure.read~2` | 已走 key | 行程を読み込めませんでした。もう一度お試しください | 文字 | [trip-texts.ts:623](../../apps/web/src/lib/trip-texts.ts#L623) |
| `trip.action.create~2` | 已走 key | 行程の保存 | 文字 | [trip-texts.ts:624](../../apps/web/src/lib/trip-texts.ts#L624) |
| `trip.action.quote~2` | 已走 key | お見積もり | 文字 | [trip-texts.ts:625](../../apps/web/src/lib/trip-texts.ts#L625) |
| `trip.action.read~2` | 已走 key | 行程の読み込み | 文字 | [trip-texts.ts:626](../../apps/web/src/lib/trip-texts.ts#L626) |
| `trip.action.cities~2` | 已走 key | 都市の読み込み | 文字 | [trip-texts.ts:627](../../apps/web/src/lib/trip-texts.ts#L627) |
| `trip.action.book~2` | 已走 key | 予約画面の表示 | 文字 | [trip-texts.ts:628](../../apps/web/src/lib/trip-texts.ts#L628) |
| `trip.book.hint~2` | 已走 key | 続けて乗客情報を入力し、オンラインでお支払いください | 说明 | [trip-texts.ts:630](../../apps/web/src/lib/trip-texts.ts#L630) |
| `trip.book.busy~2` | 已走 key | 予約の準備をしています | 文字 | [trip-texts.ts:631](../../apps/web/src/lib/trip-texts.ts#L631) |
| `trip.book.failed~2` | 已走 key | 予約画面を開けませんでした | 提示 | [trip-texts.ts:632](../../apps/web/src/lib/trip-texts.ts#L632) |
| `trip.book.priceChanged~2` | 已走 key | 料金が変わりました。もう一度お見積もりしてください | 文字 | [trip-texts.ts:633](../../apps/web/src/lib/trip-texts.ts#L633) |
| `trip.book.priceChangedManual~2` | 已走 key | 料金が変わりました。もう一度お見積もりしてください。スタッフに見積もりを依頼して、このプランを確認してもらうこともできます | 文字 | [trip-texts.ts:634](../../apps/web/src/lib/trip-texts.ts#L634) |
| `trip.book.planGone~2` | 已走 key | このプランは更新されました。もう一度お見積もりしてください | 文字 | [trip-texts.ts:635](../../apps/web/src/lib/trip-texts.ts#L635) |
| `trip.book.notSingle~2` | 已走 key | このプランはオンラインで直接ご予約いただけません。お申し込みいただくと、スタッフが確認します | 文字 | [trip-texts.ts:636](../../apps/web/src/lib/trip-texts.ts#L636) |
| `trip.bookManual.hint~2` | 已走 key | メールアドレスか WhatsApp をご入力ください。スタッフがこのプランを確認し、料金とご予約についてご連絡します | 说明 | [trip-texts.ts:637](../../apps/web/src/lib/trip-texts.ts#L637) |
| `trip.reason.NO_OFFER~2` | 已走 key | 利用できる車がありません | 文字 | [trip-texts.ts:639](../../apps/web/src/lib/trip-texts.ts#L639) |
| `trip.reason.NO_PRODUCT~2` | 已走 key | この地域は現在オンラインでお見積もりできません | 文字 | [trip-texts.ts:640](../../apps/web/src/lib/trip-texts.ts#L640) |
| `trip.reason.OUT_OF_SERVICE_AREA~2` | 已走 key | サービスエリア外の地点があります | 文字 | [trip-texts.ts:641](../../apps/web/src/lib/trip-texts.ts#L641) |
| `trip.reason.ROUTE_UNAVAILABLE~2` | 已走 key | 現在ルートを計算できません | 文字 | [trip-texts.ts:642](../../apps/web/src/lib/trip-texts.ts#L642) |
| `trip.reason.ONE_CAR_NOT_AVAILABLE~2` | 已走 key | 全日程を 1 台で担当できる車がありません | 文字 | [trip-texts.ts:643](../../apps/web/src/lib/trip-texts.ts#L643) |
| `trip.reason.CROSS_CITY_ONE_CAR~2` | 已走 key | 行程が複数の都市にまたがるため、現在 1 台の車で全行程を回ることはできません | 文字 | [trip-texts.ts:644](../../apps/web/src/lib/trip-texts.ts#L644) |
| `trip.reason.WORK_HOURS_EXCEEDED~2` | 已走 key | 利用時間が長すぎて、ドライバーの勤務時間が足りません | 文字 | [trip-texts.ts:645](../../apps/web/src/lib/trip-texts.ts#L645) |
| `trip.reason.WORK_HOURS_HARD_LIMIT~2` | 已走 key | 利用時間が長すぎます。2 日に分けるか、地点を減らしてください | 文字 | [trip-texts.ts:646](../../apps/web/src/lib/trip-texts.ts#L646) |
| `trip.reason.SECOND_DRIVER_PRICE_UNAVAILABLE~2` | 已走 key | 2 人目のドライバーが必要なため、現在オンラインでお見積もりできません | 文字 | [trip-texts.ts:647](../../apps/web/src/lib/trip-texts.ts#L647) |
| `trip.reason.LODGING_PRICE_UNAVAILABLE~2` | 已走 key | ドライバーの宿泊費は現在オンラインでお見積もりできません | 文字 | [trip-texts.ts:648](../../apps/web/src/lib/trip-texts.ts#L648) |
| `trip.reason.IDLE_DAY_PRICE_UNAVAILABLE~2` | 已走 key | 車を利用しない日の待機料金は現在オンラインでお見積もりできません | 文字 | [trip-texts.ts:649](../../apps/web/src/lib/trip-texts.ts#L649) |
| `trip.reason.FEE_PRICE_UNAVAILABLE~2` | 已走 key | 一部の料金は現在オンラインでお見積もりできません | 文字 | [trip-texts.ts:650](../../apps/web/src/lib/trip-texts.ts#L650) |
| `trip.reason.ITINERARY_TOO_LONG~2` | 已走 key | 行程が長すぎます | 文字 | [trip-texts.ts:651](../../apps/web/src/lib/trip-texts.ts#L651) |
| `trip.reason.LEAD_TIME_TOO_SHORT~2` | 已走 key | ご利用時刻が近すぎて手配が間に合いません | 说明 | [trip-texts.ts:652](../../apps/web/src/lib/trip-texts.ts#L652) |
| `trip.reason.SOLD_OUT~2` | 已走 key | 予約がいっぱいです | 文字 | [trip-texts.ts:653](../../apps/web/src/lib/trip-texts.ts#L653) |
| `trip.reason.CAPACITY_EXCEEDED~2` | 已走 key | 人数または荷物が、選べる車種の定員・積載量を超えています | 文字 | [trip-texts.ts:654](../../apps/web/src/lib/trip-texts.ts#L654) |
| `trip.reason.SERVICE_TIME_PASSED~2` | 已走 key | ご利用時刻を過ぎています | 文字 | [trip-texts.ts:655](../../apps/web/src/lib/trip-texts.ts#L655) |
| `trip.reason.OUTSIDE_SERVICE_TIME~2` | 已走 key | ご利用時刻がサービス時間外です | 文字 | [trip-texts.ts:656](../../apps/web/src/lib/trip-texts.ts#L656) |
| `trip.reason.WAYPOINT_NOT_PRICED~2` | 已走 key | 経由する地点の中に、現在オンラインでお見積もりできない場所があります | 文字 | [trip-texts.ts:657](../../apps/web/src/lib/trip-texts.ts#L657) |
| `trip.reason.ADDON_NOT_OFFERED~2` | 已走 key | 選んだオプションは現在ご提供できません | 文字 | [trip-texts.ts:658](../../apps/web/src/lib/trip-texts.ts#L658) |
| `trip.reason.other~2` | 已走 key | 現在条件に合う車がありません | 文字 | [trip-texts.ts:659](../../apps/web/src/lib/trip-texts.ts#L659) |
| `trip.title~3` | 已走 key | Multi-day trip quote | 标题 | [trip-texts.ts:663](../../apps/web/src/lib/trip-texts.ts#L663) |
| `trip.day~3` | 已走 key | Day {n} | 文字 | [trip-texts.ts:664](../../apps/web/src/lib/trip-texts.ts#L664) |
| `trip.addDay~3` | 已走 key | Add a day | 文字 | [trip-texts.ts:665](../../apps/web/src/lib/trip-texts.ts#L665) |
| `trip.addStop~3` | 已走 key | Add a place | 文字 | [trip-texts.ts:666](../../apps/web/src/lib/trip-texts.ts#L666) |
| `trip.quote~3` | 已走 key | Get a quote | 文字 | [trip-texts.ts:667](../../apps/web/src/lib/trip-texts.ts#L667) |
| `trip.plan.one_car~3` | 已走 key | One car for the whole trip | 文字 | [trip-texts.ts:668](../../apps/web/src/lib/trip-texts.ts#L668) |
| `trip.plan.daily_best~3` | 已走 key | Best-value car each day | 文字 | [trip-texts.ts:669](../../apps/web/src/lib/trip-texts.ts#L669) |
| `trip.recommended~3` | 已走 key | Recommended | 文字 | [trip-texts.ts:670](../../apps/web/src/lib/trip-texts.ts#L670) |
| `trip.unquoted~3` | 已走 key | This plan can't be quoted right now: {reason} | 文字 | [trip-texts.ts:671](../../apps/web/src/lib/trip-texts.ts#L671) |
| `trip.manual.title~3` | 已走 key | This trip needs a quote from our team | 标题 | [trip-texts.ts:672](../../apps/web/src/lib/trip-texts.ts#L672) |
| `trip.manual.cta~3` | 已走 key | Ask our team for a quote | 文字 | [trip-texts.ts:673](../../apps/web/src/lib/trip-texts.ts#L673) |
| `trip.book~3` | 已走 key | Book this plan | 文字 | [trip-texts.ts:674](../../apps/web/src/lib/trip-texts.ts#L674) |
| `trip.bookManual~3` | 已走 key | Request booking (our team confirms) | 文字 | [trip-texts.ts:675](../../apps/web/src/lib/trip-texts.ts#L675) |
| `trip.ai.title~3` | 已走 key | Describe your trip in one sentence | 标题 | [trip-texts.ts:676](../../apps/web/src/lib/trip-texts.ts#L676) |
| `trip.ai.placeholder~3` | 已走 key | e.g. Pick up at Narita Airport on Nov 25, visit Senso-ji, then go to our hotel in Shinjuku. Day 2: 8-hour charter to Nikko. Day 3: drop-off at Haneda Airport. 4 people, 6 bags | 输入框占位 | [trip-texts.ts:677](../../apps/web/src/lib/trip-texts.ts#L677) |
| `trip.ai.submit~3` | 已走 key | Fill it in for me | 按钮 | [trip-texts.ts:678](../../apps/web/src/lib/trip-texts.ts#L678) |
| `trip.ai.working~3` | 已走 key | Working on it… | 文字 | [trip-texts.ts:679](../../apps/web/src/lib/trip-texts.ts#L679) |
| `trip.ai.note~3` | 已走 key | Organized by AI; prices are calculated by our system using set rules. Please don't enter personal details such as your name or phone number | 说明 | [trip-texts.ts:680](../../apps/web/src/lib/trip-texts.ts#L680) |
| `trip.ai.replaceConfirm~3` | 已走 key | Replace what you've entered with the AI result? | 按钮 | [trip-texts.ts:681](../../apps/web/src/lib/trip-texts.ts#L681) |
| `trip.ai.summary~3` | 已走 key | We've filled in a {days}-day trip from your description. Please complete or check the fields highlighted in yellow, then tap "Get a quote" | 说明 | [trip-texts.ts:682](../../apps/web/src/lib/trip-texts.ts#L682) |
| `trip.ai.filled~3` | 已走 key | Filled by AI, editable | 文字 | [trip-texts.ts:683](../../apps/web/src/lib/trip-texts.ts#L683) |
| `trip.ai.missing~3` | 已走 key | Please fill in | 文字 | [trip-texts.ts:684](../../apps/web/src/lib/trip-texts.ts#L684) |
| `trip.ai.pickOne~3` | 已走 key | We found several places. Please choose one | 文字 | [trip-texts.ts:685](../../apps/web/src/lib/trip-texts.ts#L685) |
| `trip.ai.notFound~3` | 已走 key | We couldn't find "{name}". Please search again | 文字 | [trip-texts.ts:686](../../apps/web/src/lib/trip-texts.ts#L686) |
| `trip.ai.vague~3` | 已走 key | There are several places called "{name}". Please search and choose the exact one | 文字 | [trip-texts.ts:687](../../apps/web/src/lib/trip-texts.ts#L687) |
| `trip.ai.unused.FLIGHT_NUMBER~3` | 已走 key | Flight number {value}: trip quotes don't use flight numbers. You can add it in the notes when you order | 文字 | [trip-texts.ts:688](../../apps/web/src/lib/trip-texts.ts#L688) |
| `trip.ai.unused.CHARTER_HOURS~3` | 已走 key | Your "{value}-hour charter": we pick the package automatically from the actual route, and you'll see it in the quote | 文字 | [trip-texts.ts:689](../../apps/web/src/lib/trip-texts.ts#L689) |
| `trip.ai.outOfScope~3` | 已走 key | Part of your trip can't be quoted right now ({what}). You can ask our team for a quote | 文字 | [trip-texts.ts:690](../../apps/web/src/lib/trip-texts.ts#L690) |
| `trip.ai.failed~3` | 已走 key | We can't fill this in automatically right now. Please fill in the form below | 提示 | [trip-texts.ts:691](../../apps/web/src/lib/trip-texts.ts#L691) |
| `trip.ai.dailyLimit~3` | 已走 key | Today's limit for automatic filling has been reached. Please fill in the form yourself | 文字 | [trip-texts.ts:692](../../apps/web/src/lib/trip-texts.ts#L692) |
| `trip.ai.notATrip~3` | 已走 key | We couldn't recognize a trip. Please include dates and places, or fill in the form below | 文字 | [trip-texts.ts:693](../../apps/web/src/lib/trip-texts.ts#L693) |
| `trip.ai.tooLong~3` | 已走 key | This trip is long. Please quote it in parts or ask our team for a quote | 文字 | [trip-texts.ts:694](../../apps/web/src/lib/trip-texts.ts#L694) |
| `trip.ai.label~3` | 已走 key | Trip description | 名称 | [trip-texts.ts:695](../../apps/web/src/lib/trip-texts.ts#L695) |
| `trip.ai.count~3` | 已走 key | {n} / {max} characters | 文字 | [trip-texts.ts:696](../../apps/web/src/lib/trip-texts.ts#L696) |
| `trip.ai.tooManyChars~3` | 已走 key | Please keep it to {max} characters or fewer | 文字 | [trip-texts.ts:697](../../apps/web/src/lib/trip-texts.ts#L697) |
| `trip.ai.empty~3` | 已走 key | Please describe your trip first | 空状态 | [trip-texts.ts:698](../../apps/web/src/lib/trip-texts.ts#L698) |
| `trip.ai.replace~3` | 已走 key | Replace | 文字 | [trip-texts.ts:699](../../apps/web/src/lib/trip-texts.ts#L699) |
| `trip.ai.cancel~3` | 已走 key | Cancel | 按钮 | [trip-texts.ts:700](../../apps/web/src/lib/trip-texts.ts#L700) |
| `trip.ai.rateLimited~3` | 已走 key | Please try again later | 文字 | [trip-texts.ts:701](../../apps/web/src/lib/trip-texts.ts#L701) |
| `trip.ai.rateLimitedSeconds~3` | 已走 key | Please try again in {n} seconds | 文字 | [trip-texts.ts:702](../../apps/web/src/lib/trip-texts.ts#L702) |
| `trip.ai.rateLimitedMinutes~3` | 已走 key | Please try again in {n} minutes | 文字 | [trip-texts.ts:703](../../apps/web/src/lib/trip-texts.ts#L703) |
| `trip.ai.summaryMissing~3` | 已走 key | Please fill in | 说明 | [trip-texts.ts:704](../../apps/web/src/lib/trip-texts.ts#L704) |
| `trip.ai.summaryConfirm~3` | 已走 key | Please check | 按钮 | [trip-texts.ts:705](../../apps/web/src/lib/trip-texts.ts#L705) |
| `trip.ai.summaryUnused~3` | 已走 key | Information not used | 说明 | [trip-texts.ts:706](../../apps/web/src/lib/trip-texts.ts#L706) |
| `trip.ai.summaryOutOfScope~3` | 已走 key | Not covered by the quote | 说明 | [trip-texts.ts:707](../../apps/web/src/lib/trip-texts.ts#L707) |
| `trip.ai.field.date~3` | 已走 key | Date of day 1 | 文字 | [trip-texts.ts:708](../../apps/web/src/lib/trip-texts.ts#L708) |
| `trip.ai.field.passengers~3` | 已走 key | Number of passengers (set to {n} for now) | 文字 | [trip-texts.ts:709](../../apps/web/src/lib/trip-texts.ts#L709) |
| `trip.ai.field.luggage~3` | 已走 key | Number of bags (set to {n} for now) | 文字 | [trip-texts.ts:710](../../apps/web/src/lib/trip-texts.ts#L710) |
| `trip.ai.field.time~3` | 已走 key | Pickup time on day {n} | 文字 | [trip-texts.ts:711](../../apps/web/src/lib/trip-texts.ts#L711) |
| `trip.ai.field.start~3` | 已走 key | Pickup location on day {n} | 文字 | [trip-texts.ts:712](../../apps/web/src/lib/trip-texts.ts#L712) |
| `trip.ai.field.stop~3` | 已走 key | Stop {m} on day {n} | 文字 | [trip-texts.ts:713](../../apps/web/src/lib/trip-texts.ts#L713) |
| `trip.ai.field.end~3` | 已走 key | Final drop-off location on day {n} | 文字 | [trip-texts.ts:714](../../apps/web/src/lib/trip-texts.ts#L714) |
| `trip.ai.field.stay~3` | 已走 key | Time at stop {m} on day {n} | 文字 | [trip-texts.ts:715](../../apps/web/src/lib/trip-texts.ts#L715) |
| `trip.ai.field.other~3` | 已走 key | The highlighted fields | 文字 | [trip-texts.ts:716](../../apps/web/src/lib/trip-texts.ts#L716) |
| `trip.ai.assume.DATE_FROM_RELATIVE~3` | 已走 key | Day 1 is set to {value} | 文字 | [trip-texts.ts:717](../../apps/web/src/lib/trip-texts.ts#L717) |
| `trip.ai.assume.DATE_YEAR_INFERRED~3` | 已走 key | Day 1 is set to {value} (no year given, so we used the nearest upcoming date) | 文字 | [trip-texts.ts:718](../../apps/web/src/lib/trip-texts.ts#L718) |
| `trip.ai.assume.stay~3` | 已走 key | No option matches the time at stop {m} on day {n}. Please choose one yourself | 文字 | [trip-texts.ts:719](../../apps/web/src/lib/trip-texts.ts#L719) |
| `trip.ai.assume.other~3` | 已走 key | Estimated: {field} | 文字 | [trip-texts.ts:720](../../apps/web/src/lib/trip-texts.ts#L720) |
| `trip.ai.assume.STAY_DEFAULT~3` | 已走 key | Places without a stated stay are set to {value} for now (you can change this) | 文字 | [trip-texts.ts:721](../../apps/web/src/lib/trip-texts.ts#L721) |
| `trip.ai.assume.STAY_DEFAULT_MIXED~3` | 已走 key | Places without a stated stay are set to typical durations for now (you can change this) | 文字 | [trip-texts.ts:722](../../apps/web/src/lib/trip-texts.ts#L722) |
| `trip.ai.unused.VEHICLE_TYPE~3` | 已走 key | Vehicle type: choose it in the plan after you get a quote | 文字 | [trip-texts.ts:723](../../apps/web/src/lib/trip-texts.ts#L723) |
| `trip.ai.unused.DRIVER_LANGUAGE~3` | 已走 key | Driver language: you can add it in the notes when you order | 文字 | [trip-texts.ts:724](../../apps/web/src/lib/trip-texts.ts#L724) |
| `trip.ai.unused.CHILD_SEAT~3` | 已走 key | Child seat: choose it under Extras after you get a quote | 文字 | [trip-texts.ts:725](../../apps/web/src/lib/trip-texts.ts#L725) |
| `trip.ai.unused.OTHER_REQUEST~3` | 已走 key | Other requests: you can add them in the notes when you order | 文字 | [trip-texts.ts:726](../../apps/web/src/lib/trip-texts.ts#L726) |
| `trip.ai.unused.other~3` | 已走 key | Some details aren't used for the quote. You can add them in the notes when you order | 文字 | [trip-texts.ts:727](../../apps/web/src/lib/trip-texts.ts#L727) |
| `trip.ai.scope.BUS~3` | 已走 key | coach | 文字 | [trip-texts.ts:728](../../apps/web/src/lib/trip-texts.ts#L728) |
| `trip.ai.scope.ACCESSIBLE_VEHICLE~3` | 已走 key | accessible vehicle | 文字 | [trip-texts.ts:729](../../apps/web/src/lib/trip-texts.ts#L729) |
| `trip.ai.scope.OVERSEAS~3` | 已走 key | overseas legs | 文字 | [trip-texts.ts:730](../../apps/web/src/lib/trip-texts.ts#L730) |
| `trip.ai.scope.OTHER~3` | 已走 key | other | 文字 | [trip-texts.ts:731](../../apps/web/src/lib/trip-texts.ts#L731) |
| `trip.documentTitle~3` | 已走 key | Multi-day trip quote · MoveGlobal | 标题 | [trip-texts.ts:733](../../apps/web/src/lib/trip-texts.ts#L733) |
| `trip.intro~3` | 已走 key | Enter the pickup time and places for each day, and we'll quote the whole trip | 说明 | [trip-texts.ts:734](../../apps/web/src/lib/trip-texts.ts#L734) |
| `trip.stepsLabel~3` | 已走 key | Trip quote steps | 名称 | [trip-texts.ts:735](../../apps/web/src/lib/trip-texts.ts#L735) |
| `trip.step1~3` | 已走 key | Enter trip | 文字 | [trip-texts.ts:736](../../apps/web/src/lib/trip-texts.ts#L736) |
| `trip.step2~3` | 已走 key | Quote | 文字 | [trip-texts.ts:737](../../apps/web/src/lib/trip-texts.ts#L737) |
| `trip.stepCurrent~3` | 已走 key | Step {n}: {name} (current) | 文字 | [trip-texts.ts:738](../../apps/web/src/lib/trip-texts.ts#L738) |
| `trip.stepDone~3` | 已走 key | Step {n}: {name} (done, go back to this step) | 文字 | [trip-texts.ts:739](../../apps/web/src/lib/trip-texts.ts#L739) |
| `trip.stepTodo~3` | 已走 key | Step {n}: {name} | 文字 | [trip-texts.ts:740](../../apps/web/src/lib/trip-texts.ts#L740) |
| `trip.back~3` | 已走 key | Back | 文字 | [trip-texts.ts:741](../../apps/web/src/lib/trip-texts.ts#L741) |
| `trip.loadingPage~3` | 已走 key | Opening the trip quote page | 文字 | [trip-texts.ts:742](../../apps/web/src/lib/trip-texts.ts#L742) |
| `trip.pageFailed~3` | 已走 key | The page couldn't be opened | 提示 | [trip-texts.ts:743](../../apps/web/src/lib/trip-texts.ts#L743) |
| `trip.retry~3` | 已走 key | Try again | 文字 | [trip-texts.ts:744](../../apps/web/src/lib/trip-texts.ts#L744) |
| `trip.notOpenTitle~3` | 已走 key | Booking isn't open yet | 标题 | [trip-texts.ts:745](../../apps/web/src/lib/trip-texts.ts#L745) |
| `trip.notOpenText~3` | 已走 key | Online booking isn't open yet. Please come back later. | 文字 | [trip-texts.ts:746](../../apps/web/src/lib/trip-texts.ts#L746) |
| `trip.citiesFailed~3` | 已走 key | Couldn't load the list of cities. Please refresh and try again | 提示 | [trip-texts.ts:747](../../apps/web/src/lib/trip-texts.ts#L747) |
| `trip.noCitiesTitle~3` | 已走 key | No cities available for booking yet | 标题 | [trip-texts.ts:748](../../apps/web/src/lib/trip-texts.ts#L748) |
| `trip.noCitiesText~3` | 已走 key | There are no cities where you can book a ride online yet. Please come back later. | 文字 | [trip-texts.ts:749](../../apps/web/src/lib/trip-texts.ts#L749) |
| `trip.tripSection~3` | 已走 key | Your trip | 文字 | [trip-texts.ts:750](../../apps/web/src/lib/trip-texts.ts#L750) |
| `trip.date~3` | 已走 key | Date (local) | 文字 | [trip-texts.ts:751](../../apps/web/src/lib/trip-texts.ts#L751) |
| `trip.dateAuto~3` | 已走 key | Date: {date} (the day after the previous day) | 文字 | [trip-texts.ts:752](../../apps/web/src/lib/trip-texts.ts#L752) |
| `trip.time~3` | 已走 key | Day {n} pickup time (local) | 文字 | [trip-texts.ts:753](../../apps/web/src/lib/trip-texts.ts#L753) |
| `trip.timeHint~3` | 已走 key | Departure time from the first place of the day; times at later places are calculated from the route | 说明 | [trip-texts.ts:754](../../apps/web/src/lib/trip-texts.ts#L754) |
| `trip.idle~3` | 已走 key | No ride this day | 文字 | [trip-texts.ts:755](../../apps/web/src/lib/trip-texts.ts#L755) |
| `trip.idleHint~3` | 已走 key | The car and driver stay locally and continue the next day | 说明 | [trip-texts.ts:756](../../apps/web/src/lib/trip-texts.ts#L756) |
| `trip.start~3` | 已走 key | Day {n} pickup location | 文字 | [trip-texts.ts:757](../../apps/web/src/lib/trip-texts.ts#L757) |
| `trip.stop~3` | 已走 key | Day {n}, place {m} | 文字 | [trip-texts.ts:758](../../apps/web/src/lib/trip-texts.ts#L758) |
| `trip.end~3` | 已走 key | Day {n} final drop-off location | 文字 | [trip-texts.ts:759](../../apps/web/src/lib/trip-texts.ts#L759) |
| `trip.stay~3` | 已走 key | Day {n}, time at place {m} | 文字 | [trip-texts.ts:760](../../apps/web/src/lib/trip-texts.ts#L760) |
| `trip.stayPlaceholder~3` | 已走 key | Choose how long to stay | 文字 | [trip-texts.ts:761](../../apps/web/src/lib/trip-texts.ts#L761) |
| `trip.stayNone~3` | 已走 key | No stop (pass through) | 文字 | [trip-texts.ts:762](../../apps/web/src/lib/trip-texts.ts#L762) |
| `trip.lodging~3` | 已走 key | I'll arrange the driver's lodging tonight | 文字 | [trip-texts.ts:763](../../apps/web/src/lib/trip-texts.ts#L763) |
| `trip.lodgingHint~3` | 已走 key | Tick this if you provide the driver's lodging for the night; no driver lodging fee is charged for that night | 说明 | [trip-texts.ts:764](../../apps/web/src/lib/trip-texts.ts#L764) |
| `trip.removeDay~3` | 已走 key | Remove day {n} | 文字 | [trip-texts.ts:765](../../apps/web/src/lib/trip-texts.ts#L765) |
| `trip.removeStop~3` | 已走 key | Remove day {n}, place {m} | 文字 | [trip-texts.ts:766](../../apps/web/src/lib/trip-texts.ts#L766) |
| `trip.maxDays~3` | 已走 key | Up to {max} days. For longer trips, please contact customer support | 文字 | [trip-texts.ts:767](../../apps/web/src/lib/trip-texts.ts#L767) |
| `trip.maxStops~3` | 已走 key | You can add up to {max} places per day. For more, please contact customer support | 文字 | [trip-texts.ts:768](../../apps/web/src/lib/trip-texts.ts#L768) |
| `trip.dayRemoved~3` | 已走 key | Day {n} removed | 文字 | [trip-texts.ts:769](../../apps/web/src/lib/trip-texts.ts#L769) |
| `trip.mapTitle~3` | 已走 key | Trip map | 标题 | [trip-texts.ts:770](../../apps/web/src/lib/trip-texts.ts#L770) |
| `trip.mapAlt~3` | 已走 key | Day {n} route map: {chain} | 文字 | [trip-texts.ts:771](../../apps/web/src/lib/trip-texts.ts#L771) |
| `trip.mapFigure~3` | 已走 key | Day {n} route map | 文字 | [trip-texts.ts:772](../../apps/web/src/lib/trip-texts.ts#L772) |
| `trip.mapEmpty~3` | 已走 key | Choose places to see each day's route here | 空状态 | [trip-texts.ts:773](../../apps/web/src/lib/trip-texts.ts#L773) |
| `trip.mapAside~3` | 已走 key | Daily routes | 文字 | [trip-texts.ts:774](../../apps/web/src/lib/trip-texts.ts#L774) |
| `trip.error.date~3` | 已走 key | Please choose a date | 文字 | [trip-texts.ts:776](../../apps/web/src/lib/trip-texts.ts#L776) |
| `trip.error.time~3` | 已走 key | Please enter the pickup time | 文字 | [trip-texts.ts:777](../../apps/web/src/lib/trip-texts.ts#L777) |
| `trip.error.start~3` | 已走 key | Please choose the pickup location | 文字 | [trip-texts.ts:778](../../apps/web/src/lib/trip-texts.ts#L778) |
| `trip.error.end~3` | 已走 key | Please choose the final drop-off location | 文字 | [trip-texts.ts:779](../../apps/web/src/lib/trip-texts.ts#L779) |
| `trip.error.stopPlace~3` | 已走 key | Please choose this place | 文字 | [trip-texts.ts:780](../../apps/web/src/lib/trip-texts.ts#L780) |
| `trip.error.stay~3` | 已走 key | Please choose how long to stay | 文字 | [trip-texts.ts:781](../../apps/web/src/lib/trip-texts.ts#L781) |
| `trip.error.firstDayIdle~3` | 已走 key | The first day must include a ride | 文字 | [trip-texts.ts:782](../../apps/web/src/lib/trip-texts.ts#L782) |
| `trip.error.lastDayIdle~3` | 已走 key | The last day must include a ride | 文字 | [trip-texts.ts:783](../../apps/web/src/lib/trip-texts.ts#L783) |
| `trip.error.tooManyPlaces~3` | 已走 key | A trip can include up to {max} different places. Please remove some, or contact customer support | 文字 | [trip-texts.ts:784](../../apps/web/src/lib/trip-texts.ts#L784) |
| `trip.error.summary~3` | 已走 key | Some parts of your trip are incomplete. Please fix them as shown | 说明 | [trip-texts.ts:785](../../apps/web/src/lib/trip-texts.ts#L785) |
| `trip.error.invalid~3` | 已走 key | Something in your trip isn't right. Please check the dates, times and places | 提示 | [trip-texts.ts:786](../../apps/web/src/lib/trip-texts.ts#L786) |
| `trip.creating~3` | 已走 key | Saving your trip | 文字 | [trip-texts.ts:788](../../apps/web/src/lib/trip-texts.ts#L788) |
| `trip.quoting~3` | 已走 key | Quoting your whole trip. This can take a little longer with many places | 文字 | [trip-texts.ts:789](../../apps/web/src/lib/trip-texts.ts#L789) |
| `trip.resultSection~3` | 已走 key | Quote | 文字 | [trip-texts.ts:790](../../apps/web/src/lib/trip-texts.ts#L790) |
| `trip.total~3` | 已走 key | Total | 文字 | [trip-texts.ts:791](../../apps/web/src/lib/trip-texts.ts#L791) |
| `trip.vehicleGroup~3` | 已走 key | Vehicle: {name} | 文字 | [trip-texts.ts:792](../../apps/web/src/lib/trip-texts.ts#L792) |
| `trip.expired~3` | 已走 key | This quote has expired. Please get a new quote | 文字 | [trip-texts.ts:793](../../apps/web/src/lib/trip-texts.ts#L793) |
| `trip.requote~3` | 已走 key | Get a new quote | 文字 | [trip-texts.ts:794](../../apps/web/src/lib/trip-texts.ts#L794) |
| `trip.degraded~3` | 已走 key | Because the trip is long, the later days are quoted as full-day use without comparing alternatives | 文字 | [trip-texts.ts:795](../../apps/web/src/lib/trip-texts.ts#L795) |
| `trip.unquotedTitle~3` | 已走 key | Plans we couldn't quote | 标题 | [trip-texts.ts:796](../../apps/web/src/lib/trip-texts.ts#L796) |
| `trip.unquotedDay~3` | 已走 key | {plan} (day {n}):  | 文字 | [trip-texts.ts:797](../../apps/web/src/lib/trip-texts.ts#L797) |
| `trip.unquotedWhole~3` | 已走 key | {plan}:  | 文字 | [trip-texts.ts:798](../../apps/web/src/lib/trip-texts.ts#L798) |
| `trip.notQuoted~3` | 已走 key | This trip hasn't been quoted yet | 文字 | [trip-texts.ts:799](../../apps/web/src/lib/trip-texts.ts#L799) |
| `trip.manual.hint~3` | 已走 key | Our team will quote the trip you entered | 说明 | [trip-texts.ts:800](../../apps/web/src/lib/trip-texts.ts#L800) |
| `trip.editTrip~3` | 已走 key | Edit trip | 文字 | [trip-texts.ts:801](../../apps/web/src/lib/trip-texts.ts#L801) |
| `trip.dayList~3` | 已走 key | Daily itinerary | 文字 | [trip-texts.ts:802](../../apps/web/src/lib/trip-texts.ts#L802) |
| `trip.announce.plans~3` | 已走 key | Quote ready: {n} plans | 文字 | [trip-texts.ts:803](../../apps/web/src/lib/trip-texts.ts#L803) |
| `trip.announce.none~3` | 已走 key | No plans could be quoted this time | 文字 | [trip-texts.ts:804](../../apps/web/src/lib/trip-texts.ts#L804) |
| `trip.dayHeading~3` | 已走 key | Day {n} · {date} | 标题 | [trip-texts.ts:805](../../apps/web/src/lib/trip-texts.ts#L805) |
| `trip.segment.airport_pickup~3` | 已走 key | Airport pickup | 文字 | [trip-texts.ts:806](../../apps/web/src/lib/trip-texts.ts#L806) |
| `trip.segment.airport_dropoff~3` | 已走 key | Airport drop-off | 文字 | [trip-texts.ts:807](../../apps/web/src/lib/trip-texts.ts#L807) |
| `trip.segment.p2p~3` | 已走 key | Point-to-point | 文字 | [trip-texts.ts:808](../../apps/web/src/lib/trip-texts.ts#L808) |
| `trip.segment.charter~3` | 已走 key | Charter | 文字 | [trip-texts.ts:809](../../apps/web/src/lib/trip-texts.ts#L809) |
| `trip.segment.charterHours~3` | 已走 key | {hours}-hour charter | 文字 | [trip-texts.ts:810](../../apps/web/src/lib/trip-texts.ts#L810) |
| `trip.segment.idle_day~3` | 已走 key | No ride (car and driver stay locally) | 文字 | [trip-texts.ts:811](../../apps/web/src/lib/trip-texts.ts#L811) |
| `trip.segmentTime~3` | 已走 key | {start}–{end} | 文字 | [trip-texts.ts:812](../../apps/web/src/lib/trip-texts.ts#L812) |
| `trip.otherVehicle~3` | 已走 key | A different car on this day | 文字 | [trip-texts.ts:813](../../apps/web/src/lib/trip-texts.ts#L813) |
| `trip.planFees~3` | 已走 key | Other charges | 文字 | [trip-texts.ts:814](../../apps/web/src/lib/trip-texts.ts#L814) |
| `trip.warning.SECOND_DRIVER~3` | 已走 key | Day {n} is long, so a second driver has been added | 文字 | [trip-texts.ts:815](../../apps/web/src/lib/trip-texts.ts#L815) |
| `trip.warning.SECOND_DRIVERWhole~3` | 已走 key | The hours are long, so a second driver has been added | 文字 | [trip-texts.ts:816](../../apps/web/src/lib/trip-texts.ts#L816) |
| `trip.warning.SEGMENT_OTHER_VEHICLE~3` | 已走 key | A different car on day {n} | 文字 | [trip-texts.ts:817](../../apps/web/src/lib/trip-texts.ts#L817) |
| `trip.warning.SEGMENT_OTHER_VEHICLEWhole~3` | 已走 key | A different car on some days | 文字 | [trip-texts.ts:818](../../apps/web/src/lib/trip-texts.ts#L818) |
| `trip.warning.WORK_HOURS_HARD_LIMIT~3` | 已走 key | Day {n} is close to the maximum hours | 文字 | [trip-texts.ts:819](../../apps/web/src/lib/trip-texts.ts#L819) |
| `trip.warning.WORK_HOURS_HARD_LIMITWhole~3` | 已走 key | Close to the maximum hours | 文字 | [trip-texts.ts:820](../../apps/web/src/lib/trip-texts.ts#L820) |
| `trip.compare~3` | 已走 key | Compare the two plans | 文字 | [trip-texts.ts:821](../../apps/web/src/lib/trip-texts.ts#L821) |
| `trip.manual.cardHint~3` | 已走 key | Leave your email or WhatsApp. Our team will quote your full itinerary, so you don't need to enter the trip again | 说明 | [trip-texts.ts:822](../../apps/web/src/lib/trip-texts.ts#L822) |
| `trip.manual.noTrip~3` | 已走 key | Day 1 is incomplete, so we can't send it to our team for a quote. Please go back and edit your trip | 文字 | [trip-texts.ts:823](../../apps/web/src/lib/trip-texts.ts#L823) |
| `trip.manual.unnamedPlace~3` | 已走 key | Location picked on the map | 文字 | [trip-texts.ts:824](../../apps/web/src/lib/trip-texts.ts#L824) |
| `trip.dayListOf~3` | 已走 key | {plan}: daily itinerary | 文字 | [trip-texts.ts:825](../../apps/web/src/lib/trip-texts.ts#L825) |
| `trip.failureLine~3` | 已走 key | {title}: {text} | 提示 | [trip-texts.ts:826](../../apps/web/src/lib/trip-texts.ts#L826) |
| `trip.manual.failedDescription~3` | 已走 key | {reason} {hint} | 说明 | [trip-texts.ts:827](../../apps/web/src/lib/trip-texts.ts#L827) |
| `trip.monthDay~3` | 已走 key | {month} {day} | 文字 | [trip-texts.ts:828](../../apps/web/src/lib/trip-texts.ts#L828) |
| `trip.listSeparator~3` | 已走 key | ,  | 文字 | [trip-texts.ts:829](../../apps/web/src/lib/trip-texts.ts#L829) |
| `trip.failure.tooComplex~3` | 已走 key | This trip is too complex to quote online right now. | 文字 | [trip-texts.ts:831](../../apps/web/src/lib/trip-texts.ts#L831) |
| `trip.failure.notFound~3` | 已走 key | This trip has expired or doesn't exist. Please enter it again. | 文字 | [trip-texts.ts:832](../../apps/web/src/lib/trip-texts.ts#L832) |
| `trip.failure.rateLimited~3` | 已走 key | Too many requests. Please try again later. | 文字 | [trip-texts.ts:833](../../apps/web/src/lib/trip-texts.ts#L833) |
| `trip.failure.rateLimitedSeconds~3` | 已走 key | Too many requests. Please try again in {n} seconds. | 文字 | [trip-texts.ts:834](../../apps/web/src/lib/trip-texts.ts#L834) |
| `trip.failure.rateLimitedMinutes~3` | 已走 key | Too many requests. Please try again in {n} minutes. | 文字 | [trip-texts.ts:835](../../apps/web/src/lib/trip-texts.ts#L835) |
| `trip.failure.quote~3` | 已走 key | Couldn't get prices. Please try again | 文字 | [trip-texts.ts:836](../../apps/web/src/lib/trip-texts.ts#L836) |
| `trip.failure.create~3` | 已走 key | Couldn't save your trip. Please try again | 文字 | [trip-texts.ts:837](../../apps/web/src/lib/trip-texts.ts#L837) |
| `trip.failure.read~3` | 已走 key | Couldn't load your trip. Please try again | 文字 | [trip-texts.ts:838](../../apps/web/src/lib/trip-texts.ts#L838) |
| `trip.action.create~3` | 已走 key | save the trip | 文字 | [trip-texts.ts:839](../../apps/web/src/lib/trip-texts.ts#L839) |
| `trip.action.quote~3` | 已走 key | get a quote | 文字 | [trip-texts.ts:840](../../apps/web/src/lib/trip-texts.ts#L840) |
| `trip.action.read~3` | 已走 key | load the trip | 文字 | [trip-texts.ts:841](../../apps/web/src/lib/trip-texts.ts#L841) |
| `trip.action.cities~3` | 已走 key | load cities | 文字 | [trip-texts.ts:842](../../apps/web/src/lib/trip-texts.ts#L842) |
| `trip.action.book~3` | 已走 key | open booking | 文字 | [trip-texts.ts:843](../../apps/web/src/lib/trip-texts.ts#L843) |
| `trip.book.hint~3` | 已走 key | Next, enter passenger details and pay online | 说明 | [trip-texts.ts:845](../../apps/web/src/lib/trip-texts.ts#L845) |
| `trip.book.busy~3` | 已走 key | Preparing your booking | 文字 | [trip-texts.ts:846](../../apps/web/src/lib/trip-texts.ts#L846) |
| `trip.book.failed~3` | 已走 key | Couldn't open booking | 提示 | [trip-texts.ts:847](../../apps/web/src/lib/trip-texts.ts#L847) |
| `trip.book.priceChanged~3` | 已走 key | The price has changed. Please get a new quote | 文字 | [trip-texts.ts:848](../../apps/web/src/lib/trip-texts.ts#L848) |
| `trip.book.priceChangedManual~3` | 已走 key | The price has changed. Please get a new quote, or ask our team to check this plan and quote it | 文字 | [trip-texts.ts:849](../../apps/web/src/lib/trip-texts.ts#L849) |
| `trip.book.planGone~3` | 已走 key | This plan has been updated. Please get a new quote | 文字 | [trip-texts.ts:850](../../apps/web/src/lib/trip-texts.ts#L850) |
| `trip.book.notSingle~3` | 已走 key | This plan can't be ordered online directly. Please request a booking and our team will confirm it | 文字 | [trip-texts.ts:851](../../apps/web/src/lib/trip-texts.ts#L851) |
| `trip.bookManual.hint~3` | 已走 key | Leave your email or WhatsApp. Our team will check this plan and contact you to confirm the price and booking | 说明 | [trip-texts.ts:852](../../apps/web/src/lib/trip-texts.ts#L852) |
| `trip.reason.NO_OFFER~3` | 已走 key | no car available | 文字 | [trip-texts.ts:854](../../apps/web/src/lib/trip-texts.ts#L854) |
| `trip.reason.NO_PRODUCT~3` | 已走 key | no online quotes here yet | 文字 | [trip-texts.ts:855](../../apps/web/src/lib/trip-texts.ts#L855) |
| `trip.reason.OUT_OF_SERVICE_AREA~3` | 已走 key | some places are outside the service area | 文字 | [trip-texts.ts:856](../../apps/web/src/lib/trip-texts.ts#L856) |
| `trip.reason.ROUTE_UNAVAILABLE~3` | 已走 key | the route can't be calculated right now | 文字 | [trip-texts.ts:857](../../apps/web/src/lib/trip-texts.ts#L857) |
| `trip.reason.ONE_CAR_NOT_AVAILABLE~3` | 已走 key | no single car is available for all days | 文字 | [trip-texts.ts:858](../../apps/web/src/lib/trip-texts.ts#L858) |
| `trip.reason.CROSS_CITY_ONE_CAR~3` | 已走 key | the trip spans several cities, so one car can't cover it for now | 文字 | [trip-texts.ts:859](../../apps/web/src/lib/trip-texts.ts#L859) |
| `trip.reason.WORK_HOURS_EXCEEDED~3` | 已走 key | the hours are too long for the driver's working time | 文字 | [trip-texts.ts:860](../../apps/web/src/lib/trip-texts.ts#L860) |
| `trip.reason.WORK_HOURS_HARD_LIMIT~3` | 已走 key | the hours are too long; please split it into two days or remove some places | 文字 | [trip-texts.ts:861](../../apps/web/src/lib/trip-texts.ts#L861) |
| `trip.reason.SECOND_DRIVER_PRICE_UNAVAILABLE~3` | 已走 key | a second driver is needed, which can't be quoted online right now | 文字 | [trip-texts.ts:862](../../apps/web/src/lib/trip-texts.ts#L862) |
| `trip.reason.LODGING_PRICE_UNAVAILABLE~3` | 已走 key | the driver's lodging fee can't be quoted online right now | 文字 | [trip-texts.ts:863](../../apps/web/src/lib/trip-texts.ts#L863) |
| `trip.reason.IDLE_DAY_PRICE_UNAVAILABLE~3` | 已走 key | the standby fee for days without a ride can't be quoted online right now | 文字 | [trip-texts.ts:864](../../apps/web/src/lib/trip-texts.ts#L864) |
| `trip.reason.FEE_PRICE_UNAVAILABLE~3` | 已走 key | some charges can't be quoted online right now | 文字 | [trip-texts.ts:865](../../apps/web/src/lib/trip-texts.ts#L865) |
| `trip.reason.ITINERARY_TOO_LONG~3` | 已走 key | the trip is too long | 文字 | [trip-texts.ts:866](../../apps/web/src/lib/trip-texts.ts#L866) |
| `trip.reason.LEAD_TIME_TOO_SHORT~3` | 已走 key | the ride is too soon to arrange | 说明 | [trip-texts.ts:867](../../apps/web/src/lib/trip-texts.ts#L867) |
| `trip.reason.SOLD_OUT~3` | 已走 key | fully booked | 文字 | [trip-texts.ts:868](../../apps/web/src/lib/trip-texts.ts#L868) |
| `trip.reason.CAPACITY_EXCEEDED~3` | 已走 key | too many passengers or bags for the available vehicles | 文字 | [trip-texts.ts:869](../../apps/web/src/lib/trip-texts.ts#L869) |
| `trip.reason.SERVICE_TIME_PASSED~3` | 已走 key | the ride time has already passed | 文字 | [trip-texts.ts:870](../../apps/web/src/lib/trip-texts.ts#L870) |
| `trip.reason.OUTSIDE_SERVICE_TIME~3` | 已走 key | the ride time is outside service hours | 文字 | [trip-texts.ts:871](../../apps/web/src/lib/trip-texts.ts#L871) |
| `trip.reason.WAYPOINT_NOT_PRICED~3` | 已走 key | some places on the route can't be quoted online right now | 文字 | [trip-texts.ts:872](../../apps/web/src/lib/trip-texts.ts#L872) |
| `trip.reason.ADDON_NOT_OFFERED~3` | 已走 key | the selected extras aren't available right now | 文字 | [trip-texts.ts:873](../../apps/web/src/lib/trip-texts.ts#L873) |
| `trip.reason.other~3` | 已走 key | no suitable car right now | 文字 | [trip-texts.ts:874](../../apps/web/src/lib/trip-texts.ts#L874) |

## 多个页面共用：官网报不出价时的「留下联系方式、人工报价」和「通过 What…（ManualQuote.tsx）

用在：官网（客人预订） · 多日行程报价页（/book/trip）；官网（客人预订） · 预订页（/book）

文件：`apps/web/src/pages/book/ManualQuote.tsx`

| key | 状态 | 中文 | 类型 | 位置 |
| --- | --- | --- | --- | --- |
| `ManualQuote.cb84395a` | 写死 | WhatsApp | 名称 | [ManualQuote.tsx:126](../../apps/web/src/pages/book/ManualQuote.tsx#L126) |

## 多个页面共用：官网订单页的各个区块（OrderSections.tsx）

用在：官网（客人预订） · 订单页（查订单、管理订单）；嵌入预订（合作网站上的组件和嵌入页） · 嵌入预订页（合作网站里的预订页）

文件：`apps/web/src/pages/book/OrderSections.tsx`

| key | 状态 | 中文 | 类型 | 位置 |
| --- | --- | --- | --- | --- |
| `OrderSections.17636b62` | 写死 | 太长了 | 文字 | [OrderSections.tsx:801](../../apps/web/src/pages/book/OrderSections.tsx#L801) |
| `OrderSections.5e9aed90` | 写死 | 格式不对 | 文字 | [OrderSections.tsx:801](../../apps/web/src/pages/book/OrderSections.tsx#L801) |
| `OrderSections.b2b444b3` | 写死 | 必填 | 文字 | [OrderSections.tsx:801](../../apps/web/src/pages/book/OrderSections.tsx#L801) |

## 多个页面共用：官网的地图选点（book-form-texts.ts）

用在：官网（客人预订） · 多日行程报价页（/book/trip）；官网（客人预订） · 预订页（/book）

文件：`apps/web/src/pages/book/book-form-texts.ts`

| key | 状态 | 中文 | 类型 | 位置 |
| --- | --- | --- | --- | --- |
| `book-form.mapTitle` | 已走 key | 地图：点一下选{word}位置，或拖动标记；也可以用方向键移动地图，再按地图下面的「选地图中间这个位置」 | 标题 | [book-form-texts.ts:28](../../apps/web/src/pages/book/book-form-texts.ts#L28) |
| `book-form.mapLoading` | 已走 key | 地图加载中… | 文字 | [book-form-texts.ts:29](../../apps/web/src/pages/book/book-form-texts.ts#L29) |
| `book-form.mapPickCenter` | 已走 key | 选地图中间这个位置 | 文字 | [book-form-texts.ts:30](../../apps/web/src/pages/book/book-form-texts.ts#L30) |
| `book-form.whatsapp` | 已走 key | 通过 WhatsApp 联系我们 | 文字 | [book-form-texts.ts:31](../../apps/web/src/pages/book/book-form-texts.ts#L31) |
| `book-form.missing` | 已走 key | 请先在上面选好{parts}，再提交。 | 文字 | [book-form-texts.ts:32](../../apps/web/src/pages/book/book-form-texts.ts#L32) |
| `book-form.listSeparator` | 已走 key | 、 | 文字 | [book-form-texts.ts:33](../../apps/web/src/pages/book/book-form-texts.ts#L33) |
| `book-form.failureWhatsapp` | 已走 key | {failure}也可以点下面的「通过 WhatsApp 联系我们」。 | 提示 | [book-form-texts.ts:34](../../apps/web/src/pages/book/book-form-texts.ts#L34) |
| `book-form.title` | 已走 key | 请客服人工报价 | 标题 | [book-form-texts.ts:35](../../apps/web/src/pages/book/book-form-texts.ts#L35) |
| `book-form.intro` | 已走 key | 留下邮箱或 WhatsApp（至少一项），客服核对行程后联系您报价。行程会自动带上，不用再填。 | 说明 | [book-form-texts.ts:36](../../apps/web/src/pages/book/book-form-texts.ts#L36) |
| `book-form.email` | 已走 key | 邮箱 | 文字 | [book-form-texts.ts:37](../../apps/web/src/pages/book/book-form-texts.ts#L37) |
| `book-form.trap` | 已走 key | 网站（请留空） | 文字 | [book-form-texts.ts:38](../../apps/web/src/pages/book/book-form-texts.ts#L38) |
| `book-form.submitting` | 已走 key | 正在提交 | 文字 | [book-form-texts.ts:39](../../apps/web/src/pages/book/book-form-texts.ts#L39) |
| `book-form.submit` | 已走 key | 提交 | 按钮 | [book-form-texts.ts:40](../../apps/web/src/pages/book/book-form-texts.ts#L40) |

## 多个页面共用：预订页 /book 四步主组件（book-page-texts.ts）

用在：官网（客人预订） · 预订页（/book）；嵌入预订（合作网站上的组件和嵌入页） · 嵌入预订页（合作网站里的预订页）

文件：`apps/web/src/pages/book/new/book-page-texts.ts`

| key | 状态 | 中文 | 类型 | 位置 |
| --- | --- | --- | --- | --- |
| `book-page.tripPickup` | 已走 key | 接机 | 文字 | [book-page-texts.ts:141](../../apps/web/src/pages/book/new/book-page-texts.ts#L141) |
| `book-page.tripDropoff` | 已走 key | 送机 | 文字 | [book-page-texts.ts:142](../../apps/web/src/pages/book/new/book-page-texts.ts#L142) |
| `book-page.tripPointToPoint` | 已走 key | 点对点 | 文字 | [book-page-texts.ts:143](../../apps/web/src/pages/book/new/book-page-texts.ts#L143) |
| `book-page.pointPickup` | 已走 key | 上车地点 | 文字 | [book-page-texts.ts:144](../../apps/web/src/pages/book/new/book-page-texts.ts#L144) |
| `book-page.pointDropoff` | 已走 key | 下车地点 | 文字 | [book-page-texts.ts:145](../../apps/web/src/pages/book/new/book-page-texts.ts#L145) |
| `book-page.pointFrom` | 已走 key | 出发地 | 文字 | [book-page-texts.ts:146](../../apps/web/src/pages/book/new/book-page-texts.ts#L146) |
| `book-page.pointTo` | 已走 key | 目的地 | 文字 | [book-page-texts.ts:147](../../apps/web/src/pages/book/new/book-page-texts.ts#L147) |
| `book-page.linkCode` | 已走 key | 「{code}」 | 文字 | [book-page-texts.ts:148](../../apps/web/src/pages/book/new/book-page-texts.ts#L148) |
| `book-page.listSeparator` | 已走 key | 、 | 文字 | [book-page-texts.ts:149](../../apps/web/src/pages/book/new/book-page-texts.ts#L149) |
| `book-page.andSeparator` | 已走 key | 和 | 文字 | [book-page-texts.ts:150](../../apps/web/src/pages/book/new/book-page-texts.ts#L150) |
| `book-page.linkMissing` | 已走 key | 链接里的地点{codes}没有找到，请在下面重新选择{which}。 | 文字 | [book-page-texts.ts:151](../../apps/web/src/pages/book/new/book-page-texts.ts#L151) |
| `book-page.linkFailed` | 已走 key | 链接里的地点{codes}暂时无法读取，请稍后刷新页面，或在下面直接选择。 | 提示 | [book-page-texts.ts:152](../../apps/web/src/pages/book/new/book-page-texts.ts#L152) |
| `book-page.errFromCharter` | 已走 key | 请从候选里选上车地点 | 文字 | [book-page-texts.ts:153](../../apps/web/src/pages/book/new/book-page-texts.ts#L153) |
| `book-page.errFrom` | 已走 key | 请从候选里选出发地 | 文字 | [book-page-texts.ts:154](../../apps/web/src/pages/book/new/book-page-texts.ts#L154) |
| `book-page.noOnlineQuote` | 已走 key | 这个地址暂时没有在线报价，请联系客服 | 文字 | [book-page-texts.ts:155](../../apps/web/src/pages/book/new/book-page-texts.ts#L155) |
| `book-page.errToCharter` | 已走 key | 请选择下车地点 | 文字 | [book-page-texts.ts:156](../../apps/web/src/pages/book/new/book-page-texts.ts#L156) |
| `book-page.errTo` | 已走 key | 请从候选里选目的地 | 文字 | [book-page-texts.ts:157](../../apps/web/src/pages/book/new/book-page-texts.ts#L157) |
| `book-page.errPackageHours` | 已走 key | 请选择包车时长 | 文字 | [book-page-texts.ts:158](../../apps/web/src/pages/book/new/book-page-texts.ts#L158) |
| `book-page.errWaypoints` | 已走 key | 请把经停点填完整 | 文字 | [book-page-texts.ts:159](../../apps/web/src/pages/book/new/book-page-texts.ts#L159) |
| `book-page.errDate` | 已走 key | 请选择日期 | 文字 | [book-page-texts.ts:160](../../apps/web/src/pages/book/new/book-page-texts.ts#L160) |
| `book-page.errTime` | 已走 key | 请选择时间 | 文字 | [book-page-texts.ts:161](../../apps/web/src/pages/book/new/book-page-texts.ts#L161) |
| `book-page.supportPhone` | 已走 key | 客服电话： | 文字 | [book-page-texts.ts:162](../../apps/web/src/pages/book/new/book-page-texts.ts#L162) |
| `book-page.actionReadCities` | 已走 key | 读取城市 | 文字 | [book-page-texts.ts:163](../../apps/web/src/pages/book/new/book-page-texts.ts#L163) |
| `book-page.actionReadCharterHours` | 已走 key | 读取包车时长 | 文字 | [book-page-texts.ts:164](../../apps/web/src/pages/book/new/book-page-texts.ts#L164) |
| `book-page.actionQuote` | 已走 key | 查询价格 | 文字 | [book-page-texts.ts:165](../../apps/web/src/pages/book/new/book-page-texts.ts#L165) |
| `book-page.actionAddons` | 已走 key | 计算附加服务 | 文字 | [book-page-texts.ts:166](../../apps/web/src/pages/book/new/book-page-texts.ts#L166) |
| `book-page.actionSubmitOrder` | 已走 key | 提交订单 | 文字 | [book-page-texts.ts:167](../../apps/web/src/pages/book/new/book-page-texts.ts#L167) |
| `book-page.waypointNth` | 已走 key | 第 {n} 个经停点 | 文字 | [book-page-texts.ts:168](../../apps/web/src/pages/book/new/book-page-texts.ts#L168) |
| `book-page.notesTooLong` | 已走 key | 备注最多 {max} 个字，请删短一些。 | 说明 | [book-page-texts.ts:169](../../apps/web/src/pages/book/new/book-page-texts.ts#L169) |
| `book-page.notesFlightTooLong` | 已走 key | 航班号和备注加起来最多 {max} 个字，请删短一些。 | 说明 | [book-page-texts.ts:170](../../apps/web/src/pages/book/new/book-page-texts.ts#L170) |
| `book-page.riderNameRequired` | 已走 key | 请填写乘车人姓名 | 提示 | [book-page-texts.ts:171](../../apps/web/src/pages/book/new/book-page-texts.ts#L171) |
| `book-page.riderPhoneRequired` | 已走 key | 请填写乘车人的电话或 WhatsApp 号码，以 + 和国家码开头，如 +81 90-1234-5678 | 提示 | [book-page-texts.ts:172](../../apps/web/src/pages/book/new/book-page-texts.ts#L172) |
| `book-page.fixFields` | 已走 key | 有几项没有填好，请看标红的地方。 | 文字 | [book-page-texts.ts:173](../../apps/web/src/pages/book/new/book-page-texts.ts#L173) |
| `book-page.chooseVehicleFirst` | 已走 key | 请先选择车型。 | 文字 | [book-page-texts.ts:174](../../apps/web/src/pages/book/new/book-page-texts.ts#L174) |
| `book-page.addonUnavailable` | 已走 key | 这个车型现在加不了所选的附加服务，请减少附加服务或换一个车型。 | 文字 | [book-page-texts.ts:175](../../apps/web/src/pages/book/new/book-page-texts.ts#L175) |
| `book-page.stillPricing` | 已走 key | 价格还在计算，请稍等再点「去付款」。 | 文字 | [book-page-texts.ts:176](../../apps/web/src/pages/book/new/book-page-texts.ts#L176) |
| `book-page.consentError` | 已走 key | 需要同意保存支付方式才能下单 | 提示 | [book-page-texts.ts:177](../../apps/web/src/pages/book/new/book-page-texts.ts#L177) |
| `book-page.consentNotice` | 已走 key | 请先勾选同意保存银行卡，再点「去付款」。 | 文字 | [book-page-texts.ts:178](../../apps/web/src/pages/book/new/book-page-texts.ts#L178) |
| `book-page.submitFailedRetrySafe` | 已走 key | {failure}再点一次「去付款」不会重复下单。 | 提示 | [book-page-texts.ts:179](../../apps/web/src/pages/book/new/book-page-texts.ts#L179) |
| `book-page.loadingPage` | 已走 key | 正在打开预订页 | 文字 | [book-page-texts.ts:180](../../apps/web/src/pages/book/new/book-page-texts.ts#L180) |
| `book-page.pageFailed` | 已走 key | 页面没有打开 | 提示 | [book-page-texts.ts:181](../../apps/web/src/pages/book/new/book-page-texts.ts#L181) |
| `book-page.retry` | 已走 key | 重试 | 文字 | [book-page-texts.ts:182](../../apps/web/src/pages/book/new/book-page-texts.ts#L182) |
| `book-page.notOpenTitle` | 已走 key | 暂未开放预订 | 标题 | [book-page-texts.ts:183](../../apps/web/src/pages/book/new/book-page-texts.ts#L183) |
| `book-page.notOpenBody` | 已走 key | 官网的在线预订还没有开放，请稍后再来。已经下过单的客人可以点上方的「查订单」查看订单。 | 文字 | [book-page-texts.ts:184](../../apps/web/src/pages/book/new/book-page-texts.ts#L184) |
| `book-page.citiesFailed` | 已走 key | 城市列表加载失败，请刷新重试 | 提示 | [book-page-texts.ts:185](../../apps/web/src/pages/book/new/book-page-texts.ts#L185) |
| `book-page.noCitiesTitle` | 已走 key | 暂时没有可预订的城市 | 标题 | [book-page-texts.ts:186](../../apps/web/src/pages/book/new/book-page-texts.ts#L186) |
| `book-page.noCitiesBody` | 已走 key | 现在还没有可以在线预订用车的城市，请稍后再来。 | 文字 | [book-page-texts.ts:187](../../apps/web/src/pages/book/new/book-page-texts.ts#L187) |
| `book-page.timeArrival` | 已走 key | 航班落地时间（当地） | 文字 | [book-page-texts.ts:188](../../apps/web/src/pages/book/new/book-page-texts.ts#L188) |
| `book-page.timeCharter` | 已走 key | 上车时间（当地） | 文字 | [book-page-texts.ts:189](../../apps/web/src/pages/book/new/book-page-texts.ts#L189) |
| `book-page.timeTransfer` | 已走 key | 用车时间（当地） | 文字 | [book-page-texts.ts:190](../../apps/web/src/pages/book/new/book-page-texts.ts#L190) |
| `book-page.charterItineraryHours` | 已走 key | 包车 {hours} 小时（按行程） | 文字 | [book-page-texts.ts:191](../../apps/web/src/pages/book/new/book-page-texts.ts#L191) |
| `book-page.charterItinerary` | 已走 key | 包车（按行程） | 文字 | [book-page-texts.ts:192](../../apps/web/src/pages/book/new/book-page-texts.ts#L192) |
| `book-page.charterHours` | 已走 key | 包车 {hours} 小时 | 文字 | [book-page-texts.ts:193](../../apps/web/src/pages/book/new/book-page-texts.ts#L193) |
| `book-page.charter` | 已走 key | 包车 | 文字 | [book-page-texts.ts:194](../../apps/web/src/pages/book/new/book-page-texts.ts#L194) |
| `book-page.whenLanding` | 已走 key | {time} 落地 | 文字 | [book-page-texts.ts:195](../../apps/web/src/pages/book/new/book-page-texts.ts#L195) |
| `book-page.stepsLabel` | 已走 key | 预订步骤 | 名称 | [book-page-texts.ts:196](../../apps/web/src/pages/book/new/book-page-texts.ts#L196) |
| `book-page.stepDone` | 已走 key | 第 {number} 步：{name}（已完成，回到这一步） | 文字 | [book-page-texts.ts:197](../../apps/web/src/pages/book/new/book-page-texts.ts#L197) |
| `book-page.stepCurrent` | 已走 key | 第 {number} 步：{name}（当前） | 文字 | [book-page-texts.ts:198](../../apps/web/src/pages/book/new/book-page-texts.ts#L198) |
| `book-page.stepTodo` | 已走 key | 第 {number} 步：{name} | 文字 | [book-page-texts.ts:199](../../apps/web/src/pages/book/new/book-page-texts.ts#L199) |
| `book-page.tripTitle` | 已走 key | 您的行程 | 标题 | [book-page-texts.ts:200](../../apps/web/src/pages/book/new/book-page-texts.ts#L200) |
| `book-page.tripType` | 已走 key | 用车类型 | 文字 | [book-page-texts.ts:201](../../apps/web/src/pages/book/new/book-page-texts.ts#L201) |
| `book-page.dropoffHint` | 已走 key | 包车结束时在哪里下车，价格按上车和下车地点算。 | 说明 | [book-page-texts.ts:202](../../apps/web/src/pages/book/new/book-page-texts.ts#L202) |
| `book-page.legacyDropoffInfo` | 已走 key | 请选择下车地点，包车现在按上车和下车地点报价。 | 文字 | [book-page-texts.ts:203](../../apps/web/src/pages/book/new/book-page-texts.ts#L203) |
| `book-page.noPackages` | 已走 key | 这段行程的包车还没有可以在线预订的套餐，请联系客服 | 文字 | [book-page-texts.ts:204](../../apps/web/src/pages/book/new/book-page-texts.ts#L204) |
| `book-page.packageHours` | 已走 key | 包车时长 | 文字 | [book-page-texts.ts:205](../../apps/web/src/pages/book/new/book-page-texts.ts#L205) |
| `book-page.manualHoursPlaceholder` | 已走 key | 请选择大概的时长 | 文字 | [book-page-texts.ts:206](../../apps/web/src/pages/book/new/book-page-texts.ts#L206) |
| `book-page.hoursOption` | 已走 key | {hours} 小时 | 文字 | [book-page-texts.ts:207](../../apps/web/src/pages/book/new/book-page-texts.ts#L207) |
| `book-page.manualHoursHint` | 已走 key | 没有在线报价时，选一个大概的时长，客服报价时会和您确认 | 说明 | [book-page-texts.ts:208](../../apps/web/src/pages/book/new/book-page-texts.ts#L208) |
| `book-page.itineraryAutoTitle` | 已走 key | 包车时长：按行程自动选套餐 | 标题 | [book-page-texts.ts:209](../../apps/web/src/pages/book/new/book-page-texts.ts#L209) |
| `book-page.itineraryAutoBody` | 已走 key | 有经停点时，按各段行驶时间和停留时长算出总时长，自动选合适的套餐。 | 文字 | [book-page-texts.ts:210](../../apps/web/src/pages/book/new/book-page-texts.ts#L210) |
| `book-page.upgradeHint` | 已走 key | 想多留些时间可以选更长的套餐；不能选比预计用时短的 | 说明 | [book-page-texts.ts:211](../../apps/web/src/pages/book/new/book-page-texts.ts#L211) |
| `book-page.packagesFailed` | 已走 key | 包车时长加载失败，请刷新重试 | 提示 | [book-page-texts.ts:212](../../apps/web/src/pages/book/new/book-page-texts.ts#L212) |
| `book-page.pickEndsFirst` | 已走 key | 先选上车、下车地点 | 文字 | [book-page-texts.ts:213](../../apps/web/src/pages/book/new/book-page-texts.ts#L213) |
| `book-page.chooseHours` | 已走 key | 请选择时长 | 文字 | [book-page-texts.ts:214](../../apps/web/src/pages/book/new/book-page-texts.ts#L214) |
| `book-page.loadingShort` | 已走 key | 正在读取 | 文字 | [book-page-texts.ts:215](../../apps/web/src/pages/book/new/book-page-texts.ts#L215) |
| `book-page.overageHint` | 已走 key | 超出套餐的时长和公里服务后按实际收取 | 说明 | [book-page-texts.ts:216](../../apps/web/src/pages/book/new/book-page-texts.ts#L216) |
| `book-page.dateLabel` | 已走 key | 日期（当地） | 名称 | [book-page-texts.ts:217](../../apps/web/src/pages/book/new/book-page-texts.ts#L217) |
| `book-page.localTimeHint` | 已走 key | {city}的当地时间 | 说明 | [book-page-texts.ts:218](../../apps/web/src/pages/book/new/book-page-texts.ts#L218) |
| `book-page.nextVehicles` | 已走 key | 下一步：选择车型 | 文字 | [book-page-texts.ts:219](../../apps/web/src/pages/book/new/book-page-texts.ts#L219) |
| `book-page.changeToHours` | 已走 key | 改选 {hours} 小时 | 文字 | [book-page-texts.ts:220](../../apps/web/src/pages/book/new/book-page-texts.ts#L220) |
| `book-page.vehiclesEmptyCharter` | 已走 key | 选好上车地点、下车地点、包车时长、日期和时间后，这里会列出可乘坐的车型和价格。 | 空状态 | [book-page-texts.ts:221](../../apps/web/src/pages/book/new/book-page-texts.ts#L221) |
| `book-page.vehiclesEmpty` | 已走 key | 填好出发地、目的地、日期和时间后，这里会列出可乘坐的车型和一口价。 | 空状态 | [book-page-texts.ts:222](../../apps/web/src/pages/book/new/book-page-texts.ts#L222) |
| `book-page.quoting` | 已走 key | 正在查询价格 | 文字 | [book-page-texts.ts:223](../../apps/web/src/pages/book/new/book-page-texts.ts#L223) |
| `book-page.noOnlineTitle` | 已走 key | 没有在线报价 | 标题 | [book-page-texts.ts:224](../../apps/web/src/pages/book/new/book-page-texts.ts#L224) |
| `book-page.quoteFailedTitle` | 已走 key | 价格查询失败，请重试 | 标题 | [book-page-texts.ts:225](../../apps/web/src/pages/book/new/book-page-texts.ts#L225) |
| `book-page.noVehicles` | 已走 key | 没有可预订的车 | 文字 | [book-page-texts.ts:226](../../apps/web/src/pages/book/new/book-page-texts.ts#L226) |
| `book-page.vehiclesNote` | 已走 key | 按价格从低到高 · 座位不足的已隐藏。报价 30 分钟内有效（到当地时间 {time}），过了请重新查询。 | 说明 | [book-page-texts.ts:227](../../apps/web/src/pages/book/new/book-page-texts.ts#L227) |
| `book-page.scheduleTitle` | 已走 key | 行程时间表 | 标题 | [book-page-texts.ts:228](../../apps/web/src/pages/book/new/book-page-texts.ts#L228) |
| `book-page.vehiclesTitle` | 已走 key | 选择车型 | 标题 | [book-page-texts.ts:229](../../apps/web/src/pages/book/new/book-page-texts.ts#L229) |
| `book-page.back` | 已走 key | 上一步 | 文字 | [book-page-texts.ts:230](../../apps/web/src/pages/book/new/book-page-texts.ts#L230) |
| `book-page.nextContact` | 已走 key | 下一步：填写乘客信息 | 文字 | [book-page-texts.ts:231](../../apps/web/src/pages/book/new/book-page-texts.ts#L231) |
| `book-page.flightNo` | 已走 key | 航班号 | 文字 | [book-page-texts.ts:232](../../apps/web/src/pages/book/new/book-page-texts.ts#L232) |
| `book-page.signNameOptional` | 已走 key | 举牌姓名（选填） | 文字 | [book-page-texts.ts:233](../../apps/web/src/pages/book/new/book-page-texts.ts#L233) |
| `book-page.signNameHint` | 已走 key | 司机在到达口举的牌子上写的名字，如 ZHANG SAN | 说明 | [book-page-texts.ts:234](../../apps/web/src/pages/book/new/book-page-texts.ts#L234) |
| `book-page.nextReview` | 已走 key | 下一步：核对订单 | 文字 | [book-page-texts.ts:235](../../apps/web/src/pages/book/new/book-page-texts.ts#L235) |
| `book-page.waypoints` | 已走 key | 经停点 | 文字 | [book-page-texts.ts:236](../../apps/web/src/pages/book/new/book-page-texts.ts#L236) |
| `book-page.stopLine` | 已走 key | {number} {name}（停留 {stay}） | 文字 | [book-page-texts.ts:237](../../apps/web/src/pages/book/new/book-page-texts.ts#L237) |
| `book-page.stopLineDeadline` | 已走 key | {number} {name}（停留 {stay}，{deadline}） | 文字 | [book-page-texts.ts:238](../../apps/web/src/pages/book/new/book-page-texts.ts#L238) |
| `book-page.durationLabel` | 已走 key | 行程时长 | 名称 | [book-page-texts.ts:239](../../apps/web/src/pages/book/new/book-page-texts.ts#L239) |
| `book-page.whenArrivalLabel` | 已走 key | 航班落地（当地时间） | 名称 | [book-page-texts.ts:240](../../apps/web/src/pages/book/new/book-page-texts.ts#L240) |
| `book-page.whenLabel` | 已走 key | 用车时间（当地时间） | 名称 | [book-page-texts.ts:241](../../apps/web/src/pages/book/new/book-page-texts.ts#L241) |
| `book-page.travellersLabel` | 已走 key | 乘客 / 行李 | 名称 | [book-page-texts.ts:242](../../apps/web/src/pages/book/new/book-page-texts.ts#L242) |
| `book-page.booker` | 已走 key | 预订人 | 文字 | [book-page-texts.ts:243](../../apps/web/src/pages/book/new/book-page-texts.ts#L243) |
| `book-page.rider` | 已走 key | 乘车人 | 文字 | [book-page-texts.ts:244](../../apps/web/src/pages/book/new/book-page-texts.ts#L244) |
| `book-page.email` | 已走 key | 邮箱 | 文字 | [book-page-texts.ts:245](../../apps/web/src/pages/book/new/book-page-texts.ts#L245) |
| `book-page.phone` | 已走 key | 手机号 | 文字 | [book-page-texts.ts:246](../../apps/web/src/pages/book/new/book-page-texts.ts#L246) |
| `book-page.flightKind` | 已走 key | 航班类型 | 文字 | [book-page-texts.ts:247](../../apps/web/src/pages/book/new/book-page-texts.ts#L247) |
| `book-page.freeWait` | 已走 key | 免费等待 | 文字 | [book-page-texts.ts:248](../../apps/web/src/pages/book/new/book-page-texts.ts#L248) |
| `book-page.freeWaitUnlimited` | 已走 key | 不限时 | 文字 | [book-page-texts.ts:249](../../apps/web/src/pages/book/new/book-page-texts.ts#L249) |
| `book-page.freeWaitMinutes` | 已走 key | 航班落地后 {minutes} 分钟 | 文字 | [book-page-texts.ts:250](../../apps/web/src/pages/book/new/book-page-texts.ts#L250) |
| `book-page.riderPhone` | 已走 key | 乘车人电话 / WhatsApp | 文字 | [book-page-texts.ts:251](../../apps/web/src/pages/book/new/book-page-texts.ts#L251) |
| `book-page.signName` | 已走 key | 举牌姓名 | 名称 | [book-page-texts.ts:252](../../apps/web/src/pages/book/new/book-page-texts.ts#L252) |
| `book-page.notes` | 已走 key | 给司机的备注 | 说明 | [book-page-texts.ts:253](../../apps/web/src/pages/book/new/book-page-texts.ts#L253) |
| `book-page.vehiclePriceTitle` | 已走 key | 车型和价格 | 标题 | [book-page-texts.ts:254](../../apps/web/src/pages/book/new/book-page-texts.ts#L254) |
| `book-page.recalculating` | 已走 key | 正在重新计算… | 文字 | [book-page-texts.ts:255](../../apps/web/src/pages/book/new/book-page-texts.ts#L255) |
| `book-page.summaryHint` | 已走 key | 每确认一步，这里会加上那一步的内容。 | 说明 | [book-page-texts.ts:256](../../apps/web/src/pages/book/new/book-page-texts.ts#L256) |
| `book-page.summaryTrip` | 已走 key | 行程 | 说明 | [book-page-texts.ts:257](../../apps/web/src/pages/book/new/book-page-texts.ts#L257) |
| `book-page.summaryPassenger` | 已走 key | 乘客信息 | 说明 | [book-page-texts.ts:258](../../apps/web/src/pages/book/new/book-page-texts.ts#L258) |
| `book-page.edit` | 已走 key | 修改 | 文字 | [book-page-texts.ts:259](../../apps/web/src/pages/book/new/book-page-texts.ts#L259) |
| `book-page.editTrip` | 已走 key | 修改行程 | 文字 | [book-page-texts.ts:260](../../apps/web/src/pages/book/new/book-page-texts.ts#L260) |
| `book-page.editVehicle` | 已走 key | 修改车型和价格 | 文字 | [book-page-texts.ts:261](../../apps/web/src/pages/book/new/book-page-texts.ts#L261) |
| `book-page.editPassenger` | 已走 key | 修改乘客信息 | 文字 | [book-page-texts.ts:262](../../apps/web/src/pages/book/new/book-page-texts.ts#L262) |
| `book-page.reviewTitle` | 已走 key | 核对订单 | 标题 | [book-page-texts.ts:263](../../apps/web/src/pages/book/new/book-page-texts.ts#L263) |
| `book-page.reviewRequoting` | 已走 key | 正在重新查询价格… | 文字 | [book-page-texts.ts:264](../../apps/web/src/pages/book/new/book-page-texts.ts#L264) |
| `book-page.reviewNoQuote` | 已走 key | 选的车型现在无法在线报价，请点「修改」重新选择车型。 | 文字 | [book-page-texts.ts:265](../../apps/web/src/pages/book/new/book-page-texts.ts#L265) |
| `book-page.legalLabel` | 已走 key | 法律文案 | 名称 | [book-page-texts.ts:266](../../apps/web/src/pages/book/new/book-page-texts.ts#L266) |
| `book-page.summaryTitle` | 已走 key | 行程摘要 | 标题 | [book-page-texts.ts:267](../../apps/web/src/pages/book/new/book-page-texts.ts#L267) |
| `book-page.summaryNothing` | 已走 key | 还没有确认的内容 | 说明 | [book-page-texts.ts:268](../../apps/web/src/pages/book/new/book-page-texts.ts#L268) |
| `book-page.labelWithColon` | 已走 key | {label}： | 名称 | [book-page-texts.ts:269](../../apps/web/src/pages/book/new/book-page-texts.ts#L269) |

## 多个页面共用：新预订页 /book 四步里的各个小块（book-parts-texts.ts）

用在：官网（客人预订） · 多日行程报价页（/book/trip）；官网（客人预订） · 订单页（查订单、管理订单）；官网（客人预订） · 预订页（/book）；嵌入预订（合作网站上的组件和嵌入页） · 嵌入预订页（合作网站里的预订页）

文件：`apps/web/src/pages/book/new/book-parts-texts.ts`

| key | 状态 | 中文 | 类型 | 位置 |
| --- | --- | --- | --- | --- |
| `book-parts.twoSentences` | 已走 key | {first}{second} | 文字 | [book-parts-texts.ts:91](../../apps/web/src/pages/book/new/book-parts-texts.ts#L91) |
| `book-parts.labelWithNote` | 已走 key | {label}（{note}） | 名称 | [book-parts-texts.ts:92](../../apps/web/src/pages/book/new/book-parts-texts.ts#L92) |
| `book-parts.pageTitle` | 已走 key | 预订用车 · MoveGlobal 用车 | 标题 | [book-parts-texts.ts:93](../../apps/web/src/pages/book/new/book-parts-texts.ts#L93) |
| `book-parts.heading` | 已走 key | 预订用车 | 标题 | [book-parts-texts.ts:94](../../apps/web/src/pages/book/new/book-parts-texts.ts#L94) |
| `book-parts.lead` | 已走 key | 输入出发地和目的地，马上看到所有车型的一口价 | 说明 | [book-parts-texts.ts:95](../../apps/web/src/pages/book/new/book-parts-texts.ts#L95) |
| `book-parts.routeMapAlt` | 已走 key | 路线图：{from} → {to}，{summary} | 文字 | [book-parts-texts.ts:96](../../apps/web/src/pages/book/new/book-parts-texts.ts#L96) |
| `book-parts.addonsTitle` | 已走 key | 附加服务（选填） | 标题 | [book-parts-texts.ts:97](../../apps/web/src/pages/book/new/book-parts-texts.ts#L97) |
| `book-parts.fare` | 已走 key | 车费 | 文字 | [book-parts-texts.ts:98](../../apps/web/src/pages/book/new/book-parts-texts.ts#L98) |
| `book-parts.kmLabel` | 已走 key | 公里数 | 名称 | [book-parts-texts.ts:99](../../apps/web/src/pages/book/new/book-parts-texts.ts#L99) |
| `book-parts.addonsDifference` | 已走 key | 附加服务（合计差额） | 文字 | [book-parts-texts.ts:100](../../apps/web/src/pages/book/new/book-parts-texts.ts#L100) |
| `book-parts.total` | 已走 key | 合计 | 文字 | [book-parts-texts.ts:101](../../apps/web/src/pages/book/new/book-parts-texts.ts#L101) |
| `book-parts.recalculating` | 已走 key | 正在重新计算… | 文字 | [book-parts-texts.ts:102](../../apps/web/src/pages/book/new/book-parts-texts.ts#L102) |
| `book-parts.addonsUnavailable` | 已走 key | 这个车型现在加不了所选的附加服务，请减少附加服务或换一个车型。 | 文字 | [book-parts-texts.ts:103](../../apps/web/src/pages/book/new/book-parts-texts.ts#L103) |
| `book-parts.fxCurrency` | 已走 key | 参考币种 | 文字 | [book-parts-texts.ts:104](../../apps/web/src/pages/book/new/book-parts-texts.ts#L104) |
| `book-parts.fxHint` | 已走 key | 只影响参考价，实际按订单币种付款 | 说明 | [book-parts-texts.ts:105](../../apps/web/src/pages/book/new/book-parts-texts.ts#L105) |
| `book-parts.requote` | 已走 key | 重新查询价格 | 文字 | [book-parts-texts.ts:106](../../apps/web/src/pages/book/new/book-parts-texts.ts#L106) |
| `book-parts.submitting` | 已走 key | 正在提交 | 文字 | [book-parts-texts.ts:107](../../apps/web/src/pages/book/new/book-parts-texts.ts#L107) |
| `book-parts.goPay` | 已走 key | 去付款 → | 文字 | [book-parts-texts.ts:108](../../apps/web/src/pages/book/new/book-parts-texts.ts#L108) |
| `book-parts.payMethods` | 已走 key | 支付方式： | 文字 | [book-parts-texts.ts:109](../../apps/web/src/pages/book/new/book-parts-texts.ts#L109) |
| `book-parts.card` | 已走 key | 银行卡 | 文字 | [book-parts-texts.ts:110](../../apps/web/src/pages/book/new/book-parts-texts.ts#L110) |
| `book-parts.bookFor` | 已走 key | 为谁预订 | 文字 | [book-parts-texts.ts:111](../../apps/web/src/pages/book/new/book-parts-texts.ts#L111) |
| `book-parts.forSelf` | 已走 key | 为自己预订 | 文字 | [book-parts-texts.ts:112](../../apps/web/src/pages/book/new/book-parts-texts.ts#L112) |
| `book-parts.forOther` | 已走 key | 为他人预订 | 文字 | [book-parts-texts.ts:113](../../apps/web/src/pages/book/new/book-parts-texts.ts#L113) |
| `book-parts.bookerName` | 已走 key | 预订人姓名 | 名称 | [book-parts-texts.ts:114](../../apps/web/src/pages/book/new/book-parts-texts.ts#L114) |
| `book-parts.riderName` | 已走 key | 乘车人姓名 | 名称 | [book-parts-texts.ts:115](../../apps/web/src/pages/book/new/book-parts-texts.ts#L115) |
| `book-parts.email` | 已走 key | 邮箱 | 文字 | [book-parts-texts.ts:116](../../apps/web/src/pages/book/new/book-parts-texts.ts#L116) |
| `book-parts.phone` | 已走 key | 手机号（含国家码） | 文字 | [book-parts-texts.ts:117](../../apps/web/src/pages/book/new/book-parts-texts.ts#L117) |
| `book-parts.riderNameHint` | 已走 key | 确认邮件仍发给上面的预订人 | 说明 | [book-parts-texts.ts:118](../../apps/web/src/pages/book/new/book-parts-texts.ts#L118) |
| `book-parts.riderPhone` | 已走 key | 乘车人电话 / WhatsApp | 文字 | [book-parts-texts.ts:119](../../apps/web/src/pages/book/new/book-parts-texts.ts#L119) |
| `book-parts.riderPhoneHint` | 已走 key | 司机当天联系乘车人用，如 +81 90-1234-5678 | 说明 | [book-parts-texts.ts:120](../../apps/web/src/pages/book/new/book-parts-texts.ts#L120) |
| `book-parts.messagingApp` | 已走 key | 微信 / LINE / WhatsApp（选填） | 文字 | [book-parts-texts.ts:121](../../apps/web/src/pages/book/new/book-parts-texts.ts#L121) |
| `book-parts.messagingNone` | 已走 key | 不填 | 文字 | [book-parts-texts.ts:122](../../apps/web/src/pages/book/new/book-parts-texts.ts#L122) |
| `book-parts.messagingHandle` | 已走 key | 即时通讯账号 | 文字 | [book-parts-texts.ts:123](../../apps/web/src/pages/book/new/book-parts-texts.ts#L123) |
| `book-parts.notes` | 已走 key | 给司机的备注（选填） | 说明 | [book-parts-texts.ts:124](../../apps/web/src/pages/book/new/book-parts-texts.ts#L124) |
| `book-parts.travellers` | 已走 key | 乘客 / 行李 | 文字 | [book-parts-texts.ts:125](../../apps/web/src/pages/book/new/book-parts-texts.ts#L125) |
| `book-parts.passengers` | 已走 key | 乘客 | 文字 | [book-parts-texts.ts:126](../../apps/web/src/pages/book/new/book-parts-texts.ts#L126) |
| `book-parts.luggage` | 已走 key | 行李 | 文字 | [book-parts-texts.ts:127](../../apps/web/src/pages/book/new/book-parts-texts.ts#L127) |
| `book-parts.decrease` | 已走 key | 减少{label} | 文字 | [book-parts-texts.ts:128](../../apps/web/src/pages/book/new/book-parts-texts.ts#L128) |
| `book-parts.increase` | 已走 key | 增加{label} | 文字 | [book-parts-texts.ts:129](../../apps/web/src/pages/book/new/book-parts-texts.ts#L129) |
| `book-parts.seats` | 已走 key | 乘客座位 {count} 个 | 文字 | [book-parts-texts.ts:130](../../apps/web/src/pages/book/new/book-parts-texts.ts#L130) |
| `book-parts.bags` | 已走 key | 行李 {count} 件（{basis}） | 文字 | [book-parts-texts.ts:131](../../apps/web/src/pages/book/new/book-parts-texts.ts#L131) |
| `book-parts.seatNote` | 已走 key | 人数少时空座位也可以放行李 | 说明 | [book-parts-texts.ts:132](../../apps/web/src/pages/book/new/book-parts-texts.ts#L132) |
| `book-parts.seatMapAlt` | 已走 key | {name}的车内示意图：{seats}，{bags} | 文字 | [book-parts-texts.ts:133](../../apps/web/src/pages/book/new/book-parts-texts.ts#L133) |
| `book-parts.driver` | 已走 key | 司机 | 文字 | [book-parts-texts.ts:134](../../apps/web/src/pages/book/new/book-parts-texts.ts#L134) |
| `book-parts.diagram` | 已走 key | 示意图 | 文字 | [book-parts-texts.ts:135](../../apps/web/src/pages/book/new/book-parts-texts.ts#L135) |
| `book-parts.charterPackage` | 已走 key | 包车套餐 | 文字 | [book-parts-texts.ts:136](../../apps/web/src/pages/book/new/book-parts-texts.ts#L136) |
| `book-parts.chosen` | 已走 key | 已选择 | 文字 | [book-parts-texts.ts:137](../../apps/web/src/pages/book/new/book-parts-texts.ts#L137) |
| `book-parts.choose` | 已走 key | 选择 | 文字 | [book-parts-texts.ts:138](../../apps/web/src/pages/book/new/book-parts-texts.ts#L138) |
| `book-parts.showAll` | 已走 key | 显示全部 {count} 个车型 ▾ | 文字 | [book-parts-texts.ts:139](../../apps/web/src/pages/book/new/book-parts-texts.ts#L139) |
| `book-parts.waypointsLegend` | 已走 key | 经停点（选填） | 标题 | [book-parts-texts.ts:140](../../apps/web/src/pages/book/new/book-parts-texts.ts#L140) |
| `book-parts.waypointsHint` | 已走 key | 按顺序填想去的景点和每处大概停留多久，最多 {max} 个；价格按经停点所在区域和行程总时长计算。 | 说明 | [book-parts-texts.ts:141](../../apps/web/src/pages/book/new/book-parts-texts.ts#L141) |
| `book-parts.waypointNth` | 已走 key | 第 {number} 个经停点 | 文字 | [book-parts-texts.ts:142](../../apps/web/src/pages/book/new/book-parts-texts.ts#L142) |
| `book-parts.thisWaypoint` | 已走 key | 这个经停点 | 文字 | [book-parts-texts.ts:143](../../apps/web/src/pages/book/new/book-parts-texts.ts#L143) |
| `book-parts.waypointMoved` | 已走 key | {name} 现在排第 {position}，共 {count} 个 | 文字 | [book-parts-texts.ts:144](../../apps/web/src/pages/book/new/book-parts-texts.ts#L144) |
| `book-parts.waypointRemovedNth` | 已走 key | 已删除第 {number} 个经停点 | 文字 | [book-parts-texts.ts:145](../../apps/web/src/pages/book/new/book-parts-texts.ts#L145) |
| `book-parts.waypointRemovedNamed` | 已走 key | 已删除经停点「{name}」 | 文字 | [book-parts-texts.ts:146](../../apps/web/src/pages/book/new/book-parts-texts.ts#L146) |
| `book-parts.waypointLabel` | 已走 key | 经停点 {number} | 名称 | [book-parts-texts.ts:147](../../apps/web/src/pages/book/new/book-parts-texts.ts#L147) |
| `book-parts.stayLabel` | 已走 key | 经停点 {number} 停留时长 | 名称 | [book-parts-texts.ts:148](../../apps/web/src/pages/book/new/book-parts-texts.ts#L148) |
| `book-parts.stayPlaceholder` | 已走 key | 停留多久 | 文字 | [book-parts-texts.ts:149](../../apps/web/src/pages/book/new/book-parts-texts.ts#L149) |
| `book-parts.moveUp` | 已走 key | 把 {name} 上移 | 文字 | [book-parts-texts.ts:150](../../apps/web/src/pages/book/new/book-parts-texts.ts#L150) |
| `book-parts.moveDown` | 已走 key | 把 {name} 下移 | 文字 | [book-parts-texts.ts:151](../../apps/web/src/pages/book/new/book-parts-texts.ts#L151) |
| `book-parts.remove` | 已走 key | 删除 {name} | 文字 | [book-parts-texts.ts:152](../../apps/web/src/pages/book/new/book-parts-texts.ts#L152) |
| `book-parts.addWaypoint` | 已走 key | 添加经停点 | 文字 | [book-parts-texts.ts:153](../../apps/web/src/pages/book/new/book-parts-texts.ts#L153) |
| `book-parts.breakdownLabel` | 已走 key | 价格明细 | 名称 | [book-parts-texts.ts:154](../../apps/web/src/pages/book/new/book-parts-texts.ts#L154) |
| `book-parts.pickDate` | 已走 key | 点按选择日期 | 文字 | [book-parts-texts.ts:155](../../apps/web/src/pages/book/new/book-parts-texts.ts#L155) |
| `book-parts.pickTime` | 已走 key | 点按选择时间 | 文字 | [book-parts-texts.ts:156](../../apps/web/src/pages/book/new/book-parts-texts.ts#L156) |
| `book-parts.confirm` | 已走 key | 确定 | 按钮 | [book-parts-texts.ts:157](../../apps/web/src/pages/book/new/book-parts-texts.ts#L157) |

## 多个页面共用：地址框（place-field-texts.ts）

用在：官网（客人预订） · 多日行程报价页（/book/trip）；官网（客人预订） · 预订页（/book）

文件：`apps/web/src/pages/book/new/place-field-texts.ts`

| key | 状态 | 中文 | 类型 | 位置 |
| --- | --- | --- | --- | --- |
| `place-field.kindAirport` | 已走 key | 机场 | 文字 | [place-field-texts.ts:40](../../apps/web/src/pages/book/new/place-field-texts.ts#L40) |
| `place-field.kindStation` | 已走 key | 车站 | 文字 | [place-field-texts.ts:41](../../apps/web/src/pages/book/new/place-field-texts.ts#L41) |
| `place-field.withMap` | 已走 key | {text}也可以在地图上选点。 | 文字 | [place-field-texts.ts:42](../../apps/web/src/pages/book/new/place-field-texts.ts#L42) |
| `place-field.dailyPlatform` | 已走 key | 地址提示暂时不可用，下面只有平台的机场和车站。 | 文字 | [place-field-texts.ts:43](../../apps/web/src/pages/book/new/place-field-texts.ts#L43) |
| `place-field.dailyPlatformMap` | 已走 key | 地址提示暂时不可用，下面只有平台的机场和车站；也可以在地图上选点。 | 文字 | [place-field-texts.ts:44](../../apps/web/src/pages/book/new/place-field-texts.ts#L44) |
| `place-field.downPlatform` | 已走 key | 地址提示暂时用不了，下面只有平台的机场和车站。 | 文字 | [place-field-texts.ts:45](../../apps/web/src/pages/book/new/place-field-texts.ts#L45) |
| `place-field.dailyNone` | 已走 key | 地址提示暂时不可用。请输入机场、车站的名称。 | 文字 | [place-field-texts.ts:46](../../apps/web/src/pages/book/new/place-field-texts.ts#L46) |
| `place-field.dailyNoneMap` | 已走 key | 地址提示暂时不可用。请在地图上选点，或输入机场、车站的名称。 | 文字 | [place-field-texts.ts:47](../../apps/web/src/pages/book/new/place-field-texts.ts#L47) |
| `place-field.downNone` | 已走 key | 地址提示暂时用不了。请输入机场、车站的名称。 | 文字 | [place-field-texts.ts:48](../../apps/web/src/pages/book/new/place-field-texts.ts#L48) |
| `place-field.downNoneMap` | 已走 key | 地址提示暂时用不了。请在地图上选点，或输入机场、车站的名称。 | 文字 | [place-field-texts.ts:49](../../apps/web/src/pages/book/new/place-field-texts.ts#L49) |
| `place-field.tooFast` | 已走 key | 输入太快了，请稍等几秒再输入。 | 文字 | [place-field-texts.ts:50](../../apps/web/src/pages/book/new/place-field-texts.ts#L50) |
| `place-field.down` | 已走 key | 地址提示暂时用不了。 | 文字 | [place-field-texts.ts:51](../../apps/web/src/pages/book/new/place-field-texts.ts#L51) |
| `place-field.detailsDaily` | 已走 key | 地址提示暂时不可用，没有取到这个地点的位置，请选平台的机场、车站。 | 文字 | [place-field-texts.ts:52](../../apps/web/src/pages/book/new/place-field-texts.ts#L52) |
| `place-field.detailsNone` | 已走 key | 没有取到这个地点的位置，请换一个候选。 | 文字 | [place-field-texts.ts:53](../../apps/web/src/pages/book/new/place-field-texts.ts#L53) |
| `place-field.detailsFailed` | 已走 key | 没有取到这个地点的位置，请稍后再选一次。 | 提示 | [place-field-texts.ts:54](../../apps/web/src/pages/book/new/place-field-texts.ts#L54) |
| `place-field.mapPicked` | 已走 key | 已选好地图上的位置。 | 文字 | [place-field-texts.ts:55](../../apps/web/src/pages/book/new/place-field-texts.ts#L55) |
| `place-field.mapFilled` | 已走 key | 已填入这个位置的地址。 | 文字 | [place-field-texts.ts:56](../../apps/web/src/pages/book/new/place-field-texts.ts#L56) |
| `place-field.short` | 已走 key | 请至少输入 2 个字，如酒店名、地址或机场 | 文字 | [place-field-texts.ts:57](../../apps/web/src/pages/book/new/place-field-texts.ts#L57) |
| `place-field.loading` | 已走 key | 正在查找… | 文字 | [place-field-texts.ts:58](../../apps/web/src/pages/book/new/place-field-texts.ts#L58) |
| `place-field.results` | 已走 key | 找到 {count} 个地点，用 ↑↓ 选择、回车确认。 | 文字 | [place-field-texts.ts:59](../../apps/web/src/pages/book/new/place-field-texts.ts#L59) |
| `place-field.empty` | 已走 key | 没有找到。请换个说法（如酒店的英文名、地址）。 | 空状态 | [place-field-texts.ts:60](../../apps/web/src/pages/book/new/place-field-texts.ts#L60) |
| `place-field.listLabel` | 已走 key | {label}的候选 | 名称 | [place-field-texts.ts:61](../../apps/web/src/pages/book/new/place-field-texts.ts#L61) |
| `place-field.mapUnavailable` | 已走 key | 地图加载不出来（可能是网络原因）。请用上面的搜索找到地址；门牌、楼层等可以写在下单时的「给司机的备注」里。 | 文字 | [place-field-texts.ts:62](../../apps/web/src/pages/book/new/place-field-texts.ts#L62) |
| `place-field.mapGroup` | 已走 key | {label}的地图 | 文字 | [place-field-texts.ts:63](../../apps/web/src/pages/book/new/place-field-texts.ts#L63) |
| `place-field.mapClose` | 已走 key | 收起地图 | 文字 | [place-field-texts.ts:64](../../apps/web/src/pages/book/new/place-field-texts.ts#L64) |
| `place-field.mapOpen` | 已走 key | 在地图上选点 | 文字 | [place-field-texts.ts:65](../../apps/web/src/pages/book/new/place-field-texts.ts#L65) |
| `place-field.placeholder` | 已走 key | 点按输入地址 | 输入框占位 | [place-field-texts.ts:66](../../apps/web/src/pages/book/new/place-field-texts.ts#L66) |

## 多个页面共用：官网订单页各区块（order-sections-texts.ts）

用在：官网（客人预订） · 订单页（查订单、管理订单）；嵌入预订（合作网站上的组件和嵌入页） · 嵌入预订页（合作网站里的预订页）

文件：`apps/web/src/pages/book/order-sections-texts.ts`

| key | 状态 | 中文 | 类型 | 位置 |
| --- | --- | --- | --- | --- |
| `order-sections.airportFallback` | 已走 key | 机场 | 文字 | [order-sections-texts.ts:204](../../apps/web/src/pages/book/order-sections-texts.ts#L204) |
| `order-sections.placeWithCode` | 已走 key | {name}（{code}） | 文字 | [order-sections-texts.ts:205](../../apps/web/src/pages/book/order-sections-texts.ts#L205) |
| `order-sections.cannotPay` | 已走 key | 这张订单现在不能付款了（可能已超过付款期限），订单状态马上会更新。 | 文字 | [order-sections-texts.ts:206](../../apps/web/src/pages/book/order-sections-texts.ts#L206) |
| `order-sections.returnFailed` | 已走 key | 上次付款没有完成，请重新付款。 | 提示 | [order-sections-texts.ts:207](../../apps/web/src/pages/book/order-sections-texts.ts#L207) |
| `order-sections.network` | 已走 key | 付款服务连接失败，这次付款可能没有提交。请检查网络后再点「付款」；同一张订单不会被扣两次。 | 文字 | [order-sections-texts.ts:208](../../apps/web/src/pages/book/order-sections-texts.ts#L208) |
| `order-sections.submittedSucceeded` | 已走 key | 付款成功，等待确认。订单通常几秒钟内确认，页面会自动更新，请不要重复付款。 | 文字 | [order-sections-texts.ts:209](../../apps/web/src/pages/book/order-sections-texts.ts#L209) |
| `order-sections.submittedProcessing` | 已走 key | 银行正在处理这笔付款，处理完订单会自动确认（通常几分钟内），页面会自动更新，请不要重复付款。 | 文字 | [order-sections-texts.ts:210](../../apps/web/src/pages/book/order-sections-texts.ts#L210) |
| `order-sections.submittedSlow` | 已走 key | {head}确认比平时慢：您可以先关掉页面，稍后再打开这个链接查看；有疑问请联系客服。 | 文字 | [order-sections-texts.ts:211](../../apps/web/src/pages/book/order-sections-texts.ts#L211) |
| `order-sections.lastFailed` | 已走 key | 上次付款没有成功：{message} | 提示 | [order-sections-texts.ts:212](../../apps/web/src/pages/book/order-sections-texts.ts#L212) |
| `order-sections.actionPreparePayment` | 已走 key | 准备付款 | 文字 | [order-sections-texts.ts:213](../../apps/web/src/pages/book/order-sections-texts.ts#L213) |
| `order-sections.paymentLoadFailed` | 已走 key | 付款组件加载失败，请检查网络后点「重新加载」。 | 提示 | [order-sections-texts.ts:214](../../apps/web/src/pages/book/order-sections-texts.ts#L214) |
| `order-sections.declined` | 已走 key | 付款没有成功：{message} | 文字 | [order-sections-texts.ts:215](../../apps/web/src/pages/book/order-sections-texts.ts#L215) |
| `order-sections.payFailed` | 已走 key | 付款没有完成。请稍后再试；多次失败请联系客服。 | 提示 | [order-sections-texts.ts:216](../../apps/web/src/pages/book/order-sections-texts.ts#L216) |
| `order-sections.payDue` | 已走 key | 请在当地时间 {due} 前付款，过时订单会自动取消。付款信息由 Stripe 处理，本站不保存卡号。 | 文字 | [order-sections-texts.ts:217](../../apps/web/src/pages/book/order-sections-texts.ts#L217) |
| `order-sections.loadingPayment` | 已走 key | 正在加载付款组件 | 文字 | [order-sections-texts.ts:218](../../apps/web/src/pages/book/order-sections-texts.ts#L218) |
| `order-sections.reload` | 已走 key | 重新加载 | 文字 | [order-sections-texts.ts:219](../../apps/web/src/pages/book/order-sections-texts.ts#L219) |
| `order-sections.confirmPay` | 已走 key | 确认付款 | 文字 | [order-sections-texts.ts:220](../../apps/web/src/pages/book/order-sections-texts.ts#L220) |
| `order-sections.confirmPayQuestion` | 已走 key | 确认付款 {amount}？ | 文字 | [order-sections-texts.ts:221](../../apps/web/src/pages/book/order-sections-texts.ts#L221) |
| `order-sections.bankVerify` | 已走 key | 如果银行要求验证，会弹出银行的验证窗口，请按提示完成。 | 文字 | [order-sections-texts.ts:222](../../apps/web/src/pages/book/order-sections-texts.ts#L222) |
| `order-sections.paying` | 已走 key | 正在付款 | 文字 | [order-sections-texts.ts:223](../../apps/web/src/pages/book/order-sections-texts.ts#L223) |
| `order-sections.back` | 已走 key | 返回 | 文字 | [order-sections-texts.ts:224](../../apps/web/src/pages/book/order-sections-texts.ts#L224) |
| `order-sections.checking` | 已走 key | 正在检查 | 文字 | [order-sections-texts.ts:225](../../apps/web/src/pages/book/order-sections-texts.ts#L225) |
| `order-sections.payAmount` | 已走 key | 付款 {amount} | 文字 | [order-sections-texts.ts:226](../../apps/web/src/pages/book/order-sections-texts.ts#L226) |
| `order-sections.paymentTitle` | 已走 key | 付款 | 标题 | [order-sections-texts.ts:227](../../apps/web/src/pages/book/order-sections-texts.ts#L227) |
| `order-sections.loadingPaymentConfig` | 已走 key | 正在读取付款方式 | 文字 | [order-sections-texts.ts:228](../../apps/web/src/pages/book/order-sections-texts.ts#L228) |
| `order-sections.paymentClosed` | 已走 key | 付款暂未开放：订单已为您保留到当地时间 {due}，到时没有付款会自动取消。付款开放后可以回到这个页面付款。 | 文字 | [order-sections-texts.ts:229](../../apps/web/src/pages/book/order-sections-texts.ts#L229) |
| `order-sections.routePointToPoint` | 已走 key | 点对点 | 文字 | [order-sections-texts.ts:230](../../apps/web/src/pages/book/order-sections-texts.ts#L230) |
| `order-sections.routeCharter` | 已走 key | 包车 | 文字 | [order-sections-texts.ts:231](../../apps/web/src/pages/book/order-sections-texts.ts#L231) |
| `order-sections.routePickupPlace` | 已走 key | 上车地点 | 文字 | [order-sections-texts.ts:232](../../apps/web/src/pages/book/order-sections-texts.ts#L232) |
| `order-sections.routeDropoffPlace` | 已走 key | 下车地点 | 文字 | [order-sections-texts.ts:233](../../apps/web/src/pages/book/order-sections-texts.ts#L233) |
| `order-sections.routeAirportPickup` | 已走 key | 接机 | 文字 | [order-sections-texts.ts:234](../../apps/web/src/pages/book/order-sections-texts.ts#L234) |
| `order-sections.routeAirportDropoff` | 已走 key | 送机 | 文字 | [order-sections-texts.ts:235](../../apps/web/src/pages/book/order-sections-texts.ts#L235) |
| `order-sections.tripTitle` | 已走 key | 行程 | 标题 | [order-sections-texts.ts:236](../../apps/web/src/pages/book/order-sections-texts.ts#L236) |
| `order-sections.stops` | 已走 key | 经停点 | 文字 | [order-sections-texts.ts:237](../../apps/web/src/pages/book/order-sections-texts.ts#L237) |
| `order-sections.charterTrip` | 已走 key | 包车行程 | 文字 | [order-sections-texts.ts:238](../../apps/web/src/pages/book/order-sections-texts.ts#L238) |
| `order-sections.serviceLocalCity` | 已走 key | {time}（{city}当地时间） | 文字 | [order-sections-texts.ts:239](../../apps/web/src/pages/book/order-sections-texts.ts#L239) |
| `order-sections.serviceLocal` | 已走 key | {time}（当地时间） | 文字 | [order-sections-texts.ts:240](../../apps/web/src/pages/book/order-sections-texts.ts#L240) |
| `order-sections.flightNo` | 已走 key | 航班号 | 文字 | [order-sections-texts.ts:241](../../apps/web/src/pages/book/order-sections-texts.ts#L241) |
| `order-sections.vehicle` | 已走 key | 车型 | 文字 | [order-sections-texts.ts:242](../../apps/web/src/pages/book/order-sections-texts.ts#L242) |
| `order-sections.paxLuggage` | 已走 key | 乘客 / 行李 | 文字 | [order-sections-texts.ts:243](../../apps/web/src/pages/book/order-sections-texts.ts#L243) |
| `order-sections.paxLuggageValue` | 已走 key | {passengers} 人 / {luggage} 件 | 文字 | [order-sections-texts.ts:244](../../apps/web/src/pages/book/order-sections-texts.ts#L244) |
| `order-sections.booker` | 已走 key | 预订人 | 文字 | [order-sections-texts.ts:245](../../apps/web/src/pages/book/order-sections-texts.ts#L245) |
| `order-sections.rider` | 已走 key | 乘车人 | 文字 | [order-sections-texts.ts:246](../../apps/web/src/pages/book/order-sections-texts.ts#L246) |
| `order-sections.bookerPhone` | 已走 key | 预订人手机号 | 文字 | [order-sections-texts.ts:247](../../apps/web/src/pages/book/order-sections-texts.ts#L247) |
| `order-sections.riderPhone` | 已走 key | 乘车人手机号 | 文字 | [order-sections-texts.ts:248](../../apps/web/src/pages/book/order-sections-texts.ts#L248) |
| `order-sections.bookerEmail` | 已走 key | 预订人邮箱 | 文字 | [order-sections-texts.ts:249](../../apps/web/src/pages/book/order-sections-texts.ts#L249) |
| `order-sections.riderEmail` | 已走 key | 乘车人邮箱 | 文字 | [order-sections-texts.ts:250](../../apps/web/src/pages/book/order-sections-texts.ts#L250) |
| `order-sections.riderPhoneWhatsapp` | 已走 key | 乘车人电话 / WhatsApp | 文字 | [order-sections-texts.ts:251](../../apps/web/src/pages/book/order-sections-texts.ts#L251) |
| `order-sections.signName` | 已走 key | 举牌姓名 | 名称 | [order-sections-texts.ts:252](../../apps/web/src/pages/book/order-sections-texts.ts#L252) |
| `order-sections.notes` | 已走 key | 备注 | 说明 | [order-sections-texts.ts:253](../../apps/web/src/pages/book/order-sections-texts.ts#L253) |
| `order-sections.total` | 已走 key | 总价 | 文字 | [order-sections-texts.ts:254](../../apps/web/src/pages/book/order-sections-texts.ts#L254) |
| `order-sections.distance` | 已走 key | 公里数 | 文字 | [order-sections-texts.ts:255](../../apps/web/src/pages/book/order-sections-texts.ts#L255) |
| `order-sections.feeNote` | 已走 key | 费用说明 | 说明 | [order-sections-texts.ts:256](../../apps/web/src/pages/book/order-sections-texts.ts#L256) |
| `order-sections.freeWait` | 已走 key | 免费等待 | 文字 | [order-sections-texts.ts:257](../../apps/web/src/pages/book/order-sections-texts.ts#L257) |
| `order-sections.operator` | 已走 key | 服务方 | 文字 | [order-sections-texts.ts:258](../../apps/web/src/pages/book/order-sections-texts.ts#L258) |
| `order-sections.timelineTitle` | 已走 key | 订单进度 | 标题 | [order-sections-texts.ts:259](../../apps/web/src/pages/book/order-sections-texts.ts#L259) |
| `order-sections.driverTitle` | 已走 key | 司机和车辆 | 标题 | [order-sections-texts.ts:260](../../apps/web/src/pages/book/order-sections-texts.ts#L260) |
| `order-sections.driver` | 已走 key | 司机 | 文字 | [order-sections-texts.ts:261](../../apps/web/src/pages/book/order-sections-texts.ts#L261) |
| `order-sections.driverPhone` | 已走 key | 司机电话 | 文字 | [order-sections-texts.ts:262](../../apps/web/src/pages/book/order-sections-texts.ts#L262) |
| `order-sections.driverPhoneLater` | 已走 key | 用车前 24 小时显示 | 文字 | [order-sections-texts.ts:263](../../apps/web/src/pages/book/order-sections-texts.ts#L263) |
| `order-sections.vehicleFact` | 已走 key | 车辆 | 文字 | [order-sections-texts.ts:264](../../apps/web/src/pages/book/order-sections-texts.ts#L264) |
| `order-sections.landedOk` | 已走 key | 已确认落地，司机会按这个时间开始免费等待。 | 文字 | [order-sections-texts.ts:265](../../apps/web/src/pages/book/order-sections-texts.ts#L265) |
| `order-sections.landingTooEarly` | 已走 key | 离航班计划到达还早，落地后再点「我已落地」。 | 文字 | [order-sections-texts.ts:266](../../apps/web/src/pages/book/order-sections-texts.ts#L266) |
| `order-sections.actionLanded` | 已走 key | 确认落地 | 文字 | [order-sections-texts.ts:267](../../apps/web/src/pages/book/order-sections-texts.ts#L267) |
| `order-sections.landingTitle` | 已走 key | 航班落地 | 标题 | [order-sections-texts.ts:268](../../apps/web/src/pages/book/order-sections-texts.ts#L268) |
| `order-sections.landingScheduled` | 已走 key | 计划到达：当地时间 {time} | 文字 | [order-sections-texts.ts:269](../../apps/web/src/pages/book/order-sections-texts.ts#L269) |
| `order-sections.landingReported` | 已走 key | 您已确认落地：当地时间 {time}。 | 文字 | [order-sections-texts.ts:270](../../apps/web/src/pages/book/order-sections-texts.ts#L270) |
| `order-sections.landingUnpaid` | 已走 key | 付款后，航班落地时可以在这里点「我已落地」。 | 文字 | [order-sections-texts.ts:271](../../apps/web/src/pages/book/order-sections-texts.ts#L271) |
| `order-sections.landingTooEarlyHint` | 已走 key | 航班落地后请点「我已落地」，司机按这个时间开始免费等待。当地时间 {time} 起可以点。 | 说明 | [order-sections-texts.ts:272](../../apps/web/src/pages/book/order-sections-texts.ts#L272) |
| `order-sections.confirmLanded` | 已走 key | 确认已落地 | 文字 | [order-sections-texts.ts:273](../../apps/web/src/pages/book/order-sections-texts.ts#L273) |
| `order-sections.confirmLandedQuestion` | 已走 key | 确认您的航班已经落地？时间按现在记录，提交后不能修改。 | 文字 | [order-sections-texts.ts:274](../../apps/web/src/pages/book/order-sections-texts.ts#L274) |
| `order-sections.submitting` | 已走 key | 正在提交 | 文字 | [order-sections-texts.ts:275](../../apps/web/src/pages/book/order-sections-texts.ts#L275) |
| `order-sections.notYet` | 已走 key | 还没有 | 文字 | [order-sections-texts.ts:276](../../apps/web/src/pages/book/order-sections-texts.ts#L276) |
| `order-sections.landingHint` | 已走 key | 落地后点一下，司机会按这个时间开始免费等待，并知道您快出来了。 | 说明 | [order-sections-texts.ts:277](../../apps/web/src/pages/book/order-sections-texts.ts#L277) |
| `order-sections.landed` | 已走 key | 我已落地 | 文字 | [order-sections-texts.ts:278](../../apps/web/src/pages/book/order-sections-texts.ts#L278) |
| `order-sections.disputeReasonMissing` | 已走 key | 请写一下为什么有异议，如「司机没有等那么久」 | 提示 | [order-sections-texts.ts:279](../../apps/web/src/pages/book/order-sections-texts.ts#L279) |
| `order-sections.disputeSent` | 已走 key | 异议已提交，这一项先不扣款，平台审核后会通知您。 | 文字 | [order-sections-texts.ts:280](../../apps/web/src/pages/book/order-sections-texts.ts#L280) |
| `order-sections.actionDispute` | 已走 key | 提交异议 | 文字 | [order-sections-texts.ts:281](../../apps/web/src/pages/book/order-sections-texts.ts#L281) |
| `order-sections.disputeDeadline` | 已走 key | 如果有异议，请在当地时间 {time} 前提出；没有异议到时会从下单时保存的银行卡扣款。 | 文字 | [order-sections-texts.ts:282](../../apps/web/src/pages/book/order-sections-texts.ts#L282) |
| `order-sections.disputeReason` | 已走 key | 异议的理由 | 提示 | [order-sections-texts.ts:283](../../apps/web/src/pages/book/order-sections-texts.ts#L283) |
| `order-sections.disputeHint` | 已走 key | 写清楚哪里不对，平台审核时会看。 | 说明 | [order-sections-texts.ts:284](../../apps/web/src/pages/book/order-sections-texts.ts#L284) |
| `order-sections.submitDispute` | 已走 key | 提交异议 | 文字 | [order-sections-texts.ts:285](../../apps/web/src/pages/book/order-sections-texts.ts#L285) |
| `order-sections.cancel` | 已走 key | 取消 | 按钮 | [order-sections-texts.ts:286](../../apps/web/src/pages/book/order-sections-texts.ts#L286) |
| `order-sections.raiseDispute` | 已走 key | 提异议 | 文字 | [order-sections-texts.ts:287](../../apps/web/src/pages/book/order-sections-texts.ts#L287) |
| `order-sections.chargesTitle` | 已走 key | 服务后的费用 | 标题 | [order-sections-texts.ts:288](../../apps/web/src/pages/book/order-sections-texts.ts#L288) |
| `order-sections.chargesIntro` | 已走 key | 服务结束后，司机报了下面的费用（附凭证）。提交后 48 小时内可以提异议；有异议的先不扣款，由平台审核。 | 说明 | [order-sections-texts.ts:289](../../apps/web/src/pages/book/order-sections-texts.ts#L289) |
| `order-sections.errPickupEmpty` | 已走 key | 上车地址不能为空 | 空状态 | [order-sections-texts.ts:290](../../apps/web/src/pages/book/order-sections-texts.ts#L290) |
| `order-sections.errDropoffEmpty` | 已走 key | 下车地址不能为空 | 空状态 | [order-sections-texts.ts:291](../../apps/web/src/pages/book/order-sections-texts.ts#L291) |
| `order-sections.errPassengers` | 已走 key | 人数填 1 以上的整数 | 文字 | [order-sections-texts.ts:292](../../apps/web/src/pages/book/order-sections-texts.ts#L292) |
| `order-sections.errLuggage` | 已走 key | 行李填 0 以上的整数 | 文字 | [order-sections-texts.ts:293](../../apps/web/src/pages/book/order-sections-texts.ts#L293) |
| `order-sections.errDateTime` | 已走 key | 用车日期和时间写得不对 | 文字 | [order-sections-texts.ts:294](../../apps/web/src/pages/book/order-sections-texts.ts#L294) |
| `order-sections.errName` | 已走 key | 请填写乘车人姓名 | 名称 | [order-sections-texts.ts:295](../../apps/web/src/pages/book/order-sections-texts.ts#L295) |
| `order-sections.errPhone` | 已走 key | 请填写带国家码的手机号，如 +81 90-1234-5678、+86 138 0000 0000 | 文字 | [order-sections-texts.ts:296](../../apps/web/src/pages/book/order-sections-texts.ts#L296) |
| `order-sections.errEmail` | 已走 key | 请填写正确的邮箱，如 name@example.com | 文字 | [order-sections-texts.ts:297](../../apps/web/src/pages/book/order-sections-texts.ts#L297) |
| `order-sections.errFlightRequired` | 已走 key | 接机要填航班号，司机按航班落地时间等候 | 提示 | [order-sections-texts.ts:298](../../apps/web/src/pages/book/order-sections-texts.ts#L298) |
| `order-sections.errFlightFormat` | 已走 key | 航班号的格式不对，如 NH211、MU523 | 文字 | [order-sections-texts.ts:299](../../apps/web/src/pages/book/order-sections-texts.ts#L299) |
| `order-sections.errPickupAddress` | 已走 key | 请填写上车的地址或酒店名 | 文字 | [order-sections-texts.ts:300](../../apps/web/src/pages/book/order-sections-texts.ts#L300) |
| `order-sections.errDropoffAddress` | 已走 key | 请填写下车的地址或酒店名 | 文字 | [order-sections-texts.ts:301](../../apps/web/src/pages/book/order-sections-texts.ts#L301) |
| `order-sections.errDate` | 已走 key | 请选择日期 | 文字 | [order-sections-texts.ts:302](../../apps/web/src/pages/book/order-sections-texts.ts#L302) |
| `order-sections.errTime` | 已走 key | 请选择时间 | 文字 | [order-sections-texts.ts:303](../../apps/web/src/pages/book/order-sections-texts.ts#L303) |
| `order-sections.errTimeMissing` | 已走 key | 这个时间在当地不存在（夏令时调整），请换一个时间 | 文字 | [order-sections-texts.ts:304](../../apps/web/src/pages/book/order-sections-texts.ts#L304) |
| `order-sections.errTimePassed` | 已走 key | 这个时间已经过了，请选一个以后的时间 | 文字 | [order-sections-texts.ts:305](../../apps/web/src/pages/book/order-sections-texts.ts#L305) |
| `order-sections.errAddressTooLong` | 已走 key | 地址太长了，最多 {max} 个字，写酒店名或主要地址就可以 | 文字 | [order-sections-texts.ts:306](../../apps/web/src/pages/book/order-sections-texts.ts#L306) |
| `order-sections.errNameTooLong` | 已走 key | 姓名太长了，最多 {max} 个字 | 文字 | [order-sections-texts.ts:307](../../apps/web/src/pages/book/order-sections-texts.ts#L307) |
| `order-sections.errPhoneRequired` | 已走 key | 请填写带国家码的手机号，如 +81 90-1234-5678 | 提示 | [order-sections-texts.ts:308](../../apps/web/src/pages/book/order-sections-texts.ts#L308) |
| `order-sections.errEmailRequired` | 已走 key | 请填写邮箱，如 name@example.com | 提示 | [order-sections-texts.ts:309](../../apps/web/src/pages/book/order-sections-texts.ts#L309) |
| `order-sections.errEmailTooLong` | 已走 key | 邮箱太长了，最多 {max} 个字符 | 文字 | [order-sections-texts.ts:310](../../apps/web/src/pages/book/order-sections-texts.ts#L310) |
| `order-sections.errTimeInvalid` | 已走 key | 用车日期和时间写得不对，请重新选择 | 提示 | [order-sections-texts.ts:311](../../apps/web/src/pages/book/order-sections-texts.ts#L311) |
| `order-sections.errPassengersRequired` | 已走 key | 请填写人数 | 提示 | [order-sections-texts.ts:312](../../apps/web/src/pages/book/order-sections-texts.ts#L312) |
| `order-sections.errNotesTooLong` | 已走 key | 备注太长了，最多 {max} 个字，请删短一些 | 说明 | [order-sections-texts.ts:313](../../apps/web/src/pages/book/order-sections-texts.ts#L313) |
| `order-sections.errFieldGeneric` | 已走 key | {field}没有通过检查，请检查后再提交 | 文字 | [order-sections-texts.ts:314](../../apps/web/src/pages/book/order-sections-texts.ts#L314) |
| `order-sections.label.name` | 已走 key | 姓名 | 名称 | [order-sections-texts.ts:315](../../apps/web/src/pages/book/order-sections-texts.ts#L315) |
| `order-sections.label.phone` | 已走 key | 手机号 | 文字 | [order-sections-texts.ts:316](../../apps/web/src/pages/book/order-sections-texts.ts#L316) |
| `order-sections.label.email` | 已走 key | 邮箱 | 文字 | [order-sections-texts.ts:317](../../apps/web/src/pages/book/order-sections-texts.ts#L317) |
| `order-sections.label.flightNo` | 已走 key | 航班号 | 文字 | [order-sections-texts.ts:318](../../apps/web/src/pages/book/order-sections-texts.ts#L318) |
| `order-sections.label.flightKind` | 已走 key | 航班类型 | 文字 | [order-sections-texts.ts:319](../../apps/web/src/pages/book/order-sections-texts.ts#L319) |
| `order-sections.label.pickupAddress` | 已走 key | 上车地址 | 文字 | [order-sections-texts.ts:320](../../apps/web/src/pages/book/order-sections-texts.ts#L320) |
| `order-sections.label.dropoffAddress` | 已走 key | 下车地址 | 文字 | [order-sections-texts.ts:321](../../apps/web/src/pages/book/order-sections-texts.ts#L321) |
| `order-sections.label.date` | 已走 key | 日期 | 文字 | [order-sections-texts.ts:322](../../apps/web/src/pages/book/order-sections-texts.ts#L322) |
| `order-sections.label.time` | 已走 key | 时间 | 文字 | [order-sections-texts.ts:323](../../apps/web/src/pages/book/order-sections-texts.ts#L323) |
| `order-sections.label.passengers` | 已走 key | 人数 | 文字 | [order-sections-texts.ts:324](../../apps/web/src/pages/book/order-sections-texts.ts#L324) |
| `order-sections.label.luggage` | 已走 key | 行李 | 文字 | [order-sections-texts.ts:325](../../apps/web/src/pages/book/order-sections-texts.ts#L325) |
| `order-sections.label.notes` | 已走 key | 备注 | 说明 | [order-sections-texts.ts:326](../../apps/web/src/pages/book/order-sections-texts.ts#L326) |
| `order-sections.formIncomplete` | 已走 key | 有几项没有填好，请看标红的地方。 | 文字 | [order-sections-texts.ts:327](../../apps/web/src/pages/book/order-sections-texts.ts#L327) |
| `order-sections.noChange` | 已走 key | 没有改动。 | 文字 | [order-sections-texts.ts:328](../../apps/web/src/pages/book/order-sections-texts.ts#L328) |
| `order-sections.changeApplied` | 已走 key | 已修改。 | 文字 | [order-sections-texts.ts:329](../../apps/web/src/pages/book/order-sections-texts.ts#L329) |
| `order-sections.changePending` | 已走 key | 修改已提交，等服务方确认。确认之前原预约仍然有效，结果会发邮件告诉您，也会显示在这里。 | 文字 | [order-sections-texts.ts:330](../../apps/web/src/pages/book/order-sections-texts.ts#L330) |
| `order-sections.changePendingContact` | 已走 key | 修改已提交，等服务方确认。确认之前原预约仍然有效，结果会发邮件告诉您，也会显示在这里。姓名、电话、邮箱、备注的修改已直接生效。 | 文字 | [order-sections-texts.ts:331](../../apps/web/src/pages/book/order-sections-texts.ts#L331) |
| `order-sections.changeCharging` | 已走 key | 正在补收差价，稍后查看结果。 | 文字 | [order-sections-texts.ts:332](../../apps/web/src/pages/book/order-sections-texts.ts#L332) |
| `order-sections.versionConflict` | 已走 key | 订单刚刚有了变化，请刷新页面后再改一次。 | 文字 | [order-sections-texts.ts:333](../../apps/web/src/pages/book/order-sections-texts.ts#L333) |
| `order-sections.changeInProgress` | 已走 key | 上一次的修改还在等服务方确认。姓名、电话、邮箱随时可以直接改，备注在免费取消期内可以改，其他内容要等这次有结果。 | 文字 | [order-sections-texts.ts:334](../../apps/web/src/pages/book/order-sections-texts.ts#L334) |
| `order-sections.serverFieldsFailed` | 已走 key | 有几项没有通过检查，请看标红的地方。 | 提示 | [order-sections-texts.ts:335](../../apps/web/src/pages/book/order-sections-texts.ts#L335) |
| `order-sections.serverRejected` | 已走 key | 提交的内容不符合要求，请检查后重试。 | 文字 | [order-sections-texts.ts:336](../../apps/web/src/pages/book/order-sections-texts.ts#L336) |
| `order-sections.changeDeclined` | 已走 key | 改期后价格变高，补差价没有扣款成功，订单没有修改。可以换一个时间，或取消后重新预订。 | 文字 | [order-sections-texts.ts:337](../../apps/web/src/pages/book/order-sections-texts.ts#L337) |
| `order-sections.actionChange` | 已走 key | 修改订单 | 文字 | [order-sections-texts.ts:338](../../apps/web/src/pages/book/order-sections-texts.ts#L338) |
| `order-sections.changeTitle` | 已走 key | 修改订单 | 标题 | [order-sections-texts.ts:339](../../apps/web/src/pages/book/order-sections-texts.ts#L339) |
| `order-sections.pendingChangeAlert` | 已走 key | 修改待确认：服务方确认之前，原预约仍然有效，用车时间和其他内容都不变。姓名、电话、邮箱随时可以改，备注在免费取消期内可以改，其他内容要等这次有结果。 | 文字 | [order-sections-texts.ts:340](../../apps/web/src/pages/book/order-sections-texts.ts#L340) |
| `order-sections.declinedFreeCancel` | 已走 key | 您的修改没有通过，原预约不变，补过的差价会原路退回。如果不想继续用车，可以在下面免费取消。 | 按钮 | [order-sections-texts.ts:341](../../apps/web/src/pages/book/order-sections-texts.ts#L341) |
| `order-sections.declinedPolicyCancel` | 已走 key | 您的修改没有通过，原预约不变，补过的差价会原路退回。如果不想继续用车，可以按取消政策在下面取消。 | 按钮 | [order-sections-texts.ts:342](../../apps/web/src/pages/book/order-sections-texts.ts#L342) |
| `order-sections.declinedPlain` | 已走 key | 您的修改没有通过，原预约不变，补过的差价会原路退回。 | 文字 | [order-sections-texts.ts:343](../../apps/web/src/pages/book/order-sections-texts.ts#L343) |
| `order-sections.fieldSeparator` | 已走 key | 、 | 文字 | [order-sections-texts.ts:344](../../apps/web/src/pages/book/order-sections-texts.ts#L344) |
| `order-sections.priceCharge` | 已走 key | 补收 {amount} | 文字 | [order-sections-texts.ts:345](../../apps/web/src/pages/book/order-sections-texts.ts#L345) |
| `order-sections.priceRefund` | 已走 key | 退还 {amount} | 文字 | [order-sections-texts.ts:346](../../apps/web/src/pages/book/order-sections-texts.ts#L346) |
| `order-sections.changeIntroFlight` | 已走 key | 乘车人、航班号随时可以改；地址、备注、人数行李和用车时间在免费取消期内可以改，改时间会按新时间重新计价（多退少补）。换车型请取消后重新预订。 | 说明 | [order-sections-texts.ts:347](../../apps/web/src/pages/book/order-sections-texts.ts#L347) |
| `order-sections.changeIntro` | 已走 key | 乘车人随时可以改；地址、备注、人数行李和用车时间在免费取消期内可以改，改时间会按新时间重新计价（多退少补）。换车型请取消后重新预订。 | 说明 | [order-sections-texts.ts:348](../../apps/web/src/pages/book/order-sections-texts.ts#L348) |
| `order-sections.openChange` | 已走 key | 修改订单 | 文字 | [order-sections-texts.ts:349](../../apps/web/src/pages/book/order-sections-texts.ts#L349) |
| `order-sections.riderName` | 已走 key | 乘车人姓名 | 名称 | [order-sections-texts.ts:350](../../apps/web/src/pages/book/order-sections-texts.ts#L350) |
| `order-sections.phoneLabel` | 已走 key | 手机号（含国家码） | 名称 | [order-sections-texts.ts:351](../../apps/web/src/pages/book/order-sections-texts.ts#L351) |
| `order-sections.phoneHint` | 已走 key | 以 + 和国家码开头，如 +81 90-1234-5678 | 说明 | [order-sections-texts.ts:352](../../apps/web/src/pages/book/order-sections-texts.ts#L352) |
| `order-sections.emailLabel` | 已走 key | 邮箱 | 名称 | [order-sections-texts.ts:353](../../apps/web/src/pages/book/order-sections-texts.ts#L353) |
| `order-sections.flightLabel` | 已走 key | 航班号 | 名称 | [order-sections-texts.ts:354](../../apps/web/src/pages/book/order-sections-texts.ts#L354) |
| `order-sections.flightOptional` | 已走 key | 航班号（选填） | 文字 | [order-sections-texts.ts:355](../../apps/web/src/pages/book/order-sections-texts.ts#L355) |
| `order-sections.flightHint` | 已走 key | 如 NH211 | 说明 | [order-sections-texts.ts:356](../../apps/web/src/pages/book/order-sections-texts.ts#L356) |
| `order-sections.p2pFlightHint` | 已走 key | 如 NH211。清空表示不是从机场接人，免费等待回到商品的设置 | 说明 | [order-sections-texts.ts:357](../../apps/web/src/pages/book/order-sections-texts.ts#L357) |
| `order-sections.flightKindDispatched` | 已走 key | 已派车，免费等待不再变化 | 文字 | [order-sections-texts.ts:358](../../apps/web/src/pages/book/order-sections-texts.ts#L358) |
| `order-sections.passengersLabel` | 已走 key | 人数 | 名称 | [order-sections-texts.ts:359](../../apps/web/src/pages/book/order-sections-texts.ts#L359) |
| `order-sections.luggageLabel` | 已走 key | 行李（件） | 名称 | [order-sections-texts.ts:360](../../apps/web/src/pages/book/order-sections-texts.ts#L360) |
| `order-sections.notesLabel` | 已走 key | 备注（选填） | 名称 | [order-sections-texts.ts:361](../../apps/web/src/pages/book/order-sections-texts.ts#L361) |
| `order-sections.notesMax` | 已走 key | 最多 {max} 字 | 说明 | [order-sections-texts.ts:362](../../apps/web/src/pages/book/order-sections-texts.ts#L362) |
| `order-sections.submitChange` | 已走 key | 提交修改 | 文字 | [order-sections-texts.ts:363](../../apps/web/src/pages/book/order-sections-texts.ts#L363) |
| `order-sections.keepUnchanged` | 已走 key | 不改了 | 文字 | [order-sections-texts.ts:364](../../apps/web/src/pages/book/order-sections-texts.ts#L364) |
| `order-sections.feeUnpaid` | 已走 key | 订单还没有付款，取消不收任何费用。 | 文字 | [order-sections-texts.ts:365](../../apps/web/src/pages/book/order-sections-texts.ts#L365) |
| `order-sections.feeFree` | 已走 key | 按取消政策，现在取消免费，全额退还 {refund}，原路退回银行卡。 | 文字 | [order-sections-texts.ts:366](../../apps/web/src/pages/book/order-sections-texts.ts#L366) |
| `order-sections.feeNoRefund` | 已走 key | 按取消政策，现在取消不退款（取消费 {fee}）。 | 文字 | [order-sections-texts.ts:367](../../apps/web/src/pages/book/order-sections-texts.ts#L367) |
| `order-sections.feeSome` | 已走 key | 按取消政策，现在取消扣 {fee}，退还 {refund}，原路退回银行卡。 | 文字 | [order-sections-texts.ts:368](../../apps/web/src/pages/book/order-sections-texts.ts#L368) |
| `order-sections.refund.pending` | 已走 key | 退款处理中（几天内到账） | 文字 | [order-sections-texts.ts:369](../../apps/web/src/pages/book/order-sections-texts.ts#L369) |
| `order-sections.refund.succeeded` | 已走 key | 已退款 | 文字 | [order-sections-texts.ts:370](../../apps/web/src/pages/book/order-sections-texts.ts#L370) |
| `order-sections.refund.failed` | 已走 key | 退款遇到问题，平台财务会处理并联系您 | 提示 | [order-sections-texts.ts:371](../../apps/web/src/pages/book/order-sections-texts.ts#L371) |
| `order-sections.cancelledTitle` | 已走 key | 取消 | 标题 | [order-sections-texts.ts:372](../../apps/web/src/pages/book/order-sections-texts.ts#L372) |
| `order-sections.cancelReason` | 已走 key | 取消原因 | 提示 | [order-sections-texts.ts:373](../../apps/web/src/pages/book/order-sections-texts.ts#L373) |
| `order-sections.cancelledFallback` | 已走 key | 已取消 | 文字 | [order-sections-texts.ts:374](../../apps/web/src/pages/book/order-sections-texts.ts#L374) |
| `order-sections.cancelFee` | 已走 key | 取消费 | 文字 | [order-sections-texts.ts:375](../../apps/web/src/pages/book/order-sections-texts.ts#L375) |
| `order-sections.refundFact` | 已走 key | 退款 | 文字 | [order-sections-texts.ts:376](../../apps/web/src/pages/book/order-sections-texts.ts#L376) |
| `order-sections.refundWithStatus` | 已走 key | {amount}（{status}） | 文字 | [order-sections-texts.ts:377](../../apps/web/src/pages/book/order-sections-texts.ts#L377) |
| `order-sections.notCancellableOnline` | 已走 key | 这张订单现在不能在网上取消了，请联系客服。 | 文字 | [order-sections-texts.ts:378](../../apps/web/src/pages/book/order-sections-texts.ts#L378) |
| `order-sections.actionCancelFee` | 已走 key | 计算退款 | 文字 | [order-sections-texts.ts:379](../../apps/web/src/pages/book/order-sections-texts.ts#L379) |
| `order-sections.cancelDone` | 已走 key | 订单已取消。 | 文字 | [order-sections-texts.ts:380](../../apps/web/src/pages/book/order-sections-texts.ts#L380) |
| `order-sections.actionCancel` | 已走 key | 取消订单 | 按钮 | [order-sections-texts.ts:381](../../apps/web/src/pages/book/order-sections-texts.ts#L381) |
| `order-sections.cancelTitle` | 已走 key | 取消订单 | 标题 | [order-sections-texts.ts:382](../../apps/web/src/pages/book/order-sections-texts.ts#L382) |
| `order-sections.cancelPolicy` | 已走 key | 取消政策：{policy}（按订单总价计算）。 | 文字 | [order-sections-texts.ts:383](../../apps/web/src/pages/book/order-sections-texts.ts#L383) |
| `order-sections.calculating` | 已走 key | 正在计算 | 文字 | [order-sections-texts.ts:384](../../apps/web/src/pages/book/order-sections-texts.ts#L384) |
| `order-sections.cancelOrder` | 已走 key | 取消订单 | 文字 | [order-sections-texts.ts:385](../../apps/web/src/pages/book/order-sections-texts.ts#L385) |
| `order-sections.freeCancelChange` | 已走 key | 修改没有被确认，免费取消 | 文字 | [order-sections-texts.ts:386](../../apps/web/src/pages/book/order-sections-texts.ts#L386) |
| `order-sections.confirmCancel` | 已走 key | 确认取消订单 | 按钮 | [order-sections-texts.ts:387](../../apps/web/src/pages/book/order-sections-texts.ts#L387) |
| `order-sections.cancelIrreversible` | 已走 key | 取消后不能恢复，要用车需要重新预订。 | 文字 | [order-sections-texts.ts:388](../../apps/web/src/pages/book/order-sections-texts.ts#L388) |
| `order-sections.cancelling` | 已走 key | 正在取消 | 文字 | [order-sections-texts.ts:389](../../apps/web/src/pages/book/order-sections-texts.ts#L389) |
| `order-sections.keepOrder` | 已走 key | 不取消了 | 文字 | [order-sections-texts.ts:390](../../apps/web/src/pages/book/order-sections-texts.ts#L390) |
| `order-sections.helpTitle` | 已走 key | 需要帮助 | 标题 | [order-sections-texts.ts:391](../../apps/web/src/pages/book/order-sections-texts.ts#L391) |
| `order-sections.helpBody` | 已走 key | 对订单有疑问、找不到司机，或者要改网上改不了的内容，请打电话给客服。 | 说明 | [order-sections-texts.ts:392](../../apps/web/src/pages/book/order-sections-texts.ts#L392) |
| `order-sections.callSupport` | 已走 key | 打电话给客服 {phone} | 文字 | [order-sections-texts.ts:393](../../apps/web/src/pages/book/order-sections-texts.ts#L393) |
| `order-sections.helpOrderNo` | 已走 key | 联系时请提供订单号 {orderNo}。 | 说明 | [order-sections-texts.ts:394](../../apps/web/src/pages/book/order-sections-texts.ts#L394) |
