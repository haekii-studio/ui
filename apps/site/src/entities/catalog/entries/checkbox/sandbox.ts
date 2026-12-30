// 체크박스 작업대. 크기는 디자인 시스템 계약(CSS 머리말)에서 조작을 만들고,
// 여기서는 이름표, 상태(선택됨·일부 선택·오류 상태·비활성), 라벨, 프리셋만 적는다.
import contract, { type Contract } from "@haekii-studio/ui/contract";
import { DEPTH_LABEL, SIZE_LABEL } from "../../model/labels";
import { contractControls, type SandboxSpec } from "../../model/sandbox";

/** 체크박스 예시 하나의 값. 조작 이름과 같다. */
export interface CheckboxValues {
  size: Contract["checkbox"]["size"];
  depth: Contract["checkbox"]["depth"] | "";
  checked: boolean;
  indeterminate: boolean;
  invalid: boolean;
  warning: boolean;
  valid: boolean;
  disabled: boolean;
  text: string;
}

export const CHECKBOX_SANDBOX: SandboxSpec = {
  slug: "checkbox",
  controls: [
    ...contractControls(contract.checkbox, {
      size: SIZE_LABEL,
      depth: DEPTH_LABEL,
    }),
    { kind: "flag", name: "checked", label: "선택됨", prop: "checked", group: "상태" },
    {
      kind: "flag",
      name: "indeterminate",
      label: "일부 선택",
      prop: "indeterminate",
      group: "상태",
    },
    { kind: "flag", name: "invalid", label: "오류 상태", prop: "invalid", group: "상태" },
    { kind: "flag", name: "warning", label: "경고 상태", prop: "warning", group: "상태" },
    { kind: "flag", name: "valid", label: "성공 상태", prop: "valid", group: "상태" },
    { kind: "flag", name: "disabled", label: "비활성", prop: "disabled", group: "상태" },
    { kind: "text", name: "text", label: "라벨", default: "알림 받기" },
  ],
  scenes: [
    { id: "base", label: "기본", spread: null, values: {} },
    { id: "sizes", label: "크기 비교", spread: "size", values: { checked: true } },
    { id: "checked", label: "선택됨", spread: null, values: { checked: true } },
    {
      id: "indeterminate",
      label: "일부 선택",
      spread: null,
      values: { indeterminate: true, text: "모두 고르기" },
    },
    {
      id: "invalid",
      label: "필수 동의",
      spread: null,
      values: { invalid: true, text: "약관에 동의합니다" },
    },
    { id: "disabled", label: "비활성", spread: null, values: { disabled: true, checked: true } },
  ],
};
