// 미리보기에 놓인 빈 상태 예시를 구현마다 옮겨 쓸 코드로 바꾼다.
// 라인 필드(scene)는 외부 이미지 없이 속성 한 줄로 바로 쓰고,
// WebP 일러스트는 웹 컴포넌트·Angular에서 정적 경로를, React에서 패키지 지정자 import를 쓴다.
import contract from "@haekii-studio/ui/contract";
import type { Values } from "../../model/sandbox";
import type { Impl } from "../../model/types";
import {
  EMPTY_STATE_ART_BASE,
  emptyStateArtPath,
  emptyStateLineScene,
  emptyStateText,
  type EmptyStateValues,
} from "./sandbox";

const ICON = '<svg slot="illustration" aria-hidden="true">…</svg>';
const sizeDefault =
  contract.emptyState.size.kind === "enum" ? contract.emptyState.size.default : null;
const colorDefault =
  contract.emptyState.color.kind === "enum" ? contract.emptyState.color.default : null;

/** 그림 경로를 import 이름으로 바꾼다. "modern-3d/not-found-02.webp" → modern3dNotFound02 */
const artName = (path: string) =>
  path
    .replace(/\.webp$/, "")
    .split(/[/-]/)
    .map((part, index) => (index === 0 ? part : part[0].toUpperCase() + part.slice(1)))
    .join("");

function sizeAttr(item: EmptyStateValues, spread: string | null) {
  return spread === "size" || item.size !== sizeDefault ? ` size="${item.size}"` : "";
}

function colorAttr(item: EmptyStateValues, spread: string | null) {
  return spread === "color" || item.color !== colorDefault ? ` color="${item.color}"` : "";
}

function markup(item: EmptyStateValues, impl: "wc" | "angular", spread: string | null) {
  const text = emptyStateText(item);
  const lineScene = emptyStateLineScene(item);
  const path = emptyStateArtPath(item);
  const lines: string[] = [];
  if (path)
    lines.push(
      `  <div slot="illustration" data-art="${item.art}"><img src="${EMPTY_STATE_ART_BASE}${path}" alt="" /></div>`,
    );
  else if (item.icon) lines.push(`  ${ICON}`);
  lines.push(`  <h3>${text.title}</h3>`, `  <p>${text.description}</p>`);
  const buttons: string[] = [];
  const button = (attrs: string, label: string) =>
    impl === "wc"
      ? `<hkui-button ${attrs}>${label}</hkui-button>`
      : `<button hkuiButton ${attrs}>${label}</button>`;
  if (!item.withoutAction) buttons.push(button('color="brand"', text.action));
  if (item.secondary) buttons.push(button('variant="outlined"', text.secondary));
  if (buttons.length > 0)
    lines.push(`  <div slot="actions">`, ...buttons.map((line) => `    ${line}`), `  </div>`);
  const sceneAttr = lineScene ? ` scene="${lineScene}"` : "";
  const attrs = `${sizeAttr(item, spread)}${lineScene ? colorAttr(item, spread) : ""}${sceneAttr}`;
  const open = impl === "wc" ? `<hkui-empty-state${attrs}>` : `<div hkuiEmptyState${attrs}>`;
  const close = impl === "wc" ? "</hkui-empty-state>" : "</div>";
  return [open, ...lines, close].join("\n");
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
    props.push(`art="${item.art}"`, `illustration={<img src={${artName(path)}} alt="" />}`);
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
  if (impl !== "react") return values.map((item) => markup(item, impl, spread)).join("\n\n");
  const paths = [
    ...new Set(values.map(emptyStateArtPath).filter((path): path is string => path !== null)),
  ];
  const imports = paths.map(
    (path) => `import ${artName(path)} from "@haekii-studio/ui/assets/empty-state/${path}";`,
  );
  const body = values.map((item) => react(item, spread)).join("\n\n");
  return imports.length > 0 ? `${imports.join("\n")}\n\n${body}` : body;
}
