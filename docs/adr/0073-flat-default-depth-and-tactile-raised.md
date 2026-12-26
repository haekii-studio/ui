# 0073. 기본 입체감을 면(`flat`)으로 전환하고 전역·개별 `depth`/`material` 옵션을 확장한다

- 날짜: 2026-12-26
- 상태: 채택
- 대체 대상: [0020](0020-theme-depth-token.md)의 기본 입체감(`--hkui-thm-depth: raised`)
- 관련 결정: [0037](0037-theme-material-and-component-override.md), [0047](0047-shadow-strength-setting.md), [0071](0071-solid-default-material-and-three-step-ladder.md)

## 맥락

기본 테마의 `depth`가 `raised`로 되어 있어 모든 떠 있는 면과 세그먼트 컨트롤이 기본으로 그림자와 하이라이트를 달고 있었으나, 실제 제품에서는 대부분을 단정한 단색 면(`flat`)으로 두고 필요한 영역이나 개별 컴포넌트에만 입체감을 주는 요구가 크다. 또한 기존 `depth`는 개별 컴포넌트 덮어쓰기 속성(`data-depth`)이 없었고, `Switch` · `ChatComposer` · `Button` · `Card` · `Tabs` · `SidebarNavigation` · `ChatMessage` 등 주요 조작 요소가 `depth` 축에 일관되게 연결되어 있지 않았다. `Select` · `Combobox`에는 `data-material` 개별 지정도 빠져 있었다.

## 결정

1. **기본 입체감을 면(`flat`)으로 전환한다.**
   - `themes/neutral.css`의 `--hkui-thm-depth` 기본값을 `flat`으로 변경한다.
   - 컴포넌트 기본 CSS(`components/*.css`)는 그림자와 베벨 없는 순수 `flat` 기본선으로 정리한다.
2. **전역 · 영역 설정 축(`data-hkui-depth`, `data-hkui-material`)을 연다.**
   - `tokens/depth.css`의 `@layer theme`에 `[data-hkui-depth="flat" | "raised"]`와 `[data-hkui-material="solid" | "frost" | "glass"]`를 두어 테마 파일 수정 없이도 페이지나 특정 영역의 입체감·재질을 바꿀 수 있게 한다.
3. **절제된 Tactile `raised` 토큰 체계를 정의한다.**
   - 불투명 면 위에서도 물리적 두께감을 내는 상단 1px 밝은 림(`--hkui-sys-bevel-top`), 하단 어두운 림(`--hkui-sys-bevel-bottom`), 강조 버튼·선택 표시용 림(`--hkui-sys-bevel-accent-top`, `--hkui-sys-bevel-accent-bottom`)을 `tokens/system.css`에 추가한다.
   - 합성 그림자 토큰 `--hkui-sys-shadow-bevel`, `--hkui-sys-shadow-bevel-accent`, 이중 베젤 트레이 `--hkui-sys-shadow-tray`를 `tokens/scale.css`에 추가한다.
   - `--_shadow`(불투명 `solid + raised` 전체 그림자)와 `--_elevation`(외곽 확산 그림자만)을 분리해, `frost`/`glass` 재질과 결합할 때 유리 림 라이트와 불투명 베벨이 이중으로 겹치지 않게 한다.
4. **37개 컴포넌트 중 23종에 예외 없이 개별 `data-depth` 옵션을, 13종에 `data-material` 옵션을 제공한다.**
   - **`depth` + `material` 모두 지원 (13종)**: `button`, `card`, `chat-composer`, `popover`, `dropdown-menu`, `select`, `combobox`, `date-picker`, `toast`, `modal-dialog`, `alert-dialog`, `drawer`, `bottom-sheet` (`select` · `combobox`의 누락된 `data-material` 포함).
   - **`depth`만 지원 · `material` 제외 (10종)**: `segmented-control`, `switch`, `tabs`, `sidebar-navigation`, `chat-message`, `text-field`, `textarea`, `checkbox`, `radio-group`, `tooltip`.
   - **둘 다 제외 · 항상 평면 단색 유지 (14종)**: `field`, `callout`, `table`, `badge`, `avatar`, `divider`, `breadcrumb`, `spinner`, `progress-bar`, `page-progress`, `skeleton`, `empty-state`, `chat-thread`, `work-log`.
   - 개별 `data-depth="flat | raised"`는 해당 요소에만 적용하며 `--hkui-sys-depth`를 덮어써 자식으로 누수시키지 않는다.
5. **강제 색 모드(`forced-colors: active`)에서는 모든 입체 그림자를 제거한다.**

## 기각한 대안

- **유리 블러(`backdrop-filter`)로 입체감을 대신하는 안**: 입체감(빛과 두께)과 재질(투명도와 흐림)은 서로 다른 축이므로 불투명 단색 면 위에서도 깔끔한 입체감을 낼 수 있도록 직교 분리한다.
- **`data-depth="raised"` 요소 내부에 `--hkui-sys-depth: raised`를 선언하는 안**: 자손 컴포넌트까지 의도치 않게 입체로 바뀌므로, 컴포넌트별 `[data-depth="raised"]` · `[data-depth="flat"]` 선택자와 `:not([data-depth])` 가드로 격리한다.

## 결과

- 기본 번들에서는 모든 컴포넌트가 그림자·베벨 없는 담백한 `flat` 면으로 렌더링된다.
- 전역(`data-hkui-depth="raised"`, `--hkui-thm-depth: raised`) 전환이나 개별 `data-depth="raised"` 지정만으로 23종 컴포넌트가 일관된 베벨·트레이·부유 그림자 스타일을 갖는다.
- `select` · `combobox`를 포함한 13종이 `data-material` 개별 옵트를 예외 없이 지원하고, `frost`/`glass`와 `raised`가 자연스럽게 결합된다.
