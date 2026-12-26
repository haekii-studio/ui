// 시간 선택기의 순수 시각 도우미. 외부 날짜 라이브러리 없이 표준 Intl.DateTimeFormat만 쓴다.
// 값은 24시간제 "HH:mm" 문자열이고 HTML <input type="time"> 규격과 그대로 호환된다. React·Angular 구현이 이 모듈 하나를 함께 쓴다.

/** 시·분 하나. hour는 0~23, minute는 0~59다. */
export interface ClockTime {
  hour: number;
  minute: number;
}

/** 시간 표시 방식. 12시간제("12") 또는 24시간제("24"). */
export type HourCycle = "12" | "24";

/** 오전·오후 구분. */
export type Meridiem = "am" | "pm";

const TIME_ISO = /^([01]\d|2[0-3]):([0-5]\d)$/;

const pad = (value: number) => String(value).padStart(2, "0");

/** "HH:mm"을 읽는다. 형식이 틀리거나 범위를 벗어나면 undefined다. */
export function parseTime(value: string | null | undefined): ClockTime | undefined {
  const match = value ? TIME_ISO.exec(value) : null;
  if (!match) return undefined;
  return { hour: Number(match[1]), minute: Number(match[2]) };
}

export const toTimeIso = ({ hour, minute }: ClockTime) => `${pad(hour)}:${pad(minute)}`;

const toMinutes = ({ hour, minute }: ClockTime) => hour * 60 + minute;

const fromMinutes = (total: number): ClockTime => {
  const clamped = Math.min(23 * 60 + 59, Math.max(0, Math.round(total)));
  return { hour: Math.floor(clamped / 60), minute: clamped % 60 };
};

export const sameTime = (a: ClockTime | undefined, b: ClockTime | undefined) =>
  Boolean(a && b && a.hour === b.hour && a.minute === b.minute);

export const isTimeOutOfRange = (time: ClockTime, min?: ClockTime, max?: ClockTime) => {
  const value = toMinutes(time);
  return Boolean((min && value < toMinutes(min)) || (max && value > toMinutes(max)));
};

/** 범위 밖이면 가까운 끝으로 맞춘다. */
export function clampTime(time: ClockTime, min?: ClockTime, max?: ClockTime): ClockTime {
  const value = toMinutes(time);
  if (min && value < toMinutes(min)) return min;
  if (max && value > toMinutes(max)) return max;
  return time;
}

/** 분 간격(1~30 양의 정수). 벗어나면 1분이다. */
export const normalizeMinuteStep = (value: number | string | null | undefined) => {
  const number = Number(value);
  return Number.isInteger(number) && number >= 1 && number <= 30 ? number : 1;
};

/** 주어진 간격의 분 목록(0..59). */
export function minuteOptions(step: number): number[] {
  const safeStep = normalizeMinuteStep(step);
  const result: number[] = [];
  for (let minute = 0; minute < 60; minute += safeStep) result.push(minute);
  return result;
}

/** 시간 표시 방식에 따른 시 목록. 12시간제는 12부터 11까지 표시 순서를 따른다. */
export function hourOptions(hourCycle: HourCycle): number[] {
  if (hourCycle === "12") return [12, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11];
  return Array.from({ length: 24 }, (_, hour) => hour);
}

export const getMeridiem = (hour24: number): Meridiem => (hour24 >= 12 ? "pm" : "am");

export const to12Hour = (hour24: number) => {
  const h = hour24 % 12;
  return h === 0 ? 12 : h;
};

export const to24Hour = (hour12: number, meridiem: Meridiem) => {
  const normalized = hour12 % 12;
  return meridiem === "pm" ? normalized + 12 : normalized;
};

/** 특정 분이 범위 밖인지 확인한다. */
export const isMinuteDisabled = (
  hour24: number,
  minute: number,
  min?: ClockTime,
  max?: ClockTime,
) => isTimeOutOfRange({ hour: hour24, minute }, min, max);

/** 특정 시(0~23)에서 고를 수 있는 분이 하나도 없는지 확인한다. */
export function isHourDisabled(
  hour24: number,
  min?: ClockTime,
  max?: ClockTime,
  step = 1,
): boolean {
  return minuteOptions(step).every((minute) => isMinuteDisabled(hour24, minute, min, max));
}

/** 오전·오후 중 고를 수 있는 시각이 하나도 없는지 확인한다. */
export function isMeridiemDisabled(
  meridiem: Meridiem,
  min?: ClockTime,
  max?: ClockTime,
  step = 1,
): boolean {
  const start = meridiem === "am" ? 0 : 12;
  for (let hour = start; hour < start + 12; hour += 1) {
    if (!isHourDisabled(hour, min, max, step)) return false;
  }
  return true;
}

