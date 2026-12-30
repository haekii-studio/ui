import { describe, expect, it } from "vitest";
import { resolveLoadMoreMetrics, resolvePaginationMetrics } from "./pagination";

describe("resolvePaginationMetrics", () => {
  it("페이지 모드에서 전체 항목 수와 페이지 크기로 범위와 페이지 수를 계산한다", () => {
    const metrics = resolvePaginationMetrics({ page: 2, totalItems: 120, pageSize: 25 });
    expect(metrics.mode).toBe("page");
    expect(metrics.page).toBe(2);
    expect(metrics.totalPages).toBe(5);
    expect(metrics.startItem).toBe(26);
    expect(metrics.endItem).toBe(50);
    expect(metrics.canPrevious).toBe(true);
    expect(metrics.canNext).toBe(true);
    expect(metrics.summaryText).toBe("26–50 / 전체 120건");
    expect(metrics.pageOptions).toEqual([1, 2, 3, 4, 5]);
  });

  it("0건일 때 1페이지 0건으로 안전하게 표시한다", () => {
    const metrics = resolvePaginationMetrics({ page: 1, totalItems: 0, pageSize: 25 });
    expect(metrics.page).toBe(1);
    expect(metrics.totalPages).toBe(1);
    expect(metrics.startItem).toBe(0);
    expect(metrics.endItem).toBe(0);
    expect(metrics.canPrevious).toBe(false);
    expect(metrics.canNext).toBe(false);
    expect(metrics.summaryText).toBe("0건");
  });

  it("범위를 넘는 페이지 번호를 보정하고 disabled일 때 이동을 막는다", () => {
    const clamped = resolvePaginationMetrics({ page: 99, totalPages: 4 });
    expect(clamped.page).toBe(4);
    expect(clamped.canPrevious).toBe(true);
    expect(clamped.canNext).toBe(false);
    expect(clamped.summaryText).toBe("4 / 4 페이지");

    const disabled = resolvePaginationMetrics({
      page: 2,
      totalPages: 4,
      disabled: true,
    });
    expect(disabled.canPrevious).toBe(false);
    expect(disabled.canNext).toBe(false);
  });

  it("커서 모드에서는 hasPrevious와 hasNext로 이동 가능 여부를 정한다", () => {
    const metrics = resolvePaginationMetrics({
      mode: "cursor",
      loadedCount: 25,
      totalItems: 120,
      hasPrevious: false,
      hasNext: true,
    });
    expect(metrics.canPrevious).toBe(false);
    expect(metrics.canNext).toBe(true);
    expect(metrics.summaryText).toBe("현재 25건 / 전체 120건");

    const withoutTotal = resolvePaginationMetrics({
      mode: "cursor",
      loadedCount: 20,
      hasPrevious: true,
      hasNext: false,
    });
    expect(withoutTotal.summaryText).toBe("현재 20건");
    expect(withoutTotal.canPrevious).toBe(true);
    expect(withoutTotal.canNext).toBe(false);
  });

  it("페이지 수가 1000을 넘으면 옵션 목록을 1000개로 제한하고 현재 페이지를 포함한다", () => {
    const metrics = resolvePaginationMetrics({ page: 1205, totalPages: 1500 });
    expect(metrics.pageOptions).toHaveLength(1001);
    expect(metrics.pageOptions[0]).toBe(1);
    expect(metrics.pageOptions[999]).toBe(1000);
    expect(metrics.pageOptions[1000]).toBe(1205);
  });
});

describe("resolveLoadMoreMetrics", () => {
  it("진행률과 남은 건수, 다음 묶음 버튼 문구를 계산한다", () => {
    const mid = resolveLoadMoreMetrics({ loadedCount: 20, totalCount: 48, batchSize: 20 });
    expect(mid.exhausted).toBe(false);
    expect(mid.remainingCount).toBe(28);
    expect(mid.nextBatchCount).toBe(20);
    expect(mid.progressPercent).toBe(42);
    expect(mid.metaText).toBe("48건 중 20건 표시");
    expect(mid.defaultButtonLabel).toBe("20건 더 보기");

    const lastBatch = resolveLoadMoreMetrics({ loadedCount: 40, totalCount: 48, batchSize: 20 });
    expect(lastBatch.remainingCount).toBe(8);
    expect(lastBatch.nextBatchCount).toBe(8);
    expect(lastBatch.defaultButtonLabel).toBe("8건 더 보기");
  });

  it("진행률을 0~100으로 고정하고 전체 건수 없는 커서와 완료 상태를 처리한다", () => {
    const clamped = resolveLoadMoreMetrics({ loadedCount: 60, totalCount: 48 });
    expect(clamped.remainingCount).toBe(0);
    expect(clamped.progressPercent).toBe(100);

    const cursorOnly = resolveLoadMoreMetrics({ loadedCount: 20 });
    expect(cursorOnly.progressPercent).toBeNull();
    expect(cursorOnly.metaText).toBe("20건 표시");
    expect(cursorOnly.defaultButtonLabel).toBe("더 보기");

    const done = resolveLoadMoreMetrics({ loadedCount: 48, totalCount: 48, hasMore: false });
    expect(done.exhausted).toBe(true);
    expect(done.progressPercent).toBe(100);
  });
});
