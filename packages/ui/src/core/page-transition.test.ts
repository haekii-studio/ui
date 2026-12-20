import { afterEach, describe, expect, it, vi } from "vitest";
import { createBootCoverMarkup, createBootInitScript } from "./utils/boot-cover";
import {
  createDelayedProgressController,
  DEFAULT_BOOT_COVER_ID,
  whenDrawn,
  type PageProgressPhase,
} from "./utils/page-transition";

afterEach(() => {
  vi.useRealTimers();
});

describe("createDelayedProgressController", () => {
  it("임계값(150ms) 안에 끝나면 한 번도 표시하지 않는다", () => {
    vi.useFakeTimers();
    const phases: PageProgressPhase[] = [];
    const ctrl = createDelayedProgressController({
      showAfterMs: 150,
      minDurationMs: 280,
      finishDurationMs: 200,
      suppressWhile: () => false,
      onPhaseChange: (p) => phases.push(p),
    });

    ctrl.setActive(true);
    vi.advanceTimersByTime(100);
    ctrl.setActive(false);
    vi.advanceTimersByTime(500);

    expect(phases).toEqual([]);
    expect(ctrl.getPhase()).toBe("idle");
    ctrl.destroy();
  });

  it("150ms를 넘기면 running → 최소 280ms 유지 → finishing → idle 순으로 정리된다", () => {
    vi.useFakeTimers();
    const phases: PageProgressPhase[] = [];
    const ctrl = createDelayedProgressController({
      showAfterMs: 150,
      minDurationMs: 280,
      finishDurationMs: 200,
      suppressWhile: () => false,
      onPhaseChange: (p) => phases.push(p),
    });

    ctrl.setActive(true);
    vi.advanceTimersByTime(150);
    expect(phases).toEqual(["running"]);

    // 표시 직후 50ms 만에 끝나도 최소 280ms(남은 230ms)까지 유지한다.
    vi.advanceTimersByTime(50);
    ctrl.setActive(false);
    vi.advanceTimersByTime(229);
    expect(ctrl.getPhase()).toBe("running");

    vi.advanceTimersByTime(1);
    expect(phases).toEqual(["running", "finishing"]);

    vi.advanceTimersByTime(200);
    expect(phases).toEqual(["running", "finishing", "idle"]);
    ctrl.destroy();
  });

  it("부트 스플래시 억제 조건이 true이면 표시하지 않는다", () => {
    vi.useFakeTimers();
    const phases: PageProgressPhase[] = [];
    const ctrl = createDelayedProgressController({
      showAfterMs: 150,
      suppressWhile: () => true,
      onPhaseChange: (p) => phases.push(p),
    });

    ctrl.setActive(true);
    vi.advanceTimersByTime(500);
    expect(phases).toEqual([]);
    ctrl.destroy();
  });
});

describe("createBootCoverMarkup · createBootInitScript · whenDrawn (Node)", () => {
  it("고정 이니셜 없이 화이트라벨 도트 매트릭스와 커스텀 로고 슬롯을 생성한다", () => {
    const markup = createBootCoverMarkup({ accentHue: 285 });
    expect(markup.id).toBe(DEFAULT_BOOT_COVER_ID);
    expect(markup.html).toContain("hkui-boot-matrix");
    expect(markup.html).toContain("hkui-boot-custom-logo");
    expect(markup.style).toContain(".hkui-boot-cover");
    expect(markup.style).toContain('html[data-hkui-boot-logo="custom"]');

    const script = createBootInitScript({ theme: "soft", schemeStorageKey: "app:scheme" });
    expect(script).toContain("app:scheme");
    expect(script).toContain("data-hkui-boot-logo");
  });

  it("DOM이 없는 Node 환경에서는 whenDrawn이 즉시 콜백을 1회 호출한다", () => {
    let called = 0;
    const cancel = whenDrawn(() => {
      called += 1;
    }, 60);
    cancel();
    expect(called).toBe(1);
  });
});
