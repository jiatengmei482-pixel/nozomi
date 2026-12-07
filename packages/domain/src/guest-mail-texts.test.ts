import { test } from "node:test";
import assert from "node:assert/strict";
import { EXTRA_CHARGE_TYPE_NAMES, EXTRA_CHARGE_TYPES } from "./extra-charges.ts";
import { GUEST_DATE_TEXTS, guestDateText } from "./guest-date-texts.ts";
import { GUEST_MAIL_EVENTS, GUEST_MAIL_NOTE_TEXTS, GUEST_MAIL_TEXTS, type GuestMailNoteKey, guestMailCopy, guestMailNote } from "./guest-mail-texts.ts";
import { AREA_SURCHARGE_MAIL_NOTE } from "./included-km.ts";
import { meetingGuide, meetingGuideMailNotes, type MeetingGuidePlace } from "./meeting-guide.ts";
import { renderMailHtml } from "./mail-html.ts";
import { meetingGuideCopy } from "./meeting-guide-texts.ts";
import {
  CHANGE_DECLINE_ADVICE,
  NOTIFICATION_LOCALES,
  NOTIFICATION_TEMPLATES,
  OPTIONAL_LINE_VARIABLES,
  OPTIONAL_SUFFIX_VARIABLES,
  ORDER_CHANGE_FIELD_NAMES,
  changeDeclineAdviceText,
  changeDeclineReason,
  findNotificationTemplate,
  guestNotificationLocale,
  notificationLocaleLang,
  renderNotification,
  serviceReminderNote,
  templatePlaceholders,
} from "./notifications.ts";
import { VEHICLE_LABEL_TEXTS } from "./vehicle-label.ts";

const LANGS = [
  ["zh-CN", "zh"],
  ["ja", "ja"],
  ["en", "en"],
] as const;

/** 只在简体中文里用、日文写成别的字的常见字（订单、车、时间、确认、费用……）：日文模板里出现就是漏改了 */
const SIMPLIFIED_ONLY = /[订单车时间确认费说页链预约际机话线联显码们这为发达还过务价乘变实处见么经长门开关项选东备动读写额请让议输报账题顾视离颜专]/u;
const HAN_OR_KANA = /[぀-ヿ㐀-䶿一-鿿豈-﫿]/u;
/** 全角标点、中日文括号（英文里要用半角） */
const FULLWIDTH = /[　-〿＀-￯]/u;

const guestTemplate = (event: (typeof GUEST_MAIL_EVENTS)[number], locale: "zh-CN" | "ja" | "en") => {
  const found = findNotificationTemplate(event, "guest", locale, "email");
  assert.ok(found, `${event}/${locale}`);
  return found;
};

const sorted = (names: readonly string[]): string[] => [...names].sort();
const lineNames = (line: string): string[] => sorted([...line.matchAll(/\{\{([a-z_]+)\}\}/g)].map((match) => match[1] as string));

test("10 个客人模板中文、日文、英文都有；只有客人模板有 ja / en，供应商、司机、员工只有 zh-CN", () => {
  assert.deepEqual([...NOTIFICATION_LOCALES], ["zh-CN", "ja", "en"]);
  assert.equal(GUEST_MAIL_EVENTS.length, 10);
  const guestEvents = new Set(NOTIFICATION_TEMPLATES.filter((target) => target.audience === "guest").map((target) => target.event));
  assert.deepEqual(sorted([...guestEvents]), sorted(GUEST_MAIL_EVENTS), "客人模板就是这 10 个");
  for (const event of GUEST_MAIL_EVENTS) for (const [locale] of LANGS) guestTemplate(event, locale);
  for (const target of NOTIFICATION_TEMPLATES) if (target.audience !== "guest") assert.equal(target.locale, "zh-CN", `${target.event}/${target.audience}`);
  for (const lang of ["ja", "en"] as const) {
    assert.deepEqual(sorted(Object.keys(GUEST_MAIL_TEXTS[lang])), sorted(Object.keys(GUEST_MAIL_TEXTS.zh)), `${lang} 一条不缺`);
    assert.deepEqual(sorted(Object.keys(GUEST_MAIL_NOTE_TEXTS[lang])), sorted(Object.keys(GUEST_MAIL_NOTE_TEXTS.zh)), `${lang} 变量值一条不缺`);
  }
});

