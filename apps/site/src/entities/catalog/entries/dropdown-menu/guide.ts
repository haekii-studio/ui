import type { ComponentGuide } from "../../model/types";

// 드롭다운 메뉴의 쓰임 안내.
export const DROPDOWN_MENU_GUIDE: ComponentGuide = {
  slug: "dropdown-menu",
  name: "드롭다운 메뉴(Dropdown Menu)",
  summary:
    "이름 바꾸기·복제·삭제처럼 한 대상에 할 수 있는 동작이 여러 개일 때, 버튼 하나 아래에 모아 펼쳐 보입니다.",
  whenToUse: [
    "한 대상에 할 수 있는 동작이 서너 개 이상이라 버튼으로 모두 늘어놓기 어려울 때",
    "자주 쓰지 않는 동작을 화면에서 치워 두고 싶을 때",
  ],
  whenNotToUse: [
    "값을 골라 남겨야 할 때. 셀렉트를 씁니다.",
    "동작이 한두 개뿐일 때. 버튼으로 바로 보입니다.",
    "페이지를 옮겨 다니는 링크 모음일 때. 탐색 메뉴를 씁니다.",
  ],
  alternatives: [
    { name: "버튼", reason: "동작이 한두 개라 바로 보여 줄 때" },
    { name: "셀렉트", reason: "고른 값이 남아야 할 때" },
    { name: "팝오버", reason: "동작 대신 간단한 설정이나 정보를 띄울 때" },
  ],
  accessibility: [
    "menu·menuitem 역할과 여는 버튼의 펼침 상태를 붙여, 스크린 리더가 메뉴임을 알립니다.",
    "열면 첫 항목에 초점이 가고, 닫으면 여는 버튼으로 돌아옵니다.",
    "좁은 화면(<= 767px)에서는 presentation 기본값(auto)으로 메뉴가 하단 시트로 열리고, 가림막 누르기와 아래 끌기로 닫힙니다.",
    "삭제처럼 위험한 항목은 색과 함께 글자로도 일어날 일을 적습니다.",
  ],
  keyboard: [
    { keys: "Enter · Space · ↓", action: "메뉴를 열고 첫 항목으로 갑니다" },
    { keys: "↑ · ↓", action: "항목을 옮깁니다. 비활성 항목은 건너뜁니다" },
    { keys: "글자", action: "그 글자로 시작하는 항목으로 갑니다" },
    { keys: "Esc", action: "메뉴를 닫고 여는 버튼으로 돌아갑니다" },
  ],
};
