import { booleanAttribute, Component, input, model } from "@angular/core";
import type { Contract } from "@haekii-studio/ui/contract";
import { injectIcons } from "../shared/icons";

type SegmentedControlContract = Contract["segmentedControl"];

/** 선택지 하나. */
export interface SegmentedControlOption {
  value: string;
  label: string;
  /** 글자 앞 아이콘 SVG 문자열. 믿을 수 있는 값만 넘긴다 */
  icon?: string;
  disabled?: boolean;
}

let nextId = 0;

/**
 * 세그먼트 컨트롤. 짧은 선택지 중 하나를 고른다. 진짜 라디오 묶음을 그려
 * 방향키 이동·선택은 브라우저가, 생김새는 디자인 시스템 CSS(.hkui-segmented-control)가 맡는다.
 *
 * @example
 * ```html
 * <hkui-segmented-control label="보기" [options]="views" [(value)]="view" />
 * ```
 */
@Component({
  selector: "hkui-segmented-control",
  // 태그 자신은 배치에 끼어들지 않는다. 생김새는 안쪽 묶음이 맡는다.
  host: { style: "display: contents" },
  template: `
    <div
      class="hkui-segmented-control"
      role="radiogroup"
      [attr.aria-label]="label()"
      [attr.aria-disabled]="disabled() ? 'true' : null"
      [attr.data-size]="size() ?? null"
      [attr.data-fit]="fit() ?? null"
      [attr.data-depth]="depth() || null"
    >
      @for (option of options(); track option.value) {
        <label>
          <input
            type="radio"
            [name]="name()"
            [value]="option.value"
            [checked]="option.value === current()"
            [disabled]="disabled() || option.disabled"
            (change)="value.set(option.value)"
          />
          @if (option.icon) {
            <span
              class="hkui-segmented-control-icon"
              aria-hidden="true"
              [innerHTML]="trustIcon(option.icon)"
            ></span>
          }
          {{ option.label }}
        </label>
      }
    </div>
  `,
})
export class HkuiSegmentedControl {
  /** 선택지 목록 */
  readonly options = input.required<SegmentedControlOption[]>();
  /** 묶음 이름(aria-label) */
  readonly label = input.required<string>();
  /** 고른 값. [(value)]로 주고받는다. 없으면 첫 선택지 */
  readonly value = model<string>();
  /** 라디오 이름. 폼으로 제출할 때 쓴다. 없으면 자동으로 정한다 */
  readonly name = input(`hkui-segmented-${++nextId}`);
  /**
   * 크기
   * @default "m"
   */
  readonly size = input<SegmentedControlContract["size"]>();
  /**
   * 칸 폭 맞추기. equal은 모든 칸을 같은 폭으로, content는 각 칸 내용 길이에 맞춘다
   * @default "equal"
   */
  readonly fit = input<SegmentedControlContract["fit"]>();
  /** 면의 입체감. 생략하면 테마 입체감을 따른다 */
  readonly depth = input<SegmentedControlContract["depth"]>();
  /** 묶음 전체 비활성 */
  readonly disabled = input(false, { transform: booleanAttribute });

  private readonly icons = injectIcons();

  protected trustIcon(svg: string) {
    return this.icons.trust(svg);
  }

  protected current() {
    return this.value() ?? this.options()[0]?.value;
  }
}
