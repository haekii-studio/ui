// 팝오버 · 날짜 선택기 팝업 같은 띄운 면의 열고 닫기·위치 계산. 상태 기계는 @zag-js/popover이고,
// 여기서는 React·Angular 구현이 함께 쓸 기본값만 더한다. 단순 팝오버 컴포넌트(popover)는 브라우저 popover 속성을 쓰고 이 기계를 쓰지 않는다.
export {
  anatomy,
  connect,
  machine,
  type Api,
  type Machine,
  type OpenChangeDetails,
  type Placement,
  type PositioningOptions,
  type Props,
  type Service,
} from "@zag-js/popover";

/**
 * 날짜 선택기 팝업의 기본값. 칸 아래 시작 쪽에 4px 띄워 붙는다.
 * 팝업이 열리면 날짜 선택기가 고른 날짜(없으면 오늘) 칸으로 직접 초점을 옮기므로, zag가 첫 초점 요소로 옮기지 않게 autoFocus를 끈다.
 * Esc·바깥 누르기로 닫기와 닫을 때 초점 되돌리기는 zag 기본값(closeOnEscape·closeOnInteractOutside·restoreFocus 모두 true)을 그대로 쓴다.
 * portalled는 팝업이 문서 다른 곳에 그려져도 Tab 순서가 칸 바로 다음으로 이어지게 한다.
 */
export const DATE_PICKER_POPOVER_DEFAULTS = {
  positioning: { placement: "bottom-start", gutter: 4, strategy: "fixed" },
  autoFocus: false,
  portalled: true,
} as const;

/**
 * 시간 선택기 팝업의 기본값. 칸 아래 시작 쪽에 4px 띄워 붙는다.
 * 팝업이 열리면 시간 선택기가 현재 시각 항목으로 직접 초점을 옮기므로 autoFocus를 끈다.
 */
export const TIME_PICKER_POPOVER_DEFAULTS = {
  positioning: { placement: "bottom-start", gutter: 4, strategy: "fixed" },
  autoFocus: false,
  portalled: true,
} as const;
