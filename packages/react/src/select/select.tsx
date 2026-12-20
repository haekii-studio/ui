import type { Contract } from "@haekii-studio/ui/contract";
import type { SelectHTMLAttributes } from "react";
import { useFieldControl } from "../field/field.js";

type SelectContract = Contract["select"];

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
  /**
   * 펼친 목록 표시 방식. auto는 좁은 화면(<= 767px)에서 하단 시트로 바뀐다
   * @default "auto"
   */
  presentation?: SelectContract["presentation"];
  /** 비활성 */
  disabled?: boolean;
}

/**
 * 셀렉트. 웹 컴포넌트와 같이 브라우저 기본 선택 상자(`<select class="hkui-select">`)를 그대로 그린다.
 * 키보드·폼 제출·change 이벤트는 브라우저가, 생김새는 디자인 시스템 CSS가 맡는다. 보기는 `<option>`으로 넣는다.
 * 폭은 담는 칸을 채운다. 폼 필드(Field) 안에 두면 라벨·도움말·오류 문구와 저절로 이어진다.
 */
export function Select({ variant, size, presentation, className, ...rest }: SelectProps) {
  const field = useFieldControl(
    rest,
    rest["aria-invalid"] === true || rest["aria-invalid"] === "true",
  );
  return (
    <select
      {...rest}
      {...field}
      className={className ? `hkui-select ${className}` : "hkui-select"}
      data-variant={variant}
      data-size={size}
      data-presentation={presentation}
    />
  );
}
