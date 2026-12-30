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
  applySheetPositionerProps,
  attachPopupSheetGestures,
  isNarrowViewport,
  resolvePresentation,
  subscribeNarrowViewport,
} from "@haekii-studio/ui/core/adaptive-presentation";
import {
  clampTime,
  type ClockTime,
  defaultTime,
  getMeridiem,
  type HourCycle,
  hourOptions,
  isHourDisabled,
  isMeridiemDisabled,
  isMinuteDisabled,
  isTimeOutOfRange,
  type Meridiem,
  minuteOptions,
  normalizeMinuteStep,
  parseTime,
  resolveHourChange,
  resolveMeridiemChange,
  sameTime,
  timeFormatter,
  to12Hour,
  to24Hour,
  toTimeIso,
} from "@haekii-studio/ui/core/time";
import { connect, machine, TIME_PICKER_POPOVER_DEFAULTS } from "@haekii-studio/ui/core/popover";
import { syncManualPopover } from "@haekii-studio/ui/core/overlay-dismiss";
import type { Contract } from "@haekii-studio/ui/contract";
import { injectIcons } from "../shared/icons";
import { createZagMachine, HkuiSpread, omitAttrs } from "../shared/zag";

type TimePickerContract = Contract["timePicker"];
type TimeColumn = "meridiem" | "hour" | "minute";

let nextId = 0;

/** 목록 안에서 선택한 항목이 보이도록 scrollTop만 맞춘다(페이지 스크롤 방지). */
function centerOption(list: HTMLElement | null, option: HTMLElement | null) {
  if (!list || !option || list.clientHeight === 0) return;
  const target = option.offsetTop - list.clientHeight / 2 + option.offsetHeight / 2;
  list.scrollTop = Math.max(0, target);
}

const PANEL = `
  <div
    class="hkui-time-picker-panel"
    [attr.role]="inline() && label() ? 'group' : null"
    [attr.aria-label]="inline() ? label() : null"
  >
    <div class="hkui-time-picker-columns">
      @if (hourCycle() === "12") {
        <div class="hkui-time-picker-column" data-part="meridiem">
          <span [id]="baseId + '-meridiem-label'" class="hkui-time-picker-column-label">
            오전/오후
          </span>
          <div
            class="hkui-time-picker-list"
            data-part="meridiem"
            role="listbox"
            [attr.aria-labelledby]="baseId + '-meridiem-label'"
          >
            @for (item of meridiemItems(); track item.value; let index = $index) {
              <div
                role="option"
                class="hkui-time-picker-option"
                [attr.data-value]="item.value"
                [attr.tabindex]="optionTabIndex(meridiemItems(), index, meridiemSelectedIdx())"
                [attr.aria-selected]="item.value === currentMeridiem()"
                [attr.aria-disabled]="item.disabled ? 'true' : null"
                (click)="!item.disabled && selectMeridiem(item.value)"
                (keydown)="onOptionKeydown($event, 'meridiem', index)"
              >
                {{ item.label }}
              </div>
            }
          </div>
        </div>
      }
      <div class="hkui-time-picker-column" data-part="hour">
        <span [id]="baseId + '-hour-label'" class="hkui-time-picker-column-label">시</span>
        <div
          class="hkui-time-picker-list"
          data-part="hour"
          role="listbox"
          [attr.aria-labelledby]="baseId + '-hour-label'"
        >
          @for (item of hourItems(); track item.hour24; let index = $index) {
            <div
              role="option"
              class="hkui-time-picker-option"
              [attr.data-value]="item.hour24"
              [attr.tabindex]="optionTabIndex(hourItems(), index, hourSelectedIdx())"
              [attr.aria-selected]="item.value === currentHourDisplay()"
              [attr.aria-disabled]="item.disabled ? 'true' : null"
              (click)="!item.disabled && selectHour(item.hour24)"
              (keydown)="onOptionKeydown($event, 'hour', index)"
            >
              {{ item.label }}
            </div>
          }
        </div>
      </div>
      <div class="hkui-time-picker-column" data-part="minute">
        <span [id]="baseId + '-minute-label'" class="hkui-time-picker-column-label">분</span>
        <div
          class="hkui-time-picker-list"
          data-part="minute"
          role="listbox"
          [attr.aria-labelledby]="baseId + '-minute-label'"
        >
          @for (item of minuteItems(); track item.value; let index = $index) {
            <div
              role="option"
              class="hkui-time-picker-option"
              [attr.data-value]="item.value"
              [attr.tabindex]="optionTabIndex(minuteItems(), index, minuteSelectedIdx())"
              [attr.aria-selected]="item.value === displayTime().minute"
              [attr.aria-disabled]="item.disabled ? 'true' : null"
              (click)="!item.disabled && selectMinute(item.value)"
              (keydown)="onOptionKeydown($event, 'minute', index)"
            >
              {{ item.label }}
            </div>
          }
        </div>
      </div>
    </div>
    @if (!inline()) {
      <div class="hkui-time-picker-footer">
        <button
          type="button"
          class="hkui-time-picker-confirm"
          [disabled]="confirmDisabled()"
          (click)="confirm()"
        >
          확인
        </button>
      </div>
    }
  </div>
`;

