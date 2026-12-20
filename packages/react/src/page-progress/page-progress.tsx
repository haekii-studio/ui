import type { Contract } from "@haekii-studio/ui/contract";
import {
  createDelayedProgressController,
  type DelayedProgressController,
  type PageProgressPhase,
} from "@haekii-studio/ui/core/page-transition";
import { useEffect, useRef, useState, type HTMLAttributes } from "react";

type PageProgressContract = Contract["pageProgress"];

/** 페이지 진행 막대 속성. 이 인터페이스에 직접 적은 속성이 문서 속성 표가 된다. */
export interface PageProgressProps extends Omit<HTMLAttributes<HTMLDivElement>, "children"> {
  /**
   * 화면 전환이나 데이터 준비가 진행 중인지 여부
   * @default false
   */
  active?: boolean;
  /**
   * 막대 색
   * @default "brand"
   */
  color?: PageProgressContract["color"];
  /**
   * 스크린 리더에 알릴 상태 문구(role="status")
   * @default "페이지를 불러오는 중"
   */
  label?: string;
  /**
   * 표시 전 대기 임계값(ms). 이 시간 안에 끝나면 막대를 띄우지 않는다
   * @default 150
   */
  delay?: number;
  /**
   * 한 번 표시된 뒤 깜박임 방지를 위해 유지하는 최소 시간(ms)
   * @default 280
   */
  minDuration?: number;
}

/**
 * 페이지 진행 막대. SPA 화면 전환 중 기존 화면을 유지한 채 브라우저 뷰포트 최상단 전체 너비에 얇게 띄운다.
 */
export function PageProgress({
  active = false,
  color,
  label = "페이지를 불러오는 중",
  delay = 150,
  minDuration = 280,
  className,
  ...rest
}: PageProgressProps) {
  const [phase, setPhase] = useState<PageProgressPhase>("idle");
  const controllerRef = useRef<DelayedProgressController | null>(null);
  const activeRef = useRef(active);

  useEffect(() => {
    const controller = createDelayedProgressController({
      showAfterMs: delay,
      minDurationMs: minDuration,
      onPhaseChange: setPhase,
    });
    controllerRef.current = controller;
    controller.setActive(activeRef.current);
    return () => {
      controller.destroy();
      controllerRef.current = null;
    };
  }, [delay, minDuration]);

  useEffect(() => {
    activeRef.current = active;
    controllerRef.current?.setActive(active);
  }, [active]);

  return (
    <div
      {...rest}
      className={className ? `hkui-page-progress ${className}` : "hkui-page-progress"}
      data-phase={phase}
      data-color={color}
    >
      <span className="hkui-page-progress-track" aria-hidden="true">
        <span className="hkui-page-progress-beam" />
      </span>
      <span className="hkui-page-progress-status" role="status" aria-live="polite">
        {phase === "running" ? label : ""}
      </span>
    </div>
  );
}
