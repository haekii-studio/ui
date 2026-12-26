import type { Contract } from "@haekii-studio/ui/contract";
import type { InputHTMLAttributes } from "react";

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
  /** 네이티브 input이라 자식을 받을 수 없다. 글자는 바깥 <label>로 감싼다 */
  children?: never;
}

/**
 * 스위치. 진짜 `<input type="checkbox" role="switch" class="hkui-switch">`를 그린다.
 * 켬·끔으로 읽히고, Space로 켜고 끄기·폼 제출은 브라우저가 맡는다. 글자와 함께 label로 감싼다.
 */
export function Switch({ size, depth, className, ...rest }: SwitchProps) {
  return (
    <input
      {...rest}
      type="checkbox"
      role="switch"
      className={className ? `hkui-switch ${className}` : "hkui-switch"}
      data-size={size}
      data-depth={depth}
    />
  );
}
