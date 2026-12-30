// 라디오 그룹 샌드박스. 크기·방향은 디자인 시스템 계약(CSS 머리말)에서 조작을 만들고,
// 여기서는 이름표, 비활성, 견본 선택지, 쓰임 장면만 적는다.
import contract, { type Contract } from "@haekii-studio/ui/contract";
import { DEPTH_LABEL, SIZE_LABEL } from "../../model/labels";
import { contractControls, type SandboxSpec } from "../../model/sandbox";

/** 견본 선택지. React·Angular 구현의 무대와 코드가 같은 목록을 쓴다. */
export const RADIO_OPTIONS: readonly { value: string; label: string }[] = [
  { value: "private", label: "나만 보기" },
  { value: "team", label: "팀에 공개" },
  { value: "all", label: "전체 공개" },
];

/** 라디오 그룹 견본 하나의 값. 조작 이름과 같다. */
export interface RadioGroupValues {
  size: Contract["radioGroup"]["size"];
  orientation: Contract["radioGroup"]["orientation"];
  depth: Contract["radioGroup"]["depth"] | "";
  invalid: boolean;
  warning: boolean;
  valid: boolean;
  required: boolean;
  disabled: boolean;
}

export const RADIO_GROUP_SANDBOX: SandboxSpec = {
  slug: "radio-group",
  controls: [
    ...contractControls(contract.radioGroup, {
      size: SIZE_LABEL,
      orientation: { label: "방향", values: { vertical: "세로", horizontal: "가로" } },
      depth: DEPTH_LABEL,
    }),
    { kind: "flag", name: "invalid", label: "오류 상태", prop: "invalid", group: "상태" },
    { kind: "flag", name: "warning", label: "경고 상태", prop: "warning", group: "상태" },
    { kind: "flag", name: "valid", label: "성공 상태", prop: "valid", group: "상태" },
    { kind: "flag", name: "required", label: "필수", prop: "required", group: "상태" },
    { kind: "flag", name: "disabled", label: "비활성", prop: "disabled", group: "상태" },
  ],
  scenes: [
    { id: "base", label: "기본", spread: null, values: {} },
    { id: "sizes", label: "크기 비교", spread: "size", values: {} },
    { id: "horizontal", label: "가로로", spread: null, values: { orientation: "horizontal" } },
    { id: "invalid", label: "오류 상태", spread: null, values: { invalid: true, required: true } },
    { id: "disabled", label: "비활성", spread: null, values: { disabled: true } },
  ],
};
