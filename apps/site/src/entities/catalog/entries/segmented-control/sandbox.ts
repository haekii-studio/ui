// 세그먼트 컨트롤 작업대. 크기는 디자인 시스템 계약(CSS 머리말)에서 조작을 만들고,
// 여기서는 이름표, 계약 밖의 조작(전체 너비·비활성·예시 선택지 묶음), 프리셋만 적는다.
import contract, { type Contract } from "@haekii-studio/ui/contract";
import { DEPTH_LABEL, SIZE_LABEL } from "../../model/labels";
import { contractControls, type SandboxSpec } from "../../model/sandbox";

/** 예시 선택지 묶음. React·Angular 구현의 미리보기와 코드가 같은 묶음을 쓴다. */
export const SEGMENT_SETS = {
  view: {
    label: "보기",
    options: [
      { value: "list", label: "목록" },
      { value: "card", label: "카드" },
      { value: "table", label: "표" },
    ],
  },
  period: {
    label: "기간",
    options: [
      { value: "day", label: "일간" },
      { value: "week", label: "주간" },
      { value: "month", label: "월간" },
      { value: "year", label: "연간" },
    ],
  },
} as const;

/** 세그먼트 컨트롤 예시 하나의 값. 조작 이름과 같다. */
export interface SegmentedControlValues {
  size: Contract["segmentedControl"]["size"];
  fit: Contract["segmentedControl"]["fit"];
  depth: Contract["segmentedControl"]["depth"] | "";
  /** 줄 폭을 채운다. 속성이 아니라 CSS width로 준다 */
  fullWidth: boolean;
  disabled: boolean;
  set: keyof typeof SEGMENT_SETS;
}

export const SEGMENTED_CONTROL_SANDBOX: SandboxSpec = {
  slug: "segmented-control",
  controls: [
    ...contractControls(contract.segmentedControl, {
      size: SIZE_LABEL,
      fit: { label: "칸 폭", values: { equal: "균등", content: "내용 맞춤" } },
      depth: DEPTH_LABEL,
    }),
    { kind: "flag", name: "fullWidth", label: "전체 너비", group: "모양" },
    {
      kind: "enum",
      name: "set",
      label: "선택지",
      options: [
        { value: "view", label: "보기 전환" },
        { value: "period", label: "기간" },
      ],
      default: "view",
    },
    { kind: "flag", name: "disabled", label: "비활성", prop: "disabled", group: "동작" },
  ],
  scenes: [
    { id: "base", label: "기본", spread: null, values: {} },
    { id: "sizes", label: "크기 비교", spread: "size", values: {} },
    { id: "period", label: "기간 선택", spread: null, values: { set: "period" } },
    { id: "full-width", label: "설정 패널", spread: null, values: { fullWidth: true } },
    { id: "disabled", label: "비활성", spread: null, values: { disabled: true } },
  ],
};
