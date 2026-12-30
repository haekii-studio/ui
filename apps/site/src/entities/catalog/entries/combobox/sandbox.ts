// 콤보박스 작업대. 스타일·크기는 디자인 시스템 계약(CSS 머리말)에서 조작을 만들고,
// 여기서는 이름표, 비활성, 예시 보기, 프리셋만 적는다.
import contract, { type Contract } from "@haekii-studio/ui/contract";
import {
  DEPTH_LABEL,
  MATERIAL_LABEL,
  PRESENTATION_LABEL,
  SIZE_LABEL,
  VARIANT_LABEL,
} from "../../model/labels";
import { contractControls, type SandboxSpec } from "../../model/sandbox";

/** 예시 보기. React·Angular 구현의 미리보기와 코드가 같은 목록을 쓴다. */
export const COMBOBOX_OPTIONS: readonly { value: string; label: string; disabled?: boolean }[] = [
  { value: "kim", label: "김하늘" },
  { value: "lee", label: "이바다" },
  { value: "park", label: "박구름" },
  { value: "jung", label: "정새벽" },
  { value: "choi", label: "최노을", disabled: true },
];

/** 콤보박스 예시 하나의 값. 조작 이름과 같다. */
export interface ComboboxValues {
  variant: Contract["combobox"]["variant"];
  size: Contract["combobox"]["size"];
  material: Contract["combobox"]["material"] | "";
  depth: Contract["combobox"]["depth"] | "";
  presentation: Contract["combobox"]["presentation"];
  invalid: boolean;
  warning: boolean;
  valid: boolean;
  required: boolean;
  disabled: boolean;
}

export const COMBOBOX_SANDBOX: SandboxSpec = {
  slug: "combobox",
  // 펼친 목록(최대 18rem)이 미리보기에 잘리지 않게, 예시를 위쪽에 두고 아래 공간을 남긴다.
  stageAlign: "start",
  stageMinHeight: "24rem",
  stageWidth: "fill",
  controls: [
    ...contractControls(contract.combobox, {
      variant: VARIANT_LABEL,
      size: SIZE_LABEL,
      material: MATERIAL_LABEL,
      depth: DEPTH_LABEL,
      presentation: PRESENTATION_LABEL,
      invalid: { label: "오류 상태", group: "상태" },
      warning: { label: "경고 상태", group: "상태" },
      valid: { label: "성공 상태", group: "상태" },
      required: { label: "필수", group: "상태" },
    }),
    { kind: "flag", name: "disabled", label: "비활성", prop: "disabled", group: "동작" },
  ],
  scenes: [
    { id: "base", label: "기본", spread: null, values: {} },
    { id: "sizes", label: "크기 비교", spread: "size", values: {} },
    { id: "variants", label: "스타일 비교", spread: "variant", values: {} },
    { id: "invalid", label: "오류 상태", spread: null, values: { invalid: true } },
    { id: "disabled", label: "비활성", spread: null, values: { disabled: true } },
  ],
};
