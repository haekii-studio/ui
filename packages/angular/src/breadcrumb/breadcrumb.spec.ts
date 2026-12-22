import { Component } from "@angular/core";
import { TestBed } from "@angular/core/testing";
import axe from "axe-core";
import { HkuiBreadcrumb } from "./breadcrumb";

@Component({
  imports: [HkuiBreadcrumb],
  template: `
    <main>
      <nav hkuiBreadcrumb size="s">
        <ol>
          <li><a href="/">홈</a></li>
          <li><a href="/projects">프로젝트</a></li>
          <li><span aria-current="page">분기 보고서</span></li>
        </ol>
      </nav>
      <nav hkuiBreadcrumb label="문서 경로">
        <ol>
          <li><a href="/">홈</a></li>
          <li><span aria-current="page">문서</span></li>
        </ol>
      </nav>
    </main>
  `,
})
class Host {}

const render = async () => {
  const fixture = TestBed.createComponent(Host);
  await fixture.whenStable();
  return fixture.nativeElement as HTMLElement;
};

describe("HkuiBreadcrumb", () => {
  it("원래 nav를 디자인 시스템 마크업으로 만든다", async () => {
    const [nav, named] = (await render()).querySelectorAll<HTMLElement>("nav[hkuiBreadcrumb]");
    expect(nav.className).toBe("hkui-breadcrumb");
    expect(nav.getAttribute("aria-label")).toBe("경로");
    expect(nav.dataset["size"]).toBe("s");
    expect(nav.querySelectorAll("li")).toHaveLength(3);
    expect(named.getAttribute("aria-label")).toBe("문서 경로");
    expect(named.hasAttribute("data-size")).toBe(false);
  });

  it("접근성 규칙을 어기지 않는다", async () => {
    const result = await axe.run(await render());
    expect(result.violations).toEqual([]);
  });
});
