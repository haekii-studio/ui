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
import { normalizeProps, useMachine } from "@zag-js/react";
import {
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type KeyboardEvent,
  type ReactNode,
  type RefObject,
} from "react";
import { useFieldControl } from "../field/field.js";
import { useIconSvg } from "../shared/icons.js";

type DatePickerContract = Contract["datePicker"];

/** 1차원 배열을 3개씩 끊어 4행×3열 행 배열로 만든다. */
function chunk3<T>(items: T[]): T[][] {
  return Array.from({ length: Math.ceil(items.length / 3) }, (_, row) =>
    items.slice(row * 3, row * 3 + 3),
  );
}

/** 날짜 선택기 속성. 이 인터페이스에 직접 적은 속성이 문서 속성 표가 된다. */
export interface DatePickerProps {
  /** 고른 날짜(YYYY-MM-DD). 주면 바깥에서 다루고(제어), 없으면 컴포넌트가 기억한다 */
  value?: string | null;
  /** 처음 고른 날짜(YYYY-MM-DD) */
  defaultValue?: string | null;
  /** 고른 날짜가 바뀔 때. YYYY-MM-DD를 받는다 */
  onValueChange?: (value: string) => void;
  /** 고를 수 있는 가장 이른 날짜(YYYY-MM-DD) */
  min?: string;
  /** 고를 수 있는 가장 늦은 날짜(YYYY-MM-DD) */
  max?: string;
  /**
   * 날짜를 보이는 로캘
   * @default "ko-KR"
   */
  locale?: string;
  /**
   * 주의 시작 요일. 0(일요일)~6(토요일)
   * @default 0
   */
  weekStartsOn?: number;
  /**
   * 고른 날짜가 없을 때 보일 플레이스홀더
   * @default "날짜 선택"
   */
  placeholder?: string;
  /** 무엇을 고르는지 알리는 이름(aria-label). 폼 필드(Field) 안에서는 필드 라벨이 이름이 된다 */
  label?: string;
  /**
   * 여는 칸의 스타일
   * @default "outlined"
   */
  variant?: DatePickerContract["variant"];
  /**
   * 여는 칸의 크기
   * @default "m"
   */
  size?: DatePickerContract["size"];
  /** 달력 팝업 면의 재질. 생략하면 테마 재질을 따른다 */
  material?: DatePickerContract["material"];
  /** 면의 입체감. 생략하면 테마 입체감을 따른다 */
  depth?: DatePickerContract["depth"];
  /**
   * 표시 방식. auto는 좁은 화면(<= 767px)에서 하단 시트로 바뀐다
   * @default "auto"
   */
  presentation?: DatePickerContract["presentation"];
  /** 여는 칸 없이 달력을 바로 그린다 */
  inline?: boolean;
  /** 비활성 */
  disabled?: boolean;
  /** 오류 상태(aria-invalid). 무엇이 틀렸는지는 글로 함께 알린다 */
  invalid?: boolean;
  /** 경고 상태(data-warning). 오류 상태가 아닐 때 표시한다 */
  warning?: boolean;
  /** 성공 상태(data-valid). 오류·경고 상태가 아닐 때 표시한다 */
  valid?: boolean;
  /** 필수 입력 표시(data-required). 폼 필드의 * 표시와 숨김 텍스트로 알린다 */
  required?: boolean;
  /** 폼으로 제출할 때의 이름 */
  name?: string;
  /** 여는 칸의 id. 폼 필드 안에서는 필드가 준다 */
  id?: string;
  /** 여는 칸 끝의 달력 아이콘을 바꾼다. 생략하면 기본 아이콘(전역 교체는 configureIcons)을 쓴다 */
  icon?: ReactNode;
  /** 바깥에서 더할 클래스 */
  className?: string;
}

