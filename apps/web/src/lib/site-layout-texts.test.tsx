/** 主站外框和出错说法的文案（M11-04：日文、英文已补齐）。 */
import assert from "node:assert/strict";
import { test } from "node:test";
import { ApiError, NetworkError } from "../api/client.ts";
import { siteFailureText } from "../pages/book/SiteLayout.tsx";
import { tableIssues } from "./guest-texts.ts";
import { SITE_LAYOUT_TEXTS, siteLayoutCopy } from "./site-layout-texts.ts";

test("中文每个键都有；日文、英文已补齐，占位和中文一致", () => {
  assert.deepEqual(tableIssues({ name: "siteLayout", file: "apps/web/src/lib/site-layout-texts.ts", texts: SITE_LAYOUT_TEXTS, complete: true }), []);
  assert.equal(siteLayoutCopy("navOrder", "zh"), "查订单");
  assert.equal(siteLayoutCopy("navOrder", "ja"), "予約の確認");
  assert.equal(siteLayoutCopy("navOrder", "en"), "Look up your order");
});

const apiError = (status: number, code: string, message = "后端的中文说明", retryAfterSeconds: number | null = null) => new ApiError(status, code, message, {}, retryAfterSeconds);

test("出错说法：中文照旧（接口的中文说明原样）；日文、英文不显示接口的中文原文", () => {
  assert.equal(siteFailureText(apiError(429, "RATE_LIMITED", "", 30), "提交"), "操作太频繁了，请 30 秒后再试。");
  assert.equal(siteFailureText(apiError(429, "RATE_LIMITED", "", 90), "提交"), "操作太频繁了，请 2 分钟后再试。");
  assert.equal(siteFailureText(apiError(409, "SOMETHING", "这一单已经取消了"), "提交"), "这一单已经取消了");
  assert.equal(siteFailureText(apiError(429, "RATE_LIMITED", "", 90), "提交", "en"), "Too many attempts. Please try again in 2 minutes.");
  assert.equal(siteFailureText(apiError(503, "SITE_NOT_OPEN"), "提交", "ja"), siteLayoutCopy("siteNotOpen", "ja"));
  assert.equal(siteFailureText(apiError(409, "SOMETHING", "这一单已经取消了"), "提交", "en"), siteLayoutCopy("requestRejected", "en"));
  assert.equal(siteFailureText(apiError(500, "INTERNAL"), "提交", "ja"), siteLayoutCopy("serverFailed", "ja"));
  assert.equal(siteFailureText(new NetworkError(), "提交", "en"), siteLayoutCopy("networkFailed", "en"));
});