/** 후보 시각과 가장 가까운 유효(step·min·max 만족) 시각을 찾는다. */
function snapToValid(candidate: ClockTime, min?: ClockTime, max?: ClockTime, step = 1): ClockTime {
  const safeStep = normalizeMinuteStep(step);
  const minutes = minuteOptions(safeStep);
  const clamped = clampTime(candidate, min, max);
  const target = toMinutes(clamped);

  let best: ClockTime | undefined;
  let bestDiff = Infinity;
  for (let hour = 0; hour < 24; hour += 1) {
    for (const minute of minutes) {
      const time = { hour, minute };
      if (isTimeOutOfRange(time, min, max)) continue;
      const diff = Math.abs(toMinutes(time) - target);
      if (diff < bestDiff) {
        bestDiff = diff;
        best = time;
      }
    }
  }
  return best ?? clamped;
}

/** 값이 없을 때 열 기준 시각. 테스트와 SSR에서 결과가 같도록 09:00을 범위·간격에 맞춘다. */
export const defaultTime = (min?: ClockTime, max?: ClockTime, step = 1): ClockTime =>
  snapToValid({ hour: 9, minute: 0 }, min, max, step);

/** 오전·오후를 바꿀 때 유효한 시각으로 보정한다. */
export function resolveMeridiemChange(
  current: ClockTime,
  meridiem: Meridiem,
  min?: ClockTime,
  max?: ClockTime,
  step = 1,
): ClockTime {
  const nextHour = to24Hour(to12Hour(current.hour), meridiem);
  if (!isHourDisabled(nextHour, min, max, step)) {
    return resolveHourChange(current, nextHour, min, max, step);
  }
  const minutes = minuteOptions(step);
  const start = meridiem === "am" ? 0 : 12;
  for (let hour = start; hour < start + 12; hour += 1) {
    for (const minute of minutes) {
      const time = { hour, minute };
      if (!isTimeOutOfRange(time, min, max)) return time;
    }
  }
  return current;
}

/** 시(0~23)를 바꿀 때 현재 분이 범위 밖이면 같은 시의 가장 가까운 유효 분으로 맞춘다. */
export function resolveHourChange(
  current: ClockTime,
  hour24: number,
  min?: ClockTime,
  max?: ClockTime,
  step = 1,
): ClockTime {
  const minutes = minuteOptions(step);
  const exact = { hour: hour24, minute: current.minute };
  if (minutes.includes(current.minute) && !isTimeOutOfRange(exact, min, max)) {
    return exact;
  }
  let best: ClockTime | undefined;
  let bestDiff = Infinity;
  for (const minute of minutes) {
    const time = { hour: hour24, minute };
    if (isTimeOutOfRange(time, min, max)) continue;
    const diff = Math.abs(minute - current.minute);
    if (diff < bestDiff) {
      bestDiff = diff;
      best = time;
    }
  }
  return best ?? fromMinutes(hour24 * 60 + current.minute);
}

function build(locale: string, hourCycle: HourCycle) {
  const make = (options: Intl.DateTimeFormatOptions) => {
    try {
      return new Intl.DateTimeFormat(locale, options);
    } catch {
      return new Intl.DateTimeFormat("ko-KR", options);
    }
  };
  // hour12: false는 일부 로캘에서 00:00을 24:00으로 표기하므로 명시적으로 h12/h23을 쓴다.
  const valueFmt = make({
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: hourCycle === "12" ? "h12" : "h23",
  });
  const periodFmt = make({ hour: "numeric", hourCycle: "h12" });
  const dayPeriod = (hour24: number, fallback: string) => {
    const date = new Date(2026, 0, 1, hour24, 0, 0);
    return (
      periodFmt.formatToParts(date).find((part) => part.type === "dayPeriod")?.value ?? fallback
    );
  };
  const amLabel = dayPeriod(9, "AM");
  const pmLabel = dayPeriod(21, "PM");

  return {
    /** 여는 칸에 보이는 시각(예: 오전 09:30 또는 09:30). */
    value: (time: ClockTime) => valueFmt.format(new Date(2026, 0, 1, time.hour, time.minute, 0)),
    /** 오전·오후 이름. */
    meridiem: (meridiem: Meridiem) => (meridiem === "am" ? amLabel : pmLabel),
    /** 두 자리 시 표시. */
    hour: (value: number) => pad(value),
    /** 두 자리 분 표시. */
    minute: (value: number) => pad(value),
  };
}

const formatters = new Map<string, ReturnType<typeof build>>();

/** 로캘과 시간 표시 방식에 맞춘 글자 만들기. 같은 조합이면 만든 형식을 다시 쓴다. */
export function timeFormatter(locale: string, hourCycle: HourCycle) {
  const key = `${locale}::${hourCycle}`;
  let found = formatters.get(key);
  if (!found) {
    found = build(locale, hourCycle);
    formatters.set(key, found);
  }
  return found;
}
