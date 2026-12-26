import {
  afterEveryRender,
  booleanAttribute,
  Component,
  computed,
  Directive,
  ElementRef,
  inject,
  input,
} from "@angular/core";
import type { Contract } from "@haekii-studio/ui/contract";

type FieldContract = Contract["field"];
type Control = HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement | HTMLButtonElement;
type Synced = "invalid" | "required" | "disabled";

/**
 * 필드가 찾아 잇는 입력 칸. 처음 나오는 하나만 잇는다.
 * 날짜 선택기는 폼 값을 숨은 input에 담고 실제로 누르는 칸은 여는 버튼이라, 숨은 input을 빼고 그 버튼을 잇는다.
 */
const CONTROL =
  "input:not([type='hidden']), textarea, select, .hkui-date-picker-trigger, .hkui-time-picker-trigger";

let count = 0;

/**
 * 폼 필드. 원래 div 요소에 붙여 디자인 시스템 CSS(.hkui-field)의 라벨·입력 칸·도움말·오류 문구 묶음으로 만든다.
 * 안에 넣은 입력 칸(input·textarea·select)을 찾아 라벨의 for, 도움말·오류 문구의 aria-describedby,
 * 오류의 aria-invalid, 필수(required)·비활성(disabled)을 잇는다. 입력 칸에 id가 없으면 htmlFor나 새 id를 붙인다.
 *
 * @example
 * ```html
 * <div hkuiField label="프로젝트 이름" description="팀원에게 보이는 이름입니다." required>
 *   <input hkuiTextField name="name" />
 * </div>
 * ```
 */
@Component({
  selector: "div[hkuiField]",
  host: {
    class: "hkui-field",
    "[attr.data-orientation]": "orientation() ?? null",
    "[attr.data-invalid]": 'isInvalid() ? "" : null',
    "[attr.data-disabled]": 'disabled() ? "" : null',
    "[attr.data-required]": 'required() ? "" : null',
  },
  template: `
    @if (label()) {
      <label class="hkui-field-label">
        {{ label() }}
        @if (required()) {
          <span class="hkui-field-required" aria-hidden="true">*</span>
        }
      </label>
    }
    <ng-content />
    @if (description()) {
      <p class="hkui-field-description" [id]="ownDescriptionId()">{{ description() }}</p>
    }
    @if (error()) {
      <p class="hkui-field-error" role="alert" [id]="ownErrorId()">{{ error() }}</p>
    }
  `,
})
export class HkuiField {
  /** 라벨 */
  readonly label = input<string>();
  /** 도움말. 입력 칸의 aria-describedby로 잇는다 */
  readonly description = input<string>();
  /** 오류 문구. 주면 오류 상태가 되고 입력 칸의 aria-describedby로 잇는다 */
  readonly error = input<string>();
  /** 필수 입력. 라벨에 *를 보이고 안쪽 입력 칸에 required를 준다 */
  readonly required = input(false, { transform: booleanAttribute });
  /** 오류 상태. 안쪽 입력 칸에 aria-invalid를 준다 */
  readonly invalid = input(false, { transform: booleanAttribute });
  /** 비활성. 안쪽 입력 칸에 disabled를 준다 */
  readonly disabled = input(false, { transform: booleanAttribute });
  /**
   * 배치
   * @default "vertical"
   */
  readonly orientation = input<FieldContract["orientation"]>();
  /** 입력 칸에 id가 없을 때 붙일 id. 주지 않으면 만든다 */
  readonly htmlFor = input<string>();
  /** 도움말 id. 주지 않으면 만든다 */
  readonly descriptionId = input<string>();
  /** 오류 문구 id. 주지 않으면 만든다 */
  readonly errorId = input<string>();

  private readonly element = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly baseId = `hkui-field-${++count}`;
  // 필드가 입력 칸에 직접 준 상태. 쓰는 쪽이 입력 칸에 따로 준 상태는 필드가 거두지 않는다.
  private readonly applied: Record<Synced, boolean> = {
    invalid: false,
    required: false,
    disabled: false,
  };

  protected readonly isInvalid = computed(() => this.invalid() || Boolean(this.error()));
  protected readonly ownDescriptionId = computed(
    () => this.descriptionId() ?? `${this.baseId}-description`,
  );
  protected readonly ownErrorId = computed(() => this.errorId() ?? `${this.baseId}-error`);

  constructor() {
    // 입력 칸은 쓰는 쪽 템플릿이 그리므로, 그려진 뒤마다 다시 찾아 잇는다(입력 칸이 바뀌어도 따라간다).
    afterEveryRender(() => this.connectControl());
  }

  private connectControl() {
    const control = this.element.querySelector<Control>(CONTROL);
    if (!control) return;
    if (!control.id) control.id = this.htmlFor() ?? `${this.baseId}-control`;
    const label = this.element.querySelector<HTMLLabelElement>(":scope > .hkui-field-label");
    if (label) label.htmlFor = control.id;

    // 쓰는 쪽이 준 aria-describedby는 남기고, 필드의 도움말·오류 id만 바꿔 끼운다.
    const own = [this.ownDescriptionId(), this.ownErrorId()];
    const ids = (control.getAttribute("aria-describedby") ?? "")
      .split(/\s+/)
      .filter((id) => id && !own.includes(id));
    if (this.description()) ids.push(this.ownDescriptionId());
    if (this.error()) ids.push(this.ownErrorId());
    if (ids.length > 0) control.setAttribute("aria-describedby", ids.join(" "));
    else control.removeAttribute("aria-describedby");

    this.sync("invalid", this.isInvalid(), (on) => {
      if (on) control.setAttribute("aria-invalid", "true");
      else control.removeAttribute("aria-invalid");
    });
    this.sync("required", this.required(), (on) => {
      const element: HTMLElement = control;
      if ("required" in control) control.required = on;
      // 버튼(날짜 선택기의 여는 칸)은 필수 속성을 받지 못하고 aria-required도 허용되지 않는다.
      // 필수 표시는 라벨의 *로만 보이고, 값 검사는 쓰는 쪽이 오류 문구로 알린다.
      else if (!(element instanceof HTMLButtonElement)) {
        if (on) element.setAttribute("aria-required", "true");
        else element.removeAttribute("aria-required");
      }
    });
    this.sync("disabled", this.disabled(), (on) => {
      control.disabled = on;
    });
  }

  /** 켜면 입력 칸에 주고, 필드가 준 것만 끌 때 거둔다. */
  private sync(name: Synced, on: boolean, apply: (on: boolean) => void) {
    if (on) {
      apply(true);
      this.applied[name] = true;
    } else if (this.applied[name]) {
      apply(false);
      this.applied[name] = false;
    }
  }
}

/**
 * 필드 묶음. 원래 요소(div·form 등)에 붙여 여러 폼 필드를 같은 간격으로 세로로 쌓는다.
 *
 * @example
 * ```html
 * <div hkuiFieldGroup>
 *   <div hkuiField label="프로젝트 이름">…</div>
 *   <div hkuiField label="설명">…</div>
 * </div>
 * ```
 */
@Directive({
  selector: "[hkuiFieldGroup]",
  host: { class: "hkui-field-group" },
})
export class HkuiFieldGroup {}
