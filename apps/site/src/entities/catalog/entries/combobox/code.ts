// 미리보기에 놓인 콤보박스 예시를 구현마다 옮겨 쓸 코드로 바꾼다.
import type { Values } from "../../model/sandbox";
import type { Impl } from "../../model/types";
import type { ComboboxValues } from "./sandbox";

function block(item: ComboboxValues, impl: Impl, spread: string | null) {
  const look: string[] = [];
  if (spread === "variant" || item.variant !== "outlined") look.push(`variant="${item.variant}"`);
  if (spread === "size" || item.size !== "m") look.push(`size="${item.size}"`);
  if (item.material) look.push(`material="${item.material}"`);
  if (item.depth) look.push(`depth="${item.depth}"`);
  if (spread === "presentation" || item.presentation !== "auto")
    look.push(`presentation="${item.presentation}"`);
  if (item.invalid) look.push("invalid");
  if (item.warning) look.push("warning");
  if (item.valid) look.push("valid");
  if (item.required) look.push("required");
  if (item.disabled) look.push("disabled");
  const attrs = ['label="담당자"', 'placeholder="이름으로 찾기"', ...look].join(" ");
  if (impl === "react") return `<Combobox ${attrs} options={owners} />`;
  return `<hkui-combobox ${attrs} [options]="owners" />`;
}

export const comboboxCode = (items: Values[], impl: Impl, spread: string | null) =>
  items.map((item) => block(item as unknown as ComboboxValues, impl, spread)).join("\n\n");
