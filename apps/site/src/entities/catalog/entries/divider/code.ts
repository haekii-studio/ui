// 미리보기에 놓인 구분선 예시를 구현마다 옮겨 쓸 코드로 바꾼다. 세로선은 나누는 양옆 글과 함께 적는다.
import type { Values } from "../../model/sandbox";
import type { Impl } from "../../model/types";
import { DIVIDER_TEXT, type DividerValues } from "./sandbox";

function block(item: DividerValues, impl: Impl, spread: string | null) {
  const vertical = item.orientation === "vertical";
  const orientation =
    spread === "orientation" || vertical ? ` orientation="${item.orientation}"` : "";
  const variant =
    spread === "variant" || item.variant !== "solid" ? ` variant="${item.variant}"` : "";
  const attrs = orientation + variant;
  const label = !vertical && item.label ? `<span>${DIVIDER_TEXT.label}</span>` : "";
  const line =
    impl === "react"
      ? label
        ? `<Divider${attrs}>${label}</Divider>`
        : `<Divider${attrs} />`
      : label || vertical
        ? `<div hkuiDivider${attrs}>${label}</div>`
        : `<hr hkuiDivider${attrs} />`;
  if (!vertical) return line;
  const [before, after] = DIVIDER_TEXT.sides;
  const style =
    impl === "react"
      ? `style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}`
      : `style="${DIVIDER_TEXT.rowStyle}"`;
  return [
    `<div ${style}>`,
    `  <span>${before}</span>`,
    `  ${line}`,
    `  <span>${after}</span>`,
    `</div>`,
  ].join("\n");
}

export const dividerCode = (items: Values[], impl: Impl, spread: string | null) =>
  items.map((item) => block(item as unknown as DividerValues, impl, spread)).join("\n\n");
