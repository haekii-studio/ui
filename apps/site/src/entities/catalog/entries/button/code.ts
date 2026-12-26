// 미리보기에 놓인 버튼 예시를 구현마다 쓰는 쪽이 그대로 옮겨 쓸 코드로 바꾼다. 미리보기와 같은 값에서 만든다.
import contract from "@haekii-studio/ui/contract";
import type { Values } from "../../model/sandbox";
import type { Impl } from "../../model/types";
import { BUTTON_LINK, type ButtonValues } from "./sandbox";

const ICON = '<svg aria-hidden="true">…</svg>';
const defaultOf = (name: "color" | "variant" | "size" | "material") => {
  const attribute = contract.button[name];
  return attribute.kind === "enum" ? attribute.default : null;
};

function attributes(item: ButtonValues, impl: Impl, spread: string | null) {
  const parts: string[] = [];
  // 기본값은 적지 않는다. 다만 펼쳐 비교하는 축은 줄마다 차이가 보이도록 늘 적는다.
  for (const name of ["color", "variant", "size", "material"] as const) {
    if (name === spread || item[name] !== defaultOf(name)) parts.push(`${name}="${item[name]}"`);
  }
  if (item.depth) parts.push(`depth="${item.depth}"`);
  for (const name of ["loading", "withCaret", "disabled"] as const) {
    if (item[name]) parts.push(name);
  }
  if (item.link) parts.push(`href="${BUTTON_LINK}"`);
  if (item.fullWidth)
    parts.push(impl === "react" ? 'style={{ width: "100%" }}' : 'style="width: 100%"');
  if (item.iconOnly) parts.push(`aria-label="${item.text}"`);
  return parts.length > 0 ? ` ${parts.join(" ")}` : "";
}

function content(item: ButtonValues, impl: Impl) {
  if (item.iconOnly) return ICON;
  if (!item.icon) return item.text;
  // 앞 장식은 Angular는 slot="start", React는 start 속성으로 준다.
  if (impl === "react") return item.text;
  return `<svg slot="start" aria-hidden="true">…</svg>${item.text}`;
}

function line(item: ButtonValues, impl: Impl, spread: string | null) {
  const attrs = attributes(item, impl, spread);
  const start = impl === "react" && item.icon && !item.iconOnly ? ` start={${ICON}}` : "";
  if (impl === "react") return `<Button${attrs}${start}>${content(item, impl)}</Button>`;
  const element = item.link ? "a" : "button";
  return `<${element} hkuiButton${attrs}>${content(item, impl)}</${element}>`;
}

export const buttonCode = (items: Values[], impl: Impl, spread: string | null) =>
  items.map((item) => line(item as unknown as ButtonValues, impl, spread)).join("\n");
