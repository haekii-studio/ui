# CSS 작성 기준

`packages/ui/src/styles/`의 토큰·테마·컴포넌트 CSS를 만들거나 고칠 때 따릅니다. 설계 배경은 `docs/adr/0033-theme-settings-palette-system.md`(층 구조), `docs/adr/0035-unified-token-and-component-vocabulary.md`(용어·축 통일), `docs/adr/0037-theme-material-and-component-override.md`(재질), `docs/adr/0038-pointer-scale-and-bottom-sheet.md`(입력 방식 배수), `docs/adr/0046-bottom-sheet-auto-height.md`(바텀 시트 높이), `docs/adr/0047-shadow-strength-setting.md`(그림자 진하기), `docs/adr/0048-noise-filled-surfaces-and-soft-light-grain.md`(노이즈 적용 범위와 입자), `docs/adr/0050-soft-squircle-icons-and-assets-section.md`(자체 아이콘과 RTL 뒤집기)에 있습니다.

## 1. 파일 구조와 레이어

진입점(`index.css`) 첫 줄에 Tailwind v4와 같은 이름·순서로 레이어를 선언합니다.

```css
@layer theme, base, components, utilities;
```

이 선언 덕분에 Tailwind 프로젝트에서 어느 쪽을 먼저 불러와도 `토큰(theme) < 컴포넌트(components) < 쓰는 쪽 유틸리티(utilities)` 우선순위가 맞습니다.

`index.css`의 import 순서와 각 파일 역할은 다음과 같습니다.

| 순서 | 파일                       | 레이어                 | 역할                                                                                |
| ---- | -------------------------- | ---------------------- | ----------------------------------------------------------------------------------- |
| 1    | `tokens/color-scheme.css`  | `theme`                | 컬러 스킴(`data-hkui-color-scheme`)에 따라 `color-scheme` 지정                      |
| 2    | `themes/neutral.css`       | `theme`                | 기본 테마(뉴트럴)의 설정값 `--hkui-thm-*` (`:root`와 `[data-hkui-theme="neutral"]`) |
| 3    | `tokens/palette.css`       | `theme`                | 색 설정값으로 색 계단 `--hkui-pal-*` 계산                                           |
| 4    | `tokens/system.css`        | `theme`                | 컴포넌트에 공개하는 색 역할·모서리·테두리·재질·움직임·초점 `--hkui-sys-*`           |
| 5    | `tokens/scale.css`         | `theme`                | 배율(`data-hkui-scale`)과 배수(`--hkui-sys-scale-*`)·여백·글자·그림자 눈금          |
| 6    | `base/icons.css`           | `base`                 | 방향이 있는 아이콘(`svg[data-flip-rtl]`)의 RTL 좌우 뒤집기                          |
| 7    | `base/selection.css`       | `base`                 | 글 선택 영역(`::selection`), 입력 커서(`caret-color`), 모바일 탭 하이라이트 해제    |
| 8    | `base/overlay.css`         | `base`                 | 모달 `<dialog>` 배경 스크롤 잠금(`:has(dialog:modal)`)과 백드롭 터치 잠금           |
| 9    | `base/view-transition.css` | `base`                 | 옵트인 본문 범위 View Transitions(`hkui-content`)                                   |
| 10   | `components/<slug>.css`    | `components`           | 개별 컴포넌트 스타일 (예: `components/button.css`)                                  |
| 11   | `tokens/depth.css`         | `theme` · `components` | 전역 축(`data-hkui-depth`·`data-hkui-material`)과 컴포넌트 개별 `data-depth` 입체감 |
| 12   | `tokens/material.css`      | `components`           | 재질(테마 자동 추종과 컴포넌트 개별 `data-material` 덮어쓰기)                       |

## 2. 토큰 층과 참조 순서

토큰은 **누가 적고 누가 읽는가**로 나눕니다. 위 층이 아래 층을 읽고, 거꾸로 읽지 않습니다. 컴포넌트별 공개 CSS 변수 층은 따로 두지 않습니다.

