# 0064. 라이트·다크 바탕면 높낮이 계단을 바로잡고 표면 경계선을 연하게 다듬는다

- 날짜: 2026-12-20
- 상태: 채택
- 관련 결정: [0033](0033-theme-settings-palette-system.md), [0061](0061-unified-surface-borders-and-modern-chevrons.md)

## 맥락

실제 제품 워크스페이스(사이드바 + 메인 시트 + 목록-상세 분할)에서 기존 `system.css`의 바탕면·경계선 매핑에 두 가지 시각적 결함이 드러났다.

1. **라이트 모드의 미세한 면 간격과 선 의존**: `surface-lowered(neutral-98, L=0.985)`와 `surface-default(neutral-99, L=0.992)`의 명도 차가 0.7%에 불과해 사이드바·보조 열·본문 영역이 면 색으로 거의 구분되지 않았고, 영역 분리를 `surface-border(neutral-90)` 선에 과도하게 의존했다.
2. **다크 모드의 층위 역전과 와이어프레임 선**: `surface-default`가 순수 검정(`neutral-00, L=0`)인 반면 `surface-lowered`가 `neutral-10(L=0.10)`으로 더 밝아 "높을수록 밝아진다"는 다크 모드 입체 계단이 뒤집혀 있었다. 또한 `surface-border(neutral-30)`가 순수 검정 바탕과 명도 차 30%로 벌어져 모든 경계선이 과하게 도드라졌다.

## 결정

1. **팔레트(`tokens/palette.css`)에 중립 표면·경계용 중간 명도 칸을 추가한다.**
   - 기존 칸(`00~100`)을 모두 유지해 하위 호환을 깨지 않으면서 `neutral-96(0.962)`, `neutral-93(0.932)`, `neutral-75(0.75)`, `neutral-27(0.27)`, `neutral-23(0.23)`, `neutral-18(0.185)`, `neutral-14(0.145)`를 추가하고, `neutral-99`를 `0.996`으로 정돈한다.
2. **시스템(`tokens/system.css`)의 라이트·다크 바탕면 계단과 연한 경계선을 공통 규칙으로 바로잡는다.**
   - **라이트**: `lowered(96)` → `default(99)` → `raised(100)`으로 3.4% 명도 단차를 만들어 면만으로 영역을 구분하고, `surface-border`와 `neutral-border-quiet`를 `neutral-93`으로 완화한다.
   - **다크**: `lowered(14)` < `default(18)` < `raised(23)` 순서로 입체 계단을 정상화하고, `surface-border`와 `neutral-border-quiet`를 `neutral-27`(기본 바탕 대비 ΔL 8.5%)로 낮춰 차분한 경계를 만든다.
3. **다크 모드의 보조 글자·중립 채움 대비를 새 바탕면 계단에 맞춘다.**
   - `text-quiet` 다크 값을 `neutral-75`로 올려 `surface-raised(23)` 위에서도 명도 차 52(≥ 50, WCAG AA 4.5:1)를 지킨다.
   - `neutral-fill-quiet`·`disabled-fill` 다크 값을 `neutral-23`으로, `neutral-fill-normal` 다크 값을 `neutral-30`으로 조정해 `default(18)`과 `lowered(14)` 위에서 입력 칸·호버·활성 항목이 또렷하게 드러나도록 맞춘다.

## 기각한 대안

- **`soft` 테마 파일에만 별도 팔레트 덮어쓰기**: 다크 모드 층위 역전과 과한 경계선은 기본 `modern` 테마를 포함한 전체 시스템 층의 문제이므로 `tokens/system.css` 공통 수정이 맞다.
- **제품 앱 CSS에서 `--hkui-sys-color-surface-*` 임시 재정의**: 디자인 시스템과 제품 화면이 어긋나는 도그푸딩 반패턴이므로 기각.
