// 미리보기에 놓인 날짜 선택기 예시를 구현마다 옮겨 쓸 코드로 바꾼다.
import type { Values } from "../../model/sandbox";
import type { Impl } from "../../model/types";
import { DATE_PICKER_TEXT, datePickerRange, type DatePickerValues } from "./sandbox";

function block(item: DatePickerValues, impl: Impl, spread: string | null) {
  const attrs: string[] = [`label="${DATE_PICKER_TEXT.label}"`, `name="${DATE_PICKER_TEXT.name}"`];
  if (item.value) attrs.push(`${impl === "react" ? "defaultValue" : "value"}="${item.value}"`);
  else attrs.push(`placeholder="${DATE_PICKER_TEXT.placeholder}"`);
  const range = datePickerRange(item);
  if (range.min) attrs.push(`min="${range.min}"`, `max="${range.max}"`);
  if (item.inline) attrs.push("inline");
  if (!item.inline) {
    if (spread === "variant" || item.variant !== "outlined")
      attrs.push(`variant="${item.variant}"`);
    if (spread === "size" || item.size !== "m") attrs.push(`size="${item.size}"`);
    if (item.material) attrs.push(`material="${item.material}"`);
    if (item.depth) attrs.push(`depth="${item.depth}"`);
    if (spread === "presentation" || item.presentation !== "auto")
      attrs.push(`presentation="${item.presentation}"`);
    if (item.invalid) attrs.push("invalid");
    if (item.warning) attrs.push("warning");
    if (item.valid) attrs.push("valid");
    if (item.required) attrs.push("required");
  }
  if (item.disabled) attrs.push("disabled");
  const list = attrs.join(" ");
  if (impl === "react") return `<DatePicker ${list} />`;
  return `<div hkuiDatePicker ${list}></div>`;
}

export const datePickerCode = (items: Values[], impl: Impl, spread: string | null) =>
  items.map((item) => block(item as unknown as DatePickerValues, impl, spread)).join("\n\n");
