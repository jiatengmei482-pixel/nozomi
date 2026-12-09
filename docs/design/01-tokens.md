# 设计令牌

数值以 [`tokens.css`](./tokens.css) 为准，本文解释每个令牌用在哪里。令牌名省略了 `--` 前缀时，指的就是同名的 CSS 自定义属性（如 `color-bg-page` = `var(--color-bg-page)`）。

## 1. 颜色

**两套配色 × 亮暗两色 = 4 套**（M12-11，ADR 0119）：

- 默认「中性 + 品牌蓝」：黑白灰为主（参考 shadcn/ui），MoveGlobal 品牌蓝只用在选中、链接、复选框、聚焦环、图表；主按钮黑底白字。
- 「暖橙」：`<html data-palette="warm">`，主按钮、选中、链接、图表都用暖橙，底色带一点暖白。**只在后台用**；官网、嵌入页、司机页、邮件固定中性（index.html 的内联脚本跳过这些路径）。
- 亮色 / 暗色照旧由 `data-theme` 决定（不设 = 跟随系统），和配色互不影响。

下表四列依次是：中性·亮（`:root`）、中性·暗、暖橙·亮、暖橙·暗。

### 1.1 背景

| 令牌 | 中性·亮 | 中性·暗 | 暖橙·亮 | 暖橙·暗 | 用途 |
| --- | --- | --- | --- | --- | --- |
| `color-bg-page` | `#FAFAFA` | `#09090B` | `#FFFAF5` | `#110C09` | 页面底色 |
| `color-bg-surface` | `#FFFFFF` | `#141416` | `#FFFFFF` | `#1A1410` | 卡片、表格、对话框、输入框、侧边栏、顶栏 |
| `color-bg-subtle` | `#F4F4F5` | `#1E1E22` | `#FAF4EE` | `#241C17` | 表头、分组标题条、只读字段、骨架屏 |
| `color-bg-hover` | `#EDEDEF` | `#27272A` | `#F3EBE2` | `#2E241D` | 行、菜单项、次要按钮的悬停 |
| `color-bg-selected` | `#EBF1FA` | `#16243A` | `#FFEDDD` | `#3A2315` | 选中的行、选中的导航项 |
| `color-bg-disabled` | `#F4F4F5` | `#1E1E22` | `#FAF4EE` | `#241C17` | 禁用的控件 |
| `color-bg-inverse` | `#18181B` | `#FAFAFA` | `#1C1917` | `#FAF6F2` | Toast、气泡提示 |
| `color-bg-overlay` | `rgb(9 9 11 / 0.5)` | `rgb(0 0 0 / 0.6)` | `rgb(28 25 23 / 0.5)` | `rgb(0 0 0 / 0.6)` | 对话框、手机侧边栏后面的遮罩 |

### 1.2 文字

| 令牌 | 中性·亮 | 中性·暗 | 暖橙·亮 | 暖橙·暗 | 用途 |
| --- | --- | --- | --- | --- | --- |
| `color-text-primary` | `#18181B` | `#FAFAFA` | `#1C1917` | `#FAF6F2` | 正文、标题、表格内容 |
| `color-text-secondary` | `#52525B` | `#B4B4BC` | `#57534E` | `#C2B8AE` | 字段标签、次要信息 |
| `color-text-tertiary` | `#686870` | `#8E8E98` | `#6C655F` | `#9C9188` | 表头、辅助说明、占位文字、时间戳 |
| `color-text-disabled` | `#A1A1AA` | `#52525B` | `#A8A29E` | `#5C524A` | 禁用控件的文字（只用于禁用态） |
| `color-text-inverse` | `#FFFFFF` | `#18181B` | `#FFFFFF` | `#1C1917` | `color-bg-inverse` 上的文字 |
| `color-text-link` | `#1F5FA8` | `#8DB8F2` | `#B13D0A` | `#FDBA74` | 链接、文字按钮、选中导航项的文字 |

### 1.3 边框

| 令牌 | 中性·亮 | 中性·暗 | 暖橙·亮 | 暖橙·暗 | 用途 |
| --- | --- | --- | --- | --- | --- |
| `color-border-default` | `#E4E4E7` | `#2A2A2F` | `#EDE5DC` | `#33291F` | 分隔线、卡片和表格的边线（装饰性，约等于参考站的 #e5e5e5） |
| `color-border-strong` | `#8A8A93` | `#75757F` | `#8F877F` | `#827569` | 输入框、选择器、复选框、次要按钮的边框（要让人看得出「这是个控件」） |
| `color-border-focus` | `#2B6CB0` | `#8DB8F2` | `#C2410C` | `#FDBA74` | 聚焦环 |

