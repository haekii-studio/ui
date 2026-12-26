// 미리보기에 놓인 얼럿 다이얼로그 예시를 구현마다 옮겨 쓸 코드로 바꾼다. 여는 버튼과 창을 함께 적는다.
// 취소 버튼을 앞에 두어, 열 때 처음 초점이 취소에 가게 한다.
import type { Values } from "../../model/sandbox";
import type { Impl } from "../../model/types";
import { ALERT_DIALOG_TEXT as T, type AlertDialogValues } from "./sandbox";

function block(item: AlertDialogValues, impl: Impl) {
  const open = `command="show-modal" commandfor="${T.id}"`;
  const close = `command="close" commandfor="${T.id}"`;
  const material = item.material ? ` material="${item.material}"` : "";
  const depth = item.depth ? ` depth="${item.depth}"` : "";
  const attrs = `${material}${depth}`;
  if (impl === "react")
    return [
      `<Button color="danger" variant="filled" ${open}>${T.trigger}</Button>`,
      `<AlertDialog id="${T.id}"${attrs} label="${T.label}" describedBy="${T.bodyId}">`,
      `  <h2>${T.title}</h2>`,
      `  <p id="${T.bodyId}">${T.body}</p>`,
      `  <footer>`,
      `    <Button variant="outlined" ${close}>취소</Button>`,
      `    <Button color="danger" ${close}>${T.confirm}</Button>`,
      `  </footer>`,
      `</AlertDialog>`,
    ].join("\n");
  return [
    `<button hkuiButton color="danger" variant="filled" ${open}>${T.trigger}</button>`,
    `<dialog hkuiAlertDialog id="${T.id}"${attrs} label="${T.label}" describedBy="${T.bodyId}">`,
    `  <h2>${T.title}</h2>`,
    `  <p id="${T.bodyId}">${T.body}</p>`,
    `  <footer>`,
    `    <button hkuiButton variant="outlined" ${close}>취소</button>`,
    `    <button hkuiButton color="danger" ${close}>${T.confirm}</button>`,
    `  </footer>`,
    `</dialog>`,
  ].join("\n");
}

export const alertDialogCode = (items: Values[], impl: Impl) =>
  items.map((item) => block(item as unknown as AlertDialogValues, impl)).join("\n\n");
