import { booleanAttribute, Directive, input } from "@angular/core";
import type { Contract } from "@haekii-studio/ui/contract";

type TextareaContract = Contract["textarea"];

/**
 * 텍스트 영역. 원래 textarea 요소에 붙여 디자인 시스템 CSS(.hkui-textarea)의 클래스와 data 속성을 단다.
 * 입력·폼 제출·폼 연결(ngModel 등)은 브라우저와 Angular 기본 동작 그대로다. 폭은 담는 칸을 채운다.
 *
 * @example
 * ```html
 * <textarea hkuiTextarea resize="auto" aria-label="회의 메모"></textarea>
 * ```
 */
@Directive({
  selector: "textarea[hkuiTextarea]",
  host: {
    class: "hkui-textarea",
    "[attr.data-variant]": "variant() ?? null",
    "[attr.data-size]": "size() ?? null",
    "[attr.data-resize]": "resize() ?? null",
    "[attr.data-depth]": "depth() || null",
    "[attr.aria-invalid]": 'invalid() ? "true" : null',
    "[attr.data-warning]": '!invalid() && warning() ? "" : null',
    "[attr.data-valid]": '!invalid() && !warning() && valid() ? "" : null',
  },
})
export class HkuiTextarea {
  /**
   * 스타일
   * @default "outlined"
   */
  readonly variant = input<TextareaContract["variant"]>();
  /**
   * 크기
   * @default "m"
   */
  readonly size = input<TextareaContract["size"]>();
  /**
   * 크기 조절. auto는 내용에 맞춰 높이가 늘어난다
   * @default "vertical"
   */
  readonly resize = input<TextareaContract["resize"]>();
  /** 면의 입체감. 생략하면 테마 입체감을 따른다 */
  readonly depth = input<TextareaContract["depth"]>();
  /** 오류 상태(aria-invalid). 무엇이 틀렸는지는 글로 함께 알린다 */
  readonly invalid = input(false, { transform: booleanAttribute });
  /** 경고 상태(data-warning). 오류 상태가 아닐 때 표시한다 */
  readonly warning = input(false, { transform: booleanAttribute });
  /** 성공 상태(data-valid). 오류·경고 상태가 아닐 때 표시한다 */
  readonly valid = input(false, { transform: booleanAttribute });
}