| 순서 | 층          | 접두사         | 정의 위치                               | 누가 적나       | 누가 읽나                       |
| ---- | ----------- | -------------- | --------------------------------------- | --------------- | ------------------------------- |
| 1    | 테마 설정값 | `--hkui-thm-*` | `themes/*.css`                          | 사람(테마 파일) | 팔레트·시스템                   |
| 2    | 팔레트      | `--hkui-pal-*` | `tokens/palette.css`                    | 시스템이 계산   | 시스템만 (컴포넌트는 읽지 않음) |
| 3    | 시스템      | `--hkui-sys-*` | `tokens/system.css`, `tokens/scale.css` | 공통 규칙 한 벌 | 컴포넌트                        |
| 4    | 컴포넌트    | `--_*`         | `components/*.css`                      | 컴포넌트        | 같은 컴포넌트 안                |

- **팔레트는 색 계단만** 담습니다. 색은 설정값 두 개(색상 각도·진하기)를 단계별로 펼쳐야 명도 번호로 대비 규칙을 세울 수 있기 때문입니다.
- **모양·배수·효과·글꼴은 팔레트를 건너뜁니다.** 둥글기·곡선·크기 배수·여백 배수·테두리 두께와 세기·입체감·그림자 진하기·노이즈·재질·글꼴은 펼칠 계단이 없어 시스템이 설정값을 바로 읽습니다.
- **용어를 층 전체에서 하나로 맞춥니다.**
  - 색 종류: `color` (`brand` · `neutral` · `info` · `success` · `warning` · `danger`)
  - 곱하는 배수: `scale` (`--hkui-thm-scale-*` → `--hkui-sys-scale-*`), 고르는 단계: `size` (`data-size="xs~xl"`)
  - 모서리: `radius-*` · `corner-*` (테마와 시스템 모두 짧은 이름 사용)
  - 테두리: `border-*` (`border-width`, `border-strength`), 여백: `space` (`scale-space`, `space-*`)
  - 컴포넌트 묶음: `box`(박스) · `field`(필드) · `selector`(선택 요소) 세 묶음만 씁니다. `scale-*` 아래에는 컴포넌트 묶음(`field` · `selector`)과 토큰 가족(`space` · `font-size` · `shadow`)이 함께 놓입니다.

### `tokens/palette.css` 규칙

- **칸 번호 = 명도**: `--hkui-pal-brand-40`은 `oklch(0.4 …)`입니다. 시스템이 이 숫자 차이로 대비를 지킵니다(차이 40이면 큰 글자·아이콘 3:1, 50이면 본문 글자 4.5:1).
- **채도 곡선**: 칸의 채도는 설정값(진하기)에 `1 - (2L - 1)²`을 곱합니다. 명도 가운데에서 가장 진하고 양 끝으로 갈수록 옅어져, 아주 밝거나 어두운 칸에서 색이 튀지 않습니다.
- **손질**: 계산된 칸 하나가 마음에 들지 않으면 테마 파일에 그 칸(`--hkui-pal-…`)을 직접 적습니다. 계산 규칙은 `:where()` 선택자라 테마 선택자가 이깁니다. 많이 덮어쓸수록 설정값의 장점이 줄어드니 꼭 필요한 칸에만 씁니다.

### `tokens/system.css` 규칙

