# 0077. 재질을 2단계(`solid · frost`)로 단순화하고 라인 필드 8종 제거와 시간 선택기 모바일 시트를 확정한다

- 날짜: 2026-12-27
- 상태: 채택
- 관련 결정: [0037](0037-theme-material-and-component-override.md), [0038](0038-pointer-scale-and-bottom-sheet.md), [0071](0071-solid-default-material-and-three-step-ladder.md), [0073](0073-flat-default-depth-and-tactile-raised.md), [0076](0076-compact-default-size-and-trackless-filled-tabs.md)

## 맥락

1. **재질 3단계(`solid · frost · glass`)에서 `frost`와 `glass`의 실무 효용이 겹쳤다.** 대각선 광택·다중 림 라이트·강한 블러(`22px`)가 겹치는 `glass`는 장식성이 높아 일반 업무 화면에서 가독성과 성능 비용을 늘리고, 테마 설정값(`--hkui-thm-glass-opacity`)까지 별도로 관리해야 했다. 주요 UI 시스템도 불투명·반투명 2단계(Radix `solid | translucent`, Fluent 2 `Solid | Acrylic`, Linear·Geist 단색/간유리)로 단순화하는 추세다.
2. **`EmptyState`의 `line-field` 배경 SVG 8종이 크루 아트 체계와 이원화되어 있었다.** 화면 전체를 채우는 선형 배경(`line-field`, `scene`, `data-color`)은 크루 3종 아트(`클레이 · 일러스트 · 픽셀`) 및 아이콘 배지와 레이아웃·토큰 축이 달라 사용 기준이 흐려졌고 유지 비용만 늘렸다.
3. **`TimePicker`가 좁은 화면(모바일)과 크기 단계에서 일관되지 않았다.** `select`·`combobox`·`dropdown-menu`와 달리 모바일 하단 시트 전환(`presentation="auto|popover|sheet"`)이 없었고, 열 목록의 네이티브 스크롤바가 노출되며, 팝업 내부 옵션·열 너비·확인 버튼이 `data-size`에 연동되지 않았다. 또한 `material.css` 개별 덮어쓰기 선택자에 `.hkui-time-picker-popup`이 빠져 있었다.

## 결정

1. **재질을 2단계(`solid · frost`)로 단순화하고 `glass`와 `--hkui-thm-glass-opacity`를 폐기한다.**
   - `solid`(불투명 100%, 기본)와 `frost`(라이트 84% / 다크 78%, `blur(14px) saturate(140%)` + 윗면 하이라이트) 두 단계만 유지한다.
   - `themes/neutral.css`, `tokens/depth.css`, `tokens/material.css`, 컴포넌트 CSS 머리말, 코어 타입(`HkuiToastMaterial`), 문서·테스트에서 `glass`, 대각선 광택, `--hkui-thm-glass-opacity`를 모두 제거한다.
   - `material.css`의 개별 `[data-material="solid" | "frost"]` 선택자에 누락되었던 `.hkui-time-picker-popup`을 추가하고, 자동 추종 규칙은 시트 모드를 제외(`.hkui-time-picker-positioner:not([data-sheet]) > .hkui-time-picker-popup`)하도록 드롭다운 메뉴와 같은 가드를 둔다.
2. **`EmptyState`의 라인 필드 8종(`line-field`, `scene`, `data-color`)을 제거하고 크루 3종 아트·아이콘으로 일원화한다.**
   - `@haekii-studio/ui/assets/empty-state`에서 `EMPTY_STATE_LINE_*`, `isEmptyStateLineKind`, `renderEmptyStateLineSvg`를 제거하고, 크루 상태 일러스트(Scenes 14장 × 3스타일)만 남긴다.
   - 크루 아트 스타일 표시 이름은 내부 키(`"3d" | "2d" | "pixel"`)를 유지한 채 **`클레이 · 일러스트 · 픽셀`**로 통일한다.
   - `empty-state.css`, React `EmptyState`, Angular `HkuiEmptyState`에서 `data-color`, `scene`, `color`, `[data-art="line-field"]`, 드로잉 키프레임 애니메이션을 제거한다.
3. **`TimePicker`에 모바일 자동 바텀 시트 전환, 스크롤바 숨김, `data-size` 내부 크기 연동을 적용한다.**
   - `Select`·`Combobox`·`DropdownMenu`와 같은 `presentation="auto(기본) | popover | sheet"` 규약을 도입해 좁은 화면(`<= 767px`)에서 하단 시트로 자동 전환하고, 가림막 눌러 닫기·아래로 끌어 닫기(`attachPopupSheetGestures`)와 시트 그림자(`depth.css`)를 연결한다.
   - `.hkui-time-picker-list`의 스크롤바를 숨긴다(`scrollbar-width: none`, `::-webkit-scrollbar { display: none }`).
   - `data-size`(`xs`~`xl`)에 따라 열 최소 너비, 항목 높이·글자 크기, 확인 버튼 높이·패딩·글자 크기가 함께 비례 조정되도록 내부 CSS 변수를 연동한다.
4. **부수 표기 정리**: `table`의 한국어 표시 이름을 `표`에서 `테이블`로 통일하고 `.hkui-table-scroll`에 `width: 100%`를 추가한다.

## 기각한 대안

- **`glass`를 deprecated 별칭으로 남기는 안**: `contract.mjs`가 CSS 머리말을 원천으로 타입·문서를 자동 생성하므로, 제거하지 않은 값은 계속 공개 API로 노출되어 단순화 목적이 사라진다.
- **`line-field`를 별도 패키지로 분리하는 안**: 실제 사용 수요가 낮고, 크루 3종 아트(`클레이 · 일러스트 · 픽셀`)와 기본 아이콘 배지로 모든 빈 상태 표현이 충분하다.
- **`TimePicker` 모바일 시트를 별도 컴포넌트로 만드는 안**: 기존 `Select`·`Combobox`·`DropdownMenu`가 동일한 `adaptive-presentation` 코어 도우미와 `data-presentation` 속성으로 일관되게 전환하므로 같은 패턴을 따른다.

## 결과

- `ADR 0071`의 3단계 재질 사다리는 본 결정으로 2단계(`solid · frost`)로 대체된다.
- 기존 소비자 앱에서 `data-material="glass"` · `data-hkui-material="glass"`를 쓰는 곳은 `frost`(또는 기본 `solid`)로 전환해야 하며, `EmptyState`의 `scene`·`color`·`art="line-field"`는 크루 씬(`art="3d" | "2d" | "pixel"`)이나 아이콘으로 교체해야 한다.
- `TimePicker`는 데스크톱 팝오버와 모바일 바텀 시트를 단일 API로 지원하고, 크기 단계 변경 시 팝업 내부 요소 비율이 일관되게 유지된다.
