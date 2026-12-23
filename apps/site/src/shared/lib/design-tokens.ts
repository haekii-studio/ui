// 디자인 시스템 원본 CSS를 빌드 때 읽어 토큰 목록을 만든다. 문서가 테마 이름이나 값을 옮겨 적지 않게 하려는 것이다.
import scaleCss from "@hkui-styles-src/tokens/scale.css?raw";
import paletteCss from "@hkui-styles-src/tokens/palette.css?raw";
import systemCss from "@hkui-styles-src/tokens/system.css?raw";

const themeFiles = import.meta.glob<string>("@hkui-styles-src/themes/*.css", {
  query: "?raw",
  import: "default",
  eager: true,
});

export interface ThemeSource {
  /** 파일 이름에서 뗀 테마 값(data-hkui-theme). */
  value: string;
  /** 테마 설정값 이름(예: brand-hue, radius) → 값. */
  settings: Map<string, string>;
}

export interface PaletteFamily {
  /** 칸 이름 앞부분(neutral·brand 등). */
  family: string;
  /** 칸 이름 뒤 밝기 숫자를 큰 것부터. */
  steps: string[];
}

export interface SystemToken {
  /** --hkui-sys- 뒤 이름(예: color-brand-fill-loud, radius-m). */
  name: string;
  /** 바로 위 주석. 같은 주석 아래 토큰을 한 묶음으로 본다. */
  group: string;
  /** 선언 값을 한 줄로 모은 것. */
  value: string;
}

export interface SystemColor {
  name: string;
  group: string;
  light: string;
  dark: string;
}

export interface ScaleStep {
  /** data-hkui-scale 값. */
  attribute: string;
  /** --hkui-sys-scale 값. */
  factor: string;
}

const SETTING = /--hkui-thm-([\w-]+):\s*([^;]+);/g;
const COMMENT_OR_SYSTEM = /\/\*([\s\S]*?)\*\/|--hkui-sys-([\w-]+):\s*([^;]+);/g;

const oneLine = (text: string) => text.replace(/\s*\n\s*\*?\s*/g, " ").trim();

/** 테마 파일마다 적은 설정값. 기본 테마(neutral)를 맨 앞에 두고, 나머지는 파일 이름 순서대로. */
export const THEMES: ThemeSource[] = Object.entries(themeFiles)
  .map(([path, css]) => ({
    value: path
      .split("/")
      .pop()!
      .replace(/\.css$/, ""),
    settings: new Map([...css.matchAll(SETTING)].map((m) => [m[1], oneLine(m[2])])),
  }))
  .sort(
    (a, b) =>
      Number(b.value === "neutral") - Number(a.value === "neutral") ||
      a.value.localeCompare(b.value),
  );

/** 테마 설정값 이름. 처음 나온 순서를 지킨다. */
export const SETTING_NAMES: string[] = [
  ...new Set(THEMES.flatMap((theme) => [...theme.settings.keys()])),
];

/** 팔레트 색 계단 묶음. palette.css가 계산하는 칸 이름(neutral-99 등)에서 읽는다. */
export const PALETTE_FAMILIES: PaletteFamily[] = (() => {
  const families = new Map<string, string[]>();
  for (const m of paletteCss.matchAll(/--hkui-pal-([a-z]+)-(\d+):/g)) {
    if (!families.has(m[1])) families.set(m[1], []);
    families.get(m[1])!.push(m[2]);
  }
  return [...families].map(([family, steps]) => ({ family, steps }));
})();

/** system.css의 모든 토큰. 선언 순서와 위 주석(묶음 이름)을 그대로 따른다. */
export const SYSTEM_TOKENS: SystemToken[] = (() => {
  const result: SystemToken[] = [];
  let group = "";
  for (const m of systemCss.matchAll(COMMENT_OR_SYSTEM)) {
    if (m[1] !== undefined) group = oneLine(m[1]);
    else result.push({ name: m[2], group, value: oneLine(m[3]) });
  }
  return result;
})();

