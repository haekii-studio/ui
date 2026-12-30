import type { Contract } from "@haekii-studio/ui/contract";
import { useId, useState } from "react";
import { useFieldControl, useFieldLabelId } from "../field/field.js";

type RadioGroupContract = Contract["radioGroup"];

/** 선택지 하나. */
export interface RadioGroupOption {
  value: string;
  label: string;
  disabled?: boolean;
}

/** 라디오 그룹 속성. 이 인터페이스에 직접 적은 속성이 문서 속성 표가 된다. */
export interface RadioGroupProps {
  /** 선택지 목록 */
  options: RadioGroupOption[];
  /** 묶음 이름(aria-label). 폼 필드(Field) 안에서는 필드 라벨이 이름이 된다 */
  label?: string;
  /** 고른 값. 주면 바깥에서 다루고(제어), 없으면 컴포넌트가 기억한다 */
  value?: string;
  /** 처음 고른 값 */
  defaultValue?: string;
  /** 고른 값이 바뀔 때 */
  onValueChange?: (value: string) => void;
  /** 라디오 이름. 폼으로 제출할 때 쓴다. 없으면 자동으로 정한다 */
  name?: string;
  /** 묶음 id. 폼 필드 안에서는 필드가 준다 */
  id?: string;
  /**
   * 크기
   * @default "m"
   */
  size?: RadioGroupContract["size"];
  /**
   * 선택지를 놓는 방향
   * @default "vertical"
   */
  orientation?: RadioGroupContract["orientation"];
  /** 면의 입체감. 생략하면 테마 입체감을 따른다 */
  depth?: RadioGroupContract["depth"];
  /** 오류 상태(aria-invalid · data-invalid). 무엇이 틀렸는지는 글로 함께 알린다 */
  invalid?: boolean;
  /** 경고 상태(data-warning). 오류 상태가 아닐 때 표시한다 */
  warning?: boolean;
  /** 성공 상태(data-valid). 오류·경고 상태가 아닐 때 표시한다 */
  valid?: boolean;
  /** 필수 선택(aria-required · data-required · input required) */
  required?: boolean;
  /** 묶음 전체 비활성 */
  disabled?: boolean;
  /** 바깥에서 더할 클래스 */
  className?: string;
}

/**
 * 라디오 그룹. 여러 선택지 중 하나를 고른다. 진짜 라디오 묶음을 그려
 * 방향키 이동·선택은 브라우저가, 생김새는 디자인 시스템 CSS(.hkui-radio-group)가 맡는다.
 * 폼 필드(Field) 안에 두면 라벨·도움말·오류·필수·비활성이 저절로 이어진다.
 */
export function RadioGroup({
  options,
  label,
  value,
  defaultValue,
  onValueChange,
  name,
  id,
  size,
  orientation,
  depth,
  invalid,
  warning,
  valid,
  required,
  disabled,
  className,
}: RadioGroupProps) {
  const autoName = useId();
  const [inner, setInner] = useState(defaultValue);
  const current = value ?? inner;
  const field = useFieldControl({ id, required, disabled }, invalid, { warning, valid });
  const fieldLabelId = useFieldLabelId();
  const isDisabled = Boolean(field.disabled);

  return (
    <div
      id={field.id}
      className={className ? `hkui-radio-group ${className}` : "hkui-radio-group"}
      role="radiogroup"
      aria-label={label}
      aria-labelledby={label ? undefined : fieldLabelId}
      aria-describedby={field["aria-describedby"]}
      aria-invalid={field["aria-invalid"]}
      aria-required={field.required ? true : undefined}
      aria-disabled={isDisabled ? true : undefined}
      data-size={size}
      data-orientation={orientation}
      data-depth={depth}
      data-invalid={field["aria-invalid"] ? "" : undefined}
      data-warning={field["data-warning"]}
      data-valid={field["data-valid"]}
      data-required={field.required ? "" : undefined}
    >
      {options.map((option) => (
        <label key={option.value}>
          <input
            type="radio"
            name={name ?? autoName}
            value={option.value}
            checked={option.value === current}
            required={field.required}
            disabled={isDisabled || option.disabled}
            onChange={() => {
              setInner(option.value);
              onValueChange?.(option.value);
            }}
          />
          {option.label}
        </label>
      ))}
    </div>
  );
}
