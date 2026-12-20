import { afterEach, describe, expect, it } from "vitest";
import "../cdn";
import { axeViolations, mount } from "../shared/test-utils";

afterEach(() => {
  document.body.replaceChildren();
});

const MARKUP = `<hkui-button popovertarget="view-options">보기</hkui-button>
<hkui-popover id="view-options" label="보기 옵션"><p>내용</p></hkui-popover>`;

describe("hkui-popover", () => {
  it("태그 자신이 popover 면이 되고 내용을 그대로 둔다", async () => {
    await mount(MARKUP);
    const popover = document.getElementById("view-options")!;
    expect(popover.localName).toBe("hkui-popover");
    expect(popover.classList.contains("hkui-popover")).toBe(true);
    expect(popover.getAttribute("popover")).toBe("auto");
    expect(popover.getAttribute("aria-label")).toBe("보기 옵션");
    expect(popover.querySelector("p")!.textContent).toBe("내용");
  });

  it("배치 방향과 재질을 호스트의 data 속성으로 옮기고, 비우면 지운다", async () => {
    await mount(MARKUP);
    const popover = document.getElementById("view-options") as HTMLElement & {
      updateComplete: Promise<boolean>;
    };
    const defaultArea = getComputedStyle(popover).positionArea;
    popover.setAttribute("placement", "top");
    popover.setAttribute("material", "glass");
    await popover.updateComplete;
    expect(popover.dataset.placement).toBe("top");
    expect(popover.dataset.material).toBe("glass");
    expect(getComputedStyle(popover).positionArea).not.toBe(defaultArea);
    popover.removeAttribute("placement");
    popover.removeAttribute("material");
    await popover.updateComplete;
    expect(popover.hasAttribute("data-placement")).toBe(false);
    expect(popover.hasAttribute("data-material")).toBe(false);
    expect(getComputedStyle(popover).positionArea).toBe(defaultArea);
  });

  it("hkui-button의 popovertarget으로 열고 닫힌다", async () => {
    await mount(MARKUP);
    const popover = document.getElementById("view-options")!;
    const button = document.querySelector("hkui-button button") as HTMLButtonElement;
    button.click();
    expect(popover.matches(":popover-open")).toBe(true);
    button.click();
    expect(popover.matches(":popover-open")).toBe(false);
  });

  it("열려 있을 때 안쪽 스크롤은 유지하고 바깥 스크롤이 일어나면 닫힌다", async () => {
    await mount(MARKUP);
    const popover = document.getElementById("view-options")!;
    const outside = document.createElement("div");
    document.body.append(outside);
    popover.showPopover();
    expect(popover.matches(":popover-open")).toBe(true);
    // 열린 직후 포커스 자동 스크롤 유예(120ms)가 지난 뒤 검사한다.
    await new Promise((resolve) => setTimeout(resolve, 150));
    popover.dispatchEvent(new Event("scroll"));
    expect(popover.matches(":popover-open")).toBe(true);
    outside.dispatchEvent(new Event("scroll"));
    expect(popover.matches(":popover-open")).toBe(false);
  });

  it("열린 상태에서 접근성 규칙 위반이 없다", async () => {
    await mount(MARKUP);
    const popover = document.getElementById("view-options")!;
    popover.showPopover();
    // 열리는 애니메이션이 끝난 뒤 검사한다. 도중에는 글자가 반쯤 투명해 대비 검사에 걸린다(느린 CI에서 드러남).
    await Promise.all(popover.getAnimations().map((animation) => animation.finished));
    expect(await axeViolations()).toEqual([]);
  });
});
