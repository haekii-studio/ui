# 토큰 · 테마 · 재질 레퍼런스

`@haekii-studio/ui`는 3계층 토큰 파이프라인으로 동작합니다.

```text
테마 설정값 (--hkui-thm-*) → OKLCH 팔레트 (--hkui-pal-*) → 시스템 토큰 (--hkui-sys-*) → 컴포넌트 (.hkui-*)
```

앱은 **테마 설정값(`--hkui-thm-*`)**만 바꿔도 라이트/다크 대비(본문 L차 50+, 큰 글자·아이콘 L차 40+)가 자동으로 유지됩니다.

## 1. 페이지 · 영역 제어 속성 (`data-hkui-*`)

`<html>` 또는 특정 컨테이너 요소에 붙이면 그 안쪽 영역만 독립적으로 전환됩니다.

| 속성                     | 값                                      | 설명                                                        |
| ------------------------ | --------------------------------------- | ----------------------------------------------------------- |
| `data-hkui-theme`        | `neutral` \| 커스텀 이름                | 테마 선택. 생략 시 기본 단일 테마 `neutral`                 |
| `data-hkui-color-scheme` | `light` \| `dark`                       | 색 모드 강제. 생략 시 OS 설정(`light-dark()`) 추종          |
| `data-hkui-scale`        | `90` \| `95` \| `100` \| `105` \| `110` | 컴포넌트 크기·간격·글자 전체 배율(루트 `rem` 불변)          |
| `data-hkui-pointer`      | `fine` \| `coarse`                      | 포인터 밀도 고정(`coarse`는 터치용 1.15배 + 입력 최소 16px) |

## 2. 단일 기본 테마 규격 (`neutral`)

`soft` · `retro` 옵트인 테마를 제거하고 단일 기본 테마 `neutral`(무채색 잉크 블랙 프라이머리 · 순수 중립 7단계 · 4대 독립 상태색 · `solid` 기본 면)에 집중합니다.

| 설정 변수 (`--hkui-thm-*`)                                | `neutral` (기본 번들)                               | 역할                                                                    |
| --------------------------------------------------------- | --------------------------------------------------- | ----------------------------------------------------------------------- |
| `brand-hue` / `brand-chroma`                              | `268` / `0.01`                                      | 채도 `0.015` 이하는 잉크 블랙/화이트 무채색, `0.02+`는 유채색 자동 전환 |
| `neutral-hue` / `neutral-chroma`                          | `286` / `0.004`                                     | 순수 중립 회색 톤·채도                                                  |
| `info-hue` / `success-hue` / `warning-hue` / `danger-hue` | `263` / `157` / `62` / `27` (`status-chroma: 0.16`) | 프라이머리와 독립된 4대 시맨틱 상태색 (전 조합 WCAG AA 4.83:1+)         |
| `focus-hue`                                               | `263`                                               | 키보드 포커스 링 색상 각도                                              |
| `radius-box` / `field` / `selector`                       | `0.75rem`(12px) / `0.5rem`(8px) / `0.375rem`(6px)   | 박스·입력·선택자 둥글기 (`overlay`는 `box × 4/3 = 16px`, 시트 `20px`)   |
| `corner-box` / `field` / `selector`                       | `round` / `round` / `round`                         | 모서리 곡률                                                             |
| `scale-field` / `selector` / `space`                      | `1` / `1` / `1`                                     | 균형 밀도 배수(글자 크기 유지)                                          |
| `border-width` / `border-strength`                        | `1px` / `0%`                                        | 테두리 두께·진하기(`0%`로 박스 경계 통일)                               |
| `shadow-strength`                                         | `32%`                                               | 떠 있는 크롬·오버레이 그림자 강도                                       |
| `depth`                                                   | `raised`                                            | `raised`(그림자) \| `flat`(선 구분)                                     |
| `material`                                                | `solid`                                             | 기본 단색 면 (`data-material="frost" \| "glass"`로 단계 적용)           |
| `glass-opacity`                                           | `74%`                                               | `glass` 불투명도 (다크 자동 `-12%`, `frost`는 `84%` / `78%`)            |
| `noise`                                                   | `off`                                               | `on` 설정 시 채움 요소에 `soft-light` 미세 입자 질감                    |
| `font-sans` / `font-mono` / `font-heading` / `font-latin` | Pretendard Variable + system-ui                     | 글꼴 스택 (`latin` 지정 시 영문·숫자 우선 적용)                         |

> **커스텀 테마 작성 규칙**: 새 `[data-hkui-theme="<name>"]`을 정의할 때는 위 `--hkui-thm-*` 변수 **전체**를 빠짐없이 선언해야 중첩 영역에서 바깥 테마 값이 새지 않습니다.

## 3. 재질(`material`)과 노이즈(`noise`)

