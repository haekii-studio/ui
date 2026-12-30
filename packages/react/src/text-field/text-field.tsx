import type { Contract } from "@haekii-studio/ui/contract";
import type { InputHTMLAttributes, ReactNode, Ref } from "react";
import { useFieldControl } from "../field/field.js";

type TextFieldContract = Contract["textField"];

/** 텍스트 필드 속성. 이 인터페이스에 직접 적은 속성이 문서 속성 표가 된다. 나머지는 기본 input 속성을 그대로 받는다. */
export interface TextFieldProps extends Omit<
  InputHTMLAttributes<HTMLInputElement>,
  "className" | "color" | "size" | "ref"
> {
  /**
   * 스타일
   * @default "outlined"
   */
  variant?: TextFieldContract["variant"];
  /**
   * 크기
   * @default "m"
   */
  size?: TextFieldContract["size"];
  /** 면의 입체감. 생략하면 테마 입체감을 따른다 */
  depth?: TextFieldContract["depth"];
  /** 오류 상태(aria-invalid). 무엇이 틀렸는지는 글로 함께 알린다 */
  invalid?: boolean;
  /** 경고 상태(data-warning). 오류 상태가 아닐 때 표시한다 */
  warning?: boolean;
  /** 성공 상태(data-valid). 오류·경고 상태가 아닐 때 표시한다 */
  valid?: boolean;
  /** 칸 안 앞쪽에 둘 아이콘 등. 주면 칸을 감싼 .hkui-text-field-control로 그린다 */
  start?: ReactNode;
  /** 칸 안 뒤쪽에 둘 아이콘이나 지우기·보기 버튼. 주면 칸을 감싼 .hkui-text-field-control로 그린다 */
  end?: ReactNode;
  /** 바깥에서 더할 클래스. 앞뒤 요소가 있으면 감싼 칸에 붙는다 */
  className?: string;
  ref?: Ref<HTMLInputElement>;
}

/**
 * 텍스트 필드. 진짜 `<input class="hkui-text-field">`를 그린다.
 * 입력·폼 연결은 브라우저의 `<input>`이, 생김새는 디자인 시스템 CSS가 맡는다. 폭은 담는 칸을 채운다.
 * 폼 필드(Field) 안에 두면 라벨·도움말·오류 문구와 저절로 이어진다.
 * start·end를 주면 칸 안 앞뒤에 아이콘이나 버튼을 둔다. 꾸밈 아이콘은 aria-hidden으로, 버튼에는 이름을 준다.
 */
export function TextField({
  variant,
  size,
  depth,
  invalid,
  warning,
  valid,
  start,
  end,
  className,
  ...rest
}: TextFieldProps) {
  const field = useFieldControl(rest, invalid, { warning, valid });
  if (start === undefined && end === undefined) {
    return (
      <input
        {...rest}
        {...field}
        className={className ? `hkui-text-field ${className}` : "hkui-text-field"}
        data-variant={variant}
        data-size={size}
        data-depth={depth}
      />
    );
  }
  // 앞뒤 요소가 있으면 감싼 칸이 테두리·바탕·크기·상태를 맡고, 안쪽 입력 칸은 남은 폭을 채운다.
  return (
    <div
      className={className ? `hkui-text-field-control ${className}` : "hkui-text-field-control"}
      data-variant={variant}
      data-size={size}
      data-depth={depth}
      data-invalid={field["aria-invalid"] ? "" : undefined}
      data-warning={field["data-warning"]}
      data-valid={field["data-valid"]}
    >
      {start !== undefined && <span slot="start">{start}</span>}
      <input {...rest} {...field} className="hkui-text-field" />
      {end !== undefined && <span slot="end">{end}</span>}
    </div>
  );
}
