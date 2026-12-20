import type { ComponentGuide } from "../../model/types";

// 페이지 진행 막대의 쓰임 안내.
export const PAGE_PROGRESS_GUIDE: ComponentGuide = {
  slug: "page-progress",
  name: "페이지 진행 막대(Page Progress)",
  summary:
    "SPA 화면 전환이나 데이터 준비가 길어질 때 이전 화면을 유지한 채 브라우저 뷰포트 최상단에 얇게 띄우는 지연 진행 막대입니다.",
  whenToUse: [
    "라우트 이동 중 이전 화면을 그대로 두고 다음 화면의 코드·데이터를 준비할 때",
    "150ms 안에 끝나는 빠른 캐시 전환에서는 숨기고, 느린 전환에서만 진행 상태를 알릴 때",
  ],
  whenNotToUse: [
    "파일 업로드처럼 완료 퍼센트를 아는 작업일 때. 프로그레스 바를 씁니다.",
    "버튼 안이나 카드 일부처럼 작은 영역의 대기 표시일 때. 스피너를 씁니다.",
  ],
  alternatives: [
    { name: "프로그레스 바", reason: "완료할 양(퍼센트)을 아는 작업의 진행률을 보일 때" },
    { name: "스피너", reason: "버튼·카드 안쪽의 짧은 대기 표시일 때" },
  ],
  accessibility: [
    '시각 막대는 장식 요소(aria-hidden)로 두고, 상태 알림은 트리에 상주하는 role="status" aria-live="polite" 영역으로 전합니다.',
    "초기 진입 부트 스플래시(#hkui-boot-cover)가 화면을 덮고 있는 동안은 중복 표시를 자동으로 억제합니다.",
    "움직임 줄이기 설정에서는 빔 이동을 멈추고 일정한 옅은 막대만 표시합니다.",
  ],
  keyboard: [],
};
