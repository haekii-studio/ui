// 모달 dialog 바깥 누르기 닫기(closedby 폴백 + 터치 보정)와 플로팅 면 바깥 스크롤 닫기.
// React·Angular 구현이 이 모듈 하나를 함께 쓴다.

const TOUCH_TAP_TOLERANCE = 16;
const SCROLL_DISMISS_GRACE_MS = 120;
const GHOST_CLICK_WINDOW_MS = 450;
const GHOST_CLICK_RADIUS_PX = 28;

/**
 * 터치 기기에서 pointerdown·pointerup 시점에 오버레이(바텀 시트·모달·팝업)를 닫을 때
 * 직후 같은 좌표로 뒤 화면에 전달되는 고스트 click(Click-Through)을 1회 차단한다.
 */
export function suppressNextGhostClick(
  x: number,
  y: number,
  originTarget?: EventTarget | null,
): void {
  if (typeof document === "undefined") return;
  const startedAt = performance.now();

  const cleanup = () => {
    document.removeEventListener("click", onCaptureClick, true);
    window.clearTimeout(timer);
  };

  const onCaptureClick = (event: MouseEvent) => {
    if (performance.now() - startedAt > GHOST_CLICK_WINDOW_MS) {
      cleanup();
      return;
    }
    if (originTarget && event.target === originTarget) {
      return;
    }
    const dist = Math.hypot(event.clientX - x, event.clientY - y);
    if (dist <= GHOST_CLICK_RADIUS_PX) {
      event.preventDefault();
      event.stopPropagation();
      event.stopImmediatePropagation();
      cleanup();
    }
  };

  const timer = window.setTimeout(cleanup, GHOST_CLICK_WINDOW_MS);
  document.addEventListener("click", onCaptureClick, true);
}

/** 좌표가 요소 경계 바깥인지 판별한다. */
function isOutsideRect(element: Element, x: number, y: number): boolean {
  const box = element.getBoundingClientRect();
  return x < box.left || x > box.right || y < box.top || y > box.bottom;
}

/**
 * 모달 dialog의 바깥 막(backdrop)을 눌러 닫는다.
 * - closedby="any"를 아직 지원하지 않는 브라우저(Safari·Firefox·구형 모바일 브라우저)에서도 같게 동작한다.
 * - 마우스는 막에서 누르고 막에서 뗄 때만 닫아, 창 안에서 글자를 드래그 선택하다 바깥에서 손을 놓는 오동작을 막는다.
 * - 터치·펜은 손가락 미세 흔들림(16px 이내)을 허용해 모바일에서 바깥 탭이 씹히지 않게 한다.
 * - AlertDialog·비모달 시트처럼 closedby가 "any"가 아닌 dialog는 닫지 않는다.
 */
export function attachDialogDismiss(dialog: HTMLDialogElement): () => void {
  let downOutside = false;
  let touchStart: { id: number; x: number; y: number } | null = null;

  const canDismissAt = (target: EventTarget | null, x: number, y: number) =>
    dialog.open &&
    target === dialog &&
    dialog.getAttribute("closedby") === "any" &&
    isOutsideRect(dialog, x, y);

  const onPointerDown = (event: PointerEvent) => {
    downOutside = false;
    touchStart = null;
    if (!canDismissAt(event.target, event.clientX, event.clientY)) return;
    downOutside = true;
    if (event.pointerType === "touch" || event.pointerType === "pen") {
      touchStart = { id: event.pointerId, x: event.clientX, y: event.clientY };
    }
  };

  const onPointerUp = (event: PointerEvent) => {
    if (!touchStart || event.pointerId !== touchStart.id) return;
    const { x, y } = touchStart;
    touchStart = null;
    const moved = Math.hypot(event.clientX - x, event.clientY - y);
    if (moved <= TOUCH_TAP_TOLERANCE && canDismissAt(event.target, event.clientX, event.clientY)) {
      downOutside = false;
      event.preventDefault();
      suppressNextGhostClick(event.clientX, event.clientY);
      dialog.close();
    }
  };

  const onPointerCancel = () => {
    downOutside = false;
    touchStart = null;
  };

  const onClick = (event: MouseEvent) => {
    if (!downOutside) return;
    downOutside = false;
    if (canDismissAt(event.target, event.clientX, event.clientY)) {
      dialog.close();
    }
  };

  dialog.addEventListener("pointerdown", onPointerDown);
  dialog.addEventListener("pointerup", onPointerUp);
  dialog.addEventListener("pointercancel", onPointerCancel);
  dialog.addEventListener("click", onClick);
  return () => {
    dialog.removeEventListener("pointerdown", onPointerDown);
    dialog.removeEventListener("pointerup", onPointerUp);
    dialog.removeEventListener("pointercancel", onPointerCancel);
    dialog.removeEventListener("click", onClick);
  };
}

/**
 * 플로팅 면(팝오버·드롭다운 메뉴 등)이 열려 있는 동안 바깥 문서나 스크롤 컨테이너가 스크롤되면 닫는다.
 * - 면 자기 자신이나 그 안쪽 목록을 스크롤할 때는 닫지 않는다.
 * - 열린 직후(120ms) 포커스 이동에 의한 브라우저 자동 스크롤은 무시한다.
 * - 캡처 단계 passive 리스너 1개만 쓰며, 닫힐 때 즉시 거두어 평상시 성능 비용을 0으로 유지한다.
 */
export function attachOutsideScrollDismiss(
  getSurface: () => Element | null,
  onDismiss: () => void,
): () => void {
  const attachedAt = performance.now();

  const onScroll = (event: Event) => {
    if (performance.now() - attachedAt < SCROLL_DISMISS_GRACE_MS) return;
    const surface = getSurface();
    if (!surface) return;
    const target = event.target;
    if (target instanceof Node && (target === surface || surface.contains(target))) return;
    onDismiss();
  };

  window.addEventListener("scroll", onScroll, { capture: true, passive: true });
  return () => {
    window.removeEventListener("scroll", onScroll, { capture: true });
  };
}

