import { booleanAttribute, Directive, input } from "@angular/core";
import type { Contract } from "@haekii-studio/ui/contract";

type SwitchContract = Contract["switch"];

/**
 * 스위치. 원래 체크박스 요소에 붙여 디자인 시스템 CSS(.hkui-switch)의 모양과 role="switch"를 단다.
 * 켬·끔으로 읽히고, Space로 켜고 끄기·폼 연결은 브라우저와 Angular 기본 동작 그대로다. 글자와 함께 label로 감싼다.
 *
 * @example
 * ```html
 * <label><input type="checkbox" hkuiSwitch /> 알림</label>
 * ```
 */
@Directive({
  selector: "input[type=checkbox][hkuiSwitch]",
  host: {
    class: "hkui-switch",
    role: "switch",
    "[attr.data-size]": "size() ?? null",
    "[attr.data-depth]": "depth() || null",
    "[attr.aria-invalid]": 'invalid() ? "true" : null',
    "[attr.data-warning]": '!invalid() && warning() ? "" : null',
    "[attr.data-valid]": '!invalid() && !warning() && valid() ? "" : null',
  },
})
export class HkuiSwitch {
  /**
   * 크기
   * @default "m"
   */
  readonly size = input<SwitchContract["size"]>();
  /** 면의 입체감. 생략하면 테마 입체감을 따른다 */
  readonly depth = input<SwitchContract["depth"]>();
  /** 오류 상태(aria-invalid). 무엇이 틀렸는지는 글로 함께 알린다 */
  readonly invalid = input(false, { transform: booleanAttribute });
  /** 경고 상태(data-warning). 오류 상태가 아닐 때 표시한다 */
  readonly warning = input(false, { transform: booleanAttribute });
  /** 성공 상태(data-valid). 오류·경고 상태가 아닐 때 표시한다 */
  readonly valid = input(false, { transform: booleanAttribute });
}
