// AI가 Haekii UI 디자인 시스템(표준 CSS·토큰·React·Angular 어댑터·내장 자산)을 바로 쓰도록
// dist/api.json과 dist/llms.txt를 만든다. 목록은 손으로 적지 않고 원천에서 읽는다.
//   - 컴포넌트·속성 값 목록: 컴포넌트 CSS 머리말(src/styles/components/*.css)
//   - 테마 이름: 테마 CSS 파일(src/styles/themes/*.css)
//   - 내장 자산·기본 아이콘: 직전에 빌드한 dist/assets·dist/core 모듈
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const cssRoot = join(root, "src/styles");
const { name, version } = JSON.parse(readFileSync(join(root, "package.json"), "utf8"));

// 내장 자산 요약도 손으로 적지 않고 직전에 빌드한 dist/assets·dist/core 모듈에서 직접 읽는다.
const [crewsAsset, emptyStateAsset, avatarsAsset, coreIcons] = await Promise.all([
  import(pathToFileURL(join(root, "dist/assets/crews.js")).href),
  import(pathToFileURL(join(root, "dist/assets/empty-state.js")).href),
  import(pathToFileURL(join(root, "dist/assets/avatars.js")).href),
  import(pathToFileURL(join(root, "dist/core/utils/icons.js")).href),
]);

/** CSS 머리말 줄("fill(기본) · soft — 뜻")을 값 목록과 뜻으로 나눈다. 값 모양이 아니면 전부 뜻이다. */
const VALUE_LIST = /^[\w-]+(\(기본\))?( · [\w-]+(\(기본\))?)*$/;
function splitValues(text) {
  if (!text) return { values: null, meaning: null };
  const [head, ...rest] = text.split(" — ");
  return VALUE_LIST.test(head)
    ? { values: head, meaning: rest.join(" — ") || null }
    : { values: null, meaning: text };
}