- **라이트·다크 묶기**: 모든 색은 `light-dark(var(--hkui-pal-...), var(--hkui-pal-...))` 한 줄로 라이트·다크 값을 함께 적고, 어느 쪽을 쓸지는 `tokens/color-scheme.css`의 `color-scheme`에 맡깁니다.
- **영역 테마 재계산**: 팔레트와 시스템의 선택자는 `:where(:root, [data-hkui-theme])`를 씁니다. CSS 변수 안의 `var()`는 선언된 요소에서 값이 풀리므로, 페이지 안쪽 요소에 다른 테마를 걸었을 때 그 요소에서 다시 계산해야 안쪽이 새 설정값을 씁니다.
- **색 9칸**: 여섯 색(`brand` · `neutral` · `info` · `success` · `warning` · `danger`)마다 면(`fill`) · 선(`border`) · 위 글자(`on`) × 조용(`quiet`) · 보통(`normal`) · 강함(`loud`) 9칸을 둡니다(`--hkui-sys-color-brand-fill-loud`). 컴포넌트는 색 이름이 없는 칸(`--hkui-sys-color-fill-loud`)만 쓰고, `data-color` 값이 그 칸을 해당 색 묶음으로 바꿔 끼웁니다.
- **무채색 기본과 유채색 자동 전환**: `brand` 채도(`--hkui-thm-brand-chroma`)가 `0.015` 이하인 무채색 기본 테마에서는 `tokens/system.css`가 `--_brand-chromatic`을 `0%`로 풀어 라이트 잉크 블랙·다크 화이트 강조와 `info` 링크를 내고, `0.02` 이상이면 `100%`로 풀어 OKLCH 브랜드 계단을 그대로 씁니다.
- **`on` 규칙**: `on-<세기>`는 같은 세기의 `fill` 위에 올라가는 글자·아이콘 색입니다.
- **강한 선**: `border-loud`는 진한 선 색(라이트 30·다크 80)을 테마의 테두리 진하기(`--hkui-thm-border-strength`)만큼 섞습니다. 중립(`neutral`)은 연한 선(`border-quiet` = `surface-border`)을 바닥으로 두어 기본(`0%`)에서 모든 박스·폼·테두리 버튼 선이 같은 연한 색으로 통일되고, 의미 색(`brand`·`info`·`success`·`warning`·`danger`)은 보통 선(`border-normal`)을 바닥으로 두어 오류·상태 테두리가 `0%`에서도 또렷이 유지됩니다.
- **묶음별 둥글기·곡선·배수**: 컴포넌트를 박스(`box`: 카드·모달·드로어·바텀 시트·팝오버·메뉴·목록·토스트·콜아웃), 필드(`field`: 버튼·텍스트 필드·텍스트 영역·셀렉트·콤보박스·세그먼트 컨트롤), 선택 요소(`selector`: 체크박스·스위치·라디오) 세 묶음으로 나눕니다. 컴포넌트는 자기 묶음의 `--hkui-sys-radius-<묶음>`과 `--hkui-sys-corner-<묶음>`을 함께 쓰고, 크기는 `--hkui-sys-scale-field`·`--hkui-sys-scale-selector`를 곱합니다. 묶음이 없는 안쪽 요소(메뉴 항목·목록 칸)는 `radius-s/m/l`(박스 둥글기를 3등분)을 씁니다.
- **그림자**: `color-shadow`는 그림자 색(라이트 neutral-15 · 다크 neutral-05)을 테마의 그림자 진하기(`--hkui-thm-shadow-strength`)에 비례한 양(라이트 × 0.16 · 다크 × 0.55)만큼 투명에 섞습니다. `scale.css`의 `shadow-m`·`shadow-l`은 얇은 접촉 그림자와 음수 퍼짐(spread)의 확산 그림자 두 겹입니다.
- **테두리 두께**: `border-width-s/m/l`은 테마의 테두리 두께(`--hkui-thm-border-width`)에 1·2·3을 곱합니다.
- **노이즈와 재질**: 테마의 `noise`가 `on`이면 색이 채워진 면(채움·강조 버튼, `filled` 입력 칸, 켠 선택 요소, 배지, 콜아웃, 채움 카드, 진행 막대 채움, 활성 탭·사이드바 항목)에만 `--hkui-sys-noise-image`가 채워져 `soft-light`로 섞입니다(`@property`로 `inherits: false` 지정). `outlined`·`plain` 같은 투명·흰 바탕 요소에는 얹지 않습니다. 테마의 `material`(`solid` · `frost`)은 팝오버·메뉴·목록·토스트·투명/비모달 바텀 시트처럼 어두운 백드롭 없이 떠 있는 면만 조상 스타일 쿼리로 따릅니다. 어두운 `::backdrop` 위에 뜨는 모달·얼럿 다이얼로그·드로어·어두운 바텀 시트와 바닥에 놓인 카드·버튼은 기본 불투명(`solid`)을 유지하고, `data-material`을 직접 지정했을 때만 해당 면에 적용합니다.

