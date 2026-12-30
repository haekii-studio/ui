import {
  afterEveryRender,
  booleanAttribute,
  Component,
  computed,
  DestroyRef,
  effect,
  ElementRef,
  inject,
  input,
  model,
  numberAttribute,
  signal,
  untracked,
} from "@angular/core";
import {
  addMonths,
  type CalendarDate,
  type CalendarView,
  clamp,
  compareMonth,
  firstOfMonth,
  formatter,
  isMonthOutOfRange,
  isOutOfRange,
  isYearOutOfRange,
  isYearRangeOutOfRange,
  monthWeeks,
  moveByKey,
  moveMonthByKey,
  moveYearByKey,
  normalizeWeekStart,
  parseIso,
  sameDay,
  sameMonth,
  toIso,
  today,
  YEAR_GRID_SIZE,
  yearRangeStart,
  yearsInBlock,
} from "@haekii-studio/ui/core/date";
import { connect, DATE_PICKER_POPOVER_DEFAULTS, machine } from "@haekii-studio/ui/core/popover";
import {
  applySheetPositionerProps,
  attachPopupSheetGestures,
  isNarrowViewport,
  resolvePresentation,
  subscribeNarrowViewport,
} from "@haekii-studio/ui/core/adaptive-presentation";
import { syncManualPopover } from "@haekii-studio/ui/core/overlay-dismiss";
import type { Contract } from "@haekii-studio/ui/contract";
import { injectIcons } from "../shared/icons";
import { createZagMachine, omitAttrs, HkuiSpread } from "../shared/zag";

type DatePickerContract = Contract["datePicker"];

let nextId = 0;

function chunk3<T>(items: T[]): T[][] {
  return Array.from({ length: Math.ceil(items.length / 3) }, (_, row) =>
    items.slice(row * 3, row * 3 + 3),
  );
}

