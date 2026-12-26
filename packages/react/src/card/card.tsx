import type { Contract } from "@haekii-studio/ui/contract";
import type { HTMLAttributes, ReactNode } from "react";

type CardContract = Contract["card"];

/** 카드 속성. 이 인터페이스에 직접 적은 속성이 문서 속성 표가 된다. */
export interface CardProps extends Omit<HTMLAttributes<HTMLDivElement>, "color"> {
  /**
   * 스타일
   * @default "outlined"
   */
  variant?: CardContract["variant"];
  /**
   * 안쪽 여백 단계
   * @default "m"
   */
  size?: CardContract["size"];
  /**
   * 면의 재질(plain · accent 제외)
   * @default "solid"
   */
  material?: CardContract["material"];
  /** 면의 입체감. 생략하면 테마 입체감을 따른다 */
  depth?: CardContract["depth"];
  /** 가장자리까지 채우는 미디어 자리 */
  media?: ReactNode;
  /** 제목 자리. 클릭 가능한 카드는 이 안의 링크·버튼에 className="hkui-card-link"를 준다 */
  header?: ReactNode;
  /** 푸터 자리 */
  footer?: ReactNode;
  children?: ReactNode;
}

/**
 * 카드. `<div class="hkui-card">`을 그리고, 미디어·제목·푸터는 slot 자리에 둔다.
 */
export function Card({
  variant,
  size,
  material,
  depth,
  media,
  header,
  footer,
  className,
  children,
  ...rest
}: CardProps) {
  return (
    <div
      {...rest}
      className={className ? `hkui-card ${className}` : "hkui-card"}
      data-variant={variant}
      data-size={size}
      data-material={material}
      data-depth={depth}
    >
      {media !== undefined && <div slot="media">{media}</div>}
      {header !== undefined && <div slot="header">{header}</div>}
      {children}
      {footer !== undefined && <div slot="footer">{footer}</div>}
    </div>
  );
}
