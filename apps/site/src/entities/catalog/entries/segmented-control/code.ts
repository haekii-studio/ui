// 무대에 놓인 세그먼트 컨트롤 견본을 구현마다 옮겨 쓸 코드로 바꾼다.
import type { Values } from "../../model/sandbox";
import type { Impl } from "../../model/types";
import { SEGMENT_SETS, type SegmentedControlValues } from "./sandbox";

function block(item: SegmentedControlValues, impl: Impl, spread: string | null) {
  const set = SEGMENT_SETS[item.set];
  const parts = [`label="${set.label}"`];
  if (spread === "size" || item.size !== "m") parts.push(`size="${item.size}"`);
  if (spread === "fit" || (item.fit && item.fit !== "equal")) parts.push(`fit="${item.fit}"`);
  if (item.depth) parts.push(`depth="${item.depth}"`);
  if (item.fullWidth)
    parts.push(impl === "react" ? 'style={{ width: "100%" }}' : 'style="width: 100%"');
  if (item.disabled) parts.push("disabled");
  const attrs = parts.join(" ");
  if (impl === "react") return `<SegmentedControl ${attrs} options={${item.set}Options} />`;
  return `<hkui-segmented-control ${attrs} [options]="${item.set}Options" />`;
}

export const segmentedControlCode = (items: Values[], impl: Impl, spread: string | null) =>
  items.map((item) => block(item as unknown as SegmentedControlValues, impl, spread)).join("\n\n");
