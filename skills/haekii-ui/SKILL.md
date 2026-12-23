---
name: haekii-ui
description: "앱에서 @haekii-studio/ui-* 디자인 시스템(CSS 토큰·테마·재질, React·Angular 37종, SPA 전환·부트 스플래시 기본기, 빈 상태 일러스트·아바타 프리셋)을 도입·조합하거나 커스텀 테마를 설계할 때 사용한다."
audience: dev
autonomy: advisory
tier: product
activation:
  package_dependencies:
    - "@haekii-studio/ui"
    - "@haekii-studio/ui-react"
    - "@haekii-studio/ui-angular"
---

# Haekii UI 사용 가이드

`@haekii-studio/ui-*`는 Tailwind 없이 동작하는 표준 CSS 토큰·컴포넌트 스타일 한 벌 위에 **React · Angular** 두 구현을 동일한 마크업 규약(`.hkui-*` + `data-*` / ARIA)으로 제공하는 디자인 시스템입니다.

- 문서 · 확인 사이트: <https://ui.haekii.org>
- 저장소: <https://github.com/haekii-studio/ui>

## 1. 패키지 구성과 진입 임포트

| 패키지                      | 역할                                                                                        | 기본 임포트                                                                                                                                                                                                      |
| --------------------------- | ------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `@haekii-studio/ui`         | 공통 기반(OKLCH CSS·테마·Zag.js 코어·전환/부트 기본기·컴포넌트 기본 아이콘·일러스트/아바타) | `@import "@haekii-studio/ui/styles.css";`<br>`@import "@haekii-studio/ui/tailwind.css";` (선택)<br>`@haekii-studio/ui/core/{icons,page-transition,boot-cover}`, `@haekii-studio/ui/assets/{avatars,empty-state}` |
| `@haekii-studio/ui-react`   | React 19 어댑터 (네이티브 DOM + Zag.js)                                                     | `import { Button } from "@haekii-studio/ui-react";`<br>`@import "@haekii-studio/ui-react/styles.css";`<br>`@import "@haekii-studio/ui-react/tailwind.css";` (선택)                                               |
| `@haekii-studio/ui-angular` | Angular 22 디렉티브 어댑터 (`HkuiButton` 등)                                                | `import { HkuiButton } from "@haekii-studio/ui-angular";`<br>`@import "@haekii-studio/ui-angular/styles.css";`<br>`@import "@haekii-studio/ui-angular/tailwind.css";` (선택)                                     |

> 주의: `@haekii-studio/ui`의 CSS 엔트리는 `@haekii-studio/ui/styles.css`입니다. React/Angular 패키지에서도 `@haekii-studio/ui-react/styles.css`, `@haekii-studio/ui-angular/styles.css`로 동일 스타일을 불러올 수 있습니다.

## 2. 핵심 구현 원칙

