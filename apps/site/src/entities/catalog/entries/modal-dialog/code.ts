// 미리보기에 놓인 모달 다이얼로그 예시를 구현마다 옮겨 쓸 코드로 바꾼다. 여는 버튼과 창을 함께 적는다.
import type { Values } from "../../model/sandbox";
import type { Impl } from "../../model/types";
import { MODAL_DIALOG_TEXT as T, type ModalDialogValues } from "./sandbox";

function block(item: ModalDialogValues, impl: Impl, spread: string | null) {
  // 기본값은 적지 않는다. 다만 펼쳐 비교하는 축은 줄마다 차이가 보이도록 늘 적는다.
  const size = spread === "size" || item.size !== "m" ? ` size="${item.size}"` : "";
  const placement =
    spread === "placement" || item.placement !== "center" ? ` placement="${item.placement}"` : "";
  const material = item.material ? ` material="${item.material}"` : "";
  const depth = item.depth ? ` depth="${item.depth}"` : "";
  const attrs = `${size}${placement}${material}${depth}`;
  const open = `command="show-modal" commandfor="${T.id}"`;
  const close = `command="close" commandfor="${T.id}"`;
  if (impl === "react")
    return [
      `<Button variant="filled" ${open}>${T.trigger}</Button>`,
      `<ModalDialog id="${T.id}"${attrs} label="${T.title}">`,
      `  <h2>${T.title}</h2>`,
      `  <p>${T.body}</p>`,
      `  <TextField name="name" aria-label="${T.field}" defaultValue="${T.value}" />`,
      `  <footer>`,
      `    <Button variant="outlined" ${close}>취소</Button>`,
      `    <Button ${close}>저장</Button>`,
      `  </footer>`,
      `</ModalDialog>`,
    ].join("\n");
  return [
    `<button hkuiButton variant="filled" ${open}>${T.trigger}</button>`,
    `<dialog hkuiModalDialog id="${T.id}"${attrs} label="${T.title}">`,
    `  <h2>${T.title}</h2>`,
    `  <p>${T.body}</p>`,
    `  <input hkuiTextField name="name" aria-label="${T.field}" value="${T.value}" />`,
    `  <footer>`,
    `    <button hkuiButton variant="outlined" ${close}>취소</button>`,
    `    <button hkuiButton ${close}>저장</button>`,
    `  </footer>`,
    `</dialog>`,
  ].join("\n");
}

export const modalDialogCode = (items: Values[], impl: Impl, spread: string | null = null) =>
  items.map((item) => block(item as unknown as ModalDialogValues, impl, spread)).join("\n\n");
