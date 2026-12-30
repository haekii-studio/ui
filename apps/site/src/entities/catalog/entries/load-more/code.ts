// 미리보기에 놓인 더 보기 버튼 예시를 구현별 코드로 바꾼다.
import type { Values } from "../../model/sandbox";
import type { Impl } from "../../model/types";
import type { LoadMoreValues } from "./sandbox";

function block(item: LoadMoreValues, impl: Impl, spread: string | null) {
  const attrs: string[] = [];
  if (spread === "size" || item.size !== "m") attrs.push(`size="${item.size}"`);
  if (item.align !== "center") attrs.push(`align="${item.align}"`);

  const loaded = item.exhausted ? 48 : 20;
  if (impl === "react") {
    if (item.showProgress) attrs.push(`loadedCount={${loaded}}`, "totalCount={48}");
    attrs.push("batchSize={20}");
    if (item.loading) attrs.push("loading");
    if (item.exhausted) attrs.push("hasMore={false}");
    attrs.push("onLoadMore={handleLoadMore}");
    return ["<LoadMore", ...attrs.map((attr) => `  ${attr}`), "/>"].join("\n");
  }

  if (item.showProgress) attrs.push(`[loadedCount]="${loaded}"`, '[totalCount]="48"');
  attrs.push('[batchSize]="20"');
  if (item.loading) attrs.push("loading");
  if (item.exhausted) attrs.push('[hasMore]="false"');
  attrs.push('(loadMore)="handleLoadMore()"');
  return ["<div hkuiLoadMore", ...attrs.map((attr) => `  ${attr}`), "></div>"].join("\n");
}

export const loadMoreCode = (items: Values[], impl: Impl, spread: string | null) =>
  items.map((item) => block(item as unknown as LoadMoreValues, impl, spread)).join("\n\n");
