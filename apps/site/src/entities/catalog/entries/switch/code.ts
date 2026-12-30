// 무대에 놓인 스위치 견본을 구현마다 옮겨 쓸 코드로 바꾼다. 글자와 함께 label로 감싼다.
import type { Values } from "../../model/sandbox";
import type { Impl } from "../../model/types";
import type { SwitchValues } from "./sandbox";

function block(item: SwitchValues, impl: Impl, spread: string | null) {
  const look = spread === "size" || item.size !== "m" ? [`size="${item.size}"`] : [];
  if (item.depth) look.push(`depth="${item.depth}"`);
  if (item.invalid) look.push("invalid");
  if (item.warning) look.push("warning");
  if (item.valid) look.push("valid");
  const native: string[] = [];
  if (item.checked) native.push(impl === "react" ? "defaultChecked" : "checked");
  if (item.disabled) native.push("disabled");
  if (impl === "react")
    return `<label>\n  <Switch ${['name="alerts"', ...look, ...native].join(" ")} />\n  ${item.text}\n</label>`;
  return `<label>\n  <input type="checkbox" hkuiSwitch ${['name="alerts"', ...look, ...native].join(" ")} />\n  ${item.text}\n</label>`;
}

export const switchCode = (items: Values[], impl: Impl, spread: string | null) =>
  items.map((item) => block(item as unknown as SwitchValues, impl, spread)).join("\n\n");
