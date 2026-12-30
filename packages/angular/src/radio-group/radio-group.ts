import { booleanAttribute, Component, input, model } from "@angular/core";
import type { Contract } from "@haekii-studio/ui/contract";

type RadioGroupContract = Contract["radioGroup"];

/** 선택지 하나. */
export interface RadioGroupOption {
  value: string;
  label: string;
  disabled?: boolean;
}

let nextId = 0;

/**
 * 라디오 그룹. 여러 선택지 중 하나를 고른다. 진짜 라디오 묶음을 그려
 * 방향키 이동·선택은 브라우저가, 생김새는 디자인 시스템 CSS(.hkui-radio-group)가 맡는다.
 *
 * @example
 * ```html
 * <hkui-radio-group label="공개 범위" [options]="visibilities" [(value)]="visibility" />
 * ```
 */
@Component({
  selector: "hkui-radio-group",
  // 태그 자신은 배치에 끼어들지 않는다. 생김새는 안쪽 묶음이 맡는다.
  host: { style: "display: contents" },
  template: `
    <div
      class="hkui-radio-group"
      role="radiogroup"
      [attr.aria-label]="label() ?? null"
      [attr.aria-invalid]="invalid() ? 'true' : null"
      [attr.aria-required]="required() ? 'true' : null"
      [attr.aria-disabled]="disabled() ? 'true' : null"
      [attr.data-size]="size() ?? null"
      [attr.data-orientation]="orientation() ?? null"
      [attr.data-depth]="depth() || null"
      [attr.data-invalid]="invalid() ? '' : null"
      [attr.data-warning]="!invalid() && warning() ? '' : null"
      [attr.data-valid]="!invalid() && !warning() && valid() ? '' : null"
      [attr.data-required]="required() ? '' : null"
    >
      @for (option of options(); track option.value) {
        <label>
          <input
            type="radio"
            [name]="name()"
            [value]="option.value"
            [checked]="option.value === value()"
            [required]="required()"
            [disabled]="disabled() || option.disabled"
            (change)="value.set(option.value)"
          />{{ option.label }}
        </label>
      }
    </div>
  `,
})
export class HkuiRadioGroup {
  /** 선택지 목록 */
  readonly options = input.required<RadioGroupOption[]>();
  /** 묶음 이름(aria-label). 폼 필드(Field) 안에서는 필드 라벨이 이름이 된다 */
  readonly label = input<string>();
  /** 고른 값. [(value)]로 주고받는다 */
  readonly value = model<string>();
  /** 라디오 이름. 폼으로 제출할 때 쓴다. 없으면 자동으로 정한다 */
  readonly name = input(`hkui-radio-group-${++nextId}`);
  /**
   * 크기
   * @default "m"
   */
  readonly size = input<RadioGroupContract["size"]>();
  /**
   * 선택지를 놓는 방향
   * @default "vertical"
   */
  readonly orientation = input<RadioGroupContract["orientation"]>();
  /** 면의 입체감. 생략하면 테마 입체감을 따른다 */
  readonly depth = input<RadioGroupContract["depth"]>();
  /** 오류 상태(aria-invalid · data-invalid). 무엇이 틀렸는지는 글로 함께 알린다 */
  readonly invalid = input(false, { transform: booleanAttribute });
  /** 경고 상태(data-warning). 오류 상태가 아닐 때 표시한다 */
  readonly warning = input(false, { transform: booleanAttribute });
  /** 성공 상태(data-valid). 오류·경고 상태가 아닐 때 표시한다 */
  readonly valid = input(false, { transform: booleanAttribute });
  /** 필수 선택(aria-required · data-required · input required) */
  readonly required = input(false, { transform: booleanAttribute });
  /** 묶음 전체 비활성 */
  readonly disabled = input(false, { transform: booleanAttribute });
}
