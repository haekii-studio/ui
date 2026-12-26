import {
  afterEveryRender,
  booleanAttribute,
  Component,
  computed,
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
  clamp,
  compareMonth,
  firstOfMonth,
  formatter,
  isOutOfRange,
  monthWeeks,
  moveByKey,
  normalizeWeekStart,
  parseIso,
  sameDay,
  sameMonth,
  toIso,
  today,
} from "@haekii-studio/ui/core/date";
import { connect, DATE_PICKER_POPOVER_DEFAULTS, machine } from "@haekii-studio/ui/core/popover";
import type { Contract } from "@haekii-studio/ui/contract";
import { injectIcons } from "../shared/icons";
import { createZagMachine, omitAttrs, HkuiSpread } from "../shared/zag";

type DatePickerContract = Contract["datePicker"];

let nextId = 0;

// 달력 한 장. 인라인과 팝업이 같은 마크업을 쓴다.
const CALENDAR = `
    <div
      class="hkui-date-picker-calendar"
      [attr.role]="inline() && label() ? 'group' : null"
      [attr.aria-label]="inline() && label() ? label() : null"
    >
      <div class="hkui-date-picker-header">
        <button
          type="button"
          class="hkui-date-picker-nav"
          data-direction="prev"
          aria-label="이전 달"
          [disabled]="disabled() || atMin()"
          [innerHTML]="previousIcon()"
          (click)="moveMonth(-1)"
        ></button>
        <div [id]="baseId + '-title'" class="hkui-date-picker-title" aria-live="polite">
          {{ format().title(month()) }}
        </div>
        <button
          type="button"
          class="hkui-date-picker-nav"
          data-direction="next"
          aria-label="다음 달"
          [disabled]="disabled() || atMax()"
          [innerHTML]="nextIcon()"
          (click)="moveMonth(1)"
        ></button>
      </div>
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
    </div>
`;

