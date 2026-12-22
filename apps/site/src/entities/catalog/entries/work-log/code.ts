import type { Values } from "../../model/sandbox";
import type { Impl } from "../../model/types";
import { WORK_LOG_DATA, type WorkLogValues } from "./sandbox";

function block(item: WorkLogValues, impl: Impl, spread: string | null) {
  const data = WORK_LOG_DATA[item.status];
  const parts: string[] = [`summary="${data.summary}"`];
  if (spread === "status" || item.status !== "done") parts.push(`status="${item.status}"`);
  if (spread === "size" || item.size !== "m") parts.push(`size="${item.size}"`);
  if (item.open) parts.push(impl === "react" ? "defaultOpen" : "open");
  const attrs = ` ${parts.join(" ")}`;

  if (impl === "react") {
    const items = data.items
      .map(
        (entry) =>
          `    { label: ${JSON.stringify(entry.label)}, status: "${entry.status}", meta: "${entry.meta}" },`,
      )
      .join("\n");
    return [`<WorkLog${attrs}`, `  items={[`, items, `  ]}`, `/>`].join("\n");
  }
  const rows = data.items.map(
    (entry) =>
      `  <li class="hkui-work-log-item" data-status="${entry.status}"><div class="hkui-work-log-item-content"><div class="hkui-work-log-item-row"><span class="hkui-work-log-item-label">${entry.label}</span><span class="hkui-work-log-item-meta">${entry.meta}</span></div></div></li>`,
  );
  return [`<details hkuiWorkLog${attrs}>`, ...rows, `</details>`].join("\n");
}

export const workLogCode = (items: Values[], impl: Impl, spread: string | null) =>
  items.map((item) => block(item as unknown as WorkLogValues, impl, spread)).join("\n\n");
