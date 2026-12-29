import "@haekii-studio/ui/styles.css";
import axe from "axe-core";
import { describe, expect, it } from "vitest";
import { userEvent } from "vitest/browser";
import { render } from "vitest-browser-react";
import { Button } from "../button/button";
import { Popover } from "./popover";

describe("Popover", () => {
  it("배치 방향·재질·입체감을 data 속성으로 단다", async () => {
    const { container } = await render(
      <Popover id="options" label="보기 옵션" placement="top" material="frost" depth="raised">
        내용
      </Popover>,
    );
    const panel = container.querySelector<HTMLElement>(".hkui-popover")!;
    expect(panel.dataset.placement).toBe("top");
    expect(panel.dataset.material).toBe("frost");
    expect(panel.dataset.depth).toBe("raised");
  });

  it("여는 버튼이 popover 면을 열고 Esc로 닫는다", async () => {
    const { container } = await render(
      <>
        <Button popoverTarget="options">보기</Button>
        <Popover id="options" label="보기 옵션">
          내용
        </Popover>
      </>,
    );
    const panel = container.querySelector<HTMLElement>(".hkui-popover")!;
    expect(panel.getAttribute("popover")).toBe("auto");
    expect(panel.getAttribute("aria-label")).toBe("보기 옵션");
    await userEvent.click(container.querySelector("button")!);
    expect(panel.matches(":popover-open")).toBe(true);
    expect(getComputedStyle(panel).backdropFilter).toBe("none");
    expect(getComputedStyle(panel, "::backdrop").backdropFilter).toBe("none");
    // 열리는 애니메이션이 끝난 뒤 검사한다. 도중에는 글자가 반쯤 투명해 대비 검사에 걸린다(느린 CI에서 드러남).
    await Promise.all(panel.getAnimations().map((animation) => animation.finished));
    expect((await axe.run(container)).violations).toEqual([]);
    await userEvent.keyboard("{Escape}");
    expect(panel.matches(":popover-open")).toBe(false);
  });
});
