import { DestroyRef, Directive, ElementRef, inject, input } from "@angular/core";
import { attachDialogDismiss } from "@haekii-studio/ui/core/overlay-dismiss";
import type { Contract } from "@haekii-studio/ui/contract";

type DrawerContract = Contract["drawer"];

/**
 * 드로어. 원래 dialog 요소에 붙여 디자인 시스템 CSS(.hkui-drawer)의 패널로 만든다.
 * 여는 버튼에 command="show-modal" commandfor="id"를 주거나 dialog의 showModal()을 부른다.
 * 초점 가두기·뒤 화면 비활성·Esc 닫기는 브라우저 dialog가 맡고, 가림막 누르기 닫기는 공용 폴백으로 모든 브라우저에서 같게 동작한다.
 *
 * @example
 * ```html
 * <button hkuiButton command="show-modal" commandfor="filters">필터</button>
 * <dialog hkuiDrawer id="filters" label="필터">…</dialog>
 * ```
 */
@Directive({
  selector: "dialog[hkuiDrawer]",
  host: {
    class: "hkui-drawer",
    closedby: "any",
    "[attr.data-placement]": "placement() ?? null",
    "[attr.data-material]": "material() || null",
    "[attr.data-depth]": "depth() || null",
    "[attr.aria-label]": "label()",
  },
})
export class HkuiDrawer {
  /**
   * 밀려 나오는 가장자리(글 방향 기준)
   * @default "end"
   */
  readonly placement = input<DrawerContract["placement"]>();
  /** 패널 이름(aria-label) */
  readonly label = input.required<string>();
  /** 면의 재질. 생략하면 불투명(solid)을 쓰고, 지정할 때만 재질을 입힌다 */
  readonly material = input<DrawerContract["material"]>();
  /** 면의 입체감. 생략하면 테마 입체감을 따른다 */
  readonly depth = input<DrawerContract["depth"]>();

  constructor() {
    const element = inject<ElementRef<HTMLDialogElement>>(ElementRef).nativeElement;
    inject(DestroyRef).onDestroy(attachDialogDismiss(element));
  }
}
