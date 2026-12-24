# Haekii UI Design System (`ui.haekii.org` · Single Default Ink Black Theme)

## 1. 시각 방향과 원칙

- **단일 테마 집중**: `soft` · `retro` 옵트인 테마를 제거하고 **단일 기본 테마(`neutral` · 무채색 잉크 블랙)** 하나에 모든 컴포넌트·패턴·문서의 완성도를 집중합니다.
- **무채색 기본 + 유채색 확장**: 평소 UI 크롬과 주 강조는 순수 중립(`#14161B` 잉크 블랙 / `#FFFFFF` 순백, 다크 `#FAFAFA`)으로 물러나 콘텐츠·데이터·상태색이 선명하게 읽히도록 합니다. 유채색 브랜드가 필요한 앱은 `--hkui-thm-brand-hue`와 `--hkui-thm-brand-chroma`(0.02 이상) 두 줄로 OKLCH 브랜드 계단을 켤 수 있습니다.
- **예시 원칙**: 모든 시연과 문구는 범용 도메인(`팀 워크스페이스`, `문서 포털`, `과제 보드`, `주간 일정 정리`)만 사용합니다. 특정 회사·제품 이름과 URL을 하드코딩하지 않습니다.

## 2. 단일 기본 테마 규격 (`themes/neutral.css`)

### 무채색 프라이머리 (순흑 `#000000` 미사용)

- 라이트 `brand-fill-loud` / `text-normal`: `#14161B` (흰 바탕 `18.1:1`)
- 다크 `brand-fill-loud`: `#FAFAFA` (`#14161B` 글자)
- `brand-on-loud`: 라이트 `#FFFFFF` / 다크 `#14161B`
- `text-link`: 무채색 기본에서 `info` 깊은 파랑(`#1D4ED8` 계열) 자동 적용

### 순수 중립 7단계 (라이트 기준)

- `surface-default` (`neutral-99`): `#FFFFFF` (메인 캔버스, 활성 면)
- `surface-raised` (`neutral-98` 입력·호버 / `neutral-100` 카드·오버레이): `#FAFAFA` / `#FFFFFF`
- `surface-lowered` (`neutral-96`): `#F4F4F5` (사이드바, 읽기 전용 입력, 무대 바탕)
- `neutral-fill-quiet` (`neutral-95`): `#F0F0F2` (중립 강조 필, 배지, 비활성 바탕)
- `neutral-fill-normal` (`neutral-90`): `#EBEBED` (활성 내비 필, 호버/선택 면)
- `surface-border` (`neutral-93`): `#E4E4E7` (1px 헤어라인 구조 구분선, `--hkui-thm-border-strength: 0%`)
- `text-quiet` (`neutral-40`): `#63636B` (보조 설명, 메타, 비활성 아이콘; 흰 바탕 `5.95:1`)

_(다크 모드 바탕면 계단은 `neutral-14` / `neutral-18` / `neutral-23` / `neutral-27`을 유지합니다.)_

### 4대 독립 시맨틱 상태색 (WCAG AA `4.5:1+`)

| 색        | 조용 면 (`fill-quiet`) | 선 (`border-normal`) | 진한 면·글자 (`fill-loud` / `on-quiet`) | 라이트 대비 |
| --------- | ---------------------- | -------------------- | --------------------------------------- | ----------- |
| `info`    | `#EFF6FF`              | `#BFDBFE`            | `#1D4ED8` 근사 (`oklch 0.515`)          | `5.45:1`    |
| `success` | `#ECFDF3`              | `#BBF7D0` 근사       | `#157347`                               | `5.57:1`    |
| `warning` | `#FEF6E7`              | `#FDE68A` 근사       | `#A15C07`                               | `4.83:1`    |
| `danger`  | `#FEF2F2`              | `#FECACA`            | `#C81E1E` 근사 (`oklch 0.545`)          | `5.04:1`    |

### 정돈된 `round` 곡률과 오버레이 스케일

