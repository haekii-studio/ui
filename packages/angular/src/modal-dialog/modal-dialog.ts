import { DestroyRef, Directive, ElementRef, inject, input } from "@angular/core";
import {
  attachDialogDismiss,
  attachDialogHeightTransition,
} from "@haekii-studio/ui/core/overlay-dismiss";
import type { Contract } from "@haekii-studio/ui/contract";

type ModalDialogContract = Contract["modalDialog"];

/**
 * 모달 다이얼로그. 원래 dialog 요소에 붙여 디자인 시스템 CSS(.hkui-modal-dialog)의 창으로 만든다.
 * 여는 버튼에 command="show-modal" commandfor="id"를 주거나 dialog의 showModal()을 부른다.
 * 초점 가두기·뒤 화면 비활성·Esc 닫기는 브라우저 dialog가 맡고, 가림막 누르기 닫기는 공용 폴백으로 모든 브라우저에서 같게 동작한다.
 *
 * @example
 * ```html
 * <button hkuiButton command="show-modal" commandfor="rename">이름 바꾸기</button>
 * <dialog hkuiModalDialog id="rename" label="이름 바꾸기">…</dialog>
 * ```
 */
@Directive({
  selector: "dialog[hkuiModalDialog]",
  host: {
    class: "hkui-modal-dialog",
    closedby: "any",
    "[attr.data-size]": "size() ?? null",
    "[attr.data-placement]": "placement() ?? null",
    "[attr.data-material]": "material() || null",
    "[attr.data-depth]": "depth() || null",
    "[attr.aria-label]": "label()",
  },
})
export class HkuiModalDialog {
  /**
   * 창 폭
   * @default "m"
   */
  readonly size = input<ModalDialogContract["size"]>();
  /**
   * 창의 세로 위치. top은 위쪽 여백에 고정해 높이가 변해도 상단이 흔들리지 않는다
   * @default "center"
   */
  readonly placement = input<ModalDialogContract["placement"]>();
  /** 창 이름(aria-label) */
  readonly label = input.required<string>();
  /** 면의 재질. 생략하면 불투명(solid)을 쓰고, 지정할 때만 재질을 입힌다 */
  readonly material = input<ModalDialogContract["material"]>();
  /** 면의 입체감. 생략하면 테마 입체감을 따른다 */
  readonly depth = input<ModalDialogContract["depth"]>();

  constructor() {
    const element = inject<ElementRef<HTMLDialogElement>>(ElementRef).nativeElement;
    const destroyRef = inject(DestroyRef);
    destroyRef.onDestroy(attachDialogDismiss(element));
    destroyRef.onDestroy(attachDialogHeightTransition(element));
  }
}
