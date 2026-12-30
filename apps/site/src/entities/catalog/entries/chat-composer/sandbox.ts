import contract, { type Contract } from "@haekii-studio/ui/contract";
import { DEPTH_LABEL, MATERIAL_LABEL, SIZE_LABEL } from "../../model/labels";
import { contractControls, type SandboxSpec } from "../../model/sandbox";

export interface ChatComposerValues {
  size: Contract["chatComposer"]["size"];
  material: Contract["chatComposer"]["material"];
  depth: Contract["chatComposer"]["depth"] | "";
  value: string;
  streaming: boolean;
  invalid: boolean;
  warning: boolean;
  valid: boolean;
  required: boolean;
  disabled: boolean;
  withToolbar: boolean;
}

export const CHAT_COMPOSER_TEXT = {
  placeholder: "질문이나 작업 요청 (/ 명령어)",
  sampleValue: "이번 분기 프로젝트 진행 상황을 표로 요약해 줘",
  startLabel: "/ 명령",
  endLabel: "표준 모델",
  footer: "Enter 전송 · Shift+Enter 줄바꿈",
} as const;

export const CHAT_COMPOSER_SANDBOX: SandboxSpec = {
  slug: "chat-composer",
  stageWidth: "fill",
  controls: [
    ...contractControls(contract.chatComposer, {
      size: SIZE_LABEL,
      material: MATERIAL_LABEL,
      depth: DEPTH_LABEL,
      streaming: { label: "응답 생성 중", group: "상태" },
      disabled: { label: "비활성", group: "상태" },
      invalid: { label: "오류 상태", group: "상태" },
      warning: { label: "경고 상태", group: "상태" },
      valid: { label: "성공 상태", group: "상태" },
      required: { label: "필수", group: "상태" },
    }),
    { kind: "flag", name: "withToolbar", label: "도구 · 보조 바", group: "구성" },
    { kind: "text", name: "value", label: "입력 값", default: "" },
  ],
  scenes: [
    { id: "base", label: "기본", spread: null, values: { withToolbar: true } },
    { id: "sizes", label: "크기", spread: "size", values: {} },
    { id: "materials", label: "재질", spread: "material", values: { withToolbar: true } },
    { id: "invalid", label: "오류 상태", spread: null, values: { invalid: true } },
    { id: "streaming", label: "응답 중", spread: null, values: { streaming: true } },
  ],
};
