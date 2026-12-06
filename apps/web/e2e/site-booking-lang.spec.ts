/**
 * 端到端：官网日文、英文全流程（M11-04 第 7 个 PR，ADR 0113）。真实浏览器 → 前端 → 真实 API → 真实 PostgreSQL；Stripe 是假的（global-setup 起的本机假服务器）。
 * 带参数的链接加 `lang=ja` / `lang=en` 打开 → 选车 → 乘客信息 → 核对 → 同意保存银行卡 → 去付款（下单请求带 `lang`）→ 订单页付款（测试卡 4242）→ 订单确认；
 * 每一步按那种语言显示，`<html lang>` 对应；顶栏右上角的语言切换写着当前语言。中文全流程见 site-booking-new.spec.ts。
 */
import { expect, test } from "@playwright/test";
import { E2E_WEB_STRIPE_PORT } from "../playwright.config.ts";
import { TOKYO_STATION, airportLink, createAirport, publishTransfer, tomorrowInTokyo } from "./book-new-support.ts";
import { createSupplier, createWorld, expectAccessible } from "./catalog.ts";
import { TEST_CARDS, routeStripe } from "./fake-stripe.ts";
import { OWN_SITE_SOURCE } from "./support.ts";

test.use(OWN_SITE_SOURCE);

const STRIPE_SITE = `http://127.0.0.1:${E2E_WEB_STRIPE_PORT}`;

/** 每种语言在各步看到的说法（取自文案表的日文、英文） */
const WORDING = {
  ja: {
    html: "ja",
    switcher: "言語：日本語",
    vehicles: "車種を選ぶ",
    choose: /^選択する/,
    nextContact: "次へ：乗客情報を入力",
    name: "ご乗車の方のお名前",
    phone: "携帯電話番号（国番号を含む）",
    email: "メールアドレス",
    flightNo: "便名",
    domestic: /^国内線/,
    nextReview: "次へ：ご予約内容の確認",
    review: "ご予約内容の確認",
    consent: /今回のお支払いに使うカードを保存し/,
    goPay: "お支払いへ →",
    orderHeading: /^ご予約 NZ/,
    pay: /を支払う$/,
    confirmPay: "お支払いを確定",
    paid: "お支払いが完了し、ご予約が確定しました。配車後、ここにドライバーと車両が表示されます。",
  },
  en: {
    html: "en",
    switcher: "Language: English",
    vehicles: "Choose a vehicle",
    choose: /^Select/,
    nextContact: "Next: Enter passenger details",
    name: "Passenger name",
    phone: "Mobile number (with country code)",
    email: "Email",
    flightNo: "Flight number",
    domestic: /^Domestic flight/,
    nextReview: "Next: Review your order",
    review: "Review your order",
    consent: /I agree to save the card used for this payment/,
    goPay: "Go to payment →",
    orderHeading: /^Order NZ/,
    pay: /^Pay /,
    confirmPay: "Confirm payment",
    paid: /^Payment received and your order is confirmed\./,
  },
} as const;

for (const lang of ["ja", "en"] as const) {
  test(`${lang === "ja" ? "日文" : "英文"}全流程：链接打开到选车 → 乘客信息 → 核对 → 去付款（下单带 lang=${lang}）→ 订单页付款 → 订单确认；各步按语言显示，<html lang> 对应；axe`, async ({ page, request }) => {
    test.setTimeout(150_000);
    const words = WORDING[lang];
    const world = await createWorld(request);
    const airport = await createAirport(request, world);
    const supplier = await createSupplier(request, world);
    await publishTransfer(request, supplier, { ...world, airport });
    const fakeStripe = process.env["E2E_FAKE_STRIPE_URL"];
    if (!fakeStripe) throw new Error("global-setup 没有启动假 Stripe");
    await routeStripe(page, fakeStripe);
    await page.setViewportSize({ width: 1280, height: 900 });

    await page.goto(`${STRIPE_SITE}/book?${airportLink(airport)}&to=${TOKYO_STATION.lat},${TOKYO_STATION.lng}&to_name=${encodeURIComponent("東京駅八重洲口")}&date=${tomorrowInTokyo()}&time=11:30&pax=2&bags=2&lang=${lang}`);
    await expect(page.locator("html")).toHaveAttribute("lang", words.html);
    await expect(page.getByRole("banner").getByRole("button", { name: words.switcher })).toBeVisible();
    await expect(page.getByRole("heading", { name: words.vehicles })).toBeVisible();
    const card = page.getByRole("listitem").filter({ has: page.getByRole("heading", { name: world.group.name }) });
    await card.getByRole("button", { name: words.choose }).click();
    await expectAccessible(page, `${lang} 选车`);
    await page.getByRole("button", { name: words.nextContact }).click();

    await page.getByLabel(words.name).fill("Taro Yamada");
    await page.getByLabel(words.phone).fill("+81 90-1234-5678");
    await page.getByLabel(words.email).fill(`lang-${lang}-${crypto.randomUUID().slice(0, 8)}@e2e.example.com`);
    await page.getByLabel(words.flightNo).fill("NH 211");
    await page.getByRole("radio", { name: words.domestic }).check();
    await expectAccessible(page, `${lang} 乘客信息`);
    await page.getByRole("button", { name: words.nextReview }).click();
    await expect(page.getByRole("region", { name: words.review })).toBeVisible();
    await expectAccessible(page, `${lang} 核对`);

    await page.getByRole("checkbox", { name: words.consent }).check();
    const placed = page.waitForRequest((sent) => new URL(sent.url()).pathname === "/site/v1/orders" && sent.method() === "POST");
    await page.getByRole("button", { name: words.goPay }).click();
    expect(((await placed).postDataJSON() as { lang?: string }).lang, "下单时带上页面语言，客人邮件按它发").toBe(lang);

    await expect(page.getByRole("heading", { level: 1, name: words.orderHeading })).toBeVisible();
    await expect(page.locator("html")).toHaveAttribute("lang", words.html);
    await page.getByLabel("卡号（假 Stripe）").fill(TEST_CARDS.success);
    await page.getByRole("button", { name: words.pay }).click();
    await page.getByRole("button", { name: words.confirmPay }).click();
    await expect(page.getByText(words.paid)).toBeVisible({ timeout: 20_000 });
    await expectAccessible(page, `${lang} 订单页（已确认）`);
  });
}
