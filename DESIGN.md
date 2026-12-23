# Haekii UI Design System (`ui.haekii.org` — Neutral Default · Architectural Precision)

## 1. 시각 방향과 레퍼런스

- **미학**: **Google Antigravity**, **Linear**, **Vercel (Geist)** 계열의 정밀한 개발자 도구 미니멀리즘을 기준으로 삼습니다.
- **위계**: 넓은 톤 면(surface plane) 계단이 주된 레이아웃 구조를 만듭니다. 모서리는 절제되고 팽팽하며, 경계선은 인접 배경 대비 3~4% 어두운 1px 선으로 조용하게 구분합니다.
- **밀도**: 균형 잡힌 에디토리얼 밀도(5/10)를 유지해 타이포그래피·코드·실시간 미리보기가 충분히 숨 쉬게 합니다.
- **예시 원칙**: 모든 시연과 문구는 범용 도메인(`팀 워크스페이스`, `문서 포털`, `과제 보드`, `주간 일정 정리`)만 사용합니다. 특정 회사·제품 이름과 URL을 하드코딩하지 않습니다.

## 2. `Neutral` 기본 테마 규격

`Neutral`은 공식 사이트 크롬과 컴포넌트 문서의 기본 테마입니다. (`Modern` 테마는 완전히 제거되었습니다. 단, `empty-state` 일러스트 스타일명 `modern-3d`는 테마와 별개이므로 유지합니다.)

### 라이트 모드 3단 톤 면 계단

- `surface-lowered`: `#F3F3F6` — 무대 배경, 코드 영역, 트랙 바탕, 보조 조작 면
- `surface-default`: `#FAFAFB` — 페이지 바탕, 열린 좌측 탐색 사이드바
- `surface-raised`: `#FFFFFF` — 떠 있는 시트, 카드, 버튼, 팝오버

_(다크 모드 계단은 ADR 0064 규격 `neutral-14` / `neutral-18` / `neutral-23` / `neutral-27`을 유지합니다.)_

### 미세 경계선

- `surface-border`: `#EBEBEF` (`rgba(20, 20, 23, 0.065)`) — 인접 배경 대비 3~4% 차 1px 단일 선만 사용합니다(`--hkui-thm-border-strength: 0%`).
- 2px 이중 테두리와 고대비 회색 외곽선을 금지합니다.

### 절제된 라운드 (스쿼클 없음)

- `radius-box`: `8px` (`0.5rem`) — 무대, 코드 영역, 카드, 메뉴, 다이얼로그, 패널
- `radius-field`: `6px` (`0.375rem`) — 버튼, 검색 입력, 셀렉트, 드롭다운 트리거, 세그먼트 컨트롤
- `radius-selector`: `4px` (`0.25rem`) — 활성 탐색 강조, 배지, 체크박스
- `corner-box / corner-field / corner-selector`: 모두 `round` (스쿼클 없음)

### 입체감과 그림자

- **정적 패널·카드·코드 영역**: `flat`(그림자 없음). `#F3F3F6` / `#FAFAFB` / `#FFFFFF` 면 대비와 `1px solid #EBEBEF` 선으로만 구분합니다.
- **떠 있는 오버레이(드롭다운 메뉴, 팝오버, 모달, 바텀 시트)**: 얇은 접촉 그림자만 사용합니다(`--hkui-thm-depth: raised`, `--hkui-thm-material: solid`, `--hkui-thm-shadow-strength: 40%`).

### 잉크 위계와 브랜드 마크

- 주 잉크(`text-normal` / `neutral-fill-loud`): `#141417`
- 본문 슬레이트: `#4E4E56` (시스템 `text-quiet` `neutral-40` 근사)
- 보조 스톤: `#8A8A94` (분류 제목, 비활성 목차, 단축키 힌트)
- 활성·호버 미세 채움: `#ECECF0`
- 브랜드 마크 포인트(로고 전용): 코랄 여우 심볼 (`#F25D4E` → `#E04638` → `#CC382B`). 크롬 영역 장식용 색 배지를 금지합니다.

## 3. 테마 3체제 (`Modern` 제거 완료)

| 테마                   | 역할                | 표면과 강조                                                     | 모서리와 곡률                       | 입체감과 재질                                    |
| ---------------------- | ------------------- | --------------------------------------------------------------- | ----------------------------------- | ------------------------------------------------ |
| **`Neutral`** _(기본)_ | 정밀 기준선         | `#F3F3F6` / `#FAFAFB` / `#FFFFFF`, `#EBEBEF` 선, `#141417` 잉크 | `8px` / `6px` / `4px`, `round`      | 정적 면 평면, 오버레이 얇은 접촉 그림자, `solid` |
| **`Soft`** _(옵트인)_  | 제품 검증 프리셋    | 라벤더 중립, 바이올렛 강조                                      | `20px` / `12px` / `6px`, `squircle` | `raised`, `glass`, 깊은 그림자(`45%`)            |
| **`Retro`** _(옵트인)_ | 워크스테이션 프리셋 | 종이 톤 중립, 코발트 블루 강조                                  | `0px` 직각, `round`                 | `flat`, `solid`, `noise: on`                     |

## 4. 중앙 집중 3열 레이아웃 (Option A)

- 상단 고정 헤더(`56px`, 하단 `1px` 미세 경계선)와 `Docs · Components` 본문 3열을 **단일 `max-width: 1320px` 컨테이너**(`margin: 0 auto`)에 정렬합니다.
  - 좌측 열린 탐색 목록 `228px` (회색 사이드바 벽·우측 세로 경계선 제거)
  - 중앙 본문·무대 `720~740px`
  - 우측 얇은 TOC `196px` (`1px` 좌측 레일 + 활성 표시)
- `Components` 무대는 무테두리 `#F3F3F6` 톤 면 안에서 `Neutral 기본` vs `Soft / Retro` 비교, `React | Angular`, `Desktop | Mobile(Sheet)`을 전환하고, 아래로 `옵션 · 쓰임 · 접근성 · API`를 수직 배치합니다.

## 5. 타이포그래피

- **본문·제목**: `"Pretendard Variable", Pretendard, system-ui, -apple-system, sans-serif` (`word-break: keep-all`)
  - 홈 Display H1: `52px / 700 / -0.035em / 1.15`
  - 문서·컴포넌트 H1: `34px / 700 / -0.03em / 1.2`
  - H2: `21px / 600 / -0.02em / 1.35`
  - 본문: `15px / 400 / 1.75 / max 68ch`
  - 탐색 항목: `13.5px / 400` (활성 `500`)
  - 분류 라벨: `11.5px / 600`
- **워드마크 전용**: `"Fredoka", ui-rounded, sans-serif` (`600`, `-0.015em`)
- **코드·API 토큰**: `"JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, monospace` (`13px / 1.65`)

## 6. 금지 사항

- `Modern` 테마 이름·참조를 남기지 않습니다(`empty-state` 일러스트 스타일명 `modern-3d` 제외).
- `Neutral` 기본 크롬·컴포넌트에 `14px`/`16px`/`20px` 과도한 라운드나 스쿼클을 쓰지 않습니다.
- 테두리 상자 안에 테두리 상자를 중첩하지 않습니다.
- 제목 위 라벨(eyebrow)·섹션 번호(`01/02/03`)·장식 배지 모음·회색 전체 높이 사이드바 벽을 쓰지 않습니다.
- 이모지·네온 발광·가짜 수치·순수 `#000000`·특정 회사 제품명/URL 하드코딩을 금지합니다.
