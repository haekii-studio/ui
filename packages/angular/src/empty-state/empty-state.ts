import { Directive, input } from "@angular/core";
import type { Contract } from "@haekii-studio/ui/contract";

type EmptyStateContract = Contract["emptyState"];

/**
 * 빈 상태. 원래 div 요소에 붙여 디자인 시스템 CSS(.hkui-empty-state)의 안내 묶음으로 만든다.
 * 보여 줄 내용이 없을 때 그림 자리(slot="illustration") · 제목 · 설명 · 동작 묶음(slot="actions")을 가운데 세로로 쌓는다.
 *
 * @example
 * ```html
 * <div hkuiEmptyState>
 *   <div slot="illustration" data-art="3d"><img src="…" alt="" /></div>
 *   <h2>아직 프로젝트가 없습니다</h2>
 *   <p>첫 프로젝트를 만들어 팀과 일정을 정리해 보세요.</p>
 *   <div slot="actions"><button hkuiButton color="brand">새 프로젝트</button></div>
 * </div>
 * ```
 */
@Directive({
  selector: "div[hkuiEmptyState]",
  host: {
    class: "hkui-empty-state",
    "[attr.data-size]": "size() ?? null",
  },
})
export class HkuiEmptyState {
  /**
   * 크기
   * @default "m"
   */
  readonly size = input<EmptyStateContract["size"]>();
}