test("日文、英文模板的变量和中文完全一致（主题、正文分别比）；可省略的行同样自成一行、同一行上的变量相同；接在后面的变量和中文接在同一个变量后面", () => {
  for (const event of GUEST_MAIL_EVENTS) {
    const zh = guestTemplate(event, "zh-CN");
    for (const locale of ["ja", "en"] as const) {
      const target = guestTemplate(event, locale);
      const label = `${event}/${locale}`;
      assert.deepEqual(sorted(templatePlaceholders({ subject: target.subject, body: "" })), sorted(templatePlaceholders({ subject: zh.subject, body: "" })), `${label} 主题`);
      assert.deepEqual(sorted(templatePlaceholders({ subject: "", body: target.body })), sorted(templatePlaceholders({ subject: "", body: zh.body })), `${label} 正文`);
      for (const name of [...OPTIONAL_LINE_VARIABLES, ...OPTIONAL_SUFFIX_VARIABLES]) {
        const zhLine = zh.body.split("\n").find((line) => line.includes(`{{${name}}}`));
        const line = target.body.split("\n").find((item) => item.includes(`{{${name}}}`));
        if (zhLine === undefined) {
          assert.equal(line, undefined, `${label} 多了 ${name}`);
          continue;
        }
        assert.ok(line, `${label} 缺 ${name}`);
        assert.deepEqual(lineNames(line), lineNames(zhLine), `${label} ${name} 那一行的变量`);
      }
      const suffixed = "{{paid_amount}}{{area_surcharge_note}}{{pricing_basis_note}}";
      assert.equal(target.body.includes(suffixed), zh.body.includes(suffixed), `${label} 两截说明紧跟已付金额`);
    }
  }
});

