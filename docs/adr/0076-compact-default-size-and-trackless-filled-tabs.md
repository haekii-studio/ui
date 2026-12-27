# 0076. 기본 크기를 컴팩트(`m = 32px`)로 한 단계 축소하고 트랙 없는 채움 탭과 동심 곡률 공식을 확정한다

- 날짜: 2026-12-27
- 상태: 채택
- 관련 결정: [0009](0009-control-size-by-pointer.md), [0038](0038-pointer-scale-and-bottom-sheet.md), [0071](0071-solid-default-material-and-three-step-ladder.md), [0073](0073-flat-default-depth-and-tactile-raised.md), [0074](0074-site-studio-wireframe-stage-and-single-live-preview.md)

## 맥락

1. **기본 크기(`m = 40px`)가 실제 업무 화면 대비 지나치게 컸다.** 실제 소비자 앱(`co-op`) 사용량을 집계한 결과 `s`가 322회, `xs`가 210회인 반면 기본값 `m`은 50회에 그쳤다. 사실상 기존 `s(32px)`가 일상 데스크톱 업무 화면의 기준(`m`) 역할을 하고 있었다.
2. **`Tabs[data-variant="filled"]`가 `SegmentedControl`과 시각적으로 중복되었다.** 기존 `filled` 탭이 바깥 회색 트랙 상자와 활성 핸들까지 세그먼트 컨트롤과 동일한 구조를 써서 두 컴포넌트의 역할 차이를 화면만 보고 구분하기 어려웠다.
3. **중첩 곡률 계산에 미세한 오차가 있었다.** 세그먼트 컨트롤 안쪽 버튼이 `track-radius - track-pad - border-width`로 1px 더 깎여 바깥 트랙과 정확히 동심 곡선을 이루지 못했다.

## 결정

1. **한 줄 조작 요소의 기본 크기 `m`을 1단계 축소한다(`40px → 32px`).**
   - `button`, `text-field`, `select`, `combobox`, `date-picker`, `time-picker`, `segmented-control`, `tabs` 8종을 **`xs 24px / s 28px / m(기본) 32px / l 40px / xl 48px`**로 재정렬한다.
   - 터치 전용 기기는 기존 `--hkui-sys-scale-pointer: 1.15` 배율로 기본 `m`이 자동 `36.8px`로 유지된다.
   - `textarea`(최소 높이 `4.25rem`), `switch`(`1.125rem`), `table`(칸 여백·글자 크기), `chat-composer`(입력 최소 높이 `2rem`)도 같은 밀도 계단에 맞춰 비례 조정한다.
2. **`Tabs[data-variant="filled"]`에서 바깥 트랙 상자를 제거한다.**
   - `SegmentedControl`은 바깥 트랙 + 활성 핸들 구조를 유지해 **짧은 값 선택기**로 명확히 남긴다.
   - `Tabs(filled)`는 바깥 트랙과 패딩 없이 **활성 탭에만 연한 면(`--hkui-sys-color-neutral-fill-normal`)이 채워지는 트랙 없는 소프트 필 탭**으로 전환한다. `depth="raised"`일 때도 트랙 없이 활성 탭에만 `surface-raised`와 베벨을 입힌다.
3. **동심 곡률 공식을 `R_outer = R_field + min(R_field, pad)`, `R_inner = max(0px, R_outer - pad)`로 통일한다.**
   - `segmented-control`과 사이트 인스펙터·컨트롤 바 모두 불필요한 `- border-width` 차감을 제거해 어떤 테마 반경(`0px` ~ `pill`)에서도 오차 `0px` 동심 곡선을 유지한다.

## 기각한 대안

- **`m = 36px` 절충안**: 기존 `s(32px)`에 맞춰 작성된 앱 화면이 기본값만으로 맞지 않아 여전히 `data-size="s"`가 남용되므로 기각한다.
- **`Tabs`의 `filled` 변형을 완전 삭제하는 안**: 기존 소비자 앱과 문서에서 밑줄 없는 가벼운 보기 전환 수요가 있으므로 트랙을 제거한 소프트 필 형태로 유지한다.
- **`glass`를 재질에서 입체감으로 옮기는 안**: [ADR 0071](0071-solid-default-material-and-three-step-ladder.md)·[0073](0073-flat-default-depth-and-tactile-raised.md)에서 투명도·블러·광택(`material`)과 그림자·베벨(`depth`)을 직교 분리한 결정 및 기존 소비자 앱(`data-hkui-material="glass"`) 호환을 유지한다.

## 결과

- `co-op` 등 기존 소비자 앱은 명시적 `size="s"`를 기본값(`m`)으로 걷어내거나 한 단계 상향 매핑(`xs → s`, `s → m`, `m → l`, `l → xl`)해야 기존과 같은 물리 높이를 유지할 수 있다.
- `Tabs(filled)`와 `SegmentedControl`의 시각적 역할이 분명하게 분리되고, 모든 중첩 컨트롤의 코너 곡률이 매끄러운 동심을 이룬다.
