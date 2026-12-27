/**
 * 상태 일러스트(Scenes) 자산 (`@haekii-studio/ui/assets/empty-state`).
 *
 * Bite Crew · Glyph Crew 각 7종(`empty`, `search`, `not-found`,
 * `error`, `unselected`, `welcome`, `done`). 3D는 투명 배경 WebP(640×427, 3:2),
 * 2D는 그림자·외곽선 없는 경량 순수 SVG(480×320), 픽셀은 정수 도트 격자 순수 SVG(96×64)다.
 */
import {
  CREW_ART_STYLE_META,
  CREW_ART_STYLES,
  CREW_IDS,
  CREW_META,
  MEMBER_2D_INNER,
  MEMBER_PIXEL_INNER,
  svgToDataUri,
  type CrewArtStyle,
  type CrewArtStyleMeta,
  type CrewId,
  type CrewMemberSlug,
} from "./crews.js";

export const SCENE_CREWS = CREW_IDS;
export type SceneCrew = CrewId;

export const SCENE_STYLES = CREW_ART_STYLES;
export type SceneArtStyle = CrewArtStyle;

export const SCENE_STYLE_META: Readonly<Record<SceneArtStyle, CrewArtStyleMeta>> =
  CREW_ART_STYLE_META;

export const SCENE_KINDS = [
  "empty",
  "search",
  "not-found",
  "error",
  "unselected",
  "welcome",
  "done",
] as const;
export type SceneKind = (typeof SCENE_KINDS)[number];

export interface SceneKindMeta {
  readonly title: string;
  readonly description: string;
  readonly action: string;
  readonly secondary: string;
  readonly tier: "core" | "extended";
  readonly httpCode?: "40x" | "50x";
  readonly cast: Readonly<Record<SceneCrew, string>>;
}

export const SCENE_KIND_META: Readonly<Record<SceneKind, SceneKindMeta>> = {
  empty: {
    title: "아직 항목이 없습니다",
    description: "첫 항목을 만들어 작업을 시작해 보세요.",
    action: "새로 만들기",
    secondary: "예시 보기",
    tier: "core",
    cast: {
      bite: "오니기리 · 모찌",
      glyph: "+ · ~",
    },
  },
  search: {
    title: "찾는 결과가 없습니다",
    description: "검색어나 필터 조건을 바꿔 다시 찾아보세요.",
    action: "필터 초기화",
    secondary: "전체 보기",
    tier: "core",
    cast: {
      bite: "치즈 · 도넛 · 모찌",
      glyph: "* · & · ~",
    },
  },
  "not-found": {
    title: "페이지를 찾지 못했습니다",
    description: "주소가 바뀌었거나 삭제된 공간입니다.",
    action: "홈으로 돌아가기",
    secondary: "이전 페이지",
    tier: "core",
    httpCode: "40x",
    cast: {
      bite: "도넛 · 푸딩 · 오니기리 · 치즈",
      glyph: "! · * · + · ~",
    },
  },
  error: {
    title: "화면을 불러오지 못했습니다",
    description: "잠시 후 다시 시도해 주세요. 문제가 이어지면 상태를 확인합니다.",
    action: "다시 시도",
    secondary: "상태 확인",
    tier: "core",
    httpCode: "50x",
    cast: {
      bite: "오니기리 · 푸딩 · 모찌 · 도넛",
      glyph: "* · ! · &",
    },
  },
  unselected: {
    title: "선택한 항목이 없습니다",
    description: "왼쪽 목록에서 항목을 고르면 여기에 내용이 보입니다.",
    action: "새 항목",
    secondary: "가져오기",
    tier: "core",
    cast: {
      bite: "치즈 · 푸딩 · 오니기리",
      glyph: "& · + · ~",
    },
  },
  welcome: {
    title: "첫 작업 공간이 준비됐습니다",
    description: "도구와 팀원을 연결하고 바로 일을 시작해 보세요.",
    action: "시작하기",
    secondary: "둘러보기",
    tier: "extended",
    cast: {
      bite: "Bite Crew 5인 전원",
      glyph: "Glyph Crew 5인 전원",
    },
  },
  done: {
    title: "모든 작업을 마쳤습니다",
    description: "지금 처리해야 할 대기 항목이 없습니다.",
    action: "새 작업 만들기",
    secondary: "기록 보기",
    tier: "extended",
    cast: {
      bite: "오니기리 · 푸딩 · 모찌 · 도넛",
      glyph: "* · + · & · ~",
    },
  },
};

