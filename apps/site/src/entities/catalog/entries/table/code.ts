// 미리보기에 놓인 표 예시를 구현마다 옮겨 쓸 코드로 바꾼다.
import type { Values } from "../../model/sandbox";
import type { Impl } from "../../model/types";
import { TABLE_TEXT, tableData, type TableValues } from "./sandbox";

/** 표 안쪽(caption·thead·tbody·tfoot) 줄. 들여쓰기는 pad로 받는다. */
function body(item: TableValues, impl: Impl, pad: string) {
  const data = tableData(item);
  const lines: string[] = [];
  const sortButton = (label: string) =>
    impl === "react"
      ? `<TableSortButton>${label}</TableSortButton>`
      : `<button type="button" class="hkui-table-sort">${label}</button>`;
  const align = (end: boolean) => (end ? ' data-align="end"' : "");

  if (data.caption) lines.push(`<caption>${data.caption}</caption>`);
  lines.push("<thead>", "  <tr>");
  for (const column of data.columns) {
    const sort = data.sorted === column.key ? ' aria-sort="ascending"' : "";
    const label = data.sortable.includes(column.key) ? sortButton(column.label) : column.label;
    lines.push(`    <th scope="col"${sort}${align(column.align === "end")}>${label}</th>`);
  }
  lines.push("  </tr>", "</thead>", "<tbody>");
  for (const row of data.rows) {
    lines.push(row.selected ? "  <tr data-selected>" : "  <tr>");
    row.cells.forEach((cell, index) =>
      lines.push(`    <td${align(data.columns[index].align === "end")}>${cell}</td>`),
    );
    lines.push("  </tr>");
  }
  lines.push("</tbody>");
  if (data.footer) {
    lines.push("<tfoot>", "  <tr>");
    data.footer.forEach((cell, index) => {
      const tag = index === 0 ? 'th scope="row"' : "td";
      const end = tag === "td" ? "td" : "th";
      lines.push(`    <${tag}${align(data.columns[index].align === "end")}>${cell}</${end}>`);
    });
    lines.push("  </tr>", "</tfoot>");
  }
  return lines.map((line) => pad + line);
}

/** 머리 줄 고정 예시의 스크롤 상자 속성. 높이를 줄여 상자 안에서 스크롤하고, 키보드로도 스크롤하게 한다. */
const SCROLL_ATTRS = `style="max-height: ${TABLE_TEXT.scrollHeight}" tabindex="0" role="region" aria-label="${TABLE_TEXT.caption}"`;

function block(item: TableValues, impl: Impl, spread: string | null) {
  const parts: string[] = [];
  if (spread === "size" || item.size !== "m") parts.push(`size="${item.size}"`);
  if (item.layout === "fixed") parts.push('layout="fixed"');
  if (item.resizable) parts.push("resizable");
  if (item.striped) parts.push("striped");
  if (item.stickyHeader) parts.push("stickyHeader");
  const attrs = parts.length > 0 ? ` ${parts.join(" ")}` : "";

  if (impl === "react") {
    const scroll = item.stickyHeader
      ? ` scrollProps={{ style: { maxHeight: "${TABLE_TEXT.scrollHeight}" }, tabIndex: 0, role: "region", "aria-label": "${TABLE_TEXT.caption}" }}`
      : "";
    return [`<Table${attrs}${scroll}>`, ...body(item, impl, "  "), "</Table>"].join("\n");
  }
  const scroll = item.stickyHeader ? ` ${SCROLL_ATTRS}` : "";
  return [
    `<div class="hkui-table-scroll"${scroll}>`,
    `  <table hkuiTable${attrs}>`,
    ...body(item, impl, "    "),
    "  </table>",
    "</div>",
  ].join("\n");
}

export const tableCode = (items: Values[], impl: Impl, spread: string | null) =>
  items.map((item) => block(item as unknown as TableValues, impl, spread)).join("\n\n");
