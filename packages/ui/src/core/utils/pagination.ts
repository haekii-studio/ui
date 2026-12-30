/** 페이지네이션 계산에 필요한 입력 값. */
export interface PaginationMetricsInput {
  /**
   * 이동 방식.
   * @default "page"
   */
  mode?: "page" | "cursor";
  /**
   * 현재 페이지 번호(1부터 시작).
   * @default 1
   */
  page?: number;
  /** 전체 페이지 수. 지정하면 totalItems·pageSize 계산보다 우선한다. */
  totalPages?: number;
  /** 전체 항목 수. 범위 요약과 전체 페이지 수 계산에 사용한다. */
  totalItems?: number;
  /** 페이지당 항목 수. */
  pageSize?: number;
  /** 커서 모드에서 현재 표시 중인 항목 수. */
  loadedCount?: number;
  /** 커서 모드에서 이전 페이지로 이동 가능 여부. */
  hasPrevious?: boolean;
  /** 커서 모드에서 다음 페이지로 이동 가능 여부. */
  hasNext?: boolean;
  /** 전체 조작 비활성 여부. */
  disabled?: boolean;
}

/** React·Angular 어댑터가 공유하는 페이지네이션 계산 결과. */
export interface PaginationMetrics {
  mode: "page" | "cursor";
  page: number;
  totalPages: number;
  startItem: number;
  endItem: number;
  canPrevious: boolean;
  canNext: boolean;
  summaryText: string | null;
  pageOptions: number[];
}

const MAX_PAGE_OPTIONS = 1000;

const toSafePositiveInt = (value: number | undefined, fallback: number): number => {
  if (value === undefined || !Number.isFinite(value)) return fallback;
  return Math.max(1, Math.floor(value));
};

const toSafeNonNegativeInt = (value: number | undefined): number | undefined => {
  if (value === undefined || !Number.isFinite(value)) return undefined;
  return Math.max(0, Math.floor(value));
};

/**
 * 페이지네이션의 안전한 현재 페이지, 전체 페이지 수, 항목 범위, 이동 가능 여부, 기본 한국어 요약을 계산한다.
 */
export function resolvePaginationMetrics(input: PaginationMetricsInput): PaginationMetrics {
  const mode = input.mode ?? "page";
  const rawPage = toSafePositiveInt(input.page, 1);
  const totalItems = toSafeNonNegativeInt(input.totalItems);
  const pageSize =
    input.pageSize !== undefined && Number.isFinite(input.pageSize) && input.pageSize > 0
      ? Math.floor(input.pageSize)
      : undefined;
  const loadedCount = toSafeNonNegativeInt(input.loadedCount);

  const computedTotalPages =
    input.totalPages !== undefined && Number.isFinite(input.totalPages)
      ? Math.max(1, Math.floor(input.totalPages))
      : totalItems !== undefined && pageSize !== undefined
        ? Math.max(1, Math.ceil(totalItems / pageSize))
        : rawPage;

  const page = Math.min(rawPage, computedTotalPages);

  let startItem = 0;
  let endItem = 0;
  if (totalItems !== undefined && pageSize !== undefined) {
    if (totalItems > 0) {
      startItem = (page - 1) * pageSize + 1;
      endItem = Math.min(page * pageSize, totalItems);
    }
  }

  const canPrevious =
    !input.disabled && (mode === "cursor" ? Boolean(input.hasPrevious) : page > 1);
  const canNext =
    !input.disabled && (mode === "cursor" ? Boolean(input.hasNext) : page < computedTotalPages);

  let summaryText: string | null = null;
  if (mode === "page") {
    if (totalItems !== undefined && pageSize !== undefined) {
      summaryText =
        totalItems === 0
          ? "0건"
          : `${startItem.toLocaleString("ko-KR")}–${endItem.toLocaleString("ko-KR")} / 전체 ${totalItems.toLocaleString("ko-KR")}건`;
    } else {
      summaryText = `${page.toLocaleString("ko-KR")} / ${computedTotalPages.toLocaleString("ko-KR")} 페이지`;
    }
  } else if (loadedCount !== undefined && totalItems !== undefined) {
    summaryText = `현재 ${loadedCount.toLocaleString("ko-KR")}건 / 전체 ${totalItems.toLocaleString("ko-KR")}건`;
  } else if (loadedCount !== undefined) {
    summaryText = `현재 ${loadedCount.toLocaleString("ko-KR")}건`;
  }

  const optionCount = Math.min(computedTotalPages, MAX_PAGE_OPTIONS);
  const pageOptions = Array.from({ length: optionCount }, (_, index) => index + 1);
  if (page > MAX_PAGE_OPTIONS) {
    pageOptions.push(page);
  }

  return {
    mode,
    page,
    totalPages: computedTotalPages,
    startItem,
    endItem,
    canPrevious,
    canNext,
    summaryText,
    pageOptions,
  };
}