/**
 * 시간 선택기. 원래 div 요소에 붙여 디자인 시스템 CSS(.hkui-time-picker)의 여는 칸과 시간 팝업을 그린다.
 * 값은 24시간제 "HH:mm" 문자열로 주고받는다. inline을 주면 여는 칸 없이 시간 패널을 바로 그린다.
 *
 * @example
 * ```html
 * <div hkuiTimePicker label="회의 시간" name="meetingTime" [(value)]="time"></div>
 * <div hkuiTimePicker label="무음 시작" hourCycle="24" [step]="15" inline [(value)]="start"></div>
 * ```
 */
@Component({
  selector: "div[hkuiTimePicker]",
  imports: [HkuiSpread],
  host: {
    class: "hkui-time-picker",
    "[attr.data-variant]": "variant() ?? null",
    "[attr.data-size]": "size() ?? null",
    "[attr.data-depth]": "depth() || null",
    "[attr.data-inline]": 'inline() ? "" : null',
    "[attr.data-disabled]": 'disabled() ? "" : null',
    "[attr.data-invalid]": 'invalid() ? "" : null',
    "[attr.data-warning]": '!invalid() && warning() ? "" : null',
    "[attr.data-valid]": '!invalid() && !warning() && valid() ? "" : null',
    "[attr.data-required]": 'required() ? "" : null',
  },
  template: `
    @if (inline()) {
      ${PANEL}
    } @else {
      <button
        type="button"
        class="hkui-time-picker-trigger"
        [hkuiSpread]="parts()?.trigger"
        [attr.aria-label]="label() ? label() + ', ' + text() : null"
        [attr.aria-invalid]="invalid() ? 'true' : null"
        [attr.data-warning]="!invalid() && warning() ? '' : null"
        [attr.data-valid]="!invalid() && !warning() && valid() ? '' : null"
        [disabled]="disabled()"
        (keydown)="onTriggerKeydown($event)"
      >
        <span class="hkui-time-picker-value" [attr.data-placeholder]="selected() ? null : ''">
          {{ text() }}
        </span>
        <span class="hkui-time-picker-icon" aria-hidden="true" [innerHTML]="clockIcon()"></span>
      </button>
      <div
        class="hkui-time-picker-positioner"
        [attr.popover]="isSheet() ? null : 'manual'"
        [hkuiSpread]="parts()?.positioner"
      >
        <div
          class="hkui-time-picker-popup"
          [attr.aria-label]="label() ? label() + ' 선택' : '시간 선택'"
          [attr.data-material]="material() ?? null"
          hidden
          [hkuiSpread]="parts()?.content"
          (keydown)="onPopupKeydown($event)"
        >
          @if (open()) {
            ${PANEL}
          }
        </div>
      </div>
    }
    @if (name()) {
      <input type="hidden" [name]="name()" [value]="value() ?? ''" />
    }
  `,
})
export class HkuiTimePicker {
  /** 고른 시각(HH:mm, 24시간제). [(value)]로 주고받는다 */
  readonly value = model<string | undefined>();
  /** 고를 수 있는 가장 이른 시각(HH:mm) */
  readonly min = input<string>();
  /** 고를 수 있는 가장 늦은 시각(HH:mm) */
  readonly max = input<string>();
  /**
   * 분 선택 간격(1~30)
   * @default 1
   */
  readonly step = input(1, { transform: numberAttribute });
  /**
   * 시간 표시 방식
   * @default "12"
   */
  readonly hourCycle = input<HourCycle>("12");
  /**
   * 시각을 보이는 로캘
   * @default "ko-KR"
   */
  readonly locale = input("ko-KR");
  /**
   * 고른 시각이 없을 때 보일 플레이스홀더
   * @default "시간 선택"
   */
  readonly placeholder = input("시간 선택");
  /** 무엇을 고르는지 알리는 이름(aria-label) */
  readonly label = input<string>();
  /**
   * 여는 칸의 스타일
   * @default "outlined"
   */
  readonly variant = input<TimePickerContract["variant"]>();
  /**
   * 여는 칸의 크기
   * @default "m"
   */
  readonly size = input<TimePickerContract["size"]>();
  /** 시간 팝업 면의 재질. 생략하면 테마 재질을 따른다 */
  readonly material = input<TimePickerContract["material"]>();
  /** 면의 입체감. 생략하면 테마 입체감을 따른다 */
  readonly depth = input<TimePickerContract["depth"]>();
  /**
   * 표시 방식. auto는 좁은 화면(<= 767px)에서 하단 시트로 바뀐다
   * @default "auto"
   */
  readonly presentation = input<TimePickerContract["presentation"]>();
  /** 여는 칸 없이 시간 패널을 바로 그린다 */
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
  /** 여는 칸 끝의 시계 아이콘으로 쓸 SVG 문자열. 믿을 수 있는 값만 넘긴다. 생략하면 기본 아이콘(전역 교체는 configureIcons)을 쓴다 */
  readonly icon = input<string>();

