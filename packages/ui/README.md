# `@haekii-studio/ui`

Haekii UI 디자인 시스템의 공통 기반 패키지입니다. Tailwind 없이 동작하는 표준 CSS·토큰·테마, 프레임워크 중립 Zag.js 코어·유틸리티, 일러스트·아바타 자산, 컴포넌트 계약 메타데이터를 제공합니다.

React·Angular 컴포넌트 어댑터는 각각 `@haekii-studio/ui-react`, `@haekii-studio/ui-angular` 패키지에서 제공합니다.

## 설치

```bash
pnpm add @haekii-studio/ui
```

## 사용 예

```css
/* 기본 스타일(토큰 + 컴포넌트 + 기본 테마) */
@import "@haekii-studio/ui/styles.css";

/* Tailwind v4 브리지(선택) */
/* @import "@haekii-studio/ui/tailwind.css"; */

/* 유채색 브랜드 강조가 필요할 때만 설정값을 덮어쓴다 */
/* :root { --hkui-thm-brand-hue: 263; --hkui-thm-brand-chroma: 0.16; } */
```

```ts
// 컴포넌트 자체 기본 아이콘 전역 교체
import { configureIcons } from "@haekii-studio/ui/core/icons";

// SPA 전환·부트 스플래시 유틸리티
import { dismissBootCover, whenDrawn } from "@haekii-studio/ui/core/page-transition";
import { createBootCoverMarkup, createBootInitScript } from "@haekii-studio/ui/core/boot-cover";

// Bite Crew · Glyph Crew 아바타 및 상태 일러스트(Scenes) 자산 (쓰는 것만 트리셰이킹)
import { avatarPixelDataUri, avatarPresetDataUri } from "@haekii-studio/ui/assets/avatars";
import {
  renderEmptyStateLineSvg,
  renderScene2dSvg,
  renderScenePixelSvg,
} from "@haekii-studio/ui/assets/empty-state";
import notFoundArt from "@haekii-studio/ui/assets/crews/glyph/3d/scenes/not-found.webp";
```

문서와 예시는 [ui.haekii.org](https://ui.haekii.org)에서 확인할 수 있습니다.
