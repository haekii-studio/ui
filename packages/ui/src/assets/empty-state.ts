/**
 * 빈 상태 일러스트. 보여 줄 내용이 없을 때 빈 상태(.hkui-empty-state)의 그림 자리에 놓는 투명 바탕 WebP다.
 * 세 아트 스타일 × 다섯 상태 × 세 종류, 모두 45장이고 한 장은 640×427(3:2)이다.
 * 이 모듈은 그림 파일을 싣지 않고 목록과 경로만 낸다. 그림은 쓰는 쪽 번들러가 파일 단위로 가져간다.
 *
 * 드로잉(drawing)은 검은 펜 선과 코발트 포인트 한 곳만 쓰므로 다크 모드에서 CSS가 밝게 뒤집고,
 * SVG 필터(drawingRecolorMatrix)로 선과 포인트 두 색을 따로 바꿔 칠할 수 있다.
 *
 * @example
 * ```tsx
 * import art from "@haekii-studio/ui/assets/empty-state/drawing/search-01.webp";
 * import { pickEmptyStateVariant, emptyStateAssetSpecifier } from "@haekii-studio/ui/assets/empty-state";
 *
 * <div class="hkui-empty-state">
 *   <div slot="illustration" data-art="drawing"><img src={art} alt="" /></div>
 *   …
 * </div>
 * ```
 */
import { fnv1a } from "./hash.js";

export const EMPTY_STATE_STYLES = ["drawing", "modern-3d", "pixel-8bit"] as const;
export type EmptyStateArtStyle = (typeof EMPTY_STATE_STYLES)[number];

export const EMPTY_STATE_STYLE_META: Readonly<
  Record<EmptyStateArtStyle, { name: string; description: string; pixelated: boolean }>
> = {
  drawing: {
    name: "드로잉 아트",
    description:
      "검은 펜 선과 코발트 포인트 한 곳으로 그린 라인 아트. 다크 모드에서 밝은 선으로 뒤집히고, 선과 포인트 두 색을 따로 바꿔 칠할 수 있다.",
    pixelated: false,
  },
  "modern-3d": {
    name: "모던 3D",
    description:
      "매트 포슬린과 샌드우드, 코발트 포인트로 빚은 스튜디오 3D 디오라마. 바닥 그림자까지 그림에 들어 있다.",
    pixelated: false,
  },
  "pixel-8bit": {
    name: "8비트 픽셀아트",
    description:
      "적은 색으로 찍은 큼직한 도트 블록. 키워도 픽셀 결이 뭉개지지 않도록 image-rendering: pixelated로 보인다.",
    pixelated: true,
  },
};

export const EMPTY_STATE_KINDS = ["empty", "search", "not-found", "error", "unselected"] as const;
export type EmptyStateKind = (typeof EMPTY_STATE_KINDS)[number];

export const EMPTY_STATE_VARIANTS = [1, 2, 3] as const;
export type EmptyStateVariant = (typeof EMPTY_STATE_VARIANTS)[number];

/** 상태마다의 이름과, 종류 1·2·3에 그린 장면 이름. */
export const EMPTY_STATE_KIND_META: Readonly<
  Record<EmptyStateKind, { title: string; scenes: readonly [string, string, string] }>
> = {
  empty: { title: "빈 화면", scenes: ["창고 · 선반", "온실 · 화분", "가판대 · 트레이"] },
  search: {
    title: "검색 결과 없음",
    scenes: ["서류함 · 돋보기", "망원경 · 지도", "빈 책장 · 사다리"],
  },
  "not-found": {
    title: "찾을 수 없음(404)",
    scenes: ["빈 우편함 · 길", "초원의 열린 문", "빈 간이역 플랫폼"],
  },
  error: {
    title: "서버 오류(50X)",
    scenes: ["열린 배전함 · 공구", "점검 중인 풍차", "멈춘 배송 트럭"],
  },
  unselected: {
    title: "분할 보기 미선택",
    scenes: ["알림함 · 편지", "회의록 · 마이크", "공지사항 · 확성기"],
  },
};

