// 미리보기에 놓인 콤보박스 예시를 구현마다 옮겨 쓸 코드로 바꾼다.
import type { Values } from "../../model/sandbox";
import type { Impl } from "../../model/types";
import { COMBOBOX_OPTIONS, type ComboboxValues } from "./sandbox";

function block(item: ComboboxValues, impl: Impl, spread: string | null) {
  const look: string[] = [];
  if (spread === "variant" || item.variant !== "outlined") look.push(`variant="${item.variant}"`);
  if (spread === "size" || item.size !== "m") look.push(`size="${item.size}"`);
  if (spread === "presentation" || item.presentation !== "auto")
    look.push(`presentation="${item.presentation}"`);
  if (item.disabled) look.push("disabled");
  if (impl === "wc") {
    const host = look.length > 0 ? ` ${look.join(" ")}` : "";
    const options = COMBOBOX_OPTIONS.map(
      (option) =>
        `    <option value="${option.value}"${option.disabled ? " disabled" : ""}>${option.label}</option>`,
    ).join("\n");
    return [
      `<hkui-combobox${host}>`,
      `  <input list="owner-options" name="owner" aria-label="담당자" placeholder="이름으로 찾기" />`,
      `  <datalist id="owner-options">`,
      options,
      `  </datalist>`,
      `</hkui-combobox>`,
    ].join("\n");
  }
  const attrs = ['label="담당자"', 'placeholder="이름으로 찾기"', ...look].join(" ");
  if (impl === "react") return `<Combobox ${attrs} options={owners} />`;
  return `<hkui-combobox ${attrs} [options]="owners" />`;
}

export const comboboxCode = (items: Values[], impl: Impl, spread: string | null) =>
  items.map((item) => block(item as unknown as ComboboxValues, impl, spread)).join("\n\n");
