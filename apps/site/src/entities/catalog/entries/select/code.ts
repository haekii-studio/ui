// 미리보기에 놓인 셀렉트 예시를 구현마다 옮겨 쓸 코드로 바꾼다.
import type { Values } from "../../model/sandbox";
import type { Impl } from "../../model/types";
import { SELECT_OPTIONS, type SelectValues } from "./sandbox";

const options = (indent: string) =>
  SELECT_OPTIONS.map(
    (option) => `${indent}<option value="${option.value}">${option.label}</option>`,
  ).join("\n");

function block(item: SelectValues, impl: Impl, spread: string | null) {
  const look: string[] = [];
  if (spread === "variant" || item.variant !== "outlined") look.push(`variant="${item.variant}"`);
  if (spread === "size" || item.size !== "m") look.push(`size="${item.size}"`);
  if (spread === "presentation" || item.presentation !== "auto")
    look.push(`presentation="${item.presentation}"`);
  const native = `name="status" aria-label="상태"${item.disabled ? " disabled" : ""}`;
  if (impl === "wc") {
    const host = look.length > 0 ? ` ${look.join(" ")}` : "";
    return `<hkui-select${host}>\n  <select ${native}>\n${options("    ")}\n  </select>\n</hkui-select>`;
  }
  const attrs = [...look, native].join(" ");
  if (impl === "react") return `<Select ${attrs}>\n${options("  ")}\n</Select>`;
  return `<select hkuiSelect ${attrs}>\n${options("  ")}\n</select>`;
}

export const selectCode = (items: Values[], impl: Impl, spread: string | null) =>
  items.map((item) => block(item as unknown as SelectValues, impl, spread)).join("\n\n");
