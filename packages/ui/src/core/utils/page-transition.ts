// SPA 화면 전환 지연 진행 막대 상태 기계, 페인트 안정 대기(whenDrawn), 부트 스플래시 정리.
// 웹 컴포넌트·React·Angular 세 구현과 바닐라 앱이 이 모듈 하나를 함께 쓴다.

export type PageProgressPhase = "idle" | "running" | "finishing";

export const DEFAULT_BOOT_COVER_ID = "hkui-boot-cover";
export const DEFAULT_BOOT_STYLE_ID = "hkui-boot-style";

export interface DelayedProgressOptions {
  /** 이 시간(ms) 안에 끝나는 빠른 전환·캐시 히트에서는 막대를 띄우지 않는다. 기본 150ms. */
  showAfterMs?: number;
  /** 한 번 표시된 막대가 깜박이지 않고 인지되도록 유지하는 최소 시간(ms). 기본 280ms. */
  minDurationMs?: number;
  /** 완료 스윕 후 idle로 정리되는 페이드아웃 시간(ms). 기본 280ms. */
  finishDurationMs?: number;
  /** true를 반환하는 동안(예: 초기 부트 스플래시 표시 중) 막대 표시를 억제한다. */
  suppressWhile?: () => boolean;
  /** 단계가 바뀔 때마다 호출된다. */
  onPhaseChange: (phase: PageProgressPhase) => void;
}

export interface DelayedProgressController {
  /** 현재 로딩/전환 활성 여부를 갱신한다. */
  setActive(active: boolean): void;
  /** 현재 진행 단계를 반환한다. */
  getPhase(): PageProgressPhase;
  /** 내부 타이머를 모두 정리한다. */
  destroy(): void;
}

const nowMs = () =>
  typeof performance !== "undefined" && typeof performance.now === "function"
    ? performance.now()
    : Date.now();

/**
 * 150ms 지연 표시 · 280ms 최소 유지 · 완료 스윕 상태를 관리하는 프레임워크 중립 컨트롤러.
 * 상태 변경 시 내부 타이머가 서로 취소되지 않도록 단계별 타이머를 분리해 유지한다.
 */
export function createDelayedProgressController(
  options: DelayedProgressOptions,
): DelayedProgressController {
  const showAfterMs = Math.max(0, options.showAfterMs ?? 150);
  const minDurationMs = Math.max(0, options.minDurationMs ?? 280);
  const finishDurationMs = Math.max(0, options.finishDurationMs ?? 280);
  const suppressWhile =
    options.suppressWhile ??
    (() =>
      typeof document !== "undefined" && Boolean(document.getElementById(DEFAULT_BOOT_COVER_ID)));

  let phase: PageProgressPhase = "idle";
  let shownAt: number | null = null;
  let showTimer: ReturnType<typeof setTimeout> | null = null;
  let holdTimer: ReturnType<typeof setTimeout> | null = null;
  let finishTimer: ReturnType<typeof setTimeout> | null = null;
  let destroyed = false;

  const clearShowAndHold = () => {
    if (showTimer !== null) {
      clearTimeout(showTimer);
      showTimer = null;
    }
    if (holdTimer !== null) {
      clearTimeout(holdTimer);
      holdTimer = null;
    }
  };

  const clearFinish = () => {
    if (finishTimer !== null) {
      clearTimeout(finishTimer);
      finishTimer = null;
    }
  };

  const setPhase = (next: PageProgressPhase) => {
    if (destroyed || phase === next) return;
    phase = next;
    options.onPhaseChange(next);
  };

  const enterFinishing = () => {
    clearFinish();
    setPhase("finishing");
    finishTimer = setTimeout(() => {
      finishTimer = null;
      shownAt = null;
      setPhase("idle");
    }, finishDurationMs);
  };

  const setActive = (active: boolean) => {
    if (destroyed) return;
    clearShowAndHold();

    if (active) {
      if (suppressWhile()) return;
      if (phase === "running") return;

      const startRunning = () => {
        showTimer = null;
        if (destroyed || suppressWhile()) return;
        clearFinish();
        shownAt = nowMs();
        setPhase("running");
      };

      if (showAfterMs === 0) {
        startRunning();
      } else {
        showTimer = setTimeout(startRunning, showAfterMs);
      }
      return;
    }

    if (phase === "running") {
      const elapsed = shownAt !== null ? nowMs() - shownAt : minDurationMs;
      const wait = Math.max(0, minDurationMs - elapsed);
      if (wait > 0) {
        holdTimer = setTimeout(() => {
          holdTimer = null;
          enterFinishing();
        }, wait);
      } else {
        enterFinishing();
      }
    }
  };

  const destroy = () => {
    destroyed = true;
    clearShowAndHold();
    clearFinish();
  };

  return {
    setActive,
    getPhase: () => phase,
    destroy,
  };
}

/**
 * 첫 화면이 실제로 페인트되고 초기 긴 작업(longtask)이 진정된 뒤 콜백을 호출한다.
 * 탭이 숨겨져 있으면 즉시 호출하며, 어떤 환경에서도 capMs 이상 대기하지 않는다.
 */
