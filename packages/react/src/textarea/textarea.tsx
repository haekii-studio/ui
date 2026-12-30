import type { Contract } from "@haekii-studio/ui/contract";
import type { Ref, TextareaHTMLAttributes } from "react";
import { useFieldControl } from "../field/field.js";

type TextareaContract = Contract["textarea"];

/** 텍스트 영역 속성. 이 인터페이스에 직접 적은 속성이 문서 속성 표가 된다. 나머지는 기본 textarea 속성을 그대로 받는다. */
export interface TextareaProps extends Omit<
  TextareaHTMLAttributes<HTMLTextAreaElement>,
  "className"
> {
  /**
   * 스타일
   * @default "outlined"
   */
  variant?: TextareaContract["variant"];
  /**
   * 크기
   * @default "m"
   */
  size?: TextareaContract["size"];
  /**
   * 크기 조절. auto는 내용에 맞춰 높이가 늘어난다
   * @default "vertical"
   */
  resize?: TextareaContract["resize"];
  /** 면의 입체감. 생략하면 테마 입체감을 따른다 */
  depth?: TextareaContract["depth"];
  /** 오류 상태(aria-invalid). 무엇이 틀렸는지는 글로 함께 알린다 */
  invalid?: boolean;
  /** 경고 상태(data-warning). 오류 상태가 아닐 때 표시한다 */
  warning?: boolean;
  /** 성공 상태(data-valid). 오류·경고 상태가 아닐 때 표시한다 */
  valid?: boolean;
  /** 바깥에서 더할 클래스 */
  className?: string;
  ref?: Ref<HTMLTextAreaElement>;
}

/**
 * 텍스트 영역. 진짜 `<textarea class="hkui-textarea">`를 그린다.
 * 입력·폼 제출은 브라우저가, 생김새는 디자인 시스템 CSS가 맡는다. 폭은 담는 칸을 채운다.
 * 폼 필드(Field) 안에 두면 라벨·도움말·오류 문구와 저절로 이어진다.
 */
export function Textarea({
  variant,
  size,
  resize,
  depth,
  invalid,
  warning,
  valid,
  className,
  ...rest
}: TextareaProps) {
  const field = useFieldControl(rest, invalid, { warning, valid });
  return (
    <textarea
      {...rest}
      {...field}
      className={className ? `hkui-textarea ${className}` : "hkui-textarea"}
      data-variant={variant}
      data-size={size}
      data-resize={resize}
      data-depth={depth}
    />
  );
}
