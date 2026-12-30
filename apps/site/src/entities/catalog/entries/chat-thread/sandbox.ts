import contract, { type Contract } from "@haekii-studio/ui/contract";
import { SIZE_LABEL } from "../../model/labels";
import { contractControls, type SandboxSpec } from "../../model/sandbox";

export interface ChatThreadValues {
  size: Contract["chatThread"]["size"];
  empty: boolean;
}

export const CHAT_THREAD_TEXT = {
  label: "프로젝트 대화",
  emptyTitle: "무엇을 도와드릴까요?",
  emptyDesc: "문서 요약, 일정 확인, 작업 정리를 바로 요청할 수 있습니다.",
  userMessage: "이번 주 핵심 일정을 정리해 줘.",
  assistantMessage: "화요일 설계 검토와 목요일 배포 준비가 예정되어 있습니다.",
  placeholder: "질문이나 작업 요청",
} as const;

export const CHAT_THREAD_SANDBOX: SandboxSpec = {
  slug: "chat-thread",
  stageWidth: "fill",
  stageMinHeight: "22rem",
  controls: [
    ...contractControls(contract.chatThread, {
      size: {
        label: SIZE_LABEL.label,
        values: { s: "좁게 (S)", m: "보통 (M)", l: "넓게 (L)", full: "전체 폭" },
      },
      empty: { label: "빈 대화 상태", group: "상태" },
    }),
  ],
  scenes: [
    { id: "base", label: "기본", spread: null, values: {} },
    { id: "empty", label: "빈 대화", spread: null, values: { empty: true } },
    { id: "sizes", label: "폭 비교", spread: "size", values: {} },
  ],
};
