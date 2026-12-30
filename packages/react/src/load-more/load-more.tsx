import type { Contract } from "@haekii-studio/ui/contract";
import { resolveLoadMoreMetrics } from "@haekii-studio/ui/core/pagination";
import type { HTMLAttributes, ReactNode } from "react";

type LoadMoreContract = Contract["loadMore"];

/** 더 보기 버튼 속성. 이 인터페이스에 직접 적은 속성이 문서 속성 표가 된다. */
export interface LoadMoreProps extends HTMLAttributes<HTMLDivElement> {
  /**
   * 버튼 높이와 간격 단계
   * @default "m"
   */
  size?: LoadMoreContract["size"];
  /**
   * 정렬 방식. stretch는 버튼이 가로 폭을 채운다
   * @default "center"
   */
  align?: LoadMoreContract["align"];
  /**
   * 더 불러올 항목이 있는지 여부. false이면 끝 안내를 보여 준다
   * @default true
   */
  hasMore?: boolean;
  /**
   * 다음 묶음을 불러오는 중 여부
   * @default false
   */
  loading?: boolean;
  /**
   * 버튼 비활성 여부
   * @default false
   */
  disabled?: boolean;
  /** 현재까지 불러온 항목 수 */
  loadedCount?: number;
  /** 전체 항목 수. 있으면 건수 안내와 진행 막대를 자동으로 그린다 */
  totalCount?: number;
  /** 한 번에 불러올 묶음 건수. 기본 버튼 문구 계산에 쓴다 */
  batchSize?: number;
  /** 버튼 문구 직접 지정 */
  label?: string;
  /**
   * 불러오는 중 버튼 문구
   * @default "불러오는 중…"
   */
  loadingLabel?: string;
  /**
   * 더 불러올 항목이 없을 때 안내 문구
   * @default "모든 항목을 불러왔습니다"
   */
  endLabel?: string;
  /** 상단 건수 안내 직접 지정. 생략하면 기본 안내를 보여 주고, null이면 숨긴다 */
  meta?: ReactNode;
  /** 더 보기 버튼을 눌렀을 때 호출 */
  onLoadMore?: () => void;
}

/**
 * 더 보기 버튼. `<div class="hkui-load-more">`를 그린다.
 * 커서 기반 목록이나 카드 피드 하단에서 현재 표시 건수, 진행 막대, 다음 묶음 요청 버튼을 제공한다.
 */
export function LoadMore({
  size,
  align,
  hasMore = true,
  loading = false,
  disabled = false,
  loadedCount,
  totalCount,
  batchSize,
  label,
  loadingLabel = "불러오는 중…",
  endLabel = "모든 항목을 불러왔습니다",
  meta,
  onLoadMore,
  className,
  ...rest
}: LoadMoreProps) {
  const metrics = resolveLoadMoreMetrics({
    loadedCount,
    totalCount,
    batchSize,
    hasMore,
    loading,
  });

  const resolvedMeta = meta === undefined ? metrics.metaText : meta;
  const buttonText = loading ? loadingLabel : (label ?? metrics.defaultButtonLabel);

  return (
    <div
      {...rest}
      className={className ? `hkui-load-more ${className}` : "hkui-load-more"}
      data-size={size}
      data-align={align}
      data-loading={loading ? "" : undefined}
      data-exhausted={metrics.exhausted ? "" : undefined}
    >
      {resolvedMeta !== null && resolvedMeta !== false && (
        <p className="hkui-load-more-meta">{resolvedMeta}</p>
      )}
      {metrics.progressPercent !== null && (
        <div className="hkui-load-more-track" aria-hidden="true">
          <span
            className="hkui-load-more-fill"
            style={{ inlineSize: `${metrics.progressPercent}%` }}
          />
        </div>
      )}
      {metrics.exhausted ? (
        <p className="hkui-load-more-end" role="status">
          {endLabel}
        </p>
      ) : (
        <button
          type="button"
          className="hkui-load-more-button"
          aria-busy={loading || undefined}
          disabled={disabled || loading}
          onClick={() => {
            if (disabled || loading) return;
            onLoadMore?.();
          }}
        >
          {loading && <span className="hkui-load-more-spinner" aria-hidden="true" />}
          <span>{buttonText}</span>
        </button>
      )}
    </div>
  );
}
