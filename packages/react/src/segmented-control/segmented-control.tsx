import type { Contract } from "@haekii-studio/ui/contract";
import { useId, useState, type CSSProperties, type ReactNode } from "react";

type SegmentedControlContract = Contract["segmentedControl"];

/** 선택지 하나. */
export interface SegmentedControlOption {
  value: string;
  label: string;
  /** 글자 앞 아이콘. 꾸밈이라 aria-hidden으로 둔다 */
  icon?: ReactNode;
  disabled?: boolean;
}

/** 세그먼트 컨트롤 속성. 이 인터페이스에 직접 적은 속성이 문서 속성 표가 된다. */
export interface SegmentedControlProps {
  /** 선택지 목록 */
  options: SegmentedControlOption[];
  /** 묶음 이름(aria-label) */
  label: string;
  /** 고른 값. 주면 바깥에서 다루고(제어), 없으면 컴포넌트가 기억한다 */
  value?: string;
  /** 처음 고른 값. 없으면 첫 선택지 */
  defaultValue?: string;
  /** 고른 값이 바뀔 때 */
  onValueChange?: (value: string) => void;
  /** 라디오 이름. 폼으로 제출할 때 쓴다. 없으면 자동으로 정한다 */
  name?: string;
  /**
   * 크기
   * @default "m"
   */
  size?: SegmentedControlContract["size"];
  /**
   * 칸 폭 맞추기. equal은 모든 칸을 같은 폭으로, content는 각 칸 내용 길이에 맞춘다
   * @default "equal"
   */
  fit?: SegmentedControlContract["fit"];
  /** 면의 입체감. 생략하면 테마 입체감을 따른다 */
  depth?: SegmentedControlContract["depth"];
  /** 묶음 전체 비활성 */
  disabled?: boolean;
  /** 바깥에서 더할 클래스 */
  className?: string;
  /** 바깥에서 더할 스타일. 줄을 채우려면 width: "100%"를 준다. 칸은 그 폭을 똑같이 나눈다 */
  style?: CSSProperties;
}

/**
 * 세그먼트 컨트롤. 짧은 선택지 중 하나를 고른다. 진짜 라디오 묶음을 그려
 * 방향키 이동·선택은 브라우저가, 생김새는 디자인 시스템 CSS(.hkui-segmented-control)가 맡는다.
 */
export function SegmentedControl({
  options,
  label,
  value,
  defaultValue,
  onValueChange,
  name,
  size,
  fit,
  depth,
  disabled = false,
  className,
  style,
}: SegmentedControlProps) {
  const autoName = useId();
  const [inner, setInner] = useState(defaultValue ?? options[0]?.value);
  const current = value ?? inner;

  return (
    <div
      className={className ? `hkui-segmented-control ${className}` : "hkui-segmented-control"}
      style={style}
      role="radiogroup"
      aria-label={label}
      aria-disabled={disabled ? true : undefined}
      data-size={size}
      data-fit={fit}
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
          {option.icon !== undefined && (
            <span className="hkui-segmented-control-icon" aria-hidden="true">
              {option.icon}
            </span>
          )}
          {option.label}
        </label>
      ))}
    </div>
  );
}
