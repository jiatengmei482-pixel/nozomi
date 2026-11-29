import { test } from "node:test";
import assert from "node:assert/strict";
import { FUNCTIONAL_AREA_KINDS, FUNCTIONAL_AREA_KIND_TEXTS, functionalAreaNameIssue, functionalAreaRing, isFunctionalAreaKind } from "./functional-areas.ts";

test("类型：航站楼、上车区、其他，每种都有中文名", () => {
  assert.deepEqual([...FUNCTIONAL_AREA_KINDS], ["terminal", "pickup_zone", "other"]);
  assert.deepEqual(FUNCTIONAL_AREA_KINDS.map((kind) => FUNCTIONAL_AREA_KIND_TEXTS[kind]), ["航站楼", "上车区", "其他"]);
  assert.equal(isFunctionalAreaKind("pickup_zone"), true);
  assert.equal(isFunctionalAreaKind("airport"), false);
  assert.equal(isFunctionalAreaKind(1), false);
});

test("名称：不能空白、首尾不能有空格、最多 100 个字", () => {
  assert.equal(functionalAreaNameIssue("成田 T1 上车区"), null);
  assert.equal(functionalAreaNameIssue("   "), "BLANK");
  assert.equal(functionalAreaNameIssue("​"), "BLANK");
  assert.equal(functionalAreaNameIssue(" T1"), "UNTRIMMED");
  assert.equal(functionalAreaNameIssue("字".repeat(100)), null);
  assert.equal(functionalAreaNameIssue("字".repeat(101)), "TOO_LONG");
});

test("图形：一圈点取 6 位小数、去掉闭合点；带洞、点太少、边交叉都报出来", () => {
  const square = [[140.1, 35.1], [140.2, 35.1], [140.2, 35.2], [140.1, 35.2], [140.1, 35.1]] as [number, number][];
  assert.deepEqual(functionalAreaRing([square]), { ring: square.slice(0, 4), issues: [] });
  assert.deepEqual(functionalAreaRing([[[140.1234567, 35.1], [140.2, 35.1], [140.2, 35.2]]]).ring[0], [140.123457, 35.1]);
  assert.deepEqual(functionalAreaRing([square, square]).issues, [{ reason: "HAS_HOLES" }]);
  assert.deepEqual(functionalAreaRing([]).issues, [{ reason: "HAS_HOLES" }]);
  assert.deepEqual(functionalAreaRing([[[140.1, 35.1], [140.2, 35.1]]]).issues.map((issue) => issue.reason), ["TOO_FEW_POINTS"]);
  const bowtie = [[140.1, 35.1], [140.2, 35.2], [140.2, 35.1], [140.1, 35.2]] as [number, number][];
  assert.deepEqual(functionalAreaRing([bowtie]).issues.map((issue) => issue.reason), ["SELF_INTERSECTION"]);
});
