/**
 * 기본 아바타 프리셋 (`@haekii-studio/ui/assets/avatars`).
 *
 * Bite Crew 5인(`donut` · `cheese` · `onigiri` · `pudding` · `mochi`)과
 * Glyph Crew 5인(`asterisk` · `ampersand` · `plus` · `tilde` · `bang`)을 제공한다.
 * 2D는 외부 요청 없는 경량 순수 SVG(viewBox="0 0 128 128", 중앙 55~62% 안전 여백),
 * 픽셀은 32×32 도트 매트릭스 순수 SVG(viewBox="0 0 32 32", crispEdges),
 * 3D는 투명 배경 WebP(`@haekii-studio/ui/assets/crews/<crew>/3d/avatars/<slug>.webp`)다.
 */
import {
  ALL_CREW_MEMBERS,
  BITE_CREW_MEMBERS,
  CREW_ART_STYLES,
  CREW_IDS,
  CREW_MEMBERS,
  CREW_PIXEL_GRID_SIZE,
  GLYPH_CREW_MEMBERS,
  hashSeed,
  MEMBER_2D_INNER,
  MEMBER_PIXEL_INNER,
  svgToDataUri,
  type BiteMemberSlug,
  type CrewArtStyle,
  type CrewId,
  type CrewMember,
  type CrewMemberSlug,
  type GlyphMemberSlug,
} from "./crews.js";

export const AVATAR_CREWS = CREW_IDS;
export type AvatarCrew = CrewId;

export const AVATAR_ART_STYLES = CREW_ART_STYLES;
export type AvatarArtStyle = CrewArtStyle;

export const AVATAR_VIEWBOX = "0 0 128 128";
export const AVATAR_PIXEL_VIEWBOX = `0 0 ${CREW_PIXEL_GRID_SIZE} ${CREW_PIXEL_GRID_SIZE}`;

export interface AvatarPreset {
  readonly id: string;
  readonly crew: AvatarCrew;
  readonly slug: CrewMemberSlug;
  readonly name: string;
  readonly label: string;
  readonly glyph?: string;
  readonly index: number;
  readonly primaryColor: string;
  readonly secondaryColor?: string;
  readonly eyeColor: string;
  readonly role: string;
  /** `packages/ui/assets/crews/` 아래 3D 투명 WebP 상대 경로 */
  readonly webpFile: string;
  /** 번들러가 파일 단위로 가져오는 3D WebP 지정자 */
  readonly webpSpecifier: string;
}

/** `packages/ui/assets/crews/` 아래 3D 아바타 WebP 상대 경로. */
export function avatar3dRelativePath(crew: AvatarCrew, slug: CrewMemberSlug): string {
  return `${crew}/3d/avatars/${slug}.webp`;
}

/** 번들러가 읽는 3D 아바타 WebP 가져오기 지정자. */
export function avatar3dSpecifier(crew: AvatarCrew, slug: CrewMemberSlug): string {
  return `@haekii-studio/ui/assets/crews/${avatar3dRelativePath(crew, slug)}`;
}

function toPreset(member: CrewMember, index: number): AvatarPreset {
  const webpFile = avatar3dRelativePath(member.crew, member.slug);
  return {
    id: `${member.crew}-${member.slug}`,
    crew: member.crew,
    slug: member.slug,
    name: member.name,
    label: member.label,
    ...(member.glyph ? { glyph: member.glyph } : {}),
    index,
    primaryColor: member.primaryColor,
    ...(member.secondaryColor ? { secondaryColor: member.secondaryColor } : {}),
    eyeColor: member.eyeColor,
    role: member.role,
    webpFile,
    webpSpecifier: `@haekii-studio/ui/assets/crews/${webpFile}`,
  };
}

export const BITE_AVATARS: readonly AvatarPreset[] = BITE_CREW_MEMBERS.map(toPreset);
export const GLYPH_AVATARS: readonly AvatarPreset[] = GLYPH_CREW_MEMBERS.map(toPreset);

const PRESETS: Readonly<Record<AvatarCrew, readonly AvatarPreset[]>> = {
  bite: BITE_AVATARS,
  glyph: GLYPH_AVATARS,
};

const wrap = (index: number, length: number) => ((index % length) + length) % length;

/** 크루별(생략 시 전체 10종) 아바타 프리셋 목록. */
export function listAvatarPresets(crew?: AvatarCrew): readonly AvatarPreset[] {
  if (!crew) return [...BITE_AVATARS, ...GLYPH_AVATARS];
  return PRESETS[crew];
}

