// 무대에 놓인 스피너 견본을 구현마다 옮겨 쓸 코드로 바꾼다.
import type { Values } from "../../model/sandbox";
import type { Impl } from "../../model/types";
import type { SpinnerValues } from "./sandbox";

function block(item: SpinnerValues, impl: Impl, spread: string | null) {
  const parts = [`label="${item.label}"`];
  if (spread === "size" || item.size !== "m") parts.unshift(`size="${item.size}"`);
  const attrs = parts.join(" ");
  if (impl === "react") return `<Spinner ${attrs} />`;
  return `<span hkuiSpinner ${attrs}></span>`;
}

export const spinnerCode = (items: Values[], impl: Impl, spread: string | null) =>
  items.map((item) => block(item as unknown as SpinnerValues, impl, spread)).join("\n");
