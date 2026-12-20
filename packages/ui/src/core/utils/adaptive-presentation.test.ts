import { describe, expect, it } from "vitest";
import { applySheetPositionerProps, resolvePresentation } from "./adaptive-presentation";

describe("adaptive-presentation", () => {
  it("resolvePresentation은 auto일 때 화면 폭에 따라 전환하고, 명시 지정은 그대로 따른다", () => {
    expect(resolvePresentation(undefined, false)).toBe("popover");
    expect(resolvePresentation(undefined, true)).toBe("sheet");
    expect(resolvePresentation("auto", false)).toBe("popover");
    expect(resolvePresentation("auto", true)).toBe("sheet");
    expect(resolvePresentation("popover", true)).toBe("popover");
    expect(resolvePresentation("sheet", false)).toBe("sheet");
  });

  it("applySheetPositionerProps는 시트 모드에서 인라인 좌표를 지우고 data-sheet·열림 표식을 단다", () => {
    const raw = {
      id: "pos",
      style: {
        position: "fixed",
        top: "0px",
        left: "0px",
        transform: "translate3d(10px, 20px, 0)",
        pointerEvents: "auto",
      },
    };
    expect(applySheetPositionerProps(raw, false, true)).toBe(raw);

    const open = applySheetPositionerProps(raw, true, true, { lockScroll: true });
    expect(open["data-sheet"]).toBe("");
    expect(open["data-open"]).toBe("");
    expect(open["data-hkui-sheet-open"]).toBe("");
    expect(open.style).toEqual({ pointerEvents: "auto" });

    const closed = applySheetPositionerProps(
      { id: "pos", style: "position:fixed;transform:translate3d(0,0,0);" },
      true,
      false,
      { lockScroll: true },
    );
    expect(closed["data-sheet"]).toBe("");
    expect(closed["data-open"]).toBeUndefined();
    expect(closed["data-hkui-sheet-open"]).toBeUndefined();
    expect(closed.style).toBe("");
  });
});
