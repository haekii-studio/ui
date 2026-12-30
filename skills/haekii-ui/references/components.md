# 컴포넌트 40종 카탈로그

모든 컴포넌트는 **React(`@haekii-studio/ui-react`) · Angular(`@haekii-studio/ui-angular`)** 두 구현을 동시 제공하며, 동일한 `.hkui-<slug>` 클래스와 `data-*` 속성을 공유합니다.

## 공통 속성 규칙

- **color**: `neutral`(기본) \| `brand` \| `info` \| `success` \| `warning` \| `danger`
- **variant** (버튼·카드·콜아웃·배지): `accent` \| `filled` \| `outlined` \| `filled-outlined` \| `plain` (배지는 `plain` 제외)
- **size**: 조작 요소 `xs` \| `s` \| `m`(기본) \| `l` \| `xl`, 구조/표시 요소는 주로 `s` \| `m` \| `l`
- **material**: `solid` \| `frost` (지원 면에 한해 개별 덮어쓰기)

## 1. 동작 · 선택 (8종)

| slug                | React              | Angular                | 핵심 속성 · 비고                                                                                                                          |
| ------------------- | ------------------ | ---------------------- | ----------------------------------------------------------------------------------------------------------------------------------------- |
| `button`            | `Button`           | `HkuiButton`           | `color`, `variant`(기본 `accent`), `size`, `material`, `loading`, `withCaret`, `href`(링크 전환), `popoverTarget`, `command`/`commandfor` |
| `segmented-control` | `SegmentedControl` | `HkuiSegmentedControl` | 네이티브 라디오 기반 보기 전환. `size`, `value`, `onValueChange`                                                                          |
| `popover`           | `Popover`          | `HkuiPopover`          | 네이티브 Popover API. `placement="bottom\|top\|start\|end"`, `material`, `label`. 버튼의 `popoverTarget`으로 연결                         |
| `drawer`            | `Drawer`           | `HkuiDrawer`           | `<dialog>` 기반 사이드 패널. `placement="end\|start"`, `material`, `command="show-modal"`                                                 |
| `bottom-sheet`      | `BottomSheet`      | `HkuiBottomSheet`      | 드래그 닫기 지원 `<dialog>`. `backdrop="dimmed\|transparent"`, `nonModal`, `material`                                                     |
| `select`            | `Select`           | `HkuiSelect`           | 네이티브 `<select>` 스타일링. `variant="outlined\|filled"`, `size`, `presentation="auto\|popover\|sheet"`                                 |
| `combobox`          | `Combobox`         | `HkuiCombobox`         | Zag.js 자동완성. `variant`, `size`, `value`, `onValueChange`, `presentation="auto\|popover\|sheet"`                                       |
| `dropdown-menu`     | `DropdownMenu`     | `HkuiDropdownMenu`     | Zag.js 메뉴. `items`(`shortcut`, `color`, `icon`), `onSelect`, `presentation="auto\|popover\|sheet"`                                      |

## 2. 입력 · 폼 (8종)

| slug          | React                 | Angular                                 | 핵심 속성 · 비고                                                                                                                           |
| ------------- | --------------------- | --------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------ |
| `text-field`  | `TextField`           | `HkuiTextField`, `HkuiTextFieldControl` | 네이티브 `<input>` 기반. `start`/`end` 슬롯, `variant="outlined\|filled"`, `size`, `invalid`                                               |
| `textarea`    | `Textarea`            | `HkuiTextarea`                          | 네이티브 `<textarea>`. `resize="vertical\|none\|auto"`, `variant`, `size`, `invalid`                                                       |
| `field`       | `Field`, `FieldGroup` | `HkuiField`, `HkuiFieldGroup`           | 라벨·도움말·오류 자동 ARIA 연결. `label`, `description`, `error`, `required`, `orientation="vertical\|horizontal"`                         |
| `checkbox`    | `Checkbox`            | `HkuiCheckbox`                          | 네이티브 `<input type="checkbox">` (void 요소, 라벨은 바깥 `<label>`로 감쌈). `size`, `indeterminate`, `invalid`                           |
| `switch`      | `Switch`              | `HkuiSwitch`                            | 즉시 반영 설정용 `role="switch"` (void 요소, 라벨은 바깥 `<label>`로 감쌈). `size`                                                         |
| `radio-group` | `RadioGroup`          | `HkuiRadioGroup`                        | `orientation="vertical\|horizontal"`, `size`, `value`, `onValueChange`                                                                     |
| `date-picker` | `DatePicker`          | `HkuiDatePicker`                        | `value`/`min`/`max`(`YYYY-MM-DD`), `locale`(기본 `ko-KR`), `presentation="auto\|popover\|sheet"`, `inline`, `variant`, `material`, `icon`  |
| `time-picker` | `TimePicker`          | `HkuiTimePicker`                        | `value`/`min`/`max`(`HH:mm`), `hourCycle="12\|24"`, `step`, `presentation="auto\|popover\|sheet"`, `inline`, `variant`, `material`, `icon` |

