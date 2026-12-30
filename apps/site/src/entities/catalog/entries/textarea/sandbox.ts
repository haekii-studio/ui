// 텍스트 영역 작업대. 스타일·크기·크기 조절은 디자인 시스템 계약(CSS 머리말)에서 조작을 만들고,
// 여기서는 이름표, 상태(오류 상태·읽기 전용·비활성), 글자, 프리셋만 적는다.
import contract, { type Contract } from "@haekii-studio/ui/contract";
import { DEPTH_LABEL, SIZE_LABEL, VARIANT_LABEL } from "../../model/labels";
import { contractControls, type SandboxSpec } from "../../model/sandbox";

/** 텍스트 영역 예시 하나의 값. 조작 이름과 같다. */
export interface TextareaValues {
  variant: Contract["textarea"]["variant"];
  size: Contract["textarea"]["size"];
  depth: Contract["textarea"]["depth"] | "";
  resize: Contract["textarea"]["resize"];
  invalid: boolean;
  warning: boolean;
  valid: boolean;
  readOnly: boolean;
  disabled: boolean;
  placeholder: string;
  value: string;
}

/** 예시 문구. React·Angular 구현의 미리보기와 코드가 같은 글을 쓴다. */
export const TEXTAREA_TEXT = {
  label: "회의 메모",
  name: "notes",
  /** 값이 있을 때 넣는 여러 줄 메모. */
  notes: "다음 주 배포 일정 확정\n문서 검토는 목요일까지 마치기",
  /** 오류 상태에 넣는 짧은 글. */
  short: "확정",
  /** 읽기 전용에 넣는 지난 회의 기록. */
  record: "3월 4일 회의에서 정한 범위로 진행합니다.",
} as const;

export const TEXTAREA_SANDBOX: SandboxSpec = {
  slug: "textarea",
  stageWidth: "fill",
  controls: [
    ...contractControls(contract.textarea, {
      variant: VARIANT_LABEL,
      size: SIZE_LABEL,
      depth: DEPTH_LABEL,
      resize: {
        label: "크기 조절",
        values: { vertical: "세로로 조절", none: "고정", auto: "내용에 맞춤" },
      },
    }),
    { kind: "flag", name: "invalid", label: "오류 상태", prop: "invalid", group: "상태" },
    { kind: "flag", name: "warning", label: "경고 상태", prop: "warning", group: "상태" },
    { kind: "flag", name: "valid", label: "성공 상태", prop: "valid", group: "상태" },
    { kind: "flag", name: "readOnly", label: "읽기 전용", prop: "readOnly", group: "상태" },
    { kind: "flag", name: "disabled", label: "비활성", prop: "disabled", group: "상태" },
    { kind: "text", name: "placeholder", label: "플레이스홀더", default: "회의에서 정한 내용" },
    { kind: "text", name: "value", label: "값", default: "" },
  ],
  scenes: [
    { id: "base", label: "기본", spread: null, values: {} },
    { id: "sizes", label: "크기 비교", spread: "size", values: {} },
    { id: "variants", label: "스타일 비교", spread: "variant", values: {} },
    { id: "resizes", label: "크기 조절 비교", spread: "resize", values: {} },
    { id: "filled", label: "값이 있을 때", spread: null, values: { value: TEXTAREA_TEXT.notes } },
    {
      id: "invalid",
      label: "오류 상태",
      spread: null,
      values: { invalid: true, value: TEXTAREA_TEXT.short },
    },
    {
      id: "warning",
      label: "경고 상태",
      spread: null,
      values: { warning: true, value: "배포 일정 논의 중" },
    },
    {
      id: "valid",
      label: "성공 상태",
      spread: null,
      values: { valid: true, value: TEXTAREA_TEXT.notes },
    },
    {
      id: "read-only",
      label: "읽기 전용",
      spread: null,
      values: { readOnly: true, value: TEXTAREA_TEXT.record },
    },
    { id: "disabled", label: "비활성", spread: null, values: { disabled: true } },
  ],
};