1. **토큰 우선 커스터마이징**: 브랜드 색·곡선·밀도·테두리·그림자·재질은 `--hkui-thm-*` 테마 변수와 `data-hkui-*` 속성으로 조정합니다. 컴포넌트 내부 클래스에 임의의 인라인 스타일이나 하드코딩 색을 덮어쓰지 않습니다.
2. **Tailwind v4 호환**: `@haekii-studio/ui`는 `theme`, `base`, `components`, `utilities` 캐스케이드 레이어를 사용하므로 Tailwind v4 유틸리티 레이어와 안전하게 공존합니다. 선택 브리지 `@haekii-studio/ui/tailwind.css`(또는 `-react`/`-angular`)를 함께 불러오면 시스템 토큰 유틸리티(`bg-surface`, `text-quiet`, `rounded-field` 등)와 `data-hkui-color-scheme="dark"` 기반 `dark:` 변형이 자동 연결됩니다.
3. **두 구현의 동일 DOM 계약**: React·Angular 모두 동일한 `.hkui-<slug>` 클래스, `data-variant`, `data-color`, `data-size`, `data-material` 속성을 사용합니다. 순수 HTML/CSS만 쓰는 화면에서도 같은 클래스·속성 규약을 그대로 적용할 수 있습니다.
4. **외부 아이콘 라이브러리 선택 · 컴포넌트 전용 자산 서브패스**: 범용 UI 아이콘 묶음은 패키지에 포함하지 않습니다. 앱 환경에 맞는 검증된 외부 아이콘 라이브러리(**Lucide**, **Solar(Iconify)**, **Phosphor**, **Tabler** 등)를 하나 골라 쓰고, 컴포넌트가 자체적으로 그리는 기본 아이콘 10종(달력·닫기·상태·화살표)만 필요할 때 `@haekii-studio/ui/core/icons`의 `configureIcons()`로 맞춥니다. 빈 상태 일러스트와 아바타 프리셋은 해당 컴포넌트와 함께 `@haekii-studio/ui/assets/{empty-state,avatars}` 서브패스로만 불러옵니다.
5. **컴포넌트 조합 우선**: 새 UI가 필요할 때는 먼저 37종 기본 컴포넌트 조합으로 해결하고, 시스템 공통 부품이 부족하거나 시각 결함이 보이면 앱 임시 패치로 굳히기 전에 `Haekii UI`에 피드백·개선으로 환류합니다.

## 3. 빠른 도입 체크리스트

1. 앱 엔트리에 `@haekii-studio/ui/styles.css`를 1회 임포트합니다(단일 기본 테마 `neutral` 포함: 무채색 잉크 블랙 프라이머리 · 4대 독립 상태색 · `solid` 기본 면 재질). 유채색 브랜드 강조가 필요하면 `--hkui-thm-brand-hue`와 `--hkui-thm-brand-chroma`(0.02 이상)를 덮어쓰고, 반투명·유리는 필요한 자리에만 `data-material="frost" | "glass"`로 적용합니다.
2. 프레임워크에 맞는 어댑터 패키지(`@haekii-studio/ui-react` | `@haekii-studio/ui-angular`)를 설치합니다. 순수 CSS·코어·자산만 쓸 때는 `@haekii-studio/ui`만 설치합니다.
3. 앱에서 쓸 외부 아이콘 라이브러리(기본 추천: **Lucide**, 부드러운 톤: **Solar(Iconify)**, 다양한 웨이트: **Phosphor**, 대시보드 다량 아이콘: **Tabler**)를 정해 일관되게 사용하고, 컴포넌트 자체 기본 아이콘 10종을 바꾸려면 진입점에서 `configureIcons()`를 1회 호출합니다.
4. 아이콘 권장 기준, `EmptyState` 일러스트, `Avatar` 프리셋 사용법은 [references/assets.md](references/assets.md)를 확인합니다.
5. 상세 스펙은 아래 레퍼런스 문서를 필요한 항목만 선택해 읽습니다.

## 4. 상세 레퍼런스

| 문서                                                                | 언제 읽는가                                                                                                                                                         |
| ------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [tokens-and-themes.md](references/tokens-and-themes.md)             | OKLCH 테마 변수(`--hkui-thm-*`), 시스템 토큰(`--hkui-sys-*`), 단일 기본 테마 `neutral`(잉크 블랙·4대 상태색), `frost`/`glass` 재질·`noise`, `data-hkui-*` 속성 제어 |
| [components.md](references/components.md)                           | 37종 컴포넌트 전체 카탈로그, React / Angular 매핑, 공통 `variant`·`color`·`size`·슬롯 규약                                                                          |
| [assets.md](references/assets.md)                                   | 추천 외부 아이콘 라이브러리(Lucide·Solar·Phosphor·Tabler), `configureIcons()` 전역 교체, `EmptyState` 일러스트, `Avatar` 프리셋                                     |
| [dogfooding-and-patterns.md](references/dogfooding-and-patterns.md) | 커스텀 앱 테마 작성법, 로컬 `Haekii UI` 연결 도그푸딩, 앱 전용 래퍼 경계, 누락 컴포넌트 대응 패턴                                                                   |
