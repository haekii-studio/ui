import { Directive, input } from "@angular/core";
import type { Contract } from "@haekii-studio/ui/contract";

type CardContract = Contract["card"];

/**
 * 카드. 원래 요소(div·article·li)에 붙여 디자인 시스템 CSS(.hkui-card)의 한 칸으로 만든다.
 * 안쪽 요소에 slot="media"·"header"·"footer"를 주면 미디어·제목·푸터 자리에 놓이고, 나머지는 본문이다.
 *
 * @example
 * ```html
 * <article hkuiCard>
 *   <h3 slot="header"><a class="hkui-card-link" routerLink="/projects/42">주간 회의록</a></h3>
 *   <p>지난주 결정 사항과 다음 할 일을 정리했습니다.</p>
 * </article>
 * ```
 */
@Directive({
  selector: "[hkuiCard]",
  host: {
    class: "hkui-card",
    "[attr.data-variant]": "variant() ?? null",
    "[attr.data-size]": "size() ?? null",
    "[attr.data-material]": "material() || null",
    "[attr.data-depth]": "depth() || null",
  },
})
export class HkuiCard {
  /**
   * 스타일
   * @default "outlined"
   */
  readonly variant = input<CardContract["variant"]>();
  /**
   * 안쪽 여백 단계
   * @default "m"
   */
  readonly size = input<CardContract["size"]>();
  /**
   * 면의 재질(plain · accent 제외)
   * @default "solid"
   */
  readonly material = input<CardContract["material"]>();
  /** 면의 입체감. 생략하면 테마 입체감을 따른다 */
  readonly depth = input<CardContract["depth"]>();
}
