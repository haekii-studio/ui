// 미리보기에 놓인 페이지네이션 예시를 구현별 코드로 바꾼다.
import type { Values } from "../../model/sandbox";
import type { Impl } from "../../model/types";
import type { PaginationValues } from "./sandbox";

function block(item: PaginationValues, impl: Impl, spread: string | null) {
  const attrs: string[] = [];
  if (item.mode === "cursor") attrs.push('mode="cursor"');
  if (spread === "size" || item.size !== "m") attrs.push(`size="${item.size}"`);
  if (item.border !== "top") attrs.push(`border="${item.border}"`);
  if (item.disabled) attrs.push("disabled");

  if (impl === "react") {
    if (item.mode === "cursor") {
      attrs.push("loadedCount={25}", "totalItems={120}", "hasPrevious={false}", "hasNext={true}");
    } else {
      attrs.push("totalItems={120}", "defaultPage={1}", "defaultPageSize={25}");
      if (item.showPageSize) attrs.push("pageSizeOptions={[10, 25, 50, 100]}");
    }
    return ["<Pagination", ...attrs.map((attr) => `  ${attr}`), "/>"].join("\n");
  }

  if (item.mode === "cursor") {
    attrs.push(
      '[loadedCount]="25"',
      '[totalItems]="120"',
      '[hasPrevious]="false"',
      '[hasNext]="true"',
    );
  } else {
    attrs.push('[(page)]="page"', '[totalItems]="120"', '[(pageSize)]="pageSize"');
    if (item.showPageSize) attrs.push('[pageSizeOptions]="[10, 25, 50, 100]"');
  }
  return ["<nav hkuiPagination", ...attrs.map((attr) => `  ${attr}`), "></nav>"].join("\n");
}

export const paginationCode = (items: Values[], impl: Impl, spread: string | null) =>
  items.map((item) => block(item as unknown as PaginationValues, impl, spread)).join("\n\n");