### 1.4 主色（选中、链接、图表）

| 令牌 | 中性·亮 | 中性·暗 | 暖橙·亮 | 暖橙·暗 | 用途 |
| --- | --- | --- | --- | --- | --- |
| `color-primary` | `#1F5FA8` | `#5B9BE6` | `#C2410C` | `#F97316` | 选中的复选框和开关、当前菜单项的指示条、标签页下划线、进度条、图表主色、地图上的路线 |
| `color-primary-hover` | `#1A5190` | `#74ABEA` | `#A3360A` | `#FB8A3C` | 主色底的悬停 |
| `color-primary-active` | `#15437A` | `#4A8AD8` | `#862C08` | `#EA6A0C` | 主色底的按下 |
| `color-on-primary` | `#FFFFFF` | `#09090B` | `#FFFFFF` | `#1C1917` | 主色底上的文字和图标（步骤编号、徽章数字） |
| `color-primary-subtle` | `#EBF1FA` | `#16243A` | `#FFEDDD` | `#3A2315` | 主色浅底（选中导航项、文字按钮悬停） |

暗色下不能把 `color-primary` 当文字颜色用，文字一律用 `color-text-link`。

### 1.4.1 主操作按钮（M12-11）

| 令牌 | 中性·亮 | 中性·暗 | 暖橙·亮 | 暖橙·暗 | 用途 |
| --- | --- | --- | --- | --- | --- |
| `color-action` | `#18181B` | `#FAFAFA` | `#C2410C` | `#F97316` | 主按钮底色（中性：黑底；暖橙：橙底） |
| `color-action-hover` | `#27272A` | `#E4E4E7` | `#A3360A` | `#FB8A3C` | 主按钮悬停 |
| `color-action-active` | `#3F3F46` | `#D4D4D8` | `#862C08` | `#EA6A0C` | 主按钮按下 |
| `color-on-action` | `#FFFFFF` | `#18181B` | `#FFFFFF` | `#1C1917` | 主按钮上的文字和图标 |

参考站的主按钮是黑底白字；「选中」用主色（品牌蓝 / 暖橙）。所以主按钮单独一组令牌，不再和选中状态共用 `color-primary`。暗色中性的主按钮反过来是白底黑字；暖橙暗色是亮橙底深色字（白字在亮橙上只有 2.8:1，不够 AA）。

### 1.4.2 品牌

| 令牌 | 中性·亮 | 中性·暗 | 暖橙·亮 | 暖橙·暗 | 用途 |
| --- | --- | --- | --- | --- | --- |
| `color-brand` | `#0B1A2C` | `#0B1A2C` | `#0B1A2C` | `#0B1A2C` | 品牌色带：登录页顶部、官网页眉、邮件页眉（MoveGlobal 海军蓝，取自 moveglobal.io 的 `--mg-night`） |
| `color-on-brand` | `#FFFFFF` | `#FFFFFF` | `#FFFFFF` | `#FFFFFF` | 色带上的品牌标识、页面名称 |
| `color-on-brand-muted` | `#B9C3CF` | `#B9C3CF` | `#B9C3CF` | `#B9C3CF` | 色带上的次要文字 |

色带上只放品牌和页面名称，**不放按钮、输入框、其他链接**（聚焦环和控件颜色没有为深色底校验过）。需要放控件时，把控件放在 `bg-surface` 的小底板上。唯一的例外是品牌本身做成的链接（官网页眉回到预订页，M6-05）：它的聚焦环改用 `color-on-brand`，不用默认的 `border-focus`。

### 1.5 状态色

每种状态三个令牌：`-text`（文字和图标）、`-bg`（浅底）、`-border`（浅底的描边，装饰性）。成功、警告、危险、信息四种在两套配色里相同；中性状态跟着配色的灰走（暖橙里是暖灰），见本节末尾的表。

