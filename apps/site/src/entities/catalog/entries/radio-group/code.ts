// 무대에 놓인 라디오 그룹 견본을 구현마다 옮겨 쓸 코드로 바꾼다.
import type { Values } from "../../model/sandbox";
import type { Impl } from "../../model/types";
import type { RadioGroupValues } from "./sandbox";

function block(item: RadioGroupValues, impl: Impl, spread: string | null) {
  const parts = ['label="공개 범위"'];
  if (spread === "size" || item.size !== "m") parts.push(`size="${item.size}"`);
  if (item.orientation !== "vertical") parts.push(`orientation="${item.orientation}"`);
  if (item.depth) parts.push(`depth="${item.depth}"`);
  if (item.invalid) parts.push("invalid");
  if (item.warning) parts.push("warning");
  if (item.valid) parts.push("valid");
  if (item.required) parts.push("required");
  if (item.disabled) parts.push("disabled");
  const attrs = parts.join(" ");
  if (impl === "react") return `<RadioGroup ${attrs} options={visibilities} defaultValue="team" />`;
  return `<hkui-radio-group ${attrs} [options]="visibilities" [(value)]="visibility" />`;
}

export const radioGroupCode = (items: Values[], impl: Impl, spread: string | null) =>
  items.map((item) => block(item as unknown as RadioGroupValues, impl, spread)).join("\n\n");
