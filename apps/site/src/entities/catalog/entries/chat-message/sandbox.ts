import contract, { type Contract } from "@haekii-studio/ui/contract";
import { DEPTH_LABEL, SIZE_LABEL } from "../../model/labels";
import { contractControls, type SandboxSpec } from "../../model/sandbox";

export interface ChatMessageValues {
  sender: Contract["chatMessage"]["sender"];
  variant: Contract["chatMessage"]["variant"];
  size: Contract["chatMessage"]["size"];
  depth: Contract["chatMessage"]["depth"] | "";
  grouped: boolean;
  withFooter: boolean;
}

export const CHAT_MESSAGE_TEXT: Record<
  ChatMessageValues["sender"],
  { body: string; footer: string }
> = {
  assistant: {
    body: "지난 회의에서 확정된 일정 2건을 정리했습니다. 화요일에는 설계 검토, 목요일에는 배포 준비가 예정되어 있습니다.",
    footer: "14:12 · 표준 모델",
  },
  user: {
    body: "이번 주 핵심 일정과 담당자를 간단히 정리해 줘.",
    footer: "14:11",
  },
  system: {
    body: "오늘 14:10에 새 대화가 시작되었습니다.",
    footer: "",
  },
};

export const CHAT_MESSAGE_SANDBOX: SandboxSpec = {
  slug: "chat-message",
  stageWidth: "fill",
  controls: [
    ...contractControls(contract.chatMessage, {
      sender: {
        label: "발화 주체",
        values: { assistant: "어시스턴트", user: "사용자", system: "시스템" },
      },
      variant: {
        label: "스타일",
        values: { plain: "플레인(캔버스)", bubble: "말풍선" },
      },
      size: SIZE_LABEL,
      depth: DEPTH_LABEL,
      grouped: { label: "연속 묶음", group: "상태" },
    }),
    { kind: "flag", name: "withFooter", label: "푸터 표시", group: "구성" },
  ],
  scenes: [
    { id: "base", label: "기본", spread: null, values: {} },
    { id: "senders", label: "발화 주체", spread: "sender", values: {} },
    { id: "variants", label: "스타일", spread: "variant", values: {} },
    { id: "sizes", label: "크기", spread: "size", values: {} },
  ],
};
