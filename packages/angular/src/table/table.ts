import { booleanAttribute, Directive, effect, ElementRef, inject, input } from "@angular/core";
import type { Contract } from "@haekii-studio/ui/contract";
import { attachTableColumnResize } from "@haekii-studio/ui/core/table-resize";

type TableContract = Contract["table"];

/**
 * 테이블. 원래 table 요소에 붙여 디자인 시스템 CSS(.hkui-table)의 테이블로 만든다.
 * 담는 칸보다 넓어질 수 있으면 class="hkui-table-scroll"을 준 상자로 감싼다. 정렬할 수 있는 열은
 * 머리 칸(th)에 aria-sort를 주고 안에 class="hkui-table-sort" 버튼을 둔다.
 *
 * @example
 * ```html
 * <div class="hkui-table-scroll">
 *   <table hkuiTable striped>
 *     <caption>프로젝트 목록</caption>
 *     <thead><tr><th scope="col">이름</th><th scope="col" data-align="end">진행률</th></tr></thead>
 *     <tbody><tr><td>디자인 시스템</td><td data-align="end">85%</td></tr></tbody>
 *   </table>
 * </div>
 * ```
 */
@Directive({
  selector: "table[hkuiTable]",
  host: {
    class: "hkui-table",
    "[attr.data-size]": "size() ?? null",
    "[attr.data-layout]": "layout() ?? null",
    "[attr.data-resizable]": "resizable() ? '' : null",
    "[attr.data-striped]": "striped() ? '' : null",
    "[attr.data-sticky-header]": "stickyHeader() ? '' : null",
  },
})
export class HkuiTable {
  private readonly elementRef = inject<ElementRef<HTMLTableElement>>(ElementRef);

  /**
   * 칸 여백과 글자 크기
   * @default "m"
   */
  readonly size = input<TableContract["size"]>();
  /**
   * 열 폭 계산 방식. fixed는 머리 칸에 지정한 비율을 지키고 셀 안 말줄임이 표를 늘리지 않게 한다
   * @default "auto"
   */
  readonly layout = input<TableContract["layout"]>();
  /** 열 머리 경계를 끌어 열 폭을 늘리거나 줄인다. 인접 열 합을 100%로 유지해 가로 스크롤을 막는다 */
  readonly resizable = input(false, { transform: booleanAttribute });
  /** 짝수 행에 연한 줄무늬 */
  readonly striped = input(false, { transform: booleanAttribute });
  /** 스크롤할 때 머리 줄을 위에 고정. 감싸는 상자에 max-height를 주면 상자 안에서 고정된다 */
  readonly stickyHeader = input(false, { transform: booleanAttribute });

  constructor() {
    effect((onCleanup) => {
      if (!this.resizable()) return;
      const cleanup = attachTableColumnResize(this.elementRef.nativeElement);
      onCleanup(cleanup);
    });
  }
}
