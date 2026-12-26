// 팝오버 작업대. 면의 재질은 디자인 시스템 계약(CSS 머리말)에서 조작을 만들고,
// 여기서는 이름표, 열어 두기와 텍스트, 프리셋만 적는다.
import contract, { type Contract } from "@haekii-studio/ui/contract";
import { DEPTH_LABEL, MATERIAL_LABEL } from "../../model/labels";
import { contractControls, type SandboxSpec } from "../../model/sandbox";

/** 면 안에 둘 예시 글. */
export const POPOVER_BODY = "표시할 열을 고릅니다.";

/** 팝오버 예시 하나의 값. 조작 이름과 같다. */
export interface PopoverValues {
  placement: Contract["popover"]["placement"];
  material: Contract["popover"]["material"] | "";
  depth: Contract["popover"]["depth"] | "";
  open: boolean;
  trigger: string;
}

export const POPOVER_SANDBOX: SandboxSpec = {
  slug: "popover",
  controls: [
    ...contractControls(contract.popover, {
      placement: {
        label: "방향",
        values: { bottom: "아래", top: "위", start: "시작(왼쪽)", end: "끝(오른쪽)" },
      },
      material: MATERIAL_LABEL,
      depth: DEPTH_LABEL,
    }),
    { kind: "flag", name: "open", label: "열어 두기", group: "보기" },
    { kind: "text", name: "trigger", label: "여는 버튼 텍스트", default: "보기 옵션" },
  ],
  scenes: [
    { id: "open", label: "열린 모습", spread: null, values: { open: true } },
    { id: "closed", label: "눌러서 열기", spread: null, values: {} },
  ],
};
