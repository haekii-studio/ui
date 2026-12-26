// 미리보기에 놓인 토스트 예시를 구현마다 옮겨 쓸 코드로 바꾼다. 알림판을 두는 곳과 띄우는 곳을 함께 적는다.
import type { Values } from "../../model/sandbox";
import type { Impl } from "../../model/types";
import { toastText, type ToastValues } from "./sandbox";

function options(item: ToastValues, indent: string, spread: string | null) {
  const text = toastText(item.color);
  const lines = [`title: "${text.title}",`, `description: "${text.description}",`];
  // 기본값은 적지 않는다. 다만 펼쳐 비교하는 축은 줄마다 차이가 보이도록 늘 적는다.
  if (spread === "color" || item.color !== "neutral") lines.push(`color: "${item.color}",`);
  if (item.material) lines.push(`material: "${item.material}",`);
  if (item.depth) lines.push(`depth: "${item.depth}",`);
  if (item.action) lines.push(`action: { label: "${text.action}", onClick: undo },`);
  return lines.map((line) => `${indent}${line}`).join("\n");
}

function block(item: ToastValues, impl: Impl, spread: string | null) {
  if (impl === "react")
    return [
      `// 앱을 한 번 감싼다`,
      `<ToastProvider>{children}</ToastProvider>`,
      ``,
      `const toast = useToast();`,
      `toast.show({`,
      options(item, "  ", spread),
      `});`,
    ].join("\n");
  return [
    `<!-- 앱 템플릿에 한 번 둔다 -->`,
    `<hkui-toaster />`,
    ``,
    `inject(HkuiToastService).show({`,
    options(item, "  ", spread),
    `});`,
  ].join("\n");
}

export const toastCode = (items: Values[], impl: Impl, spread: string | null = null) =>
  items.map((item) => block(item as unknown as ToastValues, impl, spread)).join("\n\n");
