// 드롭다운 메뉴 · 버튼을 누르면 펼쳐지는 동작 목록. 상태 기계는 @zag-js/menu이고, 여기서는 React·Angular 구현이 함께 쓸 기본값만 더한다.
export {
  anatomy,
  connect,
  machine,
  type Api,
  type HighlightChangeDetails,
  type ItemProps,
  type ItemState,
  type Machine,
  type OpenChangeDetails,
  type PositioningOptions,
  type Props,
  type SelectionDetails,
  type Service,
} from "@zag-js/menu";

/** 메뉴는 버튼 아래 시작 쪽에 4px 띄워 붙는다. */
export const DROPDOWN_MENU_POSITIONING = {
  placement: "bottom-start",
  gutter: 4,
  strategy: "fixed",
} as const;

/** React·Angular 구현이 함께 쓰는 드롭다운 메뉴 기본값. */
export const DROPDOWN_MENU_DEFAULTS = {
  positioning: DROPDOWN_MENU_POSITIONING,
} as const;
