// 구분선 작업대. 방향·선 모양은 디자인 시스템 계약(CSS 머리말)에서 조작을 만들고,
// 여기서는 이름표, 가운데 글 켜기, 세로선 양옆 글, 프리셋만 적는다.
import contract, { type Contract } from "@haekii-studio/ui/contract";
import { contractControls, type SandboxSpec } from "../../model/sandbox";

/** 구분선 예시 하나의 값. 조작 이름과 같다. */
export interface DividerValues {
  orientation: Contract["divider"]["orientation"];
  variant: Contract["divider"]["variant"];
  /** 가로선 가운데에 글을 둔다 */
  label: boolean;
}

/** 예시 문구. React·Angular 구현의 미리보기와 코드가 같은 글을 쓴다. */
export const DIVIDER_TEXT = {
  label: "또는",
  /** 세로선이 나누는 양옆 글. 도구 막대의 두 묶음처럼 보인다. */
  sides: ["보기", "정렬"],
  /** 세로선을 담는 줄의 배치. 세로선이 줄 높이만큼 늘어난다. */
  rowStyle: "display: flex; align-items: center; gap: 0.75rem",
} as const;

export const DIVIDER_SANDBOX: SandboxSpec = {
  slug: "divider",
  stageWidth: "fill",
  controls: [
    ...contractControls(contract.divider, {
      orientation: {
        label: "방향",
        values: { horizontal: "가로", vertical: "세로" },
      },
      variant: {
        label: "모양",
        values: { solid: "실선", dashed: "파선", dotted: "점선", wavy: "물결" },
      },
    }),
    { kind: "flag", name: "label", label: "가운데 글", group: "내용" },
  ],
  scenes: [
    { id: "base", label: "가로선", spread: null, values: {} },
    { id: "orientations", label: "방향 비교", spread: "orientation", values: {} },
    { id: "variants", label: "선 모양", spread: "variant", values: {} },
    { id: "label", label: "가운데 글", spread: null, values: { label: true } },
  ],
};
