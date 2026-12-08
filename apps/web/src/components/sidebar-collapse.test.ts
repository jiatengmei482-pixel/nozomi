import { test } from "node:test";
import assert from "node:assert/strict";
import { SIDEBAR_STORAGE_KEY, readSidebarCollapsed, saveSidebarCollapsed } from "./sidebar-collapse.ts";

function memoryStorage(): Pick<Storage, "getItem" | "setItem" | "removeItem"> & { data: Map<string, string> } {
  const data = new Map<string, string>();
  return { data, getItem: (key) => data.get(key) ?? null, setItem: (key, value) => void data.set(key, value), removeItem: (key) => void data.delete(key) };
}

test("侧边栏收成图标栏（M12-12）：记在 nozomi.sidebar 一个键里，展开时删掉这个键；别的值一律当展开", () => {
  const storage = memoryStorage();
  assert.equal(readSidebarCollapsed(storage), false, "默认展开");
  saveSidebarCollapsed(storage, true);
  assert.deepEqual([...storage.data], [[SIDEBAR_STORAGE_KEY, "collapsed"]]);
  assert.equal(readSidebarCollapsed(storage), true);
  saveSidebarCollapsed(storage, false);
  assert.equal(storage.data.size, 0);
  storage.data.set(SIDEBAR_STORAGE_KEY, "<script>");
  assert.equal(readSidebarCollapsed(storage), false);
});

test("存储不可用（null、读写都抛错）时不报错：读出来是展开，写不进去也不影响页面", () => {
  const broken = {
    getItem: (): string | null => {
      throw new Error("denied");
    },
    setItem: (): void => {
      throw new Error("denied");
    },
    removeItem: (): void => {
      throw new Error("denied");
    },
  };
  assert.equal(readSidebarCollapsed(null), false);
  assert.equal(readSidebarCollapsed(broken), false);
  assert.doesNotThrow(() => saveSidebarCollapsed(broken, true));
  assert.doesNotThrow(() => saveSidebarCollapsed(null, false));
});