| 状态 | 含义 | `-text` 亮 / 暗 | `-bg` 亮 / 暗 | `-border` 亮 / 暗 |
| --- | --- | --- | --- | --- |
| `success` | 已完成、已通过、正常 | `#146C3A` / `#6FD397` | `#E2F4E8` / `#12301F` | `#9AD1AE` / `#245C3C` |
| `warning` | 快到期、需要留意、待处理且有时限 | `#8A4B00` / `#F0BD5E` | `#FCEFD2` / `#38290B` | `#E5BE6A` / `#6B4E14` |
| `danger` | 超时、失败、已拒绝、不可恢复的操作 | `#B42318` / `#FF9C91` | `#FDE8E6` / `#401815` | `#F0A9A2` / `#7A2D27` |
| `info` | 进行中、提示说明 | `#0A5F86` / `#6EC5EE` | `#E0F0F9` / `#0E2C3D` | `#93C8E6` / `#1D5673` |
| `neutral` | 草稿、未开始、已停用、已取消 | `#52525B` / `#B4B4BC` | `#F4F4F5` / `#27272A` | `#E4E4E7` / `#3F3F46` |

危险色另有实底一组，用于危险按钮和出错输入框的边框：

| 令牌 | 中性·亮 | 中性·暗 | 暖橙·亮 | 暖橙·暗 | 用途 |
| --- | --- | --- | --- | --- | --- |
| `color-danger-solid` | `#C4281C` | `#C9352A` | `#C4281C` | `#C9352A` | 危险按钮底色、出错输入框边框 |
| `color-danger-solid-hover` | `#A32015` | `#CE3B30` | `#A32015` | `#CE3B30` | 危险按钮悬停 |
| `color-danger-solid-active` | `#861A11` | `#A82A20` | `#861A11` | `#A82A20` | 危险按钮按下 |
| `color-on-danger` | `#FFFFFF` | `#FFFFFF` | `#FFFFFF` | `#FFFFFF` | 危险按钮文字 |

中性状态在四套里的值：

| 令牌 | 中性·亮 | 中性·暗 | 暖橙·亮 | 暖橙·暗 | 用途 |
| --- | --- | --- | --- | --- | --- |
| `color-neutral-text` | `#52525B` | `#B4B4BC` | `#57534E` | `#C2B8AE` | 中性状态的文字 |
| `color-neutral-bg` | `#F4F4F5` | `#27272A` | `#F5F0EA` | `#2E241D` | 中性状态的浅底 |
| `color-neutral-border` | `#E4E4E7` | `#3F3F46` | `#E7DED4` | `#4A3D33` | 中性状态的描边 |

### 1.6 允许的搭配与对比度

要求：正文和控件文字 ≥ 4.5:1，控件边框、聚焦环、图形 ≥ 3:1（WCAG 2.1 AA）。下表的数值由 `contrast-check.mjs` 从 `tokens.css` 算出，4 套全部达标。

**文字放在五种通用背景上**（`bg-page`、`bg-surface`、`bg-subtle`、`bg-hover`、`bg-selected` 任意一种都可以）。表中是五种背景里最低的那个值：

| 文字令牌 | 中性·亮最低 | 中性·暗最低 | 暖橙·亮最低 | 暖橙·暗最低 | 在 `bg-surface` 上（四套） |
| --- | --- | --- | --- | --- | --- |
| `text-primary` | 15.15 | 14.27 | 14.82 | 13.65 | 17.72 / 17.63 / 17.49 / 16.96 |
| `text-secondary` | 6.61 | 7.23 | 6.46 | 7.52 | 7.73 / 8.93 / 7.63 / 9.35 |
| `text-tertiary` | 4.72 | 4.59 | 4.86 | 4.76 | 5.52 / 5.67 / 5.73 / 5.92 |
| `text-link` | 5.51 | 7.28 | 5.02 | 8.70 | 6.44 / 9.00 / 5.93 / 10.81 |
| `success-text` | 5.55 | 8.11 | 5.50 | 7.99 | 6.49 / 10.02 / 6.49 / 9.94 |
| `warning-text` | 5.82 | 8.61 | 5.76 | 8.49 | 6.80 / 10.64 / 6.80 / 10.55 |
| `danger-text` | 5.62 | 7.39 | 5.57 | 7.28 | 6.57 / 9.13 / 6.57 / 9.05 |
| `info-text` | 6.00 | 7.72 | 5.94 | 7.61 | 7.01 / 9.54 / 7.01 / 9.45 |