/** 여는 칸 끝의 달력 아이콘. 꾸밈이라 aria-hidden으로 두고, 주지 않으면 기본 아이콘을 쓴다. */
function CalendarIcon({ icon }: { icon: ReactNode }) {
  const markup = useIconSvg(icon === undefined ? "calendar" : undefined);
  if (icon !== undefined)
    return (
      <span className="hkui-date-picker-icon" aria-hidden="true">
        {icon}
      </span>
    );
  return (
    <span
      className="hkui-date-picker-icon"
      aria-hidden="true"
      dangerouslySetInnerHTML={{ __html: markup }}
    />
  );
}

interface CalendarProps {
  baseId: string;
  view: CalendarView;
  month: CalendarDate;
  focused: CalendarDate;
  focusedYear: number;
  selected: CalendarDate | undefined;
  min: CalendarDate | undefined;
  max: CalendarDate | undefined;
  locale: string;
  weekStart: number;
  disabled: boolean;
  label: string | undefined;
  calendarRef: RefObject<HTMLDivElement | null>;
  onMove: (date: CalendarDate, focus: boolean) => void;
  onMonth: (step: number) => void;
  onChoose: (date: CalendarDate) => void;
  onCycleView: () => void;
  onStepBackView: () => void;
  onChooseMonth: (monthNumber: number) => void;
  onMoveMonthGrid: (nextMonth: CalendarDate) => void;
  onChooseYear: (year: number) => void;
  onMoveYearGrid: (nextYear: number) => void;
  onShiftYearBlock: (step: number) => void;
}

