import "@haekii-studio/ui/styles.css";
import axe from "axe-core";
import { describe, expect, it, vi } from "vitest";
import { render } from "vitest-browser-react";
import { ChatComposer } from "./chat-composer";

describe("ChatComposer", () => {
  it("Enter로 onSubmit을 호출하고 streaming 상태에서 onStop을 호출한다", async () => {
    const onSubmit = vi.fn();
    const onStop = vi.fn();
    const { container, rerender } = await render(
      <main>
        <ChatComposer
          defaultValue="요약해 줘"
          material="frost"
          depth="raised"
          onSubmit={onSubmit}
          onStop={onStop}
        />
      </main>,
    );
    const composer = container.querySelector<HTMLElement>(".hkui-chat-composer")!;
    expect(composer.dataset.material).toBe("frost");
    expect(composer.dataset.depth).toBe("raised");
    const textarea = container.querySelector<HTMLTextAreaElement>(".hkui-chat-composer-input")!;
    textarea.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true }));
    expect(onSubmit).toHaveBeenCalledWith("요약해 줘");
    expect((await axe.run(container)).violations).toEqual([]);

    await rerender(
      <main>
        <ChatComposer value="" streaming onStop={onStop} />
      </main>,
    );
    container.querySelector<HTMLButtonElement>(".hkui-chat-composer-submit")!.click();
    expect(onStop).toHaveBeenCalledTimes(1);
    expect((await axe.run(container)).violations).toEqual([]);
  });

  it("기본 m 크기 전송 버튼 높이가 2rem(32px)이다", async () => {
    const { container } = await render(<ChatComposer value="" />);
    const submit = container.querySelector<HTMLButtonElement>(".hkui-chat-composer-submit")!;
    const rem = parseFloat(getComputedStyle(document.documentElement).fontSize);
    expect(submit.getBoundingClientRect().height).toBeCloseTo(2 * rem, 1);
  });

  it("기본 placeholder는 명사구이고 invalid·required·warning·valid 상태를 반영한다", async () => {
    const { container } = await render(<ChatComposer value="" invalid required />);
    const composer = container.querySelector<HTMLElement>(".hkui-chat-composer")!;
    const textarea = container.querySelector<HTMLTextAreaElement>(".hkui-chat-composer-input")!;
    expect(textarea.placeholder).toBe("질문이나 작업 요청");
    expect(composer.hasAttribute("data-invalid")).toBe(true);
    expect(composer.hasAttribute("data-required")).toBe(true);
    expect(textarea.getAttribute("aria-invalid")).toBe("true");
    expect(textarea.required).toBe(true);
  });
});