// 달력 한 장. 날짜·월·연도 보기를 전환하며 인라인과 팝업이 같은 마크업을 쓴다.
const CALENDAR = `
    <div
      class="hkui-date-picker-calendar"
      [attr.role]="inline() && label() ? 'group' : null"
      [attr.aria-label]="inline() && label() ? label() : null"
      (keydown)="onCalendarKeydown($event)"
    >
      <div class="hkui-date-picker-header">
        <button
          type="button"
          class="hkui-date-picker-nav"
          data-direction="prev"
          [attr.aria-label]="prevLabel()"
          [disabled]="disabled() || atMin()"
          [innerHTML]="previousIcon()"
          (click)="onPrev()"
        ></button>
        <button
          type="button"
          class="hkui-date-picker-title"
          [attr.data-view]="view()"
          [disabled]="disabled()"
          [attr.aria-label]="titleAriaLabel()"
          (click)="cycleView()"
        >
          <span [id]="baseId + '-title'" aria-live="polite">{{ heading() }}</span>
          <span
            class="hkui-date-picker-title-icon"
            aria-hidden="true"
            [innerHTML]="caretIcon()"
          ></span>
        </button>
        <button
          type="button"
          class="hkui-date-picker-nav"
          data-direction="next"
          [attr.aria-label]="nextLabel()"
          [disabled]="disabled() || atMax()"
          [innerHTML]="nextIcon()"
          (click)="onNext()"
        ></button>
      </div>
      @if (view() === "day") {
        <table
          class="hkui-date-picker-grid"
          role="grid"
          [attr.aria-labelledby]="baseId + '-title'"
          (keydown)="onGridKeydown($event)"
        >
          <thead>
            <tr>
              @for (day of format().weekdays(weekStart()); track day.long) {
                <th scope="col" [attr.abbr]="day.long">{{ day.short }}</th>
              }
            </tr>
          </thead>
          <tbody>
            @for (week of weeks(); track week[0].iso) {
              <tr>
                @for (cell of week; track cell.iso) {
                  <td [attr.aria-selected]="isSelected(cell.date) ? 'true' : null">
                    <button
                      type="button"
                      class="hkui-date-picker-day"
                      [attr.tabindex]="isFocused(cell.date) && !disabled() ? 0 : -1"
                      [attr.data-date]="cell.iso"
                      [attr.data-outside]="cell.outside ? '' : null"
                      [attr.aria-current]="isToday(cell.date) ? 'date' : null"
                      [disabled]="disabled() || isBlocked(cell.date)"
                      (click)="choose(cell.date)"
                    >
                      <span aria-hidden="true">{{ cell.date.day }}</span>
                      <span class="hkui-date-picker-day-label">{{ format().full(cell.date) }}</span>
                    </button>
                  </td>
                }
              </tr>
            }
          </tbody>
        </table>
      } @else if (view() === "month") {
        <table
          class="hkui-date-picker-period-grid"
          role="grid"
          [attr.aria-labelledby]="baseId + '-title'"
          (keydown)="onMonthKeydown($event)"
        >
          <tbody>
            @for (row of monthRows(); track row[0].month) {
              <tr>
                @for (item of row; track item.month) {
                  <td [attr.aria-selected]="isMonthSelected(item.month) ? 'true' : null">
                    <button
                      type="button"
                      class="hkui-date-picker-period"
                      [attr.data-month]="item.month"
                      [attr.tabindex]="item.month === monthTabTarget() && !isMonthBlocked(item.month) ? 0 : -1"
                      [attr.aria-label]="item.long"
                      [attr.aria-current]="isMonthCurrent(item.month) ? 'true' : null"
                      [disabled]="disabled() || isMonthBlocked(item.month)"
                      (click)="chooseMonth(item.month)"
                    >
                      {{ item.short }}
                    </button>
                  </td>
                }
              </tr>
            }
          </tbody>
        </table>
      } @else {
        <table
          class="hkui-date-picker-period-grid"
          role="grid"
          [attr.aria-labelledby]="baseId + '-title'"
          (keydown)="onYearKeydown($event)"
        >
          <tbody>
            @for (row of yearRows(); track row[0]) {
              <tr>
                @for (y of row; track y) {
                  <td [attr.aria-selected]="isYearSelected(y) ? 'true' : null">
                    <button
                      type="button"
                      class="hkui-date-picker-period"
                      [attr.data-year]="y"
                      [attr.tabindex]="y === yearTabTarget() && !isYearBlocked(y) ? 0 : -1"
                      [attr.aria-current]="isYearCurrent(y) ? 'true' : null"
                      [disabled]="disabled() || isYearBlocked(y)"
                      (click)="chooseYear(y)"
                    >
                      {{ y }}
                    </button>
                  </td>
                }
              </tr>
            }
          </tbody>
        </table>
      }
    </div>
`;

/**
 * 날짜 선택기. 원래 div 요소에 붙여 디자인 시스템 CSS(.hkui-date-picker)의 여는 칸과 달력 팝업을 그린다.
 * 제목을 눌러 날짜·월·연도 보기를 전환하며 빠르게 이동할 수 있다.
 *
 * @example
 * ```html
 * <div hkuiDatePicker label="마감일" name="due" [(value)]="due"></div>
 * <div hkuiDatePicker label="회의 날짜" inline min="2026-06-01" max="2026-06-30" [(value)]="day"></div>
 * <div hkuiDatePicker label="마감일" [icon]="calendarSvg" [(value)]="due"></div>
 * ```
 */
