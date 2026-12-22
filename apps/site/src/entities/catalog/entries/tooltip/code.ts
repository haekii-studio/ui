// 미리보기에 놓인 툴팁 예시를 구현마다 옮겨 쓸 코드로 바꾼다. 아이콘 전용 버튼을 감싼다.
import type { Values } from "../../model/sandbox";
import type { Impl } from "../../model/types";
import type { TooltipValues } from "./sandbox";

function block(item: TooltipValues, impl: Impl) {
  if (impl === "react")
    return [
      `<Tooltip content="${item.text}">`,
      `  <Button variant="filled" aria-label="${item.text}">`,
      `    <SearchIcon aria-hidden />`,
      `  </Button>`,
      `</Tooltip>`,
    ].join("\n");
  return [
    `<button hkuiButton variant="filled" aria-label="${item.text}" hkuiTooltip="${item.text}">`,
    `  <svg aria-hidden="true">…</svg>`,
    `</button>`,
  ].join("\n");
}

export const tooltipCode = (items: Values[], impl: Impl) =>
  items.map((item) => block(item as unknown as TooltipValues, impl)).join("\n\n");
