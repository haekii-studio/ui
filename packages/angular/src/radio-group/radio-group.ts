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
      [attr.aria-label]="label()"
      [attr.aria-disabled]="disabled() ? 'true' : null"
      [attr.data-size]="size() ?? null"
      [attr.data-orientation]="orientation() ?? null"
      [attr.data-depth]="depth() || null"
    >
      @for (option of options(); track option.value) {
        <label>
          <input
            type="radio"
            [name]="name()"
            [value]="option.value"
            [checked]="option.value === value()"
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
  /** 묶음 이름(aria-label) */
  readonly label = input.required<string>();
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
  /** 묶음 전체 비활성 */
  readonly disabled = input(false, { transform: booleanAttribute });
}