export interface EmptyStateAsset {
  readonly style: EmptyStateArtStyle;
  readonly kind: EmptyStateKind;
  readonly variant: EmptyStateVariant;
  /** 패키지의 assets/empty-state/ 아래 경로(예: "drawing/empty-01.webp") */
  readonly file: string;
  /** 번들러가 읽는 가져오기 지정자(예: `@haekii-studio/ui/assets/empty-state/drawing/empty-01.webp`) */
  readonly specifier: string;
  /** 그림 속 장면 이름 */
  readonly scene: string;
}

/** 패키지의 assets/empty-state/ 아래 경로. */
export function emptyStateAssetRelativePath(
  style: EmptyStateArtStyle,
  kind: EmptyStateKind,
  variant: EmptyStateVariant,
): string {
  return `${style}/${kind}-0${variant}.webp`;
}

/** 번들러가 그림 파일로 읽는 가져오기 지정자. */
export function emptyStateAssetSpecifier(
  style: EmptyStateArtStyle,
  kind: EmptyStateKind,
  variant: EmptyStateVariant,
): string {
  return `@haekii-studio/ui/assets/empty-state/${emptyStateAssetRelativePath(style, kind, variant)}`;
}

/** 45장 전체 목록. 스타일 → 상태 → 종류 순서다. */
export const EMPTY_STATE_ASSETS: readonly EmptyStateAsset[] = EMPTY_STATE_STYLES.flatMap((style) =>
  EMPTY_STATE_KINDS.flatMap((kind) =>
    EMPTY_STATE_VARIANTS.map((variant) => ({
      style,
      kind,
      variant,
      file: emptyStateAssetRelativePath(style, kind, variant),
      specifier: emptyStateAssetSpecifier(style, kind, variant),
      scene: EMPTY_STATE_KIND_META[kind].scenes[variant - 1],
    })),
  ),
);

/** 시드로 종류 1·2·3 중 하나를 고른다. 같은 화면(시드)은 열 때마다 같은 그림이 된다. */
export function pickEmptyStateVariant(seed: string): EmptyStateVariant {
  return EMPTY_STATE_VARIANTS[fnv1a(seed) % EMPTY_STATE_VARIANTS.length];
}

/** 드로잉 원화의 코발트 포인트에서 파랑(B)과 빨강(R)의 차이. 검은 선은 0이다. */
const ACCENT_SPREAD = 0.6;

function parseHex(hex: string): [number, number, number] {
  const match = /^#?([\da-f]{3}|[\da-f]{6})$/i.exec(hex.trim());
  if (!match) throw new Error(`#rgb나 #rrggbb 색이 아닙니다: ${hex}`);
  const digits =
    match[1].length === 3 ? [...match[1]].map((digit) => digit + digit).join("") : match[1];
  return [0, 2, 4].map((start) => parseInt(digits.slice(start, start + 2), 16) / 255) as [
    number,
    number,
    number,
  ];
}

const formatNumber = (value: number) => {
  const rounded = Math.round(value * 10000) / 10000;
  return Object.is(rounded, -0) ? "0" : String(rounded);
};

/**
 * 드로잉 그림의 두 색을 바꾸는 feColorMatrix 값(4줄 × 5칸, 20개 수).
 * 검은 선은 inkHex로, 코발트 포인트는 accentHex로 옮기고 그 사이는 B − R 차이에 비례해 섞는다.
 * 알파 줄은 0 0 0 1 0이라 투명 바탕과 선 가장자리의 반투명이 그대로 남는다.
 * 필터는 color-interpolation-filters="sRGB"로 걸어야 원화의 sRGB 값으로 계산된다.
 */
export function drawingRecolorMatrix(inkHex: string, accentHex: string): string {
  const ink = parseHex(inkHex);
  const accent = parseHex(accentHex);
  const rows = ink.map((base, channel) => {
    const slope = (accent[channel] - base) / ACCENT_SPREAD;
    return [-slope, 0, slope, 0, base];
  });
  rows.push([0, 0, 0, 1, 0]);
  return rows.map((row) => row.map(formatNumber).join(" ")).join(" ");
}

/**
 * 드로잉 재착색 필터를 담은 숨은 SVG 마크업. 문서에 한 번 넣고 그림에 filter: url(#id)를 건다.
 *
 *   document.body.insertAdjacentHTML("beforeend", renderDrawingRecolorFilterSvg("brand-ink", "#1f2937", "#d9480f"));
 *   img { filter: url(#brand-ink); }
 */
