import { test } from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { runInNewContext } from "node:vm";
import { GUEST_PATH_PREFIXES, PALETTE_OPTIONS, PALETTE_STORAGE_KEY, applyPaletteChoice, isGuestPath, readPaletteChoice, savePaletteChoice } from "./palette.ts";

function fakeStorage(initial: Record<string, string> = {}) {
  const data = new Map(Object.entries(initial));
  return {
    data,
    getItem: (key: string) => data.get(key) ?? null,
    setItem: (key: string, value: string) => void data.set(key, value),
    removeItem: (key: string) => void data.delete(key),
  };
}

test("没存过、存了别的值或存储不可用时是中性", () => {
  assert.equal(readPaletteChoice(fakeStorage()), "neutral");
  assert.equal(readPaletteChoice(fakeStorage({ [PALETTE_STORAGE_KEY]: "orange" })), "neutral");
  assert.equal(readPaletteChoice(null), "neutral");
  assert.equal(readPaletteChoice(fakeStorage({ [PALETTE_STORAGE_KEY]: "warm" })), "warm");
  const broken = {
    getItem: () => {
      throw new Error("denied");
    },
    setItem: () => {
      throw new Error("denied");
    },
    removeItem: () => {
      throw new Error("denied");
    },
  };
  assert.equal(readPaletteChoice(broken), "neutral");
  savePaletteChoice(broken, "warm");
});

test("选暖橙会保存；改回中性时删掉保存的值", () => {
  const storage = fakeStorage();
  savePaletteChoice(storage, "warm");
  assert.equal(storage.data.get(PALETTE_STORAGE_KEY), "warm");
  savePaletteChoice(storage, "neutral");
  assert.equal(storage.data.has(PALETTE_STORAGE_KEY), false);
});

test("客人和司机的页面固定中性：只认整段路径，不误伤 /drivers 之类", () => {
  for (const path of ["/book", "/book/order", "/legal/terms", "/driver", "/embed/book"]) assert.equal(isGuestPath(path), true, path);
  for (const path of ["/", "/platform", "/fleet/drivers", "/bookings", "/products"]) assert.equal(isGuestPath(path), false, path);
});

test("只改 <html> 的 data-palette：中性 = 不设；客人页面上暖橙也不设", () => {
  const root = { dataset: {} as DOMStringMap };
  applyPaletteChoice(root, "warm", "/platform");
  assert.equal(root.dataset["palette"], "warm");
  applyPaletteChoice(root, "warm", "/book");
  assert.equal("palette" in root.dataset, false);
  applyPaletteChoice(root, "warm", "/");
  applyPaletteChoice(root, "neutral", "/");
  assert.equal("palette" in root.dataset, false);
});

test("两个选项：中性、暖橙", () => {
  assert.deepEqual(
    PALETTE_OPTIONS.map((option) => option.label),
    ["中性", "暖橙"],
  );
});

/** 在一个假的浏览器环境里运行 index.html 的内联脚本，看它给 <html> 设了什么。 */
async function runInlineScript(pathname: string, stored: Record<string, string>): Promise<DOMStringMap> {
  const html = await readFile(new URL("../../index.html", import.meta.url), "utf8");
  const script = /<script>([\s\S]*?)<\/script>/.exec(html)?.[1];
  assert.ok(script, "index.html 里没有内联脚本");
  const dataset = {} as DOMStringMap;
  runInNewContext(script, { localStorage: fakeStorage(stored), location: { pathname }, document: { documentElement: { dataset } } });
  return dataset;
}

test("index.html 的内联脚本：首次绘制前套上暖橙，客人页面不套；和 palette.ts 用同一个键、同一组路径", async () => {
  assert.equal((await runInlineScript("/platform", { [PALETTE_STORAGE_KEY]: "warm" }))["palette"], "warm");
  assert.equal((await runInlineScript("/", { [PALETTE_STORAGE_KEY]: "warm", "nozomi.theme": "dark" }))["palette"], "warm");
  assert.equal((await runInlineScript("/platform", {}))["palette"], undefined);
  for (const prefix of GUEST_PATH_PREFIXES) {
    assert.equal((await runInlineScript(prefix, { [PALETTE_STORAGE_KEY]: "warm" }))["palette"], undefined, prefix);
    assert.equal((await runInlineScript(`${prefix}/x`, { [PALETTE_STORAGE_KEY]: "warm" }))["palette"], undefined, `${prefix}/x`);
  }
  assert.equal((await runInlineScript("/fleet/drivers", { [PALETTE_STORAGE_KEY]: "warm" }))["palette"], "warm");
  assert.equal((await runInlineScript("/", { "nozomi.theme": "dark" }))["theme"], "dark", "原来的明暗不受影响");
});
