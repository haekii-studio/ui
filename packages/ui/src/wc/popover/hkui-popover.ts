import { attachPopoverScrollDismiss } from "../../core/utils/overlay-dismiss";
import { customElement, property } from "lit/decorators.js";
import { HkuiElement } from "../shared/hkui-element";

/**
 * `<hkui-popover>` · 팝오버. 태그 자신이 popover 면이 된다. 안에 따로 그리지 않으므로 id·popovertarget 연결과
 * 바깥 누르기·Esc 닫기가 브라우저 기본 동작 그대로이고, 열려 있는 동안 바깥이 스크롤되면 자동으로 닫힌다.
 *
 * ```html
 * <hkui-button popovertarget="view-options">보기</hkui-button>
 * <hkui-popover id="view-options" label="보기 옵션">…</hkui-popover>
 * ```
 *
 * @attr label - 면의 이름(aria-label)
 * @attr placement - 기준 버튼 대비 열리는 방향
 * @attr material - 면의 재질
 */
@customElement("hkui-popover")
export class HkuiPopover extends HkuiElement {
  @property() label?: string;
  @property({ reflect: true }) placement?: string;
  @property({ reflect: true }) material?: string;

  private detachScroll?: () => void;

  override connectedCallback() {
    // 자기 자신이 면이라 내용을 옮기지 않는다. 바탕 클래스가 내용을 떼어 내기 전에 표시해 둔다.
    this.keepContent = true;
    // 태그 자신이 면이라 면 클래스를 직접 붙인다. add라 쓰는 쪽이 준 클래스는 그대로 남는다.
    // eslint-disable-next-line wc/no-self-class
    this.classList.add("hkui-popover");
    if (!this.hasAttribute("popover")) this.setAttribute("popover", "auto");
    super.connectedCallback();
    this.detachScroll?.();
    this.detachScroll = attachPopoverScrollDismiss(this);
  }

  override disconnectedCallback() {
    this.detachScroll?.();
    this.detachScroll = undefined;
    super.disconnectedCallback();
  }

  protected override updated() {
    if (this.label) this.setAttribute("aria-label", this.label);
    else this.removeAttribute("aria-label");
    // 태그 자신이 면이라 배치 방향과 재질을 호스트의 data 속성으로 옮긴다.
    if (this.placement) this.setAttribute("data-placement", this.placement);
    else this.removeAttribute("data-placement");
    if (this.material) this.setAttribute("data-material", this.material);
    else this.removeAttribute("data-material");
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "hkui-popover": HkuiPopover;
  }
}
