import type { Contract } from "@haekii-studio/ui/contract";
import type { InputHTMLAttributes } from "react";
import { useFieldControl } from "../field/field.js";

type SwitchContract = Contract["switch"];

/** 스위치 속성. 이 인터페이스에 직접 적은 속성이 문서 속성 표가 된다. 나머지는 기본 input 속성을 그대로 받는다. */
export interface SwitchProps extends Omit<
  InputHTMLAttributes<HTMLInputElement>,
  "type" | "size" | "role" | "children"
> {
  /**
   * 크기
   * @default "m"
   */
  size?: SwitchContract["size"];
  /** 면의 입체감. 생략하면 테마 입체감을 따른다 */
  depth?: SwitchContract["depth"];
  /** 오류 상태(aria-invalid). 무엇이 틀렸는지는 글로 함께 알린다 */
  invalid?: boolean;
  /** 경고 상태(data-warning). 오류 상태가 아닐 때 표시한다 */
  warning?: boolean;
  /** 성공 상태(data-valid). 오류·경고 상태가 아닐 때 표시한다 */
  valid?: boolean;
  /** 네이티브 input이라 자식을 받을 수 없다. 글자는 바깥 <label>로 감싼다 */
  children?: never;
}

/**
 * 스위치. 진짜 `<input type="checkbox" role="switch" class="hkui-switch">`를 그린다.
 * 켬·끔으로 읽히고, Space로 켜고 끄기·폼 제출은 브라우저가 맡는다. 글자와 함께 label로 감싼다.
 * 폼 필드(Field) 안에 두면 라벨·도움말·오류·필수·비활성이 저절로 이어진다.
 */
export function Switch({ size, depth, invalid, warning, valid, className, ...rest }: SwitchProps) {
  const field = useFieldControl(rest, invalid, { warning, valid });
  return (
    <input
      {...rest}
      {...field}
      type="checkbox"
      role="switch"
      className={className ? `hkui-switch ${className}` : "hkui-switch"}
      data-size={size}
      data-depth={depth}
    />
  );
}
