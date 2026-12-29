import "@haekii-studio/ui/styles.css";
import { useState } from "react";
import { describe, expect, it } from "vitest";
import { userEvent } from "vitest/browser";
import { render } from "vitest-browser-react";
import { AlertDialog } from "../alert-dialog/alert-dialog";
import { ModalDialog } from "./modal-dialog";

describe("ModalDialog", () => {
  it("모달 dialog로 열리고 Esc로 닫힌다", async () => {
    const { container } = await render(
      <ModalDialog id="rename" size="s" placement="top" depth="raised" label="이름 바꾸기">
        <h2>이름 바꾸기</h2>
      </ModalDialog>,
    );
    const dialog = container.querySelector("dialog")!;
    expect(dialog.className).toBe("hkui-modal-dialog");
    expect(dialog.dataset.size).toBe("s");
    expect(dialog.dataset.placement).toBe("top");
    expect(dialog.dataset.depth).toBe("raised");
    expect(dialog.getAttribute("closedby")).toBe("any");
    dialog.showModal();
    expect(dialog.matches(":modal")).toBe(true);
    expect(getComputedStyle(dialog, "::backdrop").backdropFilter).toBe("blur(4px)");
    await userEvent.keyboard("{Escape}");
    expect(dialog.open).toBe(false);
  });

  it("열린 상태에서 내부 콘텐츠 높이가 바뀌면 오류 없이 자연 높이로 갱신된다", async () => {
    function DynamicModal() {
      const [expanded, setExpanded] = useState(false);
      return (
        <ModalDialog id="dynamic-height" size="s" placement="top" label="높이 전환">
          <h2>단계 폼</h2>
          <div style={{ height: expanded ? 220 : 60 }} data-testid="body" />
          <button type="button" onClick={() => setExpanded((prev) => !prev)}>
            전환
          </button>
        </ModalDialog>
      );
    }
    const { container } = await render(<DynamicModal />);
    const dialog = container.querySelector("dialog")!;
    dialog.showModal();
    await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
    const initialHeight = dialog.getBoundingClientRect().height;
    await userEvent.click(dialog.querySelector("button")!);
    await new Promise((r) => setTimeout(r, 320));
    const expandedHeight = dialog.getBoundingClientRect().height;
    expect(expandedHeight).toBeGreaterThan(initialHeight + 100);
    dialog.close();
  });
});

describe("AlertDialog", () => {
  it("alertdialog 역할과 설명 연결을 주고 가림막으로는 닫히지 않게 한다", async () => {
    const { container } = await render(
      <AlertDialog id="delete" label="프로젝트 삭제" describedBy="delete-body" depth="raised">
        <h2>프로젝트를 삭제할까요?</h2>
        <p id="delete-body">삭제한 프로젝트는 되돌릴 수 없습니다.</p>
      </AlertDialog>,
    );
    const dialog = container.querySelector("dialog")!;
    expect(dialog.className).toBe("hkui-alert-dialog");
    expect(dialog.dataset.depth).toBe("raised");
    expect(dialog.getAttribute("role")).toBe("alertdialog");
    expect(dialog.getAttribute("closedby")).toBe("closerequest");
    expect(dialog.getAttribute("aria-describedby")).toBe("delete-body");
    dialog.showModal();
    expect(getComputedStyle(dialog, "::backdrop").backdropFilter).toBe("blur(4px)");
    dialog.close();
  });
});
