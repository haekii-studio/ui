import { booleanAttribute, Directive, input } from "@angular/core";
import type { Contract } from "@haekii-studio/ui/contract";

type CheckboxContract = Contract["checkbox"];

/**
 * 체크박스. 원래 체크박스 요소에 붙여 디자인 시스템 CSS(.hkui-checkbox)의 클래스와 data 속성을 단다.
 * Space로 켜고 끄기·폼 제출·폼 연결(ngModel 등)은 브라우저와 Angular 기본 동작 그대로다. 글자와 함께 label로 감싼다.
 *
 * @example
 * ```html
 * <label><input type="checkbox" hkuiCheckbox size="s" /> 알림 받기</label>
 * ```
 */
@Directive({
  selector: "input[type=checkbox][hkuiCheckbox]",
  host: {
    class: "hkui-checkbox",
    "[attr.data-size]": "size() ?? null",
    "[attr.data-depth]": "depth() || null",
    "[attr.aria-invalid]": 'invalid() ? "true" : null',
    "[attr.data-warning]": '!invalid() && warning() ? "" : null',
    "[attr.data-valid]": '!invalid() && !warning() && valid() ? "" : null',
    "[indeterminate]": "indeterminate()",
  },
})
export class HkuiCheckbox {
  /**
   * 크기
   * @default "m"
   */
  readonly size = input<CheckboxContract["size"]>();
  /** 면의 입체감. 생략하면 테마 입체감을 따른다 */
  readonly depth = input<CheckboxContract["depth"]>();
  /** 일부만 켬(하위 항목 중 몇 개만 골랐을 때) */
  readonly indeterminate = input(false, { transform: booleanAttribute });
  /** 잘못된 값(aria-invalid). 필수 동의를 하지 않았을 때 등 */
  readonly invalid = input(false, { transform: booleanAttribute });
  /** 경고 상태(data-warning). 오류 상태가 아닐 때 표시한다 */
  readonly warning = input(false, { transform: booleanAttribute });
  /** 성공 상태(data-valid). 오류·경고 상태가 아닐 때 표시한다 */
  readonly valid = input(false, { transform: booleanAttribute });
}
