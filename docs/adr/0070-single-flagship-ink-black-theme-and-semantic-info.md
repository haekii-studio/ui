# 0070. 단일 기본 테마(잉크 블랙 뉴트럴 · 4대 독립 상태색 · Liquid Glass)에 집중하고 `soft`·`retro` 옵트인 테마를 제거한다

- 날짜: 2026-12-23
- 상태: 채택
- 대체 대상: [0069](0069-neutral-default-theme-and-editorial-docs.md)의 3테마 체제(`neutral` · `soft` · `retro`) 및 `neutral` 토큰 수치
- 관련 결정: [0033](0033-theme-settings-palette-system.md), [0037](0037-theme-material-and-component-override.md), [0064](0064-surface-elevation-ladder-and-quiet-borders.md)

## 맥락

[0069](0069-neutral-default-theme-and-editorial-docs.md)에서 `neutral` 기본 테마를 도입했으나, 팀 워크스페이스 제품 검증 과정에서 세 가지 과제가 드러났다.

1. **`neutral` · `soft` · `retro` 3테마 유지 비용**: 모든 컴포넌트와 화면 패턴을 세 가지 성격(8px/20px/0px, solid/glass, squircle/round)에 동시에 맞추느라 시각 완성도가 분산되었다.
2. **무채색 기본 강조의 회색화**: `system.css`가 `brand-fill-loud`를 `brand-40`(L=0.40)에 고정해 두어, 브랜드 채도를 낮춰도 선명한 잉크 블랙(`#14161B`)이나 다크 모드 화이트(`#FAFAFA`)가 아니라 중간 회색 버튼이 나왔다.
3. **정보(`info`) 시맨틱 색 부재**: 무채색 프라이머리 환경에서 안내 배너·외부 연결 배지·정보 토스트를 표현할 독립 `info` 색이 `brand`와 겹쳐 있었다.

## 결정

1. **단일 메인 기본 테마(`neutral`)에 집중하고 `soft`·`retro` 옵트인 테마를 제거한다.**
   - `packages/ui/src/styles/themes/{soft,retro}.css`와 React·Angular 패키지의 `themes/` 재내보내기 경로(`./themes/*.css`)를 제거한다.
   - 별도 테마가 필요한 앱은 `--hkui-thm-*` 설정값을 덮어쓰거나 자체 `[data-hkui-theme="<이름>"]` CSS를 작성한다.
2. **무채색 잉크 블랙(`#14161B`) 기본 + 유채색 브랜드 자동 전환(`--_brand-chromatic`)을 채택한다.**
   - `themes/neutral.css`는 `--hkui-thm-brand-chroma: 0.01`, 순수 중립 7단계 라이트 계단(`#FFFFFF` · `#FAFAFA` · `#F4F4F5` · `#F0F0F2` · `#EBEBED` · `#E4E4E7` · `#D4D4DC` · `#63636B` · `#14161B`)을 정의한다.
   - `tokens/system.css`는 `--_brand-chromatic: calc(clamp(0, (var(--hkui-thm-brand-chroma) - 0.015) * 200, 1) * 100%)`로 분기한다. 채도가 `0.015` 이하인 무채색 기본에서는 라이트 `#14161B` / 다크 `#FAFAFA` 강조와 `info` 링크를 사용하고, 사용자가 `0.02` 이상으로 유채색을 지정하면 기존 OKLCH 브랜드 계단이 자동으로 살아난다.
3. **독립 시맨틱 상태색 `info`를 정식 추가해 4대 상태색(`info` · `success` · `warning` · `danger`) 체계를 완성한다.**
   - `tokens/palette.css`에 `info` 11단계(`--hkui-thm-info-hue`), `tokens/system.css`에 `info` 9칸과 `[data-color="info"]` 규칙, `tailwind.css`와 7개 컴포넌트(`avatar`·`badge`·`button`·`callout`·`empty-state`·`page-progress`·`toast`) 계약에 `info`를 추가한다.
   - `themes/neutral.css`에서 네 상태색의 라이트 95/90/80/40/30 칸을 보정해 모든 면·글자 조합이 WCAG AA(`4.83:1` 이상)를 충족하도록 맞춘다.
4. **곡률·밀도·재질·입력 명암 기준을 단일 테마로 확정한다.**
   - 곡률(`round`): `selector 6px(0.375rem)` · `field 8px(0.5rem)` · `box 12px(0.75rem)` · `overlay 16px`(`--hkui-sys-radius-overlay`, `modal-dialog`) · 바텀 시트 상단 `20px`.
   - 균형 밀도: `scale-field: 1`, `scale-selector: 1`, `scale-space: 1`, `border-width: 1px`, `border-strength: 0%`, `shadow-strength: 32%`.
   - 떠 있는 크롬·오버레이 기본 재질: `depth: raised`, `material: glass`, `glass-opacity: 74%`, `noise: off` (`blur(22px) saturate(190%)`, 다크 모드 불투명도 자동 `-12%`).
   - 3단계 입력 칸 명암: `outlined` 기본 바탕을 `surface-lowered 35% + surface-default`(`#FAFAFA` 톤), 초점 바탕을 `surface-raised`(`#FFFFFF`), 읽기 전용을 `surface-lowered`(`#F4F4F5`), 비활성을 `disabled-fill`(`#F0F0F2`)로 구분한다.
5. **확인 사이트(`apps/site`)의 미리보기 비교 축을 테마 비교에서 라이트/다크 비교로 전환한다.**
   - 홈 무대는 `기본 · 다크 · 커스텀 브랜드` 3탭으로 무채색 기본과 유채색 확장성을 시연한다.
   - 컴포넌트 문서 무대는 기본 단일 화면 + `비교` 토글(라이트 · 다크 나란히)을 제공한다.

## 기각한 대안

- **`soft`·`retro` 옵트인 테마를 계속 유지하는 안**: 디자인 시스템의 완성도와 문서 일관성을 한 기준에 모으기보다 유지보수 표면만 넓히고, 필요한 경우 `--hkui-thm-*` 변수 덮어쓰기로 같은 효과를 낼 수 있어 기각한다.
- **`themes/neutral.css`에서 `--hkui-sys-*`를 직접 덮어쓰는 안**: 영역 테마 중첩 재계산과 토큰 계층 원칙([0033](0033-theme-settings-palette-system.md))을 깨뜨리므로 `--_brand-chromatic` 공통 규칙과 `--hkui-pal-*` 국소 보정으로 해결한다.
- **성공(`#16A34A`)·경고(`#D97706`) 원색을 그대로 진한 채움 버튼 배경에 쓰는 안**: 흰 글씨 대비가 각각 `3.30:1`, `3.19:1`로 WCAG AA 본문 기준(`4.5:1`)을 밑돌아 채도를 유지한 깊은 40 단계(`#157347` `5.57:1`, `#A15C07` `4.83:1`)로 보정한다.

## 결과

- `@haekii-studio/ui/styles.css` 하나만으로 무채색 잉크 블랙 기본 테마, 4대 독립 상태색(`info` 포함), Liquid Glass `74%` 오버레이가 즉시 적용된다.
- 유채색 브랜드 제품도 `--hkui-thm-brand-hue`와 `--hkui-thm-brand-chroma` 두 줄만으로 동일한 구조와 대비를 유지한다.
