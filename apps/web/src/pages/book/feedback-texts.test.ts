import assert from "node:assert/strict";
import { test } from "node:test";
import { tableIssues } from "../../lib/guest-texts.ts";
import { FEEDBACK_TEXTS, feedbackCopy } from "./feedback-texts.ts";

test("订单页「投诉和反馈」的文案表：日文、英文齐全，占位和中文一致", () => {
  assert.deepEqual(tableIssues({ name: "feedback", file: "apps/web/src/pages/book/feedback-texts.ts", texts: FEEDBACK_TEXTS, complete: true }), []);
});

test("按语言取文案并替换占位", () => {
  assert.equal(feedbackCopy("itemName", "zh", { type: "投诉服务", subject: "迟到" }), "投诉服务：迟到");
  assert.equal(feedbackCopy("itemMeta", "ja", { ticketNo: "TK1", time: "10月26日(月) 12:00" }), "受付番号 TK1 · 10月26日(月) 12:00 送信");
  assert.equal(feedbackCopy("submitted", "en", { ticketNo: "TK1" }).endsWith("(Ref. TK1)"), true);
});
