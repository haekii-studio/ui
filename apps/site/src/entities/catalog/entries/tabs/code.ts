// 미리보기에 놓인 탭 예시를 구현마다 옮겨 쓸 코드로 바꾼다.
import type { Values } from "../../model/sandbox";
import type { Impl } from "../../model/types";
import { tabsData, type TabsEntry, type TabsValues } from "./sandbox";

const HTML_ICON = '<svg aria-hidden="true">…</svg>';
const REACT_ICON = "<svg>…</svg>";

/** Angular 탭 하나의 안쪽(아이콘·이름·배지). */
function angularTabInner(tab: TabsEntry) {
  const parts: string[] = [];
  if (tab.icon) parts.push(HTML_ICON);
  parts.push(tab.label);
  if (tab.badge) parts.push(`<span hkuiBadge size="s" color="brand">${tab.badge}</span>`);
  return parts.join("");
}

function angularBlock(item: TabsValues, attrs: string) {
  const data = tabsData(item);
  const tabs = data.tabs.map(
    (tab) =>
      `    <button hkuiTabsTab value="${tab.value}"${tab.disabled ? " disabled" : ""}>${angularTabInner(tab)}</button>`,
  );
  const panels = data.tabs
    .filter((tab) => tab.content)
    .map((tab) => `  <div hkuiTabsPanel value="${tab.value}">${tab.content}</div>`);
  return [
    `<div hkuiTabs label="${data.label}"${attrs} [(value)]="${item.set === "period" ? "period" : "view"}">`,
    "  <div hkuiTabsList>",
    ...tabs,
    "  </div>",
    ...panels,
    "</div>",
  ].join("\n");
}

function reactBlock(item: TabsValues, attrs: string) {
  const data = tabsData(item);
  const rows = data.tabs.map((tab) => {
    const fields = [`value: "${tab.value}"`, `label: "${tab.label}"`];
    if (tab.icon) fields.push(`icon: ${REACT_ICON}`);
    if (tab.badge) fields.push(`badge: <Badge size="s" color="brand">${tab.badge}</Badge>`);
    if (tab.disabled) fields.push("disabled: true");
    if (tab.content) fields.push(`content: "${tab.content}"`);
    return `    { ${fields.join(", ")} },`;
  });
  const props = [
    `label="${data.label}"`,
    `defaultValue="${data.value}"`,
    ...attrs.trim().split(" "),
  ]
    .filter(Boolean)
    .map((prop) => `  ${prop}`);
  return ["<Tabs", ...props, "  items={[", ...rows, "  ]}", "/>"].join("\n");
}

function block(item: TabsValues, impl: Impl, spread: string | null) {
  // 기본값은 적지 않는다. 다만 펼쳐 비교하는 축은 줄마다 차이가 보이도록 늘 적는다.
  const parts: string[] = [];
  if (spread === "variant" || item.variant !== "plain") parts.push(`variant="${item.variant}"`);
  if (spread === "size" || item.size !== "m") parts.push(`size="${item.size}"`);
  if (spread === "orientation" || item.orientation !== "horizontal")
    parts.push(`orientation="${item.orientation}"`);
  if (item.depth) parts.push(`depth="${item.depth}"`);
  const attrs = parts.length ? ` ${parts.join(" ")}` : "";
  if (impl === "react") return reactBlock(item, attrs);
  return angularBlock(item, attrs);
}

export const tabsCode = (items: Values[], impl: Impl, spread: string | null) =>
  items.map((item) => block(item as unknown as TabsValues, impl, spread)).join("\n\n");
