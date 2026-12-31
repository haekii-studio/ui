import "@haekii-studio/ui/styles.css";
import { describe, expect, it, vi } from "vitest";
import { userEvent } from "vitest/browser";
import { render } from "vitest-browser-react";
import { BottomSheet } from "./bottom-sheet";

describe("BottomSheet", () => {
  it("모달 dialog로 열리고 Esc로 닫힌다", async () => {
    const { container } = await render(
      <BottomSheet id="share" material="frost" depth="raised" label="공유 방법">
        <button type="button">링크 복사</button>
      </BottomSheet>,
    );
    const dialog = container.querySelector("dialog")!;
    expect(dialog.className).toBe("hkui-bottom-sheet");
    expect(dialog.hasAttribute("data-size")).toBe(false);
    expect(dialog.dataset.material).toBe("frost");
    expect(dialog.dataset.depth).toBe("raised");
    expect(dialog.getAttribute("closedby")).toBe("any");
    dialog.showModal();
    expect(dialog.matches(":modal")).toBe(true);
    expect(getComputedStyle(dialog, "::backdrop").backdropFilter).toBe("none");
    await userEvent.keyboard("{Escape}");
    expect(dialog.open).toBe(false);
  });

  it("비모달은 백드롭으로 닫히지 않고 Esc로 닫힌다", async () => {
    const { container } = await render(
      <BottomSheet id="options" nonModal label="옵션">
        내용
      </BottomSheet>,
    );
    const dialog = container.querySelector("dialog")!;
    expect(dialog.getAttribute("closedby")).toBe("none");
    dialog.show();
    expect(dialog.open).toBe(true);
    expect(dialog.matches(":modal")).toBe(false);
    document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape" }));
    expect(dialog.open).toBe(false);
  });

  it("바깥(막)을 눌러 모달 시트를 닫고 내용은 본문 영역에 둔다", async () => {
    const { container } = await render(
      <BottomSheet id="options" backdrop="transparent" label="옵션">
        <p>내용</p>
      </BottomSheet>,
    );
    const dialog = container.querySelector("dialog")!;
    expect(dialog.dataset.backdrop).toBe("transparent");
    expect(dialog.querySelector(":scope > .hkui-bottom-sheet-body > p")).not.toBeNull();
    dialog.showModal();
    const point = { bubbles: true, clientX: 1, clientY: 1 };
    dialog.dispatchEvent(new PointerEvent("pointerdown", point));
    dialog.dispatchEvent(new MouseEvent("click", point));
    expect(dialog.open).toBe(false);
  });

  it("터치로 바깥 막을 탭해 닫을 때 뒤 요소로 고스트 click이 관통하지 않는다", async () => {
    const onBehindClick = vi.fn();
    const { container } = await render(
      <div>
        <button type="button" onClick={onBehindClick}>
          뒤 버튼
        </button>
        <BottomSheet id="touch-dismiss" label="옵션">
          <p>내용</p>
        </BottomSheet>
      </div>,
    );
    const behindBtn = container.querySelector("button")!;
    const dialog = container.querySelector("dialog")!;
    dialog.showModal();
    const touchPoint = {
      bubbles: true,
      pointerId: 1,
      pointerType: "touch",
      clientX: 5,
      clientY: 5,
    };
    dialog.dispatchEvent(new PointerEvent("pointerdown", touchPoint));
    dialog.dispatchEvent(new PointerEvent("pointerup", touchPoint));
    expect(dialog.open).toBe(false);

    // 직후 브라우저가 합성해 뒤 요소로 보내는 click을 시뮬레이션한다
    behindBtn.dispatchEvent(
      new MouseEvent("click", { bubbles: true, cancelable: true, clientX: 5, clientY: 5 }),
    );
    expect(onBehindClick).not.toHaveBeenCalled();
  });
});