/**
 * 날짜 선택기. 원래 div 요소에 붙여 디자인 시스템 CSS(.hkui-date-picker)의 여는 칸과 달력 팝업을 그린다.
 * 누르거나 ↓를 누르면 달력이 열리고, 방향키·Home·End·PageUp·PageDown으로 날짜를 옮겨 Enter·Space로 고른다.
 * Esc와 바깥 누르기로 닫는다. inline을 주면 여는 칸 없이 달력을 바로 그린다.
 * 팝업의 열고 닫기·위치 계산(Floating UI)·바깥 누르기와 Esc로 닫기·초점 되돌리기는 `@haekii-studio/ui`의 Zag.js 팝오버 기계가,
 * 날짜 계산과 표시는 `@haekii-studio/ui/core/date`(표준 Date와 Intl)가 맡는다. 값은 "YYYY-MM-DD" 문자열로 주고받는다.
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
    "[attr.data-invalid]": 'inline() && invalid() ? "" : null',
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
        [disabled]="disabled()"
        (keydown)="onTriggerKeydown($event)"
      >
        <span class="hkui-date-picker-value" [attr.data-placeholder]="selected() ? null : ''">
          {{ text() }}
        </span>
        <span class="hkui-date-picker-icon" aria-hidden="true" [innerHTML]="calendarIcon()"></span>
      </button>
      <div class="hkui-date-picker-positioner" [hkuiSpread]="parts()?.positioner">
        <!-- 팝업 이름은 aria-label로 준다. zag의 제목·설명 연결은 쓰지 않는다. -->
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
  /** 여는 칸 없이 달력을 바로 그린다 */
  readonly inline = input(false, { transform: booleanAttribute });
  /** 비활성 */
  readonly disabled = input(false, { transform: booleanAttribute });
  /** 오류 상태(여는 칸에 aria-invalid="true") */
  readonly invalid = input(false, { transform: booleanAttribute });
  /** 폼으로 제출할 때의 이름 */
  readonly name = input<string>();
  /** 여는 칸 끝의 달력 아이콘으로 쓸 SVG 문자열. 믿을 수 있는 값만 넘긴다. 생략하면 기본 아이콘(전역 교체는 configureIcons)을 쓴다 */
  readonly icon = input<string>();

  protected readonly baseId = `hkui-date-picker-${++nextId}`;
  /** 팝업이 열려 있는지. */
  readonly open = signal(false);
  protected readonly month = signal<CalendarDate>(firstOfMonth(today()));
  protected readonly focused = signal<CalendarDate>(today());

  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly icons = injectIcons();
  protected readonly calendarIcon = computed(() => {
    const custom = this.icon();
    return custom ? this.icons.trust(custom) : this.icons.html("calendar");
  });
  protected readonly previousIcon = computed(() => this.icons.html("chevron-left"));
  protected readonly nextIcon = computed(() => this.icons.html("chevron-right"));
  /** 다음에 그린 뒤 초점을 받을 날짜 칸으로 초점을 옮길지. */
  private pendingFocus = false;
  /** 닫을 때 여는 칸으로 초점을 돌릴지. 팝업 안에 초점이 있었을 때만 돌린다. */
  private returnFocus = false;

  protected readonly selected = computed(() => parseIso(this.value()));
  private readonly range = computed(() => ({
    min: parseIso(this.min()),
    max: parseIso(this.max()),
  }));
  protected readonly weekStart = computed(() => normalizeWeekStart(this.weekStartsOn()));
  protected readonly format = computed(() => formatter(this.locale()));
  protected readonly weeks = computed(() => monthWeeks(this.month(), this.weekStart()));
  protected readonly text = computed(() => {
    const selected = this.selected();
    return selected ? this.format().value(selected) : this.placeholder();
  });
  // 범위 밖의 달로는 넘어가지 않는다.
  protected readonly atMin = computed(() => {
    const { min } = this.range();
    return Boolean(min && compareMonth(addMonths(this.month(), -1), min) < 0);
  });
  protected readonly atMax = computed(() => {
    const { max } = this.range();
    return Boolean(max && compareMonth(addMonths(this.month(), 1), max) > 0);
  });

  // 열림은 open 신호가 정하고(제어 모드), 기계가 열거나 닫으려 하면 onOpenChange로 open을 바꾼다.
  private readonly api = createZagMachine(
    machine,
    (service, normalize) => connect(service, normalize),
    () => ({
      ...DATE_PICKER_POPOVER_DEFAULTS,
      id: this.baseId,
      ids: {
        trigger: `${this.baseId}-trigger`,
        content: `${this.baseId}-popup`,
        positioner: `${this.baseId}-positioner`,
      },
      open: this.open() && !this.inline(),
      onOpenChange: ({ open }) => {
        if (open) this.show();
        else this.close(this.host.contains(document.activeElement));
      },
      // 팝업 안에 초점이 없었으면(스크립트로 닫거나 다른 칸을 눌러 닫음) 지금 초점을 그대로 둔다.
      finalFocusEl: () =>
        this.returnFocus
          ? this.host.querySelector<HTMLElement>(".hkui-date-picker-trigger")
          : (document.activeElement as HTMLElement | null),
    }),
  ).api;

  /** 여는 칸·위치 잡는 틀·팝업에 입힐 zag 속성. 팝업 이름은 aria-label로 주므로 zag의 제목·설명 연결은 뺀다. */
  protected readonly parts = computed(() => {
    const api = this.api();
    if (!api) return undefined;
    return {
      trigger: api.getTriggerProps(),
      positioner: api.getPositionerProps(),
      content: omitAttrs(api.getContentProps(), ["aria-labelledby", "aria-describedby"]),
    };
  });

  constructor() {
    // 바깥에서 값을 바꾸면 닫혀 있는 동안 그 달을 보인다.
    effect(() => {
      const selected = this.selected();
      untracked(() => {
        if (this.open()) return;
        this.showMonth(selected ?? today());
      });
    });
    // 막혀 있거나 인라인이 되면 열린 팝업을 닫는다.
    effect(() => {
      if (this.open() && (this.disabled() || this.inline())) untracked(() => this.close(false));
    });
    // 팝업이 실제로 보인 뒤에 날짜 칸으로 초점을 옮긴다. 숨은 요소는 초점을 받지 못한다.
    // 팝업은 화면에 고정해 띄우고 위치는 Floating UI가 잡으므로, 자리 잡기 전 위치로 페이지가 스크롤되지 않게 막는다.
    afterEveryRender(() => {
      if (!this.pendingFocus || (!this.inline() && !this.api()?.open)) return;
      this.pendingFocus = false;
      this.host
        .querySelector<HTMLButtonElement>(
          `.hkui-date-picker-day[data-date="${toIso(this.focused())}"]`,
        )
        ?.focus({ preventScroll: !this.inline() });
    });
  }

  /** 팝업을 연다. 고른 날짜(없으면 오늘)에 초점이 간다. */
  show() {
    if (this.disabled() || this.inline() || this.open()) return;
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

  protected onTriggerKeydown(event: KeyboardEvent) {
    if (event.key !== "ArrowDown") return;
    event.preventDefault();
    this.show();
  }

  /** Zag가 Esc로 팝업을 닫았으면, 그 Esc가 감싼 대화상자·바텀 시트까지 닫지 않게 막는다. */
  protected onPopupKeydown(event: KeyboardEvent) {
    if (event.key === "Escape" && event.defaultPrevented) event.stopPropagation();
  }

  protected onGridKeydown(event: KeyboardEvent) {
    const next = moveByKey(this.focused(), event, this.weekStart());
    if (!next) return;
    event.preventDefault();
    const { min, max } = this.range();
    this.moveTo(clamp(next, min, max), true);
  }

  protected moveMonth(step: number) {
    const month = addMonths(this.month(), step);
    this.month.set(month);
    this.focused.set(this.focusIn(month));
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
    if (!sameMonth(date, this.month())) this.month.set(firstOfMonth(date));
    if (focus) this.pendingFocus = true;
  }

  /** 그 날짜가 든 달을 보이고, 그 달에서 초점을 받을 날짜를 정한다. */
  private showMonth(date: CalendarDate) {
    const { min, max } = this.range();
    const target = clamp(date, min, max);
    this.month.set(firstOfMonth(target));
    this.focused.set(target);
  }

  /** 달 안에서 Tab으로 닿을 날짜. 고른 날짜, 오늘, 그 달 1일 순으로 그 달에 있는 것을 고른다. */
  private focusIn(month: CalendarDate) {
    const { min, max } = this.range();
    const candidate = [this.selected(), today()].find((date) => date && sameMonth(date, month));
    return clamp(candidate ?? month, min, max);
  }

  /** 팝업을 닫는다. 초점을 되돌리는 일은 Zag가 닫은 뒤에 한다(finalFocusEl). */
  private close(returnFocus: boolean) {
    if (!this.open()) return;
    this.returnFocus = returnFocus;
    this.open.set(false);
  }
}