## 3. 독립 축과 특수 칸 규칙

전역 축인 **컬러 스킴(`data-hkui-color-scheme`)**, **테마(`data-hkui-theme`)**, **입체감(`data-hkui-depth`)**, **재질(`data-hkui-material`)**, **배율(`data-hkui-scale`)**, **입력 방식(`data-hkui-pointer`)**은 서로 독립이며, 아무 요소에나 붙여 그 영역 안쪽만 바꿀 수 있습니다.

- **컬러 스킴 (`tokens/color-scheme.css`)**: 색 값은 두지 않고 `color-scheme`만 정합니다. 기본 `:root`는 `light dark`(운영체제 설정 따름)이며, `[data-hkui-color-scheme="light"]`·`[data-hkui-color-scheme="dark"]`로 고정합니다.
- **배율 (`tokens/scale.css`)**: `--hkui-sys-scale` 숫자 하나를 상속으로 전합니다. 기본값은 `1`이고 `data-hkui-scale` 값 `90`·`95`·`100`·`105`·`110`이 각각 `0.9`~`1.1`에 대응합니다. 페이지 `:root`의 `font-size`는 건드리지 않아 쓰는 쪽 앱의 `rem` 화면에 영향을 주지 않습니다.
- **입력 방식 (`tokens/scale.css`)**: `--hkui-sys-scale-pointer`가 조작 요소(`field` · `selector`)의 크기 배수에 한 번 더 곱해집니다. 기본은 `1`이고, 마우스·트랙패드 등 정밀 포인터 없이 터치만 있는 기기(`@media (pointer: coarse) and (not (any-pointer: fine))`)에서는 자동으로 `1.15`가 됩니다. `data-hkui-pointer="fine" | "coarse"`로 고정할 수도 있습니다. 입력 칸 글자 하한(`--hkui-sys-font-size-input-min: 1rem`)은 실제 포커스 자동 확대가 발생하는 iOS/iPadOS WebKit 전용(`@supports (-webkit-touch-callout: none)`와 `@media (pointer: coarse)` 조합)으로 한정해 Windows 터치 PC·Android·데스크톱에서는 각 크기의 폼 글자 크기를 그대로 유지합니다. 목록 행(메뉴 항목·선택 목록·콤보박스 항목)의 최소 높이도 `--hkui-sys-scale-field`를 따릅니다.
- **여백 배수와 배율**: 배율(`scale`)은 보는 사람의 설정이고, 여백 배수(`--hkui-thm-scale-space`)는 테마의 결입니다. 여백(`--hkui-sys-space-*`)은 둘을 곱하고, 글자 크기(`--hkui-sys-scale-font-size`)는 배율만 따릅니다. 그림자 배수(`--hkui-sys-scale-shadow`)는 기본 상수 `1`입니다.
- **글꼴 (`themes/*.css` · `tokens/system.css`)**: CSS에는 글꼴 이름 목록만 두고 글꼴 파일 로딩은 쓰는 쪽에 맡깁니다.
  - 필수 설정값: `--hkui-thm-font-sans`, `--hkui-thm-font-mono`
  - 선택 설정값: `--hkui-thm-font-heading`, `--hkui-thm-font-latin` (쓰지 않을 때는 `initial`로 둡니다)
  - 시스템은 `--hkui-thm-font-latin`을 목록 맨 앞에 두고 폴백으로 본문(`sans`)이나 제목(`heading` → `sans`)을 이어 붙여, 영문·숫자만 별도 글꼴을 쓰고 없는 한글은 다음 글꼴로 넘어가게 합니다(`--hkui-sys-font-family-body`, `--hkui-sys-font-family-heading`, `--hkui-sys-font-family-code`).

