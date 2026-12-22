# 0068. 웹 컴포넌트(`<hkui-*>`)와 CDN 번들(`hkui.js`)을 제거하고 React·Angular 2구현 체제로 단순화한다

- 날짜: 2026-12-22
- 상태: 채택
- 대체하는 결정: [0021](0021-web-components-first-and-separate-adapters.md), [0023](0023-web-component-first-paint.md)
- 부분 대체·관련 결정: [0024](0024-three-implementations-and-component-doc.md), [0045](0045-single-sandbox-viewer.md), [0049](0049-single-package-adapter-styles.md), [0054](0054-consolidate-three-packages.md)

## 맥락

Haekii UI는 초기 설계에서 프레임워크 없는 환경과 CDN 직결을 목표로 Light DOM 기반 웹 컴포넌트(`<hkui-*>`, Lit)를 함께 제공하고, 웹 컴포넌트·React·Angular 세 구현을 동시 유지하는 체제를 채택했다(ADR 0021 · 0023 · 0024).

그러나 실제 소비 앱과 제품군을 운영해 본 결과 다음과 같은 사실이 분명해졌다.

1. **실제 소비처는 React·Angular 번들러 환경에 집중되어 있다**: 내부 제품과 소비 앱 모두 `@haekii-studio/ui-react` 또는 `@haekii-studio/ui-angular`를 npm 패키지로 설치해 쓰며, `<hkui-*>` 웹 컴포넌트나 jsDelivr/unpkg CDN 번들(`hkui.js`)을 사용하는 소비처가 없다.
2. **유지·검증 비용의 불균형**: 컴포넌트를 하나 추가하거나 수정할 때마다 Lit 기반 `<hkui-*>` 구현, Custom Elements Manifest(`custom-elements.json`), CDN 전용 Vite 번들, `.hkui-cloak` 및 첫 진입 렌더 차단 스크립트, 확인 사이트의 웹 컴포넌트 무대·코드 탭·렌더러까지 함께 유지해야 했다.
3. **공통 기반의 본질은 이미 순수 CSS + Zag.js 코어 + 자산에 있다**: `@haekii-studio/ui`의 핵심 가치는 Tailwind 없이 동작하는 표준 CSS 토큰·테마·컴포넌트 스타일(`./styles.css`, `./themes/*.css`), 프레임워크 중립 Zag.js 상태 기계·유틸리티(`./core/*`), 일러스트·아바타 자산(`./assets/*`), 계약 메타데이터(`./contract`, `./api.json`, `./llms.txt`)이다. 이 기반만 유지해도 React·Angular 어댑터와 향후 다른 프레임워크 어댑터, 또는 순수 HTML/CSS 사용이 모두 가능하다.

## 결정

`@haekii-studio/ui`에서 웹 컴포넌트 구현과 CDN 전용 번들을 완전히 제거하고, **순수 CSS + Zag.js 코어 + 자산 공통 기반 위의 React · Angular 2구현 체제**로 전환한다.

1. **`@haekii-studio/ui` 패키지 범위 재정의**
   - `packages/ui/src/wc/`, `packages/ui/src/styles/base/web-components.css`, `packages/ui/src/styles/utilities/cloak.css`, CDN 전용 Vite 빌드 설정(`vite.config.ts`)을 삭제한다.
   - `package.json`의 루트 웹 컴포넌트 진입점(`.`), `./hkui.js`, `./custom-elements.json`, `jsdelivr`, `unpkg`, `customElements` 필드를 제거하고 `lit`, `@zag-js/vanilla`, `@custom-elements-manifest/analyzer`, `vite`, Playwright 의존성을 정리한다.
   - 소비 앱과 어댑터가 사용하는 `./styles.css`, `./themes/*.css`, `./contract`, `./core/*`, `./assets/*`, `./api.json`, `./llms.txt` 서브패스 export는 `publishConfig.exports`까지 깨지지 않게 유지한다.
   - `dist/api.json`과 `dist/llms.txt`는 `custom-elements.json` 대신 컴포넌트 CSS 머리말·테마·자산·코어 원천에서 직접 생성한다.
2. **React · Angular 2구현 체제와 확인 사이트 정리**
   - 새 컴포넌트 추가·수정 시 CSS, React 어댑터(`@haekii-studio/ui-react`), Angular 어댑터(`@haekii-studio/ui-angular`), 테스트, 확인 사이트 문서를 함께 끝낸다.
   - `apps/site`의 컴포넌트 문서·템플릿 플레이그라운드·가이드에서 웹 컴포넌트 무대·코드 탭·CDN 안내·렌더 차단 통합(`render-blocking-web-components.mjs`)을 제거하고, 개요 미리보기는 React 정적 마크업(`renderToStaticMarkup`)으로 생성한다.
   - `apps/site` 자체 UI에서 쓰던 `<hkui-*>` 태그는 표준 HTML/CSS(`.hkui-*`)와 공용 코어 유틸리티(`@haekii-studio/ui/core/sheet-gestures` 등)로 대체한다.
3. **CI · 자동 운영 · 문서 정리**
   - 브라우저 테스트용 Chromium 설치 대상을 `packages/ui`에서 `@haekii-studio/ui-react`로 옮긴다(`check.yml`, `publish.yml`).
   - `docs/guides/web-components.md`를 삭제하고, `AGENTS.md`·`README.md`·가이드·스킬·월간 웹 표준 점검 지침에서 웹 컴포넌트와 Lit 참조를 제거한다.

## 기각한 대안

- **웹 컴포넌트를 별도 패키지(`@haekii-studio/ui-wc`)로 분리해 유지**: 실제 소비처가 없는 상태에서 별도 패키지·테스트·배포 파이프라인을 계속 관리하는 것은 비용만 남기고 실익이 없어 기각했다. 향후 프레임워크 없는 환경의 실제 수요가 생기면 표준 CSS와 `@haekii-studio/ui/core/*` 위에 언제든 새 어댑터 패키지로 다시 올릴 수 있다.
- **CDN용 `hkui.css` 단독 진입점만 남기기**: `styles.css`와 테마 CSS는 npm 패키지에 그대로 포함되어 있어 필요 시 패키지 파일 경로로도 참조할 수 있으며, 별도 CDN 전용 필드(`jsdelivr`/`unpkg`)와 안내 문서를 유지할 이유가 없어 함께 정리했다.

## 결과

- `@haekii-studio/ui`의 빌드·테스트가 순수 CSS 빌드, TypeScript 코어·자산 컴파일, 계약/문서 생성, Node 단위 테스트로 단순화되고 의존성 수와 CI 부담이 줄어든다.
- React·Angular 소비 앱(`@haekii-studio/ui-react`, `@haekii-studio/ui-angular` 및 `@haekii-studio/ui/{styles.css,themes/*,core/*,assets/*}`)은 기존 import 경로 그대로 호환된다.
- 과거 결정([0021](0021-web-components-first-and-separate-adapters.md), [0023](0023-web-component-first-paint.md))의 웹 컴포넌트·첫 진입 정책과 [0024](0024-three-implementations-and-component-doc.md)·[0045](0045-single-sandbox-viewer.md)·[0054](0054-consolidate-three-packages.md)의 3구현·CDN 부분은 이 결정으로 대체된다.
