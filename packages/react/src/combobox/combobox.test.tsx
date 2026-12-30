import "@haekii-studio/ui/styles.css";
import axe from "axe-core";
import { describe, expect, it, vi } from "vitest";
import { userEvent } from "vitest/browser";
import { render } from "vitest-browser-react";
import { Combobox } from "./combobox";

const OPTIONS = [
  { value: "kim", label: "김하늘" },
  { value: "lee", label: "이바다" },
  { value: "park", label: "박구름" },
  { value: "choi", label: "최노을", disabled: true },
];

const settle = () => new Promise((resolve) => setTimeout(resolve, 50));

describe("Combobox", () => {
  it("디자인 시스템 마크업과 이름을 갖는다", async () => {
    const { container } = await render(
      <Combobox
        options={OPTIONS}
        label="담당자"
        placeholder="이름으로 찾기"
        size="s"
        material="frost"
        depth="raised"
      />,
    );
    const root = container.querySelector<HTMLElement>(".hkui-combobox")!;
    const content = container.querySelector<HTMLElement>(".hkui-combobox-content")!;
    const input = container.querySelector<HTMLInputElement>(".hkui-combobox-input")!;
    expect(root.dataset.size).toBe("s");
    expect(root.dataset.depth).toBe("raised");
    expect(content.dataset.material).toBe("frost");
    expect(input.getAttribute("role")).toBe("combobox");
    expect(input.getAttribute("aria-label")).toBe("담당자");
    expect(container.querySelector(".hkui-combobox-trigger")!.getAttribute("data-state")).toBe(
      "closed",
    );
  });

  it("입력하면 목록이 좁혀지고, 고르면 값을 알리며 고른 항목을 checked로 표시한다", async () => {
    const onValueChange = vi.fn();
    const { container } = await render(
      <Combobox options={OPTIONS} label="담당자" onValueChange={onValueChange} />,
    );
    const input = container.querySelector<HTMLInputElement>(".hkui-combobox-input")!;
    await userEvent.click(input);
    await userEvent.keyboard("바다");
    await settle();
    const items = () => [...container.querySelectorAll<HTMLElement>(".hkui-combobox-item")];
    expect(items().map((item) => item.textContent)).toEqual(["이바다"]);
    expect(container.querySelector(".hkui-combobox-trigger")!.getAttribute("data-state")).toBe(
      "open",
    );
    await userEvent.click(items()[0]);
    expect(onValueChange).toHaveBeenCalledWith("lee");
    expect(input.value).toBe("이바다");
    await userEvent.click(container.querySelector(".hkui-combobox-trigger")!);
    await settle();
    const checked = items().find((item) => item.dataset.state === "checked");
    expect(checked?.textContent).toBe("이바다");
  });

  it("목록 안에 크기 변수를 물려받도록 뿌리 요소 안에 그린다", async () => {
    const { container } = await render(<Combobox options={OPTIONS} label="담당자" />);
    await userEvent.click(container.querySelector(".hkui-combobox-trigger")!);
    await settle();
    const content = container.querySelector(".hkui-combobox-content")!;
    expect(content.closest(".hkui-combobox")).not.toBeNull();
    expect((await axe.run(container)).violations).toEqual([]);
  });

  it("presentation='sheet'면 하단 시트 표식을 단다", async () => {
    const { container } = await render(
      <Combobox options={OPTIONS} label="담당자" presentation="sheet" />,
    );
    await userEvent.click(container.querySelector(".hkui-combobox-trigger")!);
    await settle();
    const positioner = container.querySelector<HTMLElement>(".hkui-combobox-positioner")!;
    expect(positioner.hasAttribute("data-sheet")).toBe(true);
    expect(positioner.hasAttribute("data-open")).toBe(true);
  });

  it("긴 항목도 가로로 넘치지 않게 감싸고 입력 칸은 말줄임 처리를 갖춘다", async () => {
    const longOption = {
      value: "long",
      label: "anthropic/claude-3-7-sonnet-20250219-extended-thinking-preview-ultra",
    };
    const { container } = await render(
      <div style={{ width: "220px" }}>
        <Combobox options={[longOption]} label="모델" presentation="sheet" />
      </div>,
    );
    const input = container.querySelector<HTMLInputElement>(".hkui-combobox-input")!;
    expect(getComputedStyle(input).textOverflow).toBe("ellipsis");
    await userEvent.click(container.querySelector(".hkui-combobox-trigger")!);
    await settle();
    const content = container.querySelector<HTMLElement>(".hkui-combobox-content")!;
    const item = container.querySelector<HTMLElement>(".hkui-combobox-item")!;
    expect(getComputedStyle(content).overflowX).toBe("hidden");
    expect(getComputedStyle(item).minWidth).toBe("0px");
    expect(getComputedStyle(item).overflowWrap).toBe("anywhere");
  });

  it("목록 항목의 기본 높이가 2rem(32px)이다", async () => {
    const { container } = await render(
      <Combobox options={OPTIONS} label="담당자" presentation="popover" />,
    );
    await userEvent.click(container.querySelector(".hkui-combobox-trigger")!);
    await settle();
    const item = container.querySelector<HTMLElement>(".hkui-combobox-item")!;
    const rem = parseFloat(getComputedStyle(document.documentElement).fontSize);
    expect(item.getBoundingClientRect().height).toBeCloseTo(2 * rem, 1);
  });
});
