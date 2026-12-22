import type { Contract } from "@haekii-studio/ui/contract";
import type { HTMLAttributes } from "react";

type SpinnerContract = Contract["spinner"];

/** 스피너 속성. 이 인터페이스에 직접 적은 속성이 문서 속성 표가 된다. */
export interface SpinnerProps extends Omit<HTMLAttributes<HTMLSpanElement>, "children"> {
  /**
   * 고리 지름
   * @default "m"
   */
  size?: SpinnerContract["size"];
  /**
   * 무엇을 기다리는지(aria-label)
   * @default "불러오는 중"
   */
  label?: string;
}

/** 스피너. role="status"와 이름을 붙인 `<span class="hkui-spinner">`를 그린다. */
export function Spinner({ size, label = "불러오는 중", className, ...rest }: SpinnerProps) {
  return (
    <span
      {...rest}
      className={className ? `hkui-spinner ${className}` : "hkui-spinner"}
      role="status"
      data-size={size}
      aria-label={label}
    />
  );
}