export function renderDrawingRecolorFilterSvg(
  id: string,
  inkHex: string,
  accentHex: string,
): string {
  const safeId = id.replace(/[^\w-]/g, "");
  return `<svg xmlns="http://www.w3.org/2000/svg" width="0" height="0" aria-hidden="true" focusable="false" style="position:absolute;width:0;height:0;overflow:hidden"><filter id="${safeId}" color-interpolation-filters="sRGB"><feColorMatrix type="matrix" values="${drawingRecolorMatrix(inkHex, accentHex)}" /></filter></svg>`;
}

/* ==========================================================================
 * 라인 필드(line-field) · 넓은 공간을 채우는 순수 SVG 8종
 * 선 색과 포인트 색을 CSS 변수(--_line-*, --_accent, --_surface)로 받아,
 * 테마의 브랜드 색과 라이트·다크 컬러 스킴 변화에 실시간으로 반응한다.
 * ========================================================================== */

export const EMPTY_STATE_LINE_KINDS = [
  "empty",
  "search",
  "not-found",
  "error",
  "unselected",
  "all-done",
  "no-access",
  "offline",
] as const;

export type EmptyStateLineKind = (typeof EMPTY_STATE_LINE_KINDS)[number];

export const EMPTY_STATE_LINE_VIEWBOX = "0 0 720 396";

/** 라인 필드 8종의 분류와 화면 장면 이름. */
export const EMPTY_STATE_LINE_META: Readonly<
  Record<EmptyStateLineKind, { title: string; tier: "core" | "extended"; scene: string }>
> = {
  empty: { title: "빈 화면", tier: "core", scene: "뻗어 오르는 줄기 · 새싹" },
  search: { title: "검색 결과 없음", tier: "core", scene: "루프 선 · 돋보기" },
  "not-found": { title: "찾을 수 없음(404)", tier: "core", scene: "종이비행기 점선 궤적" },
  error: { title: "오류 · 장애(50X)", tier: "core", scene: "대각선 전선 · 빠진 플러그" },
  unselected: { title: "분할 보기 미선택", tier: "core", scene: "안내 선 · 열린 폴더 탭" },
  "all-done": { title: "모두 완료", tier: "extended", scene: "여백 리본 · 따뜻한 찻잔" },
  "no-access": { title: "권한 없음(403)", tier: "extended", scene: "경계 선 · 잠긴 자물쇠" },
  offline: { title: "오프라인 · 연결 끊김", tier: "extended", scene: "구름 · 끊어진 실과 전파" },
};

/**
 * 라인 필드 8종의 SVG 내부 패스.
 * 색 리터럴을 넣지 않고 컴포넌트 CSS가 채우는 var(--_line-* · --_accent · --_surface)만 참조한다.
 */
