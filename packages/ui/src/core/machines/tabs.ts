// 탭 · 같은 자리에서 패널을 바꿔 보는 목록. 상태 기계는 @zag-js/tabs이고, 여기서는 React·Angular 구현이 함께 쓸 기본값만 더한다.
export {
  anatomy,
  connect,
  machine,
  type Api,
  type ContentProps,
  type FocusChangeDetails,
  type Machine,
  type Props,
  type Service,
  type TriggerProps,
  type ValueChangeDetails,
} from "@zag-js/tabs";

/**
 * React·Angular 구현이 함께 쓰는 탭 기본값. 방향키·Home·End로 옮기면 바로 고르고(automatic), 끝에서 처음으로 돌아가며(loopFocus),
 * 비활성 탭(disabled 속성이 있는 role="tab")은 zag가 이동 대상에서 뺀다. `@zag-js/tabs` 1.49.0의 기본값과 같지만
 * 기본값이 바뀌어도 동작이 그대로이도록 적어 둔다.
 */
export const TABS_DEFAULTS = {
  orientation: "horizontal",
  activationMode: "automatic",
  loopFocus: true,
} as const;
