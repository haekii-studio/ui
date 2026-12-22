// 툴팁 · 가리키거나 초점이 가면 뜨는 짧은 이름표. 상태 기계는 @zag-js/tooltip이고, 여기서는 React·Angular 구현이 함께 쓸 기본값만 더한다.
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
} from "@zag-js/tooltip";

/** 500ms 머문 뒤 열리고 100ms 뒤 닫힌다. 대상 위쪽에 6px 띄워 붙는다. */
export const TOOLTIP_DEFAULTS = {
  openDelay: 500,
  closeDelay: 100,
  positioning: { placement: "top", gutter: 6, strategy: "fixed" },
} as const;
