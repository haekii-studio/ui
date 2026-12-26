// 미리보기에 놓인 드롭다운 메뉴 예시를 구현마다 옮겨 쓸 코드로 바꾼다.
import type { Values } from "../../model/sandbox";
import type { Impl } from "../../model/types";
import type { DropdownMenuValues } from "./sandbox";

function block(item: DropdownMenuValues, impl: Impl, spread: string | null) {
  const parts = ['label="작업"'];
  // 기본값은 적지 않는다. 다만 펼쳐 비교하는 축은 줄마다 차이가 보이도록 늘 적는다.
  if (spread === "variant" || item.variant !== "outlined") parts.push(`variant="${item.variant}"`);
  if (spread === "size" || item.size !== "m") parts.push(`size="${item.size}"`);
  if (item.material) parts.push(`material="${item.material}"`);
  if (item.depth) parts.push(`depth="${item.depth}"`);
  if (spread === "presentation" || item.presentation !== "auto")
    parts.push(`presentation="${item.presentation}"`);
  const attrs = parts.join(" ");
  if (impl === "react") return `<DropdownMenu ${attrs} items={actions} onSelect={run} />`;
  return `<hkui-dropdown-menu ${attrs} [items]="actions" (itemSelected)="run($event)" />`;
}

export const dropdownMenuCode = (items: Values[], impl: Impl, spread: string | null = null) =>
  items.map((item) => block(item as unknown as DropdownMenuValues, impl, spread)).join("\n\n");
