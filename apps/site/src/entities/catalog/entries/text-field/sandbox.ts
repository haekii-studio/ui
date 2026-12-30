// 텍스트 필드 작업대. 스타일·크기는 디자인 시스템 계약(CSS 머리말)에서 조작을 만들고,
// 여기서는 이름표, 상태(오류 상태·읽기 전용·비활성), 글자, 프리셋만 적는다.
import contract, { type Contract } from "@haekii-studio/ui/contract";
import { DEPTH_LABEL, SIZE_LABEL, VARIANT_LABEL } from "../../model/labels";
import { contractControls, type SandboxSpec } from "../../model/sandbox";

/** 텍스트 필드 예시 하나의 값. 조작 이름과 같다. */
export interface TextFieldValues {
  variant: Contract["textField"]["variant"];
  size: Contract["textField"]["size"];
  depth: Contract["textField"]["depth"] | "";
  invalid: boolean;
  warning: boolean;
  valid: boolean;
  readOnly: boolean;
  disabled: boolean;
  placeholder: string;
  value: string;
}

export const TEXT_FIELD_SANDBOX: SandboxSpec = {
  slug: "text-field",
  stageWidth: "fill",
  controls: [
    ...contractControls(contract.textField, {
      variant: VARIANT_LABEL,
      size: SIZE_LABEL,
      depth: DEPTH_LABEL,
    }),
    { kind: "flag", name: "invalid", label: "오류 상태", prop: "invalid", group: "상태" },
    { kind: "flag", name: "warning", label: "경고 상태", prop: "warning", group: "상태" },
    { kind: "flag", name: "valid", label: "성공 상태", prop: "valid", group: "상태" },
    { kind: "flag", name: "readOnly", label: "읽기 전용", prop: "readOnly", group: "상태" },
    { kind: "flag", name: "disabled", label: "비활성", prop: "disabled", group: "상태" },
    { kind: "text", name: "placeholder", label: "플레이스홀더", default: "문서 제목" },
    { kind: "text", name: "value", label: "값", default: "" },
  ],
  scenes: [
    { id: "base", label: "기본", spread: null, values: {} },
    { id: "sizes", label: "크기 비교", spread: "size", values: {} },
    { id: "variants", label: "스타일 비교", spread: "variant", values: {} },
    { id: "filled", label: "값이 있을 때", spread: null, values: { value: "주간 회의록" } },
    {
      id: "invalid",
      label: "오류 상태",
      spread: null,
      values: { invalid: true, value: "회의록!!" },
    },
    {
      id: "warning",
      label: "경고 상태",
      spread: null,
      values: { warning: true, value: "회의록 초안" },
    },
    {
      id: "valid",
      label: "성공 상태",
      spread: null,
      values: { valid: true, value: "주간 회의록" },
    },
    {
      id: "read-only",
      label: "읽기 전용",
      spread: null,
      values: { readOnly: true, value: "DOC-2024-031" },
    },
    { id: "disabled", label: "비활성", spread: null, values: { disabled: true } },
  ],
};
