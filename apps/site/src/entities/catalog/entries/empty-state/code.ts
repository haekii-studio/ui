// 미리보기에 놓인 빈 상태 예시를 구현마다 옮겨 쓸 코드로 바꾼다.
// 3D는 패키지 지정자 import(Angular는 정적 경로), 2D는 scene2dDataUri, 라인 필드는 scene 속성을 쓴다.
import contract from "@haekii-studio/ui/contract";
import type { Values } from "../../model/sandbox";
import type { Impl } from "../../model/types";
import {
  EMPTY_STATE_ART_BASE,
  emptyStateArtPath,
  emptyStateCrewScene,
  emptyStateLineScene,
  emptyStateText,
  type EmptyStateValues,
} from "./sandbox";

const ICON = '<svg slot="illustration" aria-hidden="true">…</svg>';
const sizeDefault =
  contract.emptyState.size.kind === "enum" ? contract.emptyState.size.default : null;
const colorDefault =
  contract.emptyState.color.kind === "enum" ? contract.emptyState.color.default : null;

/** 그림 경로를 import 이름으로 바꾼다. "bite/3d/scenes/not-found.webp" → biteNotFound */
const artName = (path: string) => {
  const parts = path.replace(/\.webp$/, "").split("/");
  const crew = parts[0] ?? "crew";
  const kind = (parts[parts.length - 1] ?? "scene")
    .split("-")
    .map((part) => part[0].toUpperCase() + part.slice(1))
    .join("");
  return `${crew}${kind}`;
};

function sizeAttr(item: EmptyStateValues, spread: string | null) {
  return spread === "size" || item.size !== sizeDefault ? ` size="${item.size}"` : "";
}

function colorAttr(item: EmptyStateValues, spread: string | null) {
  return spread === "color" || item.color !== colorDefault ? ` color="${item.color}"` : "";
}

function angular(item: EmptyStateValues, spread: string | null) {
  const text = emptyStateText(item);
  const lineScene = emptyStateLineScene(item);
  const path = emptyStateArtPath(item);
  const lines: string[] = [];
  if (path) {
    lines.push(
      `  <div slot="illustration" data-art="3d"><img src="${EMPTY_STATE_ART_BASE}${path}" alt="" /></div>`,
    );
  } else if (item.art === "2d" && !item.icon) {
    lines.push(`  <div slot="illustration" data-art="2d"><img [src]="sceneSrc" alt="" /></div>`);
  } else if (item.art === "pixel" && !item.icon) {
    lines.push(`  <div slot="illustration" data-art="pixel"><img [src]="sceneSrc" alt="" /></div>`);
  } else if (item.icon) {
    lines.push(`  ${ICON}`);
  }
  lines.push(`  <h3>${text.title}</h3>`, `  <p>${text.description}</p>`);
  const buttons: string[] = [];
  const button = (attrs: string, label: string) => `<button hkuiButton ${attrs}>${label}</button>`;
  if (!item.withoutAction) buttons.push(button('color="brand"', text.action));
  if (item.secondary) buttons.push(button('variant="outlined"', text.secondary));
  if (buttons.length > 0)
    lines.push(`  <div slot="actions">`, ...buttons.map((line) => `    ${line}`), `  </div>`);
  const sceneAttr = lineScene ? ` scene="${lineScene}"` : "";
  const attrs = `${sizeAttr(item, spread)}${lineScene ? colorAttr(item, spread) : ""}${sceneAttr}`;
  return [`<div hkuiEmptyState${attrs}>`, ...lines, "</div>"].join("\n");
}

function react(item: EmptyStateValues, spread: string | null) {
  const text = emptyStateText(item);
  const lineScene = emptyStateLineScene(item);
  const path = emptyStateArtPath(item);
  const props: string[] = [];
  const size = sizeAttr(item, spread).trim();
  const color = lineScene ? colorAttr(item, spread).trim() : "";
  if (size) props.push(size);
  if (color) props.push(color);
  if (lineScene) {
    props.push(`scene="${lineScene}"`);
  } else if (path) {
    props.push(`art="3d"`, `illustration={<img src={${artName(path)}} alt="" />}`);
  } else if (item.art === "2d" && !item.icon) {
    const kind = emptyStateCrewScene(item);
    props.push(
      `art="2d"`,
      `illustration={<img src={scene2dDataUri("${item.crew}", "${kind}")} alt="" />}`,
    );
  } else if (item.art === "pixel" && !item.icon) {
    const kind = emptyStateCrewScene(item);
    props.push(
      `art="pixel"`,
      `illustration={<img src={scenePixelDataUri("${item.crew}", "${kind}")} alt="" />}`,
    );
  } else if (item.icon) {
    props.push(`illustration={<svg aria-hidden="true">…</svg>}`);
  }
  props.push(`title="${text.title}"`, `description="${text.description}"`);
  const buttons: string[] = [];
  if (!item.withoutAction) buttons.push(`<Button color="brand">${text.action}</Button>`);
  if (item.secondary) buttons.push(`<Button variant="outlined">${text.secondary}</Button>`);
  if (buttons.length === 1) props.push(`actions={${buttons[0]}}`);
  if (buttons.length > 1)
    props.push(
      ["actions={", "  <>", ...buttons.map((line) => `    ${line}`), "  </>", "}"].join("\n  "),
    );
  return ["<EmptyState", ...props.map((prop) => `  ${prop}`), "/>"].join("\n");
}

export function emptyStateCode(items: Values[], impl: Impl, spread: string | null) {
  const values = items.map((item) => item as unknown as EmptyStateValues);
  if (impl !== "react") {
    const has2d = values.some((item) => item.art === "2d" && !item.icon);
    const hasPixel = values.some((item) => item.art === "pixel" && !item.icon);
    const body = values.map((item) => angular(item, spread)).join("\n\n");
    if (!has2d && !hasPixel) return body;
    const notes: string[] = [];
    if (has2d) {
      const first = values.find((item) => item.art === "2d" && !item.icon)!;
      notes.push(
        `import { scene2dDataUri } from "@haekii-studio/ui/assets/empty-state";\n// sceneSrc = scene2dDataUri("${first.crew}", "${emptyStateCrewScene(first)}")`,
      );
    }
    if (hasPixel) {
      const first = values.find((item) => item.art === "pixel" && !item.icon)!;
      notes.push(
        `import { scenePixelDataUri } from "@haekii-studio/ui/assets/empty-state";\n// sceneSrc = scenePixelDataUri("${first.crew}", "${emptyStateCrewScene(first)}")`,
      );
    }
    return `${notes.join("\n")}\n\n${body}`;
  }
  const paths = [
    ...new Set(values.map(emptyStateArtPath).filter((path): path is string => path !== null)),
  ];
  const imports = paths.map(
    (path) => `import ${artName(path)} from "@haekii-studio/ui/assets/crews/${path}";`,
  );
  const helpers: string[] = [];
  if (values.some((item) => item.art === "2d" && !item.icon)) helpers.push("scene2dDataUri");
  if (values.some((item) => item.art === "pixel" && !item.icon)) helpers.push("scenePixelDataUri");
  if (helpers.length > 0) {
    imports.push(`import { ${helpers.join(", ")} } from "@haekii-studio/ui/assets/empty-state";`);
  }
  const body = values.map((item) => react(item, spread)).join("\n\n");
  return imports.length > 0 ? `${imports.join("\n")}\n\n${body}` : body;
}
