// 토스트 · 방금 한 동작의 결과를 잠깐 띄우는 알림. 상태 기계는 @zag-js/toast(저장소 createStore, 알림판 group, 토스트 하나 machine)이고,
// 여기서는 React·Angular 구현이 함께 쓸 알림판 기본값과 hkui 옵션 → zag 옵션 변환을 더한다.
import { createStore, type Options, type Store, type StoreProps, type Type } from "@zag-js/toast";

export {
  anatomy,
  connect,
  createStore,
  group,
  machine,
  type ActionOptions,
  type Api,
  type GroupApi,
  type GroupMachine,
  type GroupProps,
  type GroupService,
  type Machine,
  type Options,
  type Placement,
  type Props,
  type Service,
  type Status,
  type StatusChangeDetails,
  type Store,
  type StoreProps,
  type Type,
} from "@zag-js/toast";

/** 따로 정하지 않았을 때 스스로 닫히기까지 걸리는 시간(ms). */
export const TOAST_DEFAULT_DURATION = 5000;

/**
 * React·Angular 구현이 함께 쓰는 알림판 기본값. .hkui-toaster처럼 화면 아래 끝 쪽에 겹치지 않고 세로로 쌓고,
 * 토스트 사이는 8px이다. 기본 지속 시간을 5000ms로 두어 zag의 종류별 기본값(성공 2000ms 등)을 따르지 않는다.
 * 올려 두거나 초점이 들어가 있는 동안 멈추는 것은 zag 알림판(group)이 늘 하고, 탭을 떠났을 때는 멈추지 않는다.
 * 닫힐 때의 나가는 움직임을 위해 200ms 뒤에 지운다.
 */
export const TOAST_GROUP_DEFAULTS = {
  placement: "bottom-end",
  overlap: false,
  gap: 8,
  duration: TOAST_DEFAULT_DURATION,
  removeDelay: 200,
  pauseOnPageIdle: false,
} as const satisfies StoreProps;

/** 결과의 성격(색). `@haekii-studio/ui` 계약의 toast.color와 같은 값이다. */
export type HkuiToastColor = "neutral" | "brand" | "info" | "success" | "warning" | "danger";

/** 면의 재질. `@haekii-studio/ui` 계약의 toast.material과 같은 값이다. */
export type HkuiToastMaterial = "solid" | "frost" | "glass";

/** 면의 입체감. `@haekii-studio/ui` 계약의 toast.depth와 같은 값이다. */
export type HkuiToastDepth = "flat" | "raised";

/** 되돌리기 같은 동작 하나. 누르면 토스트도 닫힌다. */
export interface HkuiToastAction {
  label: string;
  onClick: () => void;
}

/** 띄울 토스트 하나. React·Angular의 show()가 받는 옵션이다. */
export interface HkuiToastOptions {
  /** 무엇이 일어났는지 한 줄로 */
  title: string;
  /** 덧붙일 설명 */
  description?: string;
  /** 결과의 성격(색). 실패처럼 바로잡아야 할 결과는 "danger"이고 스크린 리더가 바로 읽는다. 기본 "neutral" */
  color?: HkuiToastColor;
  /** 면의 재질. 생략하면 테마 재질을 따른다 */
  material?: HkuiToastMaterial;
  /** 면의 입체감. 생략하면 테마 입체감을 따른다 */
  depth?: HkuiToastDepth;
  /**
   * 제목 앞 아이콘. 완성된 `<svg>` 문자열을 넘기면 그 아이콘을, `false`면 아이콘 없이 띄운다.
   * 생략하면 색에 맞는 기본 아이콘(`brand`·`info` 정보 · `success` · `warning` · `danger`)을 쓰고, `neutral`은 아이콘이 없다
   */
  icon?: string | false;
  /** 되돌리기 같은 동작 하나 */
  action?: HkuiToastAction;
  /** 스스로 닫히기까지 걸리는 시간(ms). 0이면 닫기 버튼으로만 닫힌다. 기본 5000 */
  duration?: number;
  /** 토스트 id. 같은 id로 다시 띄우면 새로 띄우지 않고 그 토스트를 고친다 */
  id?: string;
}

/** zag 토스트의 meta에 담아 두는 hkui 값. 어댑터가 data-color·data-material·data-depth로 옮긴다. */
export interface HkuiToastMeta {
  color: HkuiToastColor;
  material?: HkuiToastMaterial;
  depth?: HkuiToastDepth;
  /** 제목 앞 아이콘. 문자열은 SVG, `false`는 아이콘 없음, 생략하면 색에 맞는 기본 아이콘 */
  icon?: string | false;
}

/** 알림판 기본값을 입힌 zag 토스트 저장소를 만든다. 페이지(알림판)마다 하나 둔다. */
export function createHkuiToastStore(overrides: StoreProps = {}): Store<string> {
  return createStore({ ...TOAST_GROUP_DEFAULTS, ...overrides });
}

/** hkui 색을 zag 토스트 종류로 옮긴다. 종류는 zag의 대기열 우선순위와 기본 지속 시간에 쓰인다. */
const TYPE_BY_COLOR: Record<HkuiToastColor, Type> = {
  neutral: "info",
  brand: "info",
  info: "info",
  success: "success",
  warning: "warning",
  danger: "error",
};

/**
 * hkui 토스트 옵션을 zag 저장소의 create() 입력으로 바꾼다.
 * duration 0은 Infinity로 바꿔 스스로 닫히지 않게 하고, 정하지 않으면 5000ms를 적는다.
 * color는 zag 종류(danger → error 등)로 옮기되, 원래 color·material·icon은 meta에 그대로 남긴다.
 */
export function toZagToastOptions(options: HkuiToastOptions): Options<string> {
  const color = options.color ?? "neutral";
  const duration = options.duration ?? TOAST_DEFAULT_DURATION;
  const meta: HkuiToastMeta = { color };
  if (options.material) meta.material = options.material;
  if (options.depth) meta.depth = options.depth;
  if (options.icon !== undefined) meta.icon = options.icon;
  return {
    ...(options.id ? { id: options.id } : {}),
    title: options.title,
    ...(options.description ? { description: options.description } : {}),
    type: TYPE_BY_COLOR[color],
    duration: duration > 0 ? duration : Infinity,
    closable: true,
    ...(options.action
      ? { action: { label: options.action.label, onClick: options.action.onClick } }
      : {}),
    meta: { ...meta },
  };
}
