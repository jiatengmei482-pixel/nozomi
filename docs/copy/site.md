# 官网（客人预订）

由 `pnpm copy:export` 从代码生成，不要手改。本区域共 588 条：写死 352 条，已走 key 236 条。列的意思见 [README](README.md)。

## 页面

- [预订页（/book）](#预订页book)（1 条）
- [多日行程报价页（/book/trip）](#多日行程报价页booktrip)（5 条）
- [订单页（查订单、管理订单）](#订单页查订单管理订单)（71 条）
- [法律文案（特定商取引法に基づく表記、キャンセルポリシー、プライバシーポリシー）](#法律文案特定商取引法に基づく表記キャンセルポリシープライバシーポリシー)（92 条）
- [多个页面共用：官网报不出价时「留下联系方式、人工报价」（manual-quote-form.ts）](#多个页面共用官网报不出价时留下联系方式人工报价manual-quote-formts)（1 条）
- [多个页面共用：官网报不出价时的「留下联系方式、人工报价」和「通过 What…（ManualQuote.tsx）](#多个页面共用官网报不出价时的留下联系方式人工报价和通过-whatmanualquotetsx)（1 条）
- [多个页面共用：官网订单页的各个区块（OrderSections.tsx）](#多个页面共用官网订单页的各个区块ordersectionstsx)（181 条）
- [多个页面共用：官网的地图选点（book-form-texts.ts）](#多个页面共用官网的地图选点book-form-textsts)（13 条）
- [多个页面共用：预订页 /book 四步主组件（book-page-texts.ts）](#多个页面共用预订页-book-四步主组件book-page-textsts)（129 条）
- [多个页面共用：新预订页 /book 四步里的各个小块（book-parts-texts.ts）](#多个页面共用新预订页-book-四步里的各个小块book-parts-textsts)（67 条）
- [多个页面共用：地址框（place-field-texts.ts）](#多个页面共用地址框place-field-textsts)（27 条）

## 预订页（/book）

文件：`apps/web/src/lib/terminal-from-name.ts`

| key | 状态 | 中文 | 类型 | 位置 |
| --- | --- | --- | --- | --- |
| `terminal-from-name.b735a89e` | 写死 | (\\d{1,2}\|\[一二三四五六七八九\]) | 文字 | [terminal-from-name.ts:12](../../apps/web/src/lib/terminal-from-name.ts#L12) |

## 多日行程报价页（/book/trip）

文件：`apps/web/src/lib/trip-ai.ts`、`apps/web/src/pages/book/trip/TripQuoteResult.tsx`

| key | 状态 | 中文 | 类型 | 位置 |
| --- | --- | --- | --- | --- |
| `trip-ai.1c6af00e` | 写死 | {…} 月 {…} 日 | 文字 | [trip-ai.ts:125](../../apps/web/src/lib/trip-ai.ts#L125) |
| `trip-ai.e1969ab0` | 写死 | {rest} 分钟 | 文字 | [trip-ai.ts:132](../../apps/web/src/lib/trip-ai.ts#L132) |
| `trip-ai.0c025e01` | 写死 | {hours} 小时 | 文字 | [trip-ai.ts:133](../../apps/web/src/lib/trip-ai.ts#L133) |
| `trip-ai.67fabc3a` | 写死 | {hours} 小时 {rest} 分钟 | 文字 | [trip-ai.ts:133](../../apps/web/src/lib/trip-ai.ts#L133) |
| `TripQuoteResult.ae44d7c5` | 写死 | {…} 月 {…} 日 | 文字 | [TripQuoteResult.tsx:52](../../apps/web/src/pages/book/trip/TripQuoteResult.tsx#L52) |

## 订单页（查订单、管理订单）

文件：`apps/web/src/pages/book/FeedbackSection.tsx`、`apps/web/src/pages/book/OrderPage.tsx`

| key | 状态 | 中文 | 类型 | 位置 |
| --- | --- | --- | --- | --- |
| `FeedbackSection.df5a203d` | 写死 | 已提交。平台一般 2 小时内答复（用车当天的 15 分钟内），3 个工作日内处理完；答复会显示在这里，请稍后回到这个页面查看。 | 文字 | [FeedbackSection.tsx:25](../../apps/web/src/pages/book/FeedbackSection.tsx#L25) |
| `FeedbackSection.71d81294` | 写死 | 已超过投诉时限：服务结束后 14 天内可以投诉。如果还有问题，请联系客服。 | 提示 | [FeedbackSection.tsx:28](../../apps/web/src/pages/book/FeedbackSection.tsx#L28) |
| `FeedbackSection.e77fd494` | 写死 | 这张订单的反馈次数已达上限，请直接联系客服。 | 提示 | [FeedbackSection.tsx:29](../../apps/web/src/pages/book/FeedbackSection.tsx#L29) |
| `FeedbackSection.195de9aa` | 写死 | 提交 | 文字 | [FeedbackSection.tsx:30](../../apps/web/src/pages/book/FeedbackSection.tsx#L30)、178 行 |
| `FeedbackSection.c3944156` | 写死 | 反馈 | 正文 | [FeedbackSection.tsx:39](../../apps/web/src/pages/book/FeedbackSection.tsx#L39) |
| `FeedbackSection.2e7b049f` | 写死 | 编号 {ticket\_no} · 提交于 {…} | 正文 | [FeedbackSection.tsx:42](../../apps/web/src/pages/book/FeedbackSection.tsx#L42) |
| `FeedbackSection.09ab5fab` | 写死 | 补偿 {…} | 正文 | [FeedbackSection.tsx:46](../../apps/web/src/pages/book/FeedbackSection.tsx#L46) |
| `FeedbackSection.5517d964` | 写死 | ，其中 {…} 原路退回您的银行卡 | 正文 | [FeedbackSection.tsx:47](../../apps/web/src/pages/book/FeedbackSection.tsx#L47) |
| `FeedbackSection.0239a87d` | 写死 | ，{…} 由平台另行支付{…} | 正文 | [FeedbackSection.tsx:48](../../apps/web/src/pages/book/FeedbackSection.tsx#L48) |
| `FeedbackSection.12da934b` | 写死 | （处理中） | 正文 | [FeedbackSection.tsx:48](../../apps/web/src/pages/book/FeedbackSection.tsx#L48) |
| `FeedbackSection.d7dbd261` | 写死 | （已支付） | 正文 | [FeedbackSection.tsx:48](../../apps/web/src/pages/book/FeedbackSection.tsx#L48) |
| `FeedbackSection.b377841f` | 写死 | 平台对「{subject}」的回复 | 读屏说明 | [FeedbackSection.tsx:53](../../apps/web/src/pages/book/FeedbackSection.tsx#L53) |
| `FeedbackSection.00ec19b3` | 写死 | 平台的回复 · {…} | 正文 | [FeedbackSection.tsx:56](../../apps/web/src/pages/book/FeedbackSection.tsx#L56) |
| `FeedbackSection.f4eaa4dc` | 写死 | 请选择是哪类问题 | 文字 | [FeedbackSection.tsx:95](../../apps/web/src/pages/book/FeedbackSection.tsx#L95) |
| `FeedbackSection.0e7f9a18` | 写死 | 请用一句话写是什么问题 | 文字 | [FeedbackSection.tsx:96](../../apps/web/src/pages/book/FeedbackSection.tsx#L96) |
| `FeedbackSection.40bb08de` | 写死 | 请写清楚经过，方便平台核实 | 文字 | [FeedbackSection.tsx:97](../../apps/web/src/pages/book/FeedbackSection.tsx#L97) |
| `FeedbackSection.3ae301af` | 写死 | {FEEDBACK\_SUBMITTED\_TEXT}（编号 {ticket\_no}） | 文字 | [FeedbackSection.tsx:108](../../apps/web/src/pages/book/FeedbackSection.tsx#L108) |
| `FeedbackSection.2023efbb` | 写死 | 投诉和反馈 | 标题 | [FeedbackSection.tsx:124](../../apps/web/src/pages/book/FeedbackSection.tsx#L124) |
| `FeedbackSection.c0fd2955` | 写死 | 对这次用车不满意、东西落在车上，或者有别的问题，可以在这里告诉平台。平台核实后会在这里答复；投诉成立的按统一的赔付标准补偿。 | 正文 | [FeedbackSection.tsx:125](../../apps/web/src/pages/book/FeedbackSection.tsx#L125) |
| `FeedbackSection.007fc2ef` | 写死 | 正在读取已提交的反馈 | 名称 | [FeedbackSection.tsx:126](../../apps/web/src/pages/book/FeedbackSection.tsx#L126) |
| `FeedbackSection.14d3dcb9` | 写死 | 已提交的反馈加载失败，请刷新重试。 | 正文 | [FeedbackSection.tsx:129](../../apps/web/src/pages/book/FeedbackSection.tsx#L129) |
| `FeedbackSection.42345af7` | 写死 | 重试 | 按钮 | [FeedbackSection.tsx:132](../../apps/web/src/pages/book/FeedbackSection.tsx#L132) |
| `FeedbackSection.21801896` | 写死 | 已提交的反馈 | 读屏说明 | [FeedbackSection.tsx:136](../../apps/web/src/pages/book/FeedbackSection.tsx#L136) |
| `FeedbackSection.bd2066dc` | 写死 | 是哪类问题 | 标题 | [FeedbackSection.tsx:145](../../apps/web/src/pages/book/FeedbackSection.tsx#L145) |
| `FeedbackSection.1bba31b3` | 写死 | 如「司机迟到了 30 分钟」 | 说明 | [FeedbackSection.tsx:146](../../apps/web/src/pages/book/FeedbackSection.tsx#L146) |
| `FeedbackSection.a5e32d71` | 写死 | 一句话说明 | 名称 | [FeedbackSection.tsx:146](../../apps/web/src/pages/book/FeedbackSection.tsx#L146) |
| `FeedbackSection.e4d92206` | 写死 | 经过 | 表单标签 | [FeedbackSection.tsx:150](../../apps/web/src/pages/book/FeedbackSection.tsx#L150) |
| `FeedbackSection.4460f262` | 写死 | 什么时间、在哪里、发生了什么。平台会联系司机和服务方核实。 | 正文 | [FeedbackSection.tsx:172](../../apps/web/src/pages/book/FeedbackSection.tsx#L172) |
| `FeedbackSection.f62d2073` | 写死 | 正在提交 | 文字 | [FeedbackSection.tsx:176](../../apps/web/src/pages/book/FeedbackSection.tsx#L176) |
| `FeedbackSection.dfec7e19` | 写死 | 取消 | 按钮 | [FeedbackSection.tsx:181](../../apps/web/src/pages/book/FeedbackSection.tsx#L181) |
| `FeedbackSection.38ef16a0` | 写死 | 提交投诉或反馈 | 按钮 | [FeedbackSection.tsx:195](../../apps/web/src/pages/book/FeedbackSection.tsx#L195) |
| `OrderPage.22fd9579` | 写死 | 尝试次数过多，请稍后再试，或联系客服。 | 文字 | [OrderPage.tsx:32](../../apps/web/src/pages/book/OrderPage.tsx#L32) |
| `OrderPage.13a5221f` | 写死 | {…} 小时 | 文字 | [OrderPage.tsx:33](../../apps/web/src/pages/book/OrderPage.tsx#L33) |
| `OrderPage.2f9cabb6` | 写死 | {…} 分钟 | 文字 | [OrderPage.tsx:33](../../apps/web/src/pages/book/OrderPage.tsx#L33) |
| `OrderPage.84650514` | 写死 | {retryAfterSeconds} 秒 | 文字 | [OrderPage.tsx:33](../../apps/web/src/pages/book/OrderPage.tsx#L33) |
| `OrderPage.93e8724f` | 写死 | 尝试次数过多，请 {wait}后再试，或联系客服。 | 文字 | [OrderPage.tsx:34](../../apps/web/src/pages/book/OrderPage.tsx#L34) |
| `OrderPage.0d16fd01` | 写死 | 付款结果已交给银行处理。这个页面没能自动打开您的订单：请在下面填订单号和下单邮箱，我们会把订单链接发到您的邮箱，打开后可以看到付款结果；请不要重复付款。 | 文字 | [OrderPage.tsx:38](../../apps/web/src/pages/book/OrderPage.tsx#L38) |
| `OrderPage.a966a384` | 写死 | 银行返回的结果是这次付款没有成功。这个页面没能自动打开您的订单：请在下面填订单号和下单邮箱，我们会把订单链接发到您的邮箱。订单页会显示最新的付款状态，还是待付款的话可以在那里重新付款。找不到订单号请联系客服。 | 提示 | [OrderPage.tsx:43](../../apps/web/src/pages/book/OrderPage.tsx#L43) |
| `OrderPage.b0008973` | 写死 | 如信息匹配，链接已发送到下单邮箱。请查收邮件（也看看垃圾邮件），打开邮件里的链接查看订单。 | 文字 | [OrderPage.tsx:46](../../apps/web/src/pages/book/OrderPage.tsx#L46) |
| `OrderPage.23097501` | 写死 | 已结束超过 180 天的订单，链接和联系方式可能已按隐私规则清除，收不到新链接，需要帮助请联系客服。 | 说明 | [OrderPage.tsx:49](../../apps/web/src/pages/book/OrderPage.tsx#L49) |
| `OrderPage.21ac6ea1` | 写死 | 订单链接无效或已过期。请填订单号和下单邮箱，我们会把新的订单链接发到您的邮箱。 | 文字 | [OrderPage.tsx:51](../../apps/web/src/pages/book/OrderPage.tsx#L51) |
| `OrderPage.0ad26d66` | 写死 | 邮件暂时无法发送，请联系客服找回订单。 | 文字 | [OrderPage.tsx:54](../../apps/web/src/pages/book/OrderPage.tsx#L54) |
| `OrderPage.bc8c1a50` | 写死 | 发送订单链接 | 文字 | [OrderPage.tsx:59](../../apps/web/src/pages/book/OrderPage.tsx#L59)、103 行 |
| `OrderPage.ff4d42cd` | 写死 | 订单号是 NZ 开头的 18 位，如 NZ20261026AB12CD34 | 文字 | [OrderPage.tsx:78](../../apps/web/src/pages/book/OrderPage.tsx#L78) |
| `OrderPage.62c981b8` | 写死 | 请填写下单时的邮箱 | 文字 | [OrderPage.tsx:79](../../apps/web/src/pages/book/OrderPage.tsx#L79) |
| `OrderPage.c67bb9d9` | 写死 | 请填写下单时的邮箱。只留了手机号的，请联系客服 | 文字 | [OrderPage.tsx:79](../../apps/web/src/pages/book/OrderPage.tsx#L79) |
| `OrderPage.c3a24862` | 写死 | 订单号 | 名称 | [OrderPage.tsx:98](../../apps/web/src/pages/book/OrderPage.tsx#L98) |
| `OrderPage.e75e7a2c` | 写死 | NZ 开头的 18 位，在下单成功页和订单邮件里 | 说明 | [OrderPage.tsx:98](../../apps/web/src/pages/book/OrderPage.tsx#L98) |
| `OrderPage.ff21d780` | 写死 | 下单时的邮箱 | 名称 | [OrderPage.tsx:99](../../apps/web/src/pages/book/OrderPage.tsx#L99) |
| `OrderPage.b166fcaf` | 写死 | 正在发送 | 文字 | [OrderPage.tsx:101](../../apps/web/src/pages/book/OrderPage.tsx#L101) |
| `OrderPage.445758c8` | 写死 | 收不到邮件？ | 标题 | [OrderPage.tsx:116](../../apps/web/src/pages/book/OrderPage.tsx#L116) |
| `OrderPage.973ec38c` | 写死 | 下单时只留了手机号、邮箱填错了，或者过了十几分钟还没收到邮件，请联系客服。客服核实是您本人后，会把订单链接发给您。 | 正文 | [OrderPage.tsx:117](../../apps/web/src/pages/book/OrderPage.tsx#L117) |
| `OrderPage.68f9bb03` | 写死 | 打电话给客服 {number} | 链接 | [OrderPage.tsx:121](../../apps/web/src/pages/book/OrderPage.tsx#L121) |
| `OrderPage.fa812133` | 写死 | 联系时请提供订单号，并准备好下单时的电话、用车时间等信息，方便核实。 | 正文 | [OrderPage.tsx:125](../../apps/web/src/pages/book/OrderPage.tsx#L125) |
| `OrderPage.0bd70516` | 写死 | 复制链接 | 按钮 | [OrderPage.tsx:139](../../apps/web/src/pages/book/OrderPage.tsx#L139) |
| `OrderPage.bddbbd67` | 写死 | 为保护您的订单，付款时地址栏不显示订单链接。要保存或转发这张单，请用这个按钮。 | 正文 | [OrderPage.tsx:150](../../apps/web/src/pages/book/OrderPage.tsx#L150) |
| `OrderPage.636c53bc` | 写死 | 复制订单链接 | 按钮 | [OrderPage.tsx:154](../../apps/web/src/pages/book/OrderPage.tsx#L154) |
| `OrderPage.02fc01c6` | 写死 | 查订单 · NOZOMI 用车 | 浏览器标题 | [OrderPage.tsx:165](../../apps/web/src/pages/book/OrderPage.tsx#L165)、175、241 行 |
| `OrderPage.8d4f568c` | 写死 | 订单 | 标题 | [OrderPage.tsx:168](../../apps/web/src/pages/book/OrderPage.tsx#L168)、293 行 |
| `OrderPage.63bbab98` | 写死 | 正在读取订单 | 名称 | [OrderPage.tsx:169](../../apps/web/src/pages/book/OrderPage.tsx#L169) |
| `OrderPage.6c1162b0` | 写死 | 查订单 | 标题 | [OrderPage.tsx:179](../../apps/web/src/pages/book/OrderPage.tsx#L179) |
| `OrderPage.ee272d3c` | 写死 | 输入订单号和下单时填的邮箱，我们会把订单链接发到这个邮箱。打开链接就能查看订单、付款、取消或修改。 | 正文 | [OrderPage.tsx:180](../../apps/web/src/pages/book/OrderPage.tsx#L180) |
| `OrderPage.fe46c77b` | 写死 | 订单 {orderNo} · NOZOMI 用车 | 浏览器标题 | [OrderPage.tsx:241](../../apps/web/src/pages/book/OrderPage.tsx#L241) |
| `OrderPage.ec5f5837` | 写死 | 读取订单 | 文字 | [OrderPage.tsx:273](../../apps/web/src/pages/book/OrderPage.tsx#L273) |
| `OrderPage.55d11ae1` | 写死 | 订单加载失败，请刷新重试 | 标题 | [OrderPage.tsx:294](../../apps/web/src/pages/book/OrderPage.tsx#L294) |
| `OrderPage.f7230824` | 写死 | 重试 | 按钮 | [OrderPage.tsx:294](../../apps/web/src/pages/book/OrderPage.tsx#L294) |
| `OrderPage.3897a19c` | 写死 | 订单 {order\_no} | 标题 | [OrderPage.tsx:323](../../apps/web/src/pages/book/OrderPage.tsx#L323) |
| `OrderPage.8f8e16ff` | 写死 | 付款成功，订单已确认。派车后这里会显示司机和车辆。 | 提示 | [OrderPage.tsx:326](../../apps/web/src/pages/book/OrderPage.tsx#L326) |
| `OrderPage.108a0789` | 写死 | 订单已提交。请复制下面的链接保存，之后凭这个链接查看订单；链接丢了，可以在「查订单」填订单号和邮箱，我们会把链接发到您的邮箱。 | 正文 | [OrderPage.tsx:331](../../apps/web/src/pages/book/OrderPage.tsx#L331) |
| `OrderPage.86c1c3bd` | 写死 | 订单已提交。请收藏这个页面，之后凭这个链接查看订单；链接丢了，可以在「查订单」填订单号和邮箱，我们会把链接发到您的邮箱。 | 正文 | [OrderPage.tsx:331](../../apps/web/src/pages/book/OrderPage.tsx#L331) |
| `OrderPage.29439c8c` | 写死 | 返回原网站 | 链接 | [OrderPage.tsx:341](../../apps/web/src/pages/book/OrderPage.tsx#L341) |

## 法律文案（特定商取引法に基づく表記、キャンセルポリシー、プライバシーポリシー）

文件：`apps/web/src/pages/legal/LegalPages.tsx`

| key | 状态 | 中文 | 类型 | 位置 |
| --- | --- | --- | --- | --- |
| `LegalPages.78f487e2` | 写死 | 読み込み中 | 名称 | [LegalPages.tsx:53](../../apps/web/src/pages/legal/LegalPages.tsx#L53) |
| `LegalPages.93b3d1cc` | 写死 | 内容を読み込めませんでした | 标题 | [LegalPages.tsx:56](../../apps/web/src/pages/legal/LegalPages.tsx#L56) |
| `LegalPages.eb8a6663` | 写死 | 通信環境をご確認のうえ、「再読み込み」を押してください。 | 说明 | [LegalPages.tsx:57](../../apps/web/src/pages/legal/LegalPages.tsx#L57) |
| `LegalPages.bc7da5d0` | 写死 | 再読み込み | 按钮 | [LegalPages.tsx:61](../../apps/web/src/pages/legal/LegalPages.tsx#L61) |
| `LegalPages.b5dbce78` | 写死 | 販売事業者 | 文字 | [LegalPages.tsx:121](../../apps/web/src/pages/legal/LegalPages.tsx#L121) |
| `LegalPages.f077a269` | 写死 | 運営統括責任者 | 文字 | [LegalPages.tsx:122](../../apps/web/src/pages/legal/LegalPages.tsx#L122) |
| `LegalPages.f656803f` | 写死 | 所在地 | 文字 | [LegalPages.tsx:123](../../apps/web/src/pages/legal/LegalPages.tsx#L123) |
| `LegalPages.658e6109` | 写死 | 日本国内の連絡先 | 文字 | [LegalPages.tsx:124](../../apps/web/src/pages/legal/LegalPages.tsx#L124) |
| `LegalPages.adc33e7c` | 写死 | 電話番号 | 文字 | [LegalPages.tsx:125](../../apps/web/src/pages/legal/LegalPages.tsx#L125) |
| `LegalPages.436d2d73` | 写死 | メールアドレス | 文字 | [LegalPages.tsx:126](../../apps/web/src/pages/legal/LegalPages.tsx#L126) |
| `LegalPages.2f8603bd` | 写死 | 役務の内容 | 文字 | [LegalPages.tsx:127](../../apps/web/src/pages/legal/LegalPages.tsx#L127) |
| `LegalPages.2fa45482` | 写死 | 空港送迎、地点間送迎、貸切（チャーター）の配車手配。実際の運行は当社提携の運行事業者が行います。 | 文字 | [LegalPages.tsx:127](../../apps/web/src/pages/legal/LegalPages.tsx#L127) |
| `LegalPages.0f7218e7` | 写死 | 販売価格 | 文字 | [LegalPages.tsx:128](../../apps/web/src/pages/legal/LegalPages.tsx#L128) |
| `LegalPages.d674330d` | 写死 | 予約画面に表示する金額（税込）。空港送迎・地点間送迎は高速料金・駐車料込みの確定運賃です。 | 文字 | [LegalPages.tsx:128](../../apps/web/src/pages/legal/LegalPages.tsx#L128) |
| `LegalPages.3a5328e0` | 写死 | 貸切の超過時間・超過距離・高速料金・駐車料、有料待機、当日の立寄り追加・オプション追加があった場合は、サービス後に追加請求します。カード会社が定める手数料等がかかる場合があります。 | 文字 | [LegalPages.tsx:129](../../apps/web/src/pages/legal/LegalPages.tsx#L129) |
| `LegalPages.dfa756ee` | 写死 | 商品代金以外の必要料金 | 文字 | [LegalPages.tsx:129](../../apps/web/src/pages/legal/LegalPages.tsx#L129) |
| `LegalPages.6f2b989c` | 写死 | クレジットカード・デビットカード（Stripe 経由） | 文字 | [LegalPages.tsx:130](../../apps/web/src/pages/legal/LegalPages.tsx#L130) |
| `LegalPages.8825dc46` | 写死 | お支払い方法 | 文字 | [LegalPages.tsx:130](../../apps/web/src/pages/legal/LegalPages.tsx#L130) |
| `LegalPages.25b0feb6` | 写死 | お支払い時期 | 文字 | [LegalPages.tsx:131](../../apps/web/src/pages/legal/LegalPages.tsx#L131) |
| `LegalPages.6e69349d` | 写死 | ご予約時に全額をお支払いいただきます（予約後 30 分以内）。期限を過ぎたご予約は自動的に取り消され、料金はかかりません。日時変更による差額とサービス後の追加請求は、ご同意のうえ保存したカードに請求します。 | 文字 | [LegalPages.tsx:131](../../apps/web/src/pages/legal/LegalPages.tsx#L131) |
| `LegalPages.a562565d` | 写死 | 役務の提供時期 | 文字 | [LegalPages.tsx:132](../../apps/web/src/pages/legal/LegalPages.tsx#L132) |
| `LegalPages.c181ca74` | 写死 | ご予約いただいた日時に提供します。 | 文字 | [LegalPages.tsx:132](../../apps/web/src/pages/legal/LegalPages.tsx#L132) |
| `LegalPages.1aff1922` | 写死 | 役務の性質上、クーリング・オフはありません。キャンセルは下記「キャンセルポリシー」のとおりです。 | 文字 | [LegalPages.tsx:133](../../apps/web/src/pages/legal/LegalPages.tsx#L133) |
| `LegalPages.f55d92e4` | 写死 | キャンセル・返金 | 文字 | [LegalPages.tsx:133](../../apps/web/src/pages/legal/LegalPages.tsx#L133) |
| `LegalPages.2464631f` | 写死 | 動作環境 | 文字 | [LegalPages.tsx:134](../../apps/web/src/pages/legal/LegalPages.tsx#L134) |
| `LegalPages.e9b62d38` | 写死 | 最新版の主要ブラウザ（Chrome、Safari、Edge、Firefox） | 文字 | [LegalPages.tsx:134](../../apps/web/src/pages/legal/LegalPages.tsx#L134) |
| `LegalPages.494f2998` | 写死 | 特定商取引法に基づく表記 | 名称 | [LegalPages.tsx:137](../../apps/web/src/pages/legal/LegalPages.tsx#L137) |
| `LegalPages.62d8ea22` | 写死 | 項目 | 表头 | [LegalPages.tsx:140](../../apps/web/src/pages/legal/LegalPages.tsx#L140) |
| `LegalPages.0adaf9c4` | 写死 | 内容 | 表头 | [LegalPages.tsx:141](../../apps/web/src/pages/legal/LegalPages.tsx#L141) |
| `LegalPages.e46fdf2c` | 写死 | （ご利用日時までの時間に応じ、ご予約総額に対する割合） | 正文 | [LegalPages.tsx:168](../../apps/web/src/pages/legal/LegalPages.tsx#L168) |
| `LegalPages.804f4947` | 写死 | キャンセル料 | 名称 | [LegalPages.tsx:169](../../apps/web/src/pages/legal/LegalPages.tsx#L169) |
| `LegalPages.f093f3ce` | 写死 | サービス | 表头 | [LegalPages.tsx:172](../../apps/web/src/pages/legal/LegalPages.tsx#L172) |
| `LegalPages.177b7768` | 写死 | 車種 | 表头 | [LegalPages.tsx:173](../../apps/web/src/pages/legal/LegalPages.tsx#L173) |
| `LegalPages.6bbdae92` | 写死 | ご予約画面に、そのご予約に適用されるキャンセル料を表示します。 | 正文 | [LegalPages.tsx:198](../../apps/web/src/pages/legal/LegalPages.tsx#L198) |
| `LegalPages.10fa1153` | 写死 | 1. キャンセル方法 | 标题 | [LegalPages.tsx:208](../../apps/web/src/pages/legal/LegalPages.tsx#L208) |
| `LegalPages.23f864c8` | 写死 | 予約確認メールに記載のリンクから、オンラインでキャンセルできます。確定前にキャンセル料を表示します。お客様をお迎えしてサービスが始まった後はキャンセルできません。 | 正文 | [LegalPages.tsx:209](../../apps/web/src/pages/legal/LegalPages.tsx#L209) |
| `LegalPages.474296ce` | 写死 | 2. キャンセル料 | 标题 | [LegalPages.tsx:211](../../apps/web/src/pages/legal/LegalPages.tsx#L211) |
| `LegalPages.e4d5fe5f` | 写死 | 3. ノーショー（無断不乗車） | 标题 | [LegalPages.tsx:214](../../apps/web/src/pages/legal/LegalPages.tsx#L214) |
| `LegalPages.2e4f7132` | 写死 | ご連絡なくお客様がお越しにならなかった場合は、キャンセル扱いとせず、全額をいただきます。 | 正文 | [LegalPages.tsx:215](../../apps/web/src/pages/legal/LegalPages.tsx#L215) |
| `LegalPages.ddf9a8d3` | 写死 | 4. 無料でキャンセルできる場合 | 标题 | [LegalPages.tsx:217](../../apps/web/src/pages/legal/LegalPages.tsx#L217) |
| `LegalPages.559bde90` | 写死 | 航空便の欠航（証明書類をご提出ください） | 正文 | [LegalPages.tsx:219](../../apps/web/src/pages/legal/LegalPages.tsx#L219) |
| `LegalPages.775f26ad` | 写死 | 天災地変等の不可抗力 | 正文 | [LegalPages.tsx:220](../../apps/web/src/pages/legal/LegalPages.tsx#L220) |
| `LegalPages.8559afd9` | 写死 | 運行事業者または当社の都合による場合 | 正文 | [LegalPages.tsx:221](../../apps/web/src/pages/legal/LegalPages.tsx#L221) |
| `LegalPages.f1d9c09c` | 写死 | 日時変更を運行事業者がお断りした場合、または 30 分以内に確認できなかった場合 | 正文 | [LegalPages.tsx:222](../../apps/web/src/pages/legal/LegalPages.tsx#L222) |
| `LegalPages.dec349e3` | 写死 | 5. 返金 | 标题 | [LegalPages.tsx:225](../../apps/web/src/pages/legal/LegalPages.tsx#L225) |
| `LegalPages.3ec2d892` | 写死 | お支払い額からキャンセル料を差し引いた金額を、お支払いに使用されたカードへ返金します。入金までの期間はカード発行会社により異なります（目安：5〜10 営業日）。 | 正文 | [LegalPages.tsx:226](../../apps/web/src/pages/legal/LegalPages.tsx#L226) |
| `LegalPages.8e3c80d5` | 写死 | 6. 日時変更 | 标题 | [LegalPages.tsx:228](../../apps/web/src/pages/legal/LegalPages.tsx#L228) |
| `LegalPages.d3cd6b17` | 写死 | 無料キャンセル期間内で、ドライバーの出発前であれば、日時を変更できます。新しい日時で料金を再計算し、差額は返金または保存したカードへ請求します。ご利用 24 時間前を切ってからの変更は、運行事業者の確認が必要です。 | 正文 | [LegalPages.tsx:229](../../apps/web/src/pages/legal/LegalPages.tsx#L229) |
| `LegalPages.5f0b99c8` | 写死 | 7. サービス後の追加請求 | 标题 | [LegalPages.tsx:231](../../apps/web/src/pages/legal/LegalPages.tsx#L231) |
| `LegalPages.6d626100` | 写死 | 追加料金が発生した場合は、金額と根拠をメールでお知らせします。お知らせから 48 時間以内に異議をお申し出いただけます。異議がない場合は、保存したカードへ請求します。 | 正文 | [LegalPages.tsx:232](../../apps/web/src/pages/legal/LegalPages.tsx#L232) |
| `LegalPages.09c3a587` | 写死 | 米国・日本 | 文字 | [LegalPages.tsx:247](../../apps/web/src/pages/legal/LegalPages.tsx#L247) |
| `LegalPages.0af7f155` | 写死 | 決済・返金・カード保存 | 文字 | [LegalPages.tsx:247](../../apps/web/src/pages/legal/LegalPages.tsx#L247) |
| `LegalPages.24d4f80a` | 写死 | Stripe, Inc.（日本：Stripe Japan 株式会社） | 文字 | [LegalPages.tsx:247](../../apps/web/src/pages/legal/LegalPages.tsx#L247) |
| `LegalPages.3ff9e8d4` | 写死 | 氏名、メール、電話、予約番号、金額 | 文字 | [LegalPages.tsx:247](../../apps/web/src/pages/legal/LegalPages.tsx#L247) |
| `LegalPages.0a6b1be7` | 写死 | 米国 | 文字 | [LegalPages.tsx:248](../../apps/web/src/pages/legal/LegalPages.tsx#L248)、249 行 |
| `LegalPages.88062afa` | 写死 | 入力された住所・位置情報（当社サーバーから送信し、お客様の IP アドレスは送りません） | 文字 | [LegalPages.tsx:248](../../apps/web/src/pages/legal/LegalPages.tsx#L248) |
| `LegalPages.a7cc5e60` | 写死 | 住所検索、距離・所要時間の計算 | 文字 | [LegalPages.tsx:248](../../apps/web/src/pages/legal/LegalPages.tsx#L248) |
| `LegalPages.6cdac432` | 写死 | AI による行程の整理（ご利用の場合のみ） | 文字 | [LegalPages.tsx:249](../../apps/web/src/pages/legal/LegalPages.tsx#L249) |
| `LegalPages.d87958b9` | 写死 | 入力された行程の文章（メール・電話番号等は伏せ字にして送信し、原文は保存しません） | 文字 | [LegalPages.tsx:249](../../apps/web/src/pages/legal/LegalPages.tsx#L249) |
| `LegalPages.83ecc2ec` | 写死 | 予約確認等のメール送信 | 文字 | [LegalPages.tsx:250](../../apps/web/src/pages/legal/LegalPages.tsx#L250) |
| `LegalPages.8f792e28` | 写死 | メールアドレス、氏名、予約内容 | 文字 | [LegalPages.tsx:250](../../apps/web/src/pages/legal/LegalPages.tsx#L250) |
| `LegalPages.0e11022c` | 写死 | お客様のブラウザから直接通信するため IP アドレス | 文字 | [LegalPages.tsx:251](../../apps/web/src/pages/legal/LegalPages.tsx#L251) |
| `LegalPages.751412e7` | 写死 | 画面上の地図表示 | 文字 | [LegalPages.tsx:251](../../apps/web/src/pages/legal/LegalPages.tsx#L251) |
| `LegalPages.3fae57e1` | 写死 | 保存するすべての情報 | 文字 | [LegalPages.tsx:252](../../apps/web/src/pages/legal/LegalPages.tsx#L252) |
| `LegalPages.ea79d8e0` | 写死 | システム・データの保管 | 文字 | [LegalPages.tsx:252](../../apps/web/src/pages/legal/LegalPages.tsx#L252) |
| `LegalPages.f3c334a7` | 写死 | （以下「当社」）は、お客様の個人情報を以下のとおり取り扱います。 | 正文 | [LegalPages.tsx:258](../../apps/web/src/pages/legal/LegalPages.tsx#L258) |
| `LegalPages.217829a2` | 写死 | 1. 取得する情報 | 标题 | [LegalPages.tsx:260](../../apps/web/src/pages/legal/LegalPages.tsx#L260) |
| `LegalPages.1d0be549` | 写死 | ご予約者の氏名、電話番号、メールアドレス | 正文 | [LegalPages.tsx:262](../../apps/web/src/pages/legal/LegalPages.tsx#L262) |
| `LegalPages.f25f1bf0` | 写死 | ご乗車の方の氏名、電話番号、ネームボードの表記（任意） | 正文 | [LegalPages.tsx:263](../../apps/web/src/pages/legal/LegalPages.tsx#L263) |
| `LegalPages.ea664242` | 写死 | メッセージアプリのアカウント（WhatsApp、LINE、WeChat、KakaoTalk のいずれか、任意） | 正文 | [LegalPages.tsx:264](../../apps/web/src/pages/legal/LegalPages.tsx#L264) |
| `LegalPages.a3ec1883` | 写死 | 航空便名、乗降場所（住所・ホテル名・位置情報）、ご利用日時、人数、荷物数、オプション、ご要望 | 正文 | [LegalPages.tsx:265](../../apps/web/src/pages/legal/LegalPages.tsx#L265) |
| `LegalPages.8c8779d5` | 写死 | 旅行予約サイト経由のご予約では、同サイトから上記の情報を受け取ります | 正文 | [LegalPages.tsx:266](../../apps/web/src/pages/legal/LegalPages.tsx#L266) |
| `LegalPages.ae6dd4f8` | 写死 | カード番号は決済代行事業者（Stripe）が直接お預かりし、当社は取得・保存しません。 | 正文 | [LegalPages.tsx:268](../../apps/web/src/pages/legal/LegalPages.tsx#L268) |
| `LegalPages.e45a1e77` | 写死 | 2. 利用目的 | 标题 | [LegalPages.tsx:270](../../apps/web/src/pages/legal/LegalPages.tsx#L270) |
| `LegalPages.80c0a7b0` | 写死 | ご予約の受付・配車・運行、料金の請求・返金、ご予約に関するご連絡、お問い合わせへの対応のために利用します。広告・マーケティングには利用しません。 | 正文 | [LegalPages.tsx:271](../../apps/web/src/pages/legal/LegalPages.tsx#L271) |
| `LegalPages.ebc1f73f` | 写死 | 3. 運行事業者への提供 | 标题 | [LegalPages.tsx:273](../../apps/web/src/pages/legal/LegalPages.tsx#L273) |
| `LegalPages.80ce96c4` | 写死 | お支払い完了後、配車を担当する運行事業者に、配車に必要な情報（ご乗車の方の氏名・電話番号、航空便名、乗降場所等）を提供し、同社が担当ドライバーに伝えます。 | 正文 | [LegalPages.tsx:274](../../apps/web/src/pages/legal/LegalPages.tsx#L274) |
| `LegalPages.b40fd2a0` | 写死 | 4. 業務委託先・外部サービス | 标题 | [LegalPages.tsx:276](../../apps/web/src/pages/legal/LegalPages.tsx#L276) |
| `LegalPages.9240e360` | 写死 | 以下の事業者に、必要な範囲で情報を提供します。一部は日本国外に所在します。 | 正文 | [LegalPages.tsx:277](../../apps/web/src/pages/legal/LegalPages.tsx#L277) |
| `LegalPages.241032fd` | 写死 | 業務委託先・外部サービス | 名称 | [LegalPages.tsx:278](../../apps/web/src/pages/legal/LegalPages.tsx#L278) |
| `LegalPages.ec702f26` | 写死 | 事業者 | 表头 | [LegalPages.tsx:281](../../apps/web/src/pages/legal/LegalPages.tsx#L281) |
| `LegalPages.000ec461` | 写死 | 所在国 | 表头 | [LegalPages.tsx:282](../../apps/web/src/pages/legal/LegalPages.tsx#L282) |
| `LegalPages.a18d0364` | 写死 | 目的 | 表头 | [LegalPages.tsx:283](../../apps/web/src/pages/legal/LegalPages.tsx#L283) |
| `LegalPages.6d7378a2` | 写死 | 提供する情報 | 表头 | [LegalPages.tsx:284](../../apps/web/src/pages/legal/LegalPages.tsx#L284) |
| `LegalPages.ed723d9e` | 写死 | 5. 安全管理と保存期間 | 标题 | [LegalPages.tsx:299](../../apps/web/src/pages/legal/LegalPages.tsx#L299) |
| `LegalPages.3ea86902` | 写死 | 氏名・電話番号・メールアドレス等は暗号化して保存し、閲覧は記録します。ご利用完了から 180 日後に、氏名・電話番号・メールアドレスを自動的に復元できない形で消去します。 | 正文 | [LegalPages.tsx:300](../../apps/web/src/pages/legal/LegalPages.tsx#L300) |
| `LegalPages.0675094d` | 写死 | 6. Cookie | 标题 | [LegalPages.tsx:302](../../apps/web/src/pages/legal/LegalPages.tsx#L302) |
| `LegalPages.e8b2fc6c` | 写死 | 広告・アクセス解析用の Cookie は使用しません。表示設定（明るい／暗い）と決済手続き中の一時情報のみ、お客様のブラウザに保存します。 | 正文 | [LegalPages.tsx:303](../../apps/web/src/pages/legal/LegalPages.tsx#L303) |
| `LegalPages.aa7c1aa1` | 写死 | 7. 開示・訂正・削除のご請求・お問い合わせ | 标题 | [LegalPages.tsx:305](../../apps/web/src/pages/legal/LegalPages.tsx#L305) |
| `LegalPages.5f6ddd16` | 写死 | までご連絡ください。ご本人確認のうえ、法令に従い対応します。 | 正文 | [LegalPages.tsx:308](../../apps/web/src/pages/legal/LegalPages.tsx#L308) |
| `LegalPages.35f07a68` | 写死 | 8. 改定 | 标题 | [LegalPages.tsx:311](../../apps/web/src/pages/legal/LegalPages.tsx#L311) |
| `LegalPages.5687e95c` | 写死 | 本ポリシーを変更する場合は、本ページでお知らせします。（制定日： | 正文 | [LegalPages.tsx:313](../../apps/web/src/pages/legal/LegalPages.tsx#L313) |

## 多个页面共用：官网报不出价时「留下联系方式、人工报价」（manual-quote-form.ts）

用在：官网（客人预订） · 多日行程报价页（/book/trip）；官网（客人预订） · 预订页（/book）

文件：`apps/web/src/lib/manual-quote-form.ts`

| key | 状态 | 中文 | 类型 | 位置 |
| --- | --- | --- | --- | --- |
| `manual-quote-form.740f0dfa` | 写死 | 地图上选的位置 | 名称 | [manual-quote-form.ts:101](../../apps/web/src/lib/manual-quote-form.ts#L101) |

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
| `OrderSections.c463ca2c` | 写死 | 机场 | 名称 | [OrderSections.tsx:96](../../apps/web/src/pages/book/OrderSections.tsx#L96) |
| `OrderSections.1144d4fe` | 写死 | 这张订单现在不能付款了（可能已超过付款期限），订单状态马上会更新。 | 文字 | [OrderSections.tsx:119](../../apps/web/src/pages/book/OrderSections.tsx#L119) |
| `OrderSections.a265b86c` | 写死 | 上次付款没有完成，请重新付款。 | 提示 | [OrderSections.tsx:121](../../apps/web/src/pages/book/OrderSections.tsx#L121) |
| `OrderSections.3ee11aa4` | 写死 | 付款服务连接失败，这次付款可能没有提交。请检查网络后再点「付款」；同一张订单不会被扣两次。 | 文字 | [OrderSections.tsx:122](../../apps/web/src/pages/book/OrderSections.tsx#L122) |
| `OrderSections.89215c41` | 写死 | 银行正在处理这笔付款，处理完订单会自动确认（通常几分钟内），页面会自动更新，请不要重复付款。 | 文字 | [OrderSections.tsx:125](../../apps/web/src/pages/book/OrderSections.tsx#L125) |
| `OrderSections.fdea7a40` | 写死 | 付款成功，等待确认。订单通常几秒钟内确认，页面会自动更新，请不要重复付款。 | 文字 | [OrderSections.tsx:125](../../apps/web/src/pages/book/OrderSections.tsx#L125) |
| `OrderSections.ccc3a38c` | 写死 | {head}确认比平时慢：您可以先关掉页面，稍后再打开这个链接查看；有疑问请联系客服。 | 文字 | [OrderSections.tsx:126](../../apps/web/src/pages/book/OrderSections.tsx#L126) |
| `OrderSections.af35b579` | 写死 | 上次付款没有成功：{lastError} | 文字 | [OrderSections.tsx:221](../../apps/web/src/pages/book/OrderSections.tsx#L221) |
| `OrderSections.94702b70` | 写死 | 付款组件加载失败，请检查网络后点「重新加载」。 | 文字 | [OrderSections.tsx:228](../../apps/web/src/pages/book/OrderSections.tsx#L228) |
| `OrderSections.ce282679` | 写死 | 准备付款 | 文字 | [OrderSections.tsx:228](../../apps/web/src/pages/book/OrderSections.tsx#L228) |
| `OrderSections.47ca8719` | 写死 | 付款没有完成。请稍后再试；多次失败请联系客服。 | 文字 | [OrderSections.tsx:286](../../apps/web/src/pages/book/OrderSections.tsx#L286) |
| `OrderSections.56072186` | 写死 | 付款没有成功：{message} | 文字 | [OrderSections.tsx:286](../../apps/web/src/pages/book/OrderSections.tsx#L286) |
| `OrderSections.bd72dc54` | 写死 | 请在当地时间 {due} 前付款，过时订单会自动取消。付款信息由 Stripe 处理，本站不保存卡号。 | 正文 | [OrderSections.tsx:300](../../apps/web/src/pages/book/OrderSections.tsx#L300) |
| `OrderSections.35e165df` | 写死 | 正在加载付款组件 | 名称 | [OrderSections.tsx:304](../../apps/web/src/pages/book/OrderSections.tsx#L304) |
| `OrderSections.a03e2791` | 写死 | 重新加载 | 按钮 | [OrderSections.tsx:305](../../apps/web/src/pages/book/OrderSections.tsx#L305) |
| `OrderSections.fb9ac376` | 写死 | 确认付款 | 读屏说明 | [OrderSections.tsx:308](../../apps/web/src/pages/book/OrderSections.tsx#L308)、314 行 |
| `OrderSections.d3d3f0e0` | 写死 | 确认付款 {…}？ | 正文 | [OrderSections.tsx:309](../../apps/web/src/pages/book/OrderSections.tsx#L309) |
| `OrderSections.c4bc0138` | 写死 | 如果银行要求验证，会弹出银行的验证窗口，请按提示完成。 | 正文 | [OrderSections.tsx:310](../../apps/web/src/pages/book/OrderSections.tsx#L310) |
| `OrderSections.6de825e1` | 写死 | 正在付款 | 文字 | [OrderSections.tsx:312](../../apps/web/src/pages/book/OrderSections.tsx#L312) |
| `OrderSections.8e32606c` | 写死 | 返回 | 按钮 | [OrderSections.tsx:317](../../apps/web/src/pages/book/OrderSections.tsx#L317) |
| `OrderSections.3e4c8896` | 写死 | 正在检查 | 文字 | [OrderSections.tsx:322](../../apps/web/src/pages/book/OrderSections.tsx#L322) |
| `OrderSections.ddd43d4a` | 写死 | 付款 {…} | 按钮 | [OrderSections.tsx:323](../../apps/web/src/pages/book/OrderSections.tsx#L323) |
| `OrderSections.1a7dee4c` | 写死 | 付款 | 标题 | [OrderSections.tsx:355](../../apps/web/src/pages/book/OrderSections.tsx#L355) |
| `OrderSections.e7f4081c` | 写死 | 正在读取付款方式 | 名称 | [OrderSections.tsx:357](../../apps/web/src/pages/book/OrderSections.tsx#L357) |
| `OrderSections.5a24acfd` | 写死 | 付款暂未开放：订单已为您保留到当地时间 {due}，到时没有付款会自动取消。付款开放后可以回到这个页面付款。 | 提示 | [OrderSections.tsx:360](../../apps/web/src/pages/book/OrderSections.tsx#L360) |
| `OrderSections.4f9d24bd` | 写死 | 点对点 | 名称 | [OrderSections.tsx:375](../../apps/web/src/pages/book/OrderSections.tsx#L375) |
| `OrderSections.3bc1336c` | 写死 | 包车 | 名称 | [OrderSections.tsx:376](../../apps/web/src/pages/book/OrderSections.tsx#L376) |
| `OrderSections.7b8191a1` | 写死 | 下车地点 | 名称 | [OrderSections.tsx:376](../../apps/web/src/pages/book/OrderSections.tsx#L376) |
| `OrderSections.b7336892` | 写死 | 上车地点 | 名称 | [OrderSections.tsx:376](../../apps/web/src/pages/book/OrderSections.tsx#L376) |
| `OrderSections.2f5b77f5` | 写死 | 送机 | 名称 | [OrderSections.tsx:378](../../apps/web/src/pages/book/OrderSections.tsx#L378) |
| `OrderSections.4bafdfdc` | 写死 | 接机 | 名称 | [OrderSections.tsx:378](../../apps/web/src/pages/book/OrderSections.tsx#L378) |
| `OrderSections.008cef32` | 写死 | 行程 | 标题 | [OrderSections.tsx:389](../../apps/web/src/pages/book/OrderSections.tsx#L389) |
| `OrderSections.4c188bdf` | 写死 | 经停点 | 名称 | [OrderSections.tsx:398](../../apps/web/src/pages/book/OrderSections.tsx#L398) |
| `OrderSections.ecc98ba4` | 写死 | 包车行程 | 名称 | [OrderSections.tsx:399](../../apps/web/src/pages/book/OrderSections.tsx#L399) |
| `OrderSections.87bc42c6` | 写死 | {…}（{…}当地时间） | 正文 | [OrderSections.tsx:404](../../apps/web/src/pages/book/OrderSections.tsx#L404) |
| `OrderSections.0b0e3ce3` | 写死 | 航班号 | 名称 | [OrderSections.tsx:406](../../apps/web/src/pages/book/OrderSections.tsx#L406)、824、973 行 |
| `OrderSections.f1a4c66e` | 写死 | 车型 | 名称 | [OrderSections.tsx:418](../../apps/web/src/pages/book/OrderSections.tsx#L418) |
| `OrderSections.031dde21` | 写死 | 乘客 / 行李 | 名称 | [OrderSections.tsx:420](../../apps/web/src/pages/book/OrderSections.tsx#L420) |
| `OrderSections.d23d41b9` | 写死 | {passengers} 人 / {luggage} 件 | 正文 | [OrderSections.tsx:421](../../apps/web/src/pages/book/OrderSections.tsx#L421) |
| `OrderSections.5502f689` | 写死 | 预订人 | 名称 | [OrderSections.tsx:424](../../apps/web/src/pages/book/OrderSections.tsx#L424) |
| `OrderSections.e62a0bac` | 写死 | 乘车人 | 名称 | [OrderSections.tsx:424](../../apps/web/src/pages/book/OrderSections.tsx#L424)、429 行 |
| `OrderSections.04682a49` | 写死 | 乘车人手机号 | 名称 | [OrderSections.tsx:425](../../apps/web/src/pages/book/OrderSections.tsx#L425) |
| `OrderSections.b58a31b9` | 写死 | 预订人手机号 | 名称 | [OrderSections.tsx:425](../../apps/web/src/pages/book/OrderSections.tsx#L425) |
| `OrderSections.374031e9` | 写死 | 预订人邮箱 | 名称 | [OrderSections.tsx:426](../../apps/web/src/pages/book/OrderSections.tsx#L426) |
| `OrderSections.6154dc2f` | 写死 | 乘车人邮箱 | 名称 | [OrderSections.tsx:426](../../apps/web/src/pages/book/OrderSections.tsx#L426) |
| `OrderSections.6e56b055` | 写死 | 乘车人电话 / WhatsApp | 名称 | [OrderSections.tsx:430](../../apps/web/src/pages/book/OrderSections.tsx#L430) |
| `OrderSections.afa4cce7` | 写死 | 举牌姓名 | 名称 | [OrderSections.tsx:431](../../apps/web/src/pages/book/OrderSections.tsx#L431) |
| `OrderSections.22414b25` | 写死 | 备注 | 名称 | [OrderSections.tsx:432](../../apps/web/src/pages/book/OrderSections.tsx#L432)、824 行 |
| `OrderSections.a9c7a311` | 写死 | 总价 | 名称 | [OrderSections.tsx:433](../../apps/web/src/pages/book/OrderSections.tsx#L433) |
| `OrderSections.a1ea889f` | 写死 | 公里数 | 名称 | [OrderSections.tsx:439](../../apps/web/src/pages/book/OrderSections.tsx#L439) |
| `OrderSections.c404e4c6` | 写死 | 费用说明 | 名称 | [OrderSections.tsx:440](../../apps/web/src/pages/book/OrderSections.tsx#L440) |
| `OrderSections.664515ac` | 写死 | 免费等待 | 名称 | [OrderSections.tsx:441](../../apps/web/src/pages/book/OrderSections.tsx#L441) |
| `OrderSections.95e87b03` | 写死 | 服务方 | 名称 | [OrderSections.tsx:442](../../apps/web/src/pages/book/OrderSections.tsx#L442) |
| `OrderSections.cf518019` | 写死 | 订单进度 | 标题 | [OrderSections.tsx:450](../../apps/web/src/pages/book/OrderSections.tsx#L450) |
| `OrderSections.30c6c4a4` | 写死 | 司机和车辆 | 标题 | [OrderSections.tsx:468](../../apps/web/src/pages/book/OrderSections.tsx#L468) |
| `OrderSections.be2a4160` | 写死 | 司机 | 名称 | [OrderSections.tsx:472](../../apps/web/src/pages/book/OrderSections.tsx#L472) |
| `OrderSections.78ae6bfa` | 写死 | 用车前 24 小时显示 | 正文 | [OrderSections.tsx:473](../../apps/web/src/pages/book/OrderSections.tsx#L473) |
| `OrderSections.ab8c72ec` | 写死 | 司机电话 | 名称 | [OrderSections.tsx:473](../../apps/web/src/pages/book/OrderSections.tsx#L473) |
| `OrderSections.8202a1ed` | 写死 | 车辆 | 名称 | [OrderSections.tsx:477](../../apps/web/src/pages/book/OrderSections.tsx#L477) |
| `OrderSections.a7b806f5` | 写死 | 已确认落地，司机会按这个时间开始免费等待。 | 文字 | [OrderSections.tsx:500](../../apps/web/src/pages/book/OrderSections.tsx#L500) |
| `OrderSections.40ccd5b6` | 写死 | 确认落地 | 文字 | [OrderSections.tsx:503](../../apps/web/src/pages/book/OrderSections.tsx#L503) |
| `OrderSections.b51ba341` | 写死 | 离航班计划到达还早，落地后再点「我已落地」。 | 文字 | [OrderSections.tsx:503](../../apps/web/src/pages/book/OrderSections.tsx#L503) |
| `OrderSections.604a07c0` | 写死 | 航班落地 | 标题 | [OrderSections.tsx:510](../../apps/web/src/pages/book/OrderSections.tsx#L510) |
| `OrderSections.25654b8a` | 写死 | 计划到达：当地时间 {…} | 正文 | [OrderSections.tsx:512](../../apps/web/src/pages/book/OrderSections.tsx#L512) |
| `OrderSections.874fdc09` | 写死 | 您已确认落地：当地时间 {…}。 | 正文 | [OrderSections.tsx:515](../../apps/web/src/pages/book/OrderSections.tsx#L515) |
| `OrderSections.c5a32b70` | 写死 | 付款后，航班落地时可以在这里点「我已落地」。 | 正文 | [OrderSections.tsx:518](../../apps/web/src/pages/book/OrderSections.tsx#L518) |
| `OrderSections.c21d7aab` | 写死 | 航班落地后请点「我已落地」，司机按这个时间开始免费等待。当地时间 {…} 起可以点。 | 正文 | [OrderSections.tsx:519](../../apps/web/src/pages/book/OrderSections.tsx#L519) |
| `OrderSections.f10ffebd` | 写死 | 确认已落地 | 读屏说明 | [OrderSections.tsx:522](../../apps/web/src/pages/book/OrderSections.tsx#L522)、527 行 |
| `OrderSections.9e9c55c5` | 写死 | 确认您的航班已经落地？时间按现在记录，提交后不能修改。 | 正文 | [OrderSections.tsx:523](../../apps/web/src/pages/book/OrderSections.tsx#L523) |
| `OrderSections.efed6212` | 写死 | 正在提交 | 文字 | [OrderSections.tsx:525](../../apps/web/src/pages/book/OrderSections.tsx#L525)、620、1032 行 |
| `OrderSections.f0aaed77` | 写死 | 还没有 | 按钮 | [OrderSections.tsx:530](../../apps/web/src/pages/book/OrderSections.tsx#L530) |
| `OrderSections.8ebf57b0` | 写死 | 落地后点一下，司机会按这个时间开始免费等待，并知道您快出来了。 | 正文 | [OrderSections.tsx:535](../../apps/web/src/pages/book/OrderSections.tsx#L535) |
| `OrderSections.75dd3eb9` | 写死 | 我已落地 | 按钮 | [OrderSections.tsx:539](../../apps/web/src/pages/book/OrderSections.tsx#L539) |
| `OrderSections.16381122` | 写死 | 请写一下为什么有异议，如「司机没有等那么久」 | 提示 | [OrderSections.tsx:549](../../apps/web/src/pages/book/OrderSections.tsx#L549) |
| `OrderSections.186e9e61` | 写死 | 异议已提交，这一项先不扣款，平台审核后会通知您。 | 文字 | [OrderSections.tsx:569](../../apps/web/src/pages/book/OrderSections.tsx#L569) |
| `OrderSections.edac9183` | 写死 | 提交异议 | 文字 | [OrderSections.tsx:572](../../apps/web/src/pages/book/OrderSections.tsx#L572)、622 行 |
| `OrderSections.657dcb72` | 写死 | 如果有异议，请在当地时间 {…} 前提出；没有异议到时会从下单时保存的银行卡扣款。 | 正文 | [OrderSections.tsx:585](../../apps/web/src/pages/book/OrderSections.tsx#L585) |
| `OrderSections.7d07f280` | 写死 | 异议的理由 | 表单标签 | [OrderSections.tsx:593](../../apps/web/src/pages/book/OrderSections.tsx#L593) |
| `OrderSections.70b533bb` | 写死 | 写清楚哪里不对，平台审核时会看。 | 正文 | [OrderSections.tsx:617](../../apps/web/src/pages/book/OrderSections.tsx#L617) |
| `OrderSections.a3a2fe3f` | 写死 | 取消 | 按钮 | [OrderSections.tsx:625](../../apps/web/src/pages/book/OrderSections.tsx#L625)、1078 行 |
| `OrderSections.f1213030` | 写死 | 提异议 | 按钮 | [OrderSections.tsx:631](../../apps/web/src/pages/book/OrderSections.tsx#L631) |
| `OrderSections.c7ebc1ae` | 写死 | 服务后的费用 | 标题 | [OrderSections.tsx:640](../../apps/web/src/pages/book/OrderSections.tsx#L640) |
| `OrderSections.1a1a95a3` | 写死 | 服务结束后，司机报了下面的费用（附凭证）。提交后 48 小时内可以提异议；有异议的先不扣款，由平台审核。 | 正文 | [OrderSections.tsx:641](../../apps/web/src/pages/book/OrderSections.tsx#L641) |
| `OrderSections.88f4e335` | 写死 | 上车地址不能为空 | 提示 | [OrderSections.tsx:718](../../apps/web/src/pages/book/OrderSections.tsx#L718) |
| `OrderSections.cc8dc91c` | 写死 | 下车地址不能为空 | 提示 | [OrderSections.tsx:722](../../apps/web/src/pages/book/OrderSections.tsx#L722) |
| `OrderSections.0b1e1cb5` | 写死 | 人数填 1 以上的整数 | 提示 | [OrderSections.tsx:727](../../apps/web/src/pages/book/OrderSections.tsx#L727)、769、815 行 |
| `OrderSections.6e8fd00e` | 写死 | 行李填 0 以上的整数 | 提示 | [OrderSections.tsx:731](../../apps/web/src/pages/book/OrderSections.tsx#L731)、770、816 行 |
| `OrderSections.5ea5d4ea` | 写死 | 用车日期和时间写得不对 | 提示 | [OrderSections.tsx:736](../../apps/web/src/pages/book/OrderSections.tsx#L736) |
| `OrderSections.6ea687d9` | 写死 | 请填写乘车人姓名 | 文字 | [OrderSections.tsx:757](../../apps/web/src/pages/book/OrderSections.tsx#L757)、808 行 |
| `OrderSections.38874190` | 写死 | 请填写带国家码的手机号，如 +81 90-1234-5678、+86 138 0000 0000 | 文字 | [OrderSections.tsx:758](../../apps/web/src/pages/book/OrderSections.tsx#L758)、809 行 |
| `OrderSections.a5c08609` | 写死 | 请填写正确的邮箱，如 name@example.com | 文字 | [OrderSections.tsx:759](../../apps/web/src/pages/book/OrderSections.tsx#L759)、810 行 |
| `OrderSections.397abae2` | 写死 | 接机要填航班号，司机按航班落地时间等候 | 文字 | [OrderSections.tsx:761](../../apps/web/src/pages/book/OrderSections.tsx#L761)、811 行 |
| `OrderSections.338379dd` | 写死 | 航班号的格式不对，如 NH211、MU523 | 文字 | [OrderSections.tsx:762](../../apps/web/src/pages/book/OrderSections.tsx#L762)、811 行 |
| `OrderSections.346fda68` | 写死 | 请填写上车的地址或酒店名 | 文字 | [OrderSections.tsx:767](../../apps/web/src/pages/book/OrderSections.tsx#L767) |
| `OrderSections.bb03d278` | 写死 | 请填写下车的地址或酒店名 | 文字 | [OrderSections.tsx:767](../../apps/web/src/pages/book/OrderSections.tsx#L767) |
| `OrderSections.ead0fba5` | 写死 | 请选择日期 | 文字 | [OrderSections.tsx:772](../../apps/web/src/pages/book/OrderSections.tsx#L772) |
| `OrderSections.e18bd36a` | 写死 | 请选择时间 | 文字 | [OrderSections.tsx:773](../../apps/web/src/pages/book/OrderSections.tsx#L773)、814 行 |
| `OrderSections.1cd2d37b` | 写死 | 这个时间在当地不存在（夏令时调整），请换一个时间 | 文字 | [OrderSections.tsx:775](../../apps/web/src/pages/book/OrderSections.tsx#L775) |
| `OrderSections.ca0d5f1c` | 写死 | 这个时间已经过了，请选一个以后的时间 | 文字 | [OrderSections.tsx:776](../../apps/web/src/pages/book/OrderSections.tsx#L776)、923 行 |
| `OrderSections.17636b62` | 写死 | 太长了 | 文字 | [OrderSections.tsx:798](../../apps/web/src/pages/book/OrderSections.tsx#L798) |
| `OrderSections.5e9aed90` | 写死 | 格式不对 | 文字 | [OrderSections.tsx:798](../../apps/web/src/pages/book/OrderSections.tsx#L798) |
| `OrderSections.b2b444b3` | 写死 | 必填 | 文字 | [OrderSections.tsx:798](../../apps/web/src/pages/book/OrderSections.tsx#L798) |
| `OrderSections.606e3f9d` | 写死 | 请填写{place}的地址或酒店名 | 提示 | [OrderSections.tsx:806](../../apps/web/src/pages/book/OrderSections.tsx#L806) |
| `OrderSections.e6fd1a60` | 写死 | 地址太长了，最多 {addressMax} 个字，写酒店名或主要地址就可以 | 文字 | [OrderSections.tsx:806](../../apps/web/src/pages/book/OrderSections.tsx#L806) |
| `OrderSections.b0c9f479` | 写死 | 姓名太长了，最多 {nameMax} 个字 | 文字 | [OrderSections.tsx:808](../../apps/web/src/pages/book/OrderSections.tsx#L808) |
| `OrderSections.d4d8503b` | 写死 | 请填写带国家码的手机号，如 +81 90-1234-5678 | 提示 | [OrderSections.tsx:809](../../apps/web/src/pages/book/OrderSections.tsx#L809) |
| `OrderSections.72faacfa` | 写死 | 请填写邮箱，如 name@example.com | 提示 | [OrderSections.tsx:810](../../apps/web/src/pages/book/OrderSections.tsx#L810) |
| `OrderSections.9335f538` | 写死 | 邮箱太长了，最多 {emailMax} 个字符 | 文字 | [OrderSections.tsx:810](../../apps/web/src/pages/book/OrderSections.tsx#L810) |
| `OrderSections.43f17569` | 写死 | 上车 | 文字 | [OrderSections.tsx:812](../../apps/web/src/pages/book/OrderSections.tsx#L812) |
| `OrderSections.e91c65a3` | 写死 | 下车 | 文字 | [OrderSections.tsx:813](../../apps/web/src/pages/book/OrderSections.tsx#L813) |
| `OrderSections.90831b97` | 写死 | 用车日期和时间写得不对，请重新选择 | 提示 | [OrderSections.tsx:814](../../apps/web/src/pages/book/OrderSections.tsx#L814) |
| `OrderSections.13d395f0` | 写死 | 请填写人数 | 提示 | [OrderSections.tsx:815](../../apps/web/src/pages/book/OrderSections.tsx#L815) |
| `OrderSections.53a00927` | 写死 | 备注太长了，最多 {notesMax} 个字，请删短一些 | 文字 | [OrderSections.tsx:817](../../apps/web/src/pages/book/OrderSections.tsx#L817) |
| `OrderSections.4aae38d7` | 写死 | {…}没有通过检查，请检查后再提交 | 文字 | [OrderSections.tsx:821](../../apps/web/src/pages/book/OrderSections.tsx#L821) |
| `OrderSections.14e3d53b` | 写死 | 手机号 | 文字 | [OrderSections.tsx:824](../../apps/web/src/pages/book/OrderSections.tsx#L824) |
| `OrderSections.1742c048` | 写死 | 人数 | 文字 | [OrderSections.tsx:824](../../apps/web/src/pages/book/OrderSections.tsx#L824)、1004 行 |
| `OrderSections.2bc3ad1a` | 写死 | 下车地址 | 文字 | [OrderSections.tsx:824](../../apps/web/src/pages/book/OrderSections.tsx#L824) |
| `OrderSections.3ce491b0` | 写死 | 上车地址 | 文字 | [OrderSections.tsx:824](../../apps/web/src/pages/book/OrderSections.tsx#L824) |
| `OrderSections.61302c23` | 写死 | 行李 | 文字 | [OrderSections.tsx:824](../../apps/web/src/pages/book/OrderSections.tsx#L824) |
| `OrderSections.8711ed6f` | 写死 | 航班类型 | 文字 | [OrderSections.tsx:824](../../apps/web/src/pages/book/OrderSections.tsx#L824) |
| `OrderSections.8e4cc590` | 写死 | 时间 | 文字 | [OrderSections.tsx:824](../../apps/web/src/pages/book/OrderSections.tsx#L824) |
| `OrderSections.e5294fb5` | 写死 | 邮箱 | 文字 | [OrderSections.tsx:824](../../apps/web/src/pages/book/OrderSections.tsx#L824)、972 行 |
| `OrderSections.e5585719` | 写死 | 日期 | 文字 | [OrderSections.tsx:824](../../apps/web/src/pages/book/OrderSections.tsx#L824) |
| `OrderSections.f61f02e7` | 写死 | 姓名 | 名称 | [OrderSections.tsx:824](../../apps/web/src/pages/book/OrderSections.tsx#L824) |
| `OrderSections.b28fa59a` | 写死 | 有几项没有填好，请看标红的地方。 | 文字 | [OrderSections.tsx:842](../../apps/web/src/pages/book/OrderSections.tsx#L842) |
| `OrderSections.ae70f997` | 写死 | 没有改动。 | 文字 | [OrderSections.tsx:900](../../apps/web/src/pages/book/OrderSections.tsx#L900)、916 行 |
| `OrderSections.4d22c637` | 写死 | 已修改。 | 文字 | [OrderSections.tsx:912](../../apps/web/src/pages/book/OrderSections.tsx#L912) |
| `OrderSections.53bf1de2` | 写死 | 正在补收差价，稍后查看结果。 | 文字 | [OrderSections.tsx:912](../../apps/web/src/pages/book/OrderSections.tsx#L912) |
| `OrderSections.e3d4ad75` | 写死 | 修改已提交，等服务方确认。确认之前原预约仍然有效，结果会发邮件告诉您，也会显示在这里。{…} | 文字 | [OrderSections.tsx:912](../../apps/web/src/pages/book/OrderSections.tsx#L912) |
| `OrderSections.e9599a7c` | 写死 | 姓名、电话、邮箱、备注的修改已直接生效。 | 文字 | [OrderSections.tsx:912](../../apps/web/src/pages/book/OrderSections.tsx#L912) |
| `OrderSections.837bc7bd` | 写死 | 订单刚刚有了变化，请刷新页面后再改一次。 | 文字 | [OrderSections.tsx:917](../../apps/web/src/pages/book/OrderSections.tsx#L917) |
| `OrderSections.394dcf39` | 写死 | 上一次的修改还在等服务方确认。姓名、电话、邮箱随时可以直接改，备注在免费取消期内可以改，其他内容要等这次有结果。 | 文字 | [OrderSections.tsx:918](../../apps/web/src/pages/book/OrderSections.tsx#L918) |
| `OrderSections.35b10142` | 写死 | 提交的内容不符合要求，请检查后重试。 | 文字 | [OrderSections.tsx:932](../../apps/web/src/pages/book/OrderSections.tsx#L932) |
| `OrderSections.d0fe4aff` | 写死 | 有几项没有通过检查，请看标红的地方。 | 文字 | [OrderSections.tsx:932](../../apps/web/src/pages/book/OrderSections.tsx#L932) |
| `OrderSections.98977fe0` | 写死 | 改期后价格变高，补差价没有扣款成功，订单没有修改。可以换一个时间，或取消后重新预订。 | 文字 | [OrderSections.tsx:933](../../apps/web/src/pages/book/OrderSections.tsx#L933) |
| `OrderSections.dca10002` | 写死 | 修改订单 | 文字 | [OrderSections.tsx:934](../../apps/web/src/pages/book/OrderSections.tsx#L934)、941、966 行 |
| `OrderSections.2e159256` | 写死 | 修改待确认：服务方确认之前，原预约仍然有效，用车时间和其他内容都不变。姓名、电话、邮箱随时可以改，备注在免费取消期内可以改，其他内容要等这次有结果。 | 提示 | [OrderSections.tsx:943](../../apps/web/src/pages/book/OrderSections.tsx#L943) |
| `OrderSections.05121723` | 写死 | 您的修改没有通过，原预约不变，补过的差价会原路退回。如果不想继续用车，可以按取消政策在下面取消。 | 提示 | [OrderSections.tsx:944](../../apps/web/src/pages/book/OrderSections.tsx#L944) |
| `OrderSections.4924d700` | 写死 | 您的修改没有通过，原预约不变，补过的差价会原路退回。 | 提示 | [OrderSections.tsx:944](../../apps/web/src/pages/book/OrderSections.tsx#L944) |
| `OrderSections.c0c898ca` | 写死 | 您的修改没有通过，原预约不变，补过的差价会原路退回。如果不想继续用车，可以在下面免费取消。 | 提示 | [OrderSections.tsx:944](../../apps/web/src/pages/book/OrderSections.tsx#L944) |
| `OrderSections.383473c3` | 写死 | 退还 | 正文 | [OrderSections.tsx:953](../../apps/web/src/pages/book/OrderSections.tsx#L953) |
| `OrderSections.6e5ab0d2` | 写死 | 补收 | 正文 | [OrderSections.tsx:953](../../apps/web/src/pages/book/OrderSections.tsx#L953) |
| `OrderSections.8348db0e` | 写死 | 乘车人、航班号随时可以改 | 正文 | [OrderSections.tsx:963](../../apps/web/src/pages/book/OrderSections.tsx#L963) |
| `OrderSections.a00589ca` | 写死 | 乘车人随时可以改 | 正文 | [OrderSections.tsx:963](../../apps/web/src/pages/book/OrderSections.tsx#L963) |
| `OrderSections.f71ed544` | 写死 | {…}；地址、备注、人数行李和用车时间在免费取消期内可以改，改时间会按新时间重新计价（多退少补）。换车型请取消后重新预订。 | 正文 | [OrderSections.tsx:963](../../apps/web/src/pages/book/OrderSections.tsx#L963) |
| `OrderSections.49a502f4` | 写死 | 乘车人姓名 | 名称 | [OrderSections.tsx:970](../../apps/web/src/pages/book/OrderSections.tsx#L970) |
| `OrderSections.7df9ce0a` | 写死 | 手机号（含国家码） | 名称 | [OrderSections.tsx:971](../../apps/web/src/pages/book/OrderSections.tsx#L971) |
| `OrderSections.b411d21f` | 写死 | 以 + 和国家码开头，如 +81 90-1234-5678 | 说明 | [OrderSections.tsx:971](../../apps/web/src/pages/book/OrderSections.tsx#L971) |
| `OrderSections.24c160de` | 写死 | 如 NH211 | 说明 | [OrderSections.tsx:973](../../apps/web/src/pages/book/OrderSections.tsx#L973) |
| `OrderSections.fa26c2be` | 写死 | 航班号（选填） | 名称 | [OrderSections.tsx:973](../../apps/web/src/pages/book/OrderSections.tsx#L973) |
| `OrderSections.ed3a33cf` | 写死 | 行李（件） | 名称 | [OrderSections.tsx:1005](../../apps/web/src/pages/book/OrderSections.tsx#L1005) |
| `OrderSections.9d438737` | 写死 | 备注（选填） | 表单标签 | [OrderSections.tsx:1010](../../apps/web/src/pages/book/OrderSections.tsx#L1010) |
| `OrderSections.519a0f29` | 写死 | 最多 {notesMax} 字 | 正文 | [OrderSections.tsx:1028](../../apps/web/src/pages/book/OrderSections.tsx#L1028) |
| `OrderSections.df615def` | 写死 | 提交修改 | 按钮 | [OrderSections.tsx:1034](../../apps/web/src/pages/book/OrderSections.tsx#L1034) |
| `OrderSections.90ef4cc4` | 写死 | 不改了 | 按钮 | [OrderSections.tsx:1046](../../apps/web/src/pages/book/OrderSections.tsx#L1046) |
| `OrderSections.73c57f43` | 写死 | 订单还没有付款，取消不收任何费用。 | 文字 | [OrderSections.tsx:1060](../../apps/web/src/pages/book/OrderSections.tsx#L1060) |
| `OrderSections.dad027b2` | 写死 | 按取消政策，现在取消免费，全额退还 {…}，原路退回银行卡。 | 文字 | [OrderSections.tsx:1062](../../apps/web/src/pages/book/OrderSections.tsx#L1062) |
| `OrderSections.35fdff9d` | 写死 | 按取消政策，现在取消不退款（取消费 {…}）。 | 文字 | [OrderSections.tsx:1064](../../apps/web/src/pages/book/OrderSections.tsx#L1064) |
| `OrderSections.715af313` | 写死 | 按取消政策，现在取消扣 {…}，退还 {…}，原路退回银行卡。 | 文字 | [OrderSections.tsx:1065](../../apps/web/src/pages/book/OrderSections.tsx#L1065) |
| `OrderSections.18f9e8a9` | 写死 | 退款遇到问题，平台财务会处理并联系您 | 提示 | [OrderSections.tsx:1068](../../apps/web/src/pages/book/OrderSections.tsx#L1068) |
| `OrderSections.adb63e25` | 写死 | 已退款 | 文字 | [OrderSections.tsx:1068](../../apps/web/src/pages/book/OrderSections.tsx#L1068) |
| `OrderSections.c4c988b7` | 写死 | 退款处理中（几天内到账） | 文字 | [OrderSections.tsx:1068](../../apps/web/src/pages/book/OrderSections.tsx#L1068) |
| `OrderSections.3e33e70d` | 写死 | 取消原因 | 名称 | [OrderSections.tsx:1081](../../apps/web/src/pages/book/OrderSections.tsx#L1081) |
| `OrderSections.79c4567e` | 写死 | 已取消 | 正文 | [OrderSections.tsx:1081](../../apps/web/src/pages/book/OrderSections.tsx#L1081) |
| `OrderSections.5c538672` | 写死 | 取消费 | 名称 | [OrderSections.tsx:1082](../../apps/web/src/pages/book/OrderSections.tsx#L1082) |
| `OrderSections.a6a14e10` | 写死 | 退款 | 名称 | [OrderSections.tsx:1083](../../apps/web/src/pages/book/OrderSections.tsx#L1083) |
| `OrderSections.ed63f28d` | 写死 | 这张订单现在不能在网上取消了，请联系客服。 | 文字 | [OrderSections.tsx:1096](../../apps/web/src/pages/book/OrderSections.tsx#L1096) |
| `OrderSections.b3b7cc10` | 写死 | 计算退款 | 文字 | [OrderSections.tsx:1099](../../apps/web/src/pages/book/OrderSections.tsx#L1099) |
| `OrderSections.fd1e8db7` | 写死 | 订单已取消。 | 文字 | [OrderSections.tsx:1111](../../apps/web/src/pages/book/OrderSections.tsx#L1111) |
| `OrderSections.5c1c0e63` | 写死 | 取消订单 | 文字 | [OrderSections.tsx:1114](../../apps/web/src/pages/book/OrderSections.tsx#L1114)、1121、1128 行 |
| `OrderSections.485c8d84` | 写死 | 取消政策：{…}（按订单总价计算）。 | 正文 | [OrderSections.tsx:1123](../../apps/web/src/pages/book/OrderSections.tsx#L1123) |
| `OrderSections.f31998ec` | 写死 | 正在计算 | 文字 | [OrderSections.tsx:1126](../../apps/web/src/pages/book/OrderSections.tsx#L1126) |
| `OrderSections.96f89822` | 写死 | 修改没有被确认，免费取消 | 按钮 | [OrderSections.tsx:1132](../../apps/web/src/pages/book/OrderSections.tsx#L1132) |
| `OrderSections.a44c0768` | 写死 | 确认取消订单 | 读屏说明 | [OrderSections.tsx:1136](../../apps/web/src/pages/book/OrderSections.tsx#L1136)、1142 行 |
| `OrderSections.3a33f659` | 写死 | 取消后不能恢复，要用车需要重新预订。 | 正文 | [OrderSections.tsx:1138](../../apps/web/src/pages/book/OrderSections.tsx#L1138) |
| `OrderSections.fedab93d` | 写死 | 正在取消 | 文字 | [OrderSections.tsx:1140](../../apps/web/src/pages/book/OrderSections.tsx#L1140) |
| `OrderSections.c7644ce6` | 写死 | 不取消了 | 按钮 | [OrderSections.tsx:1145](../../apps/web/src/pages/book/OrderSections.tsx#L1145) |
| `OrderSections.2031d2bf` | 写死 | 需要帮助 | 标题 | [OrderSections.tsx:1162](../../apps/web/src/pages/book/OrderSections.tsx#L1162) |
| `OrderSections.42b6366d` | 写死 | 对订单有疑问、找不到司机，或者要改网上改不了的内容，请打电话给客服。 | 正文 | [OrderSections.tsx:1163](../../apps/web/src/pages/book/OrderSections.tsx#L1163) |
| `OrderSections.b5d8f462` | 写死 | 打电话给客服 {phone} | 链接 | [OrderSections.tsx:1166](../../apps/web/src/pages/book/OrderSections.tsx#L1166) |
| `OrderSections.1a00e9d3` | 写死 | 联系时请提供订单号 {order\_no}。 | 正文 | [OrderSections.tsx:1169](../../apps/web/src/pages/book/OrderSections.tsx#L1169) |

## 多个页面共用：官网的地图选点（book-form-texts.ts）

用在：供应商后台 · Webhook 设置（运营后台的推送记录也在这里）；供应商后台 · 价格规则总览；供应商后台 · 企业信息；供应商后台 · 公司；供应商后台 · 区域列表；供应商后台 · 区域地图（运营后台也用）；供应商后台 · 区域编辑；供应商后台 · 司机和车辆；供应商后台 · 商品列表；供应商后台 · 商品编辑；供应商后台 · 工单；供应商后台 · 收款账户；供应商后台 · 救援单和扣款；供应商后台 · 服务表现；供应商后台 · 订单（列表、详情）；供应商后台 · 账单；供应商后台 · 通知（运营后台的通知中心、通知模板也在这里）；供应商后台 · 首页；司机页 · 司机任务页；官网（客人预订） · 多日行程报价页（/book/trip）；官网（客人预订） · 官网外框（页头、页脚、出错页）；官网（客人预订） · 旧预订地址跳转；官网（客人预订） · 法律文案（特定商取引法に基づく表記、キャンセルポリシー、プライバシーポリシー）；官网（客人预订） · 订单页（查订单、管理订单）；官网（客人预订） · 预订页（/book）；嵌入预订（合作网站上的组件和嵌入页） · 嵌入预订页（合作网站里的预订页）；登录和账号（两个后台共用） · 两步验证；登录和账号（两个后台共用） · 修改密码；登录和账号（两个后台共用） · 找不到页面；登录和账号（两个后台共用） · 登录；登录和账号（两个后台共用） · 设置密码（接受邀请、重设密码）；运营后台 · 主数据 · 地点；运营后台 · 主数据 · 车型组和附加服务；运营后台 · 主数据列表（城市、地点、车型组、附加服务）；运营后台 · 主数据编辑（共用表单）；运营后台 · 人工报价；运营后台 · 供应商（列表、新建、详情）；运营后台 · 共享区域去重；运营后台 · 取消政策；运营后台 · 商品（只读查看）；运营后台 · 处理导入的机场；运营后台 · 官网设置；运营后台 · 嵌入组件；运营后台 · 工单详情；运营后台 · 工单（列表、新建）；运营后台 · 平台员工；运营后台 · 异常队列；运营后台 · 待审核；运营后台 · 报价试算；运营后台 · 收款账户审核和银行文件；运营后台 · 救援；运营后台 · 未覆盖需求；运营后台 · 汇率；运营后台 · 渠道；运营后台 · 系统设置（审计日志、系统状态）；运营后台 · 订单（列表、详情）；运营后台 · 财务结算（账单、付款批次）；运营后台 · 账号安全和角色；运营后台 · 资质审核；运营后台 · 赔付表；运营后台 · 首页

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

用在：供应商后台 · Webhook 设置（运营后台的推送记录也在这里）；供应商后台 · 价格规则总览；供应商后台 · 企业信息；供应商后台 · 公司；供应商后台 · 区域列表；供应商后台 · 区域地图（运营后台也用）；供应商后台 · 区域编辑；供应商后台 · 司机和车辆；供应商后台 · 商品列表；供应商后台 · 商品编辑；供应商后台 · 工单；供应商后台 · 收款账户；供应商后台 · 救援单和扣款；供应商后台 · 服务表现；供应商后台 · 订单（列表、详情）；供应商后台 · 账单；供应商后台 · 通知（运营后台的通知中心、通知模板也在这里）；供应商后台 · 首页；司机页 · 司机任务页；官网（客人预订） · 多日行程报价页（/book/trip）；官网（客人预订） · 官网外框（页头、页脚、出错页）；官网（客人预订） · 旧预订地址跳转；官网（客人预订） · 法律文案（特定商取引法に基づく表記、キャンセルポリシー、プライバシーポリシー）；官网（客人预订） · 订单页（查订单、管理订单）；官网（客人预订） · 预订页（/book）；嵌入预订（合作网站上的组件和嵌入页） · 嵌入预订页（合作网站里的预订页）；登录和账号（两个后台共用） · 两步验证；登录和账号（两个后台共用） · 修改密码；登录和账号（两个后台共用） · 找不到页面；登录和账号（两个后台共用） · 登录；登录和账号（两个后台共用） · 设置密码（接受邀请、重设密码）；运营后台 · 主数据 · 地点；运营后台 · 主数据 · 车型组和附加服务；运营后台 · 主数据列表（城市、地点、车型组、附加服务）；运营后台 · 主数据编辑（共用表单）；运营后台 · 人工报价；运营后台 · 供应商（列表、新建、详情）；运营后台 · 共享区域去重；运营后台 · 取消政策；运营后台 · 商品（只读查看）；运营后台 · 处理导入的机场；运营后台 · 官网设置；运营后台 · 嵌入组件；运营后台 · 工单详情；运营后台 · 工单（列表、新建）；运营后台 · 平台员工；运营后台 · 异常队列；运营后台 · 待审核；运营后台 · 报价试算；运营后台 · 收款账户审核和银行文件；运营后台 · 救援；运营后台 · 未覆盖需求；运营后台 · 汇率；运营后台 · 渠道；运营后台 · 系统设置（审计日志、系统状态）；运营后台 · 订单（列表、详情）；运营后台 · 财务结算（账单、付款批次）；运营后台 · 账号安全和角色；运营后台 · 资质审核；运营后台 · 赔付表；运营后台 · 首页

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

用在：供应商后台 · Webhook 设置（运营后台的推送记录也在这里）；供应商后台 · 价格规则总览；供应商后台 · 企业信息；供应商后台 · 公司；供应商后台 · 区域列表；供应商后台 · 区域地图（运营后台也用）；供应商后台 · 区域编辑；供应商后台 · 司机和车辆；供应商后台 · 商品列表；供应商后台 · 商品编辑；供应商后台 · 工单；供应商后台 · 收款账户；供应商后台 · 救援单和扣款；供应商后台 · 服务表现；供应商后台 · 订单（列表、详情）；供应商后台 · 账单；供应商后台 · 通知（运营后台的通知中心、通知模板也在这里）；供应商后台 · 首页；司机页 · 司机任务页；官网（客人预订） · 多日行程报价页（/book/trip）；官网（客人预订） · 官网外框（页头、页脚、出错页）；官网（客人预订） · 旧预订地址跳转；官网（客人预订） · 法律文案（特定商取引法に基づく表記、キャンセルポリシー、プライバシーポリシー）；官网（客人预订） · 订单页（查订单、管理订单）；官网（客人预订） · 预订页（/book）；嵌入预订（合作网站上的组件和嵌入页） · 嵌入预订页（合作网站里的预订页）；登录和账号（两个后台共用） · 两步验证；登录和账号（两个后台共用） · 修改密码；登录和账号（两个后台共用） · 找不到页面；登录和账号（两个后台共用） · 登录；登录和账号（两个后台共用） · 设置密码（接受邀请、重设密码）；运营后台 · 主数据 · 地点；运营后台 · 主数据 · 车型组和附加服务；运营后台 · 主数据列表（城市、地点、车型组、附加服务）；运营后台 · 主数据编辑（共用表单）；运营后台 · 人工报价；运营后台 · 供应商（列表、新建、详情）；运营后台 · 共享区域去重；运营后台 · 取消政策；运营后台 · 商品（只读查看）；运营后台 · 处理导入的机场；运营后台 · 官网设置；运营后台 · 嵌入组件；运营后台 · 工单详情；运营后台 · 工单（列表、新建）；运营后台 · 平台员工；运营后台 · 异常队列；运营后台 · 待审核；运营后台 · 报价试算；运营后台 · 收款账户审核和银行文件；运营后台 · 救援；运营后台 · 未覆盖需求；运营后台 · 汇率；运营后台 · 渠道；运营后台 · 系统设置（审计日志、系统状态）；运营后台 · 订单（列表、详情）；运营后台 · 财务结算（账单、付款批次）；运营后台 · 账号安全和角色；运营后台 · 资质审核；运营后台 · 赔付表；运营后台 · 首页

文件：`apps/web/src/pages/book/new/book-parts-texts.ts`

| key | 状态 | 中文 | 类型 | 位置 |
| --- | --- | --- | --- | --- |
| `book-parts.twoSentences` | 已走 key | {first}{second} | 文字 | [book-parts-texts.ts:91](../../apps/web/src/pages/book/new/book-parts-texts.ts#L91) |
| `book-parts.labelWithNote` | 已走 key | {label}（{note}） | 名称 | [book-parts-texts.ts:92](../../apps/web/src/pages/book/new/book-parts-texts.ts#L92) |
| `book-parts.pageTitle` | 已走 key | 预订用车 · NOZOMI 用车 | 标题 | [book-parts-texts.ts:93](../../apps/web/src/pages/book/new/book-parts-texts.ts#L93) |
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

用在：供应商后台 · Webhook 设置（运营后台的推送记录也在这里）；供应商后台 · 价格规则总览；供应商后台 · 企业信息；供应商后台 · 公司；供应商后台 · 区域列表；供应商后台 · 区域地图（运营后台也用）；供应商后台 · 区域编辑；供应商后台 · 司机和车辆；供应商后台 · 商品列表；供应商后台 · 商品编辑；供应商后台 · 工单；供应商后台 · 收款账户；供应商后台 · 救援单和扣款；供应商后台 · 服务表现；供应商后台 · 订单（列表、详情）；供应商后台 · 账单；供应商后台 · 通知（运营后台的通知中心、通知模板也在这里）；供应商后台 · 首页；司机页 · 司机任务页；官网（客人预订） · 多日行程报价页（/book/trip）；官网（客人预订） · 官网外框（页头、页脚、出错页）；官网（客人预订） · 旧预订地址跳转；官网（客人预订） · 法律文案（特定商取引法に基づく表記、キャンセルポリシー、プライバシーポリシー）；官网（客人预订） · 订单页（查订单、管理订单）；官网（客人预订） · 预订页（/book）；嵌入预订（合作网站上的组件和嵌入页） · 嵌入预订页（合作网站里的预订页）；登录和账号（两个后台共用） · 两步验证；登录和账号（两个后台共用） · 修改密码；登录和账号（两个后台共用） · 找不到页面；登录和账号（两个后台共用） · 登录；登录和账号（两个后台共用） · 设置密码（接受邀请、重设密码）；运营后台 · 主数据 · 地点；运营后台 · 主数据 · 车型组和附加服务；运营后台 · 主数据列表（城市、地点、车型组、附加服务）；运营后台 · 主数据编辑（共用表单）；运营后台 · 人工报价；运营后台 · 供应商（列表、新建、详情）；运营后台 · 共享区域去重；运营后台 · 取消政策；运营后台 · 商品（只读查看）；运营后台 · 处理导入的机场；运营后台 · 官网设置；运营后台 · 嵌入组件；运营后台 · 工单详情；运营后台 · 工单（列表、新建）；运营后台 · 平台员工；运营后台 · 异常队列；运营后台 · 待审核；运营后台 · 报价试算；运营后台 · 收款账户审核和银行文件；运营后台 · 救援；运营后台 · 未覆盖需求；运营后台 · 汇率；运营后台 · 渠道；运营后台 · 系统设置（审计日志、系统状态）；运营后台 · 订单（列表、详情）；运营后台 · 财务结算（账单、付款批次）；运营后台 · 账号安全和角色；运营后台 · 资质审核；运营后台 · 赔付表；运营后台 · 首页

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
