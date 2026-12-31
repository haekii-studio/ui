// 좁은 화면(모바일)에서 팝오버·목록을 바텀 시트 형태로 전환하는 공용 판별·제스처·속성 도우미.
// Select·Combobox·DropdownMenu의 React·Angular 구현이 이 모듈 하나를 함께 쓴다.
import { suppressNextGhostClick } from "./overlay-dismiss.js";

export type OverlayPresentation = "auto" | "popover" | "sheet";
export type ResolvedPresentation = "popover" | "sheet";

/** 좁은 화면(모바일) 기준 미디어 쿼리. 767px 이하에서 auto가 바텀 시트로 전환된다. */
export const ADAPTIVE_SHEET_MEDIA = "(max-width: 767px)";

const INTERACTIVE = "input, select, textarea, button, a, label, [contenteditable]";
const DISMISS_DISTANCE = 80;

/** 터치 대상에서 content 사이에 독립 세로 스크롤 컨테이너(시간 휠 열 등)가 있으면 시트 끌기를 양보한다. */
function isInsideNestedScrollable(target: Element, content: HTMLElement): boolean {
  let node: Element | null = target;
  while (node && node !== content) {
    if (node instanceof HTMLElement) {
      const overflowY = getComputedStyle(node).overflowY;
      if (
        (overflowY === "auto" || overflowY === "scroll") &&
        node.scrollHeight > node.clientHeight + 1
      ) {
        return true;
      }
    }
    node = node.parentElement;
  }
  return false;
}

/** 현재 뷰포트가 좁은 화면(<= 767px)인지 돌려준다. SSR·Node 테스트 환경에서도 안전하다. */
export function isNarrowViewport(): boolean {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") return false;
  return window.matchMedia(ADAPTIVE_SHEET_MEDIA).matches;
}

/** 좁은 화면 여부 변화를 구독한다. 돌려주는 함수가 리스너를 거둔다. */
export function subscribeNarrowViewport(onChange: (narrow: boolean) => void): () => void {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") return () => {};
  const mql = window.matchMedia(ADAPTIVE_SHEET_MEDIA);
  const handler = (event: MediaQueryListEvent) => onChange(event.matches);
  mql.addEventListener("change", handler);
  return () => mql.removeEventListener("change", handler);
}

/** 속성 값과 현재 화면 폭으로 실제 표시 방식(popover | sheet)을 계산한다. */
export function resolvePresentation(
  presentation: OverlayPresentation | string | undefined,
  narrow: boolean,
): ResolvedPresentation {
  if (presentation === "sheet") return "sheet";
  if (presentation === "popover") return "popover";
  return narrow ? "sheet" : "popover";
}

/**
 * 시트 모드로 열린 Zag positioner의 인라인 좌표를 걷어내고 data-sheet·열림 표식을 입힌다.
 * CSS에서 !important 없이 positioner가 화면 아래로 도킹되도록 한다.
 */
export function applySheetPositionerProps<T extends Record<string, unknown>>(
  props: T,
  isSheet: boolean,
  isOpen: boolean,
  options?: { lockScroll?: boolean },
): T & { "data-sheet"?: ""; "data-open"?: ""; "data-hkui-sheet-open"?: "" } {
  if (!isSheet) return props;
  const next: Record<string, unknown> = { ...props, "data-sheet": "" };
  if (isOpen) {
    next["data-open"] = "";
    if (options?.lockScroll) next["data-hkui-sheet-open"] = "";
  }
  if (typeof props.style === "string") {
    // @zag-js/vanilla(Angular)는 style을 문자열로 넘긴다. Floating UI 좌표·변환을 비워 CSS가 배치하게 한다.
    next.style = "";
  } else if (props.style && typeof props.style === "object") {
    // @zag-js/react는 style을 객체로 넘긴다.
    const rest = { ...(props.style as Record<string, unknown>) };
    delete rest.position;
    delete rest.top;
    delete rest.left;
    delete rest.right;
    delete rest.bottom;
    delete rest.inset;
    delete rest.transform;
    delete rest.minWidth;
    delete rest.width;
    delete rest.maxWidth;
    delete rest.maxHeight;
    delete rest.zIndex;
    next.style = rest;
  }
  return next as T & { "data-sheet"?: ""; "data-open"?: ""; "data-hkui-sheet-open"?: "" };
}

