// 미리보기에 놓인 바텀 시트 예시를 구현마다 옮겨 쓸 코드로 바꾼다. 여는 버튼과 시트를 함께 적는다.
// 뒤 화면을 함께 쓰는 비모달은 command로 열 수 없어 버튼이 show()를 부른다.
import type { Values } from "../../model/sandbox";
import type { Impl } from "../../model/types";
import { BOTTOM_SHEET_TEXT as T, bottomSheetOptions, type BottomSheetValues } from "./sandbox";

function block(item: BottomSheetValues, impl: Impl) {
  const options = bottomSheetOptions(item);
  const backdrop = item.backdrop !== "dimmed" ? ` backdrop="${item.backdrop}"` : "";
  const material = item.material ? ` material="${item.material}"` : "";
  const depth = item.depth ? ` depth="${item.depth}"` : "";
  const close = `command="close" commandfor="${T.id}"`;
  const wide = impl === "react" ? 'style={{ width: "100%" }}' : 'style="width: 100%"';
  if (impl === "react") {
    const open = item.nonModal
      ? "onClick={() => sheet.current?.show()}"
      : `command="show-modal" commandfor="${T.id}"`;
    return [
      `<Button variant="filled" ${open}>${T.trigger}</Button>`,
      `<BottomSheet${item.nonModal ? " ref={sheet}" : ""} id="${T.id}"${backdrop}${material}${depth}${item.nonModal ? " nonModal" : ""} label="${T.title}">`,
      `  <h2>${T.title}</h2>`,
      `  <p>${T.body}</p>`,
      ...options.map((option) => `  <Button variant="plain" ${wide} ${close}>${option}</Button>`),
      `</BottomSheet>`,
    ].join("\n");
  }
  const open = item.nonModal
    ? '(click)="sheet.show()"'
    : `command="show-modal" commandfor="${T.id}"`;
  return [
    `<button hkuiButton variant="filled" ${open}>${T.trigger}</button>`,
    `<dialog hkuiBottomSheet${item.nonModal ? " #sheet" : ""} id="${T.id}"${backdrop}${material}${depth}${item.nonModal ? " nonModal" : ""} label="${T.title}">`,
    `  <h2>${T.title}</h2>`,
    `  <p>${T.body}</p>`,
    ...options.map(
      (option) => `  <button hkuiButton variant="plain" ${wide} ${close}>${option}</button>`,
    ),
    `</dialog>`,
  ].join("\n");
}

export const bottomSheetCode = (items: Values[], impl: Impl) =>
  items.map((item) => block(item as unknown as BottomSheetValues, impl)).join("\n\n");