**固定搭配**：

| 前景 | 背景 | 用途 | 要求 | 中性·亮 | 中性·暗 | 暖橙·亮 | 暖橙·暗 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `on-primary` | `primary` | 主色底上的文字（步骤编号、徽章数字） | 4.5 | 6.44 | 6.89 | 5.18 | 6.24 |
| `on-primary` | `primary-hover` | 主色底上的文字（悬停） | 4.5 | 8.00 | 8.30 | 6.80 | 7.33 |
| `on-primary` | `primary-active` | 主色底上的文字（按下） | 4.5 | 9.93 | 5.61 | 8.83 | 5.47 |
| `on-action` | `action` | 主按钮文字 | 4.5 | 17.72 | 16.97 | 5.18 | 6.24 |
| `on-action` | `action-hover` | 主按钮文字（悬停） | 4.5 | 14.89 | 13.96 | 6.80 | 7.33 |
| `on-action` | `action-active` | 主按钮文字（按下） | 4.5 | 10.44 | 11.99 | 8.83 | 5.47 |
| `on-danger` | `danger-solid` | 危险按钮文字 | 4.5 | 5.73 | 5.22 | 5.73 | 5.22 |
| `on-danger` | `danger-solid-hover` | 危险按钮文字（悬停） | 4.5 | 7.57 | 4.89 | 7.57 | 4.89 |
| `on-danger` | `danger-solid-active` | 危险按钮文字（按下） | 4.5 | 9.68 | 6.96 | 9.68 | 6.96 |
| `text-link` | `primary-subtle` | 选中导航项、主色浅底上的文字 | 4.5 | 5.67 | 7.62 | 5.20 | 8.70 |
| `success-text` | `success-bg` | 状态徽标、提示条 | 4.5 | 5.67 | 7.79 | 5.67 | 7.79 |
| `warning-text` | `warning-bg` | 状态徽标、提示条 | 4.5 | 5.97 | 8.15 | 5.97 | 8.15 |
| `danger-text` | `danger-bg` | 状态徽标、提示条 | 4.5 | 5.59 | 7.66 | 5.59 | 7.66 |
| `info-text` | `info-bg` | 状态徽标、提示条 | 4.5 | 6.01 | 7.53 | 6.01 | 7.53 |
| `neutral-text` | `neutral-bg` | 状态徽标 | 4.5 | 7.03 | 7.23 | 6.73 | 7.76 |
| `text-primary` | `success-bg` | 提示条正文 | 4.5 | 15.47 | 13.70 | 15.27 | 13.30 |
| `text-primary` | `warning-bg` | 提示条正文 | 4.5 | 15.54 | 13.50 | 15.34 | 13.11 |
| `text-primary` | `danger-bg` | 提示条正文 | 4.5 | 15.07 | 14.80 | 14.87 | 14.37 |
| `text-primary` | `info-bg` | 提示条正文 | 4.5 | 15.19 | 13.91 | 14.99 | 13.50 |
| `text-inverse` | `bg-inverse` | Toast、气泡提示 | 4.5 | 17.72 | 16.97 | 17.49 | 16.26 |
| `border-strong` | `bg-surface` | 输入框边框 | 3 | 3.42 | 4.04 | 3.54 | 4.08 |
| `border-strong` | `bg-page` | 输入框边框 | 3 | 3.28 | 4.37 | 3.41 | 4.35 |
| `border-focus` | `bg-surface` | 聚焦环 | 3 | 5.42 | 9.00 | 5.18 | 10.81 |
| `border-focus` | `bg-page` | 聚焦环 | 3 | 5.19 | 9.73 | 4.99 | 11.53 |
| `border-focus` | `bg-subtle` | 聚焦环 | 3 | 4.93 | 8.13 | 4.74 | 9.93 |
| `danger-solid` | `bg-surface` | 出错输入框边框 | 3 | 5.73 | 3.53 | 5.73 | 3.50 |
| `danger-solid` | `bg-page` | 出错输入框边框 | 3 | 5.49 | 3.81 | 5.52 | 3.73 |
| `primary` | `bg-surface` | 选中的复选框、开关、进度条 | 3 | 6.44 | 6.37 | 5.18 | 6.51 |
| `primary` | `bg-page` | 选中的复选框、开关、进度条 | 3 | 6.17 | 6.89 | 4.99 | 6.93 |
| `on-brand` | `brand` | 品牌色带上的字标和页面名称 | 4.5 | 17.52 | 17.52 | 17.52 | 17.52 |
| `on-brand-muted` | `brand` | 品牌色带上的次要文字 | 4.5 | 9.82 | 9.82 | 9.82 | 9.82 |

