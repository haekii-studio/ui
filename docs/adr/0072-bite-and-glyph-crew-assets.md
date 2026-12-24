# 0072. 기존 일러스트·아바타를 폐기하고 Bite Crew · Glyph Crew(Scenes & Avatars)를 도입한다

- 날짜: 2026-12-24
- 상태: 채택
- 대체 대상: [0042](0042-assets-package.md)의 빈 상태 WebP 45장(`drawing` · `modern-3d` · `pixel-8bit`) 및 기본 아바타 36종(`aura` · `pastel` · `tile`)
- 관련 결정: [0057](0057-remove-assets-section-and-icon-library.md)(범용 아이콘 제거·컴포넌트 자산 유지 원칙) · [0070](0070-single-flagship-ink-black-theme-and-semantic-info.md)(단일 무채색 기본 테마) · [0071](0071-solid-default-material-and-three-step-ladder.md)(기본 `solid` 재질)

## 맥락

[0042](0042-assets-package.md)에서 도입한 기존 빈 상태 일러스트 45장(`drawing` · `modern-3d` · `pixel-8bit`)과 아바타 36종(`aura` · `pastel` · `tile`)은 서로 다른 세계관과 화풍을 섞어 썼고, 창고·온실·풍차 같은 범용 정물 은유가 많아 실제 소프트웨어 상태(`40x` · `50x` · 온보딩 · 완료)와 유기적인 서사를 만들기 어려웠다.

또한 [0070](0070-single-flagship-ink-black-theme-and-semantic-info.md) · [0071](0071-solid-default-material-and-three-step-ladder.md)에서 UI 크롬을 잉크 블랙 무채색과 단색 `solid` 면으로 절제하면서, 화면이 비었거나 오류가 났을 때 **유일한 온기와 표정 포인트**가 되는 통일된 캐릭터 크루 체계가 필요해졌다.

## 결정

1. **기존 정적 자산 전면 제거**
   - `packages/ui/assets/empty-state/{drawing,modern-3d,pixel-8bit}/*` 45장 WebP를 삭제한다.
   - `drawingRecolorMatrix` · `renderDrawingRecolorFilterSvg` 및 `empty-state.css`의 다크 모드 반전 필터를 제거한다.
   - 기존 `aura` · `pastel` · `tile` 36종 SVG 아바타를 제거한다.
   - 순수 SVG `line-field` 8종은 테마 브랜드 색·컬러 스킴에 실시간 연동되는 경량 배경 자산이므로 그대로 유지한다.

2. **Bite Crew · Glyph Crew 2개 크루, 크루당 최대 5인 고정**
   - **Bite Crew (`bite`)**: `donut`(투톤 비스킷 `#E6C093` + 물결 보라 시럽 `#7B6DF0`), `cheese`(`#F6D87B` 둥근 삼각 웨지), `onigiri`(크림-아이보리 `#F0ECE3` + 네모 김 `#323042`), `pudding`(`#F6D87B` + 캐러멜 덮개 `#C87D55`), `mochi`(단일 세이지 그린 `#9BB598` 1알).
   - **Glyph Crew (`glyph`)**: `asterisk` (`*`, `#7B6DF0`), `ampersand` (`&`, `#E59A73`), `plus` (`+`, `#6DD5C5`), `tilde` (`~`, `#F6D87B`), `bang` (`!`, `#3B3950` + 오프화이트 점 눈 `#FAF9FC`, `40x` · `50x` 핵심 주역).
   - 모든 멤버는 팔·다리·입·코·볼터치·눈 하이라이트·텍스트·순흑(`#000000`) 없이 작은 점 눈 2개만 두는 초단순 기하 조형을 따른다.

3. **자산 분류 용어를 `Scenes`로 정리하고 3개 스타일 축을 둔다**
   - 컴포넌트 클래스 `.hkui-empty-state`는 API 호환을 위해 유지하되, 자산·문서 분류는 `40x`/`50x`·`welcome`·`done`까지 아우르는 **`Scenes`(상태 일러스트)**로 명명한다.
   - 7종 상태: 핵심 5종(`empty` · `search` · `not-found` · `error` · `unselected`) + 확장 2종(`welcome` · `done`).
   - 스타일 3축: `3d`(투명 배경 매트 WebP, 디프린지·순흑 리프트 완료), `2d`(그림자·외곽선 없는 경량 순수 SVG), `pixel`(추후 확장 슬롯으로 예약, `data-art="pixel"`의 최근접 보간 유지).
   - `404` · `500` 숫자와 안내 문구·버튼은 그림 안에 굽지 않고 HTML/CSS로 렌더링한다.

4. **패키지 구조와 확인 사이트 전용 `Crews` 페이지 신설**
   - `packages/ui/assets/crews/<crew>/3d/{avatars,scenes}/*.webp`로 24장을 배치하고 `./assets/crews`, `./assets/crews/*` 서브패스를 내보낸다.
   - 아바타는 `512×512` 정사각 캔버스 중앙 약 `59%` 점유 안전 여백을 확보해 원형과 둥근 사각형 크롭 모두에서 잘리지 않게 한다.
   - 확인 사이트 상단에 **`Crews` (`/crews/`)** 전용 페이지를 신설해 두 크루의 5인 로스터, 3D/2D/픽셀(준비 중) 탭, 라이트/다크 배경 프리뷰, 원형/사각 아바타 크롭·시드 체험, 7종 `Scenes` 갤러리와 import 복사를 한곳에 모은다. `/components/avatar/`와 `/components/empty-state/` 문서도 동일 자산으로 갱신한다.

## 기각한 대안

- **기존 45장 WebP·36종 아바타를 하위 호환으로 계속 남기는 안**: 패키지 설치 크기와 문서 탐색 복잡도만 늘리고 세계관 충돌을 유지하므로 기각한다.
- **2D 자산을 래스터 PNG/WebP로 배포하는 안**: 다크 모드·작은 아바타(24px) 선명도와 용량 면에서 순수 SVG가 유리하므로 기각한다.
- **크루당 6종 이상으로 확장하는 안**: 로스터 인지와 씬 조합 일관성을 위해 크루당 최대 5인 상한을 둔다.

## 결과

- 3D 투명 배경 WebP 자산이 45장에서 24장(아바타 10 + 씬 14)으로 정리되며 다크 모드 반전 필터가 사라졌다.
- 무채색 `Neutral` 기본 UI 위에서 두 크루가 일관된 온기 포인트와 서사(`40x` · `50x` · `welcome` · `done`)를 제공한다.
- `pixel` 슬롯과 `data-art="pixel"` 규칙은 유지해 추후 확장 시 계약 변경 없이 픽셀 팩을 추가할 수 있다.
