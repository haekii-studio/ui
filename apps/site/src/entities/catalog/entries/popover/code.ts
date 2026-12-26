// 미리보기에 놓인 팝오버 예시를 구현마다 옮겨 쓸 코드로 바꾼다. 여는 버튼과 면을 함께 적는다.
import type { Values } from "../../model/sandbox";
import type { Impl } from "../../model/types";
import { POPOVER_BODY, type PopoverValues } from "./sandbox";

function block(item: PopoverValues, impl: Impl, spread: string | null) {
  const body = `  <p>${POPOVER_BODY}</p>`;
  const placement =
    spread === "placement" || item.placement !== "bottom" ? ` placement="${item.placement}"` : "";
  const material = item.material ? ` material="${item.material}"` : "";
  const depth = item.depth ? ` depth="${item.depth}"` : "";
  const attrs = `${placement}${material}${depth}`;
  if (impl === "react")
    return [
      `<Button variant="filled" popoverTarget="view-options">${item.trigger}</Button>`,
      `<Popover id="view-options"${attrs} label="${item.trigger}">`,
      body,
      `</Popover>`,
    ].join("\n");
  return [
    `<button hkuiButton variant="filled" popovertarget="view-options">${item.trigger}</button>`,
    `<div hkuiPopover id="view-options"${attrs} label="${item.trigger}">`,
    body,
    `</div>`,
  ].join("\n");
}

export const popoverCode = (items: Values[], impl: Impl, spread: string | null = null) =>
  items.map((item) => block(item as unknown as PopoverValues, impl, spread)).join("\n\n");
