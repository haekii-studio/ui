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

type TimePickerContract = Contract["timePicker"];
type TimeColumn = "meridiem" | "hour" | "minute";

const subscribeNarrow = (callback: () => void) => subscribeNarrowViewport(() => callback());

/** 시간 선택기 속성. 이 인터페이스에 직접 적은 속성이 문서 속성 표가 된다. */
export interface TimePickerProps {
  /** 고른 시각(HH:mm, 24시간제). 주면 바깥에서 다루고(제어), 없으면 컴포넌트가 기억한다 */
  value?: string | null;
  /** 처음 고른 시각(HH:mm, 24시간제) */
  defaultValue?: string | null;
  /** 고른 시각이 바뀔 때. HH:mm을 받는다 */
  onValueChange?: (value: string) => void;
  /** 고를 수 있는 가장 이른 시각(HH:mm) */
  min?: string;
  /** 고를 수 있는 가장 늦은 시각(HH:mm) */
  max?: string;
  /**
   * 분 선택 간격(1~30)
   * @default 1
   */
  step?: number;
  /**
   * 시간 표시 방식
   * @default "12"
   */
  hourCycle?: HourCycle;
  /**
   * 시각을 보이는 로캘
   * @default "ko-KR"
   */
  locale?: string;
  /**
   * 고른 시각이 없을 때 보일 플레이스홀더
   * @default "시간 선택"
   */
  placeholder?: string;
  /** 무엇을 고르는지 알리는 이름(aria-label). 폼 필드(Field) 안에서는 필드 라벨이 이름이 된다 */
  label?: string;
  /**
   * 여는 칸의 스타일
   * @default "outlined"
   */
  variant?: TimePickerContract["variant"];
  /**
   * 여는 칸의 크기
   * @default "m"
   */
  size?: TimePickerContract["size"];
  /** 시간 팝업 면의 재질. 생략하면 테마 재질을 따른다 */
  material?: TimePickerContract["material"];
  /** 면의 입체감. 생략하면 테마 입체감을 따른다 */
  depth?: TimePickerContract["depth"];
  /**
   * 표시 방식. auto는 좁은 화면(<= 767px)에서 하단 시트로 바뀐다
   * @default "auto"
   */
  presentation?: TimePickerContract["presentation"];
  /** 여는 칸 없이 시간 패널을 바로 그린다 */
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
  /** 여는 칸 끝의 시계 아이콘을 바꾼다. 생략하면 기본 아이콘(전역 교체는 configureIcons)을 쓴다 */
  icon?: ReactNode;
  /** 바깥에서 더할 클래스 */
  className?: string;
}

function ClockIcon({ icon }: { icon: ReactNode }) {
  const markup = useIconSvg(icon === undefined ? "clock" : undefined);
  if (icon !== undefined)
    return (
      <span className="hkui-time-picker-icon" aria-hidden="true">
        {icon}
      </span>
    );
  return (
    <span
      className="hkui-time-picker-icon"
      aria-hidden="true"
      dangerouslySetInnerHTML={{ __html: markup }}
    />
  );
}

/** 목록 안에서 선택한 항목이 보이도록 scrollTop만 맞춘다(페이지 스크롤 방지). */
function centerOption(list: HTMLElement | null, option: HTMLElement | null) {
  if (!list || !option || list.clientHeight === 0) return;
  const target = option.offsetTop - list.clientHeight / 2 + option.offsetHeight / 2;
  list.scrollTop = Math.max(0, target);
}

interface TimePanelProps {
  baseId: string;
  displayTime: ClockTime;
  selected: ClockTime | undefined;
  min: ClockTime | undefined;
  max: ClockTime | undefined;
  step: number;
  hourCycle: HourCycle;
  locale: string;
  disabled: boolean;
  inline: boolean;
  label: string | undefined;
  panelRef: RefObject<HTMLDivElement | null>;
  onSelectMeridiem: (meridiem: Meridiem) => void;
  onSelectHour: (hour24: number) => void;
  onSelectMinute: (minute: number) => void;
  onConfirm: () => void;
}

