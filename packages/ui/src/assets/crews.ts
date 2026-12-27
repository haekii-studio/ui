/**
 * Bite Crew · Glyph Crew 공통 메타데이터와 순수 2D 플랫 SVG 조각.
 *
 * 크루당 최대 5인 고정 로스터를 유지한다.
 * 2D 아트는 그림자·그라데이션·카드 프레임·순흑(#000000)을 쓰지 않으며(밝은 배경 구분이 필요한 onigiri만 최소 웜-스톤 윤곽 예외),
 * 점 눈은 #181726(다크 차콜 bang '!'만 #FAF9FC)을 사용한다.
 */

export const CREW_IDS = ["bite", "glyph"] as const;
export type CrewId = (typeof CREW_IDS)[number];

export const CREW_ART_STYLES = ["3d", "2d", "pixel"] as const;
export type CrewArtStyle = (typeof CREW_ART_STYLES)[number];

export interface CrewArtStyleMeta {
  readonly name: string;
  readonly shortName: string;
  readonly description: string;
  readonly available: boolean;
  readonly pixelated: boolean;
}

export const CREW_ART_STYLE_META: Readonly<Record<CrewArtStyle, CrewArtStyleMeta>> = {
  "3d": {
    name: "3D 매트",
    shortName: "3D",
    description: "무광 실리콘·세라믹 질감의 투명 배경 WebP 디오라마",
    available: true,
    pixelated: false,
  },
  "2d": {
    name: "2D 플랫 (SVG)",
    shortName: "2D",
    description: "그림자와 외곽선 없는 경량 순수 SVG 벡터 그래픽",
    available: true,
    pixelated: false,
  },
  pixel: {
    name: "픽셀 (준비 중)",
    shortName: "픽셀",
    description: "추후 확장 슬롯으로 예약됨. 최근접 보간(pixelated)을 지원합니다.",
    available: false,
    pixelated: true,
  },
};

export interface CrewMeta {
  readonly id: CrewId;
  readonly name: string;
  readonly label: string;
  readonly summary: string;
  readonly description: string;
}

export const CREW_META: Readonly<Record<CrewId, CrewMeta>> = {
  bite: {
    id: "bite",
    name: "Bite Crew",
    label: "바이트 크루",
    summary: "한입 간식 5인조",
    description:
      "무채색 Neutral UI 위에 따뜻한 매트 파스텔 온기를 더하는 도넛·치즈·오니기리·푸딩·모찌 5인 세트입니다.",
  },
  glyph: {
    id: "glyph",
    name: "Glyph Crew",
    label: "글리프 크루",
    summary: "타이포 기호 5인조",
    description:
      "개발·문서·데이터 제품 맥락에 어울리는 별표·앰퍼샌드·플러스·물결·느낌표 5인 기호 세트입니다.",
  },
};

export const BITE_MEMBER_SLUGS = ["donut", "cheese", "onigiri", "pudding", "mochi"] as const;
export type BiteMemberSlug = (typeof BITE_MEMBER_SLUGS)[number];

export const GLYPH_MEMBER_SLUGS = ["asterisk", "ampersand", "plus", "tilde", "bang"] as const;
export type GlyphMemberSlug = (typeof GLYPH_MEMBER_SLUGS)[number];

export type CrewMemberSlug = BiteMemberSlug | GlyphMemberSlug;

export interface CrewMember {
  readonly crew: CrewId;
  readonly slug: CrewMemberSlug;
  readonly name: string;
  readonly label: string;
  readonly glyph?: string;
  readonly primaryColor: string;
  readonly secondaryColor?: string;
  readonly eyeColor: string;
  readonly role: string;
}

const EYE_DARK = "#181726";
const EYE_LIGHT = "#FAF9FC";

export const BITE_CREW_MEMBERS: readonly CrewMember[] = [
  {
    crew: "bite",
    slug: "donut",
    name: "도넛",
    label: "Donut",
    primaryColor: "#7B6DF0",
    secondaryColor: "#E6C093",
    eyeColor: EYE_DARK,
    role: "투톤 보라 시럽 도우",
  },
  {
    crew: "bite",
    slug: "cheese",
    name: "치즈",
    label: "Cheese",
    primaryColor: "#F6D87B",
    secondaryColor: "#E7C257",
    eyeColor: EYE_DARK,
    role: "둥근 구멍 삼각 웨지",
  },
  {
    crew: "bite",
    slug: "onigiri",
    name: "오니기리",
    label: "Onigiri",
    primaryColor: "#F0ECE3",
    secondaryColor: "#323042",
    eyeColor: EYE_DARK,
    role: "매트 네모 김 삼각김밥",
  },
  {
    crew: "bite",
    slug: "pudding",
    name: "푸딩",
    label: "Pudding",
    primaryColor: "#F6D87B",
    secondaryColor: "#C87D55",
    eyeColor: EYE_DARK,
    role: "캐러멜 덮개 돔",
  },
  {
    crew: "bite",
    slug: "mochi",
    name: "모찌",
    label: "Mochi",
    primaryColor: "#9BB598",
    eyeColor: EYE_DARK,
    role: "단일 세이지 그린 1알",
  },
];

