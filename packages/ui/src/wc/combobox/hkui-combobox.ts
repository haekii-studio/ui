import {
  COMBOBOX_DEFAULTS,
  connect,
  createComboboxCollection,
  filterComboboxItems,
  machine,
  type ComboboxItem,
  type Props,
} from "../../core/machines/combobox";
import {
  applySheetPositionerProps,
  attachPopupSheetGestures,
  isNarrowViewport,
  resolvePresentation,
  subscribeNarrowViewport,
} from "../../core/utils/adaptive-presentation";
import { normalizeProps } from "@zag-js/vanilla";
import { html, nothing } from "lit";
import { customElement, property } from "lit/decorators.js";
import { HkuiElement } from "../shared/hkui-element";
import { ZagController } from "../shared/zag-controller";

let nextId = 0;

/**
 * `<hkui-combobox>` · 콤보박스. 입력하며 목록을 좁혀 고르는 자동완성이다.
 * 쓰는 쪽이 안에 브라우저 기본 자동완성(`<input list>` + <datalist>)을 두면, 스크립트가 돌기 전에는 그대로 동작하고
 * 돈 뒤에는 그 입력의 이름(aria-label)·플레이스홀더·폼 이름·비활성과 datalist의 보기를 읽어 콤보박스로 바꾼다.
 * 그래서 새로고침 때 보기가 펼쳐져 보이지 않는다.
 * 생김새는 디자인 시스템 CSS가, 키보드 이동·강조·열고 닫기·ARIA 연결은 Zag.js 상태 기계가 맡는다.
 * 고른 값이 바뀌면 change 이벤트가 태그에서 한 번 올라오고, 폼 이름이 있으면 고른 값이 폼으로 제출된다.
 *
 * ```html
 * <hkui-combobox>
 *   <input list="owner-options" name="owner" aria-label="담당자" placeholder="이름으로 찾기" />
 *   <datalist id="owner-options">
 *     <option value="kim">김하늘</option>
 *     <option value="lee">이바다</option>
 *   </datalist>
 * </hkui-combobox>
 * ```
 *
 * 입력과 보기 목록은 처음 붙을 때 한 번 읽는다. 처음 고른 값은 입력의 value로 준다.
 *
 * @attr value - 고른 값
 * @attr variant - 스타일
 * @attr size - 크기
 * @attr presentation - 표시 방식(auto · popover · sheet)
 * @attr disabled - 비활성
 * @fires change - 고른 값이 바뀔 때
 */
@customElement("hkui-combobox")
export class HkuiCombobox extends HkuiElement {
  @property() value?: string;
  @property({ reflect: true }) variant?: string;
  @property({ reflect: true }) size?: string;
  @property({ reflect: true }) presentation?: string;
  @property({ type: Boolean, reflect: true }) disabled = false;

  private items: ComboboxItem[] = [];
  private label?: string;
  private placeholder?: string;
  private name?: string;
  private visible: ComboboxItem[] = [];
  private collection = createComboboxCollection(this.visible);
  private narrow = isNarrowViewport();
  private detachSheet?: () => void;
  private unsubNarrow?: () => void;
  private readonly machineId = `hkui-combobox-${++nextId}`;

  private get isSheet(): boolean {
    return resolvePresentation(this.presentation, this.narrow) === "sheet";
  }

  private readonly zag = new ZagController(this, {
    machine,
    connect: (service) => connect(service, normalizeProps),
    props: (): Partial<Props<ComboboxItem>> => ({
      ...COMBOBOX_DEFAULTS,
      positioning: this.isSheet
        ? { ...COMBOBOX_DEFAULTS.positioning, applyStyles: false, listeners: false }
        : COMBOBOX_DEFAULTS.positioning,
      id: this.machineId,
      collection: this.collection,
      placeholder: this.placeholder,
      disabled: this.disabled,
      defaultValue: this.value ? [this.value] : [],
      onOpenChange: ({ open }) => {
        this.detachSheet?.();
        this.detachSheet = undefined;
        if (!open || !this.isSheet) return;
        const positioner = this.querySelector<HTMLElement>(".hkui-combobox-positioner");
        const content = this.querySelector<HTMLElement>(".hkui-combobox-content");
        if (positioner && content) {
          this.detachSheet = attachPopupSheetGestures(
            positioner,
            content,
            () => this.zag.api?.setOpen(false),
            { dismissOnBackdrop: false },
          );
        }
      },
      // 입력한 글자로 목록을 좁힌다. 비우면 다시 전부 보인다.
      onInputValueChange: ({ inputValue }) => {
        this.visible = filterComboboxItems(this.items, inputValue);
        this.collection = createComboboxCollection(this.visible);
        this.zag.update();
        this.requestUpdate();
      },
      onValueChange: ({ value }) => {
        this.value = value[0];
        this.dispatchEvent(new Event("change", { bubbles: true }));
      },
    }),
  });

