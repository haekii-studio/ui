# 0066. SPA 무스켈레톤 화면 전환과 화이트라벨 0ms 부트 스플래시 기본기를 표준화한다

- 날짜: 2026-12-20
- 상태: 채택
- 관련 결정: [0024](0024-three-implementations-and-component-doc.md), [0064](0064-surface-elevation-ladder-and-quiet-borders.md), [0065](0065-overlay-dismiss-and-scroll-lifecycle.md)

## 맥락

업무용 SPA(React · Angular · 웹 컴포넌트)를 운영하면서 두 가지 전환 마찰이 반복해서 드러났다.

1. **페이지 이동 중 전체 스켈레톤 깜박임과 콘텐츠 내부 바의 이질감**: 라우트 이동 시 기존 화면을 곧바로 비우고 스켈레톤을 띄우면 빠른 캐시 재방문에서도 화면이 번쩍인다. 반대로 기존 화면을 유지한 채 본문 카드 안쪽 상단에 진행 막대를 두면 사이드바·헤더와 어긋나 브라우저 기본 내비게이션 감각을 해친다.
2. **최초 진입·새로고침 빈 화면과 제품 종속 로고**: JS 번들 다운로드 전 빈 화면이나 라이트/다크 플래시를 막기 위해 초기 HTML에 부트 스플래시를 넣더라도, 셀프호스트·화이트라벨 앱에서는 특정 제품명이나 이니셜을 정적 HTML에 박아 둘 수 없다. 또한 스플래시를 `#root` 안쪽에 두면 앱 마운트 순간 CSS 키프레임이 처음부터 다시 시작하며, 프레임 드롭이 남은 채 페이드아웃하면 끊김이 느껴진다.

## 결정

라우터나 번들러 구현에 묶이지 않는 시각·생명주기 기본기만 `@haekii-studio/ui` 코어와 CSS·컴포넌트로 추출하고, 라우터 연결 절차는 `frontend-engineering` 스킬에 둔다.

1. **새 컴포넌트 `page-progress` (페이지 진행 막대 · WC·React·Angular 세 구현)**
   - 브라우저 뷰포트 최상단 전체 너비(`position: fixed; inset: 0 0 auto 0; z-index: 200; height: 3px; pointer-events: none`)에 고정 표시된다.
   - 공용 상태 기계 `@haekii-studio/ui/core/page-transition`의 `createDelayedProgressController()`를 세 구현이 공유한다. 기본 임계값은 `150ms` 지연 표시, `280ms` 최소 유지, `280ms` 완료 스윕(`idle` → `running` → `finishing` → `idle`)이며, 초기 부트 스플래시가 떠 있는 동안은 자동으로 표시를 억제한다.
   - 스크린 리더용 `role="status" aria-live="polite"` 영역을 항상 트리에 유지해 지연 표시 순간에만 상태 문구를 알린다.
2. **옵트인 범위 한정 View Transitions (`styles/base/view-transition.css`)**
   - `html:active-view-transition-type(hkui-content)`가 활성화된 전환에서만 루트 교차 페이드를 끄고(`[data-hkui-transition-content]` 본문만 `plus-lighter` + `isolation: isolate` 200ms 교차 페이드), 모바일 하단 떠 있는 막대(`[data-hkui-transition-pin="bar" | "action"]`)는 전환 위에 고정해 블러 모서리 튐을 막는다.
   - 이 타입을 쓰지 않는 앱(예: Astro 기본 문서 전환)에는 전혀 간섭하지 않는다.
3. **화이트라벨 0ms 부트 스플래시 빌더와 페인트 안정 해제 (`@haekii-studio/ui/core/boot-cover`, `@haekii-studio/ui/core/page-transition`)**
   - `createBootCoverMarkup()`은 고정 제품명·이니셜 없이 3×3 기하학 도트 매트릭스 + 4px 도트 디더 텍스처 + 커스텀 로고 슬롯을 담은 HTML/CSS를 생성한다. `#root` 바깥 형제 노드로 두어 앱 마운트 시 애니메이션이 끊기지 않는다.
   - `createBootInitScript()`는 `<head>` 동기 실행용 스크립트를 생성해 저장된 컬러 스킴(`light`/`dark`/`system`), 배율, 그리고 워크스페이스가 등록한 커스텀 로고 캐시를 0ms에 적용한다(로고 URL은 안전한 상대 경로 정규식으로 검증).
   - `whenDrawn()`(2프레임 `rAF` + `PerformanceObserver("longtask")` + `requestIdleCallback`, 숨김 탭 즉시 통과, 상한 800ms)과 `dismissBootCover()`가 첫 라우트 준비 뒤 스플래시를 부드럽게 걷고 DOM과 인라인 `<style>`을 완전히 제거한다.

## 기각한 대안

- **기존 `progress-bar`에 `fixed` 변형 추가**: `progress-bar`는 완료 양(`value`/`max`)을 표시하는 네이티브 `<progress>`인 반면, `page-progress`는 불리언 `active` 하나로 지연·최소 유지·완료 스윕 상태 기계를 구동하는 전역 전환 표시기라 계약이 전혀 달라 별도 컴포넌트로 분리했다.
- **TanStack Router / Vite 플러그인을 `@haekii-studio/ui`에 직접 포함**: Haekii UI는 프레임워크·번들러 중립 패키지이므로 순수 함수와 표준 CSS·세 어댑터만 제공하고, 라우터 `loader`·`defaultViewTransition` 연결은 앱과 `frontend-engineering` 스킬에 맡긴다.
- **전역 `:root { view-transition-name: none }` 선언**: 다른 앱의 기본 페이지 전환을 의도치 않게 끌 수 있으므로 `:active-view-transition-type(hkui-content)` 옵트인 선택자 안으로 격리했다.
