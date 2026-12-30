import { booleanAttribute, Component, computed, input, model, output } from "@angular/core";
import type { Contract } from "@haekii-studio/ui/contract";
import { resolvePaginationMetrics } from "@haekii-studio/ui/core/pagination";
import { injectIcons } from "../shared/icons";

type PaginationContract = Contract["pagination"];

/**
 * 페이지네이션. 원래 nav 요소에 붙여 디자인 시스템 CSS(.hkui-pagination)의 이동 푸터로 만든다.
 * 테이블·목록 하단에서 범위 요약, 페이지 번호 선택 또는 커서 이동, 표시 개수 전환을 제공한다.
 *
 * @example
 * ```html
 * <nav
 *   hkuiPagination
 *   [(page)]="page"
 *   [totalItems]="120"
 *   [(pageSize)]="pageSize"
 *   [pageSizeOptions]="[10, 25, 50]"
 * ></nav>
 * ```
 */
@Component({
  selector: "nav[hkuiPagination]",
  host: {
    class: "hkui-pagination",
    "[attr.aria-label]": "label()",
    "[attr.data-mode]": "mode() === 'cursor' ? 'cursor' : null",
    "[attr.data-size]": "size() ?? null",
    "[attr.data-border]": "border() ?? null",
  },
  template: `
    @if (resolvedSummary() !== null) {
      <p class="hkui-pagination-summary">{{ resolvedSummary() }}</p>
    }
    <div class="hkui-pagination-controls">
      @if (metrics().mode === "cursor") {
        <div class="hkui-pagination-nav">
          <button
            type="button"
            class="hkui-pagination-button"
            [disabled]="!metrics().canPrevious"
            (click)="handlePrevious()"
          >
            <span aria-hidden="true" [innerHTML]="prevIconHtml()"></span>
            <span>{{ previousLabel() }}</span>
          </button>
          <button
            type="button"
            class="hkui-pagination-button"
            [disabled]="!metrics().canNext"
            (click)="handleNext()"
          >
            <span>{{ nextLabel() }}</span>
            <span aria-hidden="true" [innerHTML]="nextIconHtml()"></span>
          </button>
        </div>
      } @else {
        <div class="hkui-pagination-nav">
          <button
            type="button"
            class="hkui-pagination-button"
            data-icon-only=""
            [attr.aria-label]="previousLabel() + ' 페이지'"
            [disabled]="!metrics().canPrevious"
            (click)="handlePrevious()"
          >
            <span aria-hidden="true" [innerHTML]="prevIconHtml()"></span>
          </button>
          <div class="hkui-pagination-jump">
            <select
              class="hkui-pagination-select"
              aria-label="페이지 선택"
              [value]="metrics().page"
              [disabled]="disabled() || metrics().totalPages <= 1"
              (change)="handlePageSelect($event)"
            >
              @for (option of metrics().pageOptions; track option) {
                <option [value]="option" [selected]="option === metrics().page">
                  {{ option }}
                </option>
              }
            </select>
            <span class="hkui-pagination-total">/ {{ metrics().totalPages }}</span>
          </div>
          <button
            type="button"
            class="hkui-pagination-button"
            data-icon-only=""
            [attr.aria-label]="nextLabel() + ' 페이지'"
            [disabled]="!metrics().canNext"
            (click)="handleNext()"
          >
            <span aria-hidden="true" [innerHTML]="nextIconHtml()"></span>
          </button>
        </div>
      }
      @if (showPageSize()) {
        <span class="hkui-pagination-divider" aria-hidden="true"></span>
        <label class="hkui-pagination-size">
          <span class="hkui-pagination-size-label">{{ pageSizeLabel() }}</span>
          <select
            class="hkui-pagination-select"
            [value]="activePageSize()"
            [disabled]="disabled()"
            (change)="handlePageSizeSelect($event)"
          >
            @for (option of pageSizeOptions(); track option) {
              <option [value]="option" [selected]="option === activePageSize()">
                {{ option }}개
              </option>
            }
          </select>
        </label>
      }
    </div>
  `,
})
export class HkuiPagination {
  /**
   * 이동 방식. 페이지 번호 선택 또는 이전·다음 커서 이동
   * @default "page"
   */
  readonly mode = input<PaginationContract["mode"]>();
  /**
   * 컨트롤 높이와 여백 단계
   * @default "m"
   */
  readonly size = input<PaginationContract["size"]>();
  /**
   * 상단 경계선 표시 방식
   * @default "top"
   */
  readonly border = input<PaginationContract["border"]>();
  /** 현재 페이지 번호(양방향 바인딩 지원) */
  readonly page = model(1);
  /** 전체 페이지 수. totalItems와 pageSize를 주면 자동 계산한다 */
  readonly totalPages = input<number>();
  /** 전체 항목 수. 범위 요약과 전체 페이지 계산에 쓴다 */
  readonly totalItems = input<number>();
  /** 페이지당 항목 수(양방향 바인딩 지원) */
  readonly pageSize = model<number | undefined>(undefined);
  /** 페이지당 항목 수 선택 목록 */
  readonly pageSizeOptions = input<readonly number[]>([]);
  /** 커서 모드에서 현재 표시 중인 항목 수 */
  readonly loadedCount = input<number>();
  /** 커서 모드에서 이전 이동 가능 여부 */
  readonly hasPrevious = input(false, { transform: booleanAttribute });
  /** 커서 모드에서 다음 이동 가능 여부 */
  readonly hasNext = input(false, { transform: booleanAttribute });
  /** 전체 조작 비활성 여부 */
  readonly disabled = input(false, { transform: booleanAttribute });
  /**
   * 탐색 영역의 이름(aria-label)
   * @default "페이지 이동"
   */
  readonly label = input("페이지 이동");
  /** 왼쪽 요약 문구 직접 지정. 생략하면 기본 요약을 보여 주고, 빈 문자열이나 null이면 숨긴다 */
  readonly summary = input<string | null>();
  /**
   * 이전 버튼 문구
   * @default "이전"
   */
  readonly previousLabel = input("이전");
  /**
   * 다음 버튼 문구
   * @default "다음"
   */
  readonly nextLabel = input("다음");
  /**
   * 표시 개수 선택 상자 앞 라벨
   * @default "표시"
   */
  readonly pageSizeLabel = input("표시");
  /** 이전 버튼을 눌렀을 때 발생 */
  readonly previous = output<void>();
  /** 다음 버튼을 눌렀을 때 발생 */
  readonly next = output<void>();

