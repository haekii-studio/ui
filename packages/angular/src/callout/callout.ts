import {
  booleanAttribute,
  Component,
  DestroyRef,
  effect,
  ElementRef,
  inject,
  input,
  signal,
  untracked,
} from "@angular/core";
import { getStatusIconSlot } from "@haekii-studio/ui/core/icons";
import type { Contract } from "@haekii-studio/ui/contract";
import { injectIcons } from "../shared/icons";

type CalloutContract = Contract["callout"];

/** 디렉티브가 넣은 기본 아이콘 표시. 쓰는 쪽이 넣은 slot="icon"과 가른다. */
const DEFAULT_ICON = "data-hkui-default-icon";

/**
 * 콜아웃. 원래 div 요소에 붙여 디자인 시스템 CSS(.hkui-callout)의 참고·주의 상자로 만든다.
 * slot="icon"을 준 요소는 첫 줄 앞에 놓이고, 제목·문단·목록은 그 옆 한 열에 쌓인다.
 * 아이콘을 넣지 않으면 색에 맞는 기본 아이콘(brand·info 정보 · success · warning · danger)을 맨 앞에 넣는다. neutral에는 없다.
 *
 * @example
 * ```html
 * <div hkuiCallout color="warning">
 *   <strong>저장 공간이 거의 찼습니다</strong>
 *   <p>남은 공간이 5% 아래입니다.</p>
 * </div>
 * <div hkuiCallout color="success">
 *   <svg slot="icon" aria-hidden="true">…</svg>
 *   <p>직접 넣은 아이콘이 기본 아이콘 대신 놓인다.</p>
 * </div>
 * ```
 */
@Component({
  selector: "div[hkuiCallout]",
  host: {
    class: "hkui-callout",
    "[attr.data-color]": "color() ?? null",
    "[attr.data-variant]": "variant() ?? null",
    "[attr.data-size]": "size() ?? null",
  },
  template:
    '<ng-content select="[slot=icon]" /><div class="hkui-callout-body"><ng-content /></div>',
})
export class HkuiCallout {
  /**
   * 내용의 성격(색)
   * @default "brand"
   */
  readonly color = input<CalloutContract["color"]>();
  /**
   * 스타일
   * @default "filled-outlined"
   */
  readonly variant = input<CalloutContract["variant"]>();
  /**
   * 크기
   * @default "m"
   */
  readonly size = input<CalloutContract["size"]>();
  /** 색에 맞는 기본 아이콘을 그리지 않는다 */
  readonly hideIcon = input(false, { transform: booleanAttribute });

  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly icons = injectIcons();
  /** 자식이 바뀐 횟수. 쓰는 쪽 아이콘이 나중에 들어오거나 빠져도 기본 아이콘을 다시 정한다. */
  private readonly children = signal(0);
  /** 지금 넣어 둔 기본 아이콘의 SVG. 같으면 다시 쓰지 않는다. */
  private markup?: string;

  constructor() {
    if (typeof MutationObserver !== "undefined") {
      const observer = new MutationObserver(() => this.children.update((count) => count + 1));
      observer.observe(this.host, { childList: true });
      inject(DestroyRef).onDestroy(() => observer.disconnect());
    }
    effect(() => {
      this.children();
      const slot = this.hideIcon() ? undefined : getStatusIconSlot(this.color() ?? "brand");
      const markup = slot ? this.icons.markup(slot) : undefined;
      untracked(() => this.sync(markup));
    });
  }

  /** 기본 아이콘을 넣거나 고치거나 뺀다. 쓰는 쪽이 넣은 slot="icon"이 있으면 그것을 쓴다. */
  private sync(markup: string | undefined) {
    const current = this.host.querySelector(`:scope > [${DEFAULT_ICON}]`);
    const custom = this.host.querySelector(`:scope > [slot="icon"]:not([${DEFAULT_ICON}])`);
    if (!markup || custom) {
      current?.remove();
      this.markup = undefined;
      return;
    }
    if (current && this.markup === markup) return;
    const span = current ?? this.host.ownerDocument.createElement("span");
    span.setAttribute("slot", "icon");
    span.setAttribute(DEFAULT_ICON, "");
    span.setAttribute("aria-hidden", "true");
    span.innerHTML = markup;
    this.markup = markup;
    if (!current) this.host.prepend(span);
  }
}