@Component({
  selector: "div[hkuiDatePicker]",
  imports: [HkuiSpread],
  host: {
    class: "hkui-date-picker",
    "[attr.data-variant]": "variant() ?? null",
    "[attr.data-size]": "size() ?? null",
    "[attr.data-depth]": "depth() || null",
    "[attr.data-inline]": 'inline() ? "" : null',
    "[attr.data-invalid]": 'invalid() ? "" : null',
    "[attr.data-warning]": '!invalid() && warning() ? "" : null',
    "[attr.data-valid]": '!invalid() && !warning() && valid() ? "" : null',
    "[attr.data-required]": 'required() ? "" : null',
  },
  template: `
    @if (inline()) {
      ${CALENDAR}
    } @else {
      <button
        type="button"
        class="hkui-date-picker-trigger"
        [hkuiSpread]="parts()?.trigger"
        [attr.aria-label]="label() ? label() + ', ' + text() : null"
        [attr.aria-invalid]="invalid() ? 'true' : null"
        [attr.data-warning]="!invalid() && warning() ? '' : null"
        [attr.data-valid]="!invalid() && !warning() && valid() ? '' : null"
        [disabled]="disabled()"
        (keydown)="onTriggerKeydown($event)"
      >
        <span class="hkui-date-picker-value" [attr.data-placeholder]="selected() ? null : ''">
          {{ text() }}
        </span>
        <span class="hkui-date-picker-icon" aria-hidden="true" [innerHTML]="calendarIcon()"></span>
      </button>
      <div
        class="hkui-date-picker-positioner"
        [attr.popover]="isSheet() ? null : 'manual'"
        [hkuiSpread]="parts()?.positioner"
      >
        <div
          class="hkui-date-picker-popup"
          [attr.aria-label]="label() ? label() + ' 선택' : '날짜 선택'"
          [attr.data-material]="material() ?? null"
          hidden
          [hkuiSpread]="parts()?.content"
          (keydown)="onPopupKeydown($event)"
        >
          @if (open()) {
            ${CALENDAR}
          }
        </div>
      </div>
    }
    @if (name()) {
      <input type="hidden" [name]="name()" [value]="value() ?? ''" />
    }
  `,
})
export class HkuiDatePicker {
  /** 고른 날짜(YYYY-MM-DD). [(value)]로 주고받는다 */
  readonly value = model<string | undefined>();
  /** 고를 수 있는 가장 이른 날짜(YYYY-MM-DD) */
  readonly min = input<string>();
  /** 고를 수 있는 가장 늦은 날짜(YYYY-MM-DD) */
  readonly max = input<string>();
  /**
   * 날짜를 보이는 로캘
   * @default "ko-KR"
   */
  readonly locale = input("ko-KR");
  /**
   * 주의 시작 요일. 0(일요일)~6(토요일)
   * @default 0
   */
  readonly weekStartsOn = input(0, { transform: numberAttribute });
  /**
   * 고른 날짜가 없을 때 보일 플레이스홀더
   * @default "날짜 선택"
   */
  readonly placeholder = input("날짜 선택");
  /** 무엇을 고르는지 알리는 이름(aria-label) */
  readonly label = input<string>();
  /**
   * 여는 칸의 스타일
   * @default "outlined"
   */
  readonly variant = input<DatePickerContract["variant"]>();
  /**
   * 여는 칸의 크기
   * @default "m"
   */
  readonly size = input<DatePickerContract["size"]>();
  /** 달력 팝업 면의 재질. 생략하면 테마 재질을 따른다 */
  readonly material = input<DatePickerContract["material"]>();
  /** 면의 입체감. 생략하면 테마 입체감을 따른다 */
  readonly depth = input<DatePickerContract["depth"]>();
  /**
   * 표시 방식. auto는 좁은 화면(<= 767px)에서 하단 시트로 바뀐다
   * @default "auto"
   */
  readonly presentation = input<DatePickerContract["presentation"]>();
  /** 여는 칸 없이 달력을 바로 그린다 */
  readonly inline = input(false, { transform: booleanAttribute });
  /** 비활성 */
  readonly disabled = input(false, { transform: booleanAttribute });
  /** 오류 상태(여는 칸에 aria-invalid="true") */
  readonly invalid = input(false, { transform: booleanAttribute });
  /** 경고 상태(data-warning). 오류 상태가 아닐 때 표시한다 */
  readonly warning = input(false, { transform: booleanAttribute });
  /** 성공 상태(data-valid). 오류·경고 상태가 아닐 때 표시한다 */
  readonly valid = input(false, { transform: booleanAttribute });
  /** 필수 입력 표시(data-required). 폼 필드의 * 표시와 숨김 텍스트로 알린다 */
  readonly required = input(false, { transform: booleanAttribute });
  /** 폼으로 제출할 때의 이름 */
  readonly name = input<string>();
  /** 여는 칸 끝의 달력 아이콘으로 쓸 SVG 문자열. 믿을 수 있는 값만 넘긴다. 생략하면 기본 아이콘(전역 교체는 configureIcons)을 쓴다 */
  readonly icon = input<string>();

