// 무대에 놓인 체크박스 견본을 구현마다 옮겨 쓸 코드로 바꾼다. 글자와 함께 label로 감싼다.
import type { Values } from "../../model/sandbox";
import type { Impl } from "../../model/types";
import type { CheckboxValues } from "./sandbox";

function block(item: CheckboxValues, impl: Impl, spread: string | null) {
  const look: string[] = [];
  if (spread === "size" || item.size !== "m") look.push(`size="${item.size}"`);
  if (item.depth) look.push(`depth="${item.depth}"`);
  if (item.indeterminate) look.push("indeterminate");
  if (item.invalid) look.push("invalid");
  if (item.warning) look.push("warning");
  if (item.valid) look.push("valid");
  const native: string[] = [];
  if (item.checked) native.push(impl === "react" ? "defaultChecked" : "checked");
  if (item.disabled) native.push("disabled");
  if (impl === "react")
    return `<label>\n  <Checkbox ${['name="notify"', ...look, ...native].join(" ")} />\n  ${item.text}\n</label>`;
  return `<label>\n  <input type="checkbox" hkuiCheckbox ${['name="notify"', ...look, ...native].join(" ")} />\n  ${item.text}\n</label>`;
}

export const checkboxCode = (items: Values[], impl: Impl, spread: string | null) =>
  items.map((item) => block(item as unknown as CheckboxValues, impl, spread)).join("\n\n");
