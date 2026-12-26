import { booleanAttribute, Component, DestroyRef, ElementRef, inject, input } from "@angular/core";
import { attachSheetGestures } from "@haekii-studio/ui/core/sheet-gestures";
import type { Contract } from "@haekii-studio/ui/contract";

type BottomSheetContract = Contract["bottomSheet"];

/**
 * 바텀 시트. 원래 dialog 요소에 붙여 디자인 시스템 CSS(.hkui-bottom-sheet)의 시트로 만든다.
 * 안쪽 내용은 스크롤되는 본문 영역(.hkui-bottom-sheet-body)에 놓인다. 높이는 내용만큼이고,
 * 화면 상한을 넘으면 본문만 안에서 스크롤된다.
 * 모달은 command="show-modal" commandfor="id"나 showModal()로 열고, 뒤 화면을 함께 쓰는 비모달은 show()로 연다.
 * 시트를 아래로 끌어 닫고 바깥 막을 눌러 닫을 수 있으며, 비모달 시트는 Esc로도 닫힌다.
 *
 * @example
 * ```html
 * <button hkuiButton command="show-modal" commandfor="share">공유</button>
 * <dialog hkuiBottomSheet id="share" label="공유 방법">…</dialog>
 * ```
 */
@Component({
  selector: "dialog[hkuiBottomSheet]",
  host: {
    class: "hkui-bottom-sheet",
    "[attr.closedby]": 'nonModal() ? "none" : "any"',
    "[attr.data-backdrop]": "backdrop() ?? null",
    "[attr.data-material]": "material() || null",
    "[attr.data-depth]": "depth() || null",
    "[attr.aria-label]": "label()",
  },
  template: '<div class="hkui-bottom-sheet-body"><ng-content /></div>',
})
export class HkuiBottomSheet {
  /**
   * 뒤 막의 모양. transparent는 뒤를 어둡게 가리지 않되 바깥 누르기로 닫고 뒤 클릭을 막는다
   * @default "dimmed"
   */
  readonly backdrop = input<BottomSheetContract["backdrop"]>();
  /** 면의 재질. 어두운 백드롭에서는 기본 불투명(solid)을, 투명 백드롭·비모달에서는 테마 재질을 따른다 */
  readonly material = input<BottomSheetContract["material"]>();
  /** 면의 입체감. 생략하면 테마 입체감을 따른다 */
  readonly depth = input<BottomSheetContract["depth"]>();
  /** 뒤 화면을 함께 쓰는 비모달 시트. show()로 열고 백드롭으로는 닫히지 않는다 */
  readonly nonModal = input(false, { transform: booleanAttribute });
  /** 시트 이름(aria-label) */
  readonly label = input.required<string>();

  constructor() {
    const element = inject<ElementRef<HTMLDialogElement>>(ElementRef).nativeElement;
    inject(DestroyRef).onDestroy(attachSheetGestures(element));
  }
}
