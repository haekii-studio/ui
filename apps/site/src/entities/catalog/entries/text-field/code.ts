// 미리보기에 놓인 텍스트 필드 예시를 구현마다 옮겨 쓸 코드로 바꾼다.
import type { Values } from "../../model/sandbox";
import type { Impl } from "../../model/types";
import type { TextFieldValues } from "./sandbox";

function block(item: TextFieldValues, impl: Impl, spread: string | null) {
  const look: string[] = [];
  if (spread === "variant" || item.variant !== "outlined") look.push(`variant="${item.variant}"`);
  if (spread === "size" || item.size !== "m") look.push(`size="${item.size}"`);
  if (item.depth) look.push(`depth="${item.depth}"`);
  if (item.invalid) look.push("invalid");
  if (item.warning) look.push("warning");
  if (item.valid) look.push("valid");
  const native = ['aria-label="제목"'];
  if (item.placeholder) native.push(`placeholder="${item.placeholder}"`);
  if (item.value) native.push(`${impl === "react" ? "defaultValue" : "value"}="${item.value}"`);
  if (item.readOnly) native.push(impl === "react" ? "readOnly" : "readonly");
  if (item.disabled) native.push("disabled");
  const attrs = [...look, ...native].join(" ");
  if (impl === "react") return `<TextField ${attrs} />`;
  return `<input hkuiTextField ${attrs} />`;
}

export const textFieldCode = (items: Values[], impl: Impl, spread: string | null) =>
  items.map((item) => block(item as unknown as TextFieldValues, impl, spread)).join("\n\n");
