import { test } from "node:test";
import assert from "node:assert/strict";
import {
  applyBasisPoints,
  convertMinorCeil,
  formatMajor,
  isCurrencyCode,
  parseMajor,
  portionBasisPoints,
  roundHalfAwayFromZero,
  roundToUnit,
} from "./money.ts";

test("四舍五入 0.5 远离零，并修正浮点误差", () => {
  assert.equal(roundHalfAwayFromZero(2.5), 3);
  assert.equal(roundHalfAwayFromZero(-2.5), -3);
  assert.equal(roundHalfAwayFromZero(1.005 * 100), 101);
});

test("解析和输出主单位金额", () => {
  assert.equal(parseMajor("4600.5", "CNY"), 460050);
  assert.equal(parseMajor("98000", "JPY"), 98000);
  assert.equal(formatMajor(460050, "CNY"), "4600.50");
  assert.equal(formatMajor(5, "USD"), "0.05");
  assert.equal(formatMajor(-5, "USD"), "-0.05");
  assert.equal(formatMajor(98000, "JPY"), "98000");
  assert.throws(() => parseMajor("100.5", "JPY"), /最多 0 位小数/);
  assert.throws(() => parseMajor("1,000", "USD"), /格式不正确/);
});

test("加价用基点：98,000 日元加 10% = 107,800", () => {
  assert.equal(applyBasisPoints(98_000, 1_000), 107_800);
  assert.equal(applyBasisPoints(333, 150), 338); // 337.995 → 338
});

test("违约金按比例：结算价 98,000 的 30% = 29,400", () => {
  assert.equal(portionBasisPoints(98_000, 3_000), 29_400);
  assert.throws(() => portionBasisPoints(98_000, 30.5), RangeError);
});

test("按品牌取整单位取整", () => {
  assert.equal(roundToUnit(107_849, 100), 107_800);
  assert.equal(roundToUnit(107_850, 100), 107_900);
  assert.throws(() => roundToUnit(100, 0), RangeError);
});

test("币种代码校验", () => {
  assert.equal(isCurrencyCode("JPY"), true);
  assert.equal(isCurrencyCode("EUR"), false);
  assert.equal(isCurrencyCode("toString"), false);
});

test("换币种向上取整：US$70 换日元、韩元（没有小数）和人民币（两位小数）；整除不进位；同币种和 0 原样返回；负数和非正汇率报错", () => {
  const rate = (numerator: bigint, denominator: bigint) => ({ numerator, denominator });
  assert.equal(convertMinorCeil(7000, "USD", "JPY", rate(155_123n, 1000n)), 10_859);
  assert.equal(convertMinorCeil(7000, "USD", "JPY", rate(1551n, 10n)), 10_857);
  assert.equal(convertMinorCeil(7000, "USD", "KRW", rate(13_854n, 10n)), 96_978);
  assert.equal(convertMinorCeil(7000, "USD", "CNY", rate(72_345n, 10_000n)), 50_642);
  assert.equal(convertMinorCeil(500, "JPY", "USD", rate(67n, 10_000n)), 335);
  assert.equal(convertMinorCeil(7000, "USD", "USD", rate(1n, 1n)), 7000);
  assert.equal(convertMinorCeil(0, "USD", "JPY", rate(150n, 1n)), 0);
  assert.throws(() => convertMinorCeil(-1, "USD", "JPY", rate(150n, 1n)), RangeError);
  assert.throws(() => convertMinorCeil(7000, "USD", "JPY", rate(0n, 1n)), RangeError);
  assert.throws(() => convertMinorCeil(1.5, "USD", "JPY", rate(150n, 1n)), RangeError);
});
