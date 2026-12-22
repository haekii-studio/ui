import "@haekii-studio/ui/styles.css";
import axe from "axe-core";
import { describe, expect, it } from "vitest";
import { render } from "vitest-browser-react";
import { Table, TableSortButton } from "./table";

describe("Table", () => {
  it("디자인 시스템 마크업을 그리고 접근성 규칙 위반이 없다", async () => {
    const { container } = await render(
      <main>
        <Table size="s" striped stickyHeader scrollProps={{ style: { maxHeight: "10rem" } }}>
          <caption>프로젝트 목록</caption>
          <thead>
            <tr>
              <th scope="col" aria-sort="descending">
                <TableSortButton>이름</TableSortButton>
              </th>
              <th scope="col" data-align="end">
                진행률
              </th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>디자인 시스템</td>
              <td data-align="end">85%</td>
            </tr>
            <tr data-selected="">
              <td>문서 개편</td>
              <td data-align="end">60%</td>
            </tr>
          </tbody>
        </Table>
      </main>,
    );
    const scroll = container.querySelector<HTMLElement>(".hkui-table-scroll")!;
    expect(scroll.style.maxHeight).toBe("10rem");
    expect(getComputedStyle(scroll).overflowX).toBe("auto");
    const table = scroll.querySelector<HTMLElement>(":scope > table.hkui-table")!;
    expect(table.dataset.size).toBe("s");
    expect(table.hasAttribute("data-striped")).toBe(true);
    expect(table.hasAttribute("data-sticky-header")).toBe(true);
    const sort = table.querySelector<HTMLButtonElement>(".hkui-table-sort")!;
    expect(sort.type).toBe("button");
    expect(getComputedStyle(sort, "::after").rotate).toBe("45deg");
    const rows = table.querySelectorAll("tbody tr");
    expect(getComputedStyle(rows[1]).backgroundColor).not.toBe(
      getComputedStyle(rows[0]).backgroundColor,
    );
    const result = await axe.run(container);
    expect(result.violations.map((violation) => violation.id)).toEqual([]);
  });

  it("켜지 않은 속성은 붙이지 않는다", async () => {
    const { container } = await render(
      <Table aria-label="빈 표">
        <tbody>
          <tr>
            <td>없음</td>
          </tr>
        </tbody>
      </Table>,
    );
    const table = container.querySelector<HTMLElement>("table")!;
    expect(table.getAttribute("aria-label")).toBe("빈 표");
    expect(table.hasAttribute("data-size")).toBe(false);
    expect(table.hasAttribute("data-striped")).toBe(false);
    expect(table.hasAttribute("data-sticky-header")).toBe(false);
  });
});
