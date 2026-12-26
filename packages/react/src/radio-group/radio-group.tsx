import type { Contract } from "@haekii-studio/ui/contract";
import { useId, useState } from "react";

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
  /** 묶음 이름(aria-label) */
  label: string;
  /** 고른 값. 주면 바깥에서 다루고(제어), 없으면 컴포넌트가 기억한다 */
  value?: string;
  /** 처음 고른 값 */
  defaultValue?: string;
  /** 고른 값이 바뀔 때 */
  onValueChange?: (value: string) => void;
  /** 라디오 이름. 폼으로 제출할 때 쓴다. 없으면 자동으로 정한다 */
  name?: string;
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
  /** 묶음 전체 비활성 */
  disabled?: boolean;
}

/**
 * 라디오 그룹. 여러 선택지 중 하나를 고른다. 진짜 라디오 묶음을 그려
 * 방향키 이동·선택은 브라우저가, 생김새는 디자인 시스템 CSS(.hkui-radio-group)가 맡는다.
 */
export function RadioGroup({
  options,
  label,
  value,
  defaultValue,
  onValueChange,
  name,
  size,
  orientation,
  depth,
  disabled = false,
}: RadioGroupProps) {
  const autoName = useId();
  const [inner, setInner] = useState(defaultValue);
  const current = value ?? inner;

  return (
    <div
      className="hkui-radio-group"
      role="radiogroup"
      aria-label={label}
      aria-disabled={disabled ? true : undefined}
      data-size={size}
      data-orientation={orientation}
      data-depth={depth}
    >
      {options.map((option) => (
        <label key={option.value}>
          <input
            type="radio"
            name={name ?? autoName}
            value={option.value}
            checked={option.value === current}
            disabled={disabled || option.disabled}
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
