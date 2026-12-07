/** 运营后台「常用线路」的手写类型与 `apps/api/openapi.yaml` 对账（M9E-04）：后端改了路径、字段、枚举，这里会失败。 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { parse } from "yaml";
import { ROUTE_TEMPLATE_STATUSES } from "@nozomi/domain";
import { ROUTE_TEMPLATES_PATH, ROUTE_TEMPLATE_SCHEMA_FIELDS } from "./route-templates.ts";

interface Schema {
  enum?: (string | null)[];
  properties?: Record<string, Schema>;
  required?: string[];
  items?: Schema;
}
interface Operation {
  security?: unknown;
  parameters?: { name: string; in: string }[];
}
const spec = parse(await readFile(new URL("../../../api/openapi.yaml", import.meta.url), "utf8")) as { paths: Record<string, Record<string, Operation>>; components: { schemas: Record<string, Schema> } };
const sorted = (values: readonly string[]): string[] => [...values].sort();

test("前端用到的常用线路接口都在 openapi.yaml 里，都要运营后台的令牌；修改要带 If-Match，列表能按城市、状态筛", () => {
  for (const [method, path] of [["get", ROUTE_TEMPLATES_PATH], ["post", ROUTE_TEMPLATES_PATH], ["get", `${ROUTE_TEMPLATES_PATH}/{id}`], ["patch", `${ROUTE_TEMPLATES_PATH}/{id}`]] as const) {
    assert.ok(spec.paths[path]?.[method], `${method} ${path}`);
    assert.deepEqual(spec.paths[path]?.[method]?.security, [{ platformToken: [] }], `${method} ${path}`);
  }
  assert.ok(spec.paths[`${ROUTE_TEMPLATES_PATH}/{id}`]?.["patch"]?.parameters?.some((parameter) => parameter.name === "If-Match" && parameter.in === "header"));
  assert.deepEqual(sorted((spec.paths[ROUTE_TEMPLATES_PATH]?.["get"]?.parameters ?? []).map((parameter) => parameter.name)), ["city_id", "status"]);
});

test("类型的字段和状态枚举与 openapi.yaml 一致；修改时每一项都要给", () => {
  for (const [name, fields] of Object.entries(ROUTE_TEMPLATE_SCHEMA_FIELDS)) {
    assert.deepEqual(sorted(Object.keys(spec.components.schemas[name]?.properties ?? {})), sorted(fields), name);
  }
  assert.deepEqual(spec.components.schemas["RouteTemplateStatus"]?.enum, [...ROUTE_TEMPLATE_STATUSES]);
  assert.deepEqual(sorted(spec.components.schemas["RouteTemplateUpdate"]?.required ?? []), sorted(ROUTE_TEMPLATE_SCHEMA_FIELDS.RouteTemplateUpdate));
});