/**
 * HTML popover="auto" 요소가 열릴 때만 바깥 스크롤 닫기를 붙이고 닫히면 즉시 거둔다.
 */
export function attachPopoverScrollDismiss(popover: HTMLElement): () => void {
  let detachScroll: (() => void) | undefined;

  const stop = () => {
    detachScroll?.();
    detachScroll = undefined;
  };

  const start = () => {
    stop();
    detachScroll = attachOutsideScrollDismiss(
      () => popover,
      () => {
        if (popover.matches(":popover-open")) popover.hidePopover();
      },
    );
  };

  const onToggle = (event: Event) => {
    const state = (event as ToggleEvent).newState;
    if (state === "open") start();
    else stop();
  };

  popover.addEventListener("toggle", onToggle);
  if (popover.matches(":popover-open")) start();
  return () => {
    popover.removeEventListener("toggle", onToggle);
    stop();
  };
}

/**
 * 수동 Top-Layer 팝오버(popover="manual")의 열림 상태를 DOM과 맞춘다.
 * 모달 dialog의 transform/scale 컨테이닝 블록과 조상 overflow: hidden을 모두 벗어나도록 사용한다.
 */
export function syncManualPopover(element: HTMLElement | null, open: boolean): void {
  if (!element || typeof element.showPopover !== "function") return;
  const isOpen = element.matches(":popover-open");
  if (open && !isOpen) {
    try {
      element.showPopover();
    } catch {
      // 분리된 노드나 미지원 환경은 조용히 무시한다.
    }
  } else if (!open && isOpen) {
    try {
      element.hidePopover();
    } catch {
      // 이미 닫혀 있거나 분리된 노드는 조용히 무시한다.
    }
  }
}

/**
 * 열린 모달 dialog 내부 콘텐츠 높이가 변할 때 부드럽게 커지고 줄어들도록 WAAPI 높이 전환을 건다.
 * 래퍼 DOM을 추가하지 않으므로 > h2 · > p · > footer 직계 선택자를 그대로 유지한다.
 */
export function attachDialogHeightTransition(dialog: HTMLDialogElement): () => void {
  if (typeof ResizeObserver === "undefined" || typeof dialog.animate !== "function") {
    return () => {};
  }

  const prefersReducedMotion = () =>
    typeof window !== "undefined" &&
    Boolean(window.matchMedia?.("(prefers-reduced-motion: reduce)").matches);

  let ready = false;
  let lastHeight = 0;
  let lastWidth = 0;
  let animating = false;
  let activeAnim: Animation | null = null;
  let rafId = 0;

  const reset = () => {
    cancelAnimationFrame(rafId);
    rafId = 0;
    activeAnim?.cancel();
    activeAnim = null;
    animating = false;
    ready = false;
    lastHeight = 0;
    lastWidth = 0;
  };

  const captureBaseline = () => {
    cancelAnimationFrame(rafId);
    rafId = requestAnimationFrame(() => {
      rafId = 0;
      if (!dialog.open) return;
      const rect = dialog.getBoundingClientRect();
      lastHeight = rect.height;
      lastWidth = rect.width;
      ready = true;
    });
  };

  const animateHeight = (from: number, to: number) => {
    if (prefersReducedMotion() || Math.abs(to - from) < 2) {
      lastHeight = to;
      return;
    }
    animating = true;
    const anim = dialog.animate(
      [
        { height: `${from}px`, overflow: "hidden" },
        { height: `${to}px`, overflow: "hidden" },
      ],
      { duration: 220, easing: "cubic-bezier(0.2, 0, 0, 1)" },
    );
    activeAnim = anim;
    const finish = () => {
      if (activeAnim !== anim) return;
      activeAnim = null;
      animating = false;
      if (dialog.open) {
        const rect = dialog.getBoundingClientRect();
        lastHeight = rect.height;
        lastWidth = rect.width;
      }
    };
    anim.onfinish = finish;
    anim.oncancel = finish;
  };

  if (dialog.open) captureBaseline();

  const moOpen = new MutationObserver(() => {
    if (!dialog.open) {
      reset();
      return;
    }
    if (!ready && rafId === 0) captureBaseline();
  });
  moOpen.observe(dialog, { attributes: true, attributeFilter: ["open"] });

  const ro = new ResizeObserver(() => {
    if (!dialog.open || !ready || animating) return;
    const rect = dialog.getBoundingClientRect();
    if (Math.abs(rect.width - lastWidth) >= 2) {
      lastHeight = rect.height;
      lastWidth = rect.width;
      return;
    }
    if (Math.abs(rect.height - lastHeight) >= 2) {
      const prev = lastHeight;
      lastHeight = rect.height;
      animateHeight(prev, rect.height);
    }
  });
  ro.observe(dialog);

  const moContent = new MutationObserver(() => {
    if (!animating || !activeAnim || !dialog.open) return;
    const currentH = dialog.getBoundingClientRect().height;
    activeAnim.cancel();
    activeAnim = null;
    animating = false;
    const nextH = dialog.getBoundingClientRect().height;
    lastHeight = nextH;
    animateHeight(currentH, nextH);
  });
  moContent.observe(dialog, {
    childList: true,
    subtree: true,
    characterData: true,
    attributes: true,
    attributeFilter: ["hidden", "open", "style", "class"],
  });

  return () => {
    reset();
    ro.disconnect();
    moOpen.disconnect();
    moContent.disconnect();
  };
}
