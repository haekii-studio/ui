import { booleanAttribute, Directive, input } from "@angular/core";
import type { Contract } from "@haekii-studio/ui/contract";

type TextFieldContract = Contract["textField"];

/**
 * 텍스트 필드. 원래 input 요소에 붙여 디자인 시스템 CSS(.hkui-text-field)의 클래스와 data 속성을 단다.
 * 입력·폼 제출·폼 연결(ngModel 등)은 브라우저와 Angular 기본 동작 그대로다. 폭은 담는 칸을 채운다.
 *
 * @example
 * ```html
 * <input hkuiTextField size="s" aria-label="제목" />
 * ```
 */
@Directive({
  selector: "input[hkuiTextField]",
  host: {
    class: "hkui-text-field",
    "[attr.data-variant]": "variant() ?? null",
    "[attr.data-size]": "size() ?? null",
    "[attr.data-depth]": "depth() || null",
    "[attr.aria-invalid]": 'invalid() ? "true" : null',
    "[attr.data-warning]": '!invalid() && warning() ? "" : null',
    "[attr.data-valid]": '!invalid() && !warning() && valid() ? "" : null',
  },
})
export class HkuiTextField {
  /**
   * 스타일
   * @default "outlined"
   */
  readonly variant = input<TextFieldContract["variant"]>();
  /**
   * 크기
   * @default "m"
   */
  readonly size = input<TextFieldContract["size"]>();
  /** 면의 입체감. 생략하면 테마 입체감을 따른다 */
  readonly depth = input<TextFieldContract["depth"]>();
  /** 오류 상태(aria-invalid). 무엇이 틀렸는지는 글로 함께 알린다 */
  readonly invalid = input(false, { transform: booleanAttribute });
  /** 경고 상태(data-warning). 오류 상태가 아닐 때 표시한다 */
  readonly warning = input(false, { transform: booleanAttribute });
  /** 성공 상태(data-valid). 오류·경고 상태가 아닐 때 표시한다 */
  readonly valid = input(false, { transform: booleanAttribute });
}

/**
 * 텍스트 필드를 감싼 칸. 원래 div 요소에 붙여 칸 안 앞뒤에 아이콘이나 버튼을 둔다(.hkui-text-field-control).
 * 감싼 칸이 테두리·바탕·크기를 맡고, 안쪽 `hkuiTextField` 입력 칸은 남은 폭을 채운다.
 * 비활성·읽기 전용·오류는 안쪽 input의 속성을 그대로 따른다.
 *
 * @example
 * ```html
 * <div hkuiTextFieldControl size="s">
 *   <span slot="start" aria-hidden="true"><svg>…</svg></span>
 *   <input hkuiTextField type="search" aria-label="검색" />
 * </div>
 * ```
 */
@Directive({
  selector: "div[hkuiTextFieldControl]",
  host: {
    class: "hkui-text-field-control",
    "[attr.data-variant]": "variant() ?? null",
    "[attr.data-size]": "size() ?? null",
    "[attr.data-depth]": "depth() || null",
    "[attr.data-invalid]": 'invalid() ? "" : null',
    "[attr.data-warning]": '!invalid() && warning() ? "" : null',
    "[attr.data-valid]": '!invalid() && !warning() && valid() ? "" : null',
  },
})
export class HkuiTextFieldControl {
  /**
   * 스타일
   * @default "outlined"
   */
  readonly variant = input<TextFieldContract["variant"]>();
  /**
   * 크기
   * @default "m"
   */
  readonly size = input<TextFieldContract["size"]>();
  /** 면의 입체감. 생략하면 테마 입체감을 따른다 */
  readonly depth = input<TextFieldContract["depth"]>();
  /** 오류 상태(data-invalid) */
  readonly invalid = input(false, { transform: booleanAttribute });
  /** 경고 상태(data-warning) */
  readonly warning = input(false, { transform: booleanAttribute });
  /** 성공 상태(data-valid) */
  readonly valid = input(false, { transform: booleanAttribute });
}
