/** 功能区域（M12-08）的手写类型与 `apps/api/openapi.yaml` 对账。 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { parse } from "yaml";
import { FUNCTIONAL_AREA_KINDS } from "@nozomi/domain";
import { FUNCTIONAL_AREAS_PATH, FUNCTIONAL_AREA_FIELDS, FUNCTIONAL_AREA_QUERY_KEYS } from "./functional-areas.ts";

interface Schema {
  required?: string[];
  properties?: Record<string, Schema>;
  enum?: string[];
}
interface Operation {
  parameters?: { name?: string }[];
}
const spec = parse(await readFile(new URL("../../../api/openapi.yaml", import.meta.url), "utf8")) as { paths: Record<string, Record<string, Operation>>; components: { schemas: Record<string, Schema> } };
const sorted = (values: readonly string[]): string[] => [...values].sort();

test("功能区域的字段、类型、查询参数和定义一致；五个操作都在", () => {
  const schemas = spec.components.schemas;
  assert.deepEqual(sorted(schemas["FunctionalArea"]?.required ?? []), sorted(FUNCTIONAL_AREA_FIELDS));
  assert.deepEqual(schemas["FunctionalAreaKind"]?.enum, [...FUNCTIONAL_AREA_KINDS]);
  assert.deepEqual(sorted((spec.paths[FUNCTIONAL_AREAS_PATH]?.["get"]?.parameters ?? []).map((parameter) => parameter.name ?? "")), sorted(FUNCTIONAL_AREA_QUERY_KEYS));
  assert.ok(spec.paths[FUNCTIONAL_AREAS_PATH]?.["post"]);
  assert.ok(spec.paths[`${FUNCTIONAL_AREAS_PATH}/{id}`]?.["get"] && spec.paths[`${FUNCTIONAL_AREAS_PATH}/{id}`]?.["patch"]);
  for (const action of ["disable", "enable"]) assert.ok(spec.paths[`${FUNCTIONAL_AREAS_PATH}/{id}/${action}`]?.["post"], action);
});