test("可省略的行三种语言都成立：缺了正好少一行，别的照常；接在后面的缺了行数不变；其余变量缺了整封不发", () => {
  for (const event of GUEST_MAIL_EVENTS) {
    for (const [locale] of LANGS) {
      const target = guestTemplate(event, locale);
      const label = `${event}/${locale}`;
      const complete = Object.fromEntries(templatePlaceholders(target).map((name) => [name, `v-${name}`]));
      const full = renderNotification(target, complete);
      assert.ok(full, label);
      assert.doesNotMatch(`${full.subject}\n${full.text}`, /\{\{|undefined|null/, label);
      const lines = full.text.split("\n").length;
      for (const name of templatePlaceholders(target)) {
        const rendered = renderNotification(target, { ...complete, [name]: "" });
        if ((OPTIONAL_LINE_VARIABLES as readonly string[]).includes(name)) {
          assert.ok(rendered, `${label} 缺 ${name} 照样发`);
          assert.equal(rendered.text.split("\n").length, lines - 1, `${label} 缺 ${name} 正好少一行`);
          assert.ok(!rendered.text.includes(`v-${name}`), label);
        } else if ((OPTIONAL_SUFFIX_VARIABLES as readonly string[]).includes(name)) {
          assert.ok(rendered, `${label} 缺 ${name} 照样发`);
          assert.equal(rendered.text.split("\n").length, lines, `${label} 缺 ${name} 行数不变`);
        } else {
          assert.equal(rendered, null, `${label} 缺 ${name} 不发`);
        }
      }
    }
  }
});

test("日文里没有简体专用字；英文里没有汉字、假名、全角标点（模板和变量值）", () => {
  const ja = [...Object.values(GUEST_MAIL_TEXTS.ja), ...Object.values(GUEST_MAIL_NOTE_TEXTS.ja)];
  const en = [...Object.values(GUEST_MAIL_TEXTS.en), ...Object.values(GUEST_MAIL_NOTE_TEXTS.en)];
  for (const text of ja) assert.doesNotMatch(text ?? "", SIMPLIFIED_ONLY, text);
  for (const text of en) {
    assert.doesNotMatch(text ?? "", HAN_OR_KANA, text);
    assert.doesNotMatch(text ?? "", FULLWIDTH, text);
  }
  assert.match(GUEST_MAIL_TEXTS.zh["mail.order.confirmed.body"], SIMPLIFIED_ONLY, "检查用的字表确实能认出中文");
});

test("模板里的车型标识、集合地点标签和页面用的是同一套说法（VEHICLE_LABEL_TEXTS、meetingGuideCopy）", () => {
  for (const event of GUEST_MAIL_EVENTS) {
    for (const [locale, lang] of LANGS) {
      const body = guestTemplate(event, locale).body;
      const colon = lang === "en" ? ": " : "：";
      const texts = VEHICLE_LABEL_TEXTS[lang];
      if (body.includes("{{vehicle_similar}}")) {
        assert.ok(body.includes(`\n${texts.similar}${colon}{{vehicle_similar}}\n`), `${event}/${locale}`);
        assert.ok(body.includes(`\n${texts.maxPassengers}${colon}{{vehicle_max_persons}}${lang === "en" ? ", " : lang === "ja" ? "、" : "，"}${texts.maxLuggage}${colon}{{vehicle_max_luggage}}`), `${event}/${locale}`);
      }
      if (body.includes("{{meeting_point_note}}")) {
        assert.ok(body.includes(`\n${meetingGuideCopy("meetingPoint", lang)}${colon}{{meeting_point_note}}\n${meetingGuideCopy("pickupPoint", lang)}${colon}{{pickup_point_note}}`), `${event}/${locale}`);
      }
    }
  }
});

test("变量值的中文和原来的说法逐字相同：改了哪些项目、服务后费用的项目、没通过的原因和建议、用车提醒、含区域加价", () => {
  for (const [field, name] of Object.entries(ORDER_CHANGE_FIELD_NAMES)) assert.equal(GUEST_MAIL_NOTE_TEXTS.zh[`mailNote.changeField.${field}` as GuestMailNoteKey], name, field);
  for (const type of EXTRA_CHARGE_TYPES) assert.equal(GUEST_MAIL_NOTE_TEXTS.zh[`mailNote.extraType.${type}`], EXTRA_CHARGE_TYPE_NAMES[type], type);
  assert.equal(AREA_SURCHARGE_MAIL_NOTE, "（含区域加价）");
  assert.equal(CHANGE_DECLINE_ADVICE["free_cancel"], "您也可以在订单页免费取消后重新下单。");
  assert.equal(changeDeclineReason("payment_failed"), "因为用保存的支付方式补差价没有成功，没有生效");
  assert.equal(changeDeclineReason("policy"), "没有得到确认");
  assert.equal(changeDeclineReason("policy", "en"), "was not confirmed");
  assert.equal(changeDeclineAdviceText("rescue", "ja"), "現在、新しい運行会社を手配しています。ご予約は引き続き有効です。");
  assert.equal(changeDeclineAdviceText("unknown", "en"), guestMailNote("mailNote.declineAdvice.policy", "en"), "不认识的按「按取消政策取消」");
  assert.equal(serviceReminderNote({ category: "airport_transfer", direction: "pickup" }, "ja"), "ドライバーは便の到着時刻に合わせて到着口でお待ちします");
  assert.equal(serviceReminderNote({ category: "charter", direction: null }, "en"), "Please be at the pickup location on time");
  assert.equal(guestMailNote("mailNote.charterHours", "en", { hours: 8 }), "Charter, 8 hours");
  assert.equal(guestMailCopy("mail.order.confirmed.subject", "ja"), "【MoveGlobal】ご予約が確定しました：{{order_no}}");
});

test("客人语言和模板语言互换：zh ↔ zh-CN，ja、en 原样；不认识的按中文", () => {
  assert.deepEqual((["zh", "ja", "en"] as const).map(guestNotificationLocale), ["zh-CN", "ja", "en"]);
  assert.deepEqual(["zh-CN", "ja", "en", "ko", ""].map(notificationLocaleLang), ["zh", "ja", "en", "zh", "zh"]);
});

test("日文、英文的确认邮件渲染出来是那种语言，链接、金额照填", () => {
  const vars = (lang: "ja" | "en") => ({
    order_no: "NZ20261026AB12CD34",
    passenger_name: "Taro",
    service_time: guestDateText("2026-10-26T17:45", lang, true),
    route: "Tokyo",
    vehicle_group: "Sedan",
    vehicle_similar: "Toyota Camry or similar",
    vehicle_max_persons: VEHICLE_LABEL_TEXTS[lang].passengers(3),
    vehicle_max_luggage: VEHICLE_LABEL_TEXTS[lang].luggage(2),
    paid_amount: "JPY 21,780",
    area_surcharge_note: guestMailNote("mailNote.areaSurcharge", lang),
    pricing_basis_note: "",
    distance_note: "",
    fee_note: "fee",
    meeting_point_note: "",
    pickup_point_note: "",
    view_url: "https://book.example.test/book/order?lang=ja#nzo_x",
  });
  const ja = renderNotification(guestTemplate("order.confirmed", "ja"), vars("ja"));
  assert.ok(ja);
  assert.equal(ja.subject, "【MoveGlobal】ご予約が確定しました：NZ20261026AB12CD34");
  assert.match(ja.text, /^Taro 様\n\nお支払いを確認し、ご予約が確定しました。/);
  assert.match(ja.text, /\nご利用日時：2026年10月26日\(月\) 17:45（現地時間）\n/);
  assert.match(ja.text, /\nお支払い金額：JPY 21,780（エリア加算料金込み）\n料金について：fee\n/);
  assert.match(ja.text, /\n最大乗車人数：3名、最大荷物数：2個\n/);
  assert.doesNotMatch(ja.text, /待ち合わせ場所|距離：/, "没有的行整行不出现");
  const en = renderNotification(guestTemplate("order.confirmed", "en"), vars("en"));
  assert.ok(en);
  assert.equal(en.subject, "[MoveGlobal] Booking confirmed: NZ20261026AB12CD34");
  assert.match(en.text, /\nPickup time: Mon, Oct 26, 2026, 17:45 \(local time\)\n/);
  assert.match(en.text, /\nAmount paid: JPY 21,780 \(includes an area surcharge\)\n/);
  assert.match(en.text, /\nMax passengers: 3 passengers, Max luggage: 2 bags\n/);
});

test("集合地点、乘车处按语言取（要的语言 → 中文 → 英文 → 日文），多条时前面写名称、分隔符按语言", () => {
  const place = (code: string, extra: Partial<MeetingGuidePlace>): MeetingGuidePlace => ({ code, name: { zh: `${code} 中文名`, en: `${code} name` }, meetingPoint: null, pickupPoint: null, pickupPointConfirmed: false, ...extra });
  const guide = meetingGuide(place("HND", {}), [place("HND-T1", { meetingPoint: { zh: "一", ja: "いち", en: "one" } }), place("HND-T2", { meetingPoint: { zh: "二" } })]);
  assert.deepEqual(meetingGuideMailNotes(guide, "ja").meeting_point_note, "HND-T1 中文名：いち／HND-T2 中文名：二");
  assert.deepEqual(meetingGuideMailNotes(guide, "en").meeting_point_note, "HND-T1 name: one; HND-T2 name: 二");
  assert.deepEqual(meetingGuideMailNotes(guide).meeting_point_note, "HND-T1 中文名：一；HND-T2 中文名：二", "中文照旧");
});

test("日期时间的写法表在 domain（页面和邮件共用）：带年份和不带年份", () => {
  assert.equal(guestDateText("2026-10-26T17:45", "zh", false), "10月26日（周一）17:45");
  assert.equal(guestDateText("2026-10-26 17:45", "ja", true), "2026年10月26日(月) 17:45");
  assert.equal(guestDateText("2026-10-26T17:45", "en", false), "Mon, Oct 26, 17:45");
  assert.equal(guestDateText("not a date", "en", true), "not a date");
  assert.deepEqual(Object.keys(GUEST_DATE_TEXTS), ["zh", "ja", "en"]);
});

test("HTML 邮件的 lang 跟模板语言（ADR 0067 留的位置）：不给是 zh-Hans", () => {
  assert.match(renderMailHtml({ subject: "s", text: "t" }), /^<!DOCTYPE html>\n<html lang="zh-Hans">/);
  assert.match(renderMailHtml({ subject: "s", text: "t", lang: "ja" }), /^<!DOCTYPE html>\n<html lang="ja">/);
  assert.match(renderMailHtml({ subject: "s", text: "t", lang: "en" }), /^<!DOCTYPE html>\n<html lang="en">/);
});
