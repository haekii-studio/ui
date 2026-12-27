import "@haekii-studio/ui/styles.css";
import axe from "axe-core";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";
import { userEvent } from "vitest/browser";
import { render } from "vitest-browser-react";
import { Tabs, TabsList, TabsPanel, TabsTab, type TabItem } from "./tabs";

const ITEMS: TabItem[] = [
  { value: "overview", label: "개요", content: "프로젝트 목표와 일정을 확인합니다." },
  { value: "activity", label: "활동", content: "최근 변경 기록을 시간순으로 봅니다." },
  { value: "files", label: "파일", disabled: true, content: "첨부한 파일을 모아 봅니다." },
  { value: "settings", label: "설정", content: "알림과 공개 범위를 정합니다." },
];

const tabsOf = (container: HTMLElement) => [
  ...container.querySelectorAll<HTMLButtonElement>(".hkui-tabs-tab"),
];
const selected = (container: HTMLElement) =>
  tabsOf(container).find((tab) => tab.getAttribute("aria-selected") === "true")?.textContent;

describe("Tabs", () => {
  it("탭 목록과 패널을 그리고 서로 잇는다", async () => {
    const { container } = await render(
      <Tabs items={ITEMS} label="문서 보기" size="s" depth="raised" />,
    );
    const root = container.querySelector<HTMLElement>(".hkui-tabs")!;
    const list = container.querySelector<HTMLElement>(".hkui-tabs-list")!;
    expect(root.dataset.size).toBe("s");
    expect(root.dataset.depth).toBe("raised");
    expect(list.getAttribute("role")).toBe("tablist");
    expect(list.getAttribute("aria-label")).toBe("문서 보기");
    const tabs = tabsOf(container);
    expect(tabs.map((tab) => tab.getAttribute("role"))).toEqual(["tab", "tab", "tab", "tab"]);
    expect(tabs.map((tab) => tab.getAttribute("aria-selected"))).toEqual([
      "true",
      "false",
      "false",
      "false",
    ]);
    expect(tabs[0].tabIndex).toBe(0);
    expect(tabs[1].tabIndex).toBe(-1);
    const panel = container.querySelector<HTMLElement>(".hkui-tabs-panel:not([hidden])")!;
    expect(panel.getAttribute("role")).toBe("tabpanel");
    expect(panel.textContent).toBe("프로젝트 목표와 일정을 확인합니다.");
    expect(tabs[0].getAttribute("aria-controls")).toBe(panel.id);
    expect(panel.getAttribute("aria-labelledby")).toBe(tabs[0].id);
  });

  it("탭을 누르면 패널이 바뀌고 고른 값을 알린다", async () => {
    const onValueChange = vi.fn();
    const { container } = await render(
      <Tabs items={ITEMS} label="문서 보기" onValueChange={onValueChange} />,
    );
    await userEvent.click(tabsOf(container)[1]);
    expect(onValueChange).toHaveBeenCalledTimes(1);
    expect(onValueChange).toHaveBeenCalledWith("activity");
    await expect.poll(() => selected(container)).toBe("활동");
    await expect
      .poll(() => container.querySelector(".hkui-tabs-panel:not([hidden])")?.textContent)
      .toBe("최근 변경 기록을 시간순으로 봅니다.");
  });

  it("방향키·Home·End로 옮기며 고르고 비활성 탭은 건너뛴다", async () => {
    const { container } = await render(<Tabs items={ITEMS} label="문서 보기" />);
    const tabs = tabsOf(container);
    tabs[0].focus();
    await userEvent.keyboard("{ArrowRight}");
    await expect.poll(() => selected(container)).toBe("활동");
    await expect.poll(() => document.activeElement).toBe(tabs[1]);
    await userEvent.keyboard("{ArrowRight}");
    await expect.poll(() => selected(container)).toBe("설정");
    await expect.poll(() => document.activeElement).toBe(tabs[3]);
    await userEvent.keyboard("{ArrowRight}");
    await expect.poll(() => selected(container)).toBe("개요");
    await userEvent.keyboard("{ArrowLeft}");
    await expect.poll(() => selected(container)).toBe("설정");
    await userEvent.keyboard("{Home}");
    await expect.poll(() => selected(container)).toBe("개요");
    await userEvent.keyboard("{End}");
    await expect.poll(() => selected(container)).toBe("설정");
    await userEvent.keyboard("{ArrowUp}");
    await expect.poll(() => selected(container)).toBe("설정");
  });

  it("세로 목록은 위아래 방향키로 옮긴다", async () => {
    const { container } = await render(
      <Tabs items={ITEMS} label="문서 보기" orientation="vertical" />,
    );
    const list = container.querySelector<HTMLElement>(".hkui-tabs-list")!;
    expect(container.querySelector<HTMLElement>(".hkui-tabs")!.dataset.orientation).toBe(
      "vertical",
    );
    expect(list.getAttribute("aria-orientation")).toBe("vertical");
    tabsOf(container)[0].focus();
    await userEvent.keyboard("{ArrowDown}");
    await expect.poll(() => selected(container)).toBe("활동");
    await userEvent.keyboard("{ArrowUp}");
    await expect.poll(() => selected(container)).toBe("개요");
    await userEvent.keyboard("{ArrowRight}");
    await expect.poll(() => selected(container)).toBe("개요");
  });

  it("value를 주면 바깥 상태를 따른다", async () => {
    function Controlled() {
      const [value, setValue] = useState("settings");
      return (
        <>
          <Tabs items={ITEMS} label="문서 보기" value={value} onValueChange={setValue} />
          <output>{value}</output>
        </>
      );
    }
    const { container } = await render(<Controlled />);
    await expect.poll(() => selected(container)).toBe("설정");
    await userEvent.click(tabsOf(container)[0]);
    await expect.poll(() => container.querySelector("output")!.textContent).toBe("overview");
    await expect.poll(() => selected(container)).toBe("개요");
  });

  it("content가 없으면 탭 목록만 그리고 패널을 가리키지 않는다", async () => {
    const { container } = await render(
      <Tabs
        variant="filled"
        label="기간"
        defaultValue="week"
        items={[
          { value: "day", label: "일간" },
          { value: "week", label: "주간" },
          { value: "month", label: "월간" },
        ]}
      />,
    );
    expect(container.querySelector<HTMLElement>(".hkui-tabs")!.dataset.variant).toBe("filled");
    expect(container.querySelector(".hkui-tabs-panel")).toBeNull();
    await expect.poll(() => selected(container)).toBe("주간");
    expect(tabsOf(container).some((tab) => tab.hasAttribute("aria-controls"))).toBe(false);
    const list = container.querySelector<HTMLElement>(".hkui-tabs-list")!;
    const listStyle = getComputedStyle(list);
    const tabStyle = getComputedStyle(tabsOf(container)[0]);
    expect(listStyle.boxShadow).toBe("none");
    expect(listStyle.backgroundColor).toBe("rgba(0, 0, 0, 0)");
    expect(listStyle.paddingTop).toBe("0px");
    expect(tabStyle.borderTopLeftRadius).toBe("8px");
    const rem = parseFloat(getComputedStyle(document.documentElement).fontSize);
    expect(list.getBoundingClientRect().height).toBeCloseTo(2 * rem, 1);
    expect((await axe.run(container)).violations).toEqual([]);
  });

  it("조합 부품으로 직접 그릴 수 있다", async () => {
    const { container } = await render(
      <Tabs label="문서 보기" defaultValue="b">
        <TabsList>
          <TabsTab value="a">첫째</TabsTab>
          <TabsTab value="b">둘째</TabsTab>
        </TabsList>
        <TabsPanel value="a">첫째 내용</TabsPanel>
        <TabsPanel value="b">둘째 내용</TabsPanel>
      </Tabs>,
    );
    expect(container.querySelector(".hkui-tabs-list")!.getAttribute("aria-label")).toBe(
      "문서 보기",
    );
    await expect.poll(() => selected(container)).toBe("둘째");
    expect(container.querySelector(".hkui-tabs-panel:not([hidden])")!.textContent).toBe(
      "둘째 내용",
    );
  });

  it("접근성 규칙을 어기지 않는다", async () => {
    const { container } = await render(<Tabs items={ITEMS} label="문서 보기" />);
    expect((await axe.run(container)).violations).toEqual([]);
  });
});