/** 더 보기 버튼 계산에 필요한 입력 값. */
export interface LoadMoreMetricsInput {
  /** 현재까지 불러온 항목 수. */
  loadedCount?: number;
  /** 전체 항목 수. 있으면 진행률과 전체 건수 안내를 계산한다. */
  totalCount?: number;
  /** 한 번에 추가로 불러올 묶음 건수. */
  batchSize?: number;
  /**
   * 더 불러올 항목이 있는지 여부.
   * @default true
   */
  hasMore?: boolean;
  /** 다음 묶음을 불러오는 중인지 여부. */
  loading?: boolean;
}

/** React·Angular 어댑터가 공유하는 더 보기 버튼 계산 결과. */
export interface LoadMoreMetrics {
  exhausted: boolean;
  remainingCount: number | null;
  nextBatchCount: number | null;
  progressPercent: number | null;
  metaText: string | null;
  defaultButtonLabel: string;
}

/**
 * 더 보기 버튼의 남은 건수, 다음 묶음 크기, 진행률(0~100), 기본 한국어 안내 문구를 계산한다.
 */
export function resolveLoadMoreMetrics(input: LoadMoreMetricsInput): LoadMoreMetrics {
  const exhausted = input.hasMore === false;
  const loadedCount = toSafeNonNegativeInt(input.loadedCount);
  const totalCount = toSafeNonNegativeInt(input.totalCount);
  const batchSize =
    input.batchSize !== undefined && Number.isFinite(input.batchSize) && input.batchSize > 0
      ? Math.floor(input.batchSize)
      : undefined;

  const remainingCount =
    totalCount !== undefined && loadedCount !== undefined
      ? Math.max(0, totalCount - loadedCount)
      : null;

  const nextBatchCount =
    remainingCount !== null && remainingCount > 0
      ? batchSize !== undefined
        ? Math.min(batchSize, remainingCount)
        : remainingCount
      : batchSize !== undefined
        ? batchSize
        : null;

  const progressPercent =
    loadedCount !== undefined && totalCount !== undefined && totalCount > 0
      ? Math.max(0, Math.min(100, Math.round((loadedCount / totalCount) * 100)))
      : null;

  let metaText: string | null = null;
  if (loadedCount !== undefined && totalCount !== undefined) {
    metaText = `${totalCount.toLocaleString("ko-KR")}건 중 ${loadedCount.toLocaleString("ko-KR")}건 표시`;
  } else if (loadedCount !== undefined) {
    metaText = `${loadedCount.toLocaleString("ko-KR")}건 표시`;
  }

  const defaultButtonLabel =
    nextBatchCount !== null ? `${nextBatchCount.toLocaleString("ko-KR")}건 더 보기` : "더 보기";

  return {
    exhausted,
    remainingCount,
    nextBatchCount,
    progressPercent,
    metaText,
    defaultButtonLabel,
  };
}
