/**
 * 品牌标识（ADR 0066；M12-11 换成 MoveGlobal，ADR 0119）：普通底色上 X 形标志是装饰，读屏只读到文字「MoveGlobal」；
 * 品牌色带上是整张 logo，替代文字「MoveGlobal」。图片同源；颜色全部来自令牌（不写死十六进制）。
 */
import { afterEach, test } from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { cleanup, render, screen } from "@testing-library/react";
import { AuthLayout } from "./AuthLayout.tsx";
import { Brand } from "./Brand.tsx";

afterEach(cleanup);

test("品牌：普通底色上标志是装饰（空替代文字），可读的名字只有一个「MoveGlobal」；图片同源", () => {
  const { container } = render(<Brand />);
  const mark = container.querySelector("img");
  assert.ok(mark);
  assert.equal(mark.getAttribute("alt"), "");
  assert.equal(mark.getAttribute("src"), "/brand/moveglobal-mark.png");
  assert.equal(container.textContent, "MoveGlobal");
  assert.equal(screen.queryAllByRole("img").length, 0, "装饰图不进读屏");
  assert.ok(container.querySelector(".brand--default"));
});

test("品牌色带上：整张 logo，替代文字「MoveGlobal」，没有重复的文字", () => {
  const { container } = render(<Brand tone="on-brand" />);
  const logo = screen.getByRole("img", { name: "MoveGlobal" });
  assert.equal(logo.getAttribute("src"), "/brand/moveglobal-logo.png");
  assert.equal(container.textContent, "");
  assert.ok(container.querySelector(".brand--on-brand"));
});

test("登录类页面的版式：品牌在页眉里、用色带样式；正文在 main 里；主题切换排在卡片之后", () => {
  const { container } = render(
    <AuthLayout>
      <h1>运营后台</h1>
    </AuthLayout>,
  );
  const brand = screen.getByRole("img", { name: "MoveGlobal" });
  assert.ok(brand.closest("header"));
  assert.ok(brand.closest(".brand--on-brand"));
  assert.equal(screen.getByRole("main").textContent, "运营后台");
  const order = [...container.querySelectorAll("header, main, .auth-page__theme")].map((node) => node.tagName.toLowerCase());
  assert.deepEqual(order, ["header", "main", "div"]);
});

test("品牌和价格的共用样式只引用令牌，不写死颜色", async () => {
  const css = await readFile(new URL("../styles/brand.css", import.meta.url), "utf8");
  assert.doesNotMatch(css, /#[0-9a-fA-F]{3,8}\b|rgb\(/);
  for (const name of ["--color-on-brand", "--color-text-primary", "--font-size-5xl", "--font-weight-heavy"]) assert.match(css, new RegExp(name));
  assert.match(css, /tabular-nums/);
});