## 4. 새 테마 추가하는 법

테마는 설정값만 적으며, `tokens/`와 컴포넌트는 고치지 않습니다. 사이트의 커스터마이징 화면에서 값을 골라 CSS로 받아도 됩니다.

1. `themes/<테마명>.css`를 만들고 `@layer theme` 안에 `:root[data-hkui-theme="<테마명>"], [data-hkui-theme="<테마명>"]` 블록을 둡니다. 속성 없는 `:root`는 기본 테마인 `neutral.css`에만 둡니다. `:root`에 속성 선택자를 함께 붙여야 기본 번들과 불러오는 순서가 바뀌어도 페이지 전체에 건 테마가 이깁니다.
2. `themes/neutral.css`에 정의된 설정값(`--hkui-thm-*`)을 **빠짐없이** 적습니다. 빠뜨리면 영역에 테마를 겹쳐 걸었을 때 바깥 테마의 값이 새어 들어옵니다.
   - 색: `brand-hue` · `brand-chroma`, `neutral-hue` · `neutral-chroma`, `info-hue` · `success-hue` · `warning-hue` · `danger-hue` · `status-chroma`, `focus-hue`
   - 둥글기·곡선: `radius-box` · `radius-field` · `radius-selector`, `corner-box` · `corner-field` · `corner-selector`(`round` 또는 `squircle`)
   - 크기·여백 배수: `scale-field` · `scale-selector` · `scale-space` (`1`이 보통인 배수)
   - 테두리: `border-width`(얇은 선 기준 두께), `border-strength`(`0%`~`100%`, 기본은 `0%`로 박스 경계선과 통일)
   - 효과: `depth`(`raised` 또는 `flat`), `shadow-strength`(`0%`~`100%`, 떠 있는 면 그림자의 진하기. `depth`가 `flat`이면 쓰이지 않음), `noise`(`on` 또는 `off`), `material`(`solid` · `frost`)
   - 글꼴: `font-sans`, `font-mono`, `font-heading`(`initial` 가능), `font-latin`(`initial` 가능)
3. 필요하면 계산된 팔레트 칸 몇 개를 직접 적어 다듬습니다(2절 "손질").
4. `index.css`는 기본 번들(`dist/hkui.css`)에 단일 기본 테마(`neutral`)만 담습니다. 커스텀 테마 CSS는 앱 전역 스타일에서 기본 번들 뒤에 불러와 `data-hkui-theme`으로 겁니다.

## 5. 새 컴포넌트 CSS 쓰는 법 (`components/button.css` 기준)

1. **이름과 위치**: 먼저 `docs/guides/components.md`에서 `slug`를 정하고 `components/<slug>.css`를 만든 뒤 `@layer components` 안에 `.hkui-<slug>` 규칙을 씁니다. `index.css` 맨 아래에 import를 추가합니다.
2. **속성 판정 기준**:
   - 정체는 클래스(`.hkui-<slug>`)로, 설정은 접두사 없는 `data-*` 속성으로 겁니다(`data-color`, `data-variant`, `data-size`, `data-material`). 이름과 값은 6절 공통 속성을 따릅니다.
   - 마크업 속성은 ① 동작·접근성·구조가 함께 바뀌거나, ② 한 화면 안에서 요소마다 역할·스타일을 달리하거나 내부 비율·줄 높이를 함께 맞추는 단계에만 둡니다. 테마가 이미 다루는 단일 CSS 속성 하나(예: 알약 둥글기, 줄 폭, 막대 높이)는 속성으로 만들지 않고 쓰는 쪽 일반 CSS에 맡깁니다(스쿼클 테마에서 알약 모서리를 직접 줄 때는 `border-radius: var(--hkui-sys-radius-pill); corner-shape: round;`를 함께 적습니다).
   - 상태는 네이티브와 표준 ARIA 선택자를 함께 씁니다(`:disabled`, `[aria-disabled="true"]`, `:focus-visible`).
