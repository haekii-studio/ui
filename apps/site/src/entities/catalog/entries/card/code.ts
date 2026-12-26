// 미리보기에 놓인 카드 예시를 구현마다 옮겨 쓸 코드로 바꾼다.
import contract from "@haekii-studio/ui/contract";
import type { Values } from "../../model/sandbox";
import type { Impl } from "../../model/types";
import { CARD_TEXT, type CardValues } from "./sandbox";

const defaultOf = (name: "variant" | "size" | "material") => {
  const attribute = contract.card[name];
  return attribute.kind === "enum" ? attribute.default : null;
};

function block(item: CardValues, impl: Impl, spread: string | null) {
  const T = CARD_TEXT;
  const look: string[] = [];
  for (const name of ["variant", "size", "material"] as const) {
    if (spread === name || item[name] !== defaultOf(name)) look.push(`${name}="${item[name]}"`);
  }
  if (item.depth) look.push(`depth="${item.depth}"`);
  const hostAttrs = look.length > 0 ? ` ${look.join(" ")}` : "";
  const linkClass = impl === "react" ? 'className="hkui-card-link"' : 'class="hkui-card-link"';
  const title = item.link ? `<a ${linkClass} href="${T.href}">${T.title}</a>` : T.title;
  if (impl === "react") {
    const props = [...look];
    if (item.media) props.push(`media={<img src="cover.jpg" alt="" />}`);
    props.push(`header={${item.link ? title : `"${T.title}"`}}`);
    if (item.footer) props.push(`footer="${T.footer}"`);
    return [`<Card ${props.filter(Boolean).join(" ")}>`, `  <p>${T.body}</p>`, `</Card>`].join(
      "\n",
    );
  }
  const lines = [];
  if (item.media) lines.push(`  <img slot="media" src="cover.jpg" alt="" />`);
  lines.push(`  <h3 slot="header">${title}</h3>`, `  <p>${T.body}</p>`);
  if (item.footer) lines.push(`  <div slot="footer">${T.footer}</div>`);
  return [`<article hkuiCard${hostAttrs}>`, ...lines, `</article>`].join("\n");
}

export const cardCode = (items: Values[], impl: Impl, spread: string | null) =>
  items.map((item) => block(item as unknown as CardValues, impl, spread)).join("\n\n");
