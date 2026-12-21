import {
  isEmptyStateLineKind,
  renderEmptyStateLineSvg,
  type EmptyStateLineKind,
} from "@haekii-studio/ui/assets/empty-state";
import type { Contract } from "@haekii-studio/ui/contract";
import type { HTMLAttributes, ReactNode } from "react";

type EmptyStateContract = Contract["emptyState"];

/** 빈 상태 속성. 이 인터페이스에 직접 적은 속성이 문서 속성 표가 된다. */
export interface EmptyStateProps extends Omit<HTMLAttributes<HTMLDivElement>, "title"> {
  /**
   * 크기
   * @default "m"
   */
  size?: EmptyStateContract["size"];
  /**
   * 라인 필드 포인트 색. 비우면 현재 테마의 브랜드 색을 자동으로 따른다
   * @default "brand"
   */
  color?: EmptyStateContract["color"];
  /** 내장 순수 SVG 라인 필드 장면 8종. illustration을 직접 주지 않을 때 화면 끝까지 배경으로 깔린다 */
  scene?: EmptyStateLineKind;
  /** 그림 자리의 일러스트 스타일. line-field는 배경 SVG, drawing은 다크 모드 자동 반전, pixel-8bit는 픽셀 결을 지킨다 */
  art?: "line-field" | "drawing" | "modern-3d" | "pixel-8bit";
  /** 그림 자리에 놓을 일러스트(img)나 아이콘(svg). 꾸밈이라 img는 alt=""로 둔다 */
  illustration?: ReactNode;
  /** 제목. 화면 제목 흐름에 맞는 단계가 필요하면 children에 h2·h3를 직접 넣는다 */
  title?: ReactNode;
  /** 제목 아래 설명 */
  description?: ReactNode;
  /** 동작 버튼. 가운데에 줄지어 놓이고, 좁으면 다음 줄로 넘어간다 */
  actions?: ReactNode;
  children?: ReactNode;
}

/**
 * 빈 상태. 보여 줄 내용이 없을 때 그 자리에 이유와 다음 행동을 안내한다.
 * 웹 컴포넌트와 같이 `<div class="hkui-empty-state">`를 그리고 그림 자리(slot="illustration") · 제목 · 설명 ·
 * children · 동작 묶음(slot="actions")을 그 순서로 둔다.
 */
export function EmptyState({
  size,
  color,
  scene,
  art,
  illustration,
  title,
  description,
  actions,
  className,
  children,
  ...rest
}: EmptyStateProps) {
  const hasLineScene =
    illustration === undefined && scene !== undefined && isEmptyStateLineKind(scene);
  return (
    <div
      {...rest}
      className={className ? `hkui-empty-state ${className}` : "hkui-empty-state"}
      data-size={size}
      data-color={color}
    >
      {illustration !== undefined ? (
        <div slot="illustration" data-art={art}>
          {illustration}
        </div>
      ) : hasLineScene ? (
        <div
          slot="illustration"
          data-art="line-field"
          aria-hidden="true"
          dangerouslySetInnerHTML={{ __html: renderEmptyStateLineSvg(scene) }}
        />
      ) : null}
      {title !== undefined && <p className="hkui-empty-state-title">{title}</p>}
      {description !== undefined && <p className="hkui-empty-state-description">{description}</p>}
      {children}
      {actions !== undefined && <div slot="actions">{actions}</div>}
    </div>
  );
}
