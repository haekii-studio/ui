import { DestroyRef, Directive, effect, ElementRef, inject, input } from "@angular/core";
import { connect, machine, TOOLTIP_DEFAULTS } from "@haekii-studio/ui/core/tooltip";
import type { Contract } from "@haekii-studio/ui/contract";
import { createZagMachine, spreadAttrs } from "../shared/zag";

let nextId = 0;

/**
 * 툴팁. 버튼·링크처럼 초점을 받는 원래 요소에 붙여, 마우스를 올리거나 키보드 초점이 가면 그 위에 짧은 설명을 띄운다.
 * 설명 면(.hkui-tooltip)과 위치 잡는 틀(.hkui-tooltip-positioner)을 요소 바로 뒤에 만들어 두고,
 * 열고 닫기·지연·위치 계산(Floating UI)·aria-describedby 연결은 `@haekii-studio/ui`의 Zag.js 툴팁 기계가 맡는다.
 * React와 같은 기계와 같은 마크업이다.
 *
 * @example
 * ```html
 * <button hkuiButton aria-label="이름 바꾸기" hkuiTooltip="이름 바꾸기">…</button>
 * ```
 */
@Directive({
  selector: "[hkuiTooltip]",
  exportAs: "hkuiTooltip",
})
export class HkuiTooltip {
  /** 띄울 설명 */
  readonly hkuiTooltip = input.required<string>();
  /** 툴팁 면의 입체감. 버튼 등 같은 요소의 다른 디렉티브 depth와 겹치지 않게 별도 이름을 쓴다 */
  readonly tooltipDepth = input<Contract["tooltip"]["depth"]>();

  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly positioner = document.createElement("div");
  private readonly tip = document.createElement("div");
  private readonly machineId = `hkui-tooltip-${++nextId}`;

  private readonly api = createZagMachine(
    machine,
    (service, normalize) => connect(service, normalize),
    () => ({ ...TOOLTIP_DEFAULTS, id: this.machineId }),
  ).api;

  constructor() {
    this.positioner.className = "hkui-tooltip-positioner";
    this.tip.className = "hkui-tooltip";
    this.tip.hidden = true;
    this.positioner.append(this.tip);
    this.host.after(this.positioner);
    effect(() => {
      this.tip.textContent = this.hkuiTooltip();
      // 처음 만들 때 요소가 아직 문서에 붙기 전이었으면, 붙은 뒤에 설명 면을 요소 바로 뒤에 둔다.
      if (this.positioner.parentNode !== this.host.parentNode) this.host.after(this.positioner);
    });
    effect(() => {
      const depth = this.tooltipDepth();
      if (depth) this.tip.setAttribute("data-depth", depth);
      else this.tip.removeAttribute("data-depth");
    });
    spreadAttrs(this.host, () => this.api()?.getTriggerProps());
    spreadAttrs(this.positioner, () => this.api()?.getPositionerProps());
    spreadAttrs(this.tip, () => this.api()?.getContentProps());
    inject(DestroyRef).onDestroy(() => this.positioner.remove());
  }

  /** 설명을 띄운다. */
  show() {
    this.api()?.setOpen(true);
  }

  /** 설명을 걷는다. */
  hide() {
    this.api()?.setOpen(false);
  }
}
