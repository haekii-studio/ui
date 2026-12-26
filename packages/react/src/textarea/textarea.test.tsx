import "@haekii-studio/ui/styles.css";
import axe from "axe-core";
import { createRef } from "react";
import { describe, expect, it, vi } from "vitest";
import { userEvent } from "vitest/browser";
import { render } from "vitest-browser-react";
import { Textarea } from "./textarea";

describe("Textarea", () => {
  it("진짜 textarea에 디자인 시스템 클래스와 data 속성을 단다", async () => {
    const ref = createRef<HTMLTextAreaElement>();
    const { container } = await render(
      <Textarea
        ref={ref}
        size="s"
        variant="filled"
        resize="auto"
        depth="raised"
        invalid
        aria-label="설명"
        defaultValue="이번 분기 목표"
      />,
    );
    const textarea = container.querySelector("textarea")!;
    expect(ref.current).toBe(textarea);
    expect(textarea.className).toBe("hkui-textarea");
    expect(textarea.dataset.size).toBe("s");
    expect(textarea.dataset.variant).toBe("filled");
    expect(textarea.dataset.resize).toBe("auto");
    expect(textarea.dataset.depth).toBe("raised");
    expect(textarea.getAttribute("aria-invalid")).toBe("true");
    expect(textarea.value).toBe("이번 분기 목표");
    expect(getComputedStyle(textarea).resize).toBe("none");
  });

  it("여러 줄을 입력하면 값이 바뀌고 알린다", async () => {
    const onChange = vi.fn();
    const { container } = await render(<Textarea aria-label="회의 메모" onChange={onChange} />);
    const textarea = container.querySelector("textarea")!;
    await userEvent.type(textarea, "안건{Enter}결정");
    expect(textarea.value).toBe("안건\n결정");
    expect(onChange).toHaveBeenCalled();
    expect(textarea.hasAttribute("aria-invalid")).toBe(false);
    expect((await axe.run(container)).violations).toEqual([]);
  });

  it("plain 스타일은 배경 없이 투명하게 그려진다", async () => {
    const { container } = await render(<Textarea variant="plain" aria-label="본문" />);
    const textarea = container.querySelector("textarea")!;
    expect(textarea.dataset.variant).toBe("plain");
    expect(getComputedStyle(textarea).backgroundColor).toBe("rgba(0, 0, 0, 0)");
    expect((await axe.run(container)).violations).toEqual([]);
  });
});
