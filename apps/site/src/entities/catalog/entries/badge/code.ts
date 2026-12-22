// 미리보기에 놓인 배지 예시를 구현마다 옮겨 쓸 코드로 바꾼다.
import contract from "@haekii-studio/ui/contract";
import type { Values } from "../../model/sandbox";
import type { Impl } from "../../model/types";
import { badgeText, type BadgeValues } from "./sandbox";

const ICON = '<svg aria-hidden="true">…</svg>';
const defaultOf = (name: "color" | "variant" | "size" | "shape") => {
  const attribute = contract.badge[name];
  return attribute.kind === "enum" ? attribute.default : null;
};

function line(item: BadgeValues, impl: Impl, spread: string | null) {
  const parts: string[] = [];
  // 기본값은 적지 않는다. 다만 펼쳐 비교하는 축은 줄마다 차이가 보이도록 늘 적는다.
  for (const name of ["color", "variant", "size", "shape"] as const) {
    if (name === spread || item[name] !== defaultOf(name)) parts.push(`${name}="${item[name]}"`);
  }
  const text = badgeText(item);
  if (impl === "react") {
    if (item.icon) parts.push(`start={${ICON}}`);
    const attrs = parts.length > 0 ? ` ${parts.join(" ")}` : "";
    return `<Badge${attrs}>${text}</Badge>`;
  }
  const attrs = parts.length > 0 ? ` ${parts.join(" ")}` : "";
  const icon = item.icon ? `<svg slot="start" aria-hidden="true">…</svg>` : "";
  return `<span hkuiBadge${attrs}>${icon}${text}</span>`;
}

export const badgeCode = (items: Values[], impl: Impl, spread: string | null) =>
  items.map((item) => line(item as unknown as BadgeValues, impl, spread)).join("\n");