  protected readonly baseId = `hkui-date-picker-${++nextId}`;
  /** 팝업이 열려 있는지. */
  readonly open = signal(false);
  private readonly narrow = signal(isNarrowViewport());
  protected readonly isSheet = computed(
    () => !this.inline() && resolvePresentation(this.presentation(), this.narrow()) === "sheet",
  );
  protected readonly view = signal<CalendarView>("day");
  protected readonly month = signal<CalendarDate>(firstOfMonth(today()));
  protected readonly focused = signal<CalendarDate>(today());
  protected readonly focusedYear = signal<number>(today().year);

  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly icons = injectIcons();
  protected readonly calendarIcon = computed(() => {
    const custom = this.icon();
    return custom ? this.icons.trust(custom) : this.icons.html("calendar");
  });
  protected readonly previousIcon = computed(() => this.icons.html("chevron-left"));
  protected readonly nextIcon = computed(() => this.icons.html("chevron-right"));
  protected readonly caretIcon = computed(() => this.icons.html("chevron-down"));
  private pendingFocus = false;
  private returnFocus = false;

  protected readonly selected = computed(() => parseIso(this.value()));
  private readonly range = computed(() => ({
    min: parseIso(this.min()),
    max: parseIso(this.max()),
  }));
  protected readonly weekStart = computed(() => normalizeWeekStart(this.weekStartsOn()));
  protected readonly format = computed(() => formatter(this.locale()));
  protected readonly weeks = computed(() => monthWeeks(this.month(), this.weekStart()));
  protected readonly blockStart = computed(() => yearRangeStart(this.focusedYear()));
  protected readonly monthRows = computed(() => chunk3(this.format().months()));
  protected readonly yearRows = computed(() => chunk3(yearsInBlock(this.blockStart())));

  protected readonly heading = computed(() => {
    const view = this.view();
    if (view === "day") return this.format().title(this.month());
    if (view === "month") return this.format().year(this.month().year);
    return this.format().yearRange(this.blockStart());
  });
  protected readonly titleAriaLabel = computed(() => {
    const view = this.view();
    const heading = this.heading();
    if (view === "day") return `${heading}, 월 선택`;
    if (view === "month") return `${heading}, 연도 선택`;
    return `${heading}, 달력으로 돌아가기`;
  });
  protected readonly prevLabel = computed(() => {
    const view = this.view();
    return view === "day" ? "이전 달" : view === "month" ? "이전 해" : "이전 12년";
  });
  protected readonly nextLabel = computed(() => {
    const view = this.view();
    return view === "day" ? "다음 달" : view === "month" ? "다음 해" : "다음 12년";
  });
  protected readonly text = computed(() => {
    const selected = this.selected();
    return selected ? this.format().value(selected) : this.placeholder();
  });
  protected readonly atMin = computed(() => {
    const { min, max } = this.range();
    const view = this.view();
    if (view === "day") return Boolean(min && compareMonth(addMonths(this.month(), -1), min) < 0);
    if (view === "month") return isYearOutOfRange(this.month().year - 1, min, max);
    return isYearRangeOutOfRange(this.blockStart() - YEAR_GRID_SIZE, min, max);
  });
  protected readonly atMax = computed(() => {
    const { min, max } = this.range();
    const view = this.view();
    if (view === "day") return Boolean(max && compareMonth(addMonths(this.month(), 1), max) > 0);
    if (view === "month") return isYearOutOfRange(this.month().year + 1, min, max);
    return isYearRangeOutOfRange(this.blockStart() + YEAR_GRID_SIZE, min, max);
  });
  protected readonly monthTabTarget = computed(() => {
    const { min, max } = this.range();
    const m = this.month();
    if (!isMonthOutOfRange(m.year, m.month, min, max)) return m.month;
    return this.format()
      .months()
      .find((item) => !isMonthOutOfRange(m.year, item.month, min, max))?.month;
  });
  protected readonly yearTabTarget = computed(() => {
    const { min, max } = this.range();
    const current = this.focusedYear();
    if (!isYearOutOfRange(current, min, max)) return current;
    return yearsInBlock(this.blockStart()).find((y) => !isYearOutOfRange(y, min, max));
  });

