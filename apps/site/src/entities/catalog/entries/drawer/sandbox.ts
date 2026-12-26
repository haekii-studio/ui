// 드로어 작업대. 위치는 디자인 시스템 계약(CSS 머리말)에서 조작을 만들고,
// 여기서는 이름표, 열어 두기, 프리셋만 적는다.
import contract, { type Contract } from "@haekii-studio/ui/contract";
import { DEPTH_LABEL, MATERIAL_LABEL } from "../../model/labels";
import { contractControls, type SandboxSpec } from "../../model/sandbox";

/** 드로어 예시 하나의 값. 조작 이름과 같다. */
export interface DrawerValues {
  placement: Contract["drawer"]["placement"];
  material: Contract["drawer"]["material"] | "";
  depth: Contract["drawer"]["depth"] | "";
  open: boolean;
}

/** 예시 패널의 id. 위치를 펼쳐 여러 개를 놓을 때는 위치 이름을 붙여 겹치지 않게 한다. */
export const drawerId = (placement: string, spread: boolean) =>
  spread ? `filters-${placement}` : "filters";

export const DRAWER_SANDBOX: SandboxSpec = {
  slug: "drawer",
  controls: [
    ...contractControls(contract.drawer, {
      placement: { label: "위치", values: { end: "끝(오른쪽)", start: "시작(왼쪽)" } },
      material: MATERIAL_LABEL,
      depth: DEPTH_LABEL,
    }),
    { kind: "flag", name: "open", label: "열어 두기", group: "보기" },
  ],
  scenes: [
    { id: "base", label: "눌러서 열기", spread: null, values: {} },
    { id: "placements", label: "위치 비교", spread: "placement", values: {} },
    { id: "open", label: "열린 모습", spread: null, values: { open: true } },
    {
      id: "start",
      label: "시작(왼쪽)에서",
      spread: null,
      values: { placement: "start", open: true },
    },
  ],
};
