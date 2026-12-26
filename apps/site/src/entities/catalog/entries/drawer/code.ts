// 미리보기에 놓인 드로어 예시를 구현마다 옮겨 쓸 코드로 바꾼다. 여는 버튼과 패널을 함께 적는다.
import type { Values } from "../../model/sandbox";
import type { Impl } from "../../model/types";
import { drawerId, type DrawerValues } from "./sandbox";

function block(item: DrawerValues, impl: Impl, spread: string | null) {
  // 여러 개를 펼쳐 놓으면 id가 겹치지 않게 펼친 축의 값을 붙인다.
  const id = drawerId(
    spread === "material" ? item.material : spread === "depth" ? item.depth : item.placement,
    spread !== null,
  );
  const side =
    spread === "placement" || item.placement !== "end" ? ` placement="${item.placement}"` : "";
  const material = item.material ? ` material="${item.material}"` : "";
  const depth = item.depth ? ` depth="${item.depth}"` : "";
  const open = `command="show-modal" commandfor="${id}"`;
  const close = `command="close" commandfor="${id}"`;
  if (impl === "react")
    return [
      `<Button variant="filled" ${open}>필터</Button>`,
      `<Drawer id="${id}"${side}${material}${depth} label="필터">`,
      `  <h2>필터</h2>`,
      `  <Button ${close}>닫기</Button>`,
      `</Drawer>`,
    ].join("\n");
  return [
    `<button hkuiButton variant="filled" ${open}>필터</button>`,
    `<dialog hkuiDrawer id="${id}"${side}${material}${depth} label="필터">`,
    `  <h2>필터</h2>`,
    `  <button hkuiButton ${close}>닫기</button>`,
    `</dialog>`,
  ].join("\n");
}

export const drawerCode = (items: Values[], impl: Impl, spread: string | null) =>
  items.map((item) => block(item as unknown as DrawerValues, impl, spread)).join("\n\n");
