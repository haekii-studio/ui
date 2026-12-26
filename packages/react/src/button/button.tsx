import { isIconOnly } from "@haekii-studio/ui/core/icon-only";
import type { Contract } from "@haekii-studio/ui/contract";
import {
  useCallback,
  type AnchorHTMLAttributes,
  type ButtonHTMLAttributes,
  type MouseEvent,
  type ReactElement,
  type ReactNode,
  type Ref,
} from "react";
import { assignRef, mergeProps, renderWithElement } from "../shared/merge-props.js";

type ButtonContract = Contract["button"];

/** 버튼 속성. 이 인터페이스에 직접 적은 속성이 문서 속성 표가 된다. */
export interface ButtonProps extends Omit<
  ButtonHTMLAttributes<HTMLButtonElement>,
  "className" | "color" | "type" | "disabled" | "ref"
> {
  /**
   * 색. 동작의 성격
   * @default "neutral"
   */
  color?: ButtonContract["color"];
  /**
   * 스타일. 눈에 띄는 정도
   * @default "accent"
   */
  variant?: ButtonContract["variant"];
  /**
   * 크기
   * @default "m"
   */
  size?: ButtonContract["size"];
  /**
   * 면의 재질(filled · outlined · filled-outlined에서 적용)
   * @default "solid"
   */
  material?: ButtonContract["material"];
  /** 면의 입체감. 생략하면 테마 입체감을 따른다 */
  depth?: ButtonContract["depth"];
  /** 로딩 중. 글자 자리에 도는 고리를 그리고 폭은 그대로 둔다 */
  loading?: boolean;
  /** 끝에 아래 화살표. 메뉴·팝오버를 여는 버튼임을 알린다 */
  withCaret?: boolean;
  /** 글자 앞에 놓을 장식(아이콘 등) */
  start?: ReactNode;
  /** 글자 뒤에 놓을 장식(아이콘·배지 등) */
  end?: ReactNode;
  /** 비활성. 흐려지고 누를 수 없다 */
  disabled?: boolean;
  /**
   * 폼 안에서 누를 때의 동작
   * @default "button"
   */
  type?: "button" | "submit" | "reset";
  /** 다른 주소로 이동할 때. 있으면 button 대신 링크(a)로 그린다 */
  href?: string;
  /** 링크로 그릴 때 a에 그대로 옮길 속성(target·rel 등) */
  linkProps?: Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "href" | "className" | "color">;
  /** 라우터 링크처럼 다른 요소로 그린다. 예: render={<Link to="/schedule" />} */
  render?: ReactElement;
  /** 바깥에서 더할 클래스 */
  className?: string;
  children?: ReactNode;
  ref?: Ref<HTMLElement>;
}

/** 그려진 내용을 보고 아이콘 전용 표시(data-icon-only)를 붙인다. 내용이 바뀌면 다시 본다. */
function useIconOnly(ref: Ref<HTMLElement> | undefined) {
  return useCallback(
    (element: HTMLElement | null) => {
      const release = assignRef(ref, element);
      if (!element) return;
      const check = () => element.toggleAttribute("data-icon-only", isIconOnly(element));
      check();
      const observer = new MutationObserver(check);
      observer.observe(element, { childList: true, characterData: true, subtree: true });
      // 요소가 빠지면 React가 이 정리 함수를 부른다(React 19 ref 정리).
      return () => {
        observer.disconnect();
        if (release) release();
        else assignRef(ref, null);
      };
    },
    [ref],
  );
}

/**
 * 버튼. 누르면 바로 동작을 실행한다. 생김새는 디자인 시스템 CSS(.hkui-button)가 맡고,
 * 누르기·초점·비활성 처리는 브라우저의 `<button>`이 맡는다. 글자 없이 아이콘만 넣으면 정사각형 아이콘 버튼이 된다.
 */
export function Button({
  color,
  variant,
  size,
  material,
  depth,
  loading = false,
  withCaret = false,
  start,
  end,
  href,
  linkProps,
  render,
  className,
  type = "button",
  disabled = false,
  ref,
  children,
  ...rest
}: ButtonProps) {
  const elementRef = useIconOnly(ref);
  const shared = {
    className: className ? `hkui-button ${className}` : "hkui-button",
    "data-color": color,
    "data-variant": variant,
    "data-size": size,
    "data-material": material,
    "data-depth": depth,
    "data-with-caret": withCaret ? "" : undefined,
  };
  const content = (
    <>
      {start !== undefined && <span slot="start">{start}</span>}
      {children}
      {end !== undefined && <span slot="end">{end}</span>}
    </>
  );

  // 라우터 링크처럼 다른 요소로 그릴 때는 버튼 속성과 내용을 그 요소에 합친다.
  if (render !== undefined) {
    const { onClick, tabIndex, ...otherRest } = rest;
    const own: Record<string, unknown> = {
      ...shared,
      "data-loading": loading ? "" : undefined,
      "aria-busy": loading ? true : undefined,
      "aria-disabled": disabled ? true : undefined,
      tabIndex: disabled ? -1 : tabIndex,
      onClick: disabled
        ? (event: MouseEvent) => {
            event.preventDefault();
            event.stopPropagation();
          }
        : onClick,
      children: content,
    };
    // renderWithElement는 ref 값을 읽지 않고 대상 요소의 ref와 composeRefs로 합쳐 넘길 뿐이다.
    // eslint-disable-next-line react-hooks/refs
    return renderWithElement(render, { ...mergeProps(otherRest, own), ref: elementRef });
  }

  // 링크는 a로 그린다. 비활성 링크는 href를 빼고 aria-disabled로 알린다.
  if (href !== undefined) {
    return (
      <a
        {...linkProps}
        {...shared}
        ref={elementRef}
        href={disabled ? undefined : href}
        aria-disabled={disabled ? true : undefined}
        aria-label={rest["aria-label"]}
      >
        {content}
      </a>
    );
  }

  return (
    <button
      {...rest}
      {...shared}
      ref={elementRef}
      type={type}
      disabled={disabled}
      data-loading={loading ? "" : undefined}
      aria-busy={loading ? true : undefined}
    >
      {content}
    </button>
  );
}
