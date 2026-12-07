# 客人文案译文词表（中 / 日 / 英）

M11-04 起客人看到的文案按这张词表翻译（ADR 0113）。词表由监工 2026-12-06 在 #288 补充确认（同日审 #407 时定：「注文」一律改「予約」，乗車地 / 降車地 改 乗車場所 / 降車場所）；新增词条在翻译的 PR 里一起加，监工审日文时一起看。

## 写法

- **日文**：です・ます体，短句；按钮、标题用名词结尾（「予約する」「お支払い」）。
- **英文**：句首大写，按钮用动词开头（Book now、Pay），不用全大写。
- 金额照现在的写法「21,780 JPY」，三种语言一样；日期时间按语言写（见 `apps/web/src/lib/site-display.ts` 的 `GUEST_DATE_TEXTS`）。
- 车型名、代表车型不翻译（「Toyota Alphard or similar」照旧，ADR 0068）。

## 词条

| 中文 | 日文 | English | 说明 |
| --- | --- | --- | --- |
| 接机 | 空港お迎え | Airport pickup | 监工 2026-12-06 |
| 送机 | 空港お送り | Airport drop-off | 监工 2026-12-06 |
| 包车 | 貸切 | Charter | 监工 2026-12-06 |
| 区间 | 地点間送迎 | Point-to-point | 监工 2026-12-06（新预订页标签「区间」） |
| 代表车型 | 代表車種 | e.g. | 监工 2026-12-06；英文在车型名前写「e.g. Toyota Alphard」 |
| 同级车型 | 同等クラスの車種 | Similar models | ADR 0068 |
| 车型组名「经济 N 座」 | エコノミー N人乗り | Economy N Seater | 监工 2026-12-07；车型组名是运营后台填的数据，按这个写法 |
| 车型组名「舒适 N 座」 | コンフォート N人乗り | Comfort N Seater | 同上 |
| 车型组名「商务 N 座」 | ビジネス N人乗り | Business N Seater | 同上 |
| 车型组名「豪华 N 座」 | ラグジュアリー N人乗り | Luxury N Seater | 同上 |
| 车型组名「巴士 N 座」 | バス N人乗り | Bus N Seater | 监工 2026-12-08；车型写法的车型组 |
| 车型组名「经济 / 舒适 MPV N 座」 | エコノミー / コンフォート MPV N人乗り | Economy / Comfort MPV N Seater | 同上 |
| 车型组名「经济 / 舒适轿车 N 座」 | エコノミー / コンフォート セダン N人乗り | Economy / Comfort Sedan N Seater | 同上 |
| 车型组名「电动车 N 座」 | EV N人乗り | EV N Seater | 同上 |
| 车型组名「豪华电动 MPV N 座」 | ラグジュアリー EV MPV N人乗り | Luxury EV MPV N Seater | 同上 |
| 车型组名「尊享 N 座」 | VIP N人乗り | VIP N Seater | 同上 |
| 车型组名「SUV N 座」 | SUV N人乗り | SUV N Seater | 同上 |
| 最多乘客 | 最大乗車人数 | Max passengers | ADR 0068 |
| 最多行李 | 最大荷物数 | Max luggage | ADR 0068 |
| 订单 | ご予約 / 予約 | Order | 监工 2026-12-06：用车服务不说「注文」（像网购） |
| 订单号 | 予約番号 | Order no. | 同上 |
| 查订单 | 予約の確認 | Look up your order | 顶栏入口；同上 |
| 核对订单 | ご予約内容の確認 | Review your order | 第 4 步标题；不用「ご予約の確認」，免得和顶栏「予約の確認」（查订单）撞名 |
| 预订用车 | 配車を予約 | Book a ride | 顶栏入口 |
| 付款 | お支払い | Payment / Pay | 区块标题 / 按钮 |
| 取消 | キャンセル | Cancel | |
| 取消政策 | キャンセルポリシー | Cancellation policy | |
| 免费等待 | 無料待機 | Free waiting time | |
| 司机 | ドライバー | Driver | |
| 航班号 | 便名 | Flight number | |
| 上车地点 | 乗車場所 | Pickup location | 监工 2026-12-06 |
| 下车地点 | 降車場所 | Drop-off location | 监工 2026-12-06 |
| 经停点 | 経由地 | Stop | |
| 常用线路 | 定番ルート | Popular routes | M9E-04 预订页包车上面的线路列表（运营配好的包车行程）；待监工审 |
| 当地时间 | 現地時間 | local time | |
| 附加服务 | オプション | Extras | |
| 客服 | カスタマーサポート | Customer support | |
