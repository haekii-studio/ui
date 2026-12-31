import "@haekii-studio/ui/styles.css";
import axe from "axe-core";
import { describe, expect, it, vi } from "vitest";
import { userEvent } from "vitest/browser";
import { render } from "vitest-browser-react";
import { TextField } from "./text-field";

describe("TextField", () => {
  it("진짜 input에 디자인 시스템 클래스와 data 속성을 단다", async () => {
    const { container } = await render(
      <TextField
        size="s"
        variant="filled"
        depth="raised"
        invalid
        aria-label="제목"
        defaultValue="주간 회의"
      />,
    );
    const input = container.querySelector("input")!;
    expect(input.className).toBe("hkui-text-field");
    expect(input.dataset.size).toBe("s");
    expect(input.dataset.variant).toBe("filled");
    expect(input.dataset.depth).toBe("raised");
    expect(input.getAttribute("aria-invalid")).toBe("true");
    expect(input.value).toBe("주간 회의");
  });

  it("입력하면 값이 바뀌고 알린다", async () => {
    const onChange = vi.fn();
    const { container } = await render(<TextField aria-label="제목" onChange={onChange} />);
    const input = container.querySelector("input")!;
    await userEvent.type(input, "회의");
    expect(input.value).toBe("회의");
    expect(onChange).toHaveBeenCalled();
    expect((await axe.run(container)).violations).toEqual([]);
  });

  it("start·end를 주면 감싼 칸에 앞뒤 요소를 두고, 안쪽 input은 남은 폭을 채운다", async () => {
    const { container } = await render(
      <TextField
        size="l"
        variant="filled"
        depth="raised"
        className="search"
        aria-label="검색"
        defaultValue="회의록"
        start={<svg viewBox="0 0 24 24" aria-hidden="true" />}
        end={
          <button type="button" aria-label="지우기">
            ×
          </button>
        }
      />,
    );
    const control = container.querySelector<HTMLElement>(".hkui-text-field-control")!;
    expect(control.className).toBe("hkui-text-field-control search");
    expect(control.dataset.size).toBe("l");
    expect(control.dataset.variant).toBe("filled");
    expect(control.dataset.depth).toBe("raised");
    expect(getComputedStyle(control).display).toBe("flex");
    const [start, input, end] = [...control.children] as HTMLElement[];
    expect(start.getAttribute("slot")).toBe("start");
    expect(input.className).toBe("hkui-text-field");
    expect(input.hasAttribute("data-size")).toBe(false);
    expect(input.hasAttribute("data-depth")).toBe(false);
    expect((input as HTMLInputElement).value).toBe("회의록");
    expect(getComputedStyle(input).borderStyle).toBe("none");
    expect(end.getAttribute("slot")).toBe("end");
    expect(end.getBoundingClientRect().bottom).toBeLessThanOrEqual(
      control.getBoundingClientRect().bottom,
    );
    expect((await axe.run(container)).violations).toEqual([]);
  });

  it("앞뒤 요소가 없으면 감싼 칸 없이 input 하나만 그린다", async () => {
    const { container } = await render(<TextField aria-label="제목" />);
    expect(container.querySelector(".hkui-text-field-control")).toBeNull();
    expect(container.firstElementChild!.localName).toBe("input");
  });

  it("plain 스타일은 테두리와 배경을 투명하게 두고 접근성 위반이 없다", async () => {
    const { container } = await render(<TextField variant="plain" aria-label="문서 제목" />);
    const input = container.querySelector("input")!;
    expect(input.dataset.variant).toBe("plain");
    expect(getComputedStyle(input).backgroundColor).toBe("rgba(0, 0, 0, 0)");
    expect((await axe.run(container)).violations).toEqual([]);
  });

  it("비-iOS 터치(data-hkui-pointer=coarse)에서 높이는 1.3125배, 글자는 1.125배로 커지고 16px로 강제되지 않는다", async () => {
    const { container } = await render(
      <div data-hkui-pointer="coarse">
        <TextField size="m" aria-label="기본 입력" defaultValue="값" />
        <TextField size="s" aria-label="작은 입력" defaultValue="값" />
      </div>,
    );
    const [medium, small] = [...container.querySelectorAll("input")];
    const rem = parseFloat(getComputedStyle(document.documentElement).fontSize);
    expect(parseFloat(getComputedStyle(medium).fontSize)).toBeCloseTo(0.8125 * 1.125 * rem, 1);
    expect(parseFloat(getComputedStyle(small).fontSize)).toBeCloseTo(0.75 * 1.125 * rem, 1);
    expect(medium.getBoundingClientRect().height).toBeCloseTo(2 * 1.3125 * rem, 1);
  });
});
