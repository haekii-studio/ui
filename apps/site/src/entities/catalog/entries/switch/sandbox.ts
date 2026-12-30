// 스위치 작업대. 크기는 디자인 시스템 계약(CSS 머리말)에서 조작을 만들고,
// 여기서는 이름표, 상태(켜짐·비활성), 라벨, 프리셋만 적는다.
import contract, { type Contract } from "@haekii-studio/ui/contract";
import { DEPTH_LABEL, SIZE_LABEL } from "../../model/labels";
import { contractControls, type SandboxSpec } from "../../model/sandbox";

/** 스위치 예시 하나의 값. 조작 이름과 같다. */
export interface SwitchValues {
  size: Contract["switch"]["size"];
  depth: Contract["switch"]["depth"] | "";
  checked: boolean;
  invalid: boolean;
  warning: boolean;
  valid: boolean;
  disabled: boolean;
  text: string;
}

export const SWITCH_SANDBOX: SandboxSpec = {
  slug: "switch",
  controls: [
    ...contractControls(contract.switch, {
      size: SIZE_LABEL,
      depth: DEPTH_LABEL,
    }),
    { kind: "flag", name: "checked", label: "켜짐", prop: "checked", group: "상태" },
    { kind: "flag", name: "invalid", label: "오류 상태", prop: "invalid", group: "상태" },
    { kind: "flag", name: "warning", label: "경고 상태", prop: "warning", group: "상태" },
    { kind: "flag", name: "valid", label: "성공 상태", prop: "valid", group: "상태" },
    { kind: "flag", name: "disabled", label: "비활성", prop: "disabled", group: "상태" },
    { kind: "text", name: "text", label: "라벨", default: "알림" },
  ],
  scenes: [
    { id: "base", label: "기본", spread: null, values: {} },
    { id: "sizes", label: "크기 비교", spread: "size", values: { checked: true } },
    { id: "checked", label: "켜짐", spread: null, values: { checked: true } },
    { id: "invalid", label: "오류 상태", spread: null, values: { invalid: true } },
    { id: "disabled", label: "비활성", spread: null, values: { disabled: true, checked: true } },
  ],
};
