/**
 * 付款组件的接入点（M3-05 定接口，M3-08 接上 Stripe Elements，ADR 0032、0046）。订单页只认 `PaymentDriver`：挂上付款表单、校验、确认付款、拆掉。
 * 真实实现是 `stripePaymentDriver`：Stripe.js 从 js.stripe.com 加载，用后端给的 publishable key 和 client_secret（`GET /site/v1/order/payment`）
 * 挂 Payment Element，`confirmPayment({ redirect: "if_required" })` 确认付款（3D 验证由 Stripe 弹窗完成）。组件测试换成 Stripe.js 的假实现。
 *
 * 付款结果只认 Stripe 发给平台的通知（ADR 0026）：这里的「成功」只代表 Stripe 接受了这次付款，订单页随后轮询订单，
 * 订单是否「已确认」以平台为准，前端不自己宣布订单已确认。
 */
import { createContext, useContext } from "react";
import type { GuestLang } from "./guest-lang.ts";
import { paymentFailureText } from "./payment-errors.ts";
import { type StripeAppearance, type StripeJsError, type StripeJsFactory, type StripeJsPaymentIntent, type StripeJsResult, type StripePaymentElementOptions, loadStripeJs } from "./stripe-js.ts";

/** 挂表单时这笔付款在 Stripe 那边的样子。客人已经付过（刷新页面、从银行验证页回来）时不再显示表单。 */
export type PaymentIntentState = "open" | "processing" | "succeeded" | "canceled";

export type ConfirmOutcome =
  /** Stripe 收下了这笔付款，等平台收到通知后确认订单 */
  | { kind: "succeeded" }
  /** 银行还在处理（少数卡），处理完 Stripe 通知平台 */
  | { kind: "processing" }
  /** 卡被拒、验证没通过、卡号填得不对：`message` 是按错误代码写的话（原因和怎么办，按挂表单时给的 `lang`），可以改了或换卡再付 */
  | { kind: "declined"; message: string }
  /** 没连上 Stripe：这次付款可能没提交，可以再点（同一笔付款，不会扣两次） */
  | { kind: "network" }
  /** 这笔付款已经取消（订单被取消、过了付款期限）：不能再付了 */
  | { kind: "canceled" }
  /** 其他原因没付成 */
  | { kind: "failed" };

export interface PaymentMount {
  readonly state: PaymentIntentState;
  /** 上一次没付成的原因（从银行验证页回来、刷新时 Stripe 记着的代码换成的话，按 `lang`），没有为 null */
  readonly lastError: string | null;
  /** Stripe 说这笔付款正等着客人（重新）给支付方式（`requires_payment_method`）；从银行回来时用它核实地址上的「失败」 */
  readonly awaitingPaymentMethod: boolean;
  /** 校验表单；不完整时 Stripe 在表单里标出，`message` 再给一句总的 */
  validate(): Promise<{ ok: true } | { ok: false; message: string }>;
  /** 确认付款（需要时弹出 3D 验证）。`returnUrl`：少数需要整页跳去银行的情况，验证完回到这里 */
  confirm(returnUrl: string): Promise<ConfirmOutcome>;
  destroy(): void;
}

export interface PaymentDriver {
  /** 在 `container` 里挂上付款表单（卡号等由 Stripe 的 iframe 收，不经过本站）。加载失败时抛 `PaymentLoadError`。 */
  mount(container: HTMLElement, options: { publishableKey: string; clientSecret: string; locale?: string; lang?: GuestLang }): Promise<PaymentMount>;
}

/** 付款组件没加载出来（Stripe.js 或 Payment Element 加载失败、查不到这笔付款）：页面提示检查网络后「重新加载」。 */
export class PaymentLoadError extends Error {
  constructor(what: string) {
    super(what);
    this.name = "PaymentLoadError";
  }
}