  private readonly api = createZagMachine(
    machine,
    (service, normalize) => connect(service, normalize),
    () => ({
      ...DATE_PICKER_POPOVER_DEFAULTS,
      positioning: this.isSheet()
        ? { ...DATE_PICKER_POPOVER_DEFAULTS.positioning, applyStyles: false, listeners: false }
        : DATE_PICKER_POPOVER_DEFAULTS.positioning,
      id: this.baseId,
      ids: {
        trigger: `${this.baseId}-trigger`,
        content: `${this.baseId}-popup`,
        positioner: `${this.baseId}-positioner`,
      },
      closeOnEscape: this.view() === "day",
      open: this.open() && !this.inline(),
      onOpenChange: ({ open }) => {
        if (open) this.show();
        else this.close(this.host.contains(document.activeElement));
      },
      finalFocusEl: () =>
        this.returnFocus
          ? this.host.querySelector<HTMLElement>(".hkui-date-picker-trigger")
          : (document.activeElement as HTMLElement | null),
    }),
  ).api;

  protected readonly parts = computed(() => {
    const api = this.api();
    if (!api) return undefined;
    const isSheet = this.isSheet();
    return {
      trigger: api.getTriggerProps(),
      positioner: applySheetPositionerProps(api.getPositionerProps(), isSheet, api.open, {
        lockScroll: true,
      }),
      content: omitAttrs(api.getContentProps(), ["aria-labelledby", "aria-describedby"]),
    };
  });

  constructor() {
    inject(DestroyRef).onDestroy(subscribeNarrowViewport((value) => this.narrow.set(value)));

    effect(() => {
      const selected = this.selected();
      untracked(() => {
        if (this.open()) return;
        this.showMonth(selected ?? today());
      });
    });
    effect((onCleanup) => {
      const open = this.open() && !this.inline() && !this.isSheet();
      const el = this.host.querySelector<HTMLElement>(".hkui-date-picker-positioner");
      syncManualPopover(el, open);
      onCleanup(() => syncManualPopover(el, false));
    });
    effect((onCleanup) => {
      if (!this.open() || !this.isSheet()) return;
      const positioner = this.host.querySelector<HTMLElement>(".hkui-date-picker-positioner");
      const popup = this.host.querySelector<HTMLElement>(".hkui-date-picker-popup");
      if (!positioner || !popup) return;
      onCleanup(attachPopupSheetGestures(positioner, popup, () => this.close(true)));
    });
    effect(() => {
      if (this.open() && (this.disabled() || this.inline())) untracked(() => this.close(false));
    });
    afterEveryRender(() => {
      if (!this.pendingFocus || (!this.inline() && !this.api()?.open)) return;
      this.pendingFocus = false;
      const view = this.view();
      if (view === "day") {
        this.host
          .querySelector<HTMLButtonElement>(
            `.hkui-date-picker-day[data-date="${toIso(this.focused())}"]`,
          )
          ?.focus({ preventScroll: !this.inline() });
        return;
      }
      if (view === "month") {
        const target =
          this.host.querySelector<HTMLButtonElement>(
            `.hkui-date-picker-period[data-month="${this.month().month}"]:not(:disabled)`,
          ) ??
          this.host.querySelector<HTMLButtonElement>(".hkui-date-picker-period:not(:disabled)");
        target?.focus({ preventScroll: !this.inline() });
        return;
      }
      const target =
        this.host.querySelector<HTMLButtonElement>(
          `.hkui-date-picker-period[data-year="${this.focusedYear()}"]:not(:disabled)`,
        ) ?? this.host.querySelector<HTMLButtonElement>(".hkui-date-picker-period:not(:disabled)");
      target?.focus({ preventScroll: !this.inline() });
    });
  }

