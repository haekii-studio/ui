import type { ComponentGuide } from "../../model/types";

// 더 보기 버튼의 쓰임 안내.
export const LOAD_MORE_GUIDE: ComponentGuide = {
  slug: "load-more",
  name: "더 보기 버튼(Load More)",
  summary:
    "커서 기반 목록이나 카드 피드 하단에서 현재 표시 건수와 진행 막대를 보여 주고, 사용자가 원할 때 다음 묶음을 이어서 불러옵니다.",
  whenToUse: [
    "모바일 카드 목록이나 문서 피드처럼 아래로 차근차근 이어 보는 화면일 때",
    "무한 스크롤 대신 사용자가 직접 불러오는 시점을 정하고 푸터에 닿을 수 있게 하고 싶을 때",
  ],
  whenNotToUse: [
    "특정 페이지 번호로 바로 건너뛰어야 하는 데스크톱 테이블일 때. 페이지네이션을 씁니다.",
    "전체 항목 수가 몇 개 되지 않아 한 화면에 모두 들어올 때",
  ],
  alternatives: [
    { name: "페이지네이션", reason: "전체 페이지 수와 번호 이동, 표시 개수 전환이 필요할 때" },
    { name: "스피너", reason: "사용자 조작 없이 화면이 자동으로 대기 상태를 알릴 때" },
  ],
  accessibility: [
    "다음 묶음을 불러오는 동안 버튼이 비활성화되고 바쁨 상태를 스크린 리더에 알립니다.",
    "더 불러올 항목이 없으면 상태 안내 영역으로 바뀌어 마지막 도달을 자연스럽게 전합니다.",
    "움직임 줄이기 설정에서는 진행 고리가 돌지 않고 천천히 깜빡입니다.",
  ],
  keyboard: [
    { keys: "Tab", action: "더 보기 버튼으로 초점을 옮깁니다" },
    { keys: "Enter / Space", action: "다음 묶음을 불러옵니다" },
  ],
};