export const GLYPH_CREW_MEMBERS: readonly CrewMember[] = [
  {
    crew: "glyph",
    slug: "asterisk",
    name: "별표",
    label: "Asterisk",
    glyph: "*",
    primaryColor: "#7B6DF0",
    eyeColor: EYE_DARK,
    role: "6각 둥근 별표",
  },
  {
    crew: "glyph",
    slug: "ampersand",
    name: "앰퍼샌드",
    label: "Ampersand",
    glyph: "&",
    primaryColor: "#E59A73",
    eyeColor: EYE_DARK,
    role: "연결과 협업의 기호",
  },
  {
    crew: "glyph",
    slug: "plus",
    name: "플러스",
    label: "Plus",
    glyph: "+",
    primaryColor: "#6DD5C5",
    eyeColor: EYE_DARK,
    role: "추가와 시작의 기호",
  },
  {
    crew: "glyph",
    slug: "tilde",
    name: "물결",
    label: "Tilde",
    glyph: "~",
    primaryColor: "#F6D87B",
    eyeColor: EYE_DARK,
    role: "유연한 흐름과 여유",
  },
  {
    crew: "glyph",
    slug: "bang",
    name: "느낌표",
    label: "Bang",
    glyph: "!",
    primaryColor: "#3B3950",
    eyeColor: EYE_LIGHT,
    role: "40x·50x 오류 안내 주역",
  },
];

export const CREW_MEMBERS: Readonly<Record<CrewId, readonly CrewMember[]>> = {
  bite: BITE_CREW_MEMBERS,
  glyph: GLYPH_CREW_MEMBERS,
};

export const ALL_CREW_MEMBERS: readonly CrewMember[] = [
  ...BITE_CREW_MEMBERS,
  ...GLYPH_CREW_MEMBERS,
];

/** 문자열을 항상 같은 32비트 양수로 바꾸는 해시(FNV-1a). */
export { fnv1a as hashSeed } from "./hash.js";

/**
 * 2D 플랫 순수 SVG 멤버 조각(128×128 기준, 중앙 55~62% 안전 여백).
 * 아바타(1:1 단독)와 씬(480×320 다중 배치)이 같은 벡터 원천을 공유한다.
 * 그림자·그라데이션·외곽선·순흑(#000000)은 절대 쓰지 않는다.
 */