  override disconnectedCallback() {
    this.detachSheet?.();
    this.detachSheet = undefined;
    this.unsubNarrow?.();
    this.unsubNarrow = undefined;
    super.disconnectedCallback();
  }

  override connectedCallback() {
    super.connectedCallback();
    this.narrow = isNarrowViewport();
    this.unsubNarrow = subscribeNarrowViewport((narrow) => {
      this.narrow = narrow;
      this.requestUpdate();
    });
    if (this.items.length) return;
    const input = this.content.find((node) => node instanceof HTMLInputElement);
    const datalist = this.content.find((node) => node instanceof HTMLDataListElement);
    if (input) {
      this.label = input.getAttribute("aria-label") ?? undefined;
      this.placeholder = input.placeholder || undefined;
      this.name = input.name || undefined;
      this.disabled ||= input.disabled;
      this.value ??= input.value || undefined;
    }
    this.items = [...(datalist?.options ?? [])].map((option) => ({
      value: option.value,
      label: option.textContent?.trim() ?? option.value,
      disabled: option.disabled,
    }));
    this.visible = this.items;
    this.collection = createComboboxCollection(this.visible);
  }

  protected override render() {
    return html`<div
      class="hkui-combobox"
      data-variant=${this.variant ?? nothing}
      data-size=${this.size ?? nothing}
    >
      <div class="hkui-combobox-control">
        <input class="hkui-combobox-input" />
        <button class="hkui-combobox-trigger" type="button"></button>
        ${this.name ? html`<input type="hidden" name=${this.name} .value=${this.value ?? ""} />` : nothing}
      </div>
      <div class="hkui-combobox-positioner">
        <ul class="hkui-combobox-content">
          ${
            this.visible.length
              ? this.visible.map(
                  (item) =>
                    html`<li class="hkui-combobox-item" data-value=${item.value}>
                      ${item.label}
                    </li>`,
                )
              : html`<li class="hkui-combobox-empty" role="presentation">맞는 항목이 없습니다</li>`
          }
        </ul>
      </div>
    </div>`;
  }

  protected override updated() {
    const api = this.zag.api;
    if (!api) return;
    // Lit가 그린 요소마다 Zag가 정한 속성·이벤트를 입힌다. 상태가 바뀌면 다시 그리며 바뀐 것만 고친다.
    const part = (selector: string) => this.querySelector<HTMLElement>(selector)!;
    const spread = this.zag.spread.bind(this.zag);
    spread(part(".hkui-combobox"), api.getRootProps());
    spread(part(".hkui-combobox-control"), api.getControlProps());
    const input = part(".hkui-combobox-input");
    spread(input, api.getInputProps());
    // 보이는 label 요소를 두지 않으므로 이름은 aria-label로 준다.
    input.removeAttribute("aria-labelledby");
    if (this.label) input.setAttribute("aria-label", this.label);
    const trigger = part(".hkui-combobox-trigger");
    spread(trigger, api.getTriggerProps());
    trigger.setAttribute("aria-label", api.open ? "목록 닫기" : "목록 열기");
    spread(
      part(".hkui-combobox-positioner"),
      applySheetPositionerProps(api.getPositionerProps(), this.isSheet, api.open),
    );
    spread(part(".hkui-combobox-content"), api.getContentProps());
    for (const element of this.querySelectorAll<HTMLElement>(".hkui-combobox-item")) {
      const item = this.visible.find((candidate) => candidate.value === element.dataset.value);
      if (item) spread(element, api.getItemProps({ item }));
    }
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "hkui-combobox": HkuiCombobox;
  }
}
