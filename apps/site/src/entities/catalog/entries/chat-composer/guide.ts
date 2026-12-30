import type { ComponentGuide } from "../../model/types";

export const CHAT_COMPOSER_GUIDE: ComponentGuide = {
  slug: "chat-composer",
  name: "채팅 입력기(Chat Composer)",
  summary:
    "자동 높이 여러 줄 입력 칸과 도구 모음, 원형 전송·중지 버튼을 한 면에 묶은 대화용 입력기입니다.",
  whenToUse: [
    "AI 대화나 팀 채팅 하단에 모델 선택·첨부·전송/중지 버튼을 함께 둔 입력기가 필요할 때",
    "Enter 전송·Shift+Enter 줄바꿈과 IME 안전 처리, 위쪽 명령 팝업·아래쪽 보조 바를 조합할 때",
  ],
  whenNotToUse: [
    "일반 폼의 설명이나 메모를 입력할 때. 텍스트 영역(Textarea)을 씁니다.",
    "한 줄 검색어나 제목만 받을 때. 텍스트 필드(Text Field)를 씁니다.",
  ],
  alternatives: [
    { name: "텍스트 영역", reason: "도구 모음이나 전송 버튼 없이 여러 줄 글만 입력할 때" },
    { name: "채팅 스레드", reason: "입력기와 대화 목록을 한 화면 틀로 묶을 때" },
  ],
  accessibility: [
    "내부 입력 칸에 접근성 이름을 제공하고, 전송·중지 버튼에도 상태별 이름을 둡니다.",
    "플레이스홀더는 지시형 문장 대신 명사구 예시로 적습니다.",
    "오류·경고·성공·필수 상태가 폼 필드와 자동으로 이어지며, 입력 시작 시 높이가 부드럽게 맞춰집니다.",
    "한글 조합 중에는 Enter가 전송으로 가로채지지 않습니다.",
  ],
  keyboard: [
    { keys: "Enter", action: "입력된 메시지를 전송합니다(한글 조합 중 제외)" },
    { keys: "Shift + Enter", action: "줄을 바꿉니다" },
  ],
};
