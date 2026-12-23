# 0071. 기본 재질을 면(`solid`)으로 전환하고 `solid → frost → glass` 3단계 재질 사다리를 정돈한다

- 날짜: 2026-12-23
- 상태: 채택
- 대체 대상: [0070](0070-single-flagship-ink-black-theme-and-semantic-info.md)의 기본 재질(`--hkui-thm-material: glass`)
- 관련 결정: [0037](0037-theme-material-and-component-override.md)

## 맥락

[0070](0070-single-flagship-ink-black-theme-and-semantic-info.md)에서 떠 있는 면의 기본 재질을 `glass`로 두었으나, 모든 팝오버·메뉴·셀렉트·토스트에 반투명 흐림이 기본 적용되면 복잡한 텍스트와 표 위에서 가독성이 흔들리고 `backdrop-filter` 비용과 이중 유리 중첩 위험이 커졌다. 또한 `tokens/material.css`에서 개별 `data-material="frost"`(`66%`/`60%`)가 `glass`(`74%`/`62%`)보다 오히려 더 투명한 역전이 있었다.

## 결정

1. **기본 재질을 단색 면(`solid`)으로 되돌린다.**
   - `themes/neutral.css`의 `--hkui-thm-material`을 `solid`로 변경한다.
   - 모든 컴포넌트는 기본 불투명 단색 면으로 렌더링하고, 반투명·유리가 의도된 플로팅 크롬이나 오버레이에만 `data-material="frost" | "glass"`로 선택 적용한다.
2. **재질 3단계 사다리를 단조 투명도·흐림 순서로 확정한다.**
   - **1단계 `solid` (면, 기본)**: `100%` 불투명 단색 면, 흐림·광택 없음.
   - **2단계 `frost` (반투명·간유리)**: 라이트 `84%` / 다크 `78%`, `blur(14px) saturate(140%)`, 광택 없이 윗면 하이라이트만 유지.
   - **3단계 `glass` (글래스·맑은 유리)**: 라이트 `74%` / 다크 `62%` (`--hkui-thm-glass-opacity: 74%`, 다크 `-12%`), `blur(22px) saturate(190%)`, 155° 광택 + 안쪽 림 라이트.
   - 자동 추종(`@container style`), `select::picker`, 개별 `[data-material]` 세 경로 모두 동일한 수치 계단을 공유한다.

## 기각한 대안

- **모든 떠 있는 면에 `glass`를 기본으로 유지하는 안**: 가독성·성능·중첩 제어 부담이 커서 기각한다.
- **테마 기본 `glass`를 없애고 `glass` 옵션 자체를 삭제하는 안**: 플로팅 헤더·모바일 하단 바·일부 강조 오버레이에서 단계별 유리 질감이 필요하므로 3단계 선택 축(`solid` · `frost` · `glass`)을 유지한다.

## 결과

- 기본 번들을 불러오면 모든 컴포넌트가 선명한 `solid` 면으로 동작한다.
- `data-material="frost"`와 `data-material="glass"`의 투명도·흐림·광택 단계가 역전 없이 자연스럽게 이어진다.
