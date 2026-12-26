import {
  afterNextRender,
  booleanAttribute,
  computed,
  DestroyRef,
  Directive,
  ElementRef,
  inject,
  input,
} from "@angular/core";
import { isIconOnly } from "@haekii-studio/ui/core/icon-only";
import type { Contract } from "@haekii-studio/ui/contract";

type ButtonContract = Contract["button"];

/**
 * 버튼. 원래 button(또는 이동할 때 a) 요소에 붙여 디자인 시스템 CSS(.hkui-button)의 클래스와 data 속성을 단다.
 * 누르기·초점·폼 제출은 브라우저가 그대로 맡는다. 글자 없이 아이콘만 넣으면 정사각형 아이콘 버튼이 되고,
 * 안쪽 요소에 slot="start"·slot="end"를 주면 글자 앞뒤에 놓인다.
 *
 * @example
 * ```html
 * <button hkuiButton color="danger" variant="outlined">삭제</button>
 * <a hkuiButton href="/docs">문서</a>
 * ```
 */
@Directive({
  selector: "button[hkuiButton], a[hkuiButton]",
  host: {
    class: "hkui-button",
    "[attr.data-color]": "color() ?? null",
    "[attr.data-variant]": "variant() ?? null",
    "[attr.data-size]": "size() ?? null",
    "[attr.data-material]": "material() || null",
    "[attr.data-depth]": "depth() || null",
    "[attr.data-loading]": 'loading() && !isLink ? "" : null',
    "[attr.aria-busy]": 'loading() && !isLink ? "true" : null',
    "[attr.data-with-caret]": 'withCaret() ? "" : null',
    "[attr.type]": "isLink ? null : type()",
    "[attr.disabled]": 'isLink || !disabled() ? null : ""',
    "[attr.aria-disabled]": 'linkDisabled() ? "true" : null',
    "[attr.tabindex]": 'linkDisabled() ? "-1" : null',
    "(click)": "blockDisabledLink($event)",
  },
})
export class HkuiButton {
  /**
   * 색. 동작의 성격
   * @default "neutral"
   */
  readonly color = input<ButtonContract["color"]>();
  /**
   * 스타일. 눈에 띄는 정도
   * @default "accent"
   */
  readonly variant = input<ButtonContract["variant"]>();
  /**
   * 크기
   * @default "m"
   */
  readonly size = input<ButtonContract["size"]>();
  /**
   * 면의 재질(filled · outlined · filled-outlined에서 적용)
   * @default "solid"
   */
  readonly material = input<ButtonContract["material"]>();
  /** 면의 입체감. 생략하면 테마 입체감을 따른다 */
  readonly depth = input<ButtonContract["depth"]>();
  /** 로딩 중. 글자 자리에 도는 고리를 그리고 폭은 그대로 둔다 */
  readonly loading = input(false, { transform: booleanAttribute });
  /** 끝에 아래 화살표. 메뉴·팝오버를 여는 버튼임을 알린다 */
  readonly withCaret = input(false, { transform: booleanAttribute });
  /** 비활성. 링크(a)에서는 aria-disabled로 알리고 이동을 막는다 */
  readonly disabled = input(false, { transform: booleanAttribute });
  /**
   * 폼 안에서 누를 때의 동작. button에만 단다
   * @default "button"
   */
  readonly type = input<"button" | "submit" | "reset">("button");

  private readonly element = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly destroyRef = inject(DestroyRef);
  protected readonly isLink = this.element.tagName === "A";
  protected readonly linkDisabled = computed(() => this.isLink && this.disabled());

  constructor() {
    // 그려진 내용을 보고 아이콘 전용 표시를 붙이고, 내용이 바뀌면 다시 본다.
    afterNextRender(() => {
      const check = () => this.element.toggleAttribute("data-icon-only", isIconOnly(this.element));
      check();
      const observer = new MutationObserver(check);
      observer.observe(this.element, { childList: true, characterData: true, subtree: true });
      this.destroyRef.onDestroy(() => observer.disconnect());
    });
  }

  protected blockDisabledLink(event: Event) {
    if (this.linkDisabled()) event.preventDefault();
  }
}