export interface SceneAsset {
  readonly crew: SceneCrew;
  readonly kind: SceneKind;
  /** `packages/ui/assets/crews/` 아래 3D 투명 WebP 상대 경로 */
  readonly file: string;
  /** 번들러가 파일 단위로 가져오는 3D WebP 지정자 */
  readonly specifier: string;
  readonly cast: string;
}

/** `packages/ui/assets/crews/` 아래 3D 씬 WebP 상대 경로. */
export function scene3dRelativePath(crew: SceneCrew, kind: SceneKind): string {
  return `${crew}/3d/scenes/${kind}.webp`;
}

/** 번들러가 읽는 3D 씬 WebP 가져오기 지정자. */
export function scene3dSpecifier(crew: SceneCrew, kind: SceneKind): string {
  return `@haekii-studio/ui/assets/crews/${scene3dRelativePath(crew, kind)}`;
}

/** 2 크루 × 7 씬 = 14개 3D 투명 WebP 목록. */
export const SCENE_ASSETS: readonly SceneAsset[] = SCENE_CREWS.flatMap((crew) =>
  SCENE_KINDS.map((kind) => {
    const file = scene3dRelativePath(crew, kind);
    return {
      crew,
      kind,
      file,
      specifier: `@haekii-studio/ui/assets/crews/${file}`,
      cast: SCENE_KIND_META[kind].cast[crew],
    };
  }),
);

export const SCENE_2D_VIEWBOX = "0 0 480 320";

interface Placement {
  readonly slug: CrewMemberSlug;
  /** 128×128 멤버 중심을 놓을 씬 좌표 */
  readonly cx: number;
  readonly cy: number;
  readonly scale?: number;
  readonly rotate?: number;
}

const place = ({ slug, cx, cy, scale = 1, rotate = 0 }: Placement) => {
  const rotatePart = rotate !== 0 ? ` rotate(${rotate})` : "";
  return `<g transform="translate(${cx} ${cy})${rotatePart} scale(${scale}) translate(-64 -64)">${MEMBER_2D_INNER[slug]}</g>`;
};

const SCENE_2D_LAYOUTS: Readonly<
  Record<SceneCrew, Readonly<Record<SceneKind, readonly Placement[]>>>
