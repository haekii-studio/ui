// 미리보기에 놓인 사이드바 예시를 구현마다 옮겨 쓸 코드로 바꾼다.
import type { Values } from "../../model/sandbox";
import type { Impl } from "../../model/types";
import {
  sidebarNavigationData,
  type SidebarNavigationLink,
  type SidebarNavigationValues,
} from "./sandbox";

const HTML_ICON = '<svg class="hkui-sidebar-navigation-icon" aria-hidden="true">…</svg>';
const REACT_ICON = "<svg>…</svg>";

const pad = (depth: number) => "  ".repeat(depth);

/** Angular 항목 하나(li). 라우터 링크로 적는다. */
function angularItem(link: SidebarNavigationLink, depth: number): string[] {
  const attrs = ['class="hkui-sidebar-navigation-item"'];
  if (link.disabled) attrs.push('role="link"', 'aria-disabled="true"');
  else attrs.push(`routerLink="${link.href}"`);
  if (link.current) attrs.push('aria-current="page"');
  const lines = [
    `${pad(depth)}<li>`,
    `${pad(depth + 1)}<a ${attrs.join(" ")}>`,
    ...(link.icon ? [`${pad(depth + 2)}${HTML_ICON}`] : []),
    `${pad(depth + 2)}<span class="hkui-sidebar-navigation-label">${link.label}</span>`,
    ...(link.badge
      ? [`${pad(depth + 2)}<span class="hkui-sidebar-navigation-badge">${link.badge}</span>`]
      : []),
    ...(link.end
      ? [`${pad(depth + 2)}<span class="hkui-sidebar-navigation-end">${link.end}</span>`]
      : []),
    `${pad(depth + 1)}</a>`,
  ];
  if (link.items) lines.push(...angularList(link.items, depth + 1));
  lines.push(`${pad(depth)}</li>`);
  return lines;
}

function angularList(links: readonly SidebarNavigationLink[], depth: number) {
  return [
    `${pad(depth)}<ul class="hkui-sidebar-navigation-list">`,
    ...links.flatMap((link) => angularItem(link, depth + 1)),
    `${pad(depth)}</ul>`,
  ];
}

function angularBlock(item: SidebarNavigationValues, attrs: string) {
  const data = sidebarNavigationData(item);
  const body = data.groups.flatMap((group) => {
    const list = angularList(group.items, 3);
    if (!group.heading)
      return ['    <div class="hkui-sidebar-navigation-group">', ...list, "    </div>"];
    if (group.collapsible)
      return [
        '    <details class="hkui-sidebar-navigation-group" open>',
        `      <summary class="hkui-sidebar-navigation-heading">${group.heading}</summary>`,
        ...list,
        "    </details>",
      ];
    return [
      `    <section class="hkui-sidebar-navigation-group" aria-labelledby="nav-${group.id}">`,
      `      <h2 id="nav-${group.id}" class="hkui-sidebar-navigation-heading">${group.heading}</h2>`,
      ...list,
      "    </section>",
    ];
  });
  return [
    `<nav hkuiSidebarNavigation${attrs}>`,
    ...(data.header ? [`  <div class="hkui-sidebar-navigation-header">${data.header}</div>`] : []),
    '  <div class="hkui-sidebar-navigation-body">',
    ...body,
    "  </div>",
    ...(data.footer
      ? [
          '  <div class="hkui-sidebar-navigation-footer">',
          ...angularList([data.footer], 2),
          "  </div>",
        ]
      : []),
    "</nav>",
  ].join("\n");
}

/** React 항목 데이터 한 줄(또는 하위 메뉴가 있으면 여러 줄). */
function reactItem(link: SidebarNavigationLink, depth: number): string[] {
  const fields = [`label: "${link.label}"`, `href: "${link.href}"`];
  if (link.icon) fields.push(`icon: ${REACT_ICON}`);
  if (link.badge) fields.push(`badge: "${link.badge}"`);
  if (link.end) fields.push(`end: "${link.end}"`);
  if (link.current) fields.push("current: true");
  if (link.disabled) fields.push("disabled: true");
  if (!link.items) return [`${pad(depth)}{ ${fields.join(", ")} },`];
  return [
    `${pad(depth)}{`,
    ...fields.map((field) => `${pad(depth + 1)}${field},`),
    `${pad(depth + 1)}items: [`,
    ...link.items.flatMap((child) => reactItem(child, depth + 2)),
    `${pad(depth + 1)}],`,
    `${pad(depth)}},`,
  ];
}

function reactBlock(item: SidebarNavigationValues, attrs: string) {
  const data = sidebarNavigationData(item);
  const props = attrs
    ? attrs
        .trim()
        .split(" ")
        .map((attr) => `  ${attr}`)
    : [];
  if (data.header) props.push(`  header="${data.header}"`);
  if (data.footer) {
    const footer = data.footer;
    props.push(
      "  footer={",
      '    <ul className="hkui-sidebar-navigation-list">',
      `      <SidebarNavigationItem href="${footer.href}" icon={${REACT_ICON}}>`,
      `        ${footer.label}`,
      "      </SidebarNavigationItem>",
      "    </ul>",
      "  }",
    );
  }
  const groups = data.groups.flatMap((group) => [
    "    {",
    ...(group.heading ? [`      label: "${group.heading}",`] : []),
    ...(group.collapsible ? ["      collapsible: true,"] : []),
    "      items: [",
    ...group.items.flatMap((link) => reactItem(link, 4)),
    "      ],",
    "    },",
  ]);
  return ["<SidebarNavigation", ...props, "  groups={[", ...groups, "  ]}", "/>"].join("\n");
}

function block(item: SidebarNavigationValues, impl: Impl, spread: string | null) {
  // 기본값은 적지 않는다. 다만 펼쳐 비교하는 축은 줄마다 차이가 보이도록 늘 적는다.
  const parts: string[] = [];
  if (spread === "size" || item.size !== "m") parts.push(`size="${item.size}"`);
  if (item.depth) parts.push(`depth="${item.depth}"`);
  if (item.collapsed) parts.push("collapsed");
  const attrs = parts.length > 0 ? ` ${parts.join(" ")}` : "";
  return impl === "react" ? reactBlock(item, attrs) : angularBlock(item, attrs);
}

export const sidebarNavigationCode = (items: Values[], impl: Impl, spread: string | null) =>
  items.map((item) => block(item as unknown as SidebarNavigationValues, impl, spread)).join("\n\n");