3. **색(`color`)과 스타일(`variant`) 분리**:
   - 기본 블록에서 칠하기 칸(`--_bg`, `--_fg`, `--_border`)과 크기 칸(`--_height`, `--_padding-x`, `--_font-size`, `--_gap`, `--_icon`)을 선언합니다.
   - **색**은 컴포넌트가 다루지 않습니다. 컴포넌트는 색 이름이 없는 9칸(`--hkui-sys-color-fill-loud` 등)만 쓰고, `data-color` 값이 `sys`에서 그 칸을 해당 색 묶음으로 바꿔 끼웁니다.
   - **스타일 규칙**(`data-variant="filled" | "outlined" | "filled-outlined" | "plain"`)은 9칸을 `--_bg`·`--_fg`·`--_border`에 배치해 칠합니다. 모든 스타일이 같은 두께의 테두리 자리를 가져 스타일을 바꿔도 크기가 흔들리지 않게 합니다.
4. **상태 덧칠(`--_layer`)**:
   - 평소에는 투명한 `background-image: linear-gradient(var(--_layer, transparent), var(--_layer, transparent))`를 깔고, `:hover`에서 `color-mix(in oklch, var(--_fg) 8%, transparent)`, `:active`에서 `12%`로 글자색을 옅게 덮습니다.
   - 호버·눌림과 비활성 모두 `opacity`로 낮추지 않습니다(뒤 배경이 비쳐 보임). 비활성(`:disabled`, `[aria-disabled="true"]`)에서는 `--_layer: transparent`, 불투명한 비활성 시스템 색(`--hkui-sys-color-disabled-fill` · `disabled-border` · `disabled-text`), `cursor: not-allowed`로 덧칠과 눌림을 끕니다.
5. **크기·모서리·초점·고대비**:
   - 간격·글자 크기·그림자·움직임은 `sys` 토큰(`--hkui-sys-space-*`, `--hkui-sys-font-size-*`, `--hkui-sys-shadow-*`, `--hkui-sys-transition-*`)을 씁니다.
   - 텍스트 필드·셀렉트·콤보박스처럼 나란히 놓이는 필드 요소는 `radius-field` · `corner-field` · `border-width-s` · `scale-field`를 같이 써서 높이와 결을 맞춥니다.
   - 키보드 초점은 `:focus-visible`에 `outline: var(--hkui-sys-focus-ring); outline-offset: var(--hkui-sys-focus-ring-offset);`를 둡니다.
   - `@media (forced-colors: active)`에서 면 색이 사라져도 윤곽이 남도록 `border-color: ButtonText` 등으로 대응합니다.
6. **떠 있는 면의 닫힘 전환**:
   - `transition: display … allow-discrete`로 닫힘 전환을 주는 면(`dialog`·`popover`)은 `[open]`·`:popover-open`이 닫기 첫 프레임에 사라져도 `display`만 전환이 끝날 때까지 남습니다. 전환하지 않는 속성은 그 순간 기본값으로 돌아가 사라지는 동안 배치가 깨집니다.
   - 그래서 `[open]`·`:popover-open`에는 `display`와 실제로 전환할 속성(`opacity`·`translate`·`scale`)만 두고, `flex-direction`·`gap`·`position`·`inset` 같은 정적 배치 속성은 기본 선택자에 둡니다.

## 6. 공통 속성

여러 컴포넌트가 같은 뜻으로 다루는 속성입니다. 이름과 뜻은 같게 두고, 값 목록은 컴포넌트마다 달라도 됩니다. 각 컴포넌트가 어떤 값을 받는지는 그 컴포넌트 CSS 머리말의 속성 목록이 원천입니다.

