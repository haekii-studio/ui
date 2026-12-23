// 커스터마이징 작업대의 상태와 계산. 고른 값을 테마 설정값(--hkui-thm-*)으로 바꾸고, 그 값으로 테마 CSS를 쓴다.
// 색 계단은 디자인 시스템의 팔레트 규칙이 계산하므로 여기서는 설정값만 만든다.
// 화면(DOM)은 모르고 값만 다룬다. 작업대 스크립트가 미리보기 영역에 설정값을 덮고 주소·저장소에 상태를 남긴다.
// 조합은 늘 기본 제공 테마 하나(base)에서 시작하고, 그 테마의 설정값과 다른 값만 바꾼 값으로 본다.

/** 테마 설정값(--hkui-thm- 뒤 이름 → 값). */
export type ThemeSettings = Record<string, string>;
/** 기본 제공 테마 이름(data-hkui-theme) → 그 테마 파일의 설정값. */
export type Presets = Record<string, ThemeSettings>;

/** 기본 테마 이름. 주소에 시작 테마가 없거나 모르는 이름이면 이 테마에서 시작한다. */
export const DEFAULT_THEME = "neutral";

// 기본 제공 테마의 화면 이름. 없으면 테마 이름을 그대로 보인다.
const PRESET_LABELS: Record<string, string> = {
  neutral: "기본",
};
export const presetLabel = (theme: string) => PRESET_LABELS[theme] ?? theme;

/**
 * 조작 하나가 그대로 테마 설정값 하나가 되는 것. 작업대 조작의 name이 키와 같다.
 * value가 기본 테마 값과 같으면 덮지 않는다. unit은 조작 값 뒤에 붙여 설정값을 만든다(막대 35 → 35%).
 * toggle은 스위치로 고르는 두 값(켬·끔)이다.
 */
interface PlainSetting {
  setting: string;
  query: string;
  default: string;
  unit?: string;
  toggle?: { on: string; off: string };
}

const PLAIN_SETTINGS = {
  radiusBox: { setting: "radius-box", query: "rb", default: "0.75rem" },
  radiusField: { setting: "radius-field", query: "rf", default: "0.5rem" },
  radiusSelector: { setting: "radius-selector", query: "rs", default: "0.375rem" },
  cornerBox: { setting: "corner-box", query: "cb", default: "round" },
  cornerField: { setting: "corner-field", query: "cf", default: "round" },
  cornerSelector: { setting: "corner-selector", query: "cs2", default: "round" },
  depth: { setting: "depth", query: "d", default: "raised", toggle: { on: "raised", off: "flat" } },
  noise: { setting: "noise", query: "nz", default: "off", toggle: { on: "on", off: "off" } },
  material: { setting: "material", query: "mt", default: "solid" },
  lineStrength: { setting: "border-strength", query: "ls", default: "0", unit: "%" },
  shadowStrength: { setting: "shadow-strength", query: "sh", default: "32", unit: "%" },
  sizeField: { setting: "scale-field", query: "sf", default: "1" },
  sizeSelector: { setting: "scale-selector", query: "ss", default: "1" },
  density: { setting: "scale-space", query: "dn", default: "1" },
  borderWidth: { setting: "border-width", query: "bw", default: "1", unit: "px" },
} satisfies Record<string, PlainSetting>;

export type PlainKey = keyof typeof PLAIN_SETTINGS;

// 재질 값 목록. 주소에 잘못된 값이 들어 와도 기본값으로 되돌린다.
const MATERIALS = new Set(["solid", "frost", "glass"]);

/** 스위치로 고르는 설정이면 켬·끔 값을, 아니면 undefined를 준다. */
export const toggleOf = (key: PlainKey): PlainSetting["toggle"] =>
  (PLAIN_SETTINGS[key] as PlainSetting).toggle;
export const PLAIN_KEYS = Object.keys(PLAIN_SETTINGS) as PlainKey[];

export interface BuilderState {
  /** 시작한 기본 제공 테마 이름. 색을 직접 고르지 않으면 이 테마의 색을 쓴다. */
  base: string;
  /** system · light · dark */
  scheme: string;
  /** 브랜드 색상 각도(0~360). null이면 시작 테마의 브랜드 색을 쓴다. */
  brandHue: number | null;
  /** 브랜드 진하기(oklch 채도 최댓값). */
  brandChroma: number;
  /** 중립 색 기울기(-1 차가움 ~ 1 따뜻함). null이면 시작 테마의 중립 색을 쓴다. */
  neutral: number | null;
  /** 모양·효과·크기 설정값. 조작 값 그대로(단위 없이) 둔다. */
  plain: Record<PlainKey, string>;
  fontBody: string;
  fontHeading: string;
  fontLatin: string;
  /** data-hkui-scale 값(90~110). */
  scale: string;
}

