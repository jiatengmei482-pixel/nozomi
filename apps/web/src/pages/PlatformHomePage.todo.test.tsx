/**
 * 运营后台首页右侧的待办列（M12-13 跟进）：每行名称 + 药丸数量，0 灰色、大于 0 警告色，没取到写「—」，整行是链接。
 * 只在桌面宽度 ≥ 1280 显示由样式决定（data.css），端到端 ui-home.spec.ts 核对。
 */
import { afterEach, test } from "node:test";
import assert from "node:assert/strict";
import { cleanup, render, screen, within } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { HomeTodo } from "./PlatformHomePage.tsx";

afterEach(cleanup);

test("待办列：标题「待办」；每行链接到对应页面，数量 0 灰色、大于 0 警告色、没取到写「—」", () => {
  render(
    <MemoryRouter>
      <HomeTodo
        rows={[
          { label: "待审核", to: "/platform/approvals", value: 3 },
          { label: "异常队列", to: "/platform/exceptions", value: 0 },
          { label: "工单", to: "/platform/tickets", value: null },
        ]}
      />
    </MemoryRouter>,
  );
  const aside = screen.getByRole("complementary", { name: "待办" });
  const links = within(aside).getAllByRole("link");
  assert.deepEqual(
    links.map((link) => [link.textContent, link.getAttribute("href"), link.querySelector(".home-todo__count")?.className]),
    [
      ["待审核3", "/platform/approvals", "home-todo__count home-todo__count--due"],
      ["异常队列0", "/platform/exceptions", "home-todo__count"],
      ["工单—", "/platform/tickets", "home-todo__count"],
    ],
  );
});
