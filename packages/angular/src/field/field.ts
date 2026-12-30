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
type Control =
  HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement | HTMLButtonElement | HTMLDivElement;
type Synced = "invalid" | "warning" | "valid" | "required" | "disabled";

/**
 * 필드가 찾아 잇는 입력 칸. 처음 나오는 하나만 잇는다.
 * 라디오 그룹은 내부 radio input 대신 묶음 요소를 우선 잡고, 날짜·시간 선택기는 숨은 input을 빼고 여는 버튼을 잇는다.
 */
const CONTROL =
  ".hkui-radio-group[role='radiogroup'], input:not([type='hidden']), textarea, select, .hkui-date-picker-trigger, .hkui-time-picker-trigger";

let count = 0;

/**
 * 폼 필드. 원래 div 요소에 붙여 디자인 시스템 CSS(.hkui-field)의 라벨·입력 칸·도움말·상태 문구 묶음으로 만든다.
 * 안에 넣은 입력 칸을 찾아 라벨의 for/aria-labelledby, 도움말·상태 문구의 aria-describedby,
 * 오류(aria-invalid)·경고(data-warning)·성공(data-valid)·필수(required)·비활성(disabled)을 잇는다.
 * 버튼 기반 트리거(날짜·시간 선택기)에는 ARIA 규격상 aria-required를 달지 않고 라벨 안 숨김 텍스트 "(필수)"로 알린다.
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
    "[attr.data-size]": "size() ?? null",
    "[attr.data-invalid]": 'isInvalid() ? "" : null',
    "[attr.data-warning]": 'isWarning() ? "" : null',
    "[attr.data-valid]": 'isValid() ? "" : null',
    "[attr.data-disabled]": 'disabled() ? "" : null',
    "[attr.data-required]": 'required() ? "" : null',
  },
  template: `
    @if (label()) {
      <label class="hkui-field-label" [id]="labelId">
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
    @if (warningMessage()) {
      <p class="hkui-field-warning" role="status" [id]="ownWarningId()">{{ warningMessage() }}</p>
    }
    @if (successMessage()) {
      <p class="hkui-field-success" role="status" [id]="ownSuccessId()">{{ successMessage() }}</p>
    }
    @if (error()) {
      <p class="hkui-field-error" role="alert" [id]="ownErrorId()">{{ error() }}</p>
    }
    @if (counter()) {
      <span class="hkui-field-counter">{{ counter() }}</span>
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
  /** 경고 문구. 주면 경고 상태가 되고 입력 칸의 aria-describedby로 잇는다 */
  readonly warningMessage = input<string>();
  /** 성공 문구. 주면 성공 상태가 되고 입력 칸의 aria-describedby로 잇는다 */
  readonly successMessage = input<string>();
  /** 글자 수 등 보조 카운터 표시 */
  readonly counter = input<string>();
  /** 필수 입력. 라벨에 *를 보이고 안쪽 입력 칸에 required를 준다 */
  readonly required = input(false, { transform: booleanAttribute });
  /** 오류 상태. 안쪽 입력 칸에 aria-invalid를 준다 */
  readonly invalid = input(false, { transform: booleanAttribute });
  /** 경고 상태. 오류 상태가 아닐 때 안쪽 입력 칸에 data-warning을 준다 */
  readonly warning = input(false, { transform: booleanAttribute });
  /** 성공 상태. 오류·경고 상태가 아닐 때 안쪽 입력 칸에 data-valid를 준다 */
  readonly valid = input(false, { transform: booleanAttribute });
  /** 비활성. 안쪽 입력 칸에 disabled를 준다 */
  readonly disabled = input(false, { transform: booleanAttribute });
  /**
   * 배치
   * @default "vertical"
   */
  readonly orientation = input<FieldContract["orientation"]>();
  /**
   * 안쪽 입력 칸 크기. 가로 배치에서 라벨 세로 중앙을 맞춘다
   * @default "m"
   */
  readonly size = input<FieldContract["size"]>();
  /** 입력 칸에 id가 없을 때 붙일 id. 주지 않으면 만든다 */
  readonly htmlFor = input<string>();
  /** 도움말 id. 주지 않으면 만든다 */
  readonly descriptionId = input<string>();
  /** 오류 문구 id. 주지 않으면 만든다 */
  readonly errorId = input<string>();
  /** 경고 문구 id. 주지 않으면 만든다 */
  readonly warningId = input<string>();
  /** 성공 문구 id. 주지 않으면 만든다 */
  readonly successId = input<string>();

  private readonly element = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly baseId = `hkui-field-${++count}`;
  protected readonly labelId = `${this.baseId}-label`;
  // 필드가 입력 칸에 직접 준 상태. 쓰는 쪽이 입력 칸에 따로 준 상태는 필드가 거두지 않는다.
  private readonly applied: Record<Synced, boolean> = {
    invalid: false,
    warning: false,
    valid: false,
    required: false,
    disabled: false,
  };

  protected readonly isInvalid = computed(() => this.invalid() || Boolean(this.error()));
  protected readonly isWarning = computed(
    () => !this.isInvalid() && (this.warning() || Boolean(this.warningMessage())),
  );
  protected readonly isValid = computed(
    () =>
      !this.isInvalid() && !this.isWarning() && (this.valid() || Boolean(this.successMessage())),
  );
  protected readonly ownDescriptionId = computed(
    () => this.descriptionId() ?? `${this.baseId}-description`,
  );
  protected readonly ownWarningId = computed(() => this.warningId() ?? `${this.baseId}-warning`);
  protected readonly ownSuccessId = computed(() => this.successId() ?? `${this.baseId}-success`);
  protected readonly ownErrorId = computed(() => this.errorId() ?? `${this.baseId}-error`);

  constructor() {
    // 입력 칸은 쓰는 쪽 템플릿이 그리므로, 그려진 뒤마다 다시 찾아 잇는다(입력 칸이 바뀌어도 따라간다).
    afterEveryRender(() => this.connectControl());
  }

  private connectControl() {
    const control = this.element.querySelector<Control>(CONTROL);
    if (!control) return;
    const isRadioGroup = control.classList.contains("hkui-radio-group");
    const isButtonTrigger = control instanceof HTMLButtonElement;
    if (!control.id) control.id = this.htmlFor() ?? `${this.baseId}-control`;

    const label = this.element.querySelector<HTMLLabelElement>(":scope > .hkui-field-label");
    if (label) {
      if (isRadioGroup) {
        label.removeAttribute("for");
        if (!control.getAttribute("aria-label")) {
          control.setAttribute("aria-labelledby", this.labelId);
        }
      } else {
        label.htmlFor = control.id;
      }

      // 버튼 기반 트리거는 aria-required를 쓸 수 없으므로 라벨 안 숨김 텍스트 "(필수)"로 알린다.
      const existingSrOnly = label.querySelector<HTMLElement>(":scope > .hkui-field-sr-only");
      if (isButtonTrigger && this.required()) {
        if (!existingSrOnly) {
          const span = document.createElement("span");
          span.className = "hkui-field-sr-only";
          span.textContent = " (필수)";
          label.append(span);
        }
      } else if (existingSrOnly) {
        existingSrOnly.remove();
      }
    }

    // 쓰는 쪽이 준 aria-describedby는 남기고, 필드의 도움말·상태 문구 id만 바꿔 끼운다.
    const own = [
      this.ownDescriptionId(),
      this.ownWarningId(),
      this.ownSuccessId(),
      this.ownErrorId(),
    ];
    const ids = (control.getAttribute("aria-describedby") ?? "")
      .split(/\s+/)
      .filter((id) => id && !own.includes(id));
    if (this.description()) ids.push(this.ownDescriptionId());
    if (this.warningMessage()) ids.push(this.ownWarningId());
    if (this.successMessage()) ids.push(this.ownSuccessId());
    if (this.error()) ids.push(this.ownErrorId());
    if (ids.length > 0) control.setAttribute("aria-describedby", ids.join(" "));
    else control.removeAttribute("aria-describedby");

    const wrapper = control.closest<HTMLElement>(
      ".hkui-combobox, .hkui-date-picker, .hkui-time-picker, .hkui-chat-composer, .hkui-text-field-control",
    );
    const ownedWrapper = wrapper && this.element.contains(wrapper) ? wrapper : null;
    const setAttr = (el: HTMLElement | null, name: string, on: boolean, value = "") => {
      if (!el) return;
      if (on) el.setAttribute(name, value);
      else el.removeAttribute(name);
    };

    this.sync("invalid", this.isInvalid(), (on) => {
      setAttr(control, "aria-invalid", on, "true");
      if (isRadioGroup) setAttr(control, "data-invalid", on);
      setAttr(ownedWrapper, "data-invalid", on);
    });
    this.sync("warning", this.isWarning(), (on) => {
      setAttr(control, "data-warning", on);
      setAttr(ownedWrapper, "data-warning", on);
    });
    this.sync("valid", this.isValid(), (on) => {
      setAttr(control, "data-valid", on);
      setAttr(ownedWrapper, "data-valid", on);
    });
    this.sync("required", this.required(), (on) => {
      if (isRadioGroup) {
        setAttr(control, "aria-required", on, "true");
        setAttr(control, "data-required", on);
        for (const radio of control.querySelectorAll<HTMLInputElement>("input[type='radio']")) {
          radio.required = on;
        }
      } else if ("required" in control) {
        control.required = on;
        setAttr(ownedWrapper, "data-required", on);
      } else if (!isButtonTrigger) {
        setAttr(control, "aria-required", on, "true");
        setAttr(ownedWrapper, "data-required", on);
      } else {
        setAttr(ownedWrapper, "data-required", on);
      }
    });
    this.sync("disabled", this.disabled(), (on) => {
      if (isRadioGroup) {
        setAttr(control, "aria-disabled", on, "true");
        for (const radio of control.querySelectorAll<HTMLInputElement>("input[type='radio']")) {
          radio.disabled = on;
        }
      } else if ("disabled" in control) {
        control.disabled = on;
      }
      if (ownedWrapper?.classList.contains("hkui-chat-composer")) {
        setAttr(ownedWrapper, "data-disabled", on);
      }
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