export const EMPTY_STATE_LINE_SCENES: Readonly<Record<EmptyStateLineKind, string>> = {
  empty: [
    '<path class="hkui-es-draw" d="M -22 324 C 52 308, 108 264, 152 192 C 192 126, 256 64, 344 76" stroke="var(--_line-strong)" stroke-width="2" stroke-linecap="round"/>',
    '<path class="hkui-es-accent" d="M 146 202 C 110 190, 106 154, 138 148 C 162 144, 166 178, 146 202 Z" stroke="var(--_line-strong)" stroke-width="1.8" fill="var(--_surface)"/>',
    '<path class="hkui-es-accent" d="M 146 200 C 138 184, 134 168, 136 154" stroke="var(--_line-soft)" stroke-width="1.2" stroke-linecap="round"/>',
    '<path class="hkui-es-accent" d="M 218 118 C 242 88, 274 92, 268 122 C 264 140, 234 134, 218 118 Z" stroke="var(--_line-mid)" stroke-width="1.6" fill="var(--_surface)"/>',
    '<path class="hkui-es-accent" d="M 220 118 C 236 112, 250 110, 262 114" stroke="var(--_line-soft)" stroke-width="1.2" stroke-linecap="round"/>',
    '<g class="hkui-es-accent" transform="translate(358, 76) rotate(-18)"><path d="M -12 0 C -4 -11, 10 -11, 16 0 C 10 11, -4 11, -12 0 Z" fill="var(--_accent)"/><path d="M -14 0 H 4" stroke="var(--_surface)" stroke-width="1.3" stroke-linecap="round" opacity="0.75"/></g>',
    '<path class="hkui-es-draw" d="M 442 306 C 512 328, 578 272, 628 242 C 668 218, 704 228, 744 206" stroke="var(--_line-mid)" stroke-width="1.8" stroke-linecap="round"/>',
    '<path class="hkui-es-draw" d="M 548 56 C 588 30, 624 84, 666 56 C 694 36, 718 46, 742 32" stroke="var(--_line-soft)" stroke-width="1.7" stroke-linecap="round"/>',
    '<g class="hkui-es-accent"><path d="M 390 52 Q 395 52 395 45 Q 395 52 401 52 Q 395 52 395 59 Q 395 52 390 52 Z" fill="var(--_accent)"/><path d="M 92 104 Q 97 104 97 97 Q 97 104 103 104 Q 97 104 97 111 Q 97 104 92 104 Z" stroke="var(--_line-mid)" stroke-width="1.4"/><circle cx="622" cy="128" r="3" stroke="var(--_line-mid)" stroke-width="1.5"/><circle cx="510" cy="318" r="3" fill="var(--_accent)" opacity="0.5"/><circle cx="114" cy="292" r="2.5" fill="var(--_line-mid)"/></g>',
  ].join(""),
  search: [
    '<path class="hkui-es-draw" d="M -20 62 C 44 36, 94 110, 152 72 C 202 38, 256 106, 336 86" stroke="var(--_line-strong)" stroke-width="1.9" stroke-linecap="round"/>',
    '<g class="hkui-es-accent" transform="translate(362, 76)"><circle cx="0" cy="0" r="22" fill="var(--_accent-soft)" stroke="var(--_line-strong)" stroke-width="2"/><path d="M -9 -8 C -4 -13, 4 -13, 9 -8" stroke="var(--_accent)" stroke-width="2" stroke-linecap="round"/><path d="M 16 16 L 28 28" stroke="var(--_line-strong)" stroke-width="2.4" stroke-linecap="round"/></g>',
    '<path class="hkui-es-draw" d="M 432 304 C 498 332, 558 272, 608 298 C 646 318, 686 286, 744 294" stroke="var(--_line-mid)" stroke-width="1.7" stroke-dasharray="6 6" stroke-linecap="round"/>',
    '<path class="hkui-es-draw" d="M -16 284 C 42 266, 86 318, 146 286 C 174 270, 180 242, 160 240 C 142 238, 144 268, 184 278" stroke="var(--_line-soft)" stroke-width="1.7" stroke-linecap="round"/>',
    '<g class="hkui-es-accent"><path d="M 596 92 Q 601 92 601 85 Q 601 92 607 92 Q 601 92 601 99 Q 601 92 596 92 Z" fill="var(--_accent)"/><path d="M 412 52 Q 416 52 416 47 Q 416 52 420 52 Q 416 52 416 57 Q 416 52 412 52 Z" stroke="var(--_line-strong)" stroke-width="1.4"/><circle cx="116" cy="172" r="3" stroke="var(--_line-mid)" stroke-width="1.5"/><circle cx="644" cy="186" r="3.5" fill="var(--_accent)" opacity="0.45"/></g>',
  ].join(""),
  "not-found": [
    '<path class="hkui-es-draw" d="M -22 284 C 58 264, 128 214, 158 148 C 188 82, 120 52, 112 108 C 104 162, 206 154, 272 108 C 304 86, 326 82, 342 82" stroke="var(--_line-mid)" stroke-width="1.8" stroke-dasharray="6 6" stroke-linecap="round"/>',
    '<g class="hkui-es-accent" transform="translate(364, 78) rotate(-10)"><path d="M -20 9 L 24 -4 L -10 -14 L -4 1 Z" stroke="var(--_line-strong)" stroke-width="2" stroke-linejoin="round" fill="var(--_surface)"/><path d="M -4 1 L 24 -4 L -8 13 Z" fill="var(--_accent)"/></g>',
    '<path class="hkui-es-draw" d="M 456 294 C 530 322, 594 266, 628 218 C 654 180, 688 156, 744 150" stroke="var(--_line-soft)" stroke-width="1.7" stroke-dasharray="4 7" stroke-linecap="round"/>',
    '<path class="hkui-es-draw" d="M 552 84 C 556 66, 582 62, 592 74 C 606 62, 632 72, 628 88" stroke="var(--_line-mid)" stroke-width="1.6" stroke-linecap="round"/>',
    '<g class="hkui-es-accent"><path d="M 648 64 Q 653 64 653 57 Q 653 64 659 64 Q 653 64 653 71 Q 653 64 648 64 Z" fill="var(--_accent)"/><circle cx="88" cy="186" r="3" stroke="var(--_line-mid)" stroke-width="1.5"/><circle cx="526" cy="316" r="3" fill="var(--_accent)" opacity="0.5"/></g>',
  ].join(""),
  error: [
    '<path class="hkui-es-draw" d="M 38 -12 C 48 36, 98 38, 128 8 C 148 -10, 92 66, 118 76 C 148 88, 188 18, 214 32 C 234 44, 152 106, 182 114 C 220 124, 294 34, 344 50 C 362 56, 360 66, 360 76" stroke="var(--_line-strong)" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/>',
    '<g class="hkui-es-accent" transform="translate(360, 76)"><rect x="-10" y="0" width="20" height="14" rx="4" stroke="var(--_line-strong)" stroke-width="1.9" fill="var(--_surface)"/><path d="M -14 14 H 14" stroke="var(--_line-strong)" stroke-width="1.9" stroke-linecap="round"/><path d="M -5 14 V 22 M 5 14 V 22" stroke="var(--_line-strong)" stroke-width="1.9" stroke-linecap="round"/></g>',
    '<g class="hkui-es-accent" stroke="var(--_accent)" stroke-width="2" stroke-linecap="round"><path d="M 330 104 L 320 99"/><path d="M 390 104 L 400 99"/><path d="M 360 107 L 360 115"/></g>',
    '<path class="hkui-es-draw" d="M 360 326 C 360 356, 444 328, 488 296 C 514 278, 464 352, 498 352 C 530 352, 574 284, 600 300 C 620 312, 574 366, 616 362 C 646 358, 662 332, 672 384" stroke="var(--_line-strong)" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/>',
    '<circle class="hkui-es-accent" cx="360" cy="322" r="4.5" stroke="var(--_accent)" stroke-width="1.9" fill="var(--_surface)"/>',
    '<path class="hkui-es-accent" d="M 608 72 L 598 86 H 608 L 599 102" stroke="var(--_accent)" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>',
    '<path class="hkui-es-draw" d="M -14 288 C 34 270, 74 318, 128 292" stroke="var(--_line-soft)" stroke-width="1.7" stroke-linecap="round"/>',
    '<circle class="hkui-es-accent" cx="98" cy="222" r="3" stroke="var(--_line-mid)" stroke-width="1.5"/>',
    '<circle class="hkui-es-accent" cx="648" cy="156" r="2.5" fill="var(--_line-mid)"/>',
  ].join(""),
  unselected: [
    '<path class="hkui-es-draw" d="M -20 198 C 44 198, 76 140, 126 112 C 186 78, 256 118, 326 84" stroke="var(--_line-strong)" stroke-width="1.9" stroke-linecap="round"/>',
    '<g class="hkui-es-accent" transform="translate(360, 78)"><path d="M -24 -12 H -6 L 0 -5 H 24 V 16 H -24 Z" stroke="var(--_line-strong)" stroke-width="1.9" stroke-linejoin="round" fill="var(--_surface)"/><path d="M -16 -12 H -6 L 0 -5 H 14 V -18 H -16 Z" fill="var(--_accent)" opacity="0.88"/></g>',
    '<path class="hkui-es-draw" d="M 410 78 C 474 56, 540 124, 608 82 C 652 54, 694 78, 744 62" stroke="var(--_line-mid)" stroke-width="1.7" stroke-linecap="round"/>',
    '<path class="hkui-es-draw" d="M -16 322 C 56 302, 118 336, 184 302" stroke="var(--_line-soft)" stroke-width="1.6" stroke-linecap="round"/>',
    '<path class="hkui-es-draw" d="M 526 308 C 584 278, 636 332, 744 294" stroke="var(--_line-soft)" stroke-width="1.6" stroke-linecap="round"/>',
    '<g class="hkui-es-accent"><path d="M 618 158 Q 623 158 623 151 Q 623 158 629 158 Q 623 158 623 165 Q 623 158 618 158 Z" fill="var(--_accent)"/><circle cx="118" cy="246" r="3.5" stroke="var(--_line-mid)" stroke-width="1.5"/><circle cx="566" cy="242" r="3" fill="var(--_accent)" opacity="0.45"/></g>',
  ].join(""),
  "all-done": [
    '<path class="hkui-es-draw" d="M -18 76 C 44 48, 86 114, 134 86 C 176 62, 148 18, 118 40 C 92 60, 142 128, 206 102" stroke="var(--_line-strong)" stroke-width="1.9" stroke-linecap="round"/>',
    '<g class="hkui-es-accent" transform="translate(360, 92)"><path d="M -18 -4 H 14 V 10 C 14 19, -18 19, -18 10 Z" stroke="var(--_line-strong)" stroke-width="1.9" stroke-linejoin="round" fill="var(--_surface)"/><path d="M 14 0 C 23 0, 23 11, 14 11" stroke="var(--_line-strong)" stroke-width="1.9" stroke-linecap="round"/><path d="M -22 20 H 20" stroke="var(--_line-mid)" stroke-width="1.7" stroke-linecap="round"/><path d="M -6 -12 C -10 -20, -2 -24, -6 -32" stroke="var(--_accent)" stroke-width="1.9" stroke-linecap="round"/><path d="M 5 -10 C 2 -17, 9 -21, 5 -28" stroke="var(--_accent)" stroke-width="1.8" stroke-linecap="round" opacity="0.7"/></g>',
    '<path class="hkui-es-draw" d="M 526 78 C 574 44, 628 112, 668 72 C 696 44, 714 58, 740 42" stroke="var(--_line-strong)" stroke-width="1.9" stroke-linecap="round"/>',
    '<path class="hkui-es-draw" d="M -16 318 C 46 296, 98 336, 158 298 C 178 286, 192 272, 200 256" stroke="var(--_line-mid)" stroke-width="1.7" stroke-linecap="round"/>',
    '<path class="hkui-es-draw" d="M 520 302 C 558 330, 610 272, 638 304 C 664 334, 694 282, 740 310" stroke="var(--_line-mid)" stroke-width="1.7" stroke-linecap="round"/>',
    '<g class="hkui-es-accent"><g transform="translate(206, 246) rotate(-38)"><path d="M -9 0 C -3 -7, 7 -7, 11 0 C 7 7, -3 7, -9 0 Z" fill="var(--_accent)"/></g><path d="M 588 134 Q 594 134 594 126 Q 594 134 602 134 Q 594 134 594 142 Q 594 134 588 134 Z" fill="var(--_accent)"/><path d="M 142 178 Q 147 178 147 171 Q 147 178 153 178 Q 147 178 147 185 Q 147 178 142 178 Z" stroke="var(--_line-strong)" stroke-width="1.5"/><circle cx="638" cy="206" r="3.5" fill="var(--_accent)" opacity="0.5"/><circle cx="88" cy="212" r="3" stroke="var(--_line-mid)" stroke-width="1.5"/></g>',
  ].join(""),
  "no-access": [
    '<path class="hkui-es-draw" d="M -20 96 C 64 62, 134 114, 212 78 C 266 54, 314 36, 346 58" stroke="var(--_line-strong)" stroke-width="1.9" stroke-linecap="round"/>',
    '<g class="hkui-es-accent" transform="translate(360, 80)"><path d="M -11 -8 V -16 C -11 -24, 11 -24, 11 -16 V -8" stroke="var(--_line-strong)" stroke-width="2" stroke-linecap="round"/><rect x="-18" y="-8" width="36" height="26" rx="7" stroke="var(--_line-strong)" stroke-width="2" fill="var(--_surface)"/><circle cx="0" cy="3" r="3.5" fill="var(--_accent)"/><path d="M 0 6 V 12" stroke="var(--_accent)" stroke-width="2.2" stroke-linecap="round"/></g>',
    '<path class="hkui-es-draw" d="M 412 80 C 482 104, 548 54, 622 86 C 668 106, 704 82, 744 88" stroke="var(--_line-mid)" stroke-width="1.7" stroke-linecap="round"/>',
    '<path class="hkui-es-draw" d="M -16 312 C 66 332, 128 286, 198 312" stroke="var(--_line-soft)" stroke-width="1.6" stroke-linecap="round"/>',
    '<path class="hkui-es-draw" d="M 498 316 C 562 292, 624 334, 744 302" stroke="var(--_line-mid)" stroke-width="1.7" stroke-linecap="round"/>',
    '<g class="hkui-es-accent"><circle cx="132" cy="188" r="4" stroke="var(--_line-mid)" stroke-width="1.6"/><path d="M 596 168 Q 601 168 601 161 Q 601 168 607 168 Q 601 168 601 175 Q 601 168 596 168 Z" fill="var(--_accent)"/><circle cx="520" cy="308" r="3" fill="var(--_accent)" opacity="0.55"/></g>',
  ].join(""),
  offline: [
    '<path class="hkui-es-draw" d="M -20 82 C 62 106, 128 42, 208 76 C 254 96, 294 74, 326 70" stroke="var(--_line-mid)" stroke-width="1.8" stroke-linecap="round"/>',
    '<g class="hkui-es-accent" transform="translate(360, 74)"><path d="M -24 12 H 22 C 30 12, 32 0, 22 -2 C 22 -14, 4 -18, -4 -8 C -14 -14, -28 -4, -24 12 Z" stroke="var(--_line-strong)" stroke-width="2" stroke-linejoin="round" fill="var(--_surface)"/><path d="M 0 12 C 4 22, -6 26, -2 34" stroke="var(--_line-strong)" stroke-width="1.8" stroke-linecap="round"/><path d="M -12 40 L -18 38 M 10 38 L 16 36" stroke="var(--_accent)" stroke-width="1.9" stroke-linecap="round"/></g>',
    '<path class="hkui-es-draw" d="M 366 322 C 388 348, 456 296, 514 316 C 574 338, 636 276, 744 304" stroke="var(--_line-strong)" stroke-width="1.8" stroke-linecap="round"/>',
    '<circle class="hkui-es-accent" cx="364" cy="318" r="3.5" fill="var(--_accent)"/>',
    '<path class="hkui-es-draw" d="M -18 286 C 48 266, 108 318, 174 282" stroke="var(--_line-soft)" stroke-width="1.6" stroke-linecap="round"/>',
    '<g class="hkui-es-accent" transform="translate(612, 92)"><path d="M -12 4 C -6 -4, 6 -4, 12 4" stroke="var(--_line-mid)" stroke-width="1.7" stroke-linecap="round"/><path d="M -20 -4 C -9 -16, 9 -16, 20 -4" stroke="var(--_line-soft)" stroke-width="1.6" stroke-linecap="round"/><circle cx="0" cy="10" r="2.8" fill="var(--_accent)"/></g>',
    '<circle class="hkui-es-accent" cx="122" cy="182" r="3" stroke="var(--_line-mid)" stroke-width="1.5"/>',
  ].join(""),
};

/** 문자열이 라인 필드 8종 장면 이름인지 확인한다. */
export function isEmptyStateLineKind(value: string): value is EmptyStateLineKind {
  return (EMPTY_STATE_LINE_KINDS as readonly string[]).includes(value);
}

/**
 * 라인 필드 배경 일러스트 `<svg>` 마크업을 돌려 준다.
 * 외부 이미지 요청 없이 CSS 토큰(--_line-*, --_accent, --_surface)만으로 테마 색과 다크 모드를 자동 추종한다.
 */
export function renderEmptyStateLineSvg(
  kind: EmptyStateLineKind,
  options?: { className?: string },
): string {
  const cls = options?.className
    ? `hkui-empty-state-canvas ${options.className}`
    : "hkui-empty-state-canvas";
  return `<svg xmlns="http://www.w3.org/2000/svg" class="${cls}" viewBox="${EMPTY_STATE_LINE_VIEWBOX}" preserveAspectRatio="xMidYMid slice" fill="none" aria-hidden="true" focusable="false">${EMPTY_STATE_LINE_SCENES[kind]}</svg>`;
}
