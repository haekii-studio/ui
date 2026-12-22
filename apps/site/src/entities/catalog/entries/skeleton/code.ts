// 무대에 놓인 스켈레톤 견본을 구현마다 옮겨 쓸 코드로 바꾼다. 불러오는 영역으로 감싸 적는다.
import type { Values } from "../../model/sandbox";
import type { Impl } from "../../model/types";
import { skeletonWidth, type SkeletonValues } from "./sandbox";

function line(item: SkeletonValues, impl: Impl, spread: string | null) {
  const parts: string[] = [];
  if (spread === "shape" || item.shape !== "text") parts.push(`shape="${item.shape}"`);
  const width = skeletonWidth(item.shape);
  if (width) parts.push(`width="${width}"`);
  const attrs = parts.length > 0 ? ` ${parts.join(" ")}` : "";
  if (impl === "react") return `  <Skeleton${attrs} />`;
  return `  <div hkuiSkeleton${attrs}></div>`;
}

export const skeletonCode = (items: Values[], impl: Impl, spread: string | null) =>
  [
    `<section aria-busy="true" aria-label="프로젝트 불러오는 중">`,
    ...items.map((item) => line(item as unknown as SkeletonValues, impl, spread)),
    `</section>`,
  ].join("\n");
