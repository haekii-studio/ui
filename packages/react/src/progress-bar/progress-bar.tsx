import type { ProgressHTMLAttributes } from "react";

/** 프로그레스 바 속성. 이 인터페이스에 직접 적은 속성이 문서 속성 표가 된다. */
export interface ProgressBarProps extends Omit<
  ProgressHTMLAttributes<HTMLProgressElement>,
  "value" | "max"
> {
  /** 지금까지 한 양. 비우면 양을 모르는 작업으로 보고 오가는 막대를 보인다 */
  value?: number;
  /**
   * 전체 양
   * @default 100
   */
  max?: number;
  /** 무엇이 진행 중인지(aria-label) */
  label: string;
}

/** 프로그레스 바. 브라우저 기본 `<progress class="hkui-progress-bar">`를 그린다. */
export function ProgressBar({ value, max = 100, label, className, ...rest }: ProgressBarProps) {
  return (
    <progress
      {...rest}
      className={className ? `hkui-progress-bar ${className}` : "hkui-progress-bar"}
      value={value}
      max={max}
      aria-label={label}
    />
  );
}
