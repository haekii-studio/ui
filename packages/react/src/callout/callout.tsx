import { getStatusIconSlot } from "@haekii-studio/ui/core/icons";
import type { Contract } from "@haekii-studio/ui/contract";
import { Children, isValidElement, type HTMLAttributes, type ReactNode } from "react";
import { useIconSvg } from "../shared/icons.js";

type CalloutContract = Contract["callout"];

/** 콜아웃 속성. 이 인터페이스에 직접 적은 속성이 문서 속성 표가 된다. */
export interface CalloutProps extends Omit<HTMLAttributes<HTMLDivElement>, "color"> {
  /**
   * 내용의 성격(색)
   * @default "brand"
   */
  color?: CalloutContract["color"];
  /**
   * 스타일
   * @default "filled-outlined"
   */
  variant?: CalloutContract["variant"];
  /**
   * 크기
   * @default "m"
   */
  size?: CalloutContract["size"];
  /**
   * 첫 줄 앞에 놓을 아이콘. 꾸밈이라 aria-hidden으로 둔다.
   * 생략하면 색에 맞는 기본 아이콘(brand·info 정보 · success · warning · danger)을 쓰고, null이나 false면 아이콘을 두지 않는다
   */
  icon?: ReactNode;
  /** 색에 맞는 기본 아이콘을 그리지 않는다 */
  hideIcon?: boolean;
  children?: ReactNode;
}

/**
 * 콜아웃. 본문 속에 두는 참고·주의 상자다. `<div class="hkui-callout">`을 그리고
 * 아이콘은 slot="icon" 자리에, 제목·문단·목록은 그 옆 한 열에 둔다.
 * 아이콘을 주지 않으면 색에 맞는 기본 아이콘을 그린다. neutral에는 기본 아이콘이 없다.
 */
export function Callout({
  color,
  variant,
  size,
  icon,
  hideIcon,
  className,
  children,
  ...rest
}: CalloutProps) {
  // 자식에 slot="icon"을 직접 둔 경우도 쓰는 쪽 아이콘으로 분리해 첫 열에 두고, 나머지는 본문 래퍼에 담는다.
  const slottedIcons: ReactNode[] = [];
  const bodyChildren: ReactNode[] = [];
  for (const child of Children.toArray(children)) {
    if (isValidElement<{ slot?: string }>(child) && child.props.slot === "icon") {
      slottedIcons.push(child);
    } else {
      bodyChildren.push(child);
    }
  }
  const slotted = slottedIcons.length > 0;
  const defaultSlot =
    icon === undefined && !hideIcon && !slotted ? getStatusIconSlot(color ?? "brand") : undefined;
  const defaultIcon = useIconSvg(defaultSlot);
  const custom = icon !== undefined && icon !== null && icon !== false;
  return (
    <div
      {...rest}
      className={className ? `hkui-callout ${className}` : "hkui-callout"}
      data-color={color}
      data-variant={variant}
      data-size={size}
    >
      {custom && (
        <span slot="icon" aria-hidden="true">
          {icon}
        </span>
      )}
      {defaultSlot && (
        <span
          slot="icon"
          data-hkui-default-icon=""
          aria-hidden="true"
          dangerouslySetInnerHTML={{ __html: defaultIcon }}
        />
      )}
      {slotted && slottedIcons}
      <div className="hkui-callout-body">{slotted ? bodyChildren : children}</div>
    </div>
  );
}
