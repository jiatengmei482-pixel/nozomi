/** 法律文案（M9E-24）的手写类型与 `apps/api/openapi.yaml` 对账：后端改了路径、字段，这里会失败。 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { parse } from "yaml";
import { LEGAL_FIELD_KEYS } from "@nozomi/domain";
import { SITE_LEGAL_FIELDS, SITE_LEGAL_PATH } from "./legal.ts";

interface Schema {
  $ref?: string;
  required?: string[];
  properties?: Record<string, Schema>;
}
interface Operation {
  security?: unknown;
  responses?: Record<string, { content?: { "application/json"?: { schema?: Schema } } }>;
}
const spec = parse(await readFile(new URL("../../../api/openapi.yaml", import.meta.url), "utf8")) as { paths: Record<string, Record<string, Operation>>; components: { schemas: Record<string, Schema> } };
const resolve = (schema: Schema | undefined): Schema | undefined => (schema?.$ref === undefined ? schema : spec.components.schemas[schema.$ref.replace("#/components/schemas/", "")]);
const sorted = (values: readonly string[]): string[] => [...values].sort();
const ok = (method: string, path: string): Schema | undefined => resolve(spec.paths[path]?.[method]?.responses?.["200"]?.content?.["application/json"]?.schema);

test("官网读法律文案的接口不要登录；运营后台改待补项的接口已去掉（ADR 0118）", () => {
  assert.ok(spec.paths[SITE_LEGAL_PATH]?.["get"], `GET ${SITE_LEGAL_PATH}`);
  assert.equal(spec.paths[SITE_LEGAL_PATH]?.["get"]?.security, undefined);
  assert.equal(spec.paths["/platform/v1/legal-settings"], undefined);
});

test("应答的字段与 openapi.yaml 一致，都是必有的；待补项的键就是 domain 的 LEGAL_FIELD_KEYS", () => {
  const site = ok("get", SITE_LEGAL_PATH);
  assert.deepEqual(sorted(Object.keys(site?.properties ?? {})), sorted(SITE_LEGAL_FIELDS));
  assert.deepEqual(sorted(site?.required ?? []), sorted(SITE_LEGAL_FIELDS));
  const fields = resolve(site?.properties?.["fields"]);
  assert.deepEqual(sorted(Object.keys(fields?.properties ?? {})), sorted(LEGAL_FIELD_KEYS));
  assert.deepEqual(sorted(fields?.required ?? []), sorted(LEGAL_FIELD_KEYS));
  const policy = resolve(site?.properties?.["cancellation_policy"]);
  for (const key of ["version", "rules"]) assert.ok(policy?.properties?.[key], `cancellation_policy.${key}`);
});
