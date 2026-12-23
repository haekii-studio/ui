# @haekii-studio/ui-angular

**Haekii UI** 디자인 시스템의 Angular 어댑터 패키지입니다. 원래 HTML 요소에 붙는 독립형(standalone) 디렉티브와 컴포넌트로 `.hkui-*` 마크업과 접근성 동작을 제공하며, 스타일과 테마도 이 패키지 하나로 함께 설치·불러오기할 수 있습니다.

- 문서 · 확인 사이트: <https://ui.haekii.org/guide/angular/>
- 저장소: <https://github.com/haekii-studio/ui>

## 설치

```sh
pnpm add @haekii-studio/ui-angular
```

## 사용법

전역 스타일시트(`styles.css`)에서 스타일을 불러옵니다.

```css
@import "@haekii-studio/ui-angular/styles.css";
/* Tailwind v4 브리지(선택) */
/* @import "@haekii-studio/ui-angular/tailwind.css"; */
/* 유채색 브랜드 강조가 필요할 때만 설정값을 덮어쓴다 */
/* :root { --hkui-thm-brand-hue: 263; --hkui-thm-brand-chroma: 0.16; } */
```

컴포넌트에서 필요한 디렉티브를 가져와 표준 HTML 요소에 붙입니다.

```ts
import { Component } from "@angular/core";
import { HkuiButton } from "@haekii-studio/ui-angular";

@Component({
  selector: "app-example",
  imports: [HkuiButton],
  template: `<button hkuiButton color="brand">저장</button>`,
})
export class ExampleComponent {}
```

전체 컴포넌트 API와 인터랙티브 예시는 [확인 사이트](https://ui.haekii.org/components/overview/)에서 볼 수 있습니다.

---

[Haekii Studio](https://github.com/haekii-studio) · MIT License
