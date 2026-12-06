/**
 * 新预订页的「页面外壳」（M9E-17，ADR 0095 第四节第 1 小节）：`/book` 的四步在主站和嵌入预订页 `/embed/book` 里是同一份组件，
 * 两边只在这里列的几处不同。分不分两栏两边一样按宽度定（≥ 1024px 两栏）：嵌入页的宽度是 iframe 自己的视口（M9E-27，ADR 0095 第十二节末第二轮决策）。默认值（`MAIN_BOOKING_SHELL`）就是主站现在的行为，主站不传任何东西，请求和页面逐字不变；
 * 嵌入页的取值在 `pages/embed/EmbedBookPage.tsx` 里给。
 */
import { type ReactNode, createContext, useContext } from "react";
import type { NavigateFunction } from "react-router";
import type { HostViewportSource } from "../../../embed/frame-bar.ts";
import { type BookingDraft, type SiteLink, type SiteOrderEnvelope, type SitePayment, getSiteBookingDraft } from "../../../api/site.ts";
import type { BookStep } from "../../../lib/book-new.ts";
import { useGuestLang } from "../../../lib/guest-lang-context.tsx";
import { siteOrderUrl } from "../../../lib/site-display.ts";
import { SiteLayout } from "../SiteLayout.tsx";
import { bookPartsCopy } from "./book-parts-texts.ts";

/** 下单接口的应答（`createSiteOrder`） */
export type PlacedOrder = SiteOrderEnvelope & { payment: SitePayment | null; link: SiteLink };

/** 主站的页面外壳：顶栏、页脚、页面标题和一句说明（按界面语言） */
function MainBookingFrame({ children }: { children: ReactNode }) {
  const lang = useGuestLang();
  return (
    <SiteLayout>
      <h1 className="site__title">{bookPartsCopy("heading", lang)}</h1>
      <p className="site-muted">{bookPartsCopy("lead", lang)}</p>
      {children}
    </SiteLayout>
  );
}

export interface BookingShell {
  /** 浏览器标签页的标题（主站是中文那一份；按语言的见 `bookPartsCopy("pageTitle", lang)`） */
  title: string;
  /** 页面外壳：主站是 SiteLayout（顶栏、页脚）+ 页面标题；嵌入页没有顶栏页脚，标题和卖方说明在嵌入页自己那一层 */
  frame(body: ReactNode): ReactNode;
  /**
   * 谷歌地图选点的浏览器密钥（M10-01 第 2 处）：主站用配置里的（没配时也不提供地图选点）；嵌入页一律 null——不提供地图选点（ADR 0095 第九节第 5 小节、Q11）。
   */
  mapsKey(configured: string | null): string | null;
  /** 读预订草稿；`sourceMatches` 为 false 时询价不带 `draft_id`，来源按主站记 */
  readDraft(id: string): Promise<{ draft: BookingDraft; sourceMatches: boolean }>;
  /** 下单成功以后去哪儿 */
  placed(created: PlacedOrder, navigate: NavigateFunction): void;
  /** 换到了第几步（第一次显示也算） */
  stepShown(step: BookStep): void;
  /**
   * 手机底部按钮条怎么摆（M9E-32，ADR 0100）：主站不给——条 position: fixed 贴屏幕底部；嵌入页给宿主发来的可视区——
   * iframe 被撑到内容全高，条按宿主屏幕的下沿往上挪（没收到带 top 的 viewport 时退回 sticky）。
   */
  hostViewport?: HostViewportSource;
}

export const MAIN_BOOKING_SHELL: BookingShell = {
  title: bookPartsCopy("pageTitle", "zh"),
  frame: (body) => <MainBookingFrame>{body}</MainBookingFrame>,
  mapsKey: (configured) => configured,
  // 主站不带 key、host：请求和以前一样；主站自己的草稿来源由服务端按草稿记，这里总是带上编号
  readDraft: (id) => getSiteBookingDraft(id).then(({ draft }) => ({ draft, sourceMatches: true })),
  placed: (created, navigate) => {
    void navigate(siteOrderUrl(created.link.token), { state: { placed: true, payment: created.payment } });
  },
  stepShown: () => undefined,
};

export const BookingShellContext = createContext<BookingShell>(MAIN_BOOKING_SHELL);

export const useBookingShell = (): BookingShell => useContext(BookingShellContext);
