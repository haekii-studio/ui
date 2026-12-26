import { Directive, input } from "@angular/core";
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
}