## 3. 대화상자 · 피드백 (10종)

| slug            | React                       | Angular                           | 핵심 속성 · 비고                                                                                                                                                          |
| --------------- | --------------------------- | --------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `modal-dialog`  | `ModalDialog`               | `HkuiModalDialog`                 | 네이티브 `<dialog>`. `size="s\|m\|l\|xl"`, `placement="center\|top"`, `material`, `onClose`                                                                               |
| `alert-dialog`  | `AlertDialog`               | `HkuiAlertDialog`                 | 파괴적 확인용(`role="alertdialog"`, 백드롭 클릭 닫기 불가). `material`                                                                                                    |
| `tooltip`       | `Tooltip`                   | `HkuiTooltip`                     | Zag.js 호버/포커스 툴팁. `content` 속성                                                                                                                                   |
| `toast`         | `ToastProvider`, `useToast` | `HkuiToaster`, `HkuiToastService` | Zag.js 대기열, `aria-live="polite"`, `color`, `icon`                                                                                                                      |
| `spinner`       | `Spinner`                   | `HkuiSpinner`                     | `role="status"`, `size="s\|m\|l"`, `label`                                                                                                                                |
| `progress-bar`  | `ProgressBar`               | `HkuiProgressBar`                 | 네이티브 `<progress>`. `value` 생략 시 불확정 애니메이션                                                                                                                  |
| `page-progress` | `PageProgress`              | `HkuiPageProgress`                | 뷰포트 최상단(`fixed top: 0`) 지연 진행 막대. `active`, `color`(기본 `brand`), `delay`(기본 `150`), `minDuration`(기본 `280`), `label`                                    |
| `skeleton`      | `Skeleton`                  | `HkuiSkeleton`                    | `shape="text\|circle\|rect"`, `width`, `height` (감싸는 영역에 `aria-busy="true"`)                                                                                        |
| `callout`       | `Callout`                   | `HkuiCallout`                     | `color`(기본 `brand`), `variant`(기본 `filled-outlined`), `size`, `hideIcon`, `icon`, `.hkui-callout-body`                                                                |
| `empty-state`   | `EmptyState`                | `HkuiEmptyState`                  | `size="s\|m\|l"`, `scene="empty\|search\|not-found\|error\|unselected\|all-done\|no-access\|offline"`(v0.8.0 순수 SVG 라인 필드 기본), `color`, `illustration`, `actions` |

## 4. 탐색 · 표시 (10종)

| slug                 | React                                      | Angular                                                    | 핵심 속성 · 비고                                                                                                                                                     |
| -------------------- | ------------------------------------------ | ---------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `sidebar-navigation` | `SidebarNavigation`, `...Group`, `...Item` | `HkuiSidebarNavigation`                                    | `.hkui-sidebar-navigation-{body,group,heading,list,item,icon,label,badge,end}`, `end` 슬롯, `aria-current="page"`, `collapsed`, `size`                               |
| `breadcrumb`         | `Breadcrumb`                               | `HkuiBreadcrumb`                                           | 마지막 항목 자동 `aria-current="page"`, `size="s\|m\|l"`                                                                                                             |
| `tabs`               | `Tabs`, `TabsList`, `TabsTab`, `TabsPanel` | `HkuiTabs`, `HkuiTabsList`, `HkuiTabsTab`, `HkuiTabsPanel` | `variant="plain\|filled"`, `size`, `orientation="horizontal\|vertical"`                                                                                              |
| `pagination`         | `Pagination`                               | `HkuiPagination`                                           | `mode="page\|cursor"`, `size="s\|m"`, `border="top\|none"`, `page`, `totalItems`, `pageSize`, `pageSizeOptions`, `loadedCount`, `hasPrevious`, `hasNext`             |
| `load-more`          | `LoadMore`                                 | `HkuiLoadMore`                                             | `size="s\|m\|l"`, `align="center\|start\|stretch"`, `hasMore`, `loading`, `loadedCount`, `totalCount`, `batchSize`, `onLoadMore`/`(loadMore)`                        |
| `card`               | `Card`                                     | `HkuiCard`                                                 | `variant`(기본 `outlined`), `size="s\|m\|l"`, `material`, `media`/`header`/`footer`, `.hkui-card-link`                                                               |
| `table`              | `Table`, `TableSortButton`                 | `HkuiTable`                                                | 네이티브 `<table>` + 가로 스크롤 래퍼. `size`, `layout="auto\|fixed"`, `resizable`(무소음 열 폭 조절·가로 스크롤 0px), `striped`, `stickyHeader`, `data-align="end"` |
| `badge`              | `Badge`                                    | `HkuiBadge`                                                | `color`, `variant`(기본 `filled`), `size="xs\|s\|m\|l"`, `shape="pill\|rounded"`, `start`/`end`                                                                      |
| `divider`            | `Divider`                                  | `HkuiDivider`                                              | `orientation="horizontal\|vertical"`, `variant="solid\|dashed\|dotted\|wavy"`, `decorative`                                                                          |
| `avatar`             | `Avatar`, `AvatarGroup`                    | `HkuiAvatar`, `HkuiAvatarGroup`                            | `src`(`@haekii-studio/ui/assets/avatars` 프리셋 지원), `name`, `initials`, `color`, `size="xs\|s\|m\|l\|xl"`, `shape="circle\|rounded"`                              |