/** 시간 선택 열 패널. 팝업과 인라인이 함께 쓴다. */
function TimePanel({
  baseId,
  displayTime,
  selected,
  min,
  max,
  step,
  hourCycle,
  locale,
  disabled,
  inline,
  label,
  panelRef,
  onSelectMeridiem,
  onSelectHour,
  onSelectMinute,
  onConfirm,
}: TimePanelProps) {
  const format = timeFormatter(locale, hourCycle);
  const currentMeridiem = getMeridiem(displayTime.hour);
  const currentHourDisplay = hourCycle === "12" ? to12Hour(displayTime.hour) : displayTime.hour;
  const columns: TimeColumn[] =
    hourCycle === "12" ? ["meridiem", "hour", "minute"] : ["hour", "minute"];
  const hours = hourOptions(hourCycle);
  const minutes = minuteOptions(step);

  const meridiemItems: { value: Meridiem; label: string; disabled: boolean }[] = [
    {
      value: "am",
      label: format.meridiem("am"),
      disabled: disabled || isMeridiemDisabled("am", min, max, step),
    },
    {
      value: "pm",
      label: format.meridiem("pm"),
      disabled: disabled || isMeridiemDisabled("pm", min, max, step),
    },
  ];
  const hourItems = hours.map((h) => {
    const hour24 = hourCycle === "12" ? to24Hour(h, currentMeridiem) : h;
    return {
      value: h,
      hour24,
      label: format.hour(h),
      disabled: disabled || isHourDisabled(hour24, min, max, step),
    };
  });
  const minuteItems = minutes.map((m) => ({
    value: m,
    label: format.minute(m),
    disabled: disabled || isMinuteDisabled(displayTime.hour, m, min, max),
  }));

  const focusOption = (column: TimeColumn, optionIndex: number) => {
    const list = panelRef.current?.querySelector<HTMLElement>(
      `.hkui-time-picker-list[data-part="${column}"]`,
    );
    const target = list?.querySelectorAll<HTMLElement>(".hkui-time-picker-option")[optionIndex];
    if (!target) return;
    target.focus({ preventScroll: true });
    centerOption(list, target);
  };

  const focusColumnSelected = (column: TimeColumn) => {
    const list = panelRef.current?.querySelector<HTMLElement>(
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
  };

  const handleOptionKeyDown = (
    event: KeyboardEvent<HTMLDivElement>,
    column: TimeColumn,
    index: number,
    items: { disabled: boolean }[],
    onSelect: () => void,
  ) => {
    const findEnabled = (start: number, delta: 1 | -1) => {
      for (let i = start; i >= 0 && i < items.length; i += delta) {
        if (!items[i].disabled) return i;
      }
      return -1;
    };

    switch (event.key) {
      case "ArrowDown": {
        event.preventDefault();
        const next = findEnabled(index + 1, 1);
        if (next >= 0) focusOption(column, next);
        return;
      }
      case "ArrowUp": {
        event.preventDefault();
        const prev = findEnabled(index - 1, -1);
        if (prev >= 0) focusOption(column, prev);
        return;
      }
      case "Home": {
        event.preventDefault();
        const first = findEnabled(0, 1);
        if (first >= 0) focusOption(column, first);
        return;
      }
      case "End": {
        event.preventDefault();
        const last = findEnabled(items.length - 1, -1);
        if (last >= 0) focusOption(column, last);
        return;
      }
      case "ArrowRight": {
        event.preventDefault();
        const nextCol = columns[columns.indexOf(column) + 1];
        if (nextCol) focusColumnSelected(nextCol);
        return;
      }
      case "ArrowLeft": {
        event.preventDefault();
        const prevCol = columns[columns.indexOf(column) - 1];
        if (prevCol) focusColumnSelected(prevCol);
        return;
      }
      case " ": {
        event.preventDefault();
        if (!items[index].disabled) onSelect();
        return;
      }
      case "Enter": {
        event.preventDefault();
        if (!items[index].disabled) onSelect();
        if (!inline) onConfirm();
        return;
      }
      default:
        return;
    }
  };

  const meridiemLabelId = `${baseId}meridiem-label`;
  const hourLabelId = `${baseId}hour-label`;
  const minuteLabelId = `${baseId}minute-label`;

  const meridiemSelectedIdx = meridiemItems.findIndex((item) => item.value === currentMeridiem);
  const hourSelectedIdx = hourItems.findIndex((item) => item.value === currentHourDisplay);
  const minuteSelectedIdx = minuteItems.findIndex((item) => item.value === displayTime.minute);

  const optionTabIndex = (items: { disabled: boolean }[], index: number, selectedIndex: number) => {
    if (disabled || items[index].disabled) return -1;
    if (selectedIndex >= 0 && !items[selectedIndex].disabled) {
      return index === selectedIndex ? 0 : -1;
    }
    return index === items.findIndex((item) => !item.disabled) ? 0 : -1;
  };

  const confirmDisabled = disabled || isTimeOutOfRange(selected ?? displayTime, min, max);

  return (
    <div
      ref={panelRef}
      className="hkui-time-picker-panel"
      role={inline && label ? "group" : undefined}
      aria-label={inline ? label : undefined}
    >
      <div className="hkui-time-picker-columns">
        {hourCycle === "12" && (
          <div className="hkui-time-picker-column" data-part="meridiem">
            <span id={meridiemLabelId} className="hkui-time-picker-column-label">
              오전/오후
            </span>
            <div
              className="hkui-time-picker-list"
              data-part="meridiem"
              role="listbox"
              aria-labelledby={meridiemLabelId}
            >
              {meridiemItems.map((item, index) => {
                const isSelected = item.value === currentMeridiem;
                return (
                  <div
                    key={item.value}
                    role="option"
                    className="hkui-time-picker-option"
                    data-value={item.value}
                    tabIndex={optionTabIndex(meridiemItems, index, meridiemSelectedIdx)}
                    aria-selected={isSelected}
                    aria-disabled={item.disabled || undefined}
                    onClick={() => {
                      if (!item.disabled) onSelectMeridiem(item.value);
                    }}
                    onKeyDown={(event) =>
                      handleOptionKeyDown(event, "meridiem", index, meridiemItems, () =>
                        onSelectMeridiem(item.value),
                      )
                    }
                  >
                    {item.label}
                  </div>
                );
              })}
            </div>
          </div>
        )}
        <div className="hkui-time-picker-column" data-part="hour">
          <span id={hourLabelId} className="hkui-time-picker-column-label">
            시
          </span>
          <div
            className="hkui-time-picker-list"
            data-part="hour"
            role="listbox"
            aria-labelledby={hourLabelId}
          >
            {hourItems.map((item, index) => {
              const isSelected = item.value === currentHourDisplay;
              return (
                <div
                  key={item.hour24}
                  role="option"
                  className="hkui-time-picker-option"
                  data-value={String(item.hour24)}
                  tabIndex={optionTabIndex(hourItems, index, hourSelectedIdx)}
                  aria-selected={isSelected}
                  aria-disabled={item.disabled || undefined}
                  onClick={() => {
                    if (!item.disabled) onSelectHour(item.hour24);
                  }}
                  onKeyDown={(event) =>
                    handleOptionKeyDown(event, "hour", index, hourItems, () =>
                      onSelectHour(item.hour24),
                    )
                  }
                >
                  {item.label}
                </div>
              );
            })}
          </div>
        </div>
        <div className="hkui-time-picker-column" data-part="minute">
          <span id={minuteLabelId} className="hkui-time-picker-column-label">
            분
          </span>
          <div
            className="hkui-time-picker-list"
            data-part="minute"
            role="listbox"
            aria-labelledby={minuteLabelId}
          >
            {minuteItems.map((item, index) => {
              const isSelected = item.value === displayTime.minute;
              return (
                <div
                  key={item.value}
                  role="option"
                  className="hkui-time-picker-option"
                  data-value={String(item.value)}
                  tabIndex={optionTabIndex(minuteItems, index, minuteSelectedIdx)}
                  aria-selected={isSelected}
                  aria-disabled={item.disabled || undefined}
                  onClick={() => {
                    if (!item.disabled) onSelectMinute(item.value);
                  }}
                  onKeyDown={(event) =>
                    handleOptionKeyDown(event, "minute", index, minuteItems, () =>
                      onSelectMinute(item.value),
                    )
                  }
                >
                  {item.label}
                </div>
              );
            })}
          </div>
        </div>
      </div>
      {!inline && (
        <div className="hkui-time-picker-footer">
          <button
            type="button"
            className="hkui-time-picker-confirm"
            disabled={confirmDisabled}
            onClick={onConfirm}
          >
            확인
          </button>
        </div>
      )}
    </div>
  );
}

/**
 * 시간 선택기. 디자인 시스템 마크업(.hkui-time-picker)을 그리고, 팝업의 열고 닫기·위치·바깥 누르기·Esc·초점
 * 되돌리기는 `@haekii-studio/ui`의 Zag.js 팝오버 기계가 맡는다. 시각 계산과 표시는 `@haekii-studio/ui/core/time`(표준 Intl)가 맡는다.
 * 값은 24시간제 "HH:mm" 문자열로 주고받는다. inline을 주면 여는 칸 없이 패널을 바로 그린다.
 */
export function TimePicker({
  value,
  defaultValue = null,
  onValueChange,
  min,
  max,
  step = 1,
  hourCycle = "12",
  locale = "ko-KR",
  placeholder = "시간 선택",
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
}: TimePickerProps) {
  const baseId = useId();
  const field = useFieldControl({ id, required, disabled }, invalid, {
    warning,
    valid,
    buttonTrigger: !inline,
  });
  const isDisabled = Boolean(field.disabled);
  const [inner, setInner] = useState<string | null>(defaultValue);
  const current = value !== undefined ? value : inner;
  const selected = parseTime(current);
  const minTime = parseTime(min);
  const maxTime = parseTime(max);
  const safeStep = normalizeMinuteStep(step);
  const displayTime = selected ?? defaultTime(minTime, maxTime, safeStep);

  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const positionerRef = useRef<HTMLDivElement>(null);
  const popupRef = useRef<HTMLDivElement>(null);
  const pendingFocus = useRef(false);
  const returnFocus = useRef(false);
  const narrow = useSyncExternalStore(subscribeNarrow, isNarrowViewport, () => false);
  const isSheet = !inline && resolvePresentation(presentation, narrow) === "sheet";

  const emit = (next: ClockTime) => {
    if (isDisabled || isTimeOutOfRange(next, minTime, maxTime)) return;
    const iso = toTimeIso(next);
    if (iso !== current) {
      if (value === undefined) setInner(iso);
      onValueChange?.(iso);
    }
  };

  const show = () => {
    if (isDisabled || inline || open) return;
    pendingFocus.current = true;
    setOpen(true);
  };

  const close = (restore: boolean) => {
    if (!open) return;
    returnFocus.current = restore;
    setOpen(false);
  };

  const service = useMachine(machine, {
    ...TIME_PICKER_POPOVER_DEFAULTS,
    positioning: isSheet
      ? { ...TIME_PICKER_POPOVER_DEFAULTS.positioning, applyStyles: false, listeners: false }
      : TIME_PICKER_POPOVER_DEFAULTS.positioning,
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
    finalFocusEl: () =>
      returnFocus.current
        ? (rootRef.current?.querySelector<HTMLElement>(".hkui-time-picker-trigger") ?? null)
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
      setOpen(false);
    });
  }, [api.open, isSheet]);

  useEffect(() => {
    if (!pendingFocus.current || (!inline && !api.open)) return;
    pendingFocus.current = false;
    const panel = panelRef.current;
    if (!panel) return;
    for (const list of panel.querySelectorAll<HTMLElement>(".hkui-time-picker-list")) {
      const active = list.querySelector<HTMLElement>(
        '.hkui-time-picker-option[aria-selected="true"]',
      );
      centerOption(list, active);
    }
    const firstColumn = hourCycle === "12" ? "meridiem" : "hour";
    const firstList = panel.querySelector<HTMLElement>(
      `.hkui-time-picker-list[data-part="${firstColumn}"]`,
    );
    const firstTarget =
      firstList?.querySelector<HTMLElement>(
        '.hkui-time-picker-option[aria-selected="true"]:not([aria-disabled="true"])',
      ) ??
      firstList?.querySelector<HTMLElement>('.hkui-time-picker-option:not([aria-disabled="true"])');
    firstTarget?.focus({ preventScroll: !inline });
  });

  const handleSelectMeridiem = (meridiem: Meridiem) => {
    emit(resolveMeridiemChange(displayTime, meridiem, minTime, maxTime, safeStep));
  };

  const handleSelectHour = (hour24: number) => {
    emit(resolveHourChange(displayTime, hour24, minTime, maxTime, safeStep));
  };

  const handleSelectMinute = (minute: number) => {
    emit(clampTime({ hour: displayTime.hour, minute }, minTime, maxTime));
  };

  const handleConfirm = () => {
    if (!selected && !sameTime(selected, displayTime)) {
      emit(displayTime);
    }
    if (!inline) close(true);
  };

  const panel = (
    <TimePanel
      baseId={baseId}
      displayTime={displayTime}
      selected={selected}
      min={minTime}
      max={maxTime}
      step={safeStep}
      hourCycle={hourCycle}
      locale={locale}
      disabled={isDisabled}
      inline={inline}
      label={label}
      panelRef={panelRef}
      onSelectMeridiem={handleSelectMeridiem}
      onSelectHour={handleSelectHour}
      onSelectMinute={handleSelectMinute}
      onConfirm={handleConfirm}
    />
  );

  const rootClass = className ? `hkui-time-picker ${className}` : "hkui-time-picker";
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
        data-disabled={isDisabled ? "" : undefined}
        data-required={field.required ? "" : undefined}
        data-invalid={field["aria-invalid"] ? "" : undefined}
        data-warning={field["data-warning"]}
        data-valid={field["data-valid"]}
      >
        {panel}
        {hidden}
      </div>
    );
  }

  const format = timeFormatter(locale, hourCycle);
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
      data-disabled={isDisabled ? "" : undefined}
      data-required={field.required ? "" : undefined}
      data-invalid={field["aria-invalid"] ? "" : undefined}
      data-warning={field["data-warning"]}
      data-valid={field["data-valid"]}
    >
      <button
        {...triggerProps}
        className="hkui-time-picker-trigger"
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
          className="hkui-time-picker-value"
          data-placeholder={selected ? undefined : ""}
        >
          {text}
        </span>
        <ClockIcon icon={icon} />
      </button>
      {hidden}
      <div
        {...positionerProps}
        ref={positionerRef}
        popover={isSheet ? undefined : "manual"}
        className="hkui-time-picker-positioner"
      >
        <div
          {...api.getContentProps()}
          ref={popupRef}
          className="hkui-time-picker-popup"
          aria-label={label ? `${label} 선택` : "시간 선택"}
          aria-labelledby={undefined}
          aria-describedby={undefined}
          data-material={material}
          onKeyDown={(event) => {
            if (event.key === "Escape" && event.nativeEvent.defaultPrevented) {
              event.stopPropagation();
            }
          }}
        >
          {open && panel}
        </div>
      </div>
    </div>
  );
}
