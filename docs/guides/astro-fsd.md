# Astro SSG + FSD 작성 기준 (`apps/site`)

`apps/site/`에서 페이지·셸·화면·설정을 만들거나 수정할 때 따릅니다. 관련 결정은 `docs/adr/0016-macro-layout-css-grid.md`, `docs/adr/0017-restart-design-system-without-angular.md`, `docs/adr/0018-three-layer-tokens-and-light-dark.md`, `docs/adr/0039-inline-workbench-and-mobile-bottom-sheets.md`, `docs/adr/0074-site-studio-wireframe-stage-and-single-live-preview.md`에 있습니다.

## 1. 레이어 구성과 의존 방향

FSD v2.1을 따르며 Astro 라우터(`src/pages/`)와 화면 슬라이스(`src/views/`)를 분리합니다. `widgets`·`features`·`entities`는 여러 화면에서 재사용되는 코드가 생길 때만 만듭니다(Pages-First). 컴포넌트 문서를 위해 `entities/catalog`(컴포넌트별 쓰임·예시 정의, 커스터마이징 미리보기 생성)와 `widgets/component-doc`(와이어프레임 맥락 스포트라이트 무대와 `옵션 · 쓰임 · 코드` 인스펙터)을 두고(ADR 0074), 실전 화면 템플릿 플레이그라운드를 위해 `entities/template`(화면 유형별 템플릿 정의), `widgets/template-preview`(실제 `@haekii-studio/ui` 독립 iframe 미리보기), `widgets/template-playground`(사이트 공통 헤더 아래 2단 조절 플레이그라운드)를 둡니다(ADR 0058 · 0060). 브라우저 스크립트는 `.astro`를 싣지 않는 `entities/catalog/client.ts`로 가져옵니다.

| 경로                            | 역할                                                                                                |
| ------------------------------- | --------------------------------------------------------------------------------------------------- |
| `app/layouts/base-layout.astro` | `<html>`·`<head>`, 첫 그림 전 보기 설정 선적용, 사이트 안 이동(`ClientRouter`)                      |
| `app/shell/`                    | 메뉴 구성을 아는 사이트 셸(`site-shell.astro`), 플로팅 필 바, `⌘K` 런처(`component-launcher.astro`) |
| `app/styles/global.css`         | 디자인 시스템 CSS import와 문서 바탕                                                                |
| `pages/`                        | 라우팅 `.astro`만 배치. 셸과 `views` 공개 API를 연결만 담당                                         |
| `views/<route>/`                | 주소별 화면(`index.ts` 공개 API + `ui/`). 예: `views/tokens-color/`, `views/system-map/`            |
| `shared/config/`                | 업무 무관 설정. 예: `color-scheme.ts`(컬러 스킴 저장 키·선택지)                                     |

- **업무를 아는 앱 셸은 `app`**: kit FSD 기준에 따라 메뉴 구성을 아는 사이트 셸은 `app/shell/`에 둡니다.
- **상위 → 하위 단방향**: `pages` → `app` / `views` → `widgets` → `features` → `entities` → `shared` 방향으로만 참조합니다.
- **공개 API와 경계**: 하위 레이어는 공개 API(`index.ts` 또는 단위 파일)로만 참조합니다. 같은 레이어 슬라이스 간 참조와 하위 레이어(`widgets` 등)의 `app` 역참조는 금지합니다.
- **와이어프레임 무대와 단일 라이브 미리보기**: 컴포넌트 페이지는 `widgets/component-doc/ui/component-studio.tsx`가 React 어댑터를 와이어프레임 맥락 안에 직접 그립니다. Angular iframe 견본 앱은 제거되었고(ADR 0074), `React | Angular` 전환은 `코드` 탭과 API 표에서 제공합니다. 그 밖의 화면은 Zero-JS를 기본으로 둡니다.

## 2. 스타일과 점진적 교체

