// 미리보기에 놓인 브레드크럼 예시를 구현마다 옮겨 쓸 코드로 바꾼다.
import type { Values } from "../../model/sandbox";
import type { Impl } from "../../model/types";
import { breadcrumbEntries, type BreadcrumbValues } from "./sandbox";

function block(item: BreadcrumbValues, impl: Impl, spread: string | null) {
  const attrs = spread === "size" || item.size !== "m" ? ` size="${item.size}"` : "";
  const entries = breadcrumbEntries(item);
  if (impl === "react") {
    const lines = entries.map((entry) =>
      entry.href
        ? `    { label: "${entry.label}", href: "${entry.href}" },`
        : `    { label: "${entry.label}" },`,
    );
    return [`<Breadcrumb${attrs}`, "  items={[", ...lines, "  ]}", "/>"].join("\n");
  }
  const lines = entries.map((entry) =>
    entry.href
      ? `    <li><a routerLink="${entry.href}">${entry.label}</a></li>`
      : `    <li><span aria-current="page">${entry.label}</span></li>`,
  );
  return [`<nav hkuiBreadcrumb${attrs}>`, "  <ol>", ...lines, "  </ol>", "</nav>"].join("\n");
}

export const breadcrumbCode = (items: Values[], impl: Impl, spread: string | null) =>
  items.map((item) => block(item as unknown as BreadcrumbValues, impl, spread)).join("\n\n");
