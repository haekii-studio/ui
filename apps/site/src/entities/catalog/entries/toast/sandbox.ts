// 토스트 작업대. 색은 디자인 시스템 계약(CSS 머리말)에서 조작을 만들고,
// 여기서는 이름표, 동작 버튼, 띄워 두기, 예시 문구, 프리셋만 적는다.
import contract, { type Contract } from "@haekii-studio/ui/contract";
import { COLOR_LABEL, DEPTH_LABEL, MATERIAL_LABEL } from "../../model/labels";
import { contractControls, type SandboxSpec } from "../../model/sandbox";

/** 토스트 예시 하나의 값. 조작 이름과 같다. */
export interface ToastValues {
  color: Contract["toast"]["color"];
  material: Contract["toast"]["material"] | "";
  depth: Contract["toast"]["depth"] | "";
  action: boolean;
  open: boolean;
}

/** 색마다 띄울 문구. React·Angular 구현의 미리보기와 코드가 같은 글을 쓴다. */
const TEXT: Record<ToastValues["color"], { title: string; description: string; action: string }> = {
  neutral: {
    title: "문서를 저장했습니다",
    description: "방금 고친 내용이 반영되었습니다.",
    action: "되돌리기",
  },
  brand: {
    title: "새 일정이 공유되었습니다",
    description: "주간 회의 일정에 초대받았습니다.",
    action: "열기",
  },
  info: {
    title: "새 업데이트가 있습니다",
    description: "변경 내용을 확인한 뒤 적용해 주세요.",
    action: "보기",
  },
  success: {
    title: "보고서를 보냈습니다",
    description: "받는 사람 세 명에게 전달되었습니다.",
    action: "되돌리기",
  },
  warning: {
    title: "저장 공간이 거의 찼습니다",
    description: "남은 공간이 5% 아래입니다.",
    action: "정리하기",
  },
  danger: {
    title: "저장하지 못했습니다",
    description: "연결을 확인한 뒤 다시 시도해 주세요.",
    action: "다시 시도",
  },
};

export const toastText = (color: ToastValues["color"]) => ({
  trigger: "알림 띄우기",
  ...TEXT[color],
});

/** 예시 값으로 띄울 토스트를 만든다. 띄워 두기면 스스로 닫히지 않게 한다. */
export const toastOptions = (item: ToastValues, onAction: () => void = () => {}) => {
  const text = toastText(item.color);
  return {
    title: text.title,
    description: text.description,
    color: item.color,
    material: item.material || undefined,
    depth: item.depth || undefined,
    action: item.action ? { label: text.action, onClick: onAction } : undefined,
    duration: item.open ? 0 : 5000,
  };
};

export const TOAST_SANDBOX: SandboxSpec = {
  slug: "toast",
  // 토스트는 미리보기 아래 끝에 뜬다. 버튼과 겹치지 않을 만큼 높이를 둔다.
  stageMinHeight: "14rem",
  controls: [
    ...contractControls(contract.toast, {
      color: COLOR_LABEL,
      material: MATERIAL_LABEL,
      depth: DEPTH_LABEL,
    }),
    { kind: "flag", name: "action", label: "동작 버튼", group: "모양" },
    { kind: "flag", name: "open", label: "띄워 두기", group: "보기" },
  ],
  scenes: [
    { id: "base", label: "눌러서 띄우기", spread: null, values: {} },
    { id: "open", label: "띄운 모습", spread: null, values: { open: true } },
    { id: "action", label: "되돌리기", spread: null, values: { action: true, open: true } },
    {
      id: "failed",
      label: "실패 알림",
      spread: null,
      values: { color: "danger", action: true, open: true },
    },
  ],
};
