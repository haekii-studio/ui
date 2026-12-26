import { DestroyRef, Directive, ElementRef, inject, input } from "@angular/core";
import { attachPopoverScrollDismiss } from "@haekii-studio/ui/core/overlay-dismiss";
import type { Contract } from "@haekii-studio/ui/contract";

type PopoverContract = Contract["popover"];

/**
 * 팝오버. 요소에 붙여 브라우저 popover 면(.hkui-popover)으로 만든다. 여는 버튼에 popovertarget="id"를 주면
 * 열고 닫기·바깥 누르기·Esc 닫기를 브라우저가 맡고, 열려 있는 동안 바깥이 스크롤되면 자동으로 닫힌다.
 *
 * @example
 * ```html
 * <button hkuiButton popovertarget="view-options">보기</button>
 * <div hkuiPopover id="view-options" label="보기 옵션">…</div>
 * ```
 */
@Directive({
  selector: "[hkuiPopover]",
  host: {
    class: "hkui-popover",
    popover: "auto",
    "[attr.aria-label]": "label()",
    "[attr.data-placement]": "placement() ?? null",
    "[attr.data-material]": "material() || null",
    "[attr.data-depth]": "depth() || null",
  },
})
export class HkuiPopover {
  /** 면의 이름(aria-label) */
  readonly label = input.required<string>();
  /**
   * 기준 버튼 대비 열리는 방향. 화면이 좁으면 반대쪽으로 뒤집는다
   * @default "bottom"
   */
  readonly placement = input<PopoverContract["placement"]>();
  /** 면의 재질. 생략하면 테마 재질을 따른다 */
  readonly material = input<PopoverContract["material"]>();
  /** 면의 입체감. 생략하면 테마 입체감을 따른다 */
  readonly depth = input<PopoverContract["depth"]>();

  constructor() {
    const element = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
    inject(DestroyRef).onDestroy(attachPopoverScrollDismiss(element));
  }
}
