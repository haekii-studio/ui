import "@haekii-studio/ui/styles.css";
import axe from "axe-core";
import { describe, expect, it } from "vitest";
import { render } from "vitest-browser-react";
import { Breadcrumb } from "./breadcrumb";

const ITEMS = [
  { label: "홈", href: "/" },
  { label: "프로젝트", href: "/projects" },
  { label: "분기 보고서" },
];

describe("Breadcrumb", () => {
  it("디자인 시스템 마크업을 그리고 접근성 규칙 위반이 없다", async () => {
    const { container } = await render(
      <main>
        <Breadcrumb items={ITEMS} size="l" />
      </main>,
    );
    const nav = container.querySelector<HTMLElement>(".hkui-breadcrumb")!;
    expect(nav.localName).toBe("nav");
    expect(nav.getAttribute("aria-label")).toBe("경로");
    expect(nav.dataset.size).toBe("l");
    const items = nav.querySelectorAll(":scope > ol > li");
    expect(items).toHaveLength(3);
    expect(items[0].querySelector("a")!.getAttribute("href")).toBe("/");
    const current = nav.querySelectorAll("[aria-current]");
    expect(current).toHaveLength(1);
    expect(current[0].localName).toBe("span");
    expect(current[0].getAttribute("aria-current")).toBe("page");
    const result = await axe.run(container);
    expect(result.violations.map((violation) => violation.id)).toEqual([]);
  });

  it("현재 페이지로 정한 항목을 따르고 이름을 바꿀 수 있다", async () => {
    const { container } = await render(
      <Breadcrumb
        label="문서 경로"
        items={[
          { label: "홈", href: "/" },
          { label: "문서", href: "/docs", current: true },
          { label: "초안", href: "/docs/draft" },
        ]}
      />,
    );
    const nav = container.querySelector("nav")!;
    expect(nav.getAttribute("aria-label")).toBe("문서 경로");
    expect(nav.querySelector("[aria-current]")!.textContent).toBe("문서");
  });

  it("children의 li는 그대로, 다른 요소는 li로 감싼다", async () => {
    const { container } = await render(
      <Breadcrumb>
        <li>
          <a href="/">홈</a>
        </li>
        <span aria-current="page">설정</span>
      </Breadcrumb>,
    );
    const items = container.querySelectorAll("ol > li");
    expect(items).toHaveLength(2);
    expect(items[1].firstElementChild!.getAttribute("aria-current")).toBe("page");
  });
});
