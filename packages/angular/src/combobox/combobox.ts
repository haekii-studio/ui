import {
  booleanAttribute,
  Component,
  computed,
  DestroyRef,
  effect,
  ElementRef,
  inject,
  input,
  model,
  signal,
} from "@angular/core";
import {
  applySheetPositionerProps,
  attachPopupSheetGestures,
  isNarrowViewport,
  resolvePresentation,
  subscribeNarrowViewport,
} from "@haekii-studio/ui/core/adaptive-presentation";
import {
  COMBOBOX_DEFAULTS,
  connect,
  createComboboxCollection,
  filterComboboxItems,
  machine,
  type Props,
} from "@haekii-studio/ui/core/combobox";
import type { Contract } from "@haekii-studio/ui/contract";
import { createZagMachine, omitAttrs, HkuiSpread } from "../shared/zag";

type ComboboxContract = Contract["combobox"];

/** 보기 하나. */
export interface ComboboxOption {
  value: string;
  label: string;
  disabled?: boolean;
}

let nextId = 0;

/**
 * 콤보박스. 입력하며 목록을 좁혀 고르는 자동완성이다. 생김새는 디자인 시스템 CSS(.hkui-combobox)가,
 * 키보드 이동·강조·열고 닫기·위치 계산·ARIA 연결은 `@haekii-studio/ui`의 Zag.js 콤보박스 기계가 맡는다.
 * React와 같은 기계와 같은 마크업이다.
 *
 * @example
 * ```html
 * <hkui-combobox label="담당자" [options]="owners" [(value)]="owner" />
 * ```
 */
@Component({
  selector: "hkui-combobox",
  imports: [HkuiSpread],
  host: { style: "display: contents" },
  template: `
    <div
      class="hkui-combobox"
      [attr.data-variant]="variant() ?? null"
      [attr.data-size]="size() ?? null"
      [attr.data-depth]="depth() || null"
      [attr.data-invalid]="invalid() ? '' : null"
      [attr.data-warning]="!invalid() && warning() ? '' : null"
      [attr.data-valid]="!invalid() && !warning() && valid() ? '' : null"
      [attr.data-required]="required() ? '' : null"
      [hkuiSpread]="parts()?.root"
    >
      <div class="hkui-combobox-control" [hkuiSpread]="parts()?.control">
        <input class="hkui-combobox-input" [hkuiSpread]="parts()?.input" />
        <button
          class="hkui-combobox-trigger"
          type="button"
          [hkuiSpread]="parts()?.trigger"
        ></button>
        @if (name()) {
          <input type="hidden" [name]="name()" [value]="value() ?? ''" />
        }
      </div>
      <!-- 목록을 뿌리 요소 안에 두어 크기 변수를 그대로 물려받게 한다. 위치는 기계가 Floating UI로 계산한다. -->
      <div class="hkui-combobox-positioner" [hkuiSpread]="parts()?.positioner">
        <ul
          class="hkui-combobox-content"
          [attr.data-material]="material() || null"
          [hkuiSpread]="parts()?.content"
        >
          @for (option of visible(); track option.value) {
            <li
              class="hkui-combobox-item"
              [attr.data-value]="option.value"
              [hkuiSpread]="parts()?.items?.get(option.value)"
            >
              {{ option.label }}
            </li>
          } @empty {
            <li class="hkui-combobox-empty" role="presentation">맞는 항목이 없습니다</li>
          }
        </ul>
      </div>
    </div>
  `,
})
export class HkuiCombobox {
  /** 보기 목록 */
  readonly options = input.required<ComboboxOption[]>();
  /** 입력의 이름(aria-label). 폼 필드(Field) 안에서는 필드 라벨이 이름이 된다 */
  readonly label = input<string>();
  /** 고른 값. [(value)]로 주고받는다 */
  readonly value = model<string | undefined>();
  /** 입력이 비었을 때 보일 플레이스홀더 */
  readonly placeholder = input<string>();
  /** 폼으로 제출할 때의 이름 */
  readonly name = input<string>();
  /**
   * 스타일
   * @default "outlined"
   */
  readonly variant = input<ComboboxContract["variant"]>();
  /**
   * 크기
   * @default "m"
   */
  readonly size = input<ComboboxContract["size"]>();
  /** 목록 면의 재질. 생략하면 테마 재질을 따른다 */
  readonly material = input<ComboboxContract["material"]>();
  /** 면의 입체감. 생략하면 테마 입체감을 따른다 */
  readonly depth = input<ComboboxContract["depth"]>();
  /**
   * 목록 표시 방식. auto는 좁은 화면(<= 767px)에서 하단 시트로 바뀐다
   * @default "auto"
   */
  readonly presentation = input<ComboboxContract["presentation"]>();
  /** 오류 상태(aria-invalid · data-invalid). 무엇이 틀렸는지는 글로 함께 알린다 */
  readonly invalid = input(false, { transform: booleanAttribute });
  /** 경고 상태(data-warning). 오류 상태가 아닐 때 표시한다 */
  readonly warning = input(false, { transform: booleanAttribute });
  /** 성공 상태(data-valid). 오류·경고 상태가 아닐 때 표시한다 */
  readonly valid = input(false, { transform: booleanAttribute });
  /** 필수 입력(required · data-required) */
  readonly required = input(false, { transform: booleanAttribute });
  /** 비활성 */
  readonly disabled = input(false, { transform: booleanAttribute });

