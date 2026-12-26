import type { Contract } from "@haekii-studio/ui/contract";
import { useId, type HTMLAttributes, type ReactElement, type ReactNode } from "react";
import { mergeProps, renderWithElement } from "../shared/merge-props.js";

type SidebarNavigationContract = Contract["sidebarNavigation"];

/** 데이터로 그리는 항목 하나. href가 없으면 버튼으로 그린다. */
export interface SidebarNavigationItemData {
  /** 항목 이름 */
  label: ReactNode;
  /** 누르면 갈 주소 */
  href?: string;
  /** 이름 앞 아이콘. aria-hidden으로 둔다 */
  icon?: ReactNode;
  /** 이름 끝 개수·상태 표지 */
  badge?: ReactNode;
  /** 이름 끝 보조 요소(단축키·이동 화살표 등). 배경 없이 우측 끝에 놓인다 */
  end?: ReactNode;
  /** 현재 화면 */
  current?: boolean;
  /** 비활성 */
  disabled?: boolean;
  /** 하위 메뉴 */
  items?: readonly SidebarNavigationItemData[];
}

/** 데이터로 그리는 묶음 하나. */
export interface SidebarNavigationGroupData {
  /** 묶음 제목. 없으면 제목 없이 목록만 둔다 */
  label?: ReactNode;
  /** 제목을 눌러 접고 펼친다 */
  collapsible?: boolean;
  /** 접는 묶음을 펼친 채로 시작한다. 기본은 펼침 */
  defaultOpen?: boolean;
  items: readonly SidebarNavigationItemData[];
}

/** 사이드바 속성. 이 인터페이스에 직접 적은 속성이 문서 속성 표가 된다. */
export interface SidebarNavigationProps extends HTMLAttributes<HTMLElement> {
  /**
   * 탐색 영역의 이름(aria-label)
   * @default "주 메뉴"
   */
  label?: string;
  /**
   * 항목 높이와 글자 크기
   * @default "m"
   */
  size?: SidebarNavigationContract["size"];
  /** 면의 입체감. 생략하면 테마 입체감을 따른다 */
  depth?: SidebarNavigationContract["depth"];
  /** 아이콘만 남는 좁은 레일로 접는다. 이름은 화면에서만 숨겨 그대로 읽힌다 */
  collapsed?: boolean;
  /** 본문 위에 고정되는 머리말 자리 */
  header?: ReactNode;
  /** 본문 아래에 고정되는 푸터 자리 */
  footer?: ReactNode;
  /** 묶음과 항목. 라우터 링크처럼 직접 그려야 하면 대신 children에 SidebarNavigationGroup을 넣는다 */
  groups?: readonly SidebarNavigationGroupData[];
  /** groups 대신 본문에 그릴 묶음 */
  children?: ReactNode;
}

/** 묶음 속성. */
export interface SidebarNavigationGroupProps extends HTMLAttributes<HTMLElement> {
  /** 묶음 제목 */
  label?: ReactNode;
  /** 제목을 눌러 접고 펼친다(details · summary) */
  collapsible?: boolean;
  /**
   * 접는 묶음을 펼친 채로 시작한다
   * @default true
   */
  defaultOpen?: boolean;
  /** 목록 항목(SidebarNavigationItem) */
  children?: ReactNode;
}

/** 항목 속성. */
export interface SidebarNavigationItemProps extends HTMLAttributes<HTMLElement> {
  /** 누르면 갈 주소. 없으면 버튼으로 그린다 */
  href?: string;
  /** 이름 앞 아이콘 */
  icon?: ReactNode;
  /** 이름 끝 개수·상태 표지 */
  badge?: ReactNode;
  /** 이름 끝 보조 요소(단축키·이동 화살표 등). 배경 없이 우측 끝에 놓인다 */
  end?: ReactNode;
  /** 현재 화면. aria-current="page"를 준다 */
  current?: boolean;
  /** 비활성 */
  disabled?: boolean;
  /** 하위 메뉴(SidebarNavigationItem) */
  items?: ReactNode;
  /** 라우터 링크처럼 다른 요소로 그린다. 예: render={<Link to="/schedule" />} */
  render?: ReactElement;
  /** 항목 이름 */
  children?: ReactNode;
}

const cx = (base: string, className?: string) => (className ? `${base} ${className}` : base);