- **Tailwind 미사용**: 각 `.astro`의 scoped `<style>`과 디자인 시스템 시스템 토큰(`--hkui-sys-*`)만 씁니다. 테마 설정값(`--hkui-thm-*`)과 팔레트(`--hkui-pal-*`)는 화면에서 직접 쓰지 않습니다(테마 편집기 제외).
- **바깥 틀(Level 1)**: 셸 `<style>`의 `grid-template-areas`로 짭니다(ADR 0016). Grid 영역 설계도는 Tailwind로 쓰면 임의 값 클래스가 되어 읽기 어렵고, Astro scoped style이 이미 마크업 곁에 스타일을 두며, 레이아웃 작성 방식을 하나로 유지합니다.
- **디자인 시스템 도그푸딩**: 사이트 UI는 디자인 시스템에 있는 컴포넌트(`.hkui-*` 클래스 또는 React 컴포넌트)로 그립니다. 예: 사이드바·드로어 메뉴는 `app/shell/site-nav-list.astro`가 `.hkui-sidebar-navigation` 마크업으로 그리고, 한 페이지에 두 번 놓이므로 묶음 제목 id 앞에 `idPrefix`를 붙입니다.
- **임시 표준 HTML 교체**: 디자인 시스템에 아직 없는 UI는 표준 HTML로 임시 구현하고 컴포넌트가 생기면 순서대로 교체합니다.

## 3. 보기 설정 초기화와 저장

- 상단 중앙 플로팅 `frost + raised` 필 바(`app/shell/site-shell.astro`)는 `브랜드 · 문서 · 컴포넌트 · 에셋 · ⌘K 검색 · 라이트/다크 토글` 순서입니다. 라이트/다크 토글은 `data-hkui-color-scheme`를 즉시 전환하고 `localStorage["hkui-site-color-scheme"]`에 저장합니다.
- 설정마다 저장 키·속성·선택지를 `shared/config/`의 파일 하나(예: `color-scheme.ts`)에 두고, `app/layouts/base-layout.astro`의 `<head>` 인라인 스크립트에는 `define:vars`로 넘겨 첫 그림 전에 적용합니다.
- 테마 선택지(`shared/config/theme.ts`)는 디자인 시스템 테마 파일(`themes/*.css`)에서 읽습니다. 기본 번들에 없는 테마 파일을 더하면 `app/styles/global.css`에도 불러오기를 추가합니다.

## 4. 첫 진입과 페이지 전환

- **사이트 안 이동**: `base-layout.astro`의 `<ClientRouter />`가 사이트 안 링크를 가로채 문서를 다시 불러오지 않고 바꿉니다. 바꾸는 동안 View Transition으로 본문(`site-main`)만 0.15초 겹쳐 바꾸고, 움직임 줄이기 설정에서는 전환 애니메이션을 끕니다(`app/styles/global.css`). 전환 그림을 찍는 동안에는 메뉴·탭의 색 전환을 꺼 이전 강조가 다시 번쩍이지 않게 합니다.
- **남는 요소(`transition:persist`)**: 헤더는 모든 페이지에서 같은 요소로 남습니다. 그래서 사이드바 없는 화면에서도 메뉴 버튼을 마크업에 두고 CSS로 숨깁니다. 사이드바는 갈래(`SITE_SECTIONS`)마다 이름을 달리해 남겨, 같은 갈래 안에서는 요소와 스크롤 위치가 그대로이고 다른 갈래로 가면 새 목록으로 겹쳐 바뀝니다. 남는 요소의 강조(`aria-current`)는 서버가 그린 값이 아니므로 `site-shell.astro` 스크립트가 주소에 맞춰 고치고, 강조된 사이드바 항목이 사이드바 밖에 있으면 사이드바만 스크롤해 보입니다.
- **루트 속성 유지**: 사이트 안 이동은 새 문서의 `<html>` 속성으로 루트를 바꿉니다. `astro:before-swap`에서 보기 설정(`data-hkui-*`)과 구현(`data-site-impl`), 고를 때 붙인 외부 글꼴 스타일시트를 새 문서로 옮깁니다. 전체화면 샌드박스 표시는 넘기지 않습니다. 새 보기 설정을 더할 때도 이 규칙(`data-hkui-` 접두어)을 따르면 따로 고칠 곳이 없습니다.
- **진행 막대**: 이동이 0.15초 안에 끝나면 아무것도 띄우지 않습니다. 더 걸리면 화면 맨 위에 브랜드 색 진행 막대를 띄우고, 최소 0.3초 보인 뒤 0.2초에 걸쳐 지웁니다. 막대도 남는 요소입니다. 움직임 줄이기 설정에서는 막대를 고정된 색으로만 보입니다.
- **스크립트 생애주기**: 페이지 모듈 스크립트(`<script>`)는 사이트를 연 동안 한 번만 돕니다. 페이지마다 할 일은 `astro:page-load`(처음 열 때도 옴)에서 하고, 이미 연결한 요소는 `data-bound`로 건너뜁니다. 문서·창에 건 리스너나 감시는 `AbortController`로 묶어 `astro:before-swap`에서 끊습니다(예: `sandbox-viewer.astro`). 버튼 복사처럼 단순한 조작은 문서에 한 번 건 위임 리스너로 처리합니다. 같은 내용의 인라인 스크립트(`is:inline`)도 다시 돌지 않으므로, 첫 그림 전에 할 일은 `astro:before-swap`에서 새 문서에 미리 적용합니다(예: `impl-choice.astro`).
- **방문 기록**: `history.pushState`·`replaceState`를 쓸 때는 라우터가 둔 상태(`history.state`)를 이어 받습니다. 지우면 뒤로가기로 그 기록에 돌아왔을 때 라우터가 이동을 처리하지 못합니다. 같은 페이지 안에서만 주소를 바꾸는 기록(전체화면 샌드박스)은 `popstate`를 라우터보다 먼저(capture) 받아 처리합니다.
- **빠른 목차**: 목차 마크업은 빌드 때 `astro-better-toc`가 채우고, 현재 절 강조는 라이브러리 스크립트 대신 `site-shell.astro`가 페이지마다 제목을 다시 모아 맡습니다. 라이브러리 스크립트는 첫 문서의 제목만 모으기 때문입니다.
- **첫 진입**: 화면을 가리지 않고, 별도 커스텀 요소 등록 스크립트 없이 정적 HTML과 CSS만으로 바로 첫 화면을 그립니다(ADR 0068). 보기 설정(`data-hkui-*`)은 `base-layout.astro`의 `<head>` 인라인 스크립트가 첫 그림 전에 적용합니다.