  private readonly machineId = `hkui-combobox-${++nextId}`;
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly narrow = signal(isNarrowViewport());
  private readonly isSheet = computed(
    () => resolvePresentation(this.presentation(), this.narrow()) === "sheet",
  );
  /** 입력한 글자. 이 글자로 목록을 좁히고, 비우면 다시 전부 보인다. */
  private readonly query = signal("");

  protected readonly visible = computed(() => filterComboboxItems(this.options(), this.query()));
  private readonly collection = computed(() => createComboboxCollection(this.visible()));

  private readonly api = createZagMachine(
    machine,
    (service, normalize) => connect(service, normalize),
    (): Partial<Props<ComboboxOption>> => {
      const value = this.value();
      return {
        ...COMBOBOX_DEFAULTS,
        positioning: this.isSheet()
          ? { ...COMBOBOX_DEFAULTS.positioning, applyStyles: false, listeners: false }
          : COMBOBOX_DEFAULTS.positioning,
        id: this.machineId,
        collection: this.collection(),
        placeholder: this.placeholder(),
        disabled: this.disabled(),
        // 고른 값은 바깥(model)이 다룬다. 비울 때도 빈 목록으로 넘겨야 기계가 이전 값에 합치지 않는다.
        value: value ? [value] : [],
        onInputValueChange: ({ inputValue }) => this.query.set(inputValue),
        onValueChange: ({ value: next }) => this.value.set(next[0]),
      };
    },
  ).api;

  constructor() {
    inject(DestroyRef).onDestroy(subscribeNarrowViewport((value) => this.narrow.set(value)));

    effect((onCleanup) => {
      const api = this.api();
      if (!api?.open || !this.isSheet()) return;
      const positioner = this.host.querySelector<HTMLElement>(".hkui-combobox-positioner");
      const content = this.host.querySelector<HTMLElement>(".hkui-combobox-content");
      if (!positioner || !content) return;
      const detach = attachPopupSheetGestures(positioner, content, () => api.setOpen(false), {
        dismissOnBackdrop: false,
      });
      onCleanup(detach);
    });
  }

  /** 요소마다 입힐 zag 속성. 기계 상태나 보이는 목록이 바뀔 때만 다시 만든다. */
  protected readonly parts = computed(() => {
    const api = this.api();
    if (!api) return undefined;
    return {
      root: api.getRootProps(),
      control: api.getControlProps(),
      // 보이는 label 요소를 두지 않으므로 이름은 aria-label로 준다.
      input: {
        ...omitAttrs(api.getInputProps(), ["aria-labelledby"]),
        ...(this.label() ? { "aria-label": this.label() } : {}),
        ...(this.invalid() ? { "aria-invalid": "true" } : {}),
        ...(this.required() ? { required: "", "aria-required": "true" } : {}),
      },
      trigger: { ...api.getTriggerProps(), "aria-label": api.open ? "목록 닫기" : "목록 열기" },
      positioner: applySheetPositionerProps(api.getPositionerProps(), this.isSheet(), api.open),
      content: api.getContentProps(),
      items: new Map(this.visible().map((item) => [item.value, api.getItemProps({ item })])),
    };
  });
}
