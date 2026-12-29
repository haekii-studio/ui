import { Component } from "@angular/core";
import { TestBed } from "@angular/core/testing";
import axe from "axe-core";
import { HkuiTable } from "./table";

@Component({
  imports: [HkuiTable],
  template: `
    <main>
      <div class="hkui-table-scroll">
        <table hkuiTable size="l" layout="fixed" resizable striped stickyHeader>
          <caption>
            프로젝트 목록
          </caption>
          <thead>
            <tr>
              <th scope="col" aria-sort="ascending">
                <button type="button" class="hkui-table-sort">이름</button>
              </th>
              <th scope="col" data-align="end">진행률</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>디자인 시스템</td>
              <td data-align="end">85%</td>
            </tr>
            <tr data-selected>
              <td>문서 개편</td>
              <td data-align="end">60%</td>
            </tr>
          </tbody>
        </table>
      </div>
      <table hkuiTable aria-label="빈 표">
        <tbody>
          <tr>
            <td>없음</td>
          </tr>
        </tbody>
      </table>
    </main>
  `,
})
class Host {}

const render = async () => {
  const fixture = TestBed.createComponent(Host);
  await fixture.whenStable();
  return fixture.nativeElement as HTMLElement;
};

describe("HkuiTable", () => {
  it("원래 table을 디자인 시스템 마크업으로 만든다", async () => {
    const [table, plain] = (await render()).querySelectorAll<HTMLElement>("table[hkuiTable]");
    expect(table.className).toBe("hkui-table");
    expect(table.dataset["size"]).toBe("l");
    expect(table.dataset["layout"]).toBe("fixed");
    expect(table.hasAttribute("data-resizable")).toBe(true);
    expect(table.querySelectorAll(".hkui-table-resizer").length).toBe(1);
    expect(table.hasAttribute("data-striped")).toBe(true);
    expect(table.hasAttribute("data-sticky-header")).toBe(true);
    expect(table.querySelector("th")!.getAttribute("aria-sort")).toBe("ascending");
    expect(plain.hasAttribute("data-size")).toBe(false);
    expect(plain.hasAttribute("data-layout")).toBe(false);
    expect(plain.hasAttribute("data-resizable")).toBe(false);
    expect(plain.hasAttribute("data-striped")).toBe(false);
    expect(plain.hasAttribute("data-sticky-header")).toBe(false);
  });

  it("접근성 규칙을 어기지 않는다", async () => {
    const result = await axe.run(await render());
    expect(result.violations).toEqual([]);
  });
});
