import type { Contract } from "@haekii-studio/ui/contract";
import { useEffect, useRef, type InputHTMLAttributes } from "react";
import { useFieldControl } from "../field/field.js";

type CheckboxContract = Contract["checkbox"];

/** 체크박스 속성. 이 인터페이스에 직접 적은 속성이 문서 속성 표가 된다. 나머지는 기본 input 속성을 그대로 받는다. */
export interface CheckboxProps extends Omit<
  InputHTMLAttributes<HTMLInputElement>,
  "type" | "size" | "children"
> {
  /**
   * 크기
   * @default "m"
   */
  size?: CheckboxContract["size"];
  /** 면의 입체감. 생략하면 테마 입체감을 따른다 */
  depth?: CheckboxContract["depth"];
  /** 일부만 켬(하위 항목 중 몇 개만 골랐을 때) */
  indeterminate?: boolean;
  /** 잘못된 값(aria-invalid). 필수 동의를 하지 않았을 때 등 */
  invalid?: boolean;
  /** 경고 상태(data-warning). 오류 상태가 아닐 때 표시한다 */
  warning?: boolean;
  /** 성공 상태(data-valid). 오류·경고 상태가 아닐 때 표시한다 */
  valid?: boolean;
  /** 네이티브 input이라 자식을 받을 수 없다. 글자는 바깥 <label>로 감싼다 */
  children?: never;
}

/**
 * 체크박스. 진짜 `<input type="checkbox" class="hkui-checkbox">`를 그린다.
 * Space로 켜고 끄기·폼 제출은 브라우저가, 생김새는 디자인 시스템 CSS가 맡는다. 글자와 함께 label로 감싼다.
 * 폼 필드(Field) 안에 두면 라벨·도움말·오류·필수·비활성이 저절로 이어진다.
 */
export function Checkbox({
  size,
  depth,
  indeterminate = false,
  invalid,
  warning,
  valid,
  className,
  ...rest
}: CheckboxProps) {
  const input = useRef<HTMLInputElement>(null);
  const field = useFieldControl(rest, invalid, { warning, valid });

  // indeterminate는 HTML 속성이 없어 요소의 속성으로 직접 정한다.
  useEffect(() => {
    if (input.current) input.current.indeterminate = indeterminate;
  }, [indeterminate]);

  return (
    <input
      {...rest}
      {...field}
      ref={input}
      type="checkbox"
      className={className ? `hkui-checkbox ${className}` : "hkui-checkbox"}
      data-size={size}
      data-depth={depth}
    />
  );
}
