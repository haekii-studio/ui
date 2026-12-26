import type { Values } from "../../model/sandbox";
import type { Impl } from "../../model/types";
import { CHAT_MESSAGE_TEXT, type ChatMessageValues } from "./sandbox";

function block(item: ChatMessageValues, impl: Impl, spread: string | null) {
  const parts: string[] = [];
  if (spread === "sender" || item.sender !== "assistant") parts.push(`sender="${item.sender}"`);
  if (spread === "variant" || item.variant !== "plain") parts.push(`variant="${item.variant}"`);
  if (spread === "size" || item.size !== "m") parts.push(`size="${item.size}"`);
  if (item.depth) parts.push(`depth="${item.depth}"`);
  if (item.grouped) parts.push("grouped");
  const text = CHAT_MESSAGE_TEXT[item.sender];
  const attrs = parts.length > 0 ? ` ${parts.join(" ")}` : "";

  if (impl === "react") {
    const footer = item.withFooter && text.footer ? ` footer={<span>${text.footer}</span>}` : "";
    return [`<ChatMessage${attrs}${footer}>`, `  <p>${text.body}</p>`, `</ChatMessage>`].join("\n");
  }
  const footerLine =
    item.withFooter && text.footer
      ? [`  <div slot="footer"><span>${text.footer}</span></div>`]
      : [];
  return [
    `<article hkuiChatMessage${attrs}>`,
    `  <p>${text.body}</p>`,
    ...footerLine,
    `</article>`,
  ].join("\n");
}

export const chatMessageCode = (items: Values[], impl: Impl, spread: string | null) =>
  items.map((item) => block(item as unknown as ChatMessageValues, impl, spread)).join("\n\n");
