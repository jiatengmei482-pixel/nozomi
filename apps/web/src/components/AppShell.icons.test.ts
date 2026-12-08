/**
 * 侧栏图标（M12-12，监工 12-08 第 1 条）：每一个菜单项（包括分组项和子项）都有线性图标，同一个后台里不重复。
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { TENANT_ROLES } from "@nozomi/domain";
import { type NavEntry, navEntries } from "./AppShell.tsx";

function iconsOf(entries: readonly NavEntry[]): { label: string; icon: string | undefined }[] {
  return entries.flatMap((entry) => [{ label: entry.label, icon: entry.icon }, ...("children" in entry ? entry.children.map((leaf) => ({ label: leaf.label, icon: leaf.icon })) : [])]);
}

function assertIcons(entries: readonly NavEntry[], name: string): void {
  const icons = iconsOf(entries);
  assert.deepEqual(icons.filter((item) => item.icon === undefined).map((item) => item.label), [], `${name}：没有图标的菜单项`);
  const seen = new Map<string, string>();
  for (const { label, icon } of icons) {
    assert.equal(seen.get(icon ?? ""), undefined, `${name}：「${label}」和「${seen.get(icon ?? "")}」用了同一个图标 ${icon}`);
    seen.set(icon ?? "", label);
  }
}

test("运营后台（权限全开）：每个菜单项都有图标，互不重复", () => {
  assertIcons(navEntries("platform", "/platform", "super_admin", () => true), "运营后台");
});

test("供应商后台每个角色：每个菜单项都有图标，互不重复", () => {
  for (const role of TENANT_ROLES) assertIcons(navEntries("tenant", "/", role.key, () => false), role.key);
});