> = {
  bite: {
    empty: [
      { slug: "onigiri", cx: 180, cy: 174, scale: 1.55 },
      { slug: "mochi", cx: 306, cy: 194, scale: 1.45 },
    ],
    search: [
      { slug: "cheese", cx: 120, cy: 184, scale: 1.38, rotate: -10 },
      { slug: "donut", cx: 242, cy: 146, scale: 1.48, rotate: 6 },
      { slug: "mochi", cx: 364, cy: 198, scale: 1.36, rotate: 8 },
    ],
    "not-found": [
      { slug: "pudding", cx: 238, cy: 128, scale: 1.36 },
      { slug: "donut", cx: 138, cy: 192, scale: 1.44, rotate: -14 },
      { slug: "onigiri", cx: 344, cy: 162, scale: 1.4, rotate: 7 },
      { slug: "cheese", cx: 254, cy: 222, scale: 1.15, rotate: -6 },
    ],
    error: [
      { slug: "onigiri", cx: 118, cy: 168, scale: 1.38, rotate: -6 },
      { slug: "donut", cx: 356, cy: 140, scale: 1.38, rotate: 10 },
      { slug: "pudding", cx: 228, cy: 186, scale: 1.42, rotate: -26 },
      { slug: "mochi", cx: 316, cy: 214, scale: 1.24, rotate: 4 },
    ],
    unselected: [
      { slug: "cheese", cx: 112, cy: 182, scale: 1.38 },
      { slug: "pudding", cx: 240, cy: 182, scale: 1.38 },
      { slug: "onigiri", cx: 368, cy: 182, scale: 1.38 },
    ],
    welcome: [
      { slug: "pudding", cx: 240, cy: 174, scale: 1.5 },
      { slug: "mochi", cx: 240, cy: 84, scale: 1.18 },
      { slug: "onigiri", cx: 118, cy: 190, scale: 1.38, rotate: -5 },
      { slug: "donut", cx: 362, cy: 180, scale: 1.4, rotate: 8 },
      { slug: "cheese", cx: 280, cy: 230, scale: 1.12, rotate: -4 },
    ],
    done: [
      { slug: "pudding", cx: 240, cy: 186, scale: 1.52 },
      { slug: "mochi", cx: 240, cy: 96, scale: 1.22 },
      { slug: "onigiri", cx: 112, cy: 196, scale: 1.36, rotate: -4 },
      { slug: "donut", cx: 368, cy: 196, scale: 1.38, rotate: 6 },
    ],
  },
  glyph: {
    empty: [
      { slug: "plus", cx: 174, cy: 170, scale: 1.48 },
      { slug: "tilde", cx: 318, cy: 204, scale: 1.48 },
    ],
    search: [
      { slug: "ampersand", cx: 246, cy: 132, scale: 1.44, rotate: 4 },
      { slug: "asterisk", cx: 128, cy: 182, scale: 1.38, rotate: -14 },
      { slug: "tilde", cx: 342, cy: 218, scale: 1.4, rotate: 6 },
    ],
    "not-found": [
      { slug: "plus", cx: 246, cy: 132, scale: 1.4 },
      { slug: "asterisk", cx: 132, cy: 178, scale: 1.38, rotate: -12 },
      { slug: "bang", cx: 356, cy: 158, scale: 1.62, rotate: 10 },
      { slug: "tilde", cx: 224, cy: 234, scale: 1.36, rotate: -5 },
    ],
    error: [
      { slug: "asterisk", cx: 114, cy: 176, scale: 1.36, rotate: -8 },
      { slug: "ampersand", cx: 346, cy: 200, scale: 1.42, rotate: 76 },
      { slug: "bang", cx: 234, cy: 154, scale: 1.62, rotate: 22 },
    ],
    unselected: [
      { slug: "ampersand", cx: 118, cy: 172, scale: 1.36 },
      { slug: "plus", cx: 248, cy: 176, scale: 1.34 },
      { slug: "tilde", cx: 372, cy: 202, scale: 1.3 },
    ],
    welcome: [
      { slug: "plus", cx: 130, cy: 210, scale: 1.34 },
      { slug: "asterisk", cx: 162, cy: 108, scale: 1.3, rotate: -10 },
      { slug: "ampersand", cx: 266, cy: 148, scale: 1.42 },
      { slug: "bang", cx: 374, cy: 166, scale: 1.56, rotate: -12 },
      { slug: "tilde", cx: 256, cy: 242, scale: 1.34 },
    ],
    done: [
      { slug: "plus", cx: 236, cy: 144, scale: 1.42 },
      { slug: "asterisk", cx: 128, cy: 178, scale: 1.4, rotate: -10 },
      { slug: "ampersand", cx: 344, cy: 164, scale: 1.42 },
      { slug: "tilde", cx: 236, cy: 236, scale: 1.42 },
    ],
  },
};

/** 크루와 상태에 맞는 2D 플랫 순수 SVG 문자열(`viewBox="0 0 480 320"`). */
export function renderScene2dSvg(crew: SceneCrew, kind: SceneKind): string {
  const body = SCENE_2D_LAYOUTS[crew][kind].map(place).join("");
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${SCENE_2D_VIEWBOX}" fill="none" aria-hidden="true" focusable="false">${body}</svg>`;
}

/** `<img src>`에 바로 넣을 수 있는 2D 씬 SVG data URI. */
export function scene2dDataUri(crew: SceneCrew, kind: SceneKind): string {
  return svgToDataUri(renderScene2dSvg(crew, kind));
}

export const SCENE_PIXEL_VIEWBOX = "0 0 96 64";

interface PixelPlacement {
  readonly slug: CrewMemberSlug;
  /** 32×32 멤버 원본 좌표(0, 0)를 놓을 정수 격자 위치 */
  readonly x: number;
  readonly y: number;
}

