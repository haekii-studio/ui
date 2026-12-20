import type { ComponentGuide } from "../../model/types";

// 콤보박스의 쓰임 안내.
export const COMBOBOX_GUIDE: ComponentGuide = {
  slug: "combobox",
  name: "콤보박스(Combobox)",
  summary:
    "담당자나 태그처럼 목록이 길어 이름을 입력해 찾는 편이 빠를 때 씁니다. 입력하면 목록이 좁혀지고 방향키로 고릅니다.",
  whenToUse: [
    "목록이 길어 훑어보기보다 이름을 입력해 찾는 편이 빠를 때",
    "사람·태그·프로젝트처럼 이름을 알고 있는 항목을 고를 때",
  ],
  whenNotToUse: [
    "목록이 짧아 펼쳐 보면 충분할 때. 셀렉트를 씁니다.",
    "목록에 없는 값을 자유롭게 적어야 할 때. 글자 입력 칸을 씁니다.",
  ],
  alternatives: [
    { name: "셀렉트", reason: "보기가 적어 펼쳐 훑어보면 될 때" },
    { name: "세그먼트 컨트롤", reason: "2~5개 선택지를 한눈에 보여 줄 때" },
  ],
  accessibility: [
    "입력은 콤보박스, 목록은 listbox 역할을 갖고 서로 연결됩니다.",
    "입력에 무엇을 찾는지 이름을 꼭 줍니다. 플레이스홀더만으로는 이름이 되지 않습니다.",
    "좁은 화면(<= 767px)에서는 presentation 기본값(auto)으로 목록이 입력 칸을 가리지 않는 하단 시트로 열립니다.",
    "가리킨 항목은 스크린 리더에 알려지고, 고를 수 없는 보기는 보이되 고를 수 없습니다.",
  ],
  keyboard: [
    { keys: "글자", action: "입력한 글자로 목록을 좁힙니다" },
    { keys: "↓ · ↑", action: "목록을 열고 항목을 옮깁니다" },
    { keys: "Enter", action: "가리킨 항목을 고릅니다" },
    { keys: "Esc", action: "목록을 닫습니다" },
  ],
};
