---
name: haekii-ui
description: "MANDATORY: @haekii-studio/ui·ui-react·ui-angular를 쓰는 앱에서 UI 화면·페이지·폼·검색바·필터·버튼·입력창·날짜/시간 선택·셀렉트·표·페이지네이션·더 보기 버튼·모달·드로어·시트·탭·배지·토스트·사이드바·채팅 UI를 새로 만들거나 수정할 때, 또는 디자인 시스템 도입·테마를 설계할 때 반드시 먼저 읽는다. 원시 HTML 컨트롤 대신 40종 컴포넌트와 --hkui-sys-* 토큰 사용을 강제한다."
audience: dev
autonomy: advisory
tier: product
activation:
  package_dependencies:
    - "@haekii-studio/ui"
    - "@haekii-studio/ui-react"
    - "@haekii-studio/ui-angular"
---

# Haekii UI 화면 구현 가이드

`@haekii-studio/ui-*`는 표준 CSS 토큰·컴포넌트 스타일(`.hkui-*`) 위에 **React · Angular** 두 구현을 동일한 마크업 규약으로 제공하는 디자인 시스템입니다.

- 문서 · 확인 사이트: <https://ui.haekii.org>
- 저장소: <https://github.com/haekii-studio/ui>

## 0. 화면 작성 · 수정 3단계

1. **매핑 먼저**: 아래 1절 표에서 사용할 컴포넌트를 먼저 고릅니다. Props·슬롯이 불확실하면 추측하지 말고 `node_modules/@haekii-studio/ui-react/api.json`(Angular는 `ui-angular/api.json`)이나 `@haekii-studio/ui/llms.txt`를 확인합니다.
2. **컴포넌트 · 토큰 조립**: 40종 컴포넌트와 `--hkui-sys-*` 토큰(또는 `@haekii-studio/ui/tailwind.css` 유틸리티)으로 작성합니다. **같은 앱의 기존 레거시 페이지에 원시 HTML이 남아 있어도 절대 본뜨지 않습니다.**
3. **완료 전 자가 점검**: 3절 5개 항목이 수정·생성한 모든 파일에서 통과하는지 확인한 뒤 마칩니다. 앱 최초 도입 시에는 ESLint 원시 HTML 자동 차단 규칙을 함께 설정합니다([dogfooding-and-patterns.md](references/dogfooding-and-patterns.md) 1절 5단계·6절).

## 1. 원시 HTML → Haekii UI 1:1 대체 표

| 필요한 UI                                                                   | 대신 쓸 컴포넌트 (React / Angular)                                                                                                          | 핵심 규약                                                           |
| --------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------- |
| 텍스트·검색·이메일·숫자 `<input>`                                           | `TextField` / `HkuiTextField`, `HkuiTextFieldControl`                                                                                       | 검색 아이콘·지우기 버튼은 `start`/`end` 슬롯 사용                   |
| 날짜 `<input type="date">` · `TextField type="date"`                        | `DatePicker` / `HkuiDatePicker`                                                                                                             | `value`(`YYYY-MM-DD`) + `onValueChange`                             |
| 시간 `<input type="time">` · `TextField type="time"`                        | `TimePicker` / `HkuiTimePicker`                                                                                                             | `value`(`HH:mm`) + `onValueChange`                                  |
| `<select>`                                                                  | `Select` / `HkuiSelect`                                                                                                                     | 검색·자동완성이 필요하면 `Combobox` / `HkuiCombobox`                |
| `<textarea>`                                                                | `Textarea` / `HkuiTextarea`                                                                                                                 | `resize="vertical\|none\|auto"`                                     |
| 라벨 + 입력 + 도움말·오류 묶음                                              | `Field`, `FieldGroup` / `HkuiField`, `HkuiFieldGroup`                                                                                       | 라벨·오류 ARIA 자동 연결                                            |
| 체크박스 · 스위치 · 라디오                                                  | `Checkbox` · `Switch` · `RadioGroup`                                                                                                        | `Checkbox`·`Switch`는 void 요소(바깥 `<label>`로 감쌈)              |
| 동작·아이콘·닫기·필터 `<button>`                                            | `Button` / `HkuiButton`                                                                                                                     | 메뉴는 `DropdownMenu`, 팝업은 `Popover`                             |
| 수제 탭(`role="tablist"`) · 보기 전환(`aria-pressed` / `role="radiogroup"`) | `Tabs` · `SegmentedControl`                                                                                                                 | `Tabs`는 패널 전환, `SegmentedControl`은 보기·모드 전환             |
| 목록 표 `<table>`                                                           | `Table`, `TableSortButton` / `HkuiTable`                                                                                                    | 정렬 상태(`aria-sort`)는 감싸는 `<th>`에 선언                       |
| 모달 · 파괴적 확인 · 사이드 패널 · 하단 시트                                | `ModalDialog` · `AlertDialog` · `Drawer` · `BottomSheet`                                                                                    | 되돌리기 어려운 삭제·탈퇴 확인은 `AlertDialog`                      |
| 배지 · 안내 상자 · 빈 목록 · 로딩 · 토스트                                  | `Badge` · `Callout` · `EmptyState` · `Spinner`/`Skeleton` · `ToastProvider`+`useToast`                                                      | 빈 목록은 표 머리 줄만 남기지 않고 `EmptyState`로 안내              |
| 사이드바 · 경로 · 페이지네이션 · 더 보기 버튼 · 구분선 · 아바타 · 대화 UI   | `SidebarNavigation` · `Breadcrumb` · `Pagination` · `LoadMore` · `Divider` · `Avatar` · `ChatThread`/`ChatMessage`/`ChatComposer`/`WorkLog` | 테이블은 `Pagination`, 피드는 `LoadMore`, 대화·로그는 전용 4종 조합 |

