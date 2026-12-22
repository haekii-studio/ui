import type { Contract } from "@haekii-studio/ui/contract";
import {
  Children,
  isValidElement,
  type AnchorHTMLAttributes,
  type HTMLAttributes,
  type ReactNode,
} from "react";

type BreadcrumbContract = Contract["breadcrumb"];

/** 경로 항목 하나. href가 없으면 링크가 아닌 글로 그린다. */
export interface BreadcrumbItem {
  /** 항목에 보일 내용 */
  label: ReactNode;
  /** 누르면 갈 주소. 없으면 링크가 아니다 */
  href?: string;
  /** 현재 페이지. 어느 항목에도 주지 않으면 마지막 항목이 현재 페이지다 */
  current?: boolean;
  /** 링크에 그대로 넘길 속성(aria-label 등) */
  linkProps?: Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "href">;
}

/** 브레드크럼 속성. 이 인터페이스에 직접 적은 속성이 문서 속성 표가 된다. */
export interface BreadcrumbProps extends HTMLAttributes<HTMLElement> {
  /** 경로 항목. 라우터 링크처럼 직접 그려야 하면 대신 children에 항목을 넣는다 */
  items?: readonly BreadcrumbItem[];
  /**
   * 크기
   * @default "m"
   */
  size?: BreadcrumbContract["size"];
  /**
   * 탐색 영역의 이름(aria-label)
   * @default "경로"
   */
  label?: string;
  /** items 대신 그릴 항목. li가 아닌 요소는 li로 감싼다. 현재 페이지에는 aria-current="page"를 직접 준다 */
  children?: ReactNode;
}

function renderItem(item: BreadcrumbItem, current: boolean) {
  const ariaCurrent = current ? ("page" as const) : undefined;
  if (item.href === undefined) return <span aria-current={ariaCurrent}>{item.label}</span>;
  return (
    <a {...item.linkProps} href={item.href} aria-current={ariaCurrent}>
      {item.label}
    </a>
  );
}

/**
 * 브레드크럼. `<nav class="hkui-breadcrumb">``<ol>`을 그린다.
 * items로 간단히 그리거나, 라우터 링크를 쓸 때는 children에 항목을 직접 넣는다.
 */
export function Breadcrumb({
  items,
  size,
  label = "경로",
  className,
  children,
  ...rest
}: BreadcrumbProps) {
  const currentIndex = items
    ? items.some((item) => item.current)
      ? items.findIndex((item) => item.current)
      : items.length - 1
    : -1;
  return (
    <nav
      aria-label={label}
      {...rest}
      className={className ? `hkui-breadcrumb ${className}` : "hkui-breadcrumb"}
      data-size={size}
    >
      <ol>
        {items
          ? items.map((item, index) => (
              <li key={index}>{renderItem(item, index === currentIndex)}</li>
            ))
          : Children.map(children, (child) =>
              isValidElement(child) && child.type === "li" ? child : <li>{child}</li>,
            )}
      </ol>
    </nav>
  );
}
