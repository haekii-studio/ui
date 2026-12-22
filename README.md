# Haekii UI

**Haekii UI**는 [Haekii Studio](https://github.com/haekii-studio)에서 만드는 프레임워크 중립 디자인 시스템입니다. 생김새는 Tailwind 없이 동작하는 표준 CSS 한 벌로 정하고, React·Angular 두 구현(과 순수 HTML/CSS)이 같은 `.hkui-*` 클래스와 data/ARIA 속성을 씁니다. Tailwind v4 프로젝트에서는 같은 레이어 이름(`theme`, `base`, `components`, `utilities`)으로 자연스럽게 호환됩니다.

- 문서 · 확인 사이트: <https://ui.haekii.org>
- 저장소: <https://github.com/haekii-studio/ui>

## 구성

| 경로                   | npm 패키지                  | 역할                                                                                        |
| ---------------------- | --------------------------- | ------------------------------------------------------------------------------------------- |
| `packages/ui`          | `@haekii-studio/ui`         | 공통 기반(일반 CSS·테마·Zag.js 코어·일러스트·아바타 자산·계약 메타데이터)                   |
| `packages/react`       | `@haekii-studio/ui-react`   | React 어댑터. `@haekii-studio/ui` CSS·코어·Zag.js로 표준 마크업을 직접 만듦                 |
| `packages/angular`     | `@haekii-studio/ui-angular` | Angular 어댑터. 원래 요소에 붙는 디렉티브로 `@haekii-studio/ui` CSS·코어·Zag.js 동작을 붙임 |
| `apps/site`            | —                           | 만든 것을 보여 주는 Astro SSG 확인 사이트 (`https://ui.haekii.org`)                         |
| `apps/preview-angular` | —                           | 확인 사이트가 iframe으로 띄우는 Angular 견본 앱                                             |

React·Angular 두 구현은 같은 `.hkui-*` 클래스와 data/ARIA 속성을 만들고(ADR 0024 · 0068), 상호작용 상태는 `@haekii-studio/ui` 코어의 Zag.js 상태 기계 하나를 함께 씁니다(ADR 0043 · 0054). 범용 아이콘 팩은 패키지에 싣지 않고 각 앱의 아이콘 라이브러리와 함께 쓰며, 빈 상태 일러스트·아바타 프리셋은 `@haekii-studio/ui/assets/{empty-state,avatars}` 서브패스에서 필요한 것만 골라 불러옵니다(ADR 0042 · 0054 · 0057).

## 실행

```sh
pnpm install
pnpm dev        # http://localhost:5176
pnpm check      # lint · format · build · knip · typecheck · test
```

## 만든 곳

<a href="https://github.com/haekii-studio">
  <img src="apps/site/public/haekii-studio.webp" alt="Haekii Studio" width="96" />
</a>

[Haekii Studio](https://github.com/haekii-studio) · MIT License