- `radius-selector`: `6px` (`0.375rem`) — 체크박스, 배지, 작은 선택 요소
- `radius-field`: `8px` (`0.5rem`) — 버튼, 텍스트 필드, 셀렉트, 콤보박스, 세그먼트 컨트롤
- `radius-box`: `12px` (`0.75rem`) — 카드, 메뉴, 팝오버, 토스트, 콜아웃
- `radius-overlay`: `16px` (`calc(var(--hkui-thm-radius-box) * 4 / 3)`) — 모달·얼럿 다이얼로그
- 바텀 시트 상단: `20px` (`calc(var(--hkui-sys-radius-overlay) * 1.25)`)
- 세 묶음 모두 `round` 곡률(스쿼클 없음)

### 밀도 · 재질 · 3단계 입력 칸 명암

- 밀도 배수: `scale-field: 1`, `scale-selector: 1`, `scale-space: 1`, `border-width: 1px`, `border-strength: 0%`, `shadow-strength: 32%`
- 재질: `depth: raised`, `material: solid`(기본 면), `glass-opacity: 74%`, `noise: off`
  - 3단계 재질 사다리: **`solid`**(100% 단색 면, 기본) → **`frost`**(라이트 84% / 다크 78%, `blur(14px) saturate(140%)`) → **`glass`**(라이트 74% / 다크 62%, `blur(22px) saturate(190%)` + 155° 광택 + 안쪽 림 라이트)
- 3단계 입력 칸 명암: 편집 가능 `outlined` `#FAFAFA` 톤(`surface-lowered 35% + surface-default`), 초점 `#FFFFFF`(`surface-raised`), 읽기 전용 `#F4F4F5`(`surface-lowered`), 비활성 `#F0F0F2`(`disabled-fill`)

## 3. 중앙 집중 3열 레이아웃 (Option A)

- 상단 고정 헤더(`56px`, 하단 `1px` 미세 경계선)와 `Docs · Components` 본문 3열을 **단일 `max-width: 1320px` 컨테이너**(`margin: 0 auto`)에 정렬합니다.
  - 좌측 열린 탐색 목록 `228px` (회색 사이드바 벽·우측 세로 경계선 제거)
  - 중앙 본문·무대 `720~740px`
  - 우측 얇은 TOC `196px` (`1px` 좌측 레일 + 활성 표시)
- `Components` 무대는 무테두리 `#F4F4F5` 톤 면 안에서 `라이트 | 다크` 전환과 `비교`(라이트 · 다크 나란히) 토글, `React | Angular`, `Desktop | Mobile(Sheet)`을 전환하고, 아래로 `옵션 · 쓰임 · 접근성 · API`를 수직 배치합니다.

## 4. 타이포그래피

- **본문·제목**: `"Pretendard Variable", Pretendard, system-ui, -apple-system, sans-serif` (`word-break: keep-all`)
  - 홈 Display H1: `52px / 700 / -0.035em / 1.15`
  - 문서·컴포넌트 H1: `34px / 700 / -0.03em / 1.2`
  - H2: `21px / 600 / -0.02em / 1.35`
  - 본문: `15px / 400 / 1.75 / max 68ch`
- **워드마크 전용**: `"Fredoka", ui-rounded, sans-serif` (`600`, `-0.015em`)
- **코드·API 토큰**: `"JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, monospace` (`13px / 1.65`)

## 5. 금지 사항

- `soft` · `retro` · `modern` 테마 이름이나 옵트인 경로를 다시 추가하지 않습니다.
- 구 빈 상태 일러스트(`drawing` · `modern-3d` · `pixel-8bit`) 및 구 아바타(`aura` · `pastel` · `tile`)를 다시 추가하지 않습니다(Bite Crew · Glyph Crew 사용, ADR 0072).
- 순수 `#000000`, 과도한 네온 글로우, 이중 부유(재질 면 안 재질 중첩), 테두리 박스 중첩을 금지합니다.
- 이모지·가짜 수치·특정 회사 제품명/URL 하드코딩을 금지합니다.