/** 컴포넌트 CSS 머리말에서 요약 문장과 data-* 속성 목록을 읽는다. */
function readComponentDoc(file) {
  const slug = file.replace(/\.css$/, "");
  const css = readFileSync(join(cssRoot, "components", file), "utf8").replace(/\r\n/g, "\n");
  const header = css.match(/^\/\*([\s\S]*?)\*\//)?.[1] ?? "";
  const firstParagraph = header
    .split(/\n \*\n/)[0]
    .split("\n")
    .map((line) => line.replace(/^\s*\*\s?/, "").trim())
    .filter(Boolean)
    .join(" ");
  const summary = firstParagraph.replace(new RegExp(`^${slug}\\s*·\\s*`), "");

  const block = css.match(/\* 속성\n([\s\S]*?)\n \*\n/)?.[1] ?? "";
  const attributes = [];
  for (const line of block.split("\n")) {
    const match = line.match(/^\s*\*\s+data-([\w-]+)(?:\s{2,}(.*))?$/);
    if (!match) continue;
    const raw = (match[2] ?? "").replace(/\s{2,}/g, " — ").trim();
    const parsed = splitValues(raw);
    attributes.push({
      name: `data-${match[1]}`,
      values: parsed.values,
      description: parsed.meaning,
    });
  }

  return {
    slug,
    className: `hkui-${slug}`,
    summary,
    attributes,
  };
}

const themes = readdirSync(join(cssRoot, "themes"))
  .filter((file) => file.endsWith(".css"))
  .map((file) => file.replace(/\.css$/, ""))
  .sort((a, b) => Number(b === "neutral") - Number(a === "neutral") || a.localeCompare(b));

const components = readdirSync(join(cssRoot, "components"))
  .filter((file) => file.endsWith(".css"))
  .sort()
  .map(readComponentDoc);

mkdirSync(join(root, "dist"), { recursive: true });
writeFileSync(join(root, "dist/api.json"), `${JSON.stringify(components, null, 2)}\n`);

const lines = [
  `# Haekii UI (${name}@${version})`,
  "",
  "표준 CSS 토큰·컴포넌트 스타일(.hkui-*)과 Zag.js 상태 기계 코어를 공통 기반으로 두고,",
  "React(@haekii-studio/ui-react)와 Angular(@haekii-studio/ui-angular) 어댑터를 제공한다.",
  "",
  "## 설치와 스타일 불러오기",
  "",
  '- React 앱: `pnpm add @haekii-studio/ui-react` → `@import "@haekii-studio/ui-react/styles.css";`',
  '- Angular 앱: `pnpm add @haekii-studio/ui-angular` → `@import "@haekii-studio/ui-angular/styles.css";`',
  `- CSS·코어·자산만 직접 쓸 때: \`pnpm add ${name}\` → \`@import "${name}/styles.css";\``,
  `- Tailwind v4 브리지(선택): \`@import "${name}/tailwind.css";\``,
  "- 프레임워크별 상세 Props/Input API: `@haekii-studio/ui-react/api.json`, `@haekii-studio/ui-angular/api.json`",
  "",
  "## 페이지 설정 (html 또는 아무 요소에 두면 그 안쪽만 바뀐다)",
  "",
  `- data-hkui-theme: ${themes.join(" · ")}(기본) 또는 직접 만든 테마 이름(생략 시 기본 테마)`,
  "- data-hkui-color-scheme: light · dark (없으면 운영체제 설정)",
  "- data-hkui-depth: flat · raised (없으면 테마 기본 flat)",
  "- data-hkui-material: solid · frost · glass (없으면 테마 기본 solid)",
  "- data-hkui-scale: 컴포넌트 크기 배율(예: 90, 110). 없으면 100",
  "- data-hkui-pointer: fine · coarse (마우스·터치 크기로 고정. 없으면 기기의 입력 방식을 따름)",
  "",
  `## 컴포넌트 CSS 계약 (${components.length}종)`,
  "",
];

for (const component of components) {
  lines.push(`### .${component.className} (${component.slug})`, "", component.summary, "");
  if (component.attributes.length > 0) {
    lines.push("속성:");
    for (const attribute of component.attributes) {
      const detail = [attribute.values, attribute.description].filter(Boolean).join(" — ");
      lines.push(`- ${attribute.name}${detail ? `: ${detail}` : ""}`);
    }
    lines.push("");
  }
}

const avatarPresets = avatarsAsset.listAvatarPresets();

lines.push(
  "## 내장 자산과 컴포넌트 기본 아이콘",
  "",
  "범용 UI 아이콘 묶음은 패키지에 싣지 않으므로 Lucide·Solar(Iconify)·Phosphor·Tabler 등 프로젝트에 맞는 아이콘 라이브러리를 사용한다.",
  "크루 상태 일러스트(Scenes)와 아바타는 번들 경량화를 위해 필요한 서브패스만 불러온다.",
  "",
  `### 컴포넌트 기본 아이콘 전역 교체 (${name}/core/icons)`,
  "",
  `날짜 선택기·콜아웃·토스트·셀렉트·콤보박스가 기본으로 쓰는 자리 ${coreIcons.ICON_SLOTS.length}종(${coreIcons.ICON_SLOTS.join(", ")})을 앱 진입점에서 configureIcons(overrides, { variant })로 일괄 교체하고 resetIcons()로 복원한다.`,
  '- 예: configureIcons({}, { variant: "duotone" }) 또는 configureIcons({ calendar: "<svg ...>...</svg>" })',
  "",
  `### Bite Crew · Glyph Crew (${name}/assets/crews)`,
  "",
  `크루 ${crewsAsset.CREW_IDS.length}종(${crewsAsset.CREW_IDS.join(" · ")}, 각 5인 고정 로스터). 스타일: ${crewsAsset.CREW_ART_STYLES.join(" · ")}(pixel은 추후 확장 슬롯).`,
  `- Bite Crew: ${crewsAsset.BITE_MEMBER_SLUGS.join(", ")}`,
  `- Glyph Crew: ${crewsAsset.GLYPH_MEMBER_SLUGS.join(", ")}`,
  "",
  `### 상태 일러스트 Scenes ${emptyStateAsset.SCENE_ASSETS.length}장 + 라인 필드 SVG ${emptyStateAsset.EMPTY_STATE_LINE_KINDS.length}종 (${name}/assets/empty-state)`,
  "",
  `크루 Scenes: 크루 ${emptyStateAsset.SCENE_CREWS.length}종(${emptyStateAsset.SCENE_CREWS.join(" · ")}) x 상태 ${emptyStateAsset.SCENE_KINDS.length}종(${emptyStateAsset.SCENE_KINDS.join(" · ")}). 3D 투명 WebP(640x427, 3:2)와 2D 순수 SVG(480x320)를 함께 제공한다.`,
  `- 3D 개별 임포트: ${name}/assets/crews/<crew>/3d/scenes/<kind>.webp`,
  `- 2D 순수 SVG: renderScene2dSvg(crew, kind) · scene2dDataUri(crew, kind)`,
  `라인 필드(line-field): 화면 끝까지 펼쳐지는 순수 SVG ${emptyStateAsset.EMPTY_STATE_LINE_KINDS.length}종(${emptyStateAsset.EMPTY_STATE_LINE_KINDS.join(" · ")}). 테마 브랜드 색(--hkui-sys-color-brand-fill-loud 또는 data-color)과 라이트·다크 컬러 스킴을 자동 추종한다.`,
  '- 간편 사용: React `<EmptyState scene="empty" />`, Angular `<div hkuiEmptyState scene="empty">`, 직접 렌더 `renderEmptyStateLineSvg("empty")`',
  "- 주요 API: SCENE_CREWS, SCENE_STYLES, SCENE_KINDS, SCENE_KIND_META, SCENE_ASSETS, scene3dRelativePath, scene3dSpecifier, renderScene2dSvg, scene2dDataUri, EMPTY_STATE_LINE_KINDS, EMPTY_STATE_LINE_META, renderEmptyStateLineSvg",
  "",
  `### 크루 아바타 ${avatarPresets.length}종 (${name}/assets/avatars)`,
  "",
  `Bite Crew 5인 · Glyph Crew 5인. 2D는 시드 기반 경량 순수 SVG(viewBox="0 0 128 128"), 3D는 투명 배경 WebP(512x512, 점유 약 59%)로 원형·둥근 사각형 크롭 모두 안전하다.`,
  `- 3D 개별 임포트: ${name}/assets/crews/<crew>/3d/avatars/<slug>.webp`,
  "- 주요 API: avatarPresetDataUri({ crew, seed }), pickAvatar(seed, crew), renderAvatarPresetSvg, listAvatarPresets, avatar3dSpecifier",
  "",
);

writeFileSync(join(root, "dist/llms.txt"), `${lines.join("\n").trimEnd()}\n`);
console.log(`dist/llms.txt: 컴포넌트 ${components.length}개`);
