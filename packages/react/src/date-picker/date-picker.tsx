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
import { normalizeProps, useMachine } from "@zag-js/react";
import {
  useEffect,
  useId,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactNode,
  type RefObject,
} from "react";
import { useFieldControl } from "../field/field.js";
import { useIconSvg } from "../shared/icons.js";

type DatePickerContract = Contract["datePicker"];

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
  /** 여는 칸 없이 달력을 바로 그린다 */
  inline?: boolean;
  /** 비활성 */
  disabled?: boolean;
  /** 오류 상태(aria-invalid). 무엇이 틀렸는지는 글로 함께 알린다 */
  invalid?: boolean;
  /** 필수 입력 표시(data-required). 폼 필드의 * 표시와 맞추고, 값 확인은 쓰는 쪽 폼 검증이 맡는다 */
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
  month: CalendarDate;
  focused: CalendarDate;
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
}

/** 달력 한 장. 팝업과 인라인이 함께 쓴다. */
function Calendar({
  baseId,
  month,
  focused,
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
}: CalendarProps) {
  const format = formatter(locale);
  const now = today();
  const titleId = `${baseId}title`;
  // 범위 밖의 달로는 넘어가지 않는다.
  const atMin = Boolean(min && compareMonth(addMonths(month, -1), min) < 0);
  const atMax = Boolean(max && compareMonth(addMonths(month, 1), max) > 0);
  const previousIcon = useIconSvg("chevron-left");
  const nextIcon = useIconSvg("chevron-right");

  const onKeyDown = (event: KeyboardEvent<HTMLTableElement>) => {
    const next = moveByKey(focused, event, weekStart);
    if (!next) return;
    event.preventDefault();
    onMove(clamp(next, min, max), true);
  };

  return (
    <div
      ref={calendarRef}
      className="hkui-date-picker-calendar"
      role={label ? "group" : undefined}
      aria-label={label}
    >
      <div className="hkui-date-picker-header">
        <button
          type="button"
          className="hkui-date-picker-nav"
          data-direction="prev"
          aria-label="이전 달"
          disabled={disabled || atMin}
          onClick={() => onMonth(-1)}
          dangerouslySetInnerHTML={{ __html: previousIcon }}
        />
        <div id={titleId} className="hkui-date-picker-title" aria-live="polite">
          {format.title(month)}
        </div>
        <button
          type="button"
          className="hkui-date-picker-nav"
          data-direction="next"
          aria-label="다음 달"
          disabled={disabled || atMax}
          onClick={() => onMonth(1)}
          dangerouslySetInnerHTML={{ __html: nextIcon }}
        />
      </div>
      <table
        className="hkui-date-picker-grid"
        role="grid"
        aria-labelledby={titleId}
        onKeyDown={onKeyDown}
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
  inline = false,
  disabled,
  invalid,
  required,
  name,
  id,
  icon,
  className,
}: DatePickerProps) {
  const baseId = useId();
  const field = useFieldControl({ id, required, disabled }, invalid);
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
  const [open, setOpen] = useState(false);

  const rootRef = useRef<HTMLDivElement>(null);
  const calendarRef = useRef<HTMLDivElement>(null);
  const pendingFocus = useRef(false);
  /** 닫을 때 여는 칸으로 초점을 돌릴지. 팝업 안에 초점이 있었을 때만 돌린다. */
  const returnFocus = useRef(false);

  // 바깥에서 값을 바꾸면 닫혀 있는 동안 그 달을 보인다. 그리는 도중에 맞춰 한 번 더 그리지 않게 한다.
  const [seen, setSeen] = useState(current);
  if (seen !== current) {
    setSeen(current);
    if (!open && selected) {
      setMonth(firstOfMonth(selected));
      setFocused(selected);
    }
  }

  /** 팝업을 연다. 고른 날짜(없으면 오늘)가 든 달을 보이고, 팝업이 보이면 그 날짜에 초점을 옮긴다. */
  const show = () => {
    if (isDisabled || inline || open) return;
    const target = clamp(selected ?? today(), range.min, range.max);
    setMonth(firstOfMonth(target));
    setFocused(target);
    pendingFocus.current = true;
    setOpen(true);
  };

  /** 팝업을 닫는다. 초점을 되돌리는 일은 Zag가 닫은 뒤에 한다(finalFocusEl). */
  const close = (restore: boolean) => {
    if (!open) return;
    returnFocus.current = restore;
    setOpen(false);
  };

  // 팝업의 열고 닫기·위치 계산·바깥 누르기와 Esc로 닫기·초점 되돌리기는 Zag.js 팝오버 기계가 맡는다.
  // 열림은 open 상태가 정하고(제어 모드), 기계가 열거나 닫으려 하면 onOpenChange로 open을 바꾼다.
  const service = useMachine(machine, {
    ...DATE_PICKER_POPOVER_DEFAULTS,
    id: baseId,
    ids: {
      trigger: field.id ?? `${baseId}trigger`,
      content: `${baseId}popup`,
      positioner: `${baseId}positioner`,
    },
    open: open && !inline,
    onOpenChange: ({ open: next }) => {
      if (next) show();
      else close(Boolean(rootRef.current?.contains(document.activeElement)));
    },
    // 팝업 안에 초점이 없었으면(바깥을 눌러 닫음) 지금 초점을 그대로 둔다.
    finalFocusEl: () =>
      returnFocus.current
        ? (rootRef.current?.querySelector<HTMLElement>(".hkui-date-picker-trigger") ?? null)
        : (document.activeElement as HTMLElement | null),
  });
  const api = connect(service, normalizeProps);

  // 팝업이 실제로 보인 뒤(인라인이면 그린 뒤)에 날짜 칸으로 초점을 옮긴다. 숨은 요소는 초점을 받지 못한다.
  // 팝업은 화면에 고정해 띄우고 위치는 Floating UI가 잡으므로, 자리 잡기 전 위치로 페이지가 스크롤되지 않게 막는다.
  useEffect(() => {
    if (!pendingFocus.current || (!inline && !api.open)) return;
    pendingFocus.current = false;
    calendarRef.current
      ?.querySelector<HTMLButtonElement>(`.hkui-date-picker-day[data-date="${toIso(focused)}"]`)
      ?.focus({ preventScroll: !inline });
  });

  const move = (date: CalendarDate, focus: boolean) => {
    setFocused(date);
    if (!sameMonth(date, month)) setMonth(firstOfMonth(date));
    if (focus) pendingFocus.current = true;
  };

  const moveMonth = (step: number) => {
    const next = addMonths(month, step);
    setMonth(next);
    setFocused(focusIn(next));
  };

  const choose = (date: CalendarDate) => {
    if (isDisabled || isOutOfRange(date, range.min, range.max)) return;
    const iso = toIso(date);
    move(date, inline && !sameMonth(date, month));
    if (iso !== current) {
      if (value === undefined) setInner(iso);
      onValueChange?.(iso);
    }
    if (!inline) close(true);
  };

  const calendar = (
    <Calendar
      baseId={baseId}
      month={month}
      focused={focused}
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
      >
        {calendar}
        {hidden}
      </div>
    );
  }

  const format = formatter(locale);
  const text = selected ? format.value(selected) : placeholder;
  const valueId = `${baseId}value`;
  // 바깥 라벨(폼 필드 등)이 이름이 되면 고른 날짜는 설명으로 함께 읽힌다.
  const describedBy = label
    ? field["aria-describedby"]
    : [valueId, field["aria-describedby"]].filter(Boolean).join(" ");
  const triggerProps = api.getTriggerProps();

  return (
    <div
      ref={rootRef}
      className={rootClass}
      data-variant={variant}
      data-size={size}
      data-depth={depth}
      data-required={field.required ? "" : undefined}
    >
      <button
        {...triggerProps}
        className="hkui-date-picker-trigger"
        disabled={isDisabled}
        aria-label={label ? `${label}, ${text}` : undefined}
        aria-describedby={describedBy}
        aria-invalid={field["aria-invalid"]}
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
      {/* 팝업을 뿌리 요소 안에 두어 부분 영역 테마와 재질을 그대로 물려받게 한다. */}
      <div {...api.getPositionerProps()} className="hkui-date-picker-positioner">
        <div
          {...api.getContentProps()}
          className="hkui-date-picker-popup"
          // 팝업 이름은 aria-label로 준다. Zag의 제목·설명 연결은 쓰지 않는다.
          aria-label={label ? `${label} 선택` : "날짜 선택"}
          aria-labelledby={undefined}
          aria-describedby={undefined}
          data-material={material}
          onKeyDown={(event) => {
            // Zag가 Esc로 팝업을 닫았으면, 그 Esc가 감싼 대화상자·바텀 시트까지 닫지 않게 막는다.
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