/** 令牌的样子（大小写都算，后面多几个字符也算）。前面不能紧贴字母数字：`?ref=gonzo_…` 不是令牌。 */
const ORDER_TOKEN_IN_ADDRESS = /(?<![A-Za-z0-9])nzo_[A-Za-z0-9_-]{43}/i;
/** 地址被转发时可能编码过不止一次（`%255F`）。层数有上限，解不完的按解到的结果判断。 */
const ADDRESS_DECODE_LAYERS = 3;

/** 地址里有没有订单令牌：逐层解开百分号编码再看，每个 `%XX` 单独解，写坏的编码不会让检查出错。 */
export function addressHasOrderToken(address: string): boolean {
  let text = address;
  for (let layer = 0; layer <= ADDRESS_DECODE_LAYERS; layer += 1) {
    if (ORDER_TOKEN_IN_ADDRESS.test(text)) return true;
    const decoded = text.replace(/%([0-9a-f]{2})/gi, (_all, hex: string) => String.fromCharCode(Number.parseInt(hex, 16)));
    if (decoded === text) return false;
    text = decoded;
  }
  return false;
}

/** 官网是中文界面：Stripe 表单默认用简体中文（嵌入订单页按嵌入页的语言传，M9E-19）。 */
export const STRIPE_LOCALE = "zh";

/** Stripe 给的错误里，哪些是「卡 / 填写的问题」——告诉客人原因，客人可以改了或换卡再付。 */
const DECLINE_TYPES = new Set(["card_error", "validation_error"]);
const AUTHENTICATION_FAILED = "payment_intent_authentication_failure";

/**
 * 只显示银行卡（ADR 0046）。后端的 `allowed_payment_method_types: ["card"]` 只管这笔付款的付款方式；Link、Apple Pay、Google Pay 不算付款方式，
 * 只要允许银行卡就默认会出现，要在 Payment Element 上关（Stripe.js 文档 create_payment_element 的 `wallets`）。
 */
export const PAYMENT_ELEMENT_OPTIONS: StripePaymentElementOptions = { layout: "tabs", wallets: { applePay: "never", googlePay: "never", link: "never" } };

function stateOf(intent: StripeJsPaymentIntent): PaymentIntentState {
  switch (intent.status) {
    case "succeeded":
    case "requires_capture":
      return "succeeded";
    case "processing":
      return "processing";
    case "canceled":
      return "canceled";
    default:
      return "open";
  }
}

function outcomeOf(intent: StripeJsPaymentIntent, lang: GuestLang): ConfirmOutcome {
  const state = stateOf(intent);
  if (state === "succeeded") return { kind: "succeeded" };
  if (state === "processing") return { kind: "processing" };
  if (state === "canceled") return { kind: "canceled" };
  const failure = intent.last_payment_error ?? null;
  return failure === null ? { kind: "failed" } : { kind: "declined", message: paymentFailureText(failure, lang) };
}

/** Stripe 的错误 → 给页面的结果（说法按 `lang`，不传是中文）。 */
export function outcomeOfError(error: StripeJsError, lang: GuestLang = "zh"): ConfirmOutcome {
  if (error.type === "api_connection_error") return { kind: "network" };
  if (DECLINE_TYPES.has(error.type) || error.code === AUTHENTICATION_FAILED) return { kind: "declined", message: paymentFailureText(error, lang) };
  return { kind: "failed" };
}

function darkTheme(): boolean {
  const chosen = document.documentElement.dataset["theme"];
  if (chosen === "dark" || chosen === "light") return chosen === "dark";
  return typeof matchMedia === "function" && matchMedia("(prefers-color-scheme: dark)").matches;
}

/** Stripe appearance 的每一项取哪个 CSS 变量 */
export interface AppearanceTokens {
  variables: readonly (readonly [string, string])[];
  rules: Readonly<Record<string, readonly (readonly [string, string])[]>>;
}