**不在表里的组合不要用。** 特别是：

- 状态文字（`success-text` 等）只能放在通用背景或**同一种状态**的 `-bg` 上，不能放到别的状态底色上。
- `text-secondary`、`text-tertiary` 不放在状态底色上；提示条里的正文用 `text-primary`。
- `text-disabled` 只用于禁用态（WCAG 对禁用控件不设对比度要求）。禁用的控件不能承载用户必须读到的信息；必须读到的内容用只读样式（`bg-subtle` + `text-primary`）。
- `border-default` 和各状态的 `-border` 是装饰线，不能作为控件的唯一边界。

## 2. 字体

界面语言现在是简体中文，将来有日文和英文。只用系统自带字体，不加载任何网络字体。

| 令牌 | 用途 |
| --- | --- |
| `font-family-sans` | 默认（简体中文、英文） |
| `font-family-sans-ja` | 日文内容 |
| `font-family-mono` | 订单号、商品 ID、密钥、代码、坐标 |

必须做的事：

- `<html lang="zh-Hans">`，全局 `font-family: var(--font-family-sans)`。
- 全局加一条 `:lang(ja) { font-family: var(--font-family-sans-ja); }`。中日文共用一批汉字编码，但字形不同；不标语言，日文会被显示成中文字形。
- 中文界面里出现的日文内容（日文地址、日文商品标题、司机姓名等）在所在元素上加 `lang="ja"`；界面整体切到日文时改 `<html lang="ja">`。
- 数字列、金额、时间加 `font-variant-numeric: tabular-nums`，让数字等宽对齐。数字、金额、数量、汇率、评分（包括首页和履约评分的大数字）用系统字体加 `tabular-nums`，**不用** `font-family-mono`（M12-20）；`font-family-mono` 只给订单号、编码、验证码、链接、密钥、原始数据这类要逐字核对的内容。表格第一列（行头）本身不设字体，是编号、编码的那一列在格子里自己加 `.mono`。
- 不用斜体（中文没有真斜体）；强调用 `font-weight-bold`。

## 3. 字号、行高、字重

| 令牌 | 大小 | 用途 |
| --- | --- | --- |
| `font-size-xs` | 12px | 状态徽标、表格里的辅助行。**最小字号，不能更小** |
| `font-size-sm` | 13px | 辅助说明、校验提示、表头、面包屑 |
| `font-size-md` | 14px | 正文、表格内容、桌面端控件。默认字号 |
| `font-size-lg` | 16px | 卡片标题、触屏下的控件文字、官网和司机 H5 的正文 |
| `font-size-xl` | 18px | 对话框标题、司机 H5 的主按钮 |
| `font-size-2xl` | 20px | 页面标题 |
| `font-size-3xl` | 24px | 登录页品牌名、看板上的大数字 |
| `font-size-4xl` | 30px | 官网首屏标题 |
| `font-size-5xl` | 36px | 下单页、订单页的总价（价格数字专用；报价卡片用 3xl） |

字号用 rem，跟随用户在浏览器里设置的字体大小。

| 令牌 | 值 | 用途 |
| --- | --- | --- |
| `line-height-tight` | 1.25 | 标题、单行控件、徽标 |
| `line-height-normal` | 1.5 | 正文、表格、表单 |
| `line-height-loose` | 1.7 | 大段说明文字（条款、接机指引） |
| `font-weight-regular` | 400 | 正文 |
| `font-weight-medium` | 500 | 字段标签、表头、按钮、选中的导航项 |
| `font-weight-bold` | 600 | 标题、需要强调的数字 |
| `font-weight-heavy` | 700 | 只用于价格数字和品牌字标 |

## 4. 间距

4px 基准，只用下面这些值：

