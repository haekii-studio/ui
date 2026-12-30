import type { ComponentGuide } from "../../model/types";

// 체크박스의 쓰임 안내.
export const CHECKBOX_GUIDE: ComponentGuide = {
  slug: "checkbox",
  name: "체크박스(Checkbox)",
  summary:
    "여러 항목 중 원하는 만큼 고르거나, 약관 동의처럼 하나를 켜고 끌 때 씁니다. 고른 결과는 저장하거나 제출할 때 반영됩니다.",
  whenToUse: [
    "목록에서 여러 항목을 함께 고를 때",
    "동의·확인처럼 폼과 함께 제출하는 켬/끔 하나",
    "하위 항목 일부만 고른 상태를 위 항목에 보여 줄 때(일부 선택)",
  ],
  whenNotToUse: [
    "켜는 즉시 설정이 바뀔 때. 스위치를 씁니다.",
    "여럿 중 하나만 골라야 할 때. 라디오 그룹을 씁니다.",
  ],
  alternatives: [
    { name: "스위치", reason: "켜는 즉시 반영되는 설정 하나일 때" },
    { name: "라디오 그룹", reason: "여럿 중 하나만 고를 때" },
  ],
  accessibility: [
    "진짜 체크박스라 Space로 켜고 끄기와 폼 제출을 브라우저가 맡습니다.",
    "상자와 라벨을 묶어 글자를 눌러도 선택되고, 스크린 리더가 이름을 읽게 합니다.",
    "선택할 때 체크 표시가 부드럽게 그려지며, 움직임 줄이기 설정에서는 바로 표시합니다.",
    "필수 동의를 하지 않았으면 오류 상태로 알리고, 경고·성공 상태와 함께 문구로 이유를 적습니다.",
  ],
  keyboard: [
    { keys: "Tab", action: "상자로 초점을 옮깁니다" },
    { keys: "Space", action: "켜고 끕니다" },
  ],
};
