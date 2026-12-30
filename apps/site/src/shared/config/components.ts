// 사이트가 보여 주는 컴포넌트 목록. 컴포넌트 사이드바와 개요 페이지가 함께 읽는다. 만든 것만 넣는다.
// 이름은 docs/guides/components.md의 표를, 분류(category)는 shared/config/categories.ts를 따른다.
import type { CategoryId } from "./categories";

export const COMPONENTS = [
  {
    href: "/components/button/",
    category: "menus-and-actions",
    label: "버튼",
    name: "버튼(Button)",
    description:
      "저장이나 삭제처럼 누르면 바로 실행되는 동작에 씁니다. 색·스타일·크기를 속성으로 조합하고, 아이콘만 넣으면 정사각 버튼이 됩니다.",
  },
  {
    href: "/components/dropdown-menu/",
    category: "menus-and-actions",
    label: "드롭다운 메뉴",
    name: "드롭다운 메뉴(Dropdown Menu)",
    description:
      "이름 바꾸기·복제·삭제처럼 한 대상에 할 수 있는 동작을 버튼 하나 아래에 모아 펼쳐 보입니다.",
  },
  {
    href: "/components/sidebar-navigation/",
    category: "navigation-and-search",
    label: "사이드바",
    name: "사이드바(Sidebar Navigation)",
    description:
      "개요·일정·문서처럼 앱의 주요 화면을 화면 옆에 늘 펼쳐 두고, 지금 어느 화면에 있는지 함께 보여 줍니다.",
  },
  {
    href: "/components/breadcrumb/",
    category: "navigation-and-search",
    label: "브레드크럼",
    name: "브레드크럼(Breadcrumb)",
    description:
      "지금 보는 페이지가 상위 계층 어디에 있는지 경로로 보여 주고, 위 단계로 한 번에 돌아가게 합니다.",
  },
  {
    href: "/components/tabs/",
    category: "navigation-and-search",
    label: "탭",
    name: "탭(Tabs)",
    description:
      "개요·활동·설정처럼 한 화면 안의 내용을 몇 갈래로 나눠 두고 오갈 때 씁니다. 패널 없이 탭 목록만 두어 보기 전환에도 씁니다.",
  },
  {
    href: "/components/pagination/",
    category: "navigation-and-search",
    label: "페이지네이션",
    name: "페이지네이션(Pagination)",
    description:
      "표나 목록 아래에 두어 현재 범위 요약과 페이지 번호 이동, 페이지당 표시 개수 전환을 한 줄로 제공합니다.",
  },
  {
    href: "/components/load-more/",
    category: "navigation-and-search",
    label: "더 보기 버튼",
    name: "더 보기 버튼(Load More)",
    description:
      "커서 기반 목록이나 카드 피드 아래에서 표시 건수와 진행 막대를 보여 주고 다음 묶음을 이어서 불러옵니다.",
  },
  {
    href: "/components/segmented-control/",
    category: "selection-and-input",
    label: "세그먼트 컨트롤",
    name: "세그먼트 컨트롤(Segmented Control)",
    description:
      "보기 전환이나 기간 선택처럼 짧은 선택지 중 하나를 고를 때 씁니다. 고른 칸 표시 방식은 테마가 정합니다.",
  },
  {
    href: "/components/popover/",
    category: "presentation",
    label: "팝오버",
    name: "팝오버(Popover)",
    description:
      "간단한 설정이나 부가 정보를 버튼 옆에 띄울 때 씁니다. 바깥 누르기·Esc로 닫히고 뒤 화면은 그대로 쓸 수 있습니다.",
  },
  {
    href: "/components/drawer/",
    category: "presentation",
    label: "드로어",
    name: "드로어(Drawer)",
    description:
      "필터나 상세 내용처럼 넉넉한 패널을 화면 가장자리에서 밀어 보여 줄 때 씁니다. 모달로 열려 초점을 패널 안에 둡니다.",
  },
  {
    href: "/components/bottom-sheet/",
    category: "presentation",
    label: "바텀 시트",
    name: "바텀 시트(Bottom Sheet)",
    description:
      "좁은 화면에서 선택지나 간단한 조작을 엄지손가락이 닿는 아래쪽에 모아 보여 줄 때 씁니다. 뒤 화면을 함께 쓰는 방식도 지원합니다.",
  },
  {
    href: "/components/select/",
    category: "selection-and-input",
    label: "셀렉트",
    name: "셀렉트(Select)",
    description:
      "상태나 지역처럼 이미 아는 목록에서 하나를 고를 때 씁니다. 브라우저 기본 선택 상자를 꾸며 써서 키보드와 스크린 리더 지원이 그대로입니다.",
  },
  {
    href: "/components/combobox/",
    category: "selection-and-input",
    label: "콤보박스",
    name: "콤보박스(Combobox)",
    description:
      "담당자나 태그처럼 목록이 길어 이름을 입력해 찾는 편이 빠를 때 씁니다. 입력하면 목록이 좁혀지고 방향키로 고릅니다.",
  },
  {
    href: "/components/text-field/",
    category: "selection-and-input",
    label: "텍스트 필드",
    name: "텍스트 필드(Text Field)",
    description:
      "이름이나 제목처럼 한 줄 글자를 직접 적을 때 씁니다. 셀렉트·콤보박스와 같은 높이와 폭이라 폼 안에서 줄이 맞습니다.",
  },
  {
    href: "/components/textarea/",
    category: "selection-and-input",
    label: "텍스트 영역",
    name: "텍스트 영역(Textarea)",
    description:
      "회의 메모나 프로젝트 설명처럼 여러 줄 글을 직접 적을 때 씁니다. 내용에 맞춰 높이가 늘어나게 할 수도 있습니다.",
  },
  {
    href: "/components/date-picker/",
    category: "selection-and-input",
    label: "날짜 선택기",
    name: "날짜 선택기(Date Picker)",
    description:
      "마감일이나 회의 날짜처럼 날짜 하나를 달력에서 고를 때 씁니다. 칸을 눌러 여는 달력과 바로 펼쳐 두는 인라인 달력을 지원합니다.",
  },
  {
    href: "/components/time-picker/",
    category: "selection-and-input",
    label: "시간 선택기",
    name: "시간 선택기(Time Picker)",
    description:
      "회의 시간이나 무음 시간처럼 시각 하나를 고를 때 씁니다. 오전·오후와 시·분 열을 지원하고 바로 펼쳐 두는 인라인 패널로도 씁니다.",
  },
  {
    href: "/components/field/",
    category: "selection-and-input",
    label: "폼 필드",
    name: "폼 필드(Field)",
    description:
      "라벨·입력 칸·도움말·오류 문구를 한 묶음으로 놓고, 스크린 리더가 함께 읽도록 서로 이어 줍니다.",
  },
  {
    href: "/components/checkbox/",
    category: "selection-and-input",
    label: "체크박스",
    name: "체크박스(Checkbox)",
    description:
      "여러 항목 중 원하는 만큼 고르거나, 약관 동의처럼 하나를 켜고 끌 때 씁니다. 고른 결과는 저장하거나 제출할 때 반영됩니다.",
  },
  {
    href: "/components/switch/",
    category: "selection-and-input",
    label: "스위치",
    name: "스위치(Switch)",
    description: "알림이나 자동 저장처럼 켜는 즉시 반영되는 설정 하나를 켜고 끌 때 씁니다.",
  },
  {
    href: "/components/radio-group/",
    category: "selection-and-input",
    label: "라디오 그룹",
    name: "라디오 그룹(Radio Group)",
    description:
      "공개 범위처럼 여러 선택지 중 하나만 고를 때 씁니다. 선택지를 모두 펼쳐 비교하며 고르기 좋습니다.",
  },
  {
    href: "/components/modal-dialog/",
    category: "presentation",
    label: "모달 다이얼로그",
    name: "모달 다이얼로그(Modal Dialog)",
    description:
      "이름 바꾸기처럼 하던 일을 잠시 멈추고 짧은 입력을 받을 때 씁니다. 화면 가운데 떠서 초점을 창 안에 둡니다.",
  },
  {
    href: "/components/alert-dialog/",
    category: "presentation",
    label: "얼럿 다이얼로그",
    name: "얼럿 다이얼로그(Alert Dialog)",
    description:
      "삭제처럼 되돌리기 어려운 동작 앞에서 꼭 답을 받을 때 씁니다. 백드롭을 눌러서는 닫히지 않습니다.",
  },
  {
    href: "/components/tooltip/",
    category: "presentation",
    label: "툴팁",
    name: "툴팁(Tooltip)",
    description:
      "아이콘 전용 버튼처럼 글자가 없는 요소가 무엇을 하는지, 마우스를 올리거나 초점이 갈 때 짧게 알려 줍니다.",
  },
  {
    href: "/components/toast/",
    category: "presentation",
    label: "토스트",
    name: "토스트(Toast)",
    description:
      "저장·삭제처럼 방금 한 동작의 결과를 화면 구석에 잠깐 띄웠다가 스스로 사라지게 알립니다.",
  },
  {
    href: "/components/spinner/",
    category: "status",
    label: "스피너",
    name: "스피너(Spinner)",
    description: "끝나는 시점을 알 수 없는 짧은 작업을 기다리는 동안 도는 고리입니다.",
  },
  {
    href: "/components/progress-bar/",
    category: "status",
    label: "프로그레스 바",
    name: "프로그레스 바(Progress Bar)",
    description: "파일 올리기처럼 완료할 양을 아는 작업이 얼마나 진행됐는지 막대로 보입니다.",
  },
  {
    href: "/components/page-progress/",
    category: "status",
    label: "페이지 진행 막대",
    name: "페이지 진행 막대(Page Progress)",
    description:
      "화면 전환이나 데이터 준비가 길어질 때 이전 화면을 유지한 채 뷰포트 최상단에 얇게 띄우는 지연 진행 막대입니다.",
  },
  {
    href: "/components/skeleton/",
    category: "status",
    label: "스켈레톤",
    name: "스켈레톤(Skeleton)",
    description: "내용을 불러오는 동안 실제 화면 모양대로 회색 자리를 먼저 놓습니다.",
  },
  {
    href: "/components/badge/",
    category: "status",
    label: "배지",
    name: "배지(Badge)",
    description:
      "진행 상태나 분류, 읽지 않은 개수처럼 한눈에 알아야 할 정보를 짧은 글이나 숫자로 작게 붙여 보입니다.",
  },
  {
    href: "/components/empty-state/",
    category: "status",
    label: "빈 상태",
    name: "빈 상태(Empty State)",
    description:
      "목록이 비었거나 검색 결과가 없을 때, 페이지를 찾지 못했을 때 그 이유와 다음에 할 일을 일러스트와 함께 알려 줍니다.",
  },
  {
    href: "/components/callout/",
    category: "content",
    label: "콜아웃",
    name: "콜아웃(Callout)",
    description:
      "본문을 읽는 흐름 안에서 꼭 알아 둘 참고·주의 내용을 색 있는 상자로 묶어 눈에 띄게 합니다.",
  },
  {
    href: "/components/avatar/",
    category: "content",
    label: "아바타",
    name: "아바타(Avatar)",
    description:
      "담당자·작성자·참여자처럼 사람이나 팀을 사진이나 이니셜로 작게 보여 누구의 일인지 알아보게 합니다.",
  },
  {
    href: "/components/card/",
    category: "layout-and-organization",
    label: "카드",
    name: "카드(Card)",
    description:
      "그림·제목·요약처럼 하나의 대상에 대한 내용을 한 면으로 묶습니다. 여러 개를 격자로 늘어놓아 고르게 할 때 좋습니다.",
  },
  {
    href: "/components/divider/",
    category: "layout-and-organization",
    label: "구분선",
    name: "구분선(Divider)",
    description:
      "목록의 묶음이나 화면의 영역 사이에 가는 선을 그어, 어디서 내용이 바뀌는지 알아보기 쉽게 합니다.",
  },
  {
    href: "/components/table/",
    category: "layout-and-organization",
    label: "테이블",
    name: "테이블(Table)",
    description:
      "프로젝트 목록처럼 같은 항목을 여러 기준으로 견주어 읽도록 행과 열로 정리합니다. 정렬·선택 행·머리 줄 고정을 지원합니다.",
  },
  {
    href: "/components/chat-thread/",
    category: "layout-and-organization",
    label: "채팅 스레드",
    name: "채팅 스레드(Chat Thread)",
    description:
      "대화 흐름과 입력기를 중앙 읽기 폭에 맞춰 배치하고, 빈 대화 상태에서는 인사말과 입력기를 화면 가운데에 모읍니다.",
  },
  {
    href: "/components/chat-message/",
    category: "content",
    label: "채팅 메시지",
    name: "채팅 메시지(Chat Message)",
    description:
      "대화 한 턴을 사용자 말풍선·테두리 없는 응답 산문·시스템 안내로 표시하고 호버 동작과 산문 조판을 제공합니다.",
  },
  {
    href: "/components/chat-composer/",
    category: "selection-and-input",
    label: "채팅 입력기",
    name: "채팅 입력기(Chat Composer)",
    description:
      "자동 높이 입력 칸과 도구 모음, 원형 전송·중지 버튼을 한 면에 묶고 슬래시 팝업·하단 보조 바를 지원합니다.",
  },
  {
    href: "/components/work-log/",
    category: "status",
    label: "작업 로그",
    name: "작업 로그(Work Log)",
    description:
      "도구 호출이나 백그라운드 처리 단계를 한 줄 요약으로 접어 두고 누르면 세로선 단계 목록을 펼칩니다.",
  },
] as const satisfies readonly {
  href: string;
  category: CategoryId;
  label: string;
  name: string;
  description: string;
}[];
