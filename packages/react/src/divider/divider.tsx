import type { Contract } from "@haekii-studio/ui/contract";
import type { HTMLAttributes, ReactNode } from "react";

type DividerContract = Contract["divider"];

/** 구분선 속성. 이 인터페이스에 직접 적은 속성이 문서 속성 표가 된다. */
export interface DividerProps extends Omit<HTMLAttributes<HTMLElement>, "children"> {
  /**
   * 선 방향
   * @default "horizontal"
   */
  orientation?: DividerContract["orientation"];
  /**
   * 선 모양
   * @default "solid"
   */
  variant?: DividerContract["variant"];
  /** 꾸밈으로만 긋는 선. 스크린 리더가 경계로 읽지 않는다 */
  decorative?: boolean;
  /** 가로선 가운데에 둘 짧은 글. 세로선에서는 쓰지 않는다 */
  children?: ReactNode;
}

/**
 * 구분선. 글자 없는 가로선은 `<hr class="hkui-divider">`로,
 * 세로선이나 글자를 넣은 가로선은 role="separator"인 `<div class="hkui-divider">`로 그린다.
 */
export function Divider({
  orientation,
  variant,
  decorative,
  className,
  children,
  ...rest
}: DividerProps) {
  const classes = className ? `hkui-divider ${className}` : "hkui-divider";
  const vertical = orientation === "vertical";
  const label = vertical ? null : children;
  if (!vertical && (label === undefined || label === null || label === false))
    return (
      <hr
        {...rest}
        className={classes}
        aria-hidden={decorative ? "true" : undefined}
        data-variant={variant}
      />
    );
  return (
    <div
      {...rest}
      className={classes}
      role={decorative ? "none" : "separator"}
      aria-orientation={vertical && !decorative ? "vertical" : undefined}
      data-orientation={orientation}
      data-variant={variant}
    >
      {label}
    </div>
  );
}
