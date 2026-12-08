/**
 * 首页数字卡片（M12-13）：标题左边的图标块只是装饰——读屏不读、不进链接名字；数量取不到时写「—」并给读屏一句话；提醒照常是单独的链接。
 */
import { afterEach, test } from "node:test";
import assert from "node:assert/strict";
import { cleanup, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { EntryCard } from "./EntryCard.tsx";

afterEach(cleanup);

test("图标块：在标题左边，图标对读屏隐藏；卡片链接的名字只有标题，描述是数量", () => {
  render(
    <MemoryRouter>
      <EntryCard title="账单" icon="receipt" to="/platform/finance/statements" counts={{ status: "ready", counts: [{ value: 3, label: "待确认" }] }} reminders={[{ text: "3 张账单有异议，等答复", to: "/platform/finance/statements?status=disputed" }]} />
    </MemoryRouter>,
  );
  const link = screen.getByRole("link", { name: "账单" });
  assert.equal(link.getAttribute("href"), "/platform/finance/statements");
  const card = link.closest(".entry-card");
  const tile = card?.querySelector(".entry-card__icon-tile");
  assert.ok(tile, "有图标块");
  assert.equal(tile?.nextElementSibling, link, "图标块在标题前面");
  assert.equal(tile?.querySelector("svg")?.getAttribute("aria-hidden"), "true");
  assert.match(screen.getByRole("link", { name: "账单" }).getAttribute("aria-describedby") ?? "", /.+/);
  assert.equal(screen.getByRole("link", { name: "3 张账单有异议，等答复" }).getAttribute("href"), "/platform/finance/statements?status=disputed");
});

test("不给图标时没有图标块；数量取不到时写「—」，读屏听到「数量没有加载出来」", () => {
  render(
    <MemoryRouter>
      <EntryCard title="付款批次" to="/platform/finance/payout-batches" counts={{ status: "failed" }} />
    </MemoryRouter>,
  );
  const card = screen.getByRole("link", { name: "付款批次" }).closest(".entry-card");
  assert.equal(card?.querySelector(".entry-card__icon-tile"), null);
  assert.ok(screen.getByText("—"));
  assert.ok(screen.getByText("数量没有加载出来"));
});
