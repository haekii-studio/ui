# 0069. 기본 테마를 `neutral`(뉴트럴)로 전환하고 확인 사이트를 1320px 중앙 에디토리얼 구조로 정리한다

- 날짜: 2026-12-23
- 상태: 채택
- 대체 대상: [0055](0055-modern-default-and-retro-theme.md)의 기본 테마 이름·설정(`modern` → `neutral`)
- 관련 결정: [0064](0064-surface-elevation-ladder-and-quiet-borders.md), [0068](0068-remove-web-components-and-cdn.md)

## 맥락

기존 기본 테마 `modern`은 스쿼클 박스(`0.875rem`), 반투명 `frost` 재질, 낮은 배수(`0.82`)를 조합해 실제 업무 화면과 문서 사이트에서 지나치게 둥글고 답답해 보였다. 또한 확인 사이트의 `Docs`와 `Components`가 서로 다른 셸 구조(좌측 고정 벽·전폭 워크벤치)를 사용해 중첩 테두리와 시각적 피로도가 높았다.

Google Antigravity·Linear·Vercel(Geist) 계열의 절제된 톤 면 계단과 미세 경계선 규격을 디자인 시스템의 기본 기준으로 삼고, 공식 사이트 전체 레이아웃을 단일 구조로 통일할 필요가 생겼다.

## 결정

1. **`modern` 테마를 제거하고 `neutral`(뉴트럴)을 기본 테마로 승격한다.**
   - `packages/ui/src/styles/themes/modern.css`를 삭제하고 `themes/neutral.css`를 기본 번들(`index.css` → `dist/hkui.css`)에 포함한다.
   - 테마 체제는 `neutral`(기본) · `soft` · `retro` 세 개로 유지한다.
   - `empty-state` 일러스트 스타일명 `modern-3d`는 테마와 무관한 자산 식별자이므로 유지한다.
2. **`neutral` 기본 토큰 규격을 확정한다.**
   - 라이트 면 계단: `neutral.css`에서 팔레트 손질 규칙으로 `neutral-96`(`#F3F3F6`) · `neutral-99`(`#FAFAFB`) · `neutral-93`(`#EBEBEF`) · `neutral-15`/`20`(`#141417`)을 맞춘다. 다크 계단(`14/18/23/27`)은 [0064](0064-surface-elevation-ladder-and-quiet-borders.md)를 그대로 유지한다.
   - 모서리와 곡률: `radius-box: 0.5rem(8px)`, `radius-field: 0.375rem(6px)`, `radius-selector: 0.25rem(4px)`, 세 묶음 모두 `round`(스쿼클 없음).
   - 경계선: `--hkui-thm-border-width: 1px`, `--hkui-thm-border-strength: 0%`로 배경 대비 3~4% 미세 단일 선만 유지한다.
   - 입체감과 재질: 정적 패널·카드는 원래 그림자가 없으며, 떠 있는 오버레이에만 얇은 접촉 그림자가 유지되도록 `depth: raised`, `material: solid`, `glass-opacity: 100%`, `shadow-strength: 40%`, `noise: off`를 지정한다.
   - 크기·여백 배수: 에디토리얼 기준 균형 밀도로 `scale-field: 0.88`, `scale-selector: 0.9`, `scale-space: 0.9`를 채택한다.
3. **공식 사이트(`apps/site`)의 시각 기준을 루트 `DESIGN.md`와 Option A(`1320px` 중앙 3열)로 통일한다.**
   - `Docs`와 `Components`가 동일한 `max-width: 1320px` 중앙 컨테이너(`228px` 열린 목록 · `720~740px` 중앙 본문/무대 · `196px` 우측 TOC)를 공유한다.
   - `Home`은 기존 3단 아이소메트릭 `LayersArt`를 유지하되 중간 어댑터 판에서 웹 컴포넌트 기호를 제거해 `React · Angular · 확장 슬롯(...)` 3열로 정리하고 문구를 최소화한다.

## 기각한 대안

- **`depth: flat`으로 `neutral`을 설정하는 안**: 현재 컴포넌트 CSS에서 `depth: flat`은 드롭다운·팝오버·모달·토스트 등 떠 있는 오버레이의 그림자까지 모두 `0`으로 제거한다. 정적 면은 이미 그림자가 없으므로 `depth: raised` + `shadow-strength: 40%` + `material: solid` 조합이 컴포넌트 CSS 수정 없이 기준을 정확히 충족한다.
- **`tokens/palette.css` 전역 계단을 직접 `#F3F3F6`/`#FAFAFB`로 바꾸는 안**: 옵트인 테마 `soft`·`retro`의 색 계산까지 함께 흔들리므로 `neutral.css`의 국소 팔레트 손질 규칙을 채택한다.

## 결과

- `@haekii-studio/ui/styles.css`만 불러오면 즉시 `neutral` 기본 테마가 적용된다.
- 확인 사이트·커스터마이징·`llms.txt`·`haekii-ui` 스킬 문서의 기본 테마 기준이 모두 `neutral`로 일치한다.