- **전역 테마 재질**: `--hkui-thm-material: frost | glass`를 주면 어두운 백드롭 없이 떠 있는 면(팝오버·드롭다운·콤보박스 목록·셀렉트 목록·날짜 팝업·중립 토스트·투명/비모달 바텀 시트)만 `@container style()`로 자동 추종합니다. 어두운 `::backdrop` 위에 뜨는 모달·얼럿 다이얼로그·드로어·어두운 바텀 시트는 라이트 모드 탁해짐을 막기 위해 기본 `solid`를 유지합니다.
- **개별 덮어쓰기 (3단계 재질 사다리)**: 카드(`plain`·`accent` 제외)·버튼(`filled`·`outlined`·`filled-outlined`)·떠 있는 면(모달·드로어 포함)에 `data-material="solid | frost | glass"`를 주면 해당 면만 재질을 입힙니다.
  - `solid` (면, 기본): 불투명 `100%`, 흐림·광택 없음
  - `frost` (반투명·간유리): 라이트 `84%` / 다크 `78%`, `blur(14px) saturate(140%)` + 윗면 1px 하이라이트
  - `glass` (글래스·맑은 유리): 라이트 `74%` / 다크 `62%`, `blur(22px) saturate(190%)` + 대각선 광택 + 안쪽 림 라이트
- **접근성 폴백**: `prefers-reduced-transparency: reduce`, `prefers-contrast: more`, `forced-colors: active` 및 `backdrop-filter` 미지원 환경에서는 자동으로 `solid`로 복귀합니다.

## 4. 자주 쓰는 시스템 토큰 (`--hkui-sys-*`)

앱 레이아웃(사이드바·분할 패널·채팅 영역 등)을 짤 때도 하드코딩 색 대신 시스템 토큰을 사용합니다.

- **바탕·경계**: `--hkui-sys-color-surface-default`(라이트 `#FFFFFF` · 다크 `neutral-18`), `-surface-raised`(라이트 `#FFFFFF` · 다크 `neutral-23`), `-surface-lowered`(라이트 `#F4F4F5` · 다크 `neutral-14`), `-surface-border`(라이트 `#E4E4E7` · 다크 `neutral-27` 1px 경계선)
- **글자**: `--hkui-sys-color-text-normal`(라이트 `#14161B`), `-text-quiet`(라이트 `#63636B`), `-text-link`(무채색 기본에서 `info` 깊은 파랑 자동)
- **색 역할 9칸 (6색)**: `--hkui-sys-color-<brand|neutral|info|success|warning|danger>-<fill|border|on>-<quiet|normal|loud>`
- **간격(4px 격자 × 여백 배수)**: `--hkui-sys-space-3xs`(2px) ~ `2xs`(4px) · `xs`(8px) · `s`(12px) · `m`(16px) · `l`(24px) · `xl`(32px) ~ `5xl`(80px)
- **글자 크기**: `--hkui-sys-font-size-2xs`(11px) · `xs`(12px) · `s`(14px) · `m`(16px) · `l`(18px) · `xl`(20px) · `2xl`(24px) · `3xl`(30px) · `4xl`(36px)
- **모서리·그림자·움직임**: `--hkui-sys-radius-s | m | l | box | overlay | field | selector | pill`, `--hkui-sys-shadow-s | m | l`, `--hkui-sys-transition-fast`(100ms) · `normal`(150ms) · `slow`(200ms)

## 5. Tailwind CSS v4 브리지 (`@haekii-studio/ui/tailwind.css`)

Tailwind v4 앱에서는 기본 스타일 뒤에 브리지를 한 줄 추가하면 `--hkui-sys-*` 토큰이 `@theme inline`으로 연결됩니다(`@haekii-studio/ui-react/tailwind.css`, `@haekii-studio/ui-angular/tailwind.css`에서도 동일 제공).

```css
@import "tailwindcss";
@import "@haekii-studio/ui/styles.css";
@import "@haekii-studio/ui/tailwind.css";
```

| 분류             | 대표 클래스 예시                                                                                                  |
| ---------------- | ----------------------------------------------------------------------------------------------------------------- |
| 바탕·면          | `bg-surface`, `bg-surface-raised`, `bg-surface-lowered`, `bg-disabled`, `bg-brand-quiet/normal/loud` _(6색 동일)_ |
| 테두리·선        | `border-surface`, `border-disabled`, `border-brand-quiet/normal/loud` _(6색 동일)_                                |
| 글자·아이콘      | `text-normal`, `text-quiet`, `text-link`, `text-disabled`, `text-brand-on-quiet/normal/loud` _(6색 동일)_         |
| 대표 축약        | `bg-brand`, `bg-info`, `bg-success`, `bg-warning`, `bg-danger`, `ring-focus`, `bg-overlay-modal`                  |
| 모양·글꼴·그림자 | `rounded-box`, `rounded-overlay`, `rounded-field`, `rounded-selector`, `font-sans`, `font-heading`, `font-mono`   |

- `dark:` 변형(`@custom-variant dark`)은 `data-hkui-color-scheme="dark"`와 OS 다크 설정(명시적 `light` 제외)을 모두 따릅니다.
