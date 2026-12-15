/**
 * 「只引用令牌」的补充静态检查：styles.test.ts 只看了几种属性的整条声明，这里补上它看不到的写法——
 * 简写属性里夹带的颜色（border / outline / box-shadow / background 简写里的颜色名）、
 * 颜色关键字、font 简写、calc() 里的字号、组件代码里的内联样式和 SVG 颜色、
 * 以及 index.html 的内联脚本和对外部资源的引用。
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFile, readdir } from "node:fs/promises";
import { runInNewContext } from "node:vm";
import { MEASURED_LENGTHS } from "../lib/measured-length.ts";

const STYLES_DIR = new URL("./", import.meta.url);
const SRC_DIR = new URL("../", import.meta.url);

async function styleSheets(): Promise<{ name: string; css: string }[]> {
  const names = (await readdir(STYLES_DIR)).filter((name) => name.endsWith(".css"));
  return Promise.all(names.map(async (name) => ({ name, css: (await readFile(new URL(name, STYLES_DIR), "utf8")).replace(/\/\*[\s\S]*?\*\//g, "") })));
}

async function sourceFiles(dir: URL): Promise<{ name: string; text: string }[]> {
  const found: { name: string; text: string }[] = [];
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const url = new URL(entry.isDirectory() ? `${entry.name}/` : entry.name, dir);
    if (entry.isDirectory()) {
      if (entry.name !== "testing") found.push(...(await sourceFiles(url)));
    } else if (/\.tsx?$/.test(entry.name) && !/\.test\.tsx?$/.test(entry.name)) {
      found.push({ name: url.pathname.slice(SRC_DIR.pathname.length), text: await readFile(url, "utf8") });
    }
  }
  return found;
}

const sheets = await styleSheets();
const sources = await sourceFiles(SRC_DIR);
const indexHtml = await readFile(new URL("../../index.html", import.meta.url), "utf8");

function stripComments(code: string): string {
  return code.replace(/\/\*[\s\S]*?\*\//g, "").replace(/(^|\s)\/\/.*$/gm, "$1");
}

function allDeclarations(css: string): { property: string; value: string }[] {
  return [...css.matchAll(/(?<![\w-])([a-z-]+)\s*:\s*([^;{}]+);/g)].map((match) => ({ property: match[1] ?? "", value: (match[2] ?? "").trim() }));
}

/** CSS 的颜色关键字（常用的全部 + 系统色）。transparent / currentColor / inherit 是规范允许的。 */
const COLOR_KEYWORDS =
  /(?<![\w-])(black|white|red|green|blue|yellow|orange|purple|pink|brown|gray|grey|silver|gold|navy|teal|aqua|cyan|magenta|fuchsia|lime|maroon|olive|indigo|violet|coral|crimson|salmon|tomato|khaki|beige|ivory|lavender|turquoise|tan|orchid|plum|snow|azure|linen|wheat|peru|sienna|chocolate|firebrick|darkred|darkblue|darkgreen|darkgray|darkgrey|lightgray|lightgrey|lightblue|lightgreen|dimgray|dimgrey|gainsboro|whitesmoke|slategray|slategrey|royalblue|steelblue|skyblue|dodgerblue|midnightblue|rebeccapurple|canvas|canvastext|linktext|visitedtext|buttonface|buttontext|field|fieldtext|highlight|highlighttext|graytext|accentcolor|accentcolortext)(?![\w-])/i;

test("确认检查读到了东西：样式文件和组件文件都在", () => {
  assert.ok(sheets.length >= 5, `只找到 ${sheets.length} 个样式文件`);
  assert.ok(sources.length >= 20, `只找到 ${sources.length} 个源文件`);
  assert.ok(sources.some((file) => file.name === "components/Icon.tsx"));
  assert.ok(sheets.reduce((count, sheet) => count + allDeclarations(sheet.css).length, 0) > 500);
});

