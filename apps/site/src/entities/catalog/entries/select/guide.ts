import type { ComponentGuide } from "../../model/types";

// 셀렉트의 쓰임 안내.
export const SELECT_GUIDE: ComponentGuide = {
  slug: "select",
  name: "셀렉트(Select)",
  summary:
    "상태나 지역처럼 이미 아는 목록에서 하나를 고를 때 씁니다. 브라우저 기본 선택 상자를 꾸며 써서 키보드와 스크린 리더 지원이 그대로입니다.",
  whenToUse: [
    "보기가 여섯 개 이상이라 펼쳐 둘 자리가 없을 때",
    "고를 값을 이미 알고 있어 목록을 훑어 고르면 될 때",
  ],
  whenNotToUse: [
    "보기가 2~5개로 짧을 때. 세그먼트 컨트롤로 펼쳐 둡니다.",
    "목록이 길어 이름을 입력해 찾는 편이 빠를 때. 콤보박스를 씁니다.",
  ],
  alternatives: [
    { name: "세그먼트 컨트롤", reason: "짧은 선택지를 한눈에 보여 줄 때" },
    { name: "콤보박스", reason: "긴 목록을 입력해 좁혀 찾을 때" },
  ],
  accessibility: [
    "브라우저 기본 선택 상자라 키보드·첫 글자 이동·스크린 리더 지원이 그대로입니다.",
    "무엇을 고르는지 연결된 이름표나 이름을 꼭 줍니다.",
    "좁은 화면(<= 767px)에서는 presentation 기본값(auto)으로 펼친 목록이 하단 시트 형태로 열려 엄지 조작이 편합니다.",
    "목록까지 꾸밀 수 없는 브라우저에서는 기본 목록으로 열리고 동작은 같습니다.",
  ],
  keyboard: [
    { keys: "Space · Enter", action: "목록을 엽니다" },
    { keys: "↑ · ↓", action: "보기를 옮깁니다" },
    { keys: "글자", action: "그 글자로 시작하는 보기로 건너뜁니다" },
  ],
};
