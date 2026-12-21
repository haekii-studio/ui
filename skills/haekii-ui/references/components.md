# 컴포넌트 37종 카탈로그

모든 컴포넌트는 **웹 컴포넌트(`<hkui-*>`) · React(`@haekii-studio/ui-react`) · Angular(`@haekii-studio/ui-angular`)** 세 구현을 동시 제공하며, 동일한 `.hkui-<slug>` 클래스와 `data-*` 속성을 공유합니다.

## 공통 속성 규칙

- **color**: `neutral`(기본) \| `brand` \| `success` \| `warning` \| `danger`
- **variant** (버튼·카드·콜아웃·배지): `accent` \| `filled` \| `outlined` \| `filled-outlined` \| `plain` (배지는 `plain` 제외)
- **size**: 조작 요소 `xs` \| `s` \| `m`(기본) \| `l` \| `xl`, 구조/표시 요소는 주로 `s` \| `m` \| `l`
- **material**: `solid` \| `frost` \| `glass` (지원 면에 한해 개별 덮어쓰기)

## 1. 동작 · 선택 (8종)

| slug                | Web Component              | React              | Angular                | 핵심 속성 · 비고                                                                                                                           |
| ------------------- | -------------------------- | ------------------ | ---------------------- | ------------------------------------------------------------------------------------------------------------------------------------------ |
| `button`            | `<hkui-button>`            | `Button`           | `HkuiButton`           | `color`, `variant`(기본 `accent`), `size`, `material`, `loading`, `with-caret`, `href`(링크 전환), `popovertarget`, `command`/`commandfor` |
| `segmented-control` | `<hkui-segmented-control>` | `SegmentedControl` | `HkuiSegmentedControl` | 네이티브 라디오 기반 보기 전환. `size`, `value`, `change` 이벤트                                                                           |
| `popover`           | `<hkui-popover>`           | `Popover`          | `HkuiPopover`          | 네이티브 Popover API. `placement="bottom\|top\|start\|end"`, `material`, `label`. 버튼의 `popovertarget`으로 연결                          |
| `drawer`            | `<hkui-drawer>`            | `Drawer`           | `HkuiDrawer`           | `<dialog>` 기반 사이드 패널. `placement="end\|start"`, `material`, `command="show-modal"`                                                  |
| `bottom-sheet`      | `<hkui-bottom-sheet>`      | `BottomSheet`      | `HkuiBottomSheet`      | 드래그 닫기 지원 `<dialog>`. `backdrop="dimmed\|transparent"`, `non-modal`, `material`                                                     |
| `select`            | `<hkui-select>`            | `Select`           | `HkuiSelect`           | 네이티브 `<select>` 스타일링. `variant="outlined\|filled"`, `size`                                                                         |
| `combobox`          | `<hkui-combobox>`          | `Combobox`         | `HkuiCombobox`         | Zag.js 자동완성(`<input list>` + `<datalist>`). `variant`, `size`, `value`, `change`                                                       |
| `dropdown-menu`     | `<hkui-dropdown-menu>`     | `DropdownMenu`     | `HkuiDropdownMenu`     | Zag.js 메뉴. `<option data-shortcut data-color="danger" data-icon>`, `<hr>`, `select` 이벤트                                               |

## 2. 입력 · 폼 (7종)

