import {
  afterNextRender,
  booleanAttribute,
  Directive,
  ElementRef,
  inject,
  input,
} from "@angular/core";
import type { Contract } from "@haekii-studio/ui/contract";

type SelectContract = Contract["select"];

const supportsBaseSelect = () =>
  typeof CSS !== "undefined" &&
  typeof CSS.supports === "function" &&
  CSS.supports("appearance", "base-select");

/**
 * 셀렉트. 원래 select 요소에 붙여 디자인 시스템 CSS(.hkui-select)의 클래스와 data 속성을 단다.
 * 키보드·폼 제출·change 이벤트와 폼 연결(ngModel 등)은 브라우저와 Angular 기본 동작 그대로다. 폭은 담는 칸을 채운다.
 *
 * @example
 * ```html
 * <select hkuiSelect size="s" aria-label="상태">…</select>
 * ```
 */
@Directive({
  selector: "select[hkuiSelect]",
  host: {
    class: "hkui-select",
    "[attr.data-variant]": "variant() ?? null",
    "[attr.data-size]": "size() ?? null",
    "[attr.data-material]": "material() || null",
    "[attr.data-depth]": "depth() || null",
    "[attr.data-presentation]": "presentation() ?? null",
    "[attr.aria-invalid]": 'invalid() ? "true" : null',
    "[attr.data-warning]": '!invalid() && warning() ? "" : null',
    "[attr.data-valid]": '!invalid() && !warning() && valid() ? "" : null',
  },
})
export class HkuiSelect {
  private readonly host = inject<ElementRef<HTMLSelectElement>>(ElementRef);

  /**
   * 스타일
   * @default "outlined"
   */
  readonly variant = input<SelectContract["variant"]>();
  /**
   * 크기
   * @default "m"
   */
  readonly size = input<SelectContract["size"]>();
  /** 펼친 목록의 재질. 생략하면 테마 재질을 따른다 */
  readonly material = input<SelectContract["material"]>();
  /** 면의 입체감. 생략하면 테마 입체감을 따른다 */
  readonly depth = input<SelectContract["depth"]>();
  /**
   * 펼친 목록 표시 방식. auto는 좁은 화면(<= 767px)에서 하단 시트로 바뀐다
   * @default "auto"
   */
  readonly presentation = input<SelectContract["presentation"]>();
  /** 오류 상태(aria-invalid). 무엇이 틀렸는지는 글로 함께 알린다 */
  readonly invalid = input(false, { transform: booleanAttribute });
  /** 경고 상태(data-warning). 오류 상태가 아닐 때 표시한다 */
  readonly warning = input(false, { transform: booleanAttribute });
  /** 성공 상태(data-valid). 오류·경고 상태가 아닐 때 표시한다 */
  readonly valid = input(false, { transform: booleanAttribute });

  constructor() {
    // appearance: base-select 지원 브라우저에서 긴 선택 값이 1줄 말줄임(...)되도록 selectedcontent 슬롯을 자동으로 둔다.
    afterNextRender(() => {
      if (!supportsBaseSelect()) return;
      const el = this.host.nativeElement;
      if (el.querySelector(":scope > button")) return;
      const button = document.createElement("button");
      button.type = "button";
      button.append(document.createElement("selectedcontent"));
      el.prepend(button);
    });
  }
}
