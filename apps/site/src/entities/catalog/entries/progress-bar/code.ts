// 미리보기에 놓인 프로그레스 바 예시를 구현마다 옮겨 쓸 코드로 바꾼다.
import type { Values } from "../../model/sandbox";
import type { Impl } from "../../model/types";
import { progressValue, type ProgressBarValues } from "./sandbox";

function block(item: ProgressBarValues, impl: Impl) {
  const value = progressValue(item.progress);
  const parts: string[] = [];
  if (value !== undefined) parts.push(impl === "react" ? `value={${value}}` : `value="${value}"`);
  parts.push('label="파일 올리는 중"');
  const attrs = parts.join(" ");
  if (impl === "react") return `<ProgressBar ${attrs} />`;
  return `<progress hkuiProgressBar ${value !== undefined ? 'max="100" ' : ""}${attrs}></progress>`;
}

export const progressBarCode = (items: Values[], impl: Impl) =>
  items.map((item) => block(item as unknown as ProgressBarValues, impl)).join("\n");