export interface AvatarSvgOptions {
  /** 선택형 배경색. 생략하거나 비우면 투명 배경을 유지한다. */
  readonly bg?: string;
  /** 벡터 스타일. 생략하면 2D 플랫("2d")으로 그린다. */
  readonly style?: "2d" | "pixel";
}

function backgroundRect(size: number, bg?: string): string {
  const trimmed = bg?.trim();
  if (!trimmed || /["'<>]/.test(trimmed)) return "";
  return `<rect width="${size}" height="${size}" fill="${trimmed}"/>`;
}

/** 멤버 슬러그나 순서로 2D 플랫 또는 픽셀 순수 SVG 문자열을 만든다. */
export function renderAvatarPresetSvg(
  crew: AvatarCrew,
  memberOrIndex: CrewMemberSlug | number,
  options?: AvatarSvgOptions,
): string {
  const list = PRESETS[crew];
  const preset =
    typeof memberOrIndex === "number"
      ? list[wrap(memberOrIndex, list.length)]
      : (list.find((item) => item.slug === memberOrIndex) ?? list[0]);
  if (options?.style === "pixel") {
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${AVATAR_PIXEL_VIEWBOX}" shape-rendering="crispEdges">${backgroundRect(CREW_PIXEL_GRID_SIZE, options.bg)}${MEMBER_PIXEL_INNER[preset.slug]}</svg>`;
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${AVATAR_VIEWBOX}">${backgroundRect(128, options?.bg)}${MEMBER_2D_INNER[preset.slug]}</svg>`;
}

/** 멤버 슬러그나 순서로 32×32 픽셀 순수 SVG 문자열을 만든다. */
export function renderAvatarPixelSvg(
  crew: AvatarCrew,
  memberOrIndex: CrewMemberSlug | number,
  options?: Omit<AvatarSvgOptions, "style">,
): string {
  return renderAvatarPresetSvg(crew, memberOrIndex, { ...options, style: "pixel" });
}

/** 시드 문자열(사용자 ID·이메일 등)로 결정적 아바타를 고른다. 기본 크루는 `bite`다. */
export function pickAvatar(
  seed: string,
  crew: AvatarCrew = "bite",
  options?: AvatarSvgOptions,
): AvatarPreset & { readonly svg: string; readonly dataUri: string } {
  const list = PRESETS[crew];
  const index = hashSeed(seed) % list.length;
  const preset = list[index];
  const svg = renderAvatarPresetSvg(crew, index, options);
  return {
    ...preset,
    svg,
    dataUri: svgToDataUri(svg),
  };
}

/** `<img src>`에 바로 넣을 수 있는 2D 또는 픽셀 SVG data URI. */
export function avatarPresetDataUri(
  options: {
    crew?: AvatarCrew;
    seed?: string;
    member?: CrewMemberSlug;
    index?: number;
    bg?: string;
    style?: "2d" | "pixel";
  } = {},
): string {
  const crew = options.crew ?? "bite";
  const svgOptions: AvatarSvgOptions | undefined =
    options.bg !== undefined || options.style !== undefined
      ? {
          ...(options.bg !== undefined ? { bg: options.bg } : {}),
          ...(options.style !== undefined ? { style: options.style } : {}),
        }
      : undefined;
  if (typeof options.member === "string") {
    return svgToDataUri(renderAvatarPresetSvg(crew, options.member, svgOptions));
  }
  if (typeof options.index === "number") {
    return svgToDataUri(renderAvatarPresetSvg(crew, options.index, svgOptions));
  }
  const seed = options.seed?.trim();
  if (seed) return pickAvatar(seed, crew, svgOptions).dataUri;
  return svgToDataUri(renderAvatarPresetSvg(crew, 0, svgOptions));
}

/** `<img src>`에 바로 넣을 수 있는 32×32 픽셀 SVG data URI. */
export function avatarPixelDataUri(
  options: {
    crew?: AvatarCrew;
    seed?: string;
    member?: CrewMemberSlug;
    index?: number;
    bg?: string;
  } = {},
): string {
  return avatarPresetDataUri({ ...options, style: "pixel" });
}

export {
  ALL_CREW_MEMBERS,
  CREW_MEMBERS,
  hashSeed,
  type BiteMemberSlug,
  type CrewMember,
  type CrewMemberSlug,
  type GlyphMemberSlug,
};