  protected readonly baseId = `hkui-time-picker-${++nextId}`;
  /** 팝업이 열려 있는지. */
  readonly open = signal(false);

  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly icons = injectIcons();
  private readonly narrow = signal(isNarrowViewport());
  private readonly isSheet = computed(
    () => !this.inline() && resolvePresentation(this.presentation(), this.narrow()) === "sheet",
  );
  protected readonly clockIcon = computed(() => {
    const custom = this.icon();
    return custom ? this.icons.trust(custom) : this.icons.html("clock");
  });
  private pendingFocus = false;
  private returnFocus = false;

  protected readonly selected = computed(() => parseTime(this.value()));
  private readonly minTime = computed(() => parseTime(this.min()));
  private readonly maxTime = computed(() => parseTime(this.max()));
  private readonly safeStep = computed(() => normalizeMinuteStep(this.step()));
  protected readonly displayTime = computed(
    () => this.selected() ?? defaultTime(this.minTime(), this.maxTime(), this.safeStep()),
  );
  protected readonly format = computed(() => timeFormatter(this.locale(), this.hourCycle()));
  protected readonly text = computed(() => {
    const selected = this.selected();
    return selected ? this.format().value(selected) : this.placeholder();
  });

  protected readonly currentMeridiem = computed(() => getMeridiem(this.displayTime().hour));
  protected readonly currentHourDisplay = computed(() =>
    this.hourCycle() === "12" ? to12Hour(this.displayTime().hour) : this.displayTime().hour,
  );
  private readonly columns = computed<TimeColumn[]>(() =>
    this.hourCycle() === "12" ? ["meridiem", "hour", "minute"] : ["hour", "minute"],
  );

  protected readonly meridiemItems = computed(() => [
    {
      value: "am" as Meridiem,
      label: this.format().meridiem("am"),
      disabled:
        this.disabled() ||
        isMeridiemDisabled("am", this.minTime(), this.maxTime(), this.safeStep()),
    },
    {
      value: "pm" as Meridiem,
      label: this.format().meridiem("pm"),
      disabled:
        this.disabled() ||
        isMeridiemDisabled("pm", this.minTime(), this.maxTime(), this.safeStep()),
    },
  ]);

  protected readonly hourItems = computed(() =>
    hourOptions(this.hourCycle()).map((h) => {
      const hour24 = this.hourCycle() === "12" ? to24Hour(h, this.currentMeridiem()) : h;
      return {
        value: h,
        hour24,
        label: this.format().hour(h),
        disabled:
          this.disabled() ||
          isHourDisabled(hour24, this.minTime(), this.maxTime(), this.safeStep()),
      };
    }),
  );

  protected readonly minuteItems = computed(() =>
    minuteOptions(this.safeStep()).map((m) => ({
      value: m,
      label: this.format().minute(m),
      disabled:
        this.disabled() ||
        isMinuteDisabled(this.displayTime().hour, m, this.minTime(), this.maxTime()),
    })),
  );