| 令牌 | 值 | 典型用途 |
| --- | --- | --- |
| `space-0-5` | 2px | 徽标的上下内边距 |
| `space-1` | 4px | 图标和文字之间；标签和输入框之间 |
| `space-2` | 8px | 并排按钮之间；徽标的左右内边距；紧凑单元格内边距 |
| `space-3` | 12px | 控件的左右内边距；表格单元格的左右内边距 |
| `space-4` | 16px | 表单字段之间；卡片内边距（手机）；手机页面边距 |
| `space-5` | 20px | 对话框内边距 |
| `space-6` | 24px | 卡片内边距（桌面）；桌面页面边距；卡片之间 |
| `space-8` | 32px | 页面里的大分区之间 |
| `space-10` | 40px | 空状态的上下留白 |
| `space-12` | 48px | 登录页卡片上方留白（手机） |
| `space-16` | 64px | 官网分区之间 |

## 5. 圆角、阴影、边框

| 令牌 | 值 | 用途 |
| --- | --- | --- |
| `radius-sm` | 4px | 复选框、表格里的小控件 |
| `radius-md` | 8px | 按钮、输入框、选择器、提示条 |
| `radius-lg` | 12px | 卡片、表格容器、下拉面板（M12-11 从 10px 改成 12px，参考站的卡片圆角） |
| `radius-xl` | 16px | 对话框、登录卡片 |
| `radius-full` | 9999px | 头像、圆点、开关、状态徽标（M12-11 起是药丸形） |
| `shadow-sm` | — | 吸顶的表头和顶栏滚动后 |
| `shadow-md` | — | 下拉面板、气泡、Toast |
| `shadow-lg` | — | 对话框、手机上滑出的侧边栏 |
| `shadow-card` | — | 官网的报价卡片（很轻，只让卡片「浮」起一点）。M12-11 起后台卡片一律不用阴影，只用 1px 描边 |
| `border-width` | 1px | 所有边框 |
| `focus-ring-width` / `focus-ring-offset` | 2px / 2px | 聚焦环 |

后台的表格和卡片（含首页的数字卡片、入口卡片）都不用阴影，用 `border-default` 描边；`shadow-card` 只给上一行列出的卡片，而且同时保留描边。暗色下阴影几乎看不见，浮层必须同时有 `border-default` 描边。

聚焦环统一写法（所有可聚焦元素）：

```css
:focus-visible {
  outline: var(--focus-ring-width) solid var(--color-border-focus);
  outline-offset: var(--focus-ring-offset);
}
```

输入框例外：`outline-offset: -1px`，让聚焦环压在边框上，不撑出容器。

不允许写 `outline: none`（或用 `outline-style: none`、`outline-width: 0`、`outline-color: transparent`、`outline: 0` 等任何办法把聚焦环藏起来）而不给替代样式。**例外只有三处**：前两处是脚本为读屏移过去的、不可操作的落点；第三处是把环挪到更大的范围上画，焦点仍然看得见。

1. `main:focus { outline: none; }`（`apps/web/src/styles/base.css`）：换页后脚本把焦点移进正文区 `<main>`，正文区不是控件，不画环。
2. 分步配置的步骤标题，鼠标 / 触屏触发时不画环，见下面「程序聚焦的例外」。
3. `a.entry-card__title:focus-visible { outline-color: transparent; }`（`apps/web/src/styles/data.css`，`02-components.md` 第 18 节入口卡片）：入口卡片的标题链接用 `::after` 铺满整张卡片，聚焦环画在这一层上（`a.entry-card__title:focus-visible::after`），也就是围着整张卡片画；链接自身的环去掉，否则聚焦时会有两圈环。焦点照样看得见，符合 WCAG 2.4.7。

除这三个选择器外，任何地方都不许藏聚焦环；样式检查（`apps/web/src/styles/styles.test.ts`）按下面「样式检查的配套改动」把关。

### 程序聚焦的例外（M6-10）

**适用范围**：只适用于页面为了读屏、用脚本把焦点移到**步骤标题**上的情形——标题本身不可操作，带 `tabindex="-1"`，由 `focus()` 移过去。按钮、链接、输入框、选择器、表格容器、地图画布等**可操作或可滚动的元素**，聚焦环规则不变，一律照上面的统一写法；脚本把焦点移到提示条（出错、被拒绝）或出错字段上时也不适用，照常显示。

目前用到这条例外的只有供应商后台商品的分步配置（`pages/tenant-products.md` 3.1、第 11 节），选择器是 `.step__title`。这个标题被脚本聚焦的三种时机**都适用**：