## 5. 시스템 맵과 컴포넌트 스튜디오

- 컴포넌트(`/components/`)는 `views/system-map/`이 2×2 청사진 격자(색·타이포그래피·곡률/여백·재질/입체감)와 38종 빌드 타임 정적 미니 프리뷰 카드를 보여 줍니다. 기존 `/map/`·`/components/overview/` 주소는 `/components/`로 리다이렉트합니다.
- 에셋(`/assets/`)은 `views/assets/`가 Bite Crew · Glyph Crew 아바타(3D · 2D · 32×32 Pixel), 상태 일러스트(Scenes 7종), 라인 필드 8종, `pickAvatar` 시드 테스트를 제공합니다. 기존 `/crews/` 주소는 `/assets/`로 리다이렉트합니다.
- 컴포넌트 페이지(`/components/<slug>/`)는 `SiteShell`의 `nav={false}` 위에 `widgets/component-doc/ui/component-doc.astro`가 중앙 집중 스튜디오(`ComponentStudio`)를 그립니다. 데스크톱은 좌측 열린 와이어프레임 스포트라이트 무대(하단 컷신 썸네일 바)와 우측 둥근 인스펙터(`옵션 · 쓰임 · 코드`)를 상단 정렬해 배치하고, 모바일(`< 64rem`)은 하단 고정 `frost + raised` 3탭 필 도크와 바텀 시트로 조작합니다. 예전 `/components/<slug>/sandbox/` 주소는 컴포넌트 페이지로 이동시키는 최소 리다이렉트 페이지가 받습니다.
- 커스터마이징(`/customize/`)은 ADR 0039의 바텀 시트 규칙을 유지합니다. 좁은 화면에서는 미리보기를 먼저 보이고, 테마 목록(모달)과 편집기(비모달)를 하단 고정 도크 버튼으로 여는 바텀 시트에 담습니다.

## 6. 문서 다이어그램 (한손 스케치 통일)

- **공통 스타일**: 해키스튜디오 문서의 모든 다이어그램은 한손 스케치(드로잉) 느낌으로 통일합니다. `shared/ui/doc-diagram.astro`(`DocDiagram`) 안에 `shared/lib/sketch-svg.ts`의 도우미(`sketchBox`·`sketchCurve`·`sketchLine`·`sketchBracket`)로 살짝 휘어진 펜선, 둥근 끝마감(`round`), 파스텔 오프셋 그림자, 열린 곡선 꺾쇠 화살촉을 그립니다.
- **색 규칙**: 기본 색은 `DocDiagram`의 시스템 토큰 기반 클래스(`.dg-*`)를 써서 라이트·다크·테마 전환을 자동으로 따릅니다. 외부 프레임워크를 구분해 보여 줄 때는 각 프레임워크 원래 색(예: React 파랑, Angular 빨강)을 `light-dark()`와 `@media (forced-colors: active)` 대응으로 반영합니다.
