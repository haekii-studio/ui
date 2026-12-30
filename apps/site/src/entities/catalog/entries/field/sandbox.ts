// 폼 필드 작업대. 배치와 상태(필수·오류 상태·비활성)는 디자인 시스템 계약(CSS 머리말)에서 조작을 만들고,
// 여기서는 이름표, 안에 넣을 입력 칸 종류, 묶음 켜기, 예시 문구, 프리셋만 적는다.
import contract, { type Contract } from "@haekii-studio/ui/contract";
import { SIZE_LABEL } from "../../model/labels";
import { contractControls, type SandboxSpec } from "../../model/sandbox";

type ControlKind = "text-field" | "textarea" | "select";

/** 폼 필드 예시 하나의 값. 조작 이름과 같다. */
export interface FieldValues {
  orientation: Contract["field"]["orientation"];
  size: Contract["field"]["size"];
  invalid: boolean;
  warning: boolean;
  valid: boolean;
  disabled: boolean;
  required: boolean;
  /** 글자 수 카운터 표시 */
  showCounter: boolean;
  /** 안에 넣을 입력 칸 */
  control: ControlKind;
  /** 필드 셋을 묶음으로 쌓는다 */
  group: boolean;
}

/** 입력 칸 종류마다 쓰는 문구. React·Angular 구현의 미리보기와 코드가 같은 글을 쓴다. */
const FIELD_TEXT: Record<
  ControlKind,
  {
    label: string;
    name: string;
    description: string;
    error: string;
    warning: string;
    success: string;
    counter: string;
    placeholder?: string;
  }
> = {
  "text-field": {
    label: "프로젝트 이름",
    name: "name",
    description: "팀원에게 보이는 이름입니다.",
    error: "프로젝트 이름을 입력해 주세요.",
    warning: "비슷한 이름의 프로젝트가 있습니다.",
    success: "사용할 수 있는 이름입니다.",
    counter: "12 / 40",
    placeholder: "예: 3분기 문서 정리",
  },
  textarea: {
    label: "프로젝트 설명",
    name: "summary",
    description: "목표와 범위를 두세 줄로 적습니다.",
    error: "설명을 10자 이상 적어 주세요.",
    warning: "권장 길이보다 조금 짧습니다.",
    success: "설명이 충분히 입력되었습니다.",
    counter: "48 / 200",
    placeholder: "목표와 범위 요약",
  },
  select: {
    label: "공개 범위",
    name: "visibility",
    description: "나중에 설정에서 바꿀 수 있습니다.",
    error: "공개 범위를 골라 주세요.",
    warning: "전체 공개로 설정하면 모든 구성원이 봅니다.",
    success: "팀 공개로 설정되었습니다.",
    counter: "",
  },
};

/** 셀렉트 필드의 보기. */
export const FIELD_OPTIONS = [
  { value: "team", label: "팀 전체" },
  { value: "private", label: "나만" },
  { value: "link", label: "링크가 있는 사람" },
] as const;

/** 그릴 필드 하나. 묶음이면 입력 칸 종류마다 하나씩 셋이다. */
export interface FieldItem {
  control: ControlKind;
  label: string;
  name: string;
  description: string;
  /** 오류 상태일 때만 있다 */
  error?: string;
  /** 경고 상태이고 오류가 아닐 때 있다 */
  warningMessage?: string;
  /** 성공 상태이고 오류·경고가 아닐 때 있다 */
  successMessage?: string;
  /** 카운터가 켜져 있고 문구가 있을 때 있다 */
  counter?: string;
  placeholder?: string;
  orientation: FieldValues["orientation"];
  size: Contract["field"]["size"];
  required: boolean;
  disabled: boolean;
}

/** 예시 값을 그릴 필드 목록으로 바꾼다. 묶음은 이름 필드만 필수로 두어 여러 필드 사이의 차이를 보인다. */
export function fieldItems(item: FieldValues): FieldItem[] {
  const make = (control: ControlKind, required: boolean): FieldItem => {
    const text = FIELD_TEXT[control];
    const isInvalid = item.invalid;
    const isWarning = !isInvalid && item.warning;
    const isValid = !isInvalid && !isWarning && item.valid;
    return {
      control,
      label: text.label,
      name: text.name,
      description: text.description,
      error: isInvalid ? text.error : undefined,
      warningMessage: isWarning ? text.warning : undefined,
      successMessage: isValid ? text.success : undefined,
      counter: item.showCounter && text.counter ? text.counter : undefined,
      placeholder: text.placeholder,
      orientation: item.orientation,
      size: item.size,
      required,
      disabled: item.disabled,
    };
  };
  if (!item.group) return [make(item.control, item.required)];
  return (["text-field", "textarea", "select"] as const).map((control) =>
    make(control, item.required || control === "text-field"),
  );
}

export const FIELD_SANDBOX: SandboxSpec = {
  slug: "field",
  stageWidth: "fill",
  controls: [
    ...contractControls(contract.field, {
      orientation: { label: "배치", values: { vertical: "세로", horizontal: "가로" } },
      size: SIZE_LABEL,
      invalid: { label: "오류 상태", group: "상태" },
      warning: { label: "경고 상태", group: "상태" },
      valid: { label: "성공 상태", group: "상태" },
      disabled: { label: "비활성", group: "상태" },
      required: { label: "필수", group: "상태" },
    }),
    { kind: "flag", name: "showCounter", label: "카운터 표시", prop: "counter", group: "내용" },
    {
      kind: "enum",
      name: "control",
      label: "입력 칸",
      options: [
        { value: "text-field", label: "텍스트 필드" },
        { value: "textarea", label: "텍스트 영역" },
        { value: "select", label: "셀렉트" },
      ],
      default: "text-field",
    },
    { kind: "flag", name: "group", label: "필드 묶음", group: "내용" },
  ],
  scenes: [
    { id: "base", label: "기본", spread: null, values: {} },
    { id: "orientations", label: "배치 비교", spread: "orientation", values: {} },
    { id: "required", label: "필수", spread: null, values: { required: true } },
    { id: "invalid", label: "오류 상태", spread: null, values: { invalid: true } },
    { id: "warning", label: "경고 상태", spread: null, values: { warning: true } },
    { id: "valid", label: "성공 상태", spread: null, values: { valid: true } },
    { id: "counter", label: "카운터", spread: null, values: { showCounter: true } },
    { id: "group", label: "필드 묶음", spread: null, values: { group: true } },
  ],
};
