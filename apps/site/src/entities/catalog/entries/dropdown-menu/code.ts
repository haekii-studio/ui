// 미리보기에 놓인 드롭다운 메뉴 예시를 구현마다 옮겨 쓸 코드로 바꾼다.
import type { Values } from "../../model/sandbox";
import type { Impl } from "../../model/types";
import { MENU_ITEMS, type DropdownMenuValues } from "./sandbox";

function block(item: DropdownMenuValues, impl: Impl, spread: string | null) {
  const parts = ['label="작업"'];
  // 기본값은 적지 않는다. 다만 펼쳐 비교하는 축은 줄마다 차이가 보이도록 늘 적는다.
  if (spread === "variant" || item.variant !== "outlined") parts.push(`variant="${item.variant}"`);
  if (spread === "size" || item.size !== "m") parts.push(`size="${item.size}"`);
  if (item.material) parts.push(`material="${item.material}"`);
  if (spread === "presentation" || item.presentation !== "auto")
    parts.push(`presentation="${item.presentation}"`);
  const attrs = parts.join(" ");
  if (impl === "wc") {
    const children = MENU_ITEMS.map((entry) =>
      entry === "separator"
        ? "  <hr />"
        : `  <option value="${entry.value}"${entry.disabled ? " disabled" : ""}${
            entry.color ? ` data-color="${entry.color}"` : ""
          }>${entry.label}</option>`,
    ).join("\n");
    return `<hkui-dropdown-menu ${attrs}>\n${children}\n</hkui-dropdown-menu>`;
  }
  if (impl === "react") return `<DropdownMenu ${attrs} items={actions} onSelect={run} />`;
  return `<hkui-dropdown-menu ${attrs} [items]="actions" (itemSelected)="run($event)" />`;
}

export const dropdownMenuCode = (items: Values[], impl: Impl, spread: string | null = null) =>
  items.map((item) => block(item as unknown as DropdownMenuValues, impl, spread)).join("\n\n");
