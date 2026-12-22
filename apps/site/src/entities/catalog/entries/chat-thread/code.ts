import type { Values } from "../../model/sandbox";
import type { Impl } from "../../model/types";
import { CHAT_THREAD_TEXT, type ChatThreadValues } from "./sandbox";

function block(item: ChatThreadValues, impl: Impl, spread: string | null) {
  const T = CHAT_THREAD_TEXT;
  const parts: string[] = [];
  if (spread === "size" || item.size !== "m") parts.push(`size="${item.size}"`);
  if (item.empty) parts.push("empty");
  parts.push(`label="${T.label}"`);
  const attrs = parts.length > 0 ? ` ${parts.join(" ")}` : "";

  if (impl === "react") {
    if (item.empty) {
      return [
        `<ChatThread${attrs}`,
        `  emptyContent={<strong>${T.emptyTitle}</strong>}`,
        `  composer={<ChatComposer placeholder="${T.placeholder}" />}`,
        `/>`,
      ].join("\n");
    }
    return [
      `<ChatThread${attrs} composer={<ChatComposer placeholder="${T.placeholder}" />}>`,
      `  <ChatMessage sender="user"><p>${T.userMessage}</p></ChatMessage>`,
      `  <ChatMessage sender="assistant"><p>${T.assistantMessage}</p></ChatMessage>`,
      `</ChatThread>`,
    ].join("\n");
  }

  if (item.empty) {
    return [
      `<section hkuiChatThread${attrs}>`,
      `  <div slot="empty"><strong>${T.emptyTitle}</strong></div>`,
      `  <div slot="composer"><div hkuiChatComposer placeholder="${T.placeholder}"></div></div>`,
      `</section>`,
    ].join("\n");
  }
  return [
    `<section hkuiChatThread${attrs}>`,
    `  <article hkuiChatMessage sender="user"><p>${T.userMessage}</p></article>`,
    `  <article hkuiChatMessage sender="assistant"><p>${T.assistantMessage}</p></article>`,
    `  <div slot="composer"><div hkuiChatComposer placeholder="${T.placeholder}"></div></div>`,
    `</section>`,
  ].join("\n");
}

export const chatThreadCode = (items: Values[], impl: Impl, spread: string | null) =>
  items.map((item) => block(item as unknown as ChatThreadValues, impl, spread)).join("\n\n");