## 2. 핵심 구현 규율과 허용 예외

1. **레거시 모방 금지**: 기존 코드에 원시 태그가 있더라도 새 코드·수정 코드에서는 1절 컴포넌트 표에 맞춰 Haekii UI로 작성합니다.
2. **원시 HTML 허용 예외**: `<input type="file|hidden|color">`, 리치 텍스트 에디터(ProseMirror/Tiptap 등) 내부 툴바, 카드·행 전체를 감싸는 비정형 컨테이너 트리거만 허용합니다. 버튼 모양·칩·탭·닫기·액션 버튼은 반드시 `Button` 등 컴포넌트를 사용합니다.
3. **토큰 · Tailwind 브리지 우선**: 하드코딩 HEX/RGB 색·`!important` 덮어쓰기를 피하고 `--hkui-sys-*` 및 `@haekii-studio/ui/tailwind.css` 유틸리티(`bg-surface`, `text-quiet`, `border-surface`, `rounded-field` 등)를 사용합니다.
4. **크기 · 시선 위계**: 기본 컨트롤은 `size="m"`, 툴바 검색·필터는 `size="s"`, 강조 대표 버튼(`variant="accent"`)은 화면당 최대 1개만 둡니다. 이미 테두리와 머리 줄을 가진 `Table`을 패딩 있는 `Card` 안에 중복으로 감싸지 않습니다.
5. **결함 환류**: 컴포넌트 자체의 시각·동작 버그나 누락은 앱 임시 CSS 패치로 덮지 않고 `Haekii UI`로 환류합니다.

## 3. 완료 전 자가 점검

수정·생성한 모든 UI 파일에 대해 아래 5가지를 확인합니다.

1. 허용 예외 외 원시 `<select>`·`<textarea>`·`<table>`·`<input>`·수제 `role="tablist|radiogroup|switch"`·수제 칩/닫기/액션 `<button>`이 0건인가?
2. 날짜·시간 입력이 `DatePicker`·`TimePicker`로 작성되었는가?
3. 하드코딩 HEX/RGB 색과 컴포넌트 내부 강제 인라인 `style`이 없는가?
4. 빈 상태(`EmptyState`), 로딩(`Spinner`/`Skeleton`), 파괴적 확인(`AlertDialog`)을 빠뜨리지 않았는가?
5. 대상 앱의 린트·타입체크를 통과했는가?
6. `Table`에서 셀 말줄임(`truncate`)·열 비율(`w-[...]`)을 쓸 때 `layout="fixed"`(`table-fixed`)와 짧은 열 `whitespace-nowrap`을 짝지었고, `ModalDialog`·`overflow-y-auto` 목록에 음수 가로 마진(`-mx-*`)과 `min-w-0` 누락이 없는가?

## 4. 상황별 상세 레퍼런스

필요한 분기만 골라 읽습니다.

| 문서                                                                | 언제 읽는가                                                                                                             |
| ------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------- |
| [components.md](references/components.md)                           | 40종 전체 카탈로그, React/Angular 매핑, 공통 속성 규약, **자주 틀리는 API 함정**                                        |
| [tokens-and-themes.md](references/tokens-and-themes.md)             | `--hkui-thm-*`/`--hkui-sys-*`, `data-hkui-*` 속성, 단일 기본 테마 `neutral`, `frost` 재질, Tailwind v4 브리지           |
| [assets.md](references/assets.md)                                   | 외부 아이콘 라이브러리(Lucide·Solar·Phosphor·Tabler), `configureIcons()`, Bite/Glyph Crew 아바타·`EmptyState` Scenes    |
| [dogfooding-and-patterns.md](references/dogfooding-and-patterns.md) | **최초 도입(CSS 임포트·ESLint 원시 HTML 자동 차단 설정)**, 커스텀 테마 작성, SPA 전환·부트 스플래시, 도그푸딩·환류 절차 |
