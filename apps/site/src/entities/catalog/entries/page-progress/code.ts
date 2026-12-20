// 미리보기에 놓인 페이지 진행 막대 예시를 구현마다 옮겨 쓸 코드로 바꾼다.
import type { Values } from "../../model/sandbox";
import type { Impl } from "../../model/types";
import { pageProgressActive, type PageProgressValues } from "./sandbox";

function block(item: PageProgressValues, impl: Impl) {
  const parts: string[] = [];
  if (pageProgressActive(item.state)) {
    parts.push(impl === "angular" ? '[active]="true"' : "active");
  }
  if (item.color && item.color !== "brand") {
    parts.push(`color="${item.color}"`);
  }
  parts.push('label="페이지를 불러오는 중"');
  const attrs = parts.join(" ");
  if (impl === "wc") return `<hkui-page-progress ${attrs}></hkui-page-progress>`;
  if (impl === "react") return `<PageProgress ${attrs} />`;
  return `<div hkuiPageProgress ${attrs}></div>`;
}

export const pageProgressCode = (items: Values[], impl: Impl) =>
  items.map((item) => block(item as unknown as PageProgressValues, impl)).join("\n");
