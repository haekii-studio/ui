import { Directive, input } from "@angular/core";
import type { Contract } from "@haekii-studio/ui/contract";

/**
 * 얼럿 다이얼로그. 원래 dialog 요소에 붙여 디자인 시스템 CSS(.hkui-alert-dialog)의 확인 창으로 만든다.
 * Esc로만 닫히고 백드롭을 눌러서는 닫히지 않는다. 취소 버튼을 앞에 두면 열 때 처음 초점이 그리로 간다.
 *
 * @example
 * ```html
 * <button hkuiButton color="danger" command="show-modal" commandfor="delete">삭제</button>
 * <dialog hkuiAlertDialog id="delete" label="프로젝트 삭제" describedBy="delete-body">…</dialog>
 * ```
 */
@Directive({
  selector: "dialog[hkuiAlertDialog]",
  host: {
    class: "hkui-alert-dialog",
    role: "alertdialog",
    closedby: "closerequest",
    "[attr.aria-label]": "label()",
    "[attr.aria-describedby]": "describedBy() ?? null",
    "[attr.data-material]": "material() || null",
    "[attr.data-depth]": "depth() || null",
  },
})
export class HkuiAlertDialog {
  /** 창 이름(aria-label) */
  readonly label = input.required<string>();
  /** 설명 문단의 id(aria-describedby). 스크린 리더가 열자마자 질문과 설명을 함께 읽는다 */
  readonly describedBy = input<string>();
  /** 면의 재질. 생략하면 불투명(solid)을 쓰고, 지정할 때만 재질을 입힌다 */
  readonly material = input<Contract["alertDialog"]["material"]>();
  /** 면의 입체감. 생략하면 테마 입체감을 따른다 */
  readonly depth = input<Contract["alertDialog"]["depth"]>();
}