/**
 * 색 토큰의 쓰는 곳. system.css 머리말 "쓰는 곳" 묶음의 "이름  설명" 줄을 읽는다.
 * 변형 칸(fill-loud 등)은 변형 이름 없이 적혀 있다.
 */
export const SYSTEM_USAGE: ReadonlyMap<string, string> = (() => {
  const block =
    systemCss.replace(/\r\n/g, "\n").match(/\* 쓰는 곳[^\n]*\n([\s\S]*?)\n \*\n/)?.[1] ?? "";
  return new Map(
    [...block.matchAll(/^\s*\*\s+([\w-]+)\s{2,}(.+)$/gm)].map((m) => [m[1], m[2].trim()]),
  );
})();

/**
 * light-dark() 한쪽 값을 "neutral-15", "neutral-15 18%"처럼 줄여 쓴다.
 * 섞는 양이 그림자 진하기에 비례하면 "neutral-15 × 그림자 진하기 0.16"으로 쓴다.
 */
function describe(side: string) {
  const ref = side.match(/--hkui-pal-([\w-]+)\)(?:\s+(\d+%))?/);
  if (!ref) return side.trim();
  const shadow = side.match(/--hkui-thm-shadow-strength\)\s*\*\s*([\d.]+)/);
  if (shadow) return `${ref[1]} × 그림자 진하기 ${shadow[1]}`;
  return ref[2] ? `${ref[1]} ${ref[2]}` : ref[1];
}

/** light-dark( a , b ) 의 두 인자를 괄호 깊이를 따져 나눈다. */
function splitLightDark(value: string): [string, string] | null {
  const start = value.indexOf("light-dark(");
  if (start < 0) return null;
  const body = value.slice(start + "light-dark(".length);
  let depth = 0;
  let comma = -1;
  for (let i = 0; i < body.length; i++) {
    const c = body[i];
    if (c === "(") depth++;
    else if (c === ")") {
      if (depth === 0) return comma < 0 ? null : [body.slice(0, comma), body.slice(comma + 1, i)];
      depth--;
    } else if (c === "," && depth === 0) comma = i;
  }
  return null;
}

/** 시스템 색 토큰(light-dark로 라이트·다크 값을 함께 적은 것). */
export const SYSTEM_COLORS: SystemColor[] = SYSTEM_TOKENS.flatMap((token) => {
  if (!token.name.startsWith("color-")) return [];
  const sides = splitLightDark(token.value);
  if (!sides) return [];
  // 강한 선은 진한 선 색을 테마의 테두리 진하기만큼 연한 선에 섞는다(color-mix). 섞는다는 표시를 붙인다.
  const mix = token.value.includes("border-strength") ? " × 테두리 진하기" : "";
  return [
    {
      name: token.name.slice("color-".length),
      group: token.group,
      light: describe(sides[0]) + mix,
      dark: describe(sides[1]) + mix,
    },
  ];
});

/** 배율 단계. scale.css의 속성 선택자 순서대로. */
export const SCALE_STEPS: ScaleStep[] = [
  ...scaleCss.matchAll(/\[data-hkui-scale="([^"]+)"\]\s*\{\s*--hkui-sys-scale:\s*([^;]+);/g),
].map((m) => ({ attribute: m[1], factor: m[2].trim() }));

/** 입력 방식 속성(data-hkui-pointer) 값마다 조작 요소 크기에 곱하는 배수. scale.css의 속성 선택자에서 읽는다. */
export const POINTER_FACTORS: ReadonlyMap<string, string> = new Map(
  [
    ...scaleCss.matchAll(
      /\[data-hkui-pointer="([^"]+)"\]\s*\{\s*--hkui-sys-scale-pointer:\s*([^;]+);/g,
    ),
  ].map((m) => [m[1], m[2].trim()]),
);

/** 토큰 값이 읽는 테마 설정값·팔레트 칸 이름을 뽑는다(예: var(--hkui-thm-radius) → radius). */
export const refsIn = (value: string) =>
  [...value.matchAll(/--hkui-(?:thm|pal)-([\w-]+)/g)].map((m) => m[1]);