export const MEMBER_2D_INNER: Readonly<Record<CrewMemberSlug, string>> = {
  // 투톤 비스킷(#E6C093) + 물결 보라 시럽(#7B6DF0), fill-rule="evenodd" 투명 구멍
  donut:
    `<path d="M64 26A38 38 0 1 0 64 102A38 38 0 1 0 64 26ZM64 51A13 13 0 1 1 64 77A13 13 0 1 1 64 51Z" fill="#E6C093" fill-rule="evenodd"/>` +
    `<path d="M26.5 63.5A38 38 0 0 1 101.5 63.5C101 70 94.5 72.5 90.5 68.5C87 65 82.5 66 79 68.5L76.6 64A13 13 0 1 0 51.4 64L49 68.5C45.5 66 41 65 37.5 68.5C33.5 72.5 27 70 26.5 63.5Z" fill="#7B6DF0"/>` +
    `<circle cx="52.5" cy="41.5" r="3" fill="${EYE_DARK}"/>` +
    `<circle cx="75.5" cy="41.5" r="3" fill="${EYE_DARK}"/>`,

  // 둥근 삼각 치즈 웨지(#F6D87B) + 단순 구멍 2개
  cheese:
    `<path d="M58 29Q64 21 70 29L100 84Q104 92 95 94Q64 98 33 94Q24 92 28 84Z" fill="#F6D87B"/>` +
    `<circle cx="44" cy="74" r="6.5" fill="#E7C257"/>` +
    `<circle cx="80" cy="80" r="5.5" fill="#E7C257"/>` +
    `<circle cx="55.5" cy="59" r="3" fill="${EYE_DARK}"/>` +
    `<circle cx="72.5" cy="59" r="3" fill="${EYE_DARK}"/>`,

  // 매트 크림-아이보리 삼각김밥(#F0ECE3) + 차콜-슬레이트 네모 김(#323042)
  onigiri:
    `<path d="M56 30Q64 21 72 30L98 76Q104 89 90 93Q64 97 38 93Q24 89 30 76Z" fill="#F0ECE3" stroke="#D4CBB8" stroke-width="3" stroke-linejoin="round" paint-order="stroke"/>` +
    `<rect x="46" y="68" width="36" height="27" rx="5" fill="#323042"/>` +
    `<circle cx="53.5" cy="56" r="3" fill="${EYE_DARK}"/>` +
    `<circle cx="74.5" cy="56" r="3" fill="${EYE_DARK}"/>`,

  // 사다리꼴 커스터드 돔(#F6D87B) + 테라코타 캐러멜 덮개(#C87D55)
  pudding:
    `<path d="M40 38C40 33 44 31 50 31H78C84 31 88 33 88 38L97 86Q98 94 89 94H39Q30 94 31 86Z" fill="#F6D87B"/>` +
    `<path d="M39 39C39 31 45 28 64 28C83 28 89 31 89 39C89 43 85 45 81 45C77 45 74 43 70 43C66 43 62 45 58 45C54 45 51 43 47 43C43 43 39 43 39 39Z" fill="#C87D55"/>` +
    `<circle cx="53.5" cy="64" r="3" fill="${EYE_DARK}"/>` +
    `<circle cx="74.5" cy="64" r="3" fill="${EYE_DARK}"/>`,

  // 단일 모찌 1알(#9BB598)
  mochi:
    `<path d="M64 36C85 36 98 48 98 67C98 83 84 91 64 91C44 91 30 83 30 67C30 48 43 36 64 36Z" fill="#9BB598"/>` +
    `<circle cx="53" cy="63" r="3" fill="${EYE_DARK}"/>` +
    `<circle cx="75" cy="63" r="3" fill="${EYE_DARK}"/>`,

  // 6각 둥근 별표('*') (#7B6DF0)
  asterisk:
    `<g fill="#7B6DF0">` +
    `<rect x="53" y="25" width="22" height="78" rx="11"/>` +
    `<rect x="53" y="25" width="22" height="78" rx="11" transform="rotate(60 64 64)"/>` +
    `<rect x="53" y="25" width="22" height="78" rx="11" transform="rotate(120 64 64)"/>` +
    `</g>` +
    `<circle cx="55.5" cy="64" r="3" fill="${EYE_DARK}"/>` +
    `<circle cx="72.5" cy="64" r="3" fill="${EYE_DARK}"/>`,

  // 굵고 둥근 앰퍼샌드('&') (#E59A73), 투명 내부 고리 2개
  ampersand:
    `<path d="M89.5 89.2C84.2 84.3 79.1 78.6 74.7 73.2C79.4 67.2 83 60 85 52.8C86.2 48.2 82.8 43.8 78.1 43.8C74.6 43.8 71.7 46 70.6 49.4C69.4 53.2 67.3 57.3 64.5 60.8C60.9 56.2 58 51.6 56.4 47.7C54.9 44 56.9 39.2 61.3 39.2C64.2 39.2 66.2 40.9 66.7 43.3C67.4 46.6 70.8 48.6 74.2 47.6C78.3 46.4 80.5 42.2 79.3 38.1C76.7 29.7 69.2 25 60.2 25C47.7 25 38.8 33.4 39.1 45.2C39.2 50.6 41.3 55.8 44.5 60.9C35.7 65.8 30 73.6 30 82.5C30 94.9 40.7 103 54.4 103C62.5 103 69.9 99.6 75.7 94.2C77.5 96.2 79.3 98.1 81 99.7C84.1 102.7 89.1 102.6 92 99.4C94.9 96.2 92.9 92.3 89.5 89.2ZM55 88.2C49.6 88.2 46 84.9 46 80.5C46 76.6 48.7 73 53.1 70.7C56.4 75.1 60.5 79.8 64.9 84.1C62 86.7 58.6 88.2 55 88.2Z" fill="#E59A73"/>` +
    `<circle cx="51" cy="63" r="2.7" fill="${EYE_DARK}"/>` +
    `<circle cx="64" cy="63" r="2.7" fill="${EYE_DARK}"/>`,

  // 굵고 둥근 플러스('+') (#6DD5C5)
  plus:
    `<g fill="#6DD5C5">` +
    `<rect x="50" y="25" width="28" height="78" rx="12"/>` +
    `<rect x="25" y="50" width="78" height="28" rx="12"/>` +
    `</g>` +
    `<circle cx="55.5" cy="64" r="3" fill="${EYE_DARK}"/>` +
    `<circle cx="72.5" cy="64" r="3" fill="${EYE_DARK}"/>`,

  // 굵고 둥근 물결('~') (#F6D87B)
  tilde:
    `<path d="M27 72C34 51 50 51 64 64C78 77 94 77 101 56" fill="none" stroke="#F6D87B" stroke-width="22" stroke-linecap="round"/>` +
    `<circle cx="55.5" cy="62" r="3" fill="${EYE_DARK}"/>` +
    `<circle cx="72.5" cy="66" r="3" fill="${EYE_DARK}"/>`,

  // 차콜-슬레이트 느낌표('!') (#3B3950) + 오프화이트 점 눈(#FAF9FC)
  bang:
    `<rect x="51" y="24" width="26" height="53" rx="13" fill="#3B3950"/>` +
    `<circle cx="64" cy="94" r="11" fill="#3B3950"/>` +
    `<circle cx="57.5" cy="49" r="3" fill="${EYE_LIGHT}"/>` +
    `<circle cx="70.5" cy="49" r="3" fill="${EYE_LIGHT}"/>`,
};

/** 2D SVG 문자열을 data URI로 감싼다. */
export function svgToDataUri(svg: string): string {
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}
