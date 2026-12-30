// 시간 선택기 작업대. 스타일·크기·재질·입체감은 디자인 시스템 계약(CSS 머리말)에서 조작을 만들고,
// 여기서는 시간 표시 방식·분 간격·상태·인라인 패널·선택 범위·고정 예시 시각을 적는다.
import contract, { type Contract } from "@haekii-studio/ui/contract";
import {
  DEPTH_LABEL,
  MATERIAL_LABEL,
  PRESENTATION_LABEL,
  SIZE_LABEL,
  VARIANT_LABEL,
} from "../../model/labels";
import { contractControls, type SandboxSpec } from "../../model/sandbox";

/** React·Angular 구현의 예시와 코드가 함께 쓰는 글과 시각. */
export const TIME_PICKER_TEXT = {
  label: "회의 시간",
  name: "meetingTime",
  placeholder: "시간 선택",
  value: "09:30",
  min: "09:00",
  max: "18:00",
} as const;

/** 시간 선택기 예시 하나의 값. 조작 이름과 같다. */
export interface TimePickerValues {
  variant: Contract["timePicker"]["variant"];
  size: Contract["timePicker"]["size"];
  material: Contract["timePicker"]["material"] | "";
  depth: Contract["timePicker"]["depth"] | "";
  presentation: Contract["timePicker"]["presentation"];
  hourCycle: "12" | "24";
  step: "1" | "5" | "15" | "30";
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
export const timePickerRange = (values: TimePickerValues): { min?: string; max?: string } =>
  values.limited ? { min: TIME_PICKER_TEXT.min, max: TIME_PICKER_TEXT.max } : {};

export const TIME_PICKER_SANDBOX: SandboxSpec = {
  slug: "time-picker",
  stageAlign: "start",
  stageMinHeight: "24rem",
  stageWidth: "fill",
  controls: [
    ...contractControls(contract.timePicker, {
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
    {
      kind: "enum",
      name: "hourCycle",
      label: "시간 표기",
      prop: "hourCycle",
      default: "12",
      options: [
        { value: "12", label: "12시간제" },
        { value: "24", label: "24시간제" },
      ],
    },
    {
      kind: "enum",
      name: "step",
      label: "분 간격",
      prop: "step",
      default: "15",
      options: [
        { value: "1", label: "1분" },
        { value: "5", label: "5분" },
        { value: "15", label: "15분" },
        { value: "30", label: "30분" },
      ],
    },
    { kind: "flag", name: "disabled", label: "비활성", prop: "disabled", group: "상태" },
    { kind: "flag", name: "inline", label: "인라인 패널", prop: "inline", group: "배치" },
    { kind: "flag", name: "limited", label: "선택 범위 제한", prop: "min", group: "배치" },
    { kind: "text", name: "value", label: "값", default: "" },
  ],
  scenes: [
    { id: "base", label: "기본", spread: null, values: {} },
    {
      id: "filled",
      label: "값이 있을 때",
      spread: null,
      values: { value: TIME_PICKER_TEXT.value },
    },
    {
      id: "variants",
      label: "스타일 비교",
      spread: "variant",
      values: { value: TIME_PICKER_TEXT.value },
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
      label: "인라인 패널",
      spread: null,
      values: { inline: true, value: TIME_PICKER_TEXT.value },
    },
  ],
};