  private readonly icons = injectIcons();
  protected readonly prevIconHtml = computed(() => this.icons.html("chevron-left"));
  protected readonly nextIconHtml = computed(() => this.icons.html("chevron-right"));

  protected readonly activePageSize = computed(
    () => this.pageSize() ?? this.pageSizeOptions()[0] ?? undefined,
  );
  protected readonly showPageSize = computed(
    () => this.pageSizeOptions().length > 0 && this.activePageSize() !== undefined,
  );

  protected readonly metrics = computed(() =>
    resolvePaginationMetrics({
      mode: this.mode() ?? "page",
      page: this.page(),
      totalPages: this.totalPages(),
      totalItems: this.totalItems(),
      pageSize: this.activePageSize(),
      loadedCount: this.loadedCount(),
      hasPrevious: this.hasPrevious(),
      hasNext: this.hasNext(),
      disabled: this.disabled(),
    }),
  );

  protected readonly resolvedSummary = computed(() => {
    const custom = this.summary();
    if (custom === null || custom === "") return null;
    if (custom !== undefined) return custom;
    return this.metrics().summaryText;
  });

  protected handlePrevious() {
    const current = this.metrics();
    if (!current.canPrevious) return;
    if (current.mode === "page") this.page.set(current.page - 1);
    this.previous.emit();
  }

  protected handleNext() {
    const current = this.metrics();
    if (!current.canNext) return;
    if (current.mode === "page") this.page.set(current.page + 1);
    this.next.emit();
  }

  protected handlePageSelect(event: Event) {
    if (this.disabled()) return;
    const select = event.target as HTMLSelectElement;
    const nextPage = Math.max(1, Math.min(this.metrics().totalPages, Number(select.value)));
    this.page.set(nextPage);
  }

  protected handlePageSizeSelect(event: Event) {
    if (this.disabled()) return;
    const select = event.target as HTMLSelectElement;
    this.pageSize.set(Number(select.value));
    this.page.set(1);
  }
}
