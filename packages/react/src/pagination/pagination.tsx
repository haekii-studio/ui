import type { Contract } from "@haekii-studio/ui/contract";
import { resolvePaginationMetrics } from "@haekii-studio/ui/core/pagination";
import { useState, type HTMLAttributes, type ReactNode } from "react";
import { useIconSvg } from "../shared/icons.js";

type PaginationContract = Contract["pagination"];

/** 페이지네이션 속성. 이 인터페이스에 직접 적은 속성이 문서 속성 표가 된다. */
export interface PaginationProps extends HTMLAttributes<HTMLElement> {
  /**
   * 이동 방식. 페이지 번호 선택 또는 이전·다음 커서 이동
   * @default "page"
   */
  mode?: PaginationContract["mode"];
  /**
   * 컨트롤 높이와 여백 단계
   * @default "m"
   */
  size?: PaginationContract["size"];
  /**
   * 상단 경계선 표시 방식
   * @default "top"
   */
  border?: PaginationContract["border"];
  /** 현재 페이지 번호(1부터 시작, 제어용) */
  page?: number;
  /**
   * 처음 표시할 페이지 번호(비제어용)
   * @default 1
   */
  defaultPage?: number;
  /** 전체 페이지 수. totalItems와 pageSize를 주면 자동 계산한다 */
  totalPages?: number;
  /** 전체 항목 수. 범위 요약과 전체 페이지 계산에 쓴다 */
  totalItems?: number;
  /** 페이지당 항목 수(제어용) */
  pageSize?: number;
  /** 처음 적용할 페이지당 항목 수(비제어용) */
  defaultPageSize?: number;
  /** 페이지당 항목 수 선택 목록(예: [10, 25, 50, 100]) */
  pageSizeOptions?: readonly number[];
  /** 커서 모드에서 현재 표시 중인 항목 수 */
  loadedCount?: number;
  /** 커서 모드에서 이전 이동 가능 여부 */
  hasPrevious?: boolean;
  /** 커서 모드에서 다음 이동 가능 여부 */
  hasNext?: boolean;
  /**
   * 전체 조작 비활성 여부
   * @default false
   */
  disabled?: boolean;
  /**
   * 탐색 영역의 이름(aria-label)
   * @default "페이지 이동"
   */
  label?: string;
  /** 왼쪽 요약 문구 직접 지정. 생략하면 기본 요약을 보여 주고, null이면 숨긴다 */
  summary?: ReactNode;
  /**
   * 이전 버튼 문구
   * @default "이전"
   */
  previousLabel?: string;
  /**
   * 다음 버튼 문구
   * @default "다음"
   */
  nextLabel?: string;
  /**
   * 표시 개수 선택 상자 앞 라벨
   * @default "표시"
   */
  pageSizeLabel?: string;
  /** 표시 개수 선택 항목 문구 형식 */
  formatPageSizeOption?: (size: number) => string;
  /** 페이지 번호가 바뀔 때 호출 */
  onPageChange?: (page: number) => void;
  /** 페이지당 항목 수가 바뀔 때 호출 */
  onPageSizeChange?: (pageSize: number) => void;
  /** 이전 버튼을 눌렀을 때 호출 */
  onPrevious?: () => void;
  /** 다음 버튼을 눌렀을 때 호출 */
  onNext?: () => void;
}

const defaultFormatPageSize = (value: number) => `${value}개`;

/**
 * 페이지네이션. `<nav class="hkui-pagination">`을 그린다.
 * 테이블·목록 하단 푸터에서 현재 범위 요약, 페이지 선택 또는 커서 이동, 표시 개수 전환을 제공한다.
 */
