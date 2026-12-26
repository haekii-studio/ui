// 모달 다이얼로그 작업대. 창 크기는 디자인 시스템 계약(CSS 머리말)에서 조작을 만들고,
// 여기서는 이름표, 열어 두기, 예시 문구, 프리셋만 적는다.
import contract, { type Contract } from "@haekii-studio/ui/contract";
import { DEPTH_LABEL, MATERIAL_LABEL, SIZE_LABEL } from "../../model/labels";
import { contractControls, type SandboxSpec } from "../../model/sandbox";

/** 예시 창의 문구. React·Angular 구현의 미리보기와 코드가 같은 글을 쓴다. */
export const MODAL_DIALOG_TEXT = {
  id: "rename",
  trigger: "이름 바꾸기",
  title: "이름 바꾸기",
  body: "프로젝트의 새 이름을 적어 주세요.",
  field: "프로젝트 이름",
  value: "디자인 시스템",
} as const;

/** 모달 다이얼로그 예시 하나의 값. 조작 이름과 같다. */
export interface ModalDialogValues {
  size: Contract["modalDialog"]["size"];
  placement: Contract["modalDialog"]["placement"];
  material: Contract["modalDialog"]["material"] | "";
  depth: Contract["modalDialog"]["depth"] | "";
  open: boolean;
}

export const MODAL_DIALOG_SANDBOX: SandboxSpec = {
  slug: "modal-dialog",
  stageMinHeight: "22rem",
  controls: [
    ...contractControls(contract.modalDialog, {
      size: SIZE_LABEL,
      placement: { label: "위치", values: { center: "가운데", top: "위쪽" } },
      material: MATERIAL_LABEL,
      depth: DEPTH_LABEL,
    }),
    { kind: "flag", name: "open", label: "열어 두기", group: "보기" },
  ],
  scenes: [
    { id: "base", label: "눌러서 열기", spread: null, values: {} },
    { id: "open", label: "열린 모습", spread: null, values: { open: true } },
    { id: "top", label: "위쪽 고정", spread: null, values: { placement: "top", open: true } },
    { id: "narrow", label: "좁은 창", spread: null, values: { size: "s", open: true } },
    { id: "wide", label: "넓은 창", spread: null, values: { size: "l", open: true } },
  ],
};
