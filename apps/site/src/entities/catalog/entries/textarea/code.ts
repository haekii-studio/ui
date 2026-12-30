// 미리보기에 놓인 텍스트 영역 예시를 구현마다 옮겨 쓸 코드로 바꾼다.
import type { Values } from "../../model/sandbox";
import type { Impl } from "../../model/types";
import { TEXTAREA_TEXT, type TextareaValues } from "./sandbox";

// 여러 줄 값은 코드에서도 줄을 바꿔 보인다. 속성 값에는 줄바꿈을 그대로 둘 수 없어 React는 문자열 식으로 쓴다.
const reactValue = (value: string) => `defaultValue={${JSON.stringify(value)}}`;

function block(item: TextareaValues, impl: Impl, spread: string | null) {
  const look: string[] = [];
  if (spread === "variant" || item.variant !== "outlined") look.push(`variant="${item.variant}"`);
  if (spread === "size" || item.size !== "m") look.push(`size="${item.size}"`);
  if (item.depth) look.push(`depth="${item.depth}"`);
  if (spread === "resize" || item.resize !== "vertical") look.push(`resize="${item.resize}"`);
  if (item.invalid) look.push("invalid");
  if (item.warning) look.push("warning");
  if (item.valid) look.push("valid");
  const native = [`name="${TEXTAREA_TEXT.name}"`, `aria-label="${TEXTAREA_TEXT.label}"`];
  if (item.placeholder) native.push(`placeholder="${item.placeholder}"`);
  if (item.readOnly) native.push(impl === "react" ? "readOnly" : "readonly");
  if (item.disabled) native.push("disabled");
  if (impl === "react") {
    if (item.value) native.push(reactValue(item.value));
    return `<Textarea ${[...look, ...native].join(" ")} />`;
  }
  return `<textarea ${["hkuiTextarea", ...look, ...native].join(" ")}>${item.value}</textarea>`;
}

export const textareaCode = (items: Values[], impl: Impl, spread: string | null) =>
  items.map((item) => block(item as unknown as TextareaValues, impl, spread)).join("\n\n");
