import { afterEach, describe, expect, it, vi } from "vitest";
import {
  configureIcons,
  getDefaultIconBody,
  getIconSvg,
  getIconVariant,
  getStatusIconSlot,
  ICON_SLOTS,
  ICON_VARIANTS,
  resetIcons,
  subscribeIcons,
} from "./utils/icons.js";

afterEach(() => {
  resetIcons();
});

describe("icons", () => {
  it("기본 내장 11종 모두 linear·duotone·solid SVG를 내고 내부 id를 쓰지 않는다", () => {
    expect(ICON_SLOTS).toHaveLength(11);
    expect(ICON_VARIANTS).toEqual(["linear", "duotone", "solid"]);
    for (const slot of ICON_SLOTS) {
      for (const variant of ICON_VARIANTS) {
        const svg = getIconSvg(slot, { variant });
        expect(svg.startsWith('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"')).toBe(
          true,
        );
        expect(svg).toContain('aria-hidden="true"');
        expect(svg).toContain('focusable="false"');
        expect(svg).not.toMatch(/\sid="/);
        expect(getDefaultIconBody(slot, variant).length).toBeGreaterThan(10);
      }
    }
    expect(getIconSvg("chevron-left")).toContain('data-flip-rtl=""');
    expect(getIconSvg("chevron-right")).toContain('data-flip-rtl=""');
    expect(getIconSvg("calendar")).not.toContain("data-flip-rtl");
    expect(getIconSvg("clock")).not.toContain("data-flip-rtl");
  });

  it("configureIcons로 표현과 개별 아이콘 SVG를 바꾸고 구독자에게 알린다", () => {
    const listener = vi.fn();
    const unsub = subscribeIcons(listener);

    configureIcons({}, { variant: "duotone" });
    expect(getIconVariant()).toBe("duotone");
    expect(getIconSvg("info")).toContain('fill-opacity="0.16"');
    expect(listener).toHaveBeenCalledTimes(1);

    configureIcons({
      calendar: '<svg viewBox="0 0 24 24" class="solar-cal"><path d="M4 4h16"/></svg>',
      close: '<path d="M5 5l14 14"/>',
    });

    const cal = getIconSvg("calendar", { className: "hkui-date-picker-icon" });
    expect(cal).toContain('class="solar-cal hkui-date-picker-icon"');
    expect(cal).toContain('aria-hidden="true"');
    expect(cal).toContain('<path d="M4 4h16"/>');

    const close = getIconSvg("close", { className: "hkui-toast-close-icon" });
    expect(close).toContain('class="hkui-toast-close-icon"');
    expect(close).toContain('<path d="M5 5l14 14"/>');

    // undefined를 넘기면 해당 자리만 기본 내장으로 되돌아간다.
    configureIcons({ calendar: undefined });
    expect(getIconSvg("calendar")).not.toContain("solar-cal");
    expect(getIconSvg("close")).toContain('<path d="M5 5l14 14"/>');

    unsub();
    resetIcons();
    expect(getIconVariant()).toBe("linear");
    expect(getIconSvg("close")).not.toContain("M5 5l14 14");
    expect(listener).toHaveBeenCalledTimes(3);
  });

  it("상태 색을 기본 아이콘 자리로 옮기고 중립에는 아이콘을 두지 않는다", () => {
    expect(getStatusIconSlot("brand")).toBe("info");
    expect(getStatusIconSlot("info")).toBe("info");
    expect(getStatusIconSlot("success")).toBe("success");
    expect(getStatusIconSlot("warning")).toBe("warning");
    expect(getStatusIconSlot("danger")).toBe("danger");
    expect(getStatusIconSlot("neutral")).toBeUndefined();
    expect(getStatusIconSlot(undefined)).toBeUndefined();
  });

  it("방향이 있는 기본 아이콘에만 RTL 뒤집기 표시를 단다", () => {
    expect(getIconSvg("chevron-left")).toContain("data-flip-rtl");
    expect(getIconSvg("chevron-right")).toContain("data-flip-rtl");
    expect(getIconSvg("calendar")).not.toContain("data-flip-rtl");
    expect(getIconSvg("clock")).not.toContain("data-flip-rtl");
  });
});
