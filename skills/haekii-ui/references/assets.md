# 아이콘 권장 가이드 및 내장 크루 자산 (`@haekii-studio/ui`)

Haekii UI는 범용 UI 아이콘 팩을 패키지에 묶어 두지 않습니다(ADR 0057). 앱의 성격에 맞는 검증된 외부 아이콘 라이브러리를 골라 쓰고, 컴포넌트 전용 그림 자산(Bite Crew · Glyph Crew 아바타·Scenes·라인 필드)만 필요한 서브패스로 불러옵니다(ADR 0072).

## 1. 아이콘 라이브러리 추천과 연동

### 인기 아이콘 라이브러리 추천

| 라이브러리             | 설치 예시                                                      | 특징 · 추천 상황                                                                                    | 라이선스              |
| ---------------------- | -------------------------------------------------------------- | --------------------------------------------------------------------------------------------------- | --------------------- |
| **Lucide** (기본 권장) | `lucide-react` / `lucide-angular` / `lucide`                   | 깔끔한 균일 선(1.5~2px), 트리셰이킹과 프레임워크 생태계 지원이 가장 넓음. 업무용 웹 앱 기본값       | ISC                   |
| **Solar (Iconify)**    | `@iconify-json/solar` + `@iconify/react` 또는 `@iconify/utils` | 부드러운 라운드·스쿼클 감성(`-linear`, `-bold-duotone`, `-bold`). Haekii UI 확인 사이트 공식 아이콘 | CC BY 4.0 (출처 표기) |
| **Phosphor**           | `@phosphor-icons/react` / `@iconify-json/ph`                   | 6가지 웨이트(`thin`~`duotone`) 일관 전환이 필요한 제품, 디자인 밀도가 높은 인터페이스               | MIT                   |
| **Tabler**             | `@tabler/icons-react` / `@iconify-json/tabler`                 | 5,000+ 아이콘으로 대시보드·어드민·데이터 도구의 특수 도메인 아이콘까지 한 세트로 해결               | MIT                   |

### 컴포넌트 자체 기본 아이콘 10종 전역 교체 (`@haekii-studio/ui/core/icons`)

```ts
import { configureIcons, resetIcons } from "@haekii-studio/ui/core/icons";

configureIcons({}, { variant: "duotone" });
resetIcons();
```

## 2. Bite Crew · Glyph Crew (`@haekii-studio/ui/assets/crews`)

크루당 최대 5인 고정 로스터를 제공합니다. 확인 사이트 `/crews/`에서 두 크루의 로스터, 3D/2D/픽셀(준비 중) 탭, 라이트/다크 배경 프리뷰, 아바타 크롭·시드 체험을 바로 확인할 수 있습니다.

- **Bite Crew (`bite`)**: `donut` · `cheese` · `onigiri` · `pudding` · `mochi`(단일 1알)
- **Glyph Crew (`glyph`)**: `asterisk` (`*`) · `ampersand` (`&`) · `plus` (`+`) · `tilde` (`~`) · `bang` (`!`, 오프화이트 눈 `#FAF9FC`)
- **스타일 3축**: `3d`(투명 배경 WebP, 디프린지) · `2d`(경량 순수 SVG) · `pixel`(추후 확장 슬롯 예약)

## 3. 상태 일러스트 `Scenes` & 라인 필드 (`@haekii-studio/ui/assets/empty-state`)

- **크루 `Scenes` 7종 (`SCENE_KINDS`)**: `empty`, `search`, `not-found` (`40x`), `error` (`50x`), `unselected`, `welcome`, `done`.
  - 3D WebP 개별 임포트: `@haekii-studio/ui/assets/crews/<crew>/3d/scenes/<kind>.webp` (`640×427`, `3:2`)
  - 2D 순수 SVG 헬퍼: `renderScene2dSvg(crew, kind)`, `scene2dDataUri(crew, kind)` (`480×320`)
  - `404` · `500` 숫자와 안내 문구·버튼은 그림 안에 굽지 않고 HTML/CSS로 렌더링합니다.
- **라인 필드 8종 (`EMPTY_STATE_LINE_KINDS`)**: `empty`, `search`, `not-found`, `error`, `unselected`, `all-done`, `no-access`, `offline`. 테마 브랜드 색과 라이트·다크 컬러 스킴을 자동 추종합니다.

```tsx
import { EmptyState } from "@haekii-studio/ui-react";
import notFoundArt from "@haekii-studio/ui/assets/crews/glyph/3d/scenes/not-found.webp";

<EmptyState
  art="3d"
  illustration={<img src={notFoundArt} alt="" />}
  title="페이지를 찾지 못했습니다"
  description="주소가 바뀌었거나 삭제된 공간입니다."
/>;

<EmptyState scene="all-done" color="success" title="모든 알림을 확인했습니다" />;
```

## 4. 크루 아바타 (`@haekii-studio/ui/assets/avatars`)

정사각 `1:1` 중앙 약 `59%` 안전 여백으로 원형(`circle`)과 둥근 사각형(`rounded`) 크롭 양쪽에서 잘리지 않습니다.

- **2D (경량 순수 SVG)**: `avatarPresetDataUri({ crew, seed })`, `pickAvatar(seed, crew)`, `renderAvatarPresetSvg(crew, memberOrIndex)`
- **3D (투명 WebP, `512×512`)**: `@haekii-studio/ui/assets/crews/<crew>/3d/avatars/<slug>.webp` (`avatar3dSpecifier(crew, slug)`)
