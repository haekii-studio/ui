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
    expect(table.hasAttribute("data-layout")).toBe(false);
  });

  it("layout=fixed이면 긴 한 줄 말줄임 셀이 표를 늘리지 않는다", async () => {
    const longText = "긴한글설명과식별자가줄바꿈없이이어지는실제데이터시드테스트".repeat(3);
    const { container } = await render(
      <div style={{ width: "420px" }}>
        <Table layout="fixed" aria-label="고정 레이아웃 표">
          <thead>
            <tr>
              <th scope="col" style={{ width: "70%" }}>
                항목
              </th>
              <th scope="col" style={{ width: "30%" }}>
                상태
              </th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>
                <div
                  style={{
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                    whiteSpace: "nowrap",
                  }}
                >
                  {longText}
                </div>
              </td>
              <td style={{ whiteSpace: "nowrap" }}>승인됨</td>
            </tr>
          </tbody>
        </Table>
      </div>,
    );
    const scroll = container.querySelector<HTMLElement>(".hkui-table-scroll")!;
    const table = scroll.querySelector<HTMLElement>(":scope > table.hkui-table")!;
    expect(table.dataset.layout).toBe("fixed");
    expect(getComputedStyle(table).tableLayout).toBe("fixed");
    expect(scroll.scrollWidth).toBeLessThanOrEqual(scroll.clientWidth);
  });

  it("resizable이면 열 경계 조절 핸들을 만들고 가로 스크롤 없이 키보드로 폭을 조절한다", async () => {
    const longText = "매우긴한글제목과설명문자열이이어져도열폭안에서말줄임처리되는테스트".repeat(2);
    const { container } = await render(
      <main style={{ width: "420px" }}>
        <Table resizable aria-label="열 폭 조절 표">
          <thead>
            <tr>
              <th scope="col" style={{ width: "60%" }}>
                항목
              </th>
              <th scope="col" style={{ width: "20%" }}>
                상태
              </th>
              <th scope="col" style={{ width: "20%" }}>
                작업
              </th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td style={{ whiteSpace: "nowrap" }}>{longText}</td>
              <td style={{ whiteSpace: "nowrap" }}>승인됨</td>
              <td style={{ whiteSpace: "nowrap" }}>수정</td>
            </tr>
          </tbody>
        </Table>
      </main>,
    );
    const scroll = container.querySelector<HTMLElement>(".hkui-table-scroll")!;
    const table = scroll.querySelector<HTMLTableElement>(":scope > table.hkui-table")!;
    expect(table.hasAttribute("data-resizable")).toBe(true);
    expect(getComputedStyle(table).tableLayout).toBe("fixed");

    const handles = table.querySelectorAll<HTMLElement>(".hkui-table-resizer");
    expect(handles.length).toBe(2);

    const firstHeader = table.querySelector<HTMLTableCellElement>("thead th")!;
    const before = firstHeader.getBoundingClientRect().width;
    handles[0].dispatchEvent(
      new KeyboardEvent("keydown", { key: "ArrowRight", bubbles: true, cancelable: true }),
    );
    const after = firstHeader.getBoundingClientRect().width;
    expect(after).toBeGreaterThan(before);
    expect(scroll.scrollWidth).toBeLessThanOrEqual(scroll.clientWidth);

    handles[0].dispatchEvent(new MouseEvent("dblclick", { bubbles: true, cancelable: true }));
    expect(firstHeader.style.width).toBe("60%");

    const result = await axe.run(container);
    expect(result.violations.map((violation) => violation.id)).toEqual([]);
  });
});
