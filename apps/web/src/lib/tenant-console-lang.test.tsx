/**
 * 供应商后台的英文界面（M13-01，ADR 0120）：语言怎么定、文字表齐不齐、菜单按语言出名称。
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { TENANT_ROLES } from "@nozomi/domain";
import { navEntries, type NavEntry } from "../components/AppShell.tsx";
import { SHELL_TEXTS } from "../components/shell-texts.ts";
import { CONSOLE_LANGS, pickConsoleLang } from "./console-lang.ts";
import { TENANT_CONSOLE_TEXTS, tenantConsoleCopy, tenantRoleLabel } from "./tenant-console-texts.ts";

const HAN = /[㐀-鿿]/u;

test("界面语言：存着 en 是英文；没存、存了别的（ja、乱写）都是中文", () => {
  assert.equal(pickConsoleLang("en"), "en");
  assert.equal(pickConsoleLang("zh"), "zh");
  assert.equal(pickConsoleLang(null), "zh");
  assert.equal(pickConsoleLang("ja"), "zh");
  assert.equal(pickConsoleLang("EN"), "zh");
  assert.deepEqual([...CONSOLE_LANGS], ["zh", "en"]);
});

test("文字表：每一条中英文都有，英文里没有汉字，占位符两边一致", () => {
  for (const key of Object.keys(TENANT_CONSOLE_TEXTS.zh) as (keyof typeof TENANT_CONSOLE_TEXTS.zh)[]) {
    const zh = TENANT_CONSOLE_TEXTS.zh[key];
    const en = TENANT_CONSOLE_TEXTS.en[key];
    assert.ok(en && en.trim().length > 0, `${key} 缺英文`);
    assert.doesNotMatch(en, HAN, `${key} 的英文里有汉字`);
    assert.deepEqual(en.match(/\{\w+\}/g) ?? [], zh.match(/\{\w+\}/g) ?? [], `${key} 的占位符不一致`);
  }
  for (const [key, text] of Object.entries(SHELL_TEXTS.en)) assert.doesNotMatch(text ?? "", HAN, `外壳 ${key} 的英文里有汉字`);
  assert.equal(Object.keys(SHELL_TEXTS.en).length, Object.keys(SHELL_TEXTS.zh).length, "外壳文字英文要齐");
});

test("占位符换成数字；不认识的占位原样留着", () => {
  assert.equal(tenantConsoleCopy("todoCount", "zh", { n: 3 }), "3 条待办");
  assert.equal(tenantConsoleCopy("todoCount", "en", { n: 3 }), "3 to-dos");
  assert.equal(tenantConsoleCopy("todoCount", "en"), "{n} to-dos");
});

test("五个供应商角色都有中英文名称，中文名和 domain 里的一致；不认识的角色返回 null", () => {
  for (const role of TENANT_ROLES) {
    assert.equal(tenantRoleLabel(role.key, "zh"), role.name, role.key);
    const en = tenantRoleLabel(role.key, "en");
    assert.ok(en && !HAN.test(en), `${role.key} 缺英文名`);
  }
  assert.equal(tenantRoleLabel("nobody", "en"), null);
});

function labels(entries: readonly NavEntry[]): string[] {
  return entries.flatMap((entry) => ("children" in entry ? [entry.label, ...entry.children.map((child) => child.label)] : [entry.label]));
}

test("供应商后台的菜单按界面语言出名称：英文时一个汉字都没有；中文和原来一样；地址、图标两种语言相同", () => {
  const can = () => false;
  for (const role of TENANT_ROLES) {
    const zh = navEntries("tenant", "/", role.key, can, "zh");
    const en = navEntries("tenant", "/", role.key, can, "en");
    assert.deepEqual(navEntries("tenant", "/", role.key, can), zh, `${role.key}：不给语言就是中文`);
    for (const label of labels(en)) assert.doesNotMatch(label, HAN, `${role.key}：英文菜单里有「${label}」`);
    const shape = (entries: readonly NavEntry[]) => JSON.stringify(entries, (key, value) => (key === "label" ? undefined : value));
    assert.equal(shape(en), shape(zh), `${role.key}：两种语言的菜单只有名称不同`);
  }
  const admin = labels(navEntries("tenant", "/", "admin", can, "en"));
  for (const label of ["Home", "Catalog", "Areas", "Products", "Price rules", "Orders", "Drivers", "Vehicles", "Statements"]) assert.ok(admin.includes(label), label);
});

test("运营后台的菜单不受语言影响，照旧中文", () => {
  const all = () => true;
  assert.deepEqual(navEntries("platform", "/platform", "super_admin", all, "en"), navEntries("platform", "/platform", "super_admin", all, "zh"));
});
