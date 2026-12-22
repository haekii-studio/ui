import type { Contract } from "@haekii-studio/ui/contract";
import type { HTMLAttributes } from "react";

type SkeletonContract = Contract["skeleton"];

/** 스켈레톤 속성. 이 인터페이스에 직접 적은 속성이 문서 속성 표가 된다. */
export interface SkeletonProps extends Omit<HTMLAttributes<HTMLDivElement>, "children"> {
  /**
   * 자리 모양
   * @default "text"
   */
  shape?: SkeletonContract["shape"];
  /** 폭(CSS 길이). 비우면 모양마다 정한 기본 폭 */
  width?: string;
  /** 높이(CSS 길이). 비우면 모양마다 정한 기본 높이 */
  height?: string;
}

/**
 * 스켈레톤. aria-hidden 자리 `<div class="hkui-skeleton">`를 그린다.
 * 감싼 영역(이름 붙인 section 등)에 aria-busy를 주어 불러오는 중임을 알린다.
 */
export function Skeleton({ shape, width, height, className, style, ...rest }: SkeletonProps) {
  return (
    <div
      {...rest}
      className={className ? `hkui-skeleton ${className}` : "hkui-skeleton"}
      aria-hidden="true"
      data-shape={shape}
      style={{ ...style, width, height }}
    />
  );
}