export const DEFAULT_STATE: BuilderState = {
  base: DEFAULT_THEME,
  scheme: "system",
  brandHue: null,
  brandChroma: 0.14,
  neutral: null,
  plain: Object.fromEntries(PLAIN_KEYS.map((key) => [key, PLAIN_SETTINGS[key].default])) as Record<
    PlainKey,
    string
  >,
  fontBody: "theme",
  fontHeading: "theme",
  fontLatin: "theme",
  scale: "100",
};

/** 설정값에서 조작 값을 뗀다(35% → 35). */
const stripUnit = (value: string, unit = "") =>
  unit && value.endsWith(unit) ? value.slice(0, -unit.length) : value;

/**
 * 기본 제공 테마를 막 열었을 때의 상태. 모양·효과·크기와 브랜드 색은 그 테마 파일 값으로 채운다.
 * 중립 색은 온도 막대로 나타낼 수 없는 색이 많아 null(테마 값 그대로)로 둔다.
 * 기본 테마는 예전 주소와 맞도록 DEFAULT_STATE 그대로다.
 */
export function baseState(base: string, presets: Presets): BuilderState {
  const settings = presets[base];
  if (base === DEFAULT_THEME || !settings) return DEFAULT_STATE;
  const hue = Number(settings["brand-hue"]);
  const chroma = Number(settings["brand-chroma"]);
  const brand = !Number.isNaN(hue) && !Number.isNaN(chroma);
  return {
    ...DEFAULT_STATE,
    base,
    brandHue: brand ? hue : null,
    brandChroma: brand ? chroma : DEFAULT_STATE.brandChroma,
    plain: Object.fromEntries(
      PLAIN_KEYS.map((key) => {
        const spec: PlainSetting = PLAIN_SETTINGS[key];
        const value = settings[spec.setting];
        return [key, value === undefined ? spec.default : stripUnit(value, spec.unit)];
      }),
    ) as Record<PlainKey, string>,
  };
}

/**
 * 고른 값으로 덮어쓸 테마 설정값. 시작 테마의 설정값(base)과 같은 값은 넣지 않는다.
 * base를 주지 않으면 조작의 기본값(기본 테마 값)과 견준다.
 */
export function overrides(
  state: BuilderState,
  fontFamily: (slot: "body" | "heading" | "latin", value: string) => string | undefined,
  base: ThemeSettings = {},
): ThemeSettings {
  const result: ThemeSettings = {};
  if (state.brandHue !== null) {
    result["brand-hue"] = String(state.brandHue);
    result["brand-chroma"] = String(state.brandChroma);
  }
  if (state.neutral !== null) {
    // 따뜻하면 노란 쪽(75), 차가우면 파란 쪽(255)으로 아주 조금 기울인다. 0이면 무채색이다.
    result["neutral-hue"] = state.neutral >= 0 ? "75" : "255";
    result["neutral-chroma"] = (Math.abs(state.neutral) * 0.025).toFixed(3);
  }
  for (const key of PLAIN_KEYS) {
    const spec: PlainSetting = PLAIN_SETTINGS[key];
    const value = `${state.plain[key]}${spec.unit ?? ""}`;
    if (value !== (base[spec.setting] ?? `${spec.default}${spec.unit ?? ""}`))
      result[spec.setting] = value;
  }
  const fonts = [
    ["body", "font-sans", state.fontBody],
    ["heading", "font-heading", state.fontHeading],
    ["latin", "font-latin", state.fontLatin],
  ] as const;
  for (const [slot, name, value] of fonts) {
    const family = value === "theme" ? undefined : fontFamily(slot, value);
    if (family) result[name] = family;
  }
  // 색처럼 고르면 늘 넣는 값도 시작 테마와 같으면 뺀다.
  for (const [name, value] of Object.entries(result)) if (base[name] === value) delete result[name];
  return result;
}

/** 목록 칸의 색 점 두 개. 브랜드 진한 면(무채색 기본은 잉크 블랙 0.20, 유채색은 명도 0.4)과 중립 진한 면 색이다. */
export function dotColors(settings: ThemeSettings): [string, string] {
  // 팔레트와 같은 채도 곡선 1 - (2L - 1)²을 곱한다.
  const color = (lightness: number, chroma = "0", hue = "0") =>
    `oklch(${lightness} ${(Number(chroma) * (1 - (2 * lightness - 1) ** 2)).toFixed(4)} ${hue})`;
  const isAchromatic = Number(settings["brand-chroma"] ?? 0) <= 0.015;
  return [
    isAchromatic
      ? color(0.2, settings["neutral-chroma"], settings["neutral-hue"])
      : color(0.4, settings["brand-chroma"], settings["brand-hue"]),
    color(0.2, settings["neutral-chroma"], settings["neutral-hue"]),
  ];
}