| slug          | Web Component                        | React                 | Angular                                 | 핵심 속성 · 비고                                                                                                   |
| ------------- | ------------------------------------ | --------------------- | --------------------------------------- | ------------------------------------------------------------------------------------------------------------------ |
| `text-field`  | `<hkui-text-field>`                  | `TextField`           | `HkuiTextField`, `HkuiTextFieldControl` | 네이티브 `<input>` 래핑. `slot="start"\|"end"`, `variant="outlined\|filled"`, `size`, `invalid`                    |
| `textarea`    | `<hkui-textarea>`                    | `Textarea`            | `HkuiTextarea`                          | 네이티브 `<textarea>`. `resize="vertical\|none\|auto"`, `variant`, `size`, `invalid`                               |
| `field`       | `<hkui-field>`, `<hkui-field-group>` | `Field`, `FieldGroup` | `HkuiField`, `HkuiFieldGroup`           | 라벨·도움말·오류 자동 ARIA 연결. `label`, `description`, `error`, `required`, `orientation="vertical\|horizontal"` |
| `checkbox`    | `<hkui-checkbox>`                    | `Checkbox`            | `HkuiCheckbox`                          | 네이티브 `<input type="checkbox">` (void 요소, 라벨은 바깥 `<label>`로 감쌈). `size`, `indeterminate`, `invalid`   |
| `switch`      | `<hkui-switch>`                      | `Switch`              | `HkuiSwitch`                            | 즉시 반영 설정용 `role="switch"` (void 요소, 라벨은 바깥 `<label>`로 감쌈). `size`                                 |
| `radio-group` | `<hkui-radio-group>`                 | `RadioGroup`          | `HkuiRadioGroup`                        | `orientation="vertical\|horizontal"`, `size`, `value`, `change`                                                    |
| `date-picker` | `<hkui-date-picker>`                 | `DatePicker`          | `HkuiDatePicker`                        | `value`/`min`/`max`(`YYYY-MM-DD`), `locale`(기본 `ko-KR`), `inline`, `variant`, `material`, `slot="icon"`          |

## 3. 대화상자 · 피드백 (10종)

| slug            | Web Component                | React                       | Angular                           | 핵심 속성 · 비고                                                                                                                               |
| --------------- | ---------------------------- | --------------------------- | --------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| `modal-dialog`  | `<hkui-modal-dialog>`        | `ModalDialog`               | `HkuiModalDialog`                 | 네이티브 `<dialog>`. `size="s\|m\|l\|xl"`, `placement="center\|top"`, `material`, `close` 이벤트                                               |
| `alert-dialog`  | `<hkui-alert-dialog>`        | `AlertDialog`               | `HkuiAlertDialog`                 | 파괴적 확인용(`role="alertdialog"`, 백드롭 클릭 닫기 불가). `material`                                                                         |
| `tooltip`       | `<hkui-tooltip>`             | `Tooltip`                   | `HkuiTooltip`                     | Zag.js 호버/포커스 툴팁. `content` 속성                                                                                                        |
| `toast`         | `<hkui-toaster>` + `toast()` | `ToastProvider`, `useToast` | `HkuiToaster`, `HkuiToastService` | Zag.js 대기열, `aria-live="polite"`, `color`, `icon`                                                                                           |
| `spinner`       | `<hkui-spinner>`             | `Spinner`                   | `HkuiSpinner`                     | `role="status"`, `size="s\|m\|l"`, `label`                                                                                                     |
| `progress-bar`  | `<hkui-progress-bar>`        | `ProgressBar`               | `HkuiProgressBar`                 | 네이티브 `<progress>`. `value` 생략 시 불확정 애니메이션                                                                                       |
| `page-progress` | `<hkui-page-progress>`       | `PageProgress`              | `HkuiPageProgress`                | 뷰포트 최상단(`fixed top: 0`) 지연 진행 막대. `active`, `color`(기본 `brand`), `delay`(기본 `150`), `minDuration`(기본 `280`), `label`         |
| `skeleton`      | `<hkui-skeleton>`            | `Skeleton`                  | `HkuiSkeleton`                    | `shape="text\|circle\|rect"`, `width`, `height` (감싸는 영역에 `aria-busy="true"`)                                                             |
| `callout`       | `<hkui-callout>`             | `Callout`                   | `HkuiCallout`                     | `color`(기본 `brand`), `variant`(기본 `filled-outlined`), `size`, `hide-icon`, `slot="icon"`, `.hkui-callout-body`                             |
| `empty-state`   | `<hkui-empty-state>`         | `EmptyState`                | `HkuiEmptyState`                  | `size="s\|m\|l"`, `scene="empty\|search\|not-found\|error\|unselected\|all-done\|no-access\|offline"`(v0.8.0 순수 SVG 라인 필드 기본), `color`, `slot="illustration"`, `slot="actions"` |

## 4. 탐색 · 표시 (8종)

