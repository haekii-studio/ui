import type { Values } from "../../model/sandbox";
import type { Impl } from "../../model/types";
import { CHAT_COMPOSER_TEXT, type ChatComposerValues } from "./sandbox";

function block(item: ChatComposerValues, impl: Impl, spread: string | null) {
  const T = CHAT_COMPOSER_TEXT;
  const parts: string[] = [];
  if (spread === "size" || item.size !== "m") parts.push(`size="${item.size}"`);
  if (spread === "material" || item.material !== "solid") parts.push(`material="${item.material}"`);
  if (item.depth) parts.push(`depth="${item.depth}"`);
  if (item.value) parts.push(`${impl === "react" ? "defaultValue" : "value"}="${item.value}"`);
  parts.push(`placeholder="${T.placeholder}"`);
  if (item.streaming) parts.push("streaming");
  if (item.invalid) parts.push("invalid");
  if (item.warning) parts.push("warning");
  if (item.valid) parts.push("valid");
  if (item.required) parts.push("required");
  if (item.disabled) parts.push("disabled");
  const attrs = parts.length > 0 ? ` ${parts.join(" ")}` : "";

  if (impl === "react") {
    if (!item.withToolbar) return `<ChatComposer${attrs} />`;
    return [
      `<ChatComposer${attrs}`,
      `  start={<Button size="xs" variant="plain">${T.startLabel}</Button>}`,
      `  end={<Button size="xs" variant="plain">${T.endLabel}</Button>}`,
      `  footer={<span>${T.footer}</span>}`,
      `/>`,
    ].join("\n");
  }
  const ngSlots = item.withToolbar
    ? [
        `  <button hkuiButton slot="start" size="xs" variant="plain">${T.startLabel}</button>`,
        `  <button hkuiButton slot="end" size="xs" variant="plain">${T.endLabel}</button>`,
        `  <span slot="footer">${T.footer}</span>`,
      ]
    : [];
  if (!ngSlots.length) return `<div hkuiChatComposer${attrs}></div>`;
  return [`<div hkuiChatComposer${attrs}>`, ...ngSlots, `</div>`].join("\n");
}

export const chatComposerCode = (items: Values[], impl: Impl, spread: string | null) =>
  items.map((item) => block(item as unknown as ChatComposerValues, impl, spread)).join("\n\n");
