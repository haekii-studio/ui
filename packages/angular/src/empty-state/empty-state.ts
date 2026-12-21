import { Directive, effect, ElementRef, inject, input } from "@angular/core";
import {
  isEmptyStateLineKind,
  renderEmptyStateLineSvg,
  type EmptyStateLineKind,
} from "@haekii-studio/ui/assets/empty-state";
import type { Contract } from "@haekii-studio/ui/contract";

type EmptyStateContract = Contract["emptyState"];

/**
 * 빈 상태. 원래 div 요소에 붙여 디자인 시스템 CSS(.hkui-empty-state)의 안내 묶음으로 만든다.
 * 보여 줄 내용이 없을 때 그림 자리(slot="illustration") · 제목 · 설명 · 동작 묶음(slot="actions")을 가운데 세로로 쌓는다.
 * `scene`을 주면 화면 끝까지 펼쳐지는 순수 SVG 라인 필드 8종 중 하나가 배경으로 깔린다.
 *
 * @example
 * ```html
 * <div hkuiEmptyState scene="empty">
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
    "[attr.data-color]": "color() ?? null",
  },
})
export class HkuiEmptyState {
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);

  /**
   * 크기
   * @default "m"
   */
  readonly size = input<EmptyStateContract["size"]>();
  /**
   * 라인 필드 포인트 색. 비우면 현재 테마의 브랜드 색을 자동으로 따른다
   * @default "brand"
   */
  readonly color = input<EmptyStateContract["color"]>();
  /** 내장 순수 SVG 라인 필드 장면 8종 */
  readonly scene = input<EmptyStateLineKind>();

  constructor() {
    effect(() => {
      const el = this.host.nativeElement;
      const existing = el.querySelector<HTMLElement>(':scope > [data-hkui-scene=""]');
      const nextScene = this.scene();
      if (!nextScene || !isEmptyStateLineKind(nextScene)) {
        existing?.remove();
        return;
      }
      const slot = existing ?? document.createElement("div");
      if (!existing) {
        slot.setAttribute("slot", "illustration");
        slot.setAttribute("data-art", "line-field");
        slot.setAttribute("data-hkui-scene", "");
        slot.setAttribute("aria-hidden", "true");
        el.prepend(slot);
      }
      slot.innerHTML = renderEmptyStateLineSvg(nextScene);
    });
  }
}
