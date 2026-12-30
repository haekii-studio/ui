import "@haekii-studio/ui/styles.css";
import axe from "axe-core";
import type { AnchorHTMLAttributes } from "react";
import { describe, expect, it } from "vitest";
import { render } from "vitest-browser-react";
import {
  SidebarNavigation,
  SidebarNavigationGroup,
  SidebarNavigationItem,
  type SidebarNavigationGroupData,
} from "./sidebar-navigation";

const Icon = () => (
  <svg viewBox="0 0 16 16">
    <circle cx="8" cy="8" r="6" fill="none" stroke="currentColor" />
  </svg>
);

const GROUPS: SidebarNavigationGroupData[] = [
  {
    label: "업무",
    items: [
      { label: "개요", href: "/overview", icon: <Icon />, end: <kbd>⌘K</kbd> },
      { label: "일정", href: "/schedule", icon: <Icon />, current: true, badge: "3" },
      { label: "보관함", href: "/archive", icon: <Icon />, disabled: true },
    ],
  },
  {
    label: "프로젝트",
    collapsible: true,
    items: [
      {
        label: "디자인 시스템",
        href: "/projects/design-system",
        icon: <Icon />,
        items: [{ label: "컴포넌트", href: "/projects/design-system/components" }],
      },
    ],
  },
];

const violations = async (container: HTMLElement) =>
  (await axe.run(container)).violations.map((violation) => violation.id);

describe("SidebarNavigation", () => {
  it("디자인 시스템 마크업을 그리고 접근성 규칙 위반이 없다", async () => {
    const { container } = await render(
      <main>
        <SidebarNavigation
          size="l"
          depth="raised"
          groups={GROUPS}
          header="작업 공간"
          footer={
            <ul className="hkui-sidebar-navigation-list">
              <SidebarNavigationItem href="/settings" icon={<Icon />}>
                팀 설정
              </SidebarNavigationItem>
            </ul>
          }
        />
      </main>,
    );
    const nav = container.querySelector<HTMLElement>(".hkui-sidebar-navigation")!;
    expect(nav.localName).toBe("nav");
    expect(nav.getAttribute("aria-label")).toBe("주 메뉴");
    expect(nav.dataset.size).toBe("l");
    expect(nav.dataset.depth).toBe("raised");
    expect(nav.hasAttribute("data-collapsed")).toBe(false);
    expect([...nav.children].map((child) => child.className)).toEqual([
      "hkui-sidebar-navigation-header",
      "hkui-sidebar-navigation-body",
      "hkui-sidebar-navigation-footer",
    ]);
    // 제목 있는 묶음은 제목으로 이름을 잇고, 접는 묶음은 details로 그린다.
    const [section, details] = nav.querySelectorAll<HTMLElement>(".hkui-sidebar-navigation-group");
    expect(section.localName).toBe("section");
    const heading = section.querySelector("h2")!;
    expect(section.getAttribute("aria-labelledby")).toBe(heading.id);
    expect(details.localName).toBe("details");
    expect((details as HTMLDetailsElement).open).toBe(true);
    expect(details.querySelector("summary")!.className).toBe("hkui-sidebar-navigation-heading");

    const current = nav.querySelectorAll("[aria-current]");
    expect(current).toHaveLength(1);
    expect(current[0].getAttribute("aria-current")).toBe("page");
    expect(current[0].querySelector(".hkui-sidebar-navigation-badge")!.textContent).toBe("3");
    expect(
      getComputedStyle(current[0].querySelector<HTMLElement>(".hkui-sidebar-navigation-badge")!)
        .display,
    ).toBe("flex");
    const end = nav.querySelector<HTMLElement>(".hkui-sidebar-navigation-end")!;
    expect(end.textContent).toBe("⌘K");
    expect(getComputedStyle(end).backgroundColor).toBe("rgba(0, 0, 0, 0)");
    expect(getComputedStyle(current[0]).fontWeight).toBe("600");

    const disabled = nav.querySelector<HTMLElement>('[aria-disabled="true"]')!;
    expect(disabled.hasAttribute("href")).toBe(false);
    expect(disabled.getAttribute("role")).toBe("link");
    expect(getComputedStyle(disabled).cursor).toBe("not-allowed");

    const nested = nav.querySelector(
      ".hkui-sidebar-navigation-list .hkui-sidebar-navigation-list",
    )!;
    expect(nested.querySelector("a")!.getAttribute("href")).toBe(
      "/projects/design-system/components",
    );
    expect(await violations(container)).toEqual([]);
  });

  it("접는 묶음은 제목을 눌러 접고 펼친다", async () => {
    const { container } = await render(<SidebarNavigation groups={GROUPS} />);
    const details = container.querySelector("details")!;
    details.querySelector("summary")!.click();
    expect(details.open).toBe(false);
  });

  it("접힌 레일은 이름을 화면에서만 숨기고 접근성 규칙 위반이 없다", async () => {
    const { container } = await render(
      <main>
        <SidebarNavigation collapsed label="작업 메뉴" groups={GROUPS} />
      </main>,
    );
    const nav = container.querySelector<HTMLElement>("nav")!;
    expect(nav.getAttribute("aria-label")).toBe("작업 메뉴");
    expect(nav.hasAttribute("data-collapsed")).toBe(true);
    const label = nav.querySelector<HTMLElement>(".hkui-sidebar-navigation-label")!;
    expect(getComputedStyle(label).position).toBe("absolute");
    expect(label.getBoundingClientRect().width).toBeLessThanOrEqual(1);
    const end = nav.querySelector<HTMLElement>(".hkui-sidebar-navigation-end")!;
    expect(getComputedStyle(end).position).toBe("absolute");
    expect(end.getBoundingClientRect().width).toBeLessThanOrEqual(1);
    expect(getComputedStyle(nav.querySelector("h2")!).display).toBe("none");
    expect(await violations(container)).toEqual([]);
  });

  it("children으로 묶음과 항목을 조합하고 라우터 링크로 그릴 수 있다", async () => {
    const RouterLink = ({
      to,
      ...props
    }: { to: string } & AnchorHTMLAttributes<HTMLAnchorElement>) => (
      <a {...props} href={to} data-router="" />
    );
    const { container } = await render(
      <main>
        <SidebarNavigation size="s">
          <SidebarNavigationGroup>
            <SidebarNavigationItem render={<RouterLink to="/schedule" />} current>
              일정
            </SidebarNavigationItem>
            <SidebarNavigationItem disabled>새로 고침</SidebarNavigationItem>
          </SidebarNavigationGroup>
        </SidebarNavigation>
      </main>,
    );
    const group = container.querySelector(".hkui-sidebar-navigation-group")!;
    expect(group.localName).toBe("div");
    const link = group.querySelector<HTMLAnchorElement>("a[data-router]")!;
    expect(link.className).toBe("hkui-sidebar-navigation-item");
    expect(link.getAttribute("href")).toBe("/schedule");
    expect(link.getAttribute("aria-current")).toBe("page");
    const button = group.querySelector("button")!;
    expect(button.className).toBe("hkui-sidebar-navigation-item");
    expect(button.disabled).toBe(true);
    expect(button.type).toBe("button");
    expect(await violations(container)).toEqual([]);
  });

  it("기본 m 크기 항목 높이가 2rem(32px)이다", async () => {
    const { container } = await render(<SidebarNavigation groups={GROUPS} />);
    const item = container.querySelector<HTMLElement>(".hkui-sidebar-navigation-item")!;
    const rem = parseFloat(getComputedStyle(document.documentElement).fontSize);
    expect(item.getBoundingClientRect().height).toBeCloseTo(2 * rem, 1);
  });
});
