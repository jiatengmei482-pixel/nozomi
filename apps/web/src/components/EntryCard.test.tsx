/**
 * 首页数字卡片（M12-13）：第一个数量大字、其余底部小字；标题左边的图标块只是装饰——读屏不读、不进链接名字；数量取不到时写「—」并给读屏一句话；提醒照常是单独的链接。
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

test("第一个数量是大数字、说明在下面；其余数量在卡片最底下一行小字，提醒在它们上面；卡片链接的描述包括全部数量", () => {
  render(
    <MemoryRouter>
      <EntryCard
        title="供应商"
        icon="building"
        to="/platform/tenants"
        counts={{ status: "ready", counts: [{ value: 12, label: "正常" }, { value: 2, label: "已暂停" }, { value: 1, label: "已超时" }] }}
        reminders={[{ text: "1 个供应商待处理", to: "/platform/tenants?x=1" }]}
      />
    </MemoryRouter>,
  );
  const link = screen.getByRole("link", { name: "供应商" });
  const card = link.closest(".entry-card");
  const primary = card?.querySelector(".entry-card__counts-row .entry-card__count--primary");
  assert.equal(primary?.querySelector("dd")?.textContent, "12");
  assert.equal(primary?.querySelector("dt")?.textContent, "正常");
  assert.equal(card?.querySelectorAll(".entry-card__counts-row .entry-card__count").length, 1, "大数字只有一个");
  const minor = card?.querySelector(".entry-card__minor-counts");
  assert.deepEqual(
    [...(minor?.querySelectorAll(".entry-card__count") ?? [])].map((count) => [count.querySelector("dt")?.textContent, count.querySelector("dd")?.textContent]),
    [
      ["已暂停", "2"],
      ["已超时", "1"],
    ],
  );
  assert.equal(minor?.previousElementSibling?.className, "entry-card__reminder", "小字数量在提醒下面，是卡片最后一行");
  assert.equal(minor?.nextElementSibling, null);
  const describedBy = (link.getAttribute("aria-describedby") ?? "").split(" ");
  assert.equal(describedBy.length, 2);
  assert.ok(describedBy.includes(minor?.id ?? ""), "描述里有底部的小字数量");
});

test("只有一个数量、或只有一句文字时，底部没有小字数量行", () => {
  render(
    <MemoryRouter>
      <EntryCard title="待审核" to="/platform/approvals" counts={{ status: "ready", counts: [{ value: 0, label: "待审核" }] }} />
      <EntryCard title="汇率" to="/platform/fx" counts={{ status: "text", text: "还没有汇率" }} />
    </MemoryRouter>,
  );
  assert.equal(document.querySelectorAll(".entry-card__minor-counts").length, 0);
  assert.equal(screen.getByRole("link", { name: "待审核" }).getAttribute("aria-describedby")?.split(" ").length, 1);
});
