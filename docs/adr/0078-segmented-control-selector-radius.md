# 0078. 세그먼트 컨트롤 반경 기준을 `radius-selector`로 전환한다

- 날짜: 2026-12-27
- 상태: 채택
- 관련 결정: [0076](0076-compact-default-size-and-trackless-filled-tabs.md), [0077](0077-two-step-material-remove-line-field-and-time-picker-sheet.md)

## 맥락

[ADR 0076](0076-compact-default-size-and-trackless-filled-tabs.md)에서 한 줄 조작 요소 기본 크기(`m`)를 `40px → 32px`로 줄였지만, 세그먼트 컨트롤의 트랙 반경 공식은 여전히 `radius-field(8px)`를 기준으로 삼아 바깥 트랙이 `12px`, 내부 칸이 `8px`로 계산되었다. 그 결과 `s(28px)`와 `xs(24px)`에서는 모서리 반경이 높이의 절반 가까이 차올라 알약(pill)처럼 지나치게 둥글게 보였고, 같은 화면에 놓이는 메뉴 항목·사이드바 선택 면(`6~7px`)과 결이 어긋났다.

## 결정

1. **세그먼트 컨트롤(`segmented-control`)의 동심 곡률 기준 토큰을 `--hkui-sys-radius-field`에서 `--hkui-sys-radius-selector`로 바꾼다.**
   - 공식 구조와 `corner-shape: var(--hkui-sys-corner-field)`, 오차 `0px` 동심 곡률 원칙은 유지한다.
   - `R_outer = R_selector + min(R_selector, pad)`
   - `R_inner = max(0px, R_outer - pad)`
   - 기본 `neutral` 테마(`radius-selector = 6px`) 기준 결과:
     - `m`·`s`·`l`·`xl`(`pad = 4px`): 트랙 `10px`, 내부 칸 `6px`
     - `xs`(`pad = 2px`): 트랙 `8px`, 내부 칸 `6px`
2. **전역 `--hkui-thm-radius-field`(`8px`)와 `--hkui-thm-radius-box`(`12px`)는 바꾸지 않는다.**
   - 단일 높이 버튼·입력 필드·카드·오버레이에는 영향을 주지 않고, 트랙과 패딩이 겹쳐 실제 높이가 커 보이는 세그먼트 컨트롤만 조정한다.

## 기각한 대안

- **전역 `--hkui-thm-radius-field`를 `6px`로 낮추는 안**: 버튼·텍스트 필드·셀렉트·콤보박스 전체 인상이 함께 바뀌어 변경 범위가 과도하다.
- **세그먼트 컨트롤에 고정 `px` 반경을 적는 안**: 테마별 둥글기(`0px`~`pill`) 설정과 연동되지 않아 디자인 시스템 토큰 체계를 깬다.
- **동심 곡률 공식을 버리고 트랙과 내부 칸에 같은 반경을 주는 안**: 모서리 간격이 균일하지 않아 `0px` 오차 동심 곡선이 깨진다.

## 결과

- [ADR 0076](0076-compact-default-size-and-trackless-filled-tabs.md)의 동심 곡률 결정 중 `segmented-control`의 기준 반경만 본 결정으로 대체한다.
- 컴팩트 크기(`m = 32px`, `s = 28px`, `xs = 24px`)에서 세그먼트 컨트롤이 알약처럼 과하게 둥글어지는 현상이 해소되고, 내부 칸 반경(`6px`)이 선택·메뉴 계열 표면과 자연스럽게 맞는다.