export function whenDrawn(done: () => void, capMs = 800): () => void {
  if (typeof document === "undefined" || document.visibilityState === "hidden") {
    done();
    return () => undefined;
  }

  let settled = false;
  let raf1 = 0;
  let raf2 = 0;
  let idleId = 0;
  let quietTimer: ReturnType<typeof setTimeout> | null = null;
  let capTimer: ReturnType<typeof setTimeout> | null = null;
  let observer: PerformanceObserver | null = null;

  const cleanup = () => {
    if (raf1 && typeof cancelAnimationFrame === "function") cancelAnimationFrame(raf1);
    if (raf2 && typeof cancelAnimationFrame === "function") cancelAnimationFrame(raf2);
    if (idleId && typeof cancelIdleCallback === "function") cancelIdleCallback(idleId);
    if (quietTimer !== null) clearTimeout(quietTimer);
    if (capTimer !== null) clearTimeout(capTimer);
    if (observer) {
      try {
        observer.disconnect();
      } catch {
        // 무시
      }
      observer = null;
    }
  };

  const finish = () => {
    if (settled) return;
    settled = true;
    cleanup();
    done();
  };

  const scheduleAfterQuiet = () => {
    if (settled) return;
    if (quietTimer !== null) clearTimeout(quietTimer);
    if (typeof requestIdleCallback === "function") {
      if (idleId && typeof cancelIdleCallback === "function") cancelIdleCallback(idleId);
      idleId = requestIdleCallback(() => finish(), { timeout: 140 });
    } else {
      quietTimer = setTimeout(finish, 48);
    }
  };

  capTimer = setTimeout(finish, Math.max(0, capMs));

  if (typeof requestAnimationFrame !== "function") {
    scheduleAfterQuiet();
    return cleanup;
  }

  raf1 = requestAnimationFrame(() => {
    raf2 = requestAnimationFrame(() => {
      if (settled) return;
      if (typeof PerformanceObserver !== "undefined") {
        try {
          observer = new PerformanceObserver((list) => {
            if (list.getEntries().length > 0) scheduleAfterQuiet();
          });
          observer.observe({ type: "longtask", buffered: false });
        } catch {
          observer = null;
        }
      }
      scheduleAfterQuiet();
    });
  });

  return cleanup;
}

export interface DismissBootCoverOptions {
  /** 부트 스플래시 요소 id. 기본 "hkui-boot-cover". */
  coverId?: string;
  /** 인라인 부트 스타일 요소 id. 기본 "hkui-boot-style". */
  styleId?: string;
  /** 최소 표시 시간(ms). window.__HKUI_BOOT_START__ 기준 경과 시간이 부족하면 대기한다. 기본 300ms. */
  minShownMs?: number;
  /** transitionend가 발생하지 않을 때 강제 제거하는 안전 시간(ms). 기본 640ms. */
  fallbackRemoveMs?: number;
  /** whenDrawn 최대 대기 시간(ms). 기본 800ms. */
  drawnCapMs?: number;
}

declare global {
  interface Window {
    __HKUI_BOOT_START__?: number;
  }
}

function cleanupBootRootAttributes(): void {
  if (typeof document === "undefined") return;
  const root = document.documentElement;
  root.removeAttribute("data-hkui-boot-scheme");
  root.removeAttribute("data-hkui-boot-logo");
  root.style.removeProperty("--hkui-boot-logo-url");
  root.style.removeProperty("background-color");
  root.style.removeProperty("color-scheme");
}

/**
 * 0ms 정적 부트 스플래시(#hkui-boot-cover)를 페인트 안정 후 부드럽게 걷고 DOM·스타일을 제거한다.
 */
export function dismissBootCover(options: DismissBootCoverOptions = {}): () => void {
  if (typeof document === "undefined") return () => undefined;

  const coverId = options.coverId ?? DEFAULT_BOOT_COVER_ID;
  const styleId = options.styleId ?? DEFAULT_BOOT_STYLE_ID;
  const minShownMs = Math.max(0, options.minShownMs ?? 300);
  const fallbackRemoveMs = Math.max(0, options.fallbackRemoveMs ?? 640);
  const drawnCapMs = Math.max(0, options.drawnCapMs ?? 800);

  const cover = document.getElementById(coverId);
  if (!cover) {
    cleanupBootRootAttributes();
    return () => undefined;
  }

  let holdTimer: ReturnType<typeof setTimeout> | null = null;
  let removeTimer: ReturnType<typeof setTimeout> | null = null;
  let cancelDrawn: (() => void) | null = null;
  let removed = false;

  const removeNow = () => {
    if (removed) return;
    removed = true;
    if (removeTimer !== null) {
      clearTimeout(removeTimer);
      removeTimer = null;
    }
    cover.removeEventListener("transitionend", onTransitionEnd);
    cover.remove();
    document.getElementById(styleId)?.remove();
    cleanupBootRootAttributes();
  };

  const onTransitionEnd = (event: TransitionEvent) => {
    if (event.target === cover && event.propertyName === "opacity") {
      removeNow();
    }
  };

  const startFadeOut = () => {
    cover.addEventListener("transitionend", onTransitionEnd);
    cover.setAttribute("data-leaving", "");
    const reduced =
      typeof window !== "undefined" &&
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    removeTimer = setTimeout(
      removeNow,
      reduced ? Math.min(200, fallbackRemoveMs) : fallbackRemoveMs,
    );
  };

  const beginDrawnWait = () => {
    cancelDrawn = whenDrawn(startFadeOut, drawnCapMs);
  };

  const startedAt =
    typeof window !== "undefined" && typeof window.__HKUI_BOOT_START__ === "number"
      ? window.__HKUI_BOOT_START__
      : 0;
  const elapsed = startedAt > 0 ? Math.max(0, nowMs() - startedAt) : minShownMs;
  const remaining = Math.max(0, minShownMs - elapsed);

  if (remaining > 0) {
    holdTimer = setTimeout(() => {
      holdTimer = null;
      beginDrawnWait();
    }, remaining);
  } else {
    beginDrawnWait();
  }

  return () => {
    if (holdTimer !== null) clearTimeout(holdTimer);
    if (removeTimer !== null) clearTimeout(removeTimer);
    cancelDrawn?.();
    cover.removeEventListener("transitionend", onTransitionEnd);
  };
}