| slug                 | Web Component                          | React                                      | Angular                                                    | 핵심 속성 · 비고                                                                                                                        |
| -------------------- | -------------------------------------- | ------------------------------------------ | ---------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| `sidebar-navigation` | `<hkui-sidebar-navigation>`            | `SidebarNavigation`, `...Group`, `...Item` | `HkuiSidebarNavigation`                                    | `.hkui-sidebar-navigation-{body,group,heading,list,item,icon,label,badge,end}`, `end` 슬롯, `aria-current="page"`, `collapsed`, `size`  |
| `breadcrumb`         | `<hkui-breadcrumb>`                    | `Breadcrumb`                               | `HkuiBreadcrumb`                                           | 마지막 항목 자동 `aria-current="page"`, `size="s\|m\|l"`                                                                                |
| `tabs`               | `<hkui-tabs>`                          | `Tabs`, `TabsList`, `TabsTab`, `TabsPanel` | `HkuiTabs`, `HkuiTabsList`, `HkuiTabsTab`, `HkuiTabsPanel` | `variant="plain\|filled"`, `size`, `orientation="horizontal\|vertical"`, `slot="tab"` + `data-panel`                                    |
| `card`               | `<hkui-card>`                          | `Card`                                     | `HkuiCard`                                                 | `variant`(기본 `outlined`), `size="s\|m\|l"`, `material`, `slot="media"\|"header"\|"footer"`, `.hkui-card-link`                         |
| `table`              | `<hkui-table>`                         | `Table`, `TableSortButton`                 | `HkuiTable`                                                | 네이티브 `<table>` + 가로 스크롤 래퍼. `size`, `striped`, `sticky-header`, `data-align="end"`                                           |
| `badge`              | `<hkui-badge>`                         | `Badge`                                    | `HkuiBadge`                                                | `color`, `variant`(기본 `filled`), `size="xs\|s\|m\|l"`, `shape="pill\|rounded"`, `slot="start"\|"end"`                                 |
| `divider`            | `<hkui-divider>`                       | `Divider`                                  | `HkuiDivider`                                              | `orientation="horizontal\|vertical"`, `variant="solid\|dashed\|dotted\|wavy"`, `decorative`                                             |
| `avatar`             | `<hkui-avatar>`, `<hkui-avatar-group>` | `Avatar`, `AvatarGroup`                    | `HkuiAvatar`, `HkuiAvatarGroup`                            | `src`(`@haekii-studio/ui/assets/avatars` 프리셋 지원), `name`, `initials`, `color`, `size="xs\|s\|m\|l\|xl"`, `shape="circle\|rounded"` |

## 5. 대화 · AI 에이전트 (4종)

| slug            | Web Component          | React          | Angular            | 핵심 속성 · 비고                                                                                                                                      |
| --------------- | ---------------------- | -------------- | ------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------- |
| `chat-thread`   | `<hkui-chat-thread>`   | `ChatThread`   | `HkuiChatThread`   | 중앙 읽기 폭(`size="s\|m\|l\|full"`), 상단 페이드 스크롤, `empty` 빈 화면 중앙 정렬, `slot="header"\|"empty"\|"composer"`                             |
| `chat-message`  | `<hkui-chat-message>`  | `ChatMessage`  | `HkuiChatMessage`  | `sender="assistant\|user\|system"`, `variant="plain\|bubble"`, `size="s\|m\|l"`, `grouped`, 산문 조판, `slot="avatar"\|"header"\|"footer"\|"actions"` |
| `chat-composer` | `<hkui-chat-composer>` | `ChatComposer` | `HkuiChatComposer` | 자동 높이 입력 칸, IME 안전 `Enter` 전송, `streaming` 중지 전환, `material`, `slot="popup"\|"header"\|"start"\|"end"\|"footer"`                       |
| `work-log`      | `<hkui-work-log>`      | `WorkLog`      | `HkuiWorkLog`      | 네이티브 `<details>` 한 줄 접이식 작업·도구 로그, `status="done\|running\|warning\|danger"`, `size="s\|m"`, `.hkui-work-log-item`                     |

> React/Web Components 전체 타입·속성 기계 판독 파일: `@haekii-studio/ui/llms.txt`, `@haekii-studio/ui-react/api.json`.