/** 主站：设计令牌（ADR 0046） */
export const SITE_APPEARANCE_TOKENS: AppearanceTokens = {
  variables: [
    ["colorPrimary", "--color-primary"],
    ["colorBackground", "--color-bg-surface"],
    ["colorText", "--color-text-primary"],
    ["colorTextSecondary", "--color-text-secondary"],
    ["colorTextPlaceholder", "--color-text-tertiary"],
    ["colorDanger", "--color-danger-text"],
    ["fontFamily", "--font-family-sans"],
    ["fontSizeBase", "--font-size-lg"],
    ["borderRadius", "--radius-md"],
  ],
  rules: {
    ".Input": [["borderColor", "--color-border-strong"]],
    ".Input:focus": [["borderColor", "--color-border-focus"]],
    ".Label": [["color", "--color-text-primary"]],
  },
};

/**
 * 嵌入预订页（M9E-17，ADR 0095 第四节第 1 小节、Q15）：颜色、字体、圆角从嵌入组件的 --nzb-* 读（embed.css），和组件、嵌入页同一套变量。
 * --nzb-* 没有的项（次要文字、出错颜色、字号）不传，用 Stripe 的默认值。付款表单进 iframe 是第三期 M9E-19，挂表单时传这一套。
 */
export const EMBED_APPEARANCE_TOKENS: AppearanceTokens = {
  variables: [
    ["colorPrimary", "--nzb-primary"],
    ["colorBackground", "--nzb-light"],
    ["colorText", "--nzb-dark"],
    ["fontFamily", "--nzb-font"],
    ["borderRadius", "--nzb-radius-control"],
  ],
  rules: {
    ".Input:focus": [["borderColor", "--nzb-ink"]],
    ".Label": [["color", "--nzb-dark"]],
  },
};

/**
 * Payment Element 的外观：Stripe 的表单在 iframe 里，读不到本站的 CSS 变量，所以挂表单时把变量的当前值读出来交给它；
 * 主题切换时重新读一遍（见 `watchTheme`）。读不到（值为空）的项不传，用 Stripe 的默认值。
 */
export function stripeAppearance(tokens: AppearanceTokens = SITE_APPEARANCE_TOKENS): StripeAppearance {
  const style = getComputedStyle(document.documentElement);
  const pick = (entries: readonly (readonly [string, string])[]): Record<string, string> =>
    Object.fromEntries(entries.map(([key, name]) => [key, style.getPropertyValue(name).trim()]).filter(([, value]) => value !== ""));
  return {
    theme: darkTheme() ? "night" : "stripe",
    variables: pick(tokens.variables),
    rules: Object.fromEntries(Object.entries(tokens.rules).map(([selector, entries]) => [selector, pick(entries)])),
  };
}

/** 主题变了（手动切换、跟随系统时系统变了）就调 `onChange`。返回取消监听的函数。 */
function watchTheme(onChange: () => void): () => void {
  const observer = typeof MutationObserver === "function" ? new MutationObserver(onChange) : null;
  observer?.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  const media = typeof matchMedia === "function" ? matchMedia("(prefers-color-scheme: dark)") : null;
  media?.addEventListener("change", onChange);
  return () => {
    observer?.disconnect();
    media?.removeEventListener("change", onChange);
  };
}

/** 没有表单的挂载（付款已经成功、处理中、已取消）：不能再确认。 */
function settledMount(state: Exclude<PaymentIntentState, "open">): PaymentMount {
  const outcome: ConfirmOutcome = state === "succeeded" ? { kind: "succeeded" } : state === "processing" ? { kind: "processing" } : { kind: "canceled" };
  return { state, lastError: null, awaitingPaymentMethod: false, validate: async () => ({ ok: true }), confirm: async () => outcome, destroy: () => undefined };
}

const connectionError = (): StripeJsResult => ({ error: { type: "api_connection_error" } });

