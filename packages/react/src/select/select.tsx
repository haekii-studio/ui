import type { Contract } from "@haekii-studio/ui/contract";
import { Children, createElement, isValidElement, type SelectHTMLAttributes } from "react";
import { useFieldControl } from "../field/field.js";

type SelectContract = Contract["select"];

const supportsBaseSelect = () =>
  typeof CSS !== "undefined" &&
  typeof CSS.supports === "function" &&
  CSS.supports("appearance", "base-select");

/** 셀렉트 속성. 이 인터페이스에 직접 적은 속성이 문서 속성 표가 된다. 나머지는 기본 select 속성을 그대로 받는다. */
export interface SelectProps extends Omit<SelectHTMLAttributes<HTMLSelectElement>, "size"> {
  /**
   * 스타일
   * @default "outlined"
   */
  variant?: SelectContract["variant"];
  /**
   * 크기
   * @default "m"
   */
  size?: SelectContract["size"];
  /** 면의 재질. 생략하면 테마 재질을 따른다 */
  material?: SelectContract["material"];
  /** 면의 입체감. 생략하면 테마 입체감을 따른다 */
  depth?: SelectContract["depth"];
  /**
   * 펼친 목록 표시 방식. auto는 좁은 화면(<= 767px)에서 하단 시트로 바뀐다
   * @default "auto"
   */
  presentation?: SelectContract["presentation"];
  /** 오류 상태(aria-invalid). 무엇이 틀렸는지는 글로 함께 알린다 */
  invalid?: boolean;
  /** 경고 상태(data-warning). 오류 상태가 아닐 때 표시한다 */
  warning?: boolean;
  /** 성공 상태(data-valid). 오류·경고 상태가 아닐 때 표시한다 */
  valid?: boolean;
  /** 비활성 */
  disabled?: boolean;
}

/**
 * 셀렉트. 브라우저 기본 선택 상자(`<select class="hkui-select">`)를 그대로 그린다.
 * 키보드·폼 제출·change 이벤트는 브라우저가, 생김새는 디자인 시스템 CSS가 맡는다. 보기는 `<option>`으로 넣는다.
 * 폭은 담는 칸을 채운다. 폼 필드(Field) 안에 두면 라벨·도움말·오류 문구와 저절로 이어진다.
 */
export function Select({
  variant,
  size,
  material,
  depth,
  presentation,
  invalid,
  warning,
  valid,
  className,
  children,
  ...rest
}: SelectProps) {
  const field = useFieldControl(
    rest,
    invalid || rest["aria-invalid"] === true || rest["aria-invalid"] === "true",
    { warning, valid },
  );
  // appearance: base-select 지원 브라우저에서 긴 선택 값이 1줄 말줄임(...)되도록 selectedcontent 슬롯을 자동으로 둔다.
  const hasCustomButton = Children.toArray(children).some(
    (child) => isValidElement(child) && child.type === "button",
  );
  const injectSelectedContent = supportsBaseSelect() && !hasCustomButton;
  return (
    <select
      {...rest}
      {...field}
      className={className ? `hkui-select ${className}` : "hkui-select"}
      data-variant={variant}
      data-size={size}
      data-material={material}
      data-depth={depth}
      data-presentation={presentation}
    >
      {injectSelectedContent && <button type="button">{createElement("selectedcontent")}</button>}
      {children}
    </select>
  );
}