test("任何属性的值里都没有颜色关键字、十六进制颜色、颜色函数（包括 border / outline / box-shadow / background 这些简写）", () => {
  for (const { name, css } of sheets) {
    if (name === "tokens.css") continue;
    for (const { property, value } of allDeclarations(css)) {
      if (property === "white-space" || property === "content" || property === "font-family") continue;
      assert.doesNotMatch(value, COLOR_KEYWORDS, `${name}：${property}: ${value} 里有颜色关键字`);
      assert.doesNotMatch(value, /#[0-9a-fA-F]{3,8}(?![\w-])/, `${name}：${property}: ${value} 里有十六进制颜色`);
      assert.doesNotMatch(value, /(?<![\w-])(rgba?|hsla?|hwb|lab|lch|oklab|oklch|color|color-mix|light-dark|device-cmyk)\(/i, `${name}：${property}: ${value} 里有颜色函数`);
    }
  }
});

test("所有带颜色的属性（含各边的 border-*-color、caret / accent / 文字装饰 / 列分隔线颜色、SVG 的 stop / flood）只用颜色令牌", () => {
  const colorProperty = /(^|-)color$|^(fill|stroke)$/;
  let checked = 0;
  for (const { name, css } of sheets) {
    if (name === "tokens.css") continue;
    for (const { property, value } of allDeclarations(css)) {
      if (!colorProperty.test(property) || property.startsWith("--")) continue;
      assert.match(value, /^(var\(--color-[a-z-]+\)|transparent|currentColor|inherit)$/, `${name}：${property}: ${value} 不是颜色令牌`);
      checked += 1;
    }
  }
  assert.ok(checked > 50);
});

test("简写属性里的边框宽度、阴影、时长也只用令牌", () => {
  for (const { name, css } of sheets) {
    if (name === "tokens.css") continue;
    for (const { property, value } of allDeclarations(css)) {
      if (/^(border|border-(top|right|bottom|left|block|inline)(-(start|end))?|outline)$/.test(property)) {
        assert.match(
          value,
          /^(0|none|var\(--(border-width|focus-ring-width)\) solid( (var\(--color-[a-z-]+\)|transparent|currentColor))?)$/,
          `${name}：${property}: ${value} 应写成「令牌宽度 solid 颜色令牌」`,
        );
      }
      if (property === "transition" || property === "transition-duration") {
        assert.doesNotMatch(value, /(?<![\w-])\d*\.?\d+m?s(?![\w-])/, `${name}：${property}: ${value} 里写死了时长，应使用 --duration-* 令牌`);
      }
      if (property === "font") assert.equal(value, "inherit", `${name}：font 简写只能是 inherit，否则会绕过字号、字重、行高令牌`);
      if (property === "font-size") assert.doesNotMatch(value, /calc\(|\d(px|rem|em|%|pt|vw)/, `${name}：font-size: ${value} 写死了字号`);
      if (property === "z-index") assert.doesNotMatch(value, /\d/, `${name}：z-index: ${value} 写死了层级`);
    }
  }
});

const MEASURED_LENGTH_MODULE = "lib/measured-length.ts";
/** 实测尺寸模块里唯一允许的写法（writeLength）：变量名、种类先核对过在名单里，值只经 measuredPixels 写成「整数px」。 */
const MEASURED_LENGTH_WRITE = "target.style.setProperty(name, measuredPixels(length, kind))";

test("组件代码里没有内联样式、没有写死的颜色，SVG 图标的颜色跟随文字（currentColor）", () => {
  // 唯一的例外：只有 lib/measured-length.ts 可以调 setProperty，把量出来的长度写进登记过的变量（只是长度，不是颜色、字号；M6-11）。
  // 下一条核对它只有这一处 setProperty、名单和写法都对。
  for (const { name, text: raw } of sources) {
    const text = name === MEASURED_LENGTH_MODULE ? raw.replace(MEASURED_LENGTH_WRITE, "") : raw;
    assert.doesNotMatch(text, /\bstyle=\{/, `${name} 用了内联样式`);
    assert.doesNotMatch(text, /\.style\.[a-zA-Z]+\s*=|\.style\.setProperty\(|cssText/, `${name} 用脚本改样式`);
    assert.doesNotMatch(text, /["'`]#[0-9a-fA-F]{3,8}["'`]/, `${name} 里有十六进制颜色`);
    assert.doesNotMatch(text, /(?<![\w-])(rgba?|hsla?|oklch)\(/, `${name} 里有颜色函数`);
    for (const match of text.matchAll(/\b(fill|stroke|stopColor|floodColor|color)=(?:"([^"]*)"|\{"([^"]*)"\})/g)) {
      const value = match[2] ?? match[3] ?? "";
      assert.match(value, /^(none|currentColor)$/, `${name}：${match[1]}="${value}" 写死了颜色`);
    }
  }
});

test("实测尺寸模块（M6-11）：只有一处 setProperty，变量名先核对在名单里，值只写「整数px」；名单是司机页、新预订页按钮条的三个变量", () => {
  const module = sources.find((source) => source.name === MEASURED_LENGTH_MODULE);
  assert.ok(module, `找不到 ${MEASURED_LENGTH_MODULE}`);
  const text = stripComments(module.text);
  assert.equal((text.match(/\bsetProperty\b/g) ?? []).length, 1, "只有一处 setProperty");
  assert.ok(text.includes(MEASURED_LENGTH_WRITE), "setProperty 的值只能经 measuredPixels");
  assert.match(text, /if \(!isMeasuredLengthName\(name\)\) throw /, "变量名不在名单里就报错，不写");
  assert.match(text, /return `\$\{Number\.isFinite\(length\) && length > 0 \? Math\.ceil\(length\) : 0\}px`;/, "高度是向上取整的整数加 px");
  assert.match(text, /if \(kind === "offset"\) return `\$\{Number\.isFinite\(length\) \? Math\.round\(length\) \|\| 0 : 0\}px`;/, "位移是四舍五入的整数加 px");
  assert.match(text, /if \(MEASURED_LENGTHS\[name\]\.kind !== kind\) throw /, "种类不对就报错，不写");
  assert.deepEqual(
    MEASURED_LENGTHS,
    {
      "--driver-bar-height": { kind: "height", sheets: ["driver.css"] },
      "--book-actionbar-h": { kind: "height", sheets: ["book-new.css"] },
      "--book-actionbar-shift": { kind: "offset", sheets: ["book-new.css"] },
    },
    "名单只有这三个变量，各自只许对应的样式表引用",
  );
  for (const { name, text: code } of sources) {
    if (name !== MEASURED_LENGTH_MODULE) assert.doesNotMatch(stripComments(code), /\bsetProperty\b/, `${name} 自己调 setProperty，应改用 useMeasuredHeight`);
  }
});

test("组件代码不把字符串当 HTML 用，不用 eval，不留调试输出和没有任务编号的 TODO", () => {
  // 唯一的例外：嵌入组件给合作网站开发者的控制台提示（M9E-03，ADR 0090 第四节：容器找不到、网站没进白名单时，放代码的人只能从控制台知道）。
  // 只放行 embed/developer-notice.ts 里这一行固定前缀的 console.error；组件别处一律不许直接写控制台。
  const NOTICE_FILE = "embed/developer-notice.ts";
  const NOTICE_LINE = "console.error(`NozomiBooking：${message}`);";
  assert.ok(sources.find((source) => source.name === NOTICE_FILE)?.text.includes(NOTICE_LINE), `${NOTICE_FILE} 应当只有这一行控制台输出`);
  for (const { name, text: raw } of sources) {
    const text = name === NOTICE_FILE ? raw.replace(NOTICE_LINE, "") : raw;
    assert.doesNotMatch(text, /dangerouslySetInnerHTML|\.innerHTML\b|\.outerHTML\b|insertAdjacentHTML|document\.write\(/, `${name} 把字符串当 HTML 插入页面`);
    assert.doesNotMatch(text, /\beval\(|new Function\(/, `${name} 用了 eval`);
    assert.doesNotMatch(text, /\bconsole\.(log|debug|info|warn|error|trace)\(|\bdebugger\b/, `${name} 留了调试输出`);
    for (const match of text.matchAll(/\b(TODO|FIXME|XXX|HACK)\b(.*)/g)) {
      assert.match(match[2] ?? "", /M\d+-\d+/, `${name}：${match[0].trim()} 没有跟任务编号`);
    }
  }
});

/** 唯一能写 SVG 命名空间字符串的文件（嵌入组件的图标，M9E-10 / M9E-11） */
const SVG_ICON_FILE = "embed/widget-icons.ts";
const EXTERNAL_LINK_REGISTRY = "lib/external-links.ts";
const EXTERNAL_LINK_COMPONENT = "components/ExternalLink.tsx";
const AREA_DRAFT_STORE = "lib/area-draft.ts";
const PAYMENT_RETURN_STORE = "lib/payment-return.ts";
/** 宿主页里存草稿号（M9E-16，ADR 0095 第三节第 2 小节）：组件脚本在合作网站页面上运行，只有这一个键 */
const HOST_DRAFT_STORE = "embed/host-draft-store.ts";
/** 嵌入页里存订单令牌（M9E-17，ADR 0095 第八节第 2 小节，修订 ADR 0046）：iframe 里主站域名下的文档，只有这一个键，宿主拿不到 */
const EMBED_ORDER_STORE = "embed/embed-order-store.ts";
/** 多日行程报价页的地名暂存（M9T-09，ADR 0101 第十三节）：行程单里只有坐标，地名按行程单编号存在本标签页 */
const TRIP_LABELS_STORE = "lib/trip-labels-store.ts";
/** 主站记住客人选的界面语言（M11-04，ADR 0113）：只有一个键，值是语言代码 */
const SITE_LANG_STORE = "lib/site-lang-store.ts";
const CONSOLE_LANG_STORE = "lib/console-lang-store.ts";
/** 嵌入预订流程的 postMessage（M9E-16，ADR 0095 第六节）：宿主页一侧（组件脚本）和 iframe 里的嵌入页各一处，targetOrigin 都不是 "*" */
const POST_MESSAGE_SENDERS: Readonly<Record<string, string>> = { "embed/widget-booking.ts": "this.origin", "pages/embed/EmbedFrame.tsx": "host",
  // 官网选点的谷歌地图小页面（M10-01 第 2 处）：同源 iframe，targetOrigin 是本站自己
  "pages/book/GoogleMapPicker.tsx": "window.location.origin",
};
const EXTERNAL_SCRIPT_REGISTRY = "lib/external-scripts.ts";
const EXTERNAL_SCRIPT_LOADER = "lib/stripe-js.ts";
const NEW_TAB_LINK_COMPONENT = "components/NewTabLink.tsx";
const WHATSAPP_LINK_COMPONENT = "components/WhatsappLink.tsx";

test("令牌不进 localStorage、不进 Cookie、不进网址：只有主题用 localStorage，登录状态只用 sessionStorage", () => {
  for (const { name, text: withComments } of sources) {
    const text = stripComments(withComments);
    if (/\blocalStorage\b/.test(text)) assert.ok(name === "theme/theme.ts" || name === SITE_LANG_STORE || name === CONSOLE_LANG_STORE, `${name} 用了 localStorage`);
    // 例外两个：区域编辑页的草稿（lib/area-draft.ts，负责人批准的最小放行）；付款时被带去银行验证再回来要取回订单令牌（lib/payment-return.ts，ADR 0046）。
    // 下面各有一条核对它们只碰自己的键
    if (/\bsessionStorage\b/.test(text)) assert.ok(name === "auth/session-store.ts" || name === AREA_DRAFT_STORE || name === PAYMENT_RETURN_STORE || name === HOST_DRAFT_STORE || name === EMBED_ORDER_STORE || name === TRIP_LABELS_STORE, `${name} 用了 sessionStorage`);
    assert.doesNotMatch(text, /document\.cookie|indexedDB|BroadcastChannel/, `${name} 用了别的存放或传递途径`);
    // postMessage 只在嵌入预订流程的两处（下面另有一条核对）
    if (!(name in POST_MESSAGE_SENDERS)) assert.doesNotMatch(text, /postMessage\(/, `${name} 用了别的存放或传递途径`);
    assert.doesNotMatch(text, /[?&](token|access_token|password)=/, `${name} 把令牌或密码拼进了查询串`);
    assert.doesNotMatch(text, /window\.open\(/, `${name} 打开新窗口（会带出 opener / Referer）`);
    // 新标签页打开的链接只允许出现在专用的站外链接组件里
    if (name !== EXTERNAL_LINK_COMPONENT && name !== NEW_TAB_LINK_COMPONENT && name !== WHATSAPP_LINK_COMPONENT) assert.doesNotMatch(text, /target="_blank"/, `${name} 打开新窗口（会带出 opener / Referer）`);
  }
});

test("站内的新标签页链接组件：rel 写死 noopener，只给通过了「站内相对路径」检查的地址", () => {
  const component = sources.find((source) => source.name === NEW_TAB_LINK_COMPONENT);
  assert.ok(component, `找不到 ${NEW_TAB_LINK_COMPONENT}`);
  const text = stripComments(component.text);
  assert.equal((text.match(/target="_blank"/g) ?? []).length, 1);
  assert.match(text, /href=\{to\} target="_blank" rel="noopener"/);
  assert.doesNotMatch(text, /rel=\{/, "rel 不能由调用方传入");
  assert.match(text, /if \(!isInternalPath\(to\)\) return <span>/, "不是站内相对路径的不生成链接");
});

test("WhatsApp 链接组件（M8-21）：地址只由 domain 的 whatsappChatUrl 拼、号码先核对是纯数字，rel 写死 noopener noreferrer", () => {
  const component = sources.find((source) => source.name === WHATSAPP_LINK_COMPONENT);
  assert.ok(component, `找不到 ${WHATSAPP_LINK_COMPONENT}`);
  const text = stripComments(component.text);
  assert.equal((text.match(/target="_blank"/g) ?? []).length, 1);
  assert.match(text, /href=\{whatsappChatUrl\(digits, text\)\} target="_blank" rel="noopener noreferrer"/);
  assert.doesNotMatch(text, /rel=\{/, "rel 不能由调用方传入");
  assert.match(text, /if \(!DIGITS\.test\(digits\)\) return <span>/, "不是纯数字的号码不生成链接");
});

test("区域草稿只用自己的键前缀：不读写登录状态的键，草稿里没有令牌", () => {
  const store = sources.find((source) => source.name === AREA_DRAFT_STORE);
  assert.ok(store, `找不到 ${AREA_DRAFT_STORE}`);
  const text = stripComments(store.text);
  const prefixes = [...text.matchAll(/["'`](nozomi\.[^"'`$]*)/g)].map((match) => match[1]);
  assert.deepEqual(prefixes, ["nozomi.area-draft."], "这个文件里只能有草稿自己的键前缀");
  assert.doesNotMatch(text, /session-store|accessToken|access_token|token/i, "草稿不碰登录状态和令牌");
  // 每一次读、写、删都经过 draftKey（它只生成这个前缀下的键）或先按前缀筛过
  assert.equal((text.match(/\.(getItem|setItem|removeItem)\(/g) ?? []).length, 4);
  assert.match(text, /getItem\(key\)/);
  assert.match(text, /setItem\(key, raw\)/);
  assert.match(text, /removeItem\(key\)/);
  assert.match(text, /key\.startsWith\(DRAFT_PREFIX\)/);
  assert.match(text, /return `\$\{DRAFT_PREFIX\}\$\{owner\.tenantId\}\.\$\{owner\.userId\}\.\$\{area\}`;/);
});

test("宿主页的草稿号只用自己的一个键（M9E-16）：读、写、删各一次，都只针对这个键；不碰登录状态和令牌", () => {
  const store = sources.find((source) => source.name === HOST_DRAFT_STORE);
  assert.ok(store, `找不到 ${HOST_DRAFT_STORE}`);
  const text = stripComments(store.text);
  const keys = [...text.matchAll(/["'`](nozomi\.[^"'`$]*)/g)].map((match) => match[1]);
  assert.deepEqual(keys, ["nozomi.host-draft"], "这个文件里只能有这一个键");
  assert.equal((text.match(/sessionStorage\.(getItem|setItem|removeItem)\(HOST_DRAFT_KEY/g) ?? []).length, 3, "每次读、写、删都只针对这个键");
  assert.equal((text.match(/sessionStorage\./g) ?? []).length, 3);
  assert.doesNotMatch(text, /localStorage|session-store|token/i);
});

test("嵌入页的订单只用自己的一个键（M9E-17）：读、写、删各一次，都只针对这个键；只有嵌入页的预订页、订单页用它", () => {
  const store = sources.find((source) => source.name === EMBED_ORDER_STORE);
  assert.ok(store, `找不到 ${EMBED_ORDER_STORE}`);
  const text = stripComments(store.text);
  const keys = [...text.matchAll(/["'`](nozomi\.[^"'`$]*)/g)].map((match) => match[1]);
  assert.deepEqual(keys, ["nozomi.embed-order"], "这个文件里只能有这一个键");
  assert.equal((text.match(/sessionStorage\.(getItem|setItem|removeItem)\(EMBED_ORDER_KEY/g) ?? []).length, 3, "每次读、写、删都只针对这个键");
  assert.equal((text.match(/sessionStorage\./g) ?? []).length, 3);
  assert.doesNotMatch(text, /localStorage|session-store|postMessage/);
  for (const { name, text: code } of sources) {
    const used = stripComments(code);
    if (/\b(rememberEmbedOrder|embedOrderFor|forgetEmbedOrder)\(/.test(used) && name !== EMBED_ORDER_STORE) assert.ok(name === "pages/embed/EmbedBookPage.tsx" || name === "pages/embed/EmbedOrderPage.tsx", `${name} 用了嵌入页的订单令牌`);
  }
});

test("多日行程报价页的地名暂存（M9T-09）只用自己的一个键前缀：读、写各一次，都只针对按行程单编号拼的键；只有行程报价页用它", () => {
  const store = sources.find((source) => source.name === TRIP_LABELS_STORE);
  assert.ok(store, `找不到 ${TRIP_LABELS_STORE}`);
  const text = stripComments(store.text);
  const keys = [...text.matchAll(/["'`](nozomi\.[^"'`$]*)/g)].map((match) => match[1]);
  assert.deepEqual(keys, ["nozomi.trip-labels."], "这个文件里只能有这一个键前缀");
  assert.equal((text.match(/sessionStorage\.(getItem|setItem)\(tripLabelsKey\(tripId\)/g) ?? []).length, 2, "读、写都只针对这个键");
  assert.equal((text.match(/sessionStorage\./g) ?? []).length, 2);
  assert.doesNotMatch(text, /localStorage|session-store|postMessage|removeItem|clear\(/);
  for (const { name, text: code } of sources) {
    const used = stripComments(code);
    if (/\b(saveTripLabels|loadTripLabels)\(/.test(used) && name !== TRIP_LABELS_STORE) assert.equal(name, "pages/book/trip/TripNewPage.tsx", `${name} 用了行程报价页的地名暂存`);
  }
});

test("主站界面语言的存储（M11-04）：localStorage 里只碰 nozomi.site.lang 这一个键，只读、写，存的是语言代码", () => {
  const store = sources.find((source) => source.name === SITE_LANG_STORE);
  assert.ok(store, `找不到 ${SITE_LANG_STORE}`);
  const text = stripComments(store.text);
  const keys = [...text.matchAll(/["'`](nozomi\.[^"'`$]*)/g)].map((match) => match[1]);
  assert.deepEqual(keys, ["nozomi.site.lang"], "这个文件里只能有这一个键");
  assert.equal((text.match(/localStorage\?\.(getItem|setItem)\(SITE_LANG_STORAGE_KEY/g) ?? []).length, 2, "读、写都只针对这个键");
  assert.equal((text.match(/localStorage/g) ?? []).length, 2);
  assert.match(text, /saveSiteLang\(lang: GuestLang\)/, "只存语言代码");
  assert.doesNotMatch(text, /sessionStorage|session-store|postMessage|removeItem|clear\(/);
});

test("供应商后台界面语言的存储（M13-01）：localStorage 里只碰 nozomi.console.lang 这一个键，只读、写，存的是语言代码", () => {
  const store = sources.find((source) => source.name === CONSOLE_LANG_STORE);
  assert.ok(store, `找不到 ${CONSOLE_LANG_STORE}`);
  const text = stripComments(store.text);
  const keys = [...text.matchAll(/["'`](nozomi\.[^"'`$]*)/g)].map((match) => match[1]);
  assert.deepEqual(keys, ["nozomi.console.lang"], "这个文件里只能有这一个键");
  assert.equal((text.match(/localStorage\?\.(getItem|setItem)\(CONSOLE_LANG_STORAGE_KEY/g) ?? []).length, 2, "读、写都只针对这个键");
  assert.equal((text.match(/localStorage/g) ?? []).length, 2);
  assert.match(text, /saveConsoleLang\(lang: ConsoleLang\)/, "只存语言代码");
  assert.doesNotMatch(text, /sessionStorage|session-store|postMessage|removeItem|clear\(/);
});

test("postMessage（M9E-16）：只有宿主页一侧和嵌入页各一处，targetOrigin 是核对过的 origin，从不用 \"*\"", () => {
  for (const [name, origin] of Object.entries(POST_MESSAGE_SENDERS)) {
    const source = sources.find((item) => item.name === name);
    assert.ok(source, `找不到 ${name}`);
    const text = stripComments(source.text);
    const calls = [...text.matchAll(/postMessage\(([\s\S]*?)\);/g)].map((match) => match[1] ?? "");
    assert.equal(calls.length, 1, `${name} 里只有一处 postMessage`);
    assert.ok(calls[0]?.trimEnd().endsWith(`, ${origin}`), `${name} 的 targetOrigin 应是 ${origin}：${calls[0]}`);
    assert.doesNotMatch(text, /["'`]\*["'`]/, `${name} 里不能出现 "*"`);
  }
});

test("付款回跳只用自己的一个键：令牌只在确认付款前写入，取回时核对付款编号、过期时间，取一次就删", () => {
  const store = sources.find((source) => source.name === PAYMENT_RETURN_STORE);
  assert.ok(store, `找不到 ${PAYMENT_RETURN_STORE}`);
  const text = stripComments(store.text);
  const keys = [...text.matchAll(/["'`](nozomi\.[^"'`$]*)/g)].map((match) => match[1]);
  assert.deepEqual(keys, ["nozomi.payment-return"], "这个文件里只能有这一个键");
  assert.equal((text.match(/sessionStorage\.(getItem|setItem|removeItem)\(RETURN_KEY/g) ?? []).length, 3, "每次读、写、删都只针对这个键");
  assert.doesNotMatch(text, /sessionStorage\.(clear|key)\(|localStorage|session-store/);
  // 读出来以后先删再判断：对不上、过期的也不会留下
  assert.match(text, /raw = sessionStorage\.getItem\(RETURN_KEY\);[\s\S]*?forgetPaymentReturn\(\);\s*if \(raw === null\) return null;/);
  // 唯一写入它的是订单页付款区块确认付款之前；取出它的只有主站订单页和嵌入订单页（付款进 iframe 后银行整页回跳到这里，M9E-19，ADR 0095 第七节第 3 小节）
  for (const { name, text: code } of sources) {
    const used = stripComments(code);
    if (/\brememberPaymentReturn\(/.test(used) && name !== PAYMENT_RETURN_STORE) assert.equal(name, "pages/book/OrderSections.tsx");
    if (/\btakePaymentReturn\(/.test(used) && name !== PAYMENT_RETURN_STORE) assert.ok(name === "pages/book/OrderPage.tsx" || name === "pages/embed/EmbedOrderPage.tsx", `${name} 取了付款回跳的令牌`);
  }
});

test("站外脚本：只登记了 Stripe.js（js.stripe.com，Stripe 要求不能打包、不能自托管），只有 lib/stripe-js.ts 插 <script>，地址只来自登记", () => {
  const registry = sources.find((source) => source.name === EXTERNAL_SCRIPT_REGISTRY);
  assert.ok(registry, `找不到 ${EXTERNAL_SCRIPT_REGISTRY}`);
  const urls = [...stripComments(registry.text).matchAll(/["'](https?:\/\/[^"']+)["']/g)].map((match) => match[1]);
  assert.deepEqual(urls, ["https://js.stripe.com/v3/"]);
  for (const { name, text } of sources) {
    const code = stripComments(text);
    if (/createElement\(\s*["'`]script/i.test(code) || /\.src\s*=/.test(code)) assert.equal(name, EXTERNAL_SCRIPT_LOADER, `${name} 自己插脚本或改 src`);
    if (/EXTERNAL_SCRIPTS\b/.test(code) && name !== EXTERNAL_SCRIPT_REGISTRY) assert.equal(name, EXTERNAL_SCRIPT_LOADER, `${name} 用了站外脚本的地址`);
  }
  const loader = stripComments(sources.find((source) => source.name === EXTERNAL_SCRIPT_LOADER)?.text ?? "");
  assert.match(loader, /script\.src = EXTERNAL_SCRIPTS\.stripe;/);
  assert.doesNotMatch(loader, /integrity|crossOrigin/, "Stripe 不支持 SRI，也不需要 CORS 模式");
});

test("站外链接组件写死了 noopener noreferrer：对方页面拿不到本站窗口，也看不到来源地址", () => {
  const component = sources.find((source) => source.name === EXTERNAL_LINK_COMPONENT);
  assert.ok(component, `找不到 ${EXTERNAL_LINK_COMPONENT}`);
  const text = stripComments(component.text);
  const opens = text.match(/target="_blank"/g) ?? [];
  assert.equal(opens.length, 1);
  assert.match(text, /target="_blank" rel="noopener noreferrer"/);
  assert.doesNotMatch(text, /rel=\{/, "rel 不能由调用方传入");
  assert.match(text, /href=\{EXTERNAL_LINKS\[to\]\}/, "地址只能来自登记的清单");
});

test("站外地址只登记在 lib/external-links.ts：恰好是预期的四个，都是 https", () => {
  const registry = sources.find((source) => source.name === EXTERNAL_LINK_REGISTRY);
  assert.ok(registry, `找不到 ${EXTERNAL_LINK_REGISTRY}`);
  const urls = [...stripComments(registry.text).matchAll(/["'](https?:\/\/[^"']+)["']/g)].map((match) => match[1]).sort();
  assert.deepEqual(urls, ["https://creativecommons.org/licenses/by/4.0/", "https://ourairports.com/data/", "https://policies.google.com/privacy?hl=ja", "https://www.geonames.org/"]);
});

test("前端只用相对路径调接口：代码里没有写死的站点地址、没有环境变量", () => {
  for (const { name, text } of sources) {
    // SVG 的命名空间是标识符、不是网址（不会被请求）：嵌入组件不能用 JSX，画图标要用 createElementNS（M9E-10）。
    // 只在 embed/widget-icons.ts 里放行这一个完整的字符串（M9E-11）；别的文件要画 SVG 去用那里的函数
    const stripped = stripComments(text);
    const withoutComments = name === SVG_ICON_FILE ? stripped.replaceAll('"http://www.w3.org/2000/svg"', '""') : stripped;
    // 站外地址只允许集中登记在这两个文件里（上面各有一条核对它们的内容）
    if (name !== EXTERNAL_LINK_REGISTRY && name !== EXTERNAL_SCRIPT_REGISTRY) assert.doesNotMatch(withoutComments, /https?:\/\//, `${name} 里有写死的网址`);
    assert.doesNotMatch(withoutComments, /import\.meta\.env|process\.env/, `${name} 读了环境变量；密钥和配置不能进前端产物`);
  }
});

test("index.html：不加载任何外部资源，不限制缩放，全站不带 Referer", () => {
  assert.doesNotMatch(indexHtml, /(src|href)\s*=\s*["'](https?:)?\/\//i, "index.html 引用了外部地址");
  assert.doesNotMatch(indexHtml, /<link[^>]+rel=["'](preconnect|dns-prefetch|stylesheet)["'][^>]+https?:/i);
  assert.doesNotMatch(indexHtml, /maximum-scale|user-scalable\s*=\s*(no|0)/i, "不能禁止用户放大");
  assert.match(indexHtml, /<meta name="referrer" content="no-referrer" \/>/);
  assert.match(indexHtml, /<meta name="color-scheme" content="light dark" \/>/);
  assert.equal([...indexHtml.matchAll(/<script\b/g)].length, 2, "只有一段主题内联脚本和一个应用入口");
});

function inlineThemeScript(): string {
  const match = /<script>([\s\S]*?)<\/script>/.exec(indexHtml);
  assert.ok(match?.[1], "index.html 里没有找到内联脚本");
  return match[1];
}

/** 在一个假的页面环境里跑内联脚本，返回 <html> 上最后的 data-theme。 */
function runThemeScript(storage: unknown): { theme: unknown; attributes: string[] } {
  const dataset: Record<string, unknown> = {};
  const documentElement = { dataset };
  runInNewContext(inlineThemeScript(), { localStorage: storage, document: { documentElement } });
  return { theme: dataset["theme"], attributes: Object.keys(dataset) };
}

test("index.html 的内联主题脚本：存的是 light / dark 才生效", () => {
  assert.equal(runThemeScript({ getItem: () => "dark" }).theme, "dark");
  assert.equal(runThemeScript({ getItem: () => "light" }).theme, "light");
  assert.deepEqual(runThemeScript({ getItem: () => null }).attributes, []);
});

test("index.html 的内联主题脚本：本地存储里的值被改成别的东西时不设任何属性，也不抛错", () => {
  const tampered: unknown[] = [
    "",
    "system",
    "DARK",
    " dark",
    "dark ",
    "dark\n",
    '"dark"',
    "dark light",
    '"><script>alert(1)</script>',
    "dark\" onload=\"alert(1)",
    "javascript:alert(1)",
    "__proto__",
    "constructor",
    "x".repeat(1_000_000),
    0,
    1,
    true,
    {},
    [],
    ["dark"],
    { toString: () => "dark" },
    undefined,
  ];
  for (const value of tampered) {
    const result = runThemeScript({ getItem: () => value });
    assert.deepEqual(result.attributes, [], `存的是 ${typeof value === "string" ? JSON.stringify(value.slice(0, 40)) : String(value)} 时不应设置 data-theme`);
  }
});

test("index.html 的内联主题脚本：本地存储不可用（抛错、不存在、是 null）时安静地跳过，不影响后面的应用脚本", () => {
  const broken: unknown[] = [
    {
      getItem: () => {
        throw new DOMException("The operation is insecure.", "SecurityError");
      },
    },
    null,
    undefined,
    {},
    { getItem: "not a function" },
  ];
  for (const storage of broken) assert.doesNotThrow(() => runThemeScript(storage));
  const throwingGetter = Object.defineProperty({}, "localStorage", {
    get() {
      throw new DOMException("denied", "SecurityError");
    },
  });
  assert.doesNotThrow(() => runInNewContext(`with (host) { ${inlineThemeScript()} }`, { host: throwingGetter, document: { documentElement: { dataset: {} } } }));
});

test("index.html 的内联主题脚本：只读明暗、配色两个键（M12-11），只写 data-theme / data-palette，地址只读不改，不碰别的", () => {
  const read: string[] = [];
  const script = inlineThemeScript();
  runThemeScript({
    getItem: (key: string) => {
      read.push(key);
      return "dark";
    },
  });
  assert.deepEqual(read, ["nozomi.theme", "nozomi.palette"]);
  assert.doesNotMatch(script, /innerHTML|document\.write|eval|setAttribute|className|sessionStorage|cookie|fetch|location\s*=|location\.(href|assign|replace|search|hash)/);
  assert.deepEqual([...script.matchAll(/dataset\.(\w+)\s*=/g)].map((match) => match[1]), ["theme", "palette"]);
  assert.deepEqual([...script.matchAll(/location\.\w+/g)].map((match) => match[0]), ["location.pathname"]);
});
