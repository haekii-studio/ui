import { booleanAttribute, Component, computed, input, output } from "@angular/core";
import type { Contract } from "@haekii-studio/ui/contract";
import { resolveLoadMoreMetrics } from "@haekii-studio/ui/core/pagination";

type LoadMoreContract = Contract["loadMore"];

/**
 * 더 보기 버튼. 원래 div 요소에 붙여 디자인 시스템 CSS(.hkui-load-more)의 커서 로드 영역으로 만든다.
 * 현재 표시 건수, 진행 막대, 다음 묶음 요청 버튼, 완료 안내를 한 묶음으로 제공한다.
 *
 * @example
 * ```html
 * <div
 *   hkuiLoadMore
 *   [loadedCount]="20"
 *   [totalCount]="48"
 *   [batchSize]="20"
 *   (loadMore)="loadNext()"
 * ></div>
 * ```
 */
@Component({
  selector: "div[hkuiLoadMore]",
  host: {
    class: "hkui-load-more",
    "[attr.data-size]": "size() ?? null",
    "[attr.data-align]": "align() ?? null",
    "[attr.data-loading]": "loading() ? '' : null",
    "[attr.data-exhausted]": "!hasMore() ? '' : null",
  },
  template: `
    @if (resolvedMeta() !== null) {
      <p class="hkui-load-more-meta">{{ resolvedMeta() }}</p>
    }
    @if (metrics().progressPercent !== null) {
      <div class="hkui-load-more-track" aria-hidden="true">
        <span class="hkui-load-more-fill" [style.inline-size.%]="metrics().progressPercent"></span>
      </div>
    }
    @if (metrics().exhausted) {
      <p class="hkui-load-more-end" role="status">{{ endLabel() }}</p>
    } @else {
      <button
        type="button"
        class="hkui-load-more-button"
        [attr.aria-busy]="loading() ? 'true' : null"
        [disabled]="disabled() || loading()"
        (click)="handleClick()"
      >
        @if (loading()) {
          <span class="hkui-load-more-spinner" aria-hidden="true"></span>
        }
        <span>{{ buttonText() }}</span>
      </button>
    }
  `,
})
export class HkuiLoadMore {
  /**
   * 버튼 높이와 간격 단계
   * @default "m"
   */
  readonly size = input<LoadMoreContract["size"]>();
  /**
   * 정렬 방식. stretch는 버튼이 가로 폭을 채운다
   * @default "center"
   */
  readonly align = input<LoadMoreContract["align"]>();
  /**
   * 더 불러올 항목이 있는지 여부. false이면 끝 안내를 보여 준다
   * @default true
   */
  readonly hasMore = input(true, { transform: booleanAttribute });
  /** 다음 묶음을 불러오는 중 여부 */
  readonly loading = input(false, { transform: booleanAttribute });
  /** 버튼 비활성 여부 */
  readonly disabled = input(false, { transform: booleanAttribute });
  /** 현재까지 불러온 항목 수 */
  readonly loadedCount = input<number>();
  /** 전체 항목 수. 있으면 건수 안내와 진행 막대를 자동으로 그린다 */
  readonly totalCount = input<number>();
  /** 한 번에 불러올 묶음 건수. 기본 버튼 문구 계산에 쓴다 */
  readonly batchSize = input<number>();
  /** 버튼 문구 직접 지정 */
  readonly label = input<string>();
  /**
   * 불러오는 중 버튼 문구
   * @default "불러오는 중…"
   */
  readonly loadingLabel = input("불러오는 중…");
  /**
   * 더 불러올 항목이 없을 때 안내 문구
   * @default "모든 항목을 불러왔습니다"
   */
  readonly endLabel = input("모든 항목을 불러왔습니다");
  /** 상단 건수 안내 직접 지정. 생략하면 기본 안내를 보여 주고, 빈 문자열이나 null이면 숨긴다 */
  readonly meta = input<string | null>();
  /** 더 보기 버튼을 눌렀을 때 발생 */
  readonly loadMore = output<void>();

  protected readonly metrics = computed(() =>
    resolveLoadMoreMetrics({
      loadedCount: this.loadedCount(),
      totalCount: this.totalCount(),
      batchSize: this.batchSize(),
      hasMore: this.hasMore(),
      loading: this.loading(),
    }),
  );

  protected readonly resolvedMeta = computed(() => {
    const custom = this.meta();
    if (custom === null || custom === "") return null;
    if (custom !== undefined) return custom;
    return this.metrics().metaText;
  });

  protected readonly buttonText = computed(() =>
    this.loading() ? this.loadingLabel() : (this.label() ?? this.metrics().defaultButtonLabel),
  );

  protected handleClick() {
    if (this.disabled() || this.loading()) return;
    this.loadMore.emit();
  }
}