- 换步骤（点 / 按步骤导航、「保存并下一步」「下一步」「保存并看上架检查」，含第 ③ ④ 步和「上架检查」那一页进来时聚焦标题）；
- 别人先改了之后点「载入最新内容」，焦点回到这一步的 `<h2>`（`pages/tenant-products.md` 8.2）；
- 用户直接用鼠标点标题文字（`tabindex="-1"` 的元素点了会拿到焦点）——不画。

其他把焦点移到标题的地方（官网新预订换步、试算结果标题、本页目录等）暂时照旧；以后要用这条例外，必须在那一页的规范里写明引用，并同时改样式检查的白名单（只加那一个精确的选择器）。

**输入方式怎么算**：在**触发这次聚焦的那次点击或按键发生的当时**记下输入方式，带到真正移焦点的那一刻用（中间等保存、等加载都不变；不是到移焦点时再去看「最近一次输入」）。共三种：

| 状态 | 什么时候 | 标题上的样子 |
| --- | --- | --- |
| `pointer` | 由页面里的鼠标 / 触屏 / 触控笔点击触发（含直接点标题文字） | 不画聚焦环 |
| `keyboard` | 由页面里的按键触发（Enter / 空格 / 方向键 / 快捷键等；只按 Shift / Ctrl / Alt / Meta 不算） | 强制画 2px 聚焦环 |
| `unknown` | 不是页面里的点击或按键触发的：浏览器「后退 / 前进」（`popstate`）、直接打开带步骤的网址、标签页回到前台后的自动处理等 | 强制画 2px 聚焦环（拿不准时宁可多一个框，不能让键盘用户找不到焦点） |

- 鼠标换步后标题上没有框，用户这时在标题上按了任意非修饰键：立即改成 `keyboard`，框出现（Tab 会直接把焦点移走，不用另外处理）。
- 标题失去焦点时去掉标记。

**理由**：业主 2026-11-13 决定（M6-08 待决定项 ②，移到 M6-10）。鼠标用户点了步骤导航，眼睛已经在新内容上，标题上突然出现一圈框没有任何作用，看起来像选中了什么或出了错；键盘用户则需要这个框知道焦点现在在哪。只去掉看得见的框，焦点位置不变，读屏朗读和 Tab 顺序都不受影响。

这条例外不违反 WCAG 2.4.7（焦点可见）：**只要是键盘操作，就一定有可见焦点**——键盘换步时标题强制画环；鼠标换步后再按 Tab，下一个控件照常有框。标题不可操作，只是读屏的落点。**这条例外不能拿去给任何可操作元素去框。**

**具体写法（给前端）**：

- **显示一侧不依赖 `:focus-visible`**。浏览器对「脚本调用 `focus()` 时要不要算 `:focus-visible`」只有建议性的启发规则，各家不一致：Chromium 大体沿用「上一个聚焦元素是不是 focus-visible」；Safari 点击链接和按钮时不把焦点给它们，上一个聚焦元素可能是很早以前的某个输入框，结果难以预料；换步前先等一次保存或加载时，中间焦点经过的元素也会改变判断。`focus({ focusVisible })` 参数只有部分浏览器支持，不能依赖。所以带标记时一律用 `:focus` 明确决定画不画。
- **记下输入方式**：点击 / 按键的处理函数（步骤导航的链接、「保存并下一步」等按钮、「载入最新内容」）在事件发生当时读事件本身来定 `pointer` 还是 `keyboard`（`pointerdown` / `click` 的 `detail > 0` 为点击，`keydown` 或 `detail === 0` 的 `click` 为按键），作为这次换步的参数带过去；路由层面凡是没有带这个参数的换步（`popstate`、直接打开网址）都按 `unknown`。不用全局「最近一次输入」去猜。
- 移焦点前在标题上写 `data-focus-source="pointer" | "keyboard" | "unknown"`，再 `focus()`；标题自己的 `pointerdown` 写 `pointer`，`keydown`（非修饰键）写 `keyboard`，`blur` 时去掉属性。
- **没有标记**时沿用全站 `:focus-visible` 写法，不另加规则。
- 样式（`products.css`，只此三个选择器，不写成通用规则）：

  ```css
  .step__title[tabindex="-1"][data-focus-source="pointer"]:focus {
    outline: none;
  }
  .step__title[tabindex="-1"][data-focus-source="keyboard"]:focus,
  .step__title[tabindex="-1"][data-focus-source="unknown"]:focus {
    outline: var(--focus-ring-width) solid var(--color-border-focus);
    outline-offset: var(--focus-ring-offset);
  }
  ```

