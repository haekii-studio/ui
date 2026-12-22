// 미리보기에 놓인 콜아웃 예시를 구현마다 옮겨 쓸 코드로 바꾼다.
import contract from "@haekii-studio/ui/contract";
import type { Values } from "../../model/sandbox";
import type { Impl } from "../../model/types";
import { CALLOUT_TEXT, type CalloutValues } from "./sandbox";

const ICON = '<svg aria-hidden="true">…</svg>';
const defaultOf = (name: "color" | "variant" | "size") => {
  const attribute = contract.callout[name];
  return attribute.kind === "enum" ? attribute.default : null;
};

function block(item: CalloutValues, impl: Impl, spread: string | null) {
  const parts: string[] = [];
  // 기본값은 적지 않는다. 다만 펼쳐 비교하는 축은 줄마다 차이가 보이도록 늘 적는다.
  for (const name of ["color", "variant", "size"] as const) {
    if (name === spread || item[name] !== defaultOf(name)) parts.push(`${name}="${item[name]}"`);
  }
  const text = CALLOUT_TEXT[item.color];
  const body = [`  <strong>${text.title}</strong>`, `  <p>${text.body}</p>`];
  // 아이콘을 빼면 색에 맞춰 저절로 들어가는 기본 아이콘도 숨긴다.
  if (item.withoutIcon) parts.push("hideIcon");
  if (impl === "react") {
    if (!item.withoutIcon) parts.push(`icon={${ICON}}`);
    const attrs = parts.length > 0 ? ` ${parts.join(" ")}` : "";
    return [`<Callout${attrs}>`, ...body, `</Callout>`].join("\n");
  }
  const attrs = parts.length > 0 ? ` ${parts.join(" ")}` : "";
  const icon = item.withoutIcon ? [] : [`  <svg slot="icon" aria-hidden="true">…</svg>`];
  return [`<div hkuiCallout${attrs}>`, ...icon, ...body, `</div>`].join("\n");
}

export const calloutCode = (items: Values[], impl: Impl, spread: string | null) =>
  items.map((item) => block(item as unknown as CalloutValues, impl, spread)).join("\n\n");
