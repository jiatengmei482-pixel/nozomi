/**
 * 表格的长文字列（M12-14，监工 12-08 第 4 条）：单行省略，鼠标悬停看全文——格子里的文字（含链接、徽标里的字）都放进 title；别的列不带 title。
 */
import { afterEach, test } from "node:test";
import assert from "node:assert/strict";
import { cleanup, render, screen } from "@testing-library/react";
import { DataTable } from "./DataTable.tsx";

afterEach(cleanup);

interface Row {
  id: string;
  name: string;
  note: string;
}

const LONG = "这是一段很长很长的备注，单行放不下时末尾是省略号，悬停看得到全文 ABCDEFGHIJKLMNOPQRSTUVWXYZ";

test("wrap 列：内容包在 .table__truncate 里，title 是全文（纯文字、链接都一样）；空格子不带 title；别的列不带", () => {
  render(
    <DataTable<Row>
      label="测试表"
      columns={[
        { key: "name", header: "名称", cell: (row) => row.name },
        { key: "note", header: "备注", cell: (row) => row.note, wrap: true },
        { key: "link", header: "链接", cell: (row) => <a href={`#${row.id}`}>{`${row.name} · ${row.note}`}</a>, wrap: true },
      ]}
      rows={[
        { id: "a", name: "甲", note: LONG },
        { id: "b", name: "乙", note: "" },
      ]}
      rowKey={(row) => row.id}
      state="ready"
      onRetry={() => undefined}
      empty={null}
    />,
  );
  const [first, second] = screen.getAllByRole("row").slice(1);
  const cells = first?.querySelectorAll(".table__truncate") ?? [];
  assert.equal(cells.length, 2);
  assert.equal(cells[0]?.getAttribute("title"), LONG);
  assert.equal(cells[1]?.getAttribute("title"), `甲 · ${LONG}`);
  assert.ok(cells[1]?.querySelector("a"), "链接还在格子里，照常可点");
  assert.equal(first?.querySelector("th")?.getAttribute("title"), null, "第一列不带 title");
  assert.equal(second?.querySelectorAll(".table__truncate")[0]?.hasAttribute("title"), false, "空格子不带 title");
  assert.ok(first?.querySelector("td")?.classList.contains("table__cell--truncate"));
});
