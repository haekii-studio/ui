import "@haekii-studio/ui/styles.css";
import axe from "axe-core";
import type { CSSProperties } from "react";
import { describe, expect, it, vi } from "vitest";
import { userEvent } from "vitest/browser";
import { render } from "vitest-browser-react";
import { SegmentedControl } from "./segmented-control";

const OPTIONS = [
  { value: "list", label: "목록" },
  { value: "card", label: "카드" },
  { value: "table", label: "표", disabled: true },
];

describe("SegmentedControl", () => {
  it("라디오 묶음을 그리고 첫 선택지를 고른다", async () => {
    const { container } = await render(
      <SegmentedControl options={OPTIONS} label="보기" size="s" depth="raised" />,
    );
    const group = container.querySelector<HTMLElement>(".hkui-segmented-control")!;
    expect(group.getAttribute("role")).toBe("radiogroup");
    expect(group.getAttribute("aria-label")).toBe("보기");
    expect(group.dataset.size).toBe("s");
    expect(group.dataset.depth).toBe("raised");
    const radios = [...container.querySelectorAll<HTMLInputElement>("input[type=radio]")];
    expect(radios.map((radio) => radio.checked)).toEqual([true, false, false]);
    expect(radios[2].disabled).toBe(true);
  });

  it("칸을 누르면 고른 값이 바뀌고 알린다", async () => {
    const onValueChange = vi.fn();
    const { container } = await render(
      <SegmentedControl options={OPTIONS} label="보기" onValueChange={onValueChange} />,
    );
    await userEvent.click(container.querySelectorAll("label")[1]);
    expect(onValueChange).toHaveBeenCalledWith("card");
    expect(container.querySelectorAll<HTMLInputElement>("input")[1].checked).toBe(true);
  });

  it("fit=content를 주면 data-fit=content와 max-content 열 폭·내용 폭이 적용된다", async () => {
    const { container } = await render(
      <div style={{ width: "360px" }}>
        <SegmentedControl options={OPTIONS} label="보기" fit="content" />
      </div>,
    );
    const group = container.querySelector<HTMLElement>(".hkui-segmented-control")!;
    expect(group.dataset.fit).toBe("content");
    expect(getComputedStyle(group).gridAutoColumns).toBe("max-content");
    expect(group.getBoundingClientRect().width).toBeLessThan(300);
  });

  it("트랙과 내부 칸이 오차 0px 동심 곡률을 갖는다", async () => {
    const { container } = await render(<SegmentedControl options={OPTIONS} label="보기" />);
    const group = container.querySelector<HTMLElement>(".hkui-segmented-control")!;
    const label = group.querySelector("label")!;
    expect(getComputedStyle(group).borderTopLeftRadius).toBe("10px");
    expect(getComputedStyle(label).borderTopLeftRadius).toBe("6px");
  });

  it("접근성 규칙을 어기지 않는다", async () => {
    const { container } = await render(<SegmentedControl options={OPTIONS} label="보기" />);
    expect((await axe.run(container)).violations).toEqual([]);
  });

  it("coarse 포인터에서도 같은 크기 버튼과 전체 높이가 일치한다", async () => {
    document.documentElement.setAttribute("data-hkui-pointer", "coarse");
    try {
      const { container } = await render(
        <SegmentedControl options={OPTIONS} label="보기" size="m" />,
      );
      const group = container.querySelector<HTMLElement>(".hkui-segmented-control")!;
      expect(Math.round(group.getBoundingClientRect().height * 10) / 10).toBe(42);
    } finally {
      document.documentElement.removeAttribute("data-hkui-pointer");
    }
  });

  it("icon이 있는 선택지는 꾸밈 아이콘 슬롯을 그리고 접근성 규칙을 통과한다", async () => {
    const iconOptions = [
      { value: "month", label: "월", icon: <svg viewBox="0 0 16 16" data-testid="ic-month" /> },
      { value: "list", label: "목록", icon: <svg viewBox="0 0 16 16" data-testid="ic-list" /> },
    ];
    const { container } = await render(
      <SegmentedControl options={iconOptions} label="캘린더 보기" />,
    );
    const icons = [...container.querySelectorAll<HTMLElement>(".hkui-segmented-control-icon")];
    expect(icons).toHaveLength(2);
    expect(icons.every((el) => el.getAttribute("aria-hidden") === "true")).toBe(true);
    expect(container.querySelectorAll("label svg")).toHaveLength(2);
    expect((await axe.run(container)).violations).toEqual([]);
  });

  it("여백 배수가 달라도 기본 m 전체 높이가 2rem(32px)로 고정된다", async () => {
    const { container } = await render(
      <div data-hkui-theme="neutral" style={{ "--hkui-thm-scale-space": "1.5" } as CSSProperties}>
        <SegmentedControl options={OPTIONS} label="보기" />
      </div>,
    );
    const group = container.querySelector<HTMLElement>(".hkui-segmented-control")!;
    const rem = parseFloat(getComputedStyle(document.documentElement).fontSize);
    expect(group.getBoundingClientRect().height).toBeCloseTo(2 * rem, 1);
  });
});
