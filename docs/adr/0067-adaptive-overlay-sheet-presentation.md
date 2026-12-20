# 0067. Select·Combobox·DropdownMenu에 좁은 화면 적응형 바텀 시트 표시(`data-presentation`)를 도입한다

- 날짜: 2026-12-20
- 상태: 채택
- 관련 결정: [0024](0024-three-implementations-and-component-doc.md), [0038](0038-pointer-scale-and-bottom-sheet.md), [0065](0065-overlay-dismiss-and-scroll-lifecycle.md)

## 맥락

[ADR 0038](0038-pointer-scale-and-bottom-sheet.md)에서는 `Select`·`Combobox`·`DropdownMenu`가 좁은 화면에서 바텀 시트로 바뀌는 규칙을 보류하고, 쓰는 쪽이 `BottomSheet`를 따로 조합해 쓰도록 두었다. 그러나 실제 제품(Den 등)의 모바일 화면에서 행 단위 작업 메뉴(`⋮`), 필터 선택 상자, 자동완성 목록이 좁은 화면 가장자리에 잘린 팝오버로 열려 엄지 조작이 불편하고, 쓰는 쪽이 모든 컨트롤마다 뷰포트 분기와 `BottomSheet` 마크업을 이중으로 관리해야 하는 문제가 드러났다.

## 결정

`BottomSheet` 컴포넌트에 직접 결합하거나 브라우저 기본 `<select>`·Zag 상태 기계를 다시 짜지 않고, **기존 팝업 층의 배치만 반응형으로 전환하는 `data-presentation` 속성**을 `Select`·`Combobox`·`DropdownMenu` 세 컴포넌트와 세 구현(웹 컴포넌트·React·Angular)에 함께 도입한다.

1. **통일된 계약 속성 `data-presentation`**
   - 값: `auto`(기본) · `popover` · `sheet`
   - `auto`: 넓은 화면(`>= 768px`)에서는 앵커 기준 팝오버로, 좁은 화면(`<= 767px`)에서는 화면 하단에 도킹되는 바텀 시트 형태로 열린다.
   - `popover`: 화면 폭과 상관없이 항상 앵커 기준 팝오버로 연다.
   - `sheet`: 데스크톱 미리보기나 좁은 패널에서도 항상 하단 시트로 연다.
2. **결합도 없는 구현 원칙**
   - **`Select`**: `appearance: base-select` 지원 브라우저에서는 순수 CSS만으로 `::picker(select)`의 `position-area`를 해제해 화면 하단 시트로 도킹하고 48px 터치 행과 가림막 그림자를 준다. 미지원 모바일 브라우저(iOS Safari 등)는 원래 네이티브 하단 선택 시트가 열린다.
   - **`DropdownMenu`**: 공용 코어 도우미(`@haekii-studio/ui/core/adaptive-presentation`)가 시트 모드일 때 Zag 포지셔너의 Floating UI 인라인 좌표 적용을 끄고(`applyStyles: false, listeners: false`), `data-sheet`·`data-open`·`data-hkui-sheet-open`을 단다. CSS가 풀뷰포트 가림막과 하단 시트·손잡이·48px 터치 행·안전 영역 여백을 입히고, 가림막 탭과 아래로 80px 끌기 닫기 및 배경 스크롤 잠금(`base/overlay.css`)을 연결한다.
   - **`Combobox`**: 입력 칸(`.hkui-combobox-control`)과 키보드 타이핑이 함께 쓰이므로 가림막으로 입력을 덮지 않고, 목록 포지셔너만 화면 하단에 도킹되는 시트로 전환한다. 바깥 누르기(Zag 기본 동작)와 아래로 끌기 닫기를 지원하며, 입력 칸은 언제든 다시 눌러 검색어를 고칠 수 있다.
3. **재질 일관성**
   - 어두운 가림막 위에 뜨는 시트 모드 `DropdownMenu`·`Select`는 `BottomSheet`와 마찬가지로 라이트 모드 탁해짐을 막기 위해 기본 불투명(`solid`)을 유지하고, 명시적으로 `data-material`을 지정했을 때만 반투명 재질을 켠다.

## 기각한 대안

- **내부에서 `<dialog class="hkui-bottom-sheet">`로 DOM을 통째로 교체**: `<select>`의 폼 제출·네이티브 접근성·Zag 메뉴/콤보박스 키보드 모델이 깨지고 컴포넌트 간 결합도가 높아지므로 기각.
- **쓰는 쪽에서 모든 `Select`·`DropdownMenu`마다 `matchMedia`와 `BottomSheet`를 수동 분기**: 제품 코드가 중복되고 접근성 역할(`menu`/`listbox`)이 흩어지므로 시스템 기본 동작(`presentation="auto"`)으로 흡수.
- **`(pointer: coarse)` 조건까지 함께 묶기**: 데스크톱 브라우저에서 창을 좁혀 쓰거나 개발자 도구로 모바일 폭을 확인할 때 전환되지 않아 일관성이 떨어지므로 폭 기준(`max-width: 767px`)을 채택.