export function Pagination({
  mode = "page",
  size,
  border,
  page,
  defaultPage = 1,
  totalPages,
  totalItems,
  pageSize,
  defaultPageSize,
  pageSizeOptions,
  loadedCount,
  hasPrevious = false,
  hasNext = false,
  disabled = false,
  label = "페이지 이동",
  summary,
  previousLabel = "이전",
  nextLabel = "다음",
  pageSizeLabel = "표시",
  formatPageSizeOption = defaultFormatPageSize,
  onPageChange,
  onPageSizeChange,
  onPrevious,
  onNext,
  className,
  ...rest
}: PaginationProps) {
  const [innerPage, setInnerPage] = useState(defaultPage);
  const [innerPageSize, setInnerPageSize] = useState<number | undefined>(
    defaultPageSize ?? pageSizeOptions?.[0],
  );

  const activePage = page ?? innerPage;
  const activePageSize = pageSize ?? innerPageSize;

  const metrics = resolvePaginationMetrics({
    mode,
    page: activePage,
    totalPages,
    totalItems,
    pageSize: activePageSize,
    loadedCount,
    hasPrevious,
    hasNext,
    disabled,
  });

  const prevIcon = useIconSvg("chevron-left");
  const nextIcon = useIconSvg("chevron-right");

  const resolvedSummary = summary === undefined ? metrics.summaryText : summary;
  const showPageSize =
    pageSizeOptions !== undefined && pageSizeOptions.length > 0 && activePageSize !== undefined;

  const updatePage = (nextPage: number) => {
    const safePage = Math.max(1, Math.min(metrics.totalPages, nextPage));
    if (page === undefined) setInnerPage(safePage);
    onPageChange?.(safePage);
  };

  const handlePrevious = () => {
    if (!metrics.canPrevious) return;
    if (metrics.mode === "page") updatePage(metrics.page - 1);
    onPrevious?.();
  };

  const handleNext = () => {
    if (!metrics.canNext) return;
    if (metrics.mode === "page") updatePage(metrics.page + 1);
    onNext?.();
  };

  const handlePageSelect = (nextPage: number) => {
    if (disabled) return;
    updatePage(nextPage);
  };

  const handlePageSizeSelect = (nextSize: number) => {
    if (disabled) return;
    if (pageSize === undefined) setInnerPageSize(nextSize);
    if (page === undefined) setInnerPage(1);
    onPageSizeChange?.(nextSize);
  };

  return (
    <nav
      aria-label={label}
      {...rest}
      className={className ? `hkui-pagination ${className}` : "hkui-pagination"}
      data-mode={mode === "page" ? undefined : mode}
      data-size={size}
      data-border={border}
    >
      {resolvedSummary !== null && resolvedSummary !== false && (
        <p className="hkui-pagination-summary">{resolvedSummary}</p>
      )}
      <div className="hkui-pagination-controls">
        {metrics.mode === "cursor" ? (
          <div className="hkui-pagination-nav">
            <button
              type="button"
              className="hkui-pagination-button"
              disabled={!metrics.canPrevious}
              onClick={handlePrevious}
            >
              <span aria-hidden="true" dangerouslySetInnerHTML={{ __html: prevIcon }} />
              <span>{previousLabel}</span>
            </button>
            <button
              type="button"
              className="hkui-pagination-button"
              disabled={!metrics.canNext}
              onClick={handleNext}
            >
              <span>{nextLabel}</span>
              <span aria-hidden="true" dangerouslySetInnerHTML={{ __html: nextIcon }} />
            </button>
          </div>
        ) : (
          <div className="hkui-pagination-nav">
            <button
              type="button"
              className="hkui-pagination-button"
              data-icon-only=""
              aria-label={`${previousLabel} 페이지`}
              disabled={!metrics.canPrevious}
              onClick={handlePrevious}
            >
              <span aria-hidden="true" dangerouslySetInnerHTML={{ __html: prevIcon }} />
            </button>
            <div className="hkui-pagination-jump">
              <select
                className="hkui-pagination-select"
                aria-label="페이지 선택"
                value={String(metrics.page)}
                disabled={disabled || metrics.totalPages <= 1}
                onChange={(event) => handlePageSelect(Number(event.target.value))}
              >
                {metrics.pageOptions.map((option) => (
                  <option key={option} value={String(option)}>
                    {option}
                  </option>
                ))}
              </select>
              <span className="hkui-pagination-total">/ {metrics.totalPages}</span>
            </div>
            <button
              type="button"
              className="hkui-pagination-button"
              data-icon-only=""
              aria-label={`${nextLabel} 페이지`}
              disabled={!metrics.canNext}
              onClick={handleNext}
            >
              <span aria-hidden="true" dangerouslySetInnerHTML={{ __html: nextIcon }} />
            </button>
          </div>
        )}
        {showPageSize && (
          <>
            <span className="hkui-pagination-divider" aria-hidden="true" />
            <label className="hkui-pagination-size">
              <span className="hkui-pagination-size-label">{pageSizeLabel}</span>
              <select
                className="hkui-pagination-select"
                value={String(activePageSize)}
                disabled={disabled}
                onChange={(event) => handlePageSizeSelect(Number(event.target.value))}
              >
                {pageSizeOptions.map((option) => (
                  <option key={option} value={String(option)}>
                    {formatPageSizeOption(option)}
                  </option>
                ))}
              </select>
            </label>
          </>
        )}
      </div>
    </nav>
  );
}