/**
 * Stripe Elements 的实现。`load` 只给测试换（Stripe.js 的假实现）；默认从 js.stripe.com 加载。
 * 挂表单前先查这笔付款的状态：已经付过、处理中的不再显示表单（刷新页面、从银行验证页回来时）。
 */
export function createStripePaymentDriver(load: () => Promise<StripeJsFactory> = () => loadStripeJs(), tokens: AppearanceTokens = SITE_APPEARANCE_TOKENS): PaymentDriver {
  return {
    async mount(container, { publishableKey, clientSecret, locale = STRIPE_LOCALE, lang = "zh" }) {
      // 最后一道防线（ADR 0046）：订单页会先把令牌移出地址；万一没移，宁可不加载，也不让 Stripe.js 读到令牌
      if (addressHasOrderToken(window.location.href)) throw new PaymentLoadError("地址里还有订单令牌");
      let factory: StripeJsFactory;
      try {
        factory = await load();
      } catch {
        throw new PaymentLoadError("Stripe.js 没有加载出来");
      }
      const stripe = factory(publishableKey, { locale });
      const retrieved = await stripe.retrievePaymentIntent(clientSecret).catch(connectionError);
      if (retrieved.paymentIntent === undefined) throw new PaymentLoadError("查不到这笔付款");
      const state = stateOf(retrieved.paymentIntent);
      if (state !== "open") return settledMount(state);
      const lastFailure = retrieved.paymentIntent.last_payment_error ?? null;
      const lastError = lastFailure === null ? null : paymentFailureText(lastFailure, lang);
      const awaitingPaymentMethod = retrieved.paymentIntent.status === "requires_payment_method";

      const elements = stripe.elements({ clientSecret, appearance: stripeAppearance(tokens), locale });
      const element = elements.create("payment", PAYMENT_ELEMENT_OPTIONS);
      const ready = new Promise<void>((resolve, reject) => {
        element.on("ready", () => resolve());
        element.on("loaderror", () => reject(new PaymentLoadError("付款表单没有加载出来")));
      });
      element.mount(container);
      try {
        await ready;
      } catch (err) {
        element.destroy();
        throw err;
      }
      const stopWatching = watchTheme(() => elements.update({ appearance: stripeAppearance(tokens) }));

      // 确认时出了不认识的错、或没连上（例如另一个标签页已经付过、确认请求发出去了但应答丢了）：再查一次这笔付款，已付过的按已付过算
      const recheck = async (fallback: ConfirmOutcome): Promise<ConfirmOutcome> => {
        const again = await stripe.retrievePaymentIntent(clientSecret).catch(connectionError);
        if (again.paymentIntent !== undefined && stateOf(again.paymentIntent) !== "open") return outcomeOf(again.paymentIntent, lang);
        return fallback;
      };

      return {
        state,
        lastError,
        awaitingPaymentMethod,
        async validate() {
          const result: { error?: StripeJsError } = await elements.submit().catch(connectionError);
          if (result.error?.type === "validation_error") return { ok: false, message: paymentFailureText(result.error, lang) };
          return { ok: true };
        },
        async confirm(returnUrl) {
          const result = await stripe.confirmPayment({ elements, confirmParams: { return_url: returnUrl }, redirect: "if_required" }).catch(connectionError);
          if (result.error !== undefined) {
            const outcome = outcomeOfError(result.error, lang);
            return outcome.kind === "failed" || outcome.kind === "network" ? recheck(outcome) : outcome;
          }
          return result.paymentIntent === undefined ? recheck({ kind: "failed" }) : outcomeOf(result.paymentIntent, lang);
        },
        destroy() {
          stopWatching();
          element.destroy();
        },
      };
    },
  };
}

export const stripePaymentDriver: PaymentDriver = createStripePaymentDriver();

export const PaymentDriverContext = createContext<PaymentDriver>(stripePaymentDriver);

export function usePaymentDriver(): PaymentDriver {
  return useContext(PaymentDriverContext);
}