/** 달력 한 장. 날짜·월·연도 보기를 전환하며 팝업과 인라인이 함께 쓴다. */
function Calendar({
  baseId,
  view,
  month,
  focused,
  focusedYear,
  selected,
  min,
  max,
  locale,
  weekStart,
  disabled,
  label,
  calendarRef,
  onMove,
  onMonth,
  onChoose,
  onCycleView,
  onStepBackView,
  onChooseMonth,
  onMoveMonthGrid,
  onChooseYear,
  onMoveYearGrid,
  onShiftYearBlock,
}: CalendarProps) {
  const format = formatter(locale);
  const now = today();
  const titleId = `${baseId}title`;
  const blockStart = yearRangeStart(focusedYear);

  const atMin =
    view === "day"
      ? Boolean(min && compareMonth(addMonths(month, -1), min) < 0)
      : view === "month"
        ? isYearOutOfRange(month.year - 1, min, max)
        : isYearRangeOutOfRange(blockStart - YEAR_GRID_SIZE, min, max);

  const atMax =
    view === "day"
      ? Boolean(max && compareMonth(addMonths(month, 1), max) > 0)
      : view === "month"
        ? isYearOutOfRange(month.year + 1, min, max)
        : isYearRangeOutOfRange(blockStart + YEAR_GRID_SIZE, min, max);

  const prevLabel = view === "day" ? "이전 달" : view === "month" ? "이전 해" : "이전 12년";
  const nextLabel = view === "day" ? "다음 달" : view === "month" ? "다음 해" : "다음 12년";
  const heading =
    view === "day"
      ? format.title(month)
      : view === "month"
        ? format.year(month.year)
        : format.yearRange(blockStart);
  const titleAriaLabel =
    view === "day"
      ? `${heading}, 월 선택`
      : view === "month"
        ? `${heading}, 연도 선택`
        : `${heading}, 달력으로 돌아가기`;

  const previousIcon = useIconSvg("chevron-left");
  const nextIcon = useIconSvg("chevron-right");
  const caretIcon = useIconSvg("chevron-down");

  const onPrev = () => {
    if (view === "day") onMonth(-1);
    else if (view === "month") onMonth(-12);
    else onShiftYearBlock(-YEAR_GRID_SIZE);
  };

  const onNext = () => {
    if (view === "day") onMonth(1);
    else if (view === "month") onMonth(12);
    else onShiftYearBlock(YEAR_GRID_SIZE);
  };

  const onDayKeyDown = (event: KeyboardEvent<HTMLTableElement>) => {
    const next = moveByKey(focused, event, weekStart);
    if (!next) return;
    event.preventDefault();
    onMove(clamp(next, min, max), true);
  };

  const onMonthKeyDown = (event: KeyboardEvent<HTMLTableElement>) => {
    const next = moveMonthByKey(month, event.key);
    if (!next) return;
    event.preventDefault();
    const clamped = clamp(
      next,
      min ? firstOfMonth(min) : undefined,
      max ? firstOfMonth(max) : undefined,
    );
    onMoveMonthGrid(firstOfMonth(clamped));
  };

  const onYearKeyDown = (event: KeyboardEvent<HTMLTableElement>) => {
    const next = moveYearByKey(focusedYear, event.key);
    if (next === undefined) return;
    event.preventDefault();
    const minYear = min?.year;
    const maxYear = max?.year;
    const clamped =
      minYear !== undefined && next < minYear
        ? minYear
        : maxYear !== undefined && next > maxYear
          ? maxYear
          : next;
    onMoveYearGrid(clamped);
  };

  const monthRows = chunk3(format.months());
  const yearRows = chunk3(yearsInBlock(blockStart));

  const monthTabTarget = !isMonthOutOfRange(month.year, month.month, min, max)
    ? month.month
    : format.months().find((item) => !isMonthOutOfRange(month.year, item.month, min, max))?.month;

  const yearTabTarget = !isYearOutOfRange(focusedYear, min, max)
    ? focusedYear
    : yearsInBlock(blockStart).find((y) => !isYearOutOfRange(y, min, max));

  return (
    <div
      ref={calendarRef}
      className="hkui-date-picker-calendar"
      role={label ? "group" : undefined}
      aria-label={label}
      onKeyDown={(event) => {
        if (event.key === "Escape" && view !== "day") {
          event.preventDefault();
          event.stopPropagation();
          onStepBackView();
        }
      }}
    >
      <div className="hkui-date-picker-header">
        <button
          type="button"
          className="hkui-date-picker-nav"
          data-direction="prev"
          aria-label={prevLabel}
          disabled={disabled || atMin}
          onClick={onPrev}
          dangerouslySetInnerHTML={{ __html: previousIcon }}
        />
        <button
          type="button"
          className="hkui-date-picker-title"
          data-view={view}
          disabled={disabled}
          aria-label={titleAriaLabel}
          onClick={onCycleView}
        >
          <span id={titleId} aria-live="polite">
            {heading}
          </span>
          <span
            className="hkui-date-picker-title-icon"
            aria-hidden="true"
            dangerouslySetInnerHTML={{ __html: caretIcon }}
          />
        </button>
        <button
          type="button"
          className="hkui-date-picker-nav"
          data-direction="next"
          aria-label={nextLabel}
          disabled={disabled || atMax}
          onClick={onNext}
          dangerouslySetInnerHTML={{ __html: nextIcon }}
        />
      </div>

      {view === "day" && (
        <table
          className="hkui-date-picker-grid"
          role="grid"
          aria-labelledby={titleId}
          onKeyDown={onDayKeyDown}
        >
          <thead>
            <tr>
              {format.weekdays(weekStart).map((day) => (
                <th key={day.long} scope="col" abbr={day.long}>
                  {day.short}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {monthWeeks(month, weekStart).map((week) => (
              <tr key={week[0].iso}>
                {week.map(({ date, iso, outside }) => (
                  <td key={iso} aria-selected={sameDay(date, selected) ? true : undefined}>
                    <button
                      type="button"
                      className="hkui-date-picker-day"
                      tabIndex={sameDay(date, focused) && !disabled ? 0 : -1}
                      data-date={iso}
                      data-outside={outside ? "" : undefined}
                      aria-current={sameDay(date, now) ? "date" : undefined}
                      disabled={disabled || isOutOfRange(date, min, max)}
                      onClick={() => onChoose(date)}
                    >
                      <span aria-hidden="true">{date.day}</span>
                      <span className="hkui-date-picker-day-label">{format.full(date)}</span>
                    </button>
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      )}

      {view === "month" && (
        <table
          className="hkui-date-picker-period-grid"
          role="grid"
          aria-labelledby={titleId}
          onKeyDown={onMonthKeyDown}
        >
          <tbody>
            {monthRows.map((row) => (
              <tr key={row[0].month}>
                {row.map((item) => {
                  const isBlocked = disabled || isMonthOutOfRange(month.year, item.month, min, max);
                  const isSelected = Boolean(
                    selected && selected.year === month.year && selected.month === item.month,
                  );
                  const isCurrent = now.year === month.year && now.month === item.month;
                  return (
                    <td key={item.month} aria-selected={isSelected ? true : undefined}>
                      <button
                        type="button"
                        className="hkui-date-picker-period"
                        data-month={item.month}
                        tabIndex={item.month === monthTabTarget && !isBlocked ? 0 : -1}
                        aria-label={item.long}
                        aria-current={isCurrent ? "true" : undefined}
                        disabled={isBlocked}
                        onClick={() => onChooseMonth(item.month)}
                      >
                        {item.short}
                      </button>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      )}

      {view === "year" && (
        <table
          className="hkui-date-picker-period-grid"
          role="grid"
          aria-labelledby={titleId}
          onKeyDown={onYearKeyDown}
        >
          <tbody>
            {yearRows.map((row) => (
              <tr key={row[0]}>
                {row.map((y) => {
                  const isBlocked = disabled || isYearOutOfRange(y, min, max);
                  const isSelected = Boolean(selected && selected.year === y);
                  const isCurrent = now.year === y;
                  return (
                    <td key={y} aria-selected={isSelected ? true : undefined}>
                      <button
                        type="button"
                        className="hkui-date-picker-period"
                        data-year={y}
                        tabIndex={y === yearTabTarget && !isBlocked ? 0 : -1}
                        aria-current={isCurrent ? "true" : undefined}
                        disabled={isBlocked}
                        onClick={() => onChooseYear(y)}
                      >
                        {y}
                      </button>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}

/**
 * 날짜 선택기. 디자인 시스템 마크업(.hkui-date-picker)을 그리고, 달력 팝업의 열고 닫기·위치·바깥 누르기·Esc·초점
 * 되돌리기는 `@haekii-studio/ui`의 Zag.js 팝오버 기계가 맡는다. 날짜 계산과 표시는 `@haekii-studio/ui/core/date`(표준 Date와 Intl)가 맡는다.
 * inline을 주면 여는 칸 없이 달력을 바로 그린다. 폼 필드(Field) 안에 두면 라벨·도움말·오류·비활성이 저절로 이어진다.
 */
export function DatePicker({
  value,
  defaultValue = null,
  onValueChange,
  min,
  max,
  locale = "ko-KR",
  weekStartsOn = 0,
  placeholder = "날짜 선택",
  label,
  variant,
  size,
  material,
  depth,
  presentation,
  inline = false,
  disabled,
  invalid,
  warning,
  valid,
  required,
  name,
  id,
  icon,
  className,
}: DatePickerProps) {
  const baseId = useId();
  const field = useFieldControl({ id, required, disabled }, invalid, {
    warning,
    valid,
    buttonTrigger: !inline,
  });
  const isDisabled = Boolean(field.disabled);
  const [inner, setInner] = useState<string | null>(defaultValue);
  const current = value !== undefined ? value : inner;
  const selected = parseIso(current);
  const range = { min: parseIso(min), max: parseIso(max) };
  const weekStart = normalizeWeekStart(weekStartsOn);

  /** 달 안에서 Tab으로 닿을 날짜. 고른 날짜, 오늘, 그 달 1일 순으로 그 달에 있는 것을 고른다. */
  const focusIn = (month: CalendarDate, preferred?: CalendarDate) => {
    const candidate = [preferred, selected, today()].find((date) => date && sameMonth(date, month));
    return clamp(candidate ?? month, range.min, range.max);
  };
  const start = clamp(selected ?? today(), range.min, range.max);
  const [month, setMonth] = useState(() => firstOfMonth(start));
  const [focused, setFocused] = useState(start);
  const [focusedYear, setFocusedYear] = useState(start.year);
  const [view, setView] = useState<CalendarView>("day");
  const [open, setOpen] = useState(false);

  const rootRef = useRef<HTMLDivElement>(null);
  const calendarRef = useRef<HTMLDivElement>(null);
  const positionerRef = useRef<HTMLDivElement>(null);
  const popupRef = useRef<HTMLDivElement>(null);
  const pendingFocus = useRef(false);
  /** 닫을 때 여는 칸으로 초점을 돌릴지. 팝업 안에 초점이 있었을 때만 돌린다. */
  const returnFocus = useRef(false);
  const narrow = useSyncExternalStore(subscribeNarrowViewport, isNarrowViewport, () => false);
  const isSheet = !inline && resolvePresentation(presentation, narrow) === "sheet";

  // 바깥에서 값을 바꾸면 닫혀 있는 동안 그 달을 보인다.
  const [seen, setSeen] = useState(current);
  if (seen !== current) {
    setSeen(current);
    if (!open && selected) {
      setMonth(firstOfMonth(selected));
      setFocused(selected);
      setFocusedYear(selected.year);
    }
  }

  /** 팝업을 연다. 고른 날짜(없으면 오늘)가 든 달을 보이고, 팝업이 보이면 그 날짜에 초점을 옮긴다. */
  const show = () => {
    if (isDisabled || inline || open) return;
    const target = clamp(selected ?? today(), range.min, range.max);
    setView("day");
    setMonth(firstOfMonth(target));
    setFocused(target);
    setFocusedYear(target.year);
    pendingFocus.current = true;
    setOpen(true);
  };

  /** 팝업을 닫는다. 초점을 되돌리는 일은 Zag가 닫은 뒤에 한다(finalFocusEl). */
  const close = (restore: boolean) => {
    if (!open) return;
    returnFocus.current = restore;
    setView("day");
    setOpen(false);
  };

  const service = useMachine(machine, {
    ...DATE_PICKER_POPOVER_DEFAULTS,
    positioning: isSheet
      ? { ...DATE_PICKER_POPOVER_DEFAULTS.positioning, applyStyles: false, listeners: false }
      : DATE_PICKER_POPOVER_DEFAULTS.positioning,
    id: baseId,
    ids: {
      trigger: field.id ?? `${baseId}trigger`,
      content: `${baseId}popup`,
      positioner: `${baseId}positioner`,
    },
    closeOnEscape: view === "day",
    open: open && !inline,
    onOpenChange: ({ open: next }) => {
      if (next) show();
      else close(Boolean(rootRef.current?.contains(document.activeElement)));
    },
    finalFocusEl: () =>
      returnFocus.current
        ? (rootRef.current?.querySelector<HTMLElement>(".hkui-date-picker-trigger") ?? null)
        : (document.activeElement as HTMLElement | null),
  });
  const api = connect(service, normalizeProps);

  useLayoutEffect(() => {
    const el = positionerRef.current;
    syncManualPopover(el, !inline && !isSheet && api.open);
    return () => syncManualPopover(el, false);
  }, [inline, isSheet, api.open]);

  useEffect(() => {
    if (!api.open || !isSheet) return;
    const positioner = positionerRef.current;
    const popup = popupRef.current;
    if (!positioner || !popup) return;
    return attachPopupSheetGestures(positioner, popup, () => {
      returnFocus.current = true;
      setView("day");
      setOpen(false);
    });
  }, [api.open, isSheet]);

  useEffect(() => {
    if (!pendingFocus.current || (!inline && !api.open)) return;
    pendingFocus.current = false;
    const root = calendarRef.current;
    if (!root) return;
    if (view === "day") {
      root
        .querySelector<HTMLButtonElement>(`.hkui-date-picker-day[data-date="${toIso(focused)}"]`)
        ?.focus({ preventScroll: !inline });
      return;
    }
    if (view === "month") {
      const target =
        root.querySelector<HTMLButtonElement>(
          `.hkui-date-picker-period[data-month="${month.month}"]:not(:disabled)`,
        ) ?? root.querySelector<HTMLButtonElement>(".hkui-date-picker-period:not(:disabled)");
      target?.focus({ preventScroll: !inline });
      return;
    }
    const target =
      root.querySelector<HTMLButtonElement>(
        `.hkui-date-picker-period[data-year="${focusedYear}"]:not(:disabled)`,
      ) ?? root.querySelector<HTMLButtonElement>(".hkui-date-picker-period:not(:disabled)");
    target?.focus({ preventScroll: !inline });
  });

  const move = (date: CalendarDate, focus: boolean) => {
    setFocused(date);
    if (!sameMonth(date, month)) setMonth(firstOfMonth(date));
    if (focus) pendingFocus.current = true;
  };

  const moveMonth = (step: number) => {
    const next = clamp(
      addMonths(month, step),
      range.min ? firstOfMonth(range.min) : undefined,
      range.max ? firstOfMonth(range.max) : undefined,
    );
    const nextFirst = firstOfMonth(next);
    setMonth(nextFirst);
    setFocused(focusIn(nextFirst));
    setFocusedYear(nextFirst.year);
  };

  const cycleView = () => {
    if (view === "day") {
      setView("month");
      pendingFocus.current = true;
    } else if (view === "month") {
      setFocusedYear(month.year);
      setView("year");
      pendingFocus.current = true;
    } else {
      setView("day");
      pendingFocus.current = true;
    }
  };

  const stepBackView = () => {
    if (view === "year") {
      setView("month");
      pendingFocus.current = true;
    } else if (view === "month") {
      setView("day");
      pendingFocus.current = true;
    }
  };

  const chooseMonth = (monthNumber: number) => {
    if (isDisabled || isMonthOutOfRange(month.year, monthNumber, range.min, range.max)) return;
    const next = firstOfMonth({ year: month.year, month: monthNumber, day: 1 });
    setMonth(next);
    setFocused(focusIn(next));
    setView("day");
    pendingFocus.current = true;
  };

  const moveMonthGrid = (nextMonth: CalendarDate) => {
    setMonth(nextMonth);
    setFocused(focusIn(nextMonth));
    setFocusedYear(nextMonth.year);
    pendingFocus.current = true;
  };

  const chooseYear = (year: number) => {
    if (isDisabled || isYearOutOfRange(year, range.min, range.max)) return;
    let nextMonthNumber = month.month;
    if (range.min && year === range.min.year && nextMonthNumber < range.min.month) {
      nextMonthNumber = range.min.month;
    }
    if (range.max && year === range.max.year && nextMonthNumber > range.max.month) {
      nextMonthNumber = range.max.month;
    }
    const next = firstOfMonth({ year, month: nextMonthNumber, day: 1 });
    setMonth(next);
    setFocused(focusIn(next));
    setFocusedYear(year);
    setView("month");
    pendingFocus.current = true;
  };

  const moveYearGrid = (nextYear: number) => {
    setFocusedYear(nextYear);
    pendingFocus.current = true;
  };

  const shiftYearBlock = (step: number) => {
    setFocusedYear((prev) => prev + step);
  };

  const choose = (date: CalendarDate) => {
    if (isDisabled || isOutOfRange(date, range.min, range.max)) return;
    move(date, inline && !sameMonth(date, month));
    if (toIso(date) !== current) {
      const iso = toIso(date);
      if (value === undefined) setInner(iso);
      onValueChange?.(iso);
    }
    if (!inline) close(true);
  };

  const calendar = (
    <Calendar
      baseId={baseId}
      view={view}
      month={month}
      focused={focused}
      focusedYear={focusedYear}
      selected={selected}
      min={range.min}
      max={range.max}
      locale={locale}
      weekStart={weekStart}
      disabled={isDisabled}
      label={inline ? label : undefined}
      calendarRef={calendarRef}
      onMove={move}
      onMonth={moveMonth}
      onChoose={choose}
      onCycleView={cycleView}
      onStepBackView={stepBackView}
      onChooseMonth={chooseMonth}
      onMoveMonthGrid={moveMonthGrid}
      onChooseYear={chooseYear}
      onMoveYearGrid={moveYearGrid}
      onShiftYearBlock={shiftYearBlock}
    />
  );

  const rootClass = className ? `hkui-date-picker ${className}` : "hkui-date-picker";
  const hidden = name ? <input type="hidden" name={name} value={current ?? ""} /> : null;

  if (inline) {
    return (
      <div
        ref={rootRef}
        id={field.id}
        className={rootClass}
        data-variant={variant}
        data-size={size}
        data-depth={depth}
        data-inline=""
        data-required={field.required ? "" : undefined}
        data-invalid={field["aria-invalid"] ? "" : undefined}
        data-warning={field["data-warning"]}
        data-valid={field["data-valid"]}
      >
        {calendar}
        {hidden}
      </div>
    );
  }

  const format = formatter(locale);
  const text = selected ? format.value(selected) : placeholder;
  const valueId = `${baseId}value`;
  const describedBy = label
    ? field["aria-describedby"]
    : [valueId, field["aria-describedby"]].filter(Boolean).join(" ");
  const triggerProps = api.getTriggerProps();
  const positionerProps = applySheetPositionerProps(
    api.getPositionerProps() as Record<string, unknown>,
    isSheet,
    api.open,
    { lockScroll: true },
  );

  return (
    <div
      ref={rootRef}
      className={rootClass}
      data-variant={variant}
      data-size={size}
      data-depth={depth}
      data-required={field.required ? "" : undefined}
      data-invalid={field["aria-invalid"] ? "" : undefined}
      data-warning={field["data-warning"]}
      data-valid={field["data-valid"]}
    >
      <button
        {...triggerProps}
        className="hkui-date-picker-trigger"
        disabled={isDisabled}
        aria-label={label ? `${label}, ${text}` : undefined}
        aria-describedby={describedBy}
        aria-invalid={field["aria-invalid"]}
        data-warning={field["data-warning"]}
        data-valid={field["data-valid"]}
        onKeyDown={(event) => {
          triggerProps.onKeyDown?.(event);
          if (event.key !== "ArrowDown") return;
          event.preventDefault();
          show();
        }}
      >
        <span
          id={valueId}
          className="hkui-date-picker-value"
          data-placeholder={selected ? undefined : ""}
        >
          {text}
        </span>
        <CalendarIcon icon={icon} />
      </button>
      {hidden}
      <div
        {...positionerProps}
        ref={positionerRef}
        popover={isSheet ? undefined : "manual"}
        className="hkui-date-picker-positioner"
      >
        <div
          {...api.getContentProps()}
          ref={popupRef}
          className="hkui-date-picker-popup"
          aria-label={label ? `${label} 선택` : "날짜 선택"}
          aria-labelledby={undefined}
          aria-describedby={undefined}
          data-material={material}
          onKeyDown={(event) => {
            if (event.key === "Escape" && event.nativeEvent.defaultPrevented)
              event.stopPropagation();
          }}
        >
          {open && calendar}
        </div>
      </div>
    </div>
  );
}
