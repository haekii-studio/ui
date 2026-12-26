// 얼럿 다이얼로그 샌드박스. 면의 재질은 계약에서, 여기서는 열어 두기와 쓰임 장면만 적는다.
import contract, { type Contract } from "@haekii-studio/ui/contract";
import { DEPTH_LABEL, MATERIAL_LABEL } from "../../model/labels";
import { contractControls, type SandboxSpec } from "../../model/sandbox";

/** 견본 창의 문구. React·Angular 구현의 무대와 코드가 같은 글을 쓴다. */
export const ALERT_DIALOG_TEXT = {
  id: "delete-project",
  trigger: "프로젝트 삭제",
  label: "프로젝트 삭제",
  title: "프로젝트를 삭제할까요?",
  bodyId: "delete-project-body",
  body: "프로젝트와 안의 문서가 모두 지워지고, 되돌릴 수 없습니다.",
  confirm: "삭제",
} as const;

/** 얼럿 다이얼로그 견본 하나의 값. 조작 이름과 같다. */
export interface AlertDialogValues {
  material: Contract["alertDialog"]["material"] | "";
  depth: Contract["alertDialog"]["depth"] | "";
  open: boolean;
}

export const ALERT_DIALOG_SANDBOX: SandboxSpec = {
  slug: "alert-dialog",
  stageMinHeight: "18rem",
  controls: [
    ...contractControls(contract.alertDialog, { material: MATERIAL_LABEL, depth: DEPTH_LABEL }),
    { kind: "flag", name: "open", label: "열어 두기", group: "보기" },
  ],
  scenes: [
    { id: "base", label: "눌러서 열기", spread: null, values: {} },
    { id: "open", label: "열린 모습", spread: null, values: { open: true } },
  ],
};