  protected readonly meridiemSelectedIdx = computed(() =>
    this.meridiemItems().findIndex((item) => item.value === this.currentMeridiem()),
  );
  protected readonly hourSelectedIdx = computed(() =>
    this.hourItems().findIndex((item) => item.value === this.currentHourDisplay()),
  );
  protected readonly minuteSelectedIdx = computed(() =>
    this.minuteItems().findIndex((item) => item.value === this.displayTime().minute),
  );
  protected readonly confirmDisabled = computed(
    () =>
      this.disabled() ||
      isTimeOutOfRange(this.selected() ?? this.displayTime(), this.minTime(), this.maxTime()),
  );

  private readonly api = createZagMachine(
    machine,
    (service, normalize) => connect(service, normalize),
    () => ({
      ...TIME_PICKER_POPOVER_DEFAULTS,
      positioning: this.isSheet()
        ? { ...TIME_PICKER_POPOVER_DEFAULTS.positioning, applyStyles: false, listeners: false }
        : TIME_PICKER_POPOVER_DEFAULTS.positioning,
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
      finalFocusEl: () =>
        this.returnFocus
          ? this.host.querySelector<HTMLElement>(".hkui-time-picker-trigger")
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

    effect((onCleanup) => {
      const open = this.open() && !this.inline() && !this.isSheet();
      const el = this.host.querySelector<HTMLElement>(".hkui-time-picker-positioner");
      syncManualPopover(el, open);
      onCleanup(() => syncManualPopover(el, false));
    });

    effect((onCleanup) => {
      if (!this.open() || !this.isSheet()) return;
      const positioner = this.host.querySelector<HTMLElement>(".hkui-time-picker-positioner");
      const popup = this.host.querySelector<HTMLElement>(".hkui-time-picker-popup");
      if (!positioner || !popup) return;
      onCleanup(attachPopupSheetGestures(positioner, popup, () => this.close(true)));
    });

    effect(() => {
      if (this.open() && (this.disabled() || this.inline())) untracked(() => this.close(false));
    });
    afterEveryRender(() => {
      if (!this.pendingFocus || (!this.inline() && !this.api()?.open)) return;
      this.pendingFocus = false;
      const panel = this.host.querySelector<HTMLElement>(".hkui-time-picker-panel");
      if (!panel) return;
      for (const list of panel.querySelectorAll<HTMLElement>(".hkui-time-picker-list")) {
        const active = list.querySelector<HTMLElement>(
          '.hkui-time-picker-option[aria-selected="true"]',
        );
        centerOption(list, active);
      }
      const firstColumn = this.hourCycle() === "12" ? "meridiem" : "hour";
      const firstList = panel.querySelector<HTMLElement>(
        `.hkui-time-picker-list[data-part="${firstColumn}"]`,
      );
      const firstTarget =
        firstList?.querySelector<HTMLElement>(
          '.hkui-time-picker-option[aria-selected="true"]:not([aria-disabled="true"])',
        ) ??
        firstList?.querySelector<HTMLElement>(
          '.hkui-time-picker-option:not([aria-disabled="true"])',
        );
      firstTarget?.focus({ preventScroll: !this.inline() });
    });
  }

  /** 팝업을 연다. 현재 선택된 열 항목으로 초점이 간다. */
  show() {
    if (this.disabled() || this.inline() || this.open()) return;
    this.pendingFocus = true;
    this.open.set(true);
  }

  /** 팝업을 닫는다. */
  hide() {
    this.close(false);
  }

  protected optionTabIndex(items: { disabled: boolean }[], index: number, selectedIndex: number) {
    if (this.disabled() || items[index].disabled) return -1;
    if (selectedIndex >= 0 && !items[selectedIndex].disabled) {
      return index === selectedIndex ? 0 : -1;
    }
    return index === items.findIndex((item) => !item.disabled) ? 0 : -1;
  }

  protected selectMeridiem(meridiem: Meridiem) {
    this.emit(
      resolveMeridiemChange(
        this.displayTime(),
        meridiem,
        this.minTime(),
        this.maxTime(),
        this.safeStep(),
      ),
    );
  }

  protected selectHour(hour24: number) {
    this.emit(
      resolveHourChange(
        this.displayTime(),
        hour24,
        this.minTime(),
        this.maxTime(),
        this.safeStep(),
      ),
    );
  }

  protected selectMinute(minute: number) {
    this.emit(clampTime({ hour: this.displayTime().hour, minute }, this.minTime(), this.maxTime()));
  }

  protected confirm() {
    if (!this.selected() && !sameTime(this.selected(), this.displayTime())) {
      this.emit(this.displayTime());
    }
    if (!this.inline()) this.close(true);
  }

  protected onTriggerKeydown(event: KeyboardEvent) {
    if (event.key !== "ArrowDown") return;
    event.preventDefault();
    this.show();
  }

  protected onPopupKeydown(event: KeyboardEvent) {
    if (event.key === "Escape" && event.defaultPrevented) event.stopPropagation();
  }

  protected onOptionKeydown(event: KeyboardEvent, column: TimeColumn, index: number) {
    const items =
      column === "meridiem"
        ? this.meridiemItems()
        : column === "hour"
          ? this.hourItems()
          : this.minuteItems();

    const findEnabled = (start: number, delta: 1 | -1) => {
      for (let i = start; i >= 0 && i < items.length; i += delta) {
        if (!items[i].disabled) return i;
      }
      return -1;
    };

    const selectCurrent = () => {
      if (items[index].disabled) return;
      if (column === "meridiem") this.selectMeridiem(this.meridiemItems()[index].value);
      else if (column === "hour") this.selectHour(this.hourItems()[index].hour24);
      else this.selectMinute(this.minuteItems()[index].value);
    };

    switch (event.key) {
      case "ArrowDown": {
        event.preventDefault();
        const next = findEnabled(index + 1, 1);
        if (next >= 0) this.focusOption(column, next);
        return;
      }
      case "ArrowUp": {
        event.preventDefault();
        const prev = findEnabled(index - 1, -1);
        if (prev >= 0) this.focusOption(column, prev);
        return;
      }
      case "Home": {
        event.preventDefault();
        const first = findEnabled(0, 1);
        if (first >= 0) this.focusOption(column, first);
        return;
      }
      case "End": {
        event.preventDefault();
        const last = findEnabled(items.length - 1, -1);
        if (last >= 0) this.focusOption(column, last);
        return;
      }
      case "ArrowRight": {
        event.preventDefault();
        const cols = this.columns();
        const nextCol = cols[cols.indexOf(column) + 1];
        if (nextCol) this.focusColumnSelected(nextCol);
        return;
      }
      case "ArrowLeft": {
        event.preventDefault();
        const cols = this.columns();
        const prevCol = cols[cols.indexOf(column) - 1];
        if (prevCol) this.focusColumnSelected(prevCol);
        return;
      }
      case " ": {
        event.preventDefault();
        selectCurrent();
        return;
      }
      case "Enter": {
        event.preventDefault();
        selectCurrent();
        if (!this.inline()) this.confirm();
        return;
      }
      default:
        return;
    }
  }

  private focusOption(column: TimeColumn, optionIndex: number) {
    const list = this.host.querySelector<HTMLElement>(
      `.hkui-time-picker-list[data-part="${column}"]`,
    );
    const target = list?.querySelectorAll<HTMLElement>(".hkui-time-picker-option")[optionIndex];
    if (!target) return;
    target.focus({ preventScroll: true });
    centerOption(list, target);
  }

  private focusColumnSelected(column: TimeColumn) {
    const list = this.host.querySelector<HTMLElement>(
      `.hkui-time-picker-list[data-part="${column}"]`,
    );
    if (!list) return;
    const options = [...list.querySelectorAll<HTMLElement>(".hkui-time-picker-option")];
    const selectedEl =
      options.find(
        (el) =>
          el.getAttribute("aria-selected") === "true" &&
          el.getAttribute("aria-disabled") !== "true",
      ) ?? options.find((el) => el.getAttribute("aria-disabled") !== "true");
    if (!selectedEl) return;
    selectedEl.focus({ preventScroll: true });
    centerOption(list, selectedEl);
  }

  private emit(next: ClockTime) {
    if (this.disabled() || isTimeOutOfRange(next, this.minTime(), this.maxTime())) return;
    const iso = toTimeIso(next);
    if (iso !== this.value()) this.value.set(iso);
  }

  private close(returnFocus: boolean) {
    if (!this.open()) return;
    this.returnFocus = returnFocus;
    this.open.set(false);
  }
}
