# 0075. 카드는 전역 입체감에서 제외하고 반투명 인터랙션 표면 토큰과 기본 포인터 커서를 도입한다

- 날짜: 2026-12-27
- 상태: 채택
- 관련 결정: [0064](0064-surface-elevation-ladder-and-quiet-borders.md), [0071](0071-solid-default-material-and-three-step-ladder.md), [0073](0073-flat-default-depth-and-tactile-raised.md)

## 맥락

실제 제품 워크스페이스 점검에서 세 가지 시스템 수준 결함이 확인되었다.

1. **카드 면의 과한 입체감**: `tokens/depth.css`의 `@container style(--hkui-sys-depth: raised)` 자동 추종 목록에 `.hkui-card`가 포함되어 있어, 전역 입체감(`data-hkui-depth="raised"`)을 켜면 정적 콘텐츠 카드 전체에 베벨과 그림자가 자동 부여되었다. `material.css`의 바닥 카드 정책(명시적 `data-material` 지정 시에만 적용)과도 일관되지 않는다.
2. **호버·액티브 면 대비 소실**: 라이트 모드에서 `surface-default(99)`와 `surface-raised(100)`가 같은 흰색이고, 다크 모드에서 `surface-raised(23)`와 `neutral-fill-quiet(23)`가 동일 명도(0% 대비)라 팝오버·카드·모달·선택 목록 위 호버 강조가 보이지 않았다. `tabs` · `segmented-control` · `sidebar-navigation` · `switch` · `checkbox` · `radio-group` · `dropdown-menu` · `work-log` · `toast`에도 호버·눌림 상태 덧칠이 빠졌거나 불균일했다.
3. **기본 포인터 커서 누락**: Tailwind CSS v4 Preflight가 `<button>`의 `cursor: pointer`를 제거한 환경에서, `@layer base` 기본 커서 선언이 없고 `.hkui-dropdown-menu-item`도 `cursor: default`로 고정되어 클릭 가능한 요소의 커서가 바뀌지 않았다.

## 결정

1. **카드(`.hkui-card`)를 전역 입체감 자동 추종에서 제외한다.**
   - `tokens/depth.css` 1절(`@container style(--hkui-sys-depth: raised)`)에서 `.hkui-card` 규칙을 제거한다.
   - 명시적 `data-depth="raised"` · `data-depth="flat"` 규칙은 유지해 옵트인 호환성을 보존한다.
2. **전경색 기반 반투명 인터랙션 표면 토큰 3종을 시스템 층에 추가한다.**
   - `tokens/system.css`에 `--hkui-sys-color-surface-hover`, `--hkui-sys-color-surface-active`, `--hkui-sys-color-surface-selected`를 정의하고, `src/tailwind.css`의 `@theme inline`에 `bg-surface-hover`, `bg-surface-active`, `bg-surface-selected`로 연결한다.
   - 라이트·다크 및 `surface-lowered`/`surface-default`/`surface-raised`/반투명 재질 어느 바탕 위에서도 일정한 명암 대비가 유지되도록 전경색 투명 혼합(정수 퍼센트)으로 계산한다.
   - `@property --_layer`를 등록해 덧칠 색 전환이 부드럽게 보간되게 한다.
3. **`@layer base`에 기본 포인터 커서 규약을 복원한다.**
   - `base/selection.css`에서 `button:not(:disabled)`, `[role="button"]:not([aria-disabled="true"])`, `summary`, `select:not(:disabled)`에 `cursor: pointer`를, 비활성 상태에 `cursor: not-allowed`를 선언한다.
4. **주요 인터랙티브 컴포넌트 15종의 호버·액티브·선택·커서를 일괄 보강한다.**
   - 대상: `dropdown-menu`, `combobox`, `select`, `button`, `tabs`, `segmented-control`, `sidebar-navigation`, `switch`, `checkbox`, `radio-group`, `table`, `date-picker`, `time-picker`, `work-log`, `toast`, `card`(클릭 가능 카드).
   - `dropdown-menu` 항목 커서를 `pointer`로 변경하고 `:hover` · `:active`를 추가한다.

## 기각한 대안

- **제품 앱 CSS에서 `neutral-fill-quiet` 명도만 덮어쓰는 안**: 다크/라이트 중첩 면(`surface-raised` vs `surface-lowered`) 조합마다 다시 충돌하므로 전경색 반투명 덧칠 토큰이 근본 해법이다.
- **`.hkui-card`의 `data-depth="raised"` 옵트인 자체를 삭제하는 안**: 명시적으로 카드를 띄워야 하는 대시보드·랜딩 카드와 기존 React/Angular API 호환성을 해치므로 자동 추종만 해제한다.

## 결과

- 전역 `data-hkui-depth="raised"` 환경에서도 일반 카드는 단정한 평면(`flat`)을 유지하고, 필요한 곳만 `data-depth="raised"`로 띄울 수 있다.
- 라이트·다크·중첩 표면 어디서든 호버·액티브·선택 상태와 포인터 커서가 일관되게 동작한다.
- Tailwind v4 브리지(`bg-surface-hover`, `bg-surface-active`, `bg-surface-selected`)로 제품 코드에서도 동일한 인터랙션 토큰을 바로 쓸 수 있다.
