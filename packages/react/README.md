# @haekii-studio/ui-react

**Haekii UI** 디자인 시스템의 React 어댑터 패키지입니다. 표준 HTML 요소와 `.hkui-*` 마크업, 접근성 동작을 React 컴포넌트로 직접 그리며, 스타일과 테마도 이 패키지 하나로 함께 설치·불러오기할 수 있습니다.

- 문서 · 확인 사이트: <https://ui.haekii.org/guide/react/>
- 저장소: <https://github.com/haekii-studio/ui>

## 설치

```sh
pnpm add @haekii-studio/ui-react
```

## 사용법

전역 CSS 진입점에서 스타일을 불러옵니다.

```css
@import "@haekii-studio/ui-react/styles.css";
/* Tailwind v4 브리지(선택) */
/* @import "@haekii-studio/ui-react/tailwind.css"; */
/* 유채색 브랜드 강조가 필요할 때만 설정값을 덮어쓴다 */
/* :root { --hkui-thm-brand-hue: 263; --hkui-thm-brand-chroma: 0.16; } */
```

컴포넌트를 가져와 사용합니다.

```tsx
import { Button } from "@haekii-studio/ui-react";

export function Example() {
  return <Button color="brand">저장</Button>;
}
```

전체 컴포넌트 API와 인터랙티브 예시는 [확인 사이트](https://ui.haekii.org/components/overview/)에서 볼 수 있습니다.

---

[Haekii Studio](https://github.com/haekii-studio) · MIT License