| 속성            | 값                                                                     | 쓰는 쪽이 고르지 않을 때         |
| --------------- | ---------------------------------------------------------------------- | -------------------------------- |
| `data-color`    | 색. `neutral` · `brand` · `info` · `success` · `warning` · `danger`    | 컴포넌트마다 정한 기본값         |
| `data-variant`  | 스타일. `accent` · `filled` · `outlined` · `filled-outlined` · `plain` | 컴포넌트마다 정한 기본값         |
| `data-size`     | 크기 단계. `xs` · `s` · `m` · `l` · `xl`                               | `m`                              |
| `data-material` | 재질 덮어쓰기. `solid` · `frost`                                       | 떠 있는 면은 테마, 바닥은 솔리드 |
| `data-depth`    | 입체감 덮어쓰기. `flat` · `raised`                                     | 테마 기본(`flat`)                |
| `disabled`      | 비활성(`:disabled`·`aria-disabled`)                                    | 켜져 있습니다                    |

같은 이름의 값은 같은 칠을 뜻합니다. 예를 들어 `outlined`는 어느 컴포넌트에서나 투명 바탕에 테두리로 칠합니다. 모든 컴포넌트가 모든 속성이나 값을 받지는 않습니다. 재질을 적용한 면 안에 다시 재질 요소를 중첩하지 않습니다.

줄 폭을 채우는 속성은 두지 않습니다. 폭은 CSS `width`로 줍니다. 텍스트 필드·셀렉트·콤보박스는 기본으로 담는 칸 폭을 채웁니다.

## 7. 주석 기준과 금지 사항

### 주석 기준

- CSS 파일은 외부 프로젝트로 그대로 배포될 수 있으므로, 배포된 파일만 읽는 사람 기준으로 한국어 한다체로 씁니다.
- 파일 머리말에 역할·레이어·사용 방법을 적고, 컴포넌트 파일에는 `slug`·한국어 이름·HTML 마크업 예시·속성 목록·접근성 메모를 함께 적습니다.
- 속성의 사전적 뜻을 풀이하지 않고, 계산식·선택자·제약을 둔 이유만 적습니다.

### 금지 사항

- **Tailwind 전용 문법 금지**: `packages/ui/src/styles/`에는 `@apply`, `@theme`, `@utility`, `@custom-variant`를 쓰지 않습니다. 표준 CSS만 씁니다.
- **컴포넌트 공개 CSS 변수 금지**: 컴포넌트 CSS는 `--hkui-<slug>-*` 같은 공개 변수를 선언하거나 읽지 않고 `--hkui-sys-*`와 내부 `--_*`만 씁니다.
- **컴포넌트의 팔레트·설정값 직접 참조 금지**: 컴포넌트 CSS는 `--hkui-pal-*`·`--hkui-thm-*`를 직접 쓰지 않습니다.
- **컴포넌트 색 리터럴 금지**: 컴포넌트 CSS에 `oklch(...)`·hex·rgb 값을 직접 적지 않고 `sys` 토큰과 `color-mix()` 조합만 씁니다.
- **방식 칸은 `@container style()`로 읽기**: `depth`나 떠 있는 면의 테마 `material`처럼 방식을 고르는 칸은 sys가 그대로 전하고, 컴포넌트는 `@container style()`로 분기합니다(요소 자신에게 건 `data-material` 개별 덮어쓰기는 속성 선택자로 처리합니다). 컴포넌트에 `[data-hkui-theme="..."]`처럼 테마 이름을 적지 않습니다.
- **테마 파일의 시스템 덮어쓰기 금지**: `themes/*.css`는 설정값 `--hkui-thm-*`(와 필요할 때 팔레트 칸 몇 개)만 적으며, `--hkui-sys-*`를 정의하거나 다른 변수를 참조하지 않습니다.
- **루트 `font-size`로 배율 조절 금지**: 배율은 `--hkui-sys-scale` 곱셈으로만 처리합니다.
- **CSS 주석에 내부 문서 참조 금지**: `ADR 0019` 같은 저장소 내부 문서 번호나 내부 경로는 CSS 파일 주석에 적지 않습니다.