- 读屏软件在浏览模式下「点」链接时，有的会发模拟的鼠标事件，这时按 `pointer` 处理、不显示框——焦点和朗读不受影响，只是看不到框，可以接受。

**样式检查的配套改动**（和前端实现同一个 PR）：

- `styles.test.ts` 里「不去掉聚焦环」的白名单从只允许 `main:focus`，**精确**放宽到三个选择器：`main:focus`、`.step__title[tabindex="-1"][data-focus-source="pointer"]:focus`、`a.entry-card__title:focus-visible`（整串相等，不用前缀或模糊匹配）。
- 检查范围扩大：除这三个选择器外，任何规则里出现 `outline: none`、`outline: 0`、`outline-style: none`、`outline-width: 0`、`outline-color: transparent`、`outline: … transparent` 都判失败；测试里要有反例断言（构造一条别的选择器用上述任一写法，检查会拦下）。

## 6. 控件尺寸

| 令牌 | 鼠标 | 触屏（`pointer: coarse`） | 用途 |
| --- | --- | --- | --- |
| `control-height-sm` | 28px | 36px | 表格行内的按钮、筛选条 |
| `control-height-md` | 36px | 44px | 默认（M12-12 从 32px 改为 36px，和参考站的输入框、下拉框一样高） |
| `control-height-md-site` | 32px | 44px | 官网（`.site`）里的 `control-height-md`：官网的样式在 M12-17 统一改，在那之前保持原来的 32px，顶栏和地址下拉的位置不变 |
| `control-height-lg` | 40px | 48px | 登录页、官网、司机 H5、页面主操作 |
| `control-font-size` | 14px | 16px | 输入框、选择器的文字 |
| `table-row-height` | 44px | 48px | 表格行最小高度（M12-11 从 40px 改成 44px，行距更宽松） |

触屏下的取值由 `tokens.css` 自动切换，组件里只引用令牌，不自己判断设备。

## 7. 断点

| 名称 | 宽度 | 含义 |
| --- | --- | --- |
| （默认） | < 480px | 手机竖屏。**样式从这里写起**（移动优先），最窄按 360px 验证 |
| `sm` | ≥ 480px | 大手机、手机横屏 |
| `md` | ≥ 768px | 平板竖屏；表单开始两栏；页面边距变 24px |
| `lg` | ≥ 1024px | 侧边栏常驻显示 |
| `xl` | ≥ 1280px | 常见笔记本 |
| `2xl` | ≥ 1536px | 大屏；内容区到达最大宽度后两侧留白 |

媒体查询只用 `min-width` 加上表中的数值，不用其他数值，不用 `max-width` 反着写。

## 8. 层级

| 令牌 | 值 | 用途 |
| --- | --- | --- |
| `z-base` | 0 | 普通内容 |
| `z-sticky` | 100 | 吸顶表头、固定的首列、底部操作条 |
| `z-topbar` | 200 | 顶栏 |
| `z-sidebar` | 300 | 侧边栏（手机上滑出时盖住顶栏） |
| `z-dropdown` | 400 | 下拉面板、日期面板 |
| `z-overlay` | 500 | 遮罩 |
| `z-dialog` | 510 | 对话框 |
| `z-toast` | 600 | Toast |
| `z-tooltip` | 700 | 气泡提示 |

组件里不写其他 `z-index` 数字。

## 9. 动效

| 令牌 | 值 | 用途 |
| --- | --- | --- |
| `duration-fast` | 100ms | 悬停、按下的颜色变化 |
| `duration-base` | 160ms | 下拉面板、Toast、气泡出现 |
| `duration-slow` | 240ms | 对话框、侧边栏滑入 |
| `easing-standard` | — | 出现、移动 |
| `easing-exit` | — | 消失 |

只对 `opacity`、`transform`、颜色做过渡，不对宽高做过渡。用户系统设置了「减少动态效果」时三个时长自动变为 0（`tokens.css` 已处理）；加载转圈在这种情况下改为静止图标加文字「加载中」。