/** 목록 항목 하나. li 안에 a나 button을 그리고, 하위 메뉴가 있으면 그 아래 목록을 둔다. */
export function SidebarNavigationItem({
  href,
  icon,
  badge,
  end,
  current,
  disabled,
  items,
  render,
  className,
  children,
  ...rest
}: SidebarNavigationItemProps) {
  const link = href !== undefined || render !== undefined;
  const own: Record<string, unknown> = {
    className: cx("hkui-sidebar-navigation-item", className),
    "aria-current": current ? "page" : undefined,
    children: (
      <>
        {icon !== undefined && (
          <span className="hkui-sidebar-navigation-icon" aria-hidden="true">
            {icon}
          </span>
        )}
        <span className="hkui-sidebar-navigation-label">{children}</span>
        {badge !== undefined && <span className="hkui-sidebar-navigation-badge">{badge}</span>}
        {end !== undefined && <span className="hkui-sidebar-navigation-end">{end}</span>}
      </>
    ),
  };
  // 비활성 링크는 주소를 빼고 링크 역할만 남긴다. 버튼은 원래 disabled를 쓴다.
  if (link) {
    if (disabled) Object.assign(own, { role: "link", "aria-disabled": true });
    else own.href = href;
  } else Object.assign(own, { type: "button", disabled });
  const element = renderWithElement(render ?? (link ? <a /> : <button />), mergeProps(rest, own));
  return (
    <li>
      {element}
      {items !== undefined && <ul className="hkui-sidebar-navigation-list">{items}</ul>}
    </li>
  );
}

/** 제목과 목록을 묶는다. collapsible이면 details · summary로 접고 펼친다. */
export function SidebarNavigationGroup({
  label,
  collapsible,
  defaultOpen = true,
  className,
  children,
  ...rest
}: SidebarNavigationGroupProps) {
  const id = useId();
  const list = <ul className="hkui-sidebar-navigation-list">{children}</ul>;
  const classes = cx("hkui-sidebar-navigation-group", className);
  if (collapsible && label !== undefined)
    return (
      <details {...rest} className={classes} open={defaultOpen}>
        <summary className="hkui-sidebar-navigation-heading">{label}</summary>
        {list}
      </details>
    );
  if (label === undefined)
    return (
      <div {...rest} className={classes}>
        {list}
      </div>
    );
  return (
    <section aria-labelledby={id} {...rest} className={classes}>
      <h2 id={id} className="hkui-sidebar-navigation-heading">
        {label}
      </h2>
      {list}
    </section>
  );
}

function renderItems(items: readonly SidebarNavigationItemData[]) {
  return items.map((item, index) => (
    <SidebarNavigationItem
      key={index}
      href={item.href}
      icon={item.icon}
      badge={item.badge}
      end={item.end}
      current={item.current}
      disabled={item.disabled}
      items={item.items ? renderItems(item.items) : undefined}
    >
      {item.label}
    </SidebarNavigationItem>
  ));
}

/**
 * 사이드바. `<nav class="hkui-sidebar-navigation">`을 그린다.
 * groups로 간단히 그리거나, 라우터 링크를 쓸 때는 children에 SidebarNavigationGroup · SidebarNavigationItem을 직접 넣는다.
 */
export function SidebarNavigation({
  label = "주 메뉴",
  size,
  depth,
  collapsed,
  header,
  footer,
  groups,
  className,
  children,
  ...rest
}: SidebarNavigationProps) {
  return (
    <nav
      aria-label={label}
      {...rest}
      className={cx("hkui-sidebar-navigation", className)}
      data-size={size}
      data-depth={depth}
      data-collapsed={collapsed ? "" : undefined}
    >
      {header !== undefined && <div className="hkui-sidebar-navigation-header">{header}</div>}
      <div className="hkui-sidebar-navigation-body">
        {groups
          ? groups.map((group, index) => (
              <SidebarNavigationGroup
                key={index}
                label={group.label}
                collapsible={group.collapsible}
                defaultOpen={group.defaultOpen}
              >
                {renderItems(group.items)}
              </SidebarNavigationGroup>
            ))
          : children}
      </div>
      {footer !== undefined && <div className="hkui-sidebar-navigation-footer">{footer}</div>}
    </nav>
  );
}