/** 시작 테마의 설정값 위에 바꾼 값을 얹어, 그대로 테마 파일로 쓸 수 있는 CSS를 만든다. */
export function themeCss(
  base: ThemeSettings,
  override: ThemeSettings,
  slug = "my",
  from = DEFAULT_THEME,
) {
  const settings = { ...base, ...override };
  const lines = Object.entries(settings).map(([name, value]) => {
    const mark = name in override && override[name] !== base[name] ? "  /* 바꿈 */" : "";
    return `    --hkui-thm-${name}: ${value};${mark}`;
  });
  return [
    `/* themes/${slug}.css · ${from} 테마에서 시작했다. 기본 CSS 뒤에 불러온다. */`,
    `/* 쓰는 곳: <html data-hkui-theme="${slug}"> 또는 영역에 data-hkui-theme="${slug}" */`,
    `@layer theme {`,
    `  :root[data-hkui-theme="${slug}"],`,
    `  [data-hkui-theme="${slug}"] {`,
    ...lines,
    `  }`,
    `}`,
  ].join("\n");
}

// 주소 쿼리 이름. 짧게 두어 공유 주소가 길어지지 않게 한다.
const BASE_KEY = "t";
const KEYS = {
  scheme: "cs",
  brandHue: "bh",
  brandChroma: "bc",
  neutral: "n",
  fontBody: "fb",
  fontHeading: "fh",
  fontLatin: "fl",
  scale: "s",
} as const;

/** 시작 테마를 남기고, 그 테마를 막 열었을 때와 다른 값만 쿼리에 남긴다. */
export function toQuery(state: BuilderState, presets: Presets) {
  const params = new URLSearchParams();
  const start = baseState(state.base, presets);
  if (start.base !== DEFAULT_THEME) params.set(BASE_KEY, start.base);
  for (const key of Object.keys(KEYS) as (keyof typeof KEYS)[]) {
    const value = state[key];
    if (value !== start[key] && value !== null) params.set(KEYS[key], String(value));
  }
  for (const key of PLAIN_KEYS)
    if (state.plain[key] !== start.plain[key])
      params.set(PLAIN_SETTINGS[key].query, state.plain[key]);
  return params;
}

/** 쿼리(또는 저장해 둔 쿼리)에서 상태를 읽는다. 없는 값은 시작 테마 값으로, 모르는 값은 기본값으로 둔다. */
export function fromQuery(params: URLSearchParams, presets: Presets): BuilderState {
  const start = baseState(params.get(BASE_KEY) ?? DEFAULT_THEME, presets);
  const number = (key: string) => {
    const value = params.get(key);
    return value === null || Number.isNaN(Number(value)) ? null : Number(value);
  };
  const text = (key: string) => params.get(key);
  const plain = Object.fromEntries(
    PLAIN_KEYS.map((key) => {
      const raw = text(PLAIN_SETTINGS[key].query) ?? start.plain[key];
      const normalized = key.startsWith("radius") && raw === "0" ? "0px" : raw;
      return [key, normalized];
    }),
  ) as Record<PlainKey, string>;
  if (!MATERIALS.has(plain.material)) plain.material = start.plain.material;
  return {
    base: start.base,
    scheme: text(KEYS.scheme) ?? start.scheme,
    brandHue: number(KEYS.brandHue) ?? start.brandHue,
    brandChroma: number(KEYS.brandChroma) ?? start.brandChroma,
    neutral: number(KEYS.neutral) ?? start.neutral,
    plain,
    fontBody: text(KEYS.fontBody) ?? start.fontBody,
    fontHeading: text(KEYS.fontHeading) ?? start.fontHeading,
    fontLatin: text(KEYS.fontLatin) ?? start.fontLatin,
    scale: text(KEYS.scale) ?? start.scale,
  };
}

/** 무작위 조합. 컬러 스킴·글꼴·배율·크기는 그대로 두고 색과 모양·효과만 섞는다. */
export function shuffle(state: BuilderState, radii: readonly string[]): BuilderState {
  const pick = <T>(items: readonly T[]) => items[Math.floor(Math.random() * items.length)];
  const corner = pick(["round", "squircle"] as const);
  return {
    ...state,
    brandHue: Math.round(Math.random() * 360),
    brandChroma: Math.round((0.08 + Math.random() * 0.1) * 100) / 100,
    neutral: Math.round((Math.random() * 2 - 1) * 10) / 10,
    plain: {
      ...state.plain,
      radiusBox: pick(radii),
      radiusField: pick(radii),
      radiusSelector: pick(radii.slice(0, 3)),
      cornerBox: corner,
      cornerField: corner,
      cornerSelector: corner,
      depth: pick(["raised", "flat"] as const),
      lineStrength: pick(["0", "25", "60"] as const),
    },
  };
}
