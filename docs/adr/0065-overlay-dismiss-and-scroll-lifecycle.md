# 0065. 오버레이를 모달·플로팅 두 층으로 나누어 바깥 닫기와 배경 스크롤 수명을 표준화한다

- 날짜: 2026-12-20
- 상태: 채택
- 관련 결정: [0024](0024-three-implementations-and-component-doc.md), [0038](0038-pointer-scale-and-bottom-sheet.md)

## 맥락

기존 오버레이 컴포넌트들은 브라우저 최신 속성(`closedby="any"`, `popover="auto"`)에만 기대거나 배경 스크롤 제어가 없어 실기기(특히 모바일과 Safari·Firefox)에서 세 가지 문제가 드러났다.

1. **`ModalDialog` · `Drawer`의 `closedby="any"` 미지원 브라우저 무반응**: `BottomSheet`만 `sheet-gestures.ts`에 JS 바깥 클릭 폴백을 두고, `ModalDialog`와 `Drawer`는 `closedby="any"` 속성만 적어 Safari·Firefox·구형 모바일 브라우저에서 가림막을 눌러도 닫히지 않았다.
2. **모달 열림 중 배경 스크롤 누수와 터치 씹힘**: 네이티브 `<dialog>.showModal()`은 문서 스크롤을 자동으로 잠그지 않는다. 백드롭 위에서 터치가 2~3px만 흔들려도 뒤 화면이 스크롤되면서 `click` 이벤트가 취소되어 모달·바텀시트가 닫히지 않았다.
3. **플로팅 면(`Popover` · `DropdownMenu`)의 바깥 스크롤 잔존**: 앵커에 붙은 팝오버나 메뉴를 열어 둔 채 페이지나 목록 컨테이너를 휠·터치로 스크롤하면 면이 떠서 어긋난 채 남아 있었다.

## 결정

오버레이를 업계 표준(W3C ARIA APG · Radix · Zag.js · Apple HIG · Material 3)에 맞춰 **모달 층**과 **플로팅 층** 두 가지로 나누어, 최소 비용의 공통 규칙을 `@haekii-studio/ui` 코어와 CSS 베이스에 둔다.

1. **모달 층 (`ModalDialog` · `AlertDialog` · `Drawer` · 모달 `BottomSheet`) — 순수 CSS 배경 스크롤 잠금 + 전 브라우저 바깥 닫기**
   - `styles/base/overlay.css`에 `html:has(dialog:modal) { overflow: hidden; overscroll-behavior: none; }`과 `dialog:modal::backdrop { touch-action: none; overscroll-behavior: none; }`를 둔다. JS 루프나 인라인 스타일 조작 없이 모달 열림 동안 뒤 스크롤과 터치 체이닝을 잠근다.
   - 공용 유틸 `@haekii-studio/ui/core/overlay-dismiss`의 `attachDialogDismiss()`를 `ModalDialog`·`Drawer`·`BottomSheet`(`sheet-gestures.ts`)의 세 구현(WC·React·Angular)에 모두 연결한다.
   - 마우스는 드래그 선택 오동작을 막기 위해 `pointerdown`과 `click`이 모두 바깥일 때만 닫고, 터치·펜은 백드롭 위 16px 이내 탭이면 `pointerup`에서 즉시 닫는다. `closedby`가 `"any"`가 아닌 `AlertDialog`와 비모달 시트는 제외한다.
2. **플로팅 층 (`Popover` · `DropdownMenu`) — 바깥 클릭 닫기 + 바깥 스크롤 자동 닫기**
   - 플로팅 면은 문서 스크롤바를 숨겨 화면을 흔들지 않고, 바깥 영역이 스크롤될 때 자동으로 닫는다.
   - `attachPopoverScrollDismiss()`와 `attachOutsideScrollDismiss()`는 면이 **열려 있는 동안만** `window` 캡처 단계 `{ capture: true, passive: true }` `scroll` 리스너 1개를 달고, 닫히면 즉시 거둔다(평상시 리스너 0개).
   - 면 자기 자신이나 내부 목록을 스크롤할 때는 유지하고, 열린 직후 120ms는 포커스 이동에 의한 자동 스크롤을 무시한다.

## 기각한 대안

- **플로팅 팝오버·메뉴에서도 `body` 스크롤 잠금**: PC에서 휠 스크롤이 갑자기 막혀 답답하고, 스크롤바 소멸로 화면이 좌우로 들썩이며, 레이아웃 재계산 비용이 커 기각.
- **JS로 `document.body.style.overflow = "hidden"` 직접 조작**: 중첩 모달이나 비정상 언마운트 시 스크롤이 영구 잠기는 위험이 크므로 네이티브 CSS `:has(dialog:modal)`을 채택. 앱 쉘 내부 스크롤 컨테이너를 쓰는 제품은 같은 `:has(dialog:modal)` 선택자로 한 줄 연동하면 된다.
