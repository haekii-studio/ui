// 날짜 선택기 작업대. 스타일·크기·재질은 디자인 시스템 계약(CSS 머리말)에서 조작을 만들고,
// 여기서는 이름표, 상태(오류 상태·비활성), 인라인 달력과 선택 범위, 고정 예시 날짜만 적는다.
// 예시 날짜는 오늘에 따라 문서가 달라지지 않도록 고정한다.
import contract, { type Contract } from "@haekii-studio/ui/contract";
import {
  DEPTH_LABEL,
  MATERIAL_LABEL,
  PRESENTATION_LABEL,
  SIZE_LABEL,
  VARIANT_LABEL,
} from "../../model/labels";
import { contractControls, type SandboxSpec } from "../../model/sandbox";

/** React·Angular 구현의 예시와 코드가 함께 쓰는 글과 날짜. */
export const DATE_PICKER_TEXT = {
  label: "마감일",
  name: "due",
  placeholder: "마감일 선택",
  /** 예시에 넣는 고정 날짜. */
  value: "2026-06-15",
  /** 선택 범위 예시. 예시 날짜가 든 주 앞뒤로 둔다. */
  min: "2026-06-08",
  max: "2026-06-26",
} as const;

/** 날짜 선택기 예시 하나의 값. 조작 이름과 같다. */
export interface DatePickerValues {
  variant: Contract["datePicker"]["variant"];
  size: Contract["datePicker"]["size"];
  material: Contract["datePicker"]["material"] | "";
  depth: Contract["datePicker"]["depth"] | "";
  presentation: Contract["datePicker"]["presentation"];
  invalid: boolean;
  warning: boolean;
  valid: boolean;
  required: boolean;
  disabled: boolean;
  inline: boolean;
  limited: boolean;
  value: string;
}

/** 선택 범위를 켠 예시의 min·max. 끄면 둘 다 없다. */
export const datePickerRange = (values: DatePickerValues): { min?: string; max?: string } =>
  values.limited ? { min: DATE_PICKER_TEXT.min, max: DATE_PICKER_TEXT.max } : {};

export const DATE_PICKER_SANDBOX: SandboxSpec = {
  slug: "date-picker",
  // 펼친 달력이 미리보기에 잘리지 않게, 예시를 위쪽에 두고 아래 공간을 남긴다.
  stageAlign: "start",
  stageMinHeight: "26rem",
  stageWidth: "fill",
  controls: [
    ...contractControls(contract.datePicker, {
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
    { kind: "flag", name: "disabled", label: "비활성", prop: "disabled", group: "상태" },
    { kind: "flag", name: "inline", label: "인라인 달력", prop: "inline", group: "배치" },
    { kind: "flag", name: "limited", label: "선택 범위 제한", prop: "min", group: "배치" },
    { kind: "text", name: "value", label: "값", default: "" },
  ],
  scenes: [
    { id: "base", label: "기본", spread: null, values: {} },
    {
      id: "filled",
      label: "값이 있을 때",
      spread: null,
      values: { value: DATE_PICKER_TEXT.value },
    },
    {
      id: "variants",
      label: "스타일 비교",
      spread: "variant",
      values: { value: DATE_PICKER_TEXT.value },
    },
    { id: "sizes", label: "크기 비교", spread: "size", values: {} },
    {
      id: "invalid",
      label: "오류 상태",
      spread: null,
      values: { invalid: true, required: true },
    },
    {
      id: "inline",
      label: "인라인 달력",
      spread: null,
      values: { inline: true, value: DATE_PICKER_TEXT.value },
    },
  ],
};
