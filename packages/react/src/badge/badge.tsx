import type { Contract } from "@haekii-studio/ui/contract";
import type { HTMLAttributes, ReactNode } from "react";

type BadgeContract = Contract["badge"];

/** 배지 속성. 이 인터페이스에 직접 적은 속성이 문서 속성 표가 된다. */
export interface BadgeProps extends Omit<HTMLAttributes<HTMLSpanElement>, "color"> {
  /**
   * 내용의 성격(색)
   * @default "neutral"
   */
  color?: BadgeContract["color"];
  /**
   * 스타일
   * @default "filled"
   */
  variant?: BadgeContract["variant"];
  /**
   * 크기
   * @default "m"
   */
  size?: BadgeContract["size"];
  /**
   * 모양
   * @default "pill"
   */
  shape?: BadgeContract["shape"];
  /** 글자 앞에 놓을 아이콘. 꾸밈이라 aria-hidden으로 둔다 */
  start?: ReactNode;
  /** 글자 뒤에 놓을 아이콘. 꾸밈이라 aria-hidden으로 둔다 */
  end?: ReactNode;
  children?: ReactNode;
}

/**
 * 배지. 상태·분류·개수를 짧게 알리는 작은 표지다. `<span class="hkui-badge">`을 그리고
 * 아이콘은 slot="start"·"end" 자리에 둔다.
 */
export function Badge({
  color,
  variant,
  size,
  shape,
  start,
  end,
  className,
  children,
  ...rest
}: BadgeProps) {
  return (
    <span
      {...rest}
      className={className ? `hkui-badge ${className}` : "hkui-badge"}
      data-color={color}
      data-variant={variant}
      data-size={size}
      data-shape={shape}
    >
      {start !== undefined && (
        <span slot="start" aria-hidden="true">
          {start}
        </span>
      )}
      {children}
      {end !== undefined && (
        <span slot="end" aria-hidden="true">
          {end}
        </span>
      )}
    </span>
  );
}