  /** 팝업을 연다. 고른 날짜(없으면 오늘)에 초점이 간다. */
  show() {
    if (this.disabled() || this.inline() || this.open()) return;
    this.view.set("day");
    this.showMonth(this.selected() ?? today());
    this.pendingFocus = true;
    this.open.set(true);
  }

  /** 팝업을 닫는다. */
  hide() {
    this.close(false);
  }

  protected isSelected = (date: CalendarDate) => sameDay(date, this.selected());
  protected isFocused = (date: CalendarDate) => sameDay(date, this.focused());
  protected isToday = (date: CalendarDate) => sameDay(date, today());
  protected isBlocked = (date: CalendarDate) =>
    isOutOfRange(date, this.range().min, this.range().max);

  protected isMonthSelected = (monthNumber: number) => {
    const selected = this.selected();
    return Boolean(
      selected && selected.year === this.month().year && selected.month === monthNumber,
    );
  };
  protected isMonthCurrent = (monthNumber: number) => {
    const now = today();
    return now.year === this.month().year && now.month === monthNumber;
  };
  protected isMonthBlocked = (monthNumber: number) =>
    isMonthOutOfRange(this.month().year, monthNumber, this.range().min, this.range().max);

  protected isYearSelected = (year: number) => {
    const selected = this.selected();
    return Boolean(selected && selected.year === year);
  };
  protected isYearCurrent = (year: number) => today().year === year;
  protected isYearBlocked = (year: number) =>
    isYearOutOfRange(year, this.range().min, this.range().max);

  protected onTriggerKeydown(event: KeyboardEvent) {
    if (event.key !== "ArrowDown") return;
    event.preventDefault();
    this.show();
  }

  protected onPopupKeydown(event: KeyboardEvent) {
    if (event.key === "Escape" && event.defaultPrevented) event.stopPropagation();
  }

  protected onCalendarKeydown(event: KeyboardEvent) {
    if (event.key === "Escape" && this.view() !== "day") {
      event.preventDefault();
      event.stopPropagation();
      this.stepBackView();
    }
  }

  protected onGridKeydown(event: KeyboardEvent) {
    const next = moveByKey(this.focused(), event, this.weekStart());
    if (!next) return;
    event.preventDefault();
    const { min, max } = this.range();
    this.moveTo(clamp(next, min, max), true);
  }

  protected onMonthKeydown(event: KeyboardEvent) {
    const next = moveMonthByKey(this.month(), event.key);
    if (!next) return;
    event.preventDefault();
    const { min, max } = this.range();
    const clamped = firstOfMonth(
      clamp(next, min ? firstOfMonth(min) : undefined, max ? firstOfMonth(max) : undefined),
    );
    this.month.set(clamped);
    this.focused.set(this.focusIn(clamped));
    this.focusedYear.set(clamped.year);
    this.pendingFocus = true;
  }

  protected onYearKeydown(event: KeyboardEvent) {
    const next = moveYearByKey(this.focusedYear(), event.key);
    if (next === undefined) return;
    event.preventDefault();
    const { min, max } = this.range();
    const clamped = min && next < min.year ? min.year : max && next > max.year ? max.year : next;
    this.focusedYear.set(clamped);
    this.pendingFocus = true;
  }

