import { connect, DROPDOWN_MENU_DEFAULTS, machine } from "../../core/machines/dropdown-menu";
import { attachOutsideScrollDismiss } from "../../core/utils/overlay-dismiss";
import { normalizeProps } from "@zag-js/vanilla";
import { html, nothing } from "lit";
import { customElement, property } from "lit/decorators.js";
import { trustedSvg } from "../shared/icons";
import { HkuiElement } from "../shared/hkui-element";
import { ZagController } from "../shared/zag-controller";

type Entry =
  | {
      value: string;
      label: string;
      disabled: boolean;
      color?: string;
      icon?: string;
      shortcut?: string;
    }
  | "separator";

let nextId = 0;

/**
 * `<hkui-dropdown-menu>` · 드롭다운 메뉴. 버튼을 누르면 펼쳐지는 동작 목록이다.
 * 안에 둔 `<option>`을 항목으로, `<hr>`을 구분선으로 읽는다. 항목의 data-color="danger"는 위험 색으로 칠한다.
 * 항목의 data-icon(믿을 수 있는 SVG 문자열)은 앞 아이콘으로, data-shortcut은 뒤 단축키 안내로 그린다.
 * 생김새는 디자인 시스템 CSS가, 열고 닫기·위치 계산·방향키 이동·글자로 찾기·ARIA 연결은 Zag.js 상태 기계가 맡는다.
 * 항목을 고르면 메뉴가 닫히고 태그에서 select 이벤트가 올라온다(detail.value에 항목 값).
 *
 * ```html
 * <hkui-dropdown-menu label="작업">
 *   <option value="rename" data-shortcut="F2">이름 바꾸기</option>
 *   <hr />
 *   <option value="delete" data-color="danger">삭제</option>
 * </hkui-dropdown-menu>
 * ```
 *
 * 항목은 처음 붙을 때 한 번 읽는다.
 *
 * @attr label - 여는 버튼의 텍스트
 * @attr variant - 여는 버튼의 스타일
 * @attr size - 여는 버튼의 크기
 * @attr material - 메뉴 면의 재질
 * @fires select - 항목을 고를 때
 */
@customElement("hkui-dropdown-menu")
export class HkuiDropdownMenu extends HkuiElement {
  @property() label = "";
  @property({ reflect: true }) variant = "outlined";
  @property({ reflect: true }) size?: string;
  @property({ reflect: true }) material?: string;

  private entries: Entry[] = [];
  private readonly machineId = `hkui-dropdown-menu-${++nextId}`;
  private detachScroll?: () => void;

  private readonly zag = new ZagController(this, {
    machine,
    connect: (service) => connect(service, normalizeProps),
    props: () => ({
      ...DROPDOWN_MENU_DEFAULTS,
      id: this.machineId,
      onOpenChange: ({ open }) => {
        this.detachScroll?.();
        this.detachScroll = undefined;
        if (open) {
          this.detachScroll = attachOutsideScrollDismiss(
            () => this.querySelector(".hkui-dropdown-menu-content"),
            () => this.zag.api?.setOpen(false),
          );
        }
      },
      onSelect: ({ value }) => {
        this.dispatchEvent(new CustomEvent("select", { detail: { value }, bubbles: true }));
      },
    }),
  });

  override disconnectedCallback() {
    this.detachScroll?.();
    this.detachScroll = undefined;
    super.disconnectedCallback();
  }

  override connectedCallback() {
    super.connectedCallback();
    if (this.entries.length) return;
    this.entries = this.content.flatMap((node): Entry[] => {
      if (node instanceof HTMLHRElement) return ["separator"];
      if (!(node instanceof HTMLOptionElement)) return [];
      return [
        {
          value: node.value,
          label: node.textContent?.trim() ?? node.value,
          disabled: node.disabled,
          color: node.dataset.color,
          icon: node.dataset.icon,
          shortcut: node.dataset.shortcut,
        },
      ];
    });
  }

  /** 메뉴를 연다. 스크립트로 열어 둘 때 쓴다. */
  show() {
    this.zag.api?.setOpen(true);
  }

  protected override render() {
    return html`<div class="hkui-dropdown-menu">
      <button
        class="hkui-button"
        type="button"
        data-variant=${this.variant}
        data-size=${this.size ?? nothing}
      >
        ${this.label}
      </button>
      <div class="hkui-dropdown-menu-positioner">
        <div class="hkui-dropdown-menu-content" data-material=${this.material ?? nothing} hidden>
          ${this.entries.map((entry) =>
            entry === "separator"
              ? html`<div class="hkui-dropdown-menu-separator"></div>`
              : html`<div
                  class="hkui-dropdown-menu-item"
                  data-value=${entry.value}
                  data-color=${entry.color ?? nothing}
                >
                  ${
                    entry.icon || entry.shortcut
                      ? html`${
                            entry.icon
                              ? html`<span class="hkui-dropdown-menu-icon" aria-hidden="true"
                                  >${trustedSvg(entry.icon)}</span
                                >`
                              : nothing
                          }<span class="hkui-dropdown-menu-label">${entry.label}</span>${
                            entry.shortcut
                              ? html`<span class="hkui-dropdown-menu-shortcut"
                                  >${entry.shortcut}</span
                                >`
                              : nothing
                          }`
                      : entry.label
                  }
                </div>`,
          )}
        </div>
      </div>
    </div>`;
  }

  protected override updated() {
    const api = this.zag.api;
    if (!api) return;
    // Lit가 그린 요소마다 Zag가 정한 속성·이벤트를 입힌다. 상태가 바뀌면 다시 그리며 바뀐 것만 고친다.
    const part = (selector: string) => this.querySelector<HTMLElement>(selector)!;
    const spread = this.zag.spread.bind(this.zag);
    spread(part(".hkui-button"), api.getTriggerProps());
    spread(part(".hkui-dropdown-menu-positioner"), api.getPositionerProps());
    spread(part(".hkui-dropdown-menu-content"), api.getContentProps());
    for (const element of this.querySelectorAll<HTMLElement>(".hkui-dropdown-menu-separator"))
      spread(element, api.getSeparatorProps());
    for (const element of this.querySelectorAll<HTMLElement>(".hkui-dropdown-menu-item")) {
      const entry = this.entries.find(
        (candidate) => candidate !== "separator" && candidate.value === element.dataset.value,
      );
      if (entry && entry !== "separator")
        spread(element, api.getItemProps({ value: entry.value, disabled: entry.disabled }));
    }
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "hkui-dropdown-menu": HkuiDropdownMenu;
  }
}