/**
 * 시트 모드로 열린 팝업 면에 아래로 끌어 닫기와(선택적) 가림막 눌러 닫기를 붙인다.
 * content 안쪽 스크롤이 맨 위에 있을 때만 아래 끌기가 동작해 목록 스크롤을 방해하지 않는다.
 */
export function attachPopupSheetGestures(
  positioner: HTMLElement,
  content: HTMLElement,
  onDismiss: () => void,
  options?: { dismissOnBackdrop?: boolean },
): () => void {
  const dismissOnBackdrop = options?.dismissOnBackdrop ?? true;
  let startX = 0;
  let startY = 0;
  let tracking = false;
  let dragging = false;
  let downOnBackdrop = false;

  const isBackdrop = (target: EventTarget | null) => dismissOnBackdrop && target === positioner;

  const onPointerDown = (event: PointerEvent) => {
    downOnBackdrop = isBackdrop(event.target);
    if (downOnBackdrop) {
      event.preventDefault();
      event.stopPropagation();
      suppressNextGhostClick(event.clientX, event.clientY, positioner);
    }
  };

  const onClick = (event: MouseEvent) => {
    if (!downOnBackdrop) return;
    downOnBackdrop = false;
    if (isBackdrop(event.target)) {
      event.preventDefault();
      event.stopPropagation();
      onDismiss();
    }
  };

  const onTouchStart = (event: TouchEvent) => {
    tracking = false;
    dragging = false;
    if (event.touches.length !== 1) return;
    const target = event.target as Element | null;
    if (!target || !content.contains(target)) return;
    if (target.closest(INTERACTIVE)) return;
    if (isInsideNestedScrollable(target, content)) return;
    if (content.scrollTop > 0) return;
    startX = event.touches[0].clientX;
    startY = event.touches[0].clientY;
    tracking = true;
  };

  const onTouchMove = (event: TouchEvent) => {
    if (!tracking) return;
    const dy = event.touches[0].clientY - startY;
    const dx = event.touches[0].clientX - startX;
    if (!dragging) {
      if (Math.abs(dx) > 8 && Math.abs(dx) > Math.abs(dy)) tracking = false;
      if (dy <= 8 || Math.abs(dx) > dy) return;
      dragging = true;
      content.style.transition = "none";
    }
    event.preventDefault();
    content.style.translate = `0 ${Math.max(0, dy)}px`;
  };

  const onTouchEnd = (event: TouchEvent) => {
    if (!dragging) return;
    tracking = false;
    dragging = false;
    const dy = (event.changedTouches[0]?.clientY ?? startY) - startY;
    content.style.transition = "";
    content.style.translate = "";
    if (dy > DISMISS_DISTANCE) onDismiss();
  };

  positioner.addEventListener("pointerdown", onPointerDown);
  positioner.addEventListener("click", onClick);
  content.addEventListener("touchstart", onTouchStart, { passive: true });
  content.addEventListener("touchmove", onTouchMove, { passive: false });
  content.addEventListener("touchend", onTouchEnd);
  content.addEventListener("touchcancel", onTouchEnd);

  return () => {
    content.style.transition = "";
    content.style.translate = "";
    positioner.removeEventListener("pointerdown", onPointerDown);
    positioner.removeEventListener("click", onClick);
    content.removeEventListener("touchstart", onTouchStart);
    content.removeEventListener("touchmove", onTouchMove);
    content.removeEventListener("touchend", onTouchEnd);
    content.removeEventListener("touchcancel", onTouchEnd);
  };
}