  protected onPrev() {
    const view = this.view();
    if (view === "day") this.moveMonth(-1);
    else if (view === "month") this.moveMonth(-12);
    else this.focusedYear.update((prev) => prev - YEAR_GRID_SIZE);
  }

  protected onNext() {
    const view = this.view();
    if (view === "day") this.moveMonth(1);
    else if (view === "month") this.moveMonth(12);
    else this.focusedYear.update((prev) => prev + YEAR_GRID_SIZE);
  }

  protected cycleView() {
    const view = this.view();
    if (view === "day") {
      this.view.set("month");
      this.pendingFocus = true;
    } else if (view === "month") {
      this.focusedYear.set(this.month().year);
      this.view.set("year");
      this.pendingFocus = true;
    } else {
      this.view.set("day");
      this.pendingFocus = true;
    }
  }

  protected stepBackView() {
    const view = this.view();
    if (view === "year") {
      this.view.set("month");
      this.pendingFocus = true;
    } else if (view === "month") {
      this.view.set("day");
      this.pendingFocus = true;
    }
  }

  protected moveMonth(step: number) {
    const { min, max } = this.range();
    const month = firstOfMonth(
      clamp(
        addMonths(this.month(), step),
        min ? firstOfMonth(min) : undefined,
        max ? firstOfMonth(max) : undefined,
      ),
    );
    this.month.set(month);
    this.focused.set(this.focusIn(month));
    this.focusedYear.set(month.year);
  }

  protected chooseMonth(monthNumber: number) {
    const { min, max } = this.range();
    if (this.disabled() || isMonthOutOfRange(this.month().year, monthNumber, min, max)) return;
    const next = firstOfMonth({ year: this.month().year, month: monthNumber, day: 1 });
    this.month.set(next);
    this.focused.set(this.focusIn(next));
    this.view.set("day");
    this.pendingFocus = true;
  }

  protected chooseYear(year: number) {
    const { min, max } = this.range();
    if (this.disabled() || isYearOutOfRange(year, min, max)) return;
    let nextMonthNumber = this.month().month;
    if (min && year === min.year && nextMonthNumber < min.month) nextMonthNumber = min.month;
    if (max && year === max.year && nextMonthNumber > max.month) nextMonthNumber = max.month;
    const next = firstOfMonth({ year, month: nextMonthNumber, day: 1 });
    this.month.set(next);
    this.focused.set(this.focusIn(next));
    this.focusedYear.set(year);
    this.view.set("month");
    this.pendingFocus = true;
  }

  protected choose(date: CalendarDate) {
    const { min, max } = this.range();
    if (this.disabled() || isOutOfRange(date, min, max)) return;
    this.moveTo(date, this.inline() && !sameMonth(date, this.month()));
    const value = toIso(date);
    if (value !== this.value()) this.value.set(value);
    if (!this.inline()) this.close(true);
  }

  private moveTo(date: CalendarDate, focus: boolean) {
    this.focused.set(date);
    if (!sameMonth(date, this.month())) {
      this.month.set(firstOfMonth(date));
      this.focusedYear.set(date.year);
    }
    if (focus) this.pendingFocus = true;
  }

  private showMonth(date: CalendarDate) {
    const { min, max } = this.range();
    const target = clamp(date, min, max);
    this.month.set(firstOfMonth(target));
    this.focused.set(target);
    this.focusedYear.set(target.year);
  }

  private focusIn(month: CalendarDate) {
    const { min, max } = this.range();
    const candidate = [this.selected(), today()].find((date) => date && sameMonth(date, month));
    return clamp(candidate ?? month, min, max);
  }

  private close(returnFocus: boolean) {
    if (!this.open()) return;
    this.returnFocus = returnFocus;
    this.view.set("day");
    this.open.set(false);
  }
}