## 5. 대화 · AI 에이전트 (4종)

| slug            | React          | Angular            | 핵심 속성 · 비고                                                                                                                            |
| --------------- | -------------- | ------------------ | ------------------------------------------------------------------------------------------------------------------------------------------- |
| `chat-thread`   | `ChatThread`   | `HkuiChatThread`   | 중앙 읽기 폭(`size="s\|m\|l\|full"`), 상단 페이드 스크롤, `empty` 빈 화면 중앙 정렬, `header`/`emptyContent`/`composer`                     |
| `chat-message`  | `ChatMessage`  | `HkuiChatMessage`  | `sender="assistant\|user\|system"`, `variant="plain\|bubble"`, `size="s\|m\|l"`, `grouped`, 산문 조판, `avatar`/`header`/`footer`/`actions` |
| `chat-composer` | `ChatComposer` | `HkuiChatComposer` | 자동 높이 입력 칸, IME 안전 `Enter` 전송, `streaming` 중지 전환, `material`, `popup`/`header`/`start`/`end`/`footer`                        |
| `work-log`      | `WorkLog`      | `HkuiWorkLog`      | 네이티브 `<details>` 한 줄 접이식 작업·도구 로그, `status="done\|running\|warning\|danger"`, `size="s\|m"`, `.hkui-work-log-item`           |

## 자주 틀리는 API 함정

- **`TextField`**: 검색 아이콘·지우기 버튼은 바깥 `relative` 래퍼 + 원시 `<input>` 대신 `start`/`end` 슬롯을 사용합니다. `type="date|time"`은 쓰지 않습니다.
- **`Select`**: 네이티브 `<select>` 기반이므로 `<option>` 자식을 그대로 넣습니다.
- **`Checkbox` / `Switch`**: void 요소라 자식을 받지 않으므로 바깥 `<label>`로 감쌉니다.
- **`DatePicker` / `TimePicker`**: `onChange`가 아니라 `value`(`YYYY-MM-DD` / `HH:mm`) + `onValueChange`를 사용합니다.
- **`Table`**: 자체 가로 스크롤 래퍼(`.hkui-table-scroll`)를 포함하므로 패딩 있는 `Card`로 중복 감싸지 않습니다. 정렬은 감싸는 `<th>`의 `aria-sort` + `TableSortButton`으로 연결합니다. 좁은 화면에서 가로 스크롤 없이 모든 열을 보여 줄 때는 `layout="fixed"` + `resizable`을 켜고, 유형·상태·날짜·작업 열은 짧은 고정 `px` 폭(`whitespace-nowrap`)으로, 제목·요약 열만 유동 폭 + 말줄임(`truncate` + `title` 툴팁)으로 둡니다.
- **`ModalDialog` · 스크롤 목록**: `overflow-y-auto` 목록 안쪽 행에 음수 가로 마진(`-mx-*`)을 쓰지 말고, flex/grid 직계 자식에 `min-w-0`을 유지해 긴 한 줄 텍스트가 창 밖으로 팽창하거나 이중 가로 스크롤이 생기지 않게 합니다.
- **`Button`**: 아이콘 전용 버튼에는 `aria-label`을 반드시 넣습니다. 모달 닫기·행 액션도 원시 `<button>` 대신 `Button`(`variant="plain"`)을 사용합니다.

> 전체 CSS 계약·타입·속성 기계 판독 파일: `@haekii-studio/ui/llms.txt`, `@haekii-studio/ui/api.json`, `@haekii-studio/ui-react/api.json`, `@haekii-studio/ui-angular/api.json`.