const placePixel = ({ slug, x, y }: PixelPlacement) =>
  `<g transform="translate(${x} ${y})">${MEMBER_PIXEL_INNER[slug]}</g>`;

const SCENE_PIXEL_LAYOUTS: Readonly<
  Record<SceneCrew, Readonly<Record<SceneKind, readonly PixelPlacement[]>>>
> = {
  bite: {
    empty: [
      { slug: "onigiri", x: 18, y: 16 },
      { slug: "mochi", x: 46, y: 19 },
    ],
    search: [
      { slug: "cheese", x: 4, y: 20 },
      { slug: "donut", x: 32, y: 10 },
      { slug: "mochi", x: 60, y: 21 },
    ],
    "not-found": [
      { slug: "pudding", x: 32, y: 6 },
      { slug: "donut", x: 6, y: 20 },
      { slug: "onigiri", x: 58, y: 14 },
      { slug: "cheese", x: 32, y: 30 },
    ],
    error: [
      { slug: "onigiri", x: 5, y: 16 },
      { slug: "donut", x: 59, y: 10 },
      { slug: "pudding", x: 31, y: 18 },
      { slug: "mochi", x: 52, y: 29 },
    ],
    unselected: [
      { slug: "cheese", x: 3, y: 17 },
      { slug: "pudding", x: 32, y: 16 },
      { slug: "onigiri", x: 61, y: 16 },
    ],
    welcome: [
      { slug: "pudding", x: 32, y: 25 },
      { slug: "mochi", x: 32, y: 1 },
      { slug: "onigiri", x: 2, y: 22 },
      { slug: "donut", x: 62, y: 19 },
      { slug: "cheese", x: 45, y: 31 },
    ],
    done: [
      { slug: "pudding", x: 32, y: 25 },
      { slug: "mochi", x: 32, y: 1 },
      { slug: "onigiri", x: 4, y: 22 },
      { slug: "donut", x: 60, y: 22 },
    ],
  },
  glyph: {
    empty: [
      { slug: "plus", x: 18, y: 16 },
      { slug: "tilde", x: 46, y: 18 },
    ],
    search: [
      { slug: "ampersand", x: 32, y: 7 },
      { slug: "asterisk", x: 5, y: 20 },
      { slug: "tilde", x: 58, y: 22 },
    ],
    "not-found": [
      { slug: "plus", x: 32, y: 7 },
      { slug: "asterisk", x: 4, y: 18 },
      { slug: "bang", x: 60, y: 14 },
      { slug: "tilde", x: 32, y: 30 },
    ],
    error: [
      { slug: "asterisk", x: 5, y: 18 },
      { slug: "ampersand", x: 58, y: 19 },
      { slug: "bang", x: 32, y: 11 },
    ],
    unselected: [
      { slug: "ampersand", x: 5, y: 16 },
      { slug: "plus", x: 32, y: 16 },
      { slug: "tilde", x: 59, y: 18 },
    ],
    welcome: [
      { slug: "plus", x: 4, y: 25 },
      { slug: "asterisk", x: 12, y: 3 },
      { slug: "ampersand", x: 34, y: 12 },
      { slug: "bang", x: 62, y: 13 },
      { slug: "tilde", x: 33, y: 30 },
    ],
    done: [
      { slug: "plus", x: 32, y: 9 },
      { slug: "asterisk", x: 6, y: 20 },
      { slug: "ampersand", x: 58, y: 16 },
      { slug: "tilde", x: 32, y: 30 },
    ],
  },
};

/** 크루와 상태에 맞는 정수 격자 픽셀 순수 SVG 문자열(`viewBox="0 0 96 64"`). */
export function renderScenePixelSvg(crew: SceneCrew, kind: SceneKind): string {
  const body = SCENE_PIXEL_LAYOUTS[crew][kind].map(placePixel).join("");
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${SCENE_PIXEL_VIEWBOX}" shape-rendering="crispEdges" fill="none" aria-hidden="true" focusable="false">${body}</svg>`;
}

/** `<img src>`에 바로 넣을 수 있는 픽셀 씬 SVG data URI. */
export function scenePixelDataUri(crew: SceneCrew, kind: SceneKind): string {
  return svgToDataUri(renderScenePixelSvg(crew, kind));
}

export { CREW_META };
