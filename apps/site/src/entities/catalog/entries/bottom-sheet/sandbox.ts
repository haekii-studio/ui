// 바텀 시트 작업대. 백드롭·재질은 디자인 시스템 계약(CSS 머리말)에서 조작을 만들고,
// 여기서는 이름표, 비모달·긴 내용·열어 두기, 예시 문구, 프리셋만 적는다.
// 시트 높이는 속성이 아니라 내용이 정하므로, 긴 내용 예시로 상한에서 본문만 스크롤되는 모습을 보인다.
import contract, { type Contract } from "@haekii-studio/ui/contract";
import { DEPTH_LABEL, MATERIAL_LABEL } from "../../model/labels";
import { contractControls, type SandboxSpec } from "../../model/sandbox";

/** 견본 시트의 문구. React·Angular 구현의 무대와 코드가 같은 글을 쓴다. */
export const BOTTOM_SHEET_TEXT = {
  id: "share-sheet",
  trigger: "공유 방법",
  title: "공유 방법 고르기",
  body: "문서를 보낼 방법을 골라 주세요.",
  options: ["링크 복사", "메일로 보내기", "메시지로 보내기"],
  /** 긴 내용 예시의 선택지. 시트가 화면 상한에 닿아 본문만 스크롤될 만큼 둔다. */
  longOptions: [
    "링크 복사",
    "메일로 보내기",
    "메시지로 보내기",
    "팀 채널에 올리기",
    "일정에 첨부하기",
    "작업에 첨부하기",
    "프로젝트 폴더에 저장",
    "보관함에 저장",
    "PDF로 내보내기",
    "인쇄하기",
    "읽기 전용 링크 만들기",
    "편집 권한 링크 만들기",
    "만료 기한 있는 링크 만들기",
    "QR 코드 만들기",
    "내 기기로 내려받기",
  ],
} as const;

/** 예시 값에 맞는 선택지 목록. React·Angular 구현의 무대와 코드가 같은 목록을 쓴다. */
export const bottomSheetOptions = (values: { long?: boolean }): readonly string[] =>
  values.long ? BOTTOM_SHEET_TEXT.longOptions : BOTTOM_SHEET_TEXT.options;

/** 바텀 시트 예시 하나의 값. 조작 이름과 같다. */
export interface BottomSheetValues {
  backdrop: Contract["bottomSheet"]["backdrop"];
  material: Contract["bottomSheet"]["material"] | "";
  depth: Contract["bottomSheet"]["depth"] | "";
  nonModal: boolean;
  long: boolean;
  open: boolean;
}

export const BOTTOM_SHEET_SANDBOX: SandboxSpec = {
  slug: "bottom-sheet",
  stageMinHeight: "26rem",
  controls: [
    ...contractControls(contract.bottomSheet, {
      backdrop: { label: "백드롭", values: { dimmed: "어둡게", transparent: "투명" } },
      material: MATERIAL_LABEL,
      depth: DEPTH_LABEL,
    }),
    {
      kind: "flag",
      name: "nonModal",
      label: "뒤 화면 함께 쓰기",
      prop: "nonModal",
      group: "동작",
    },
    { kind: "flag", name: "long", label: "긴 내용(내부 스크롤)", group: "보기" },
    { kind: "flag", name: "open", label: "열어 두기", group: "보기" },
  ],
  scenes: [
    { id: "base", label: "눌러서 열기", spread: null, values: {} },
    { id: "open", label: "열린 모습", spread: null, values: { open: true } },
    {
      id: "transparent",
      label: "투명 백드롭",
      spread: null,
      values: { backdrop: "transparent", open: true },
    },
    { id: "long", label: "긴 내용(내부 스크롤)", spread: null, values: { long: true, open: true } },
  ],
};
