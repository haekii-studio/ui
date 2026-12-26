// 날짜 선택기의 순수 날짜 도우미. 외부 날짜 라이브러리 없이 표준 Date와 Intl.DateTimeFormat만 쓴다.
// 값은 "YYYY-MM-DD" 문자열이고, 계산은 모두 현지 연·월·일(new Date(year, month - 1, day))로 해서
// UTC 변환으로 하루가 밀리지 않게 한다. React·Angular 구현이 이 모듈 하나를 함께 쓴다.

/** 연·월·일 하나. month는 1~12다. */
export interface CalendarDate {
  year: number;
  month: number;
  day: number;
}

/** 달력이 표시하는 보기 단계. */
export type CalendarView = "day" | "month" | "year";

/** 연도 선택 격자 한 장에 표시하는 연도 수(3열 × 4행). */
export const YEAR_GRID_SIZE = 12;

/** 달력 한 칸. */
export interface CalendarDay {
  date: CalendarDate;
  iso: string;
  outside: boolean;
}

const ISO = /^(\d{4})-(\d{2})-(\d{2})$/;

const pad = (value: number, length = 2) => String(value).padStart(length, "0");

const fromDate = (date: Date): CalendarDate => ({
  year: date.getFullYear(),
  month: date.getMonth() + 1,
  day: date.getDate(),
});

const toDate = ({ year, month, day }: CalendarDate) => {
  // new Date(year, …)는 0~99년을 1900년대로 옮기므로 setFullYear로 연·월·일을 함께 적는다. 넘친 달·날은 다음 달·해로 넘어간다.
  const date = new Date(2000, 0, 1);
  date.setFullYear(year, month - 1, day);
  return date;
};

/** "YYYY-MM-DD"를 읽는다. 형식이 틀리거나 없는 날짜(2월 30일 등)면 undefined다. */
export function parseIso(value: string | null | undefined): CalendarDate | undefined {
  const match = value ? ISO.exec(value) : null;
  if (!match) return undefined;
  const date = { year: Number(match[1]), month: Number(match[2]), day: Number(match[3]) };
  const check = fromDate(toDate(date));
  return check.year === date.year && check.month === date.month && check.day === date.day
    ? date
    : undefined;
}

export const toIso = ({ year, month, day }: CalendarDate) =>
  `${pad(year, 4)}-${pad(month)}-${pad(day)}`;

export const today = (): CalendarDate => fromDate(new Date());

/** 날짜 앞뒤 비교. 음수면 a가 앞이다. */
const compare = (a: CalendarDate, b: CalendarDate) =>
  a.year - b.year || a.month - b.month || a.day - b.day;

export const sameDay = (a: CalendarDate | undefined, b: CalendarDate | undefined) =>
  Boolean(a && b && compare(a, b) === 0);

/** 달만 비교한다. 음수면 a가 앞 달이다. */
export const compareMonth = (a: CalendarDate, b: CalendarDate) =>
  a.year - b.year || a.month - b.month;

export const firstOfMonth = (date: CalendarDate): CalendarDate => ({ ...date, day: 1 });

export const sameMonth = (a: CalendarDate, b: CalendarDate) =>
  a.year === b.year && a.month === b.month;

const addDays = (date: CalendarDate, days: number) =>
  fromDate(toDate({ ...date, day: date.day + days }));

/** 달을 옮긴다. 옮긴 달에 그날이 없으면(1월 31일 → 2월) 그 달의 마지막 날로 맞춘다. */
export function addMonths(date: CalendarDate, months: number): CalendarDate {
  const first = fromDate(toDate({ year: date.year, month: date.month + months, day: 1 }));
  const last = fromDate(toDate({ year: first.year, month: first.month + 1, day: 0 })).day;
  return { ...first, day: Math.min(date.day, last) };
}

/** 연도 격자 블록의 시작 연도(예: 2026 → 2016). */
export const yearRangeStart = (year: number) => Math.floor(year / YEAR_GRID_SIZE) * YEAR_GRID_SIZE;

/** 시작 연도부터 12개 연도 목록을 돌려준다. */
export const yearsInBlock = (startYear: number) =>
  Array.from({ length: YEAR_GRID_SIZE }, (_, index) => startYear + index);

/** 연도를 바꾼다. 윤년 2월 29일처럼 없는 날은 그 달의 마지막 날로 맞춘다. */
export function setYear(date: CalendarDate, year: number): CalendarDate {
  const last = fromDate(toDate({ year, month: date.month + 1, day: 0 })).day;
  return { year, month: date.month, day: Math.min(date.day, last) };
}

/** 월(1~12)을 바꾼다. 없는 날은 그 달의 마지막 날로 맞춘다. */
export function setMonth(date: CalendarDate, month: number): CalendarDate {
  const safeMonth = Math.min(12, Math.max(1, month));
  const last = fromDate(toDate({ year: date.year, month: safeMonth + 1, day: 0 })).day;
  return { year: date.year, month: safeMonth, day: Math.min(date.day, last) };
}

/** 특정 월 전체가 범위 밖인지 확인한다. */
export const isMonthOutOfRange = (
  year: number,
  month: number,
  min?: CalendarDate,
  max?: CalendarDate,
) => {
  const last = fromDate(toDate({ year, month: month + 1, day: 0 })).day;
  return Boolean(
    (min && compare({ year, month, day: last }, min) < 0) ||
    (max && compare({ year, month, day: 1 }, max) > 0),
  );
};

/** 특정 연도 전체가 범위 밖인지 확인한다. */
export const isYearOutOfRange = (year: number, min?: CalendarDate, max?: CalendarDate) =>
  Boolean(
    (min && compare({ year, month: 12, day: 31 }, min) < 0) ||
    (max && compare({ year, month: 1, day: 1 }, max) > 0),
  );

/** 12년 연도 블록 전체가 범위 밖인지 확인한다. */
export const isYearRangeOutOfRange = (startYear: number, min?: CalendarDate, max?: CalendarDate) =>
  Boolean(
    (min && compare({ year: startYear + YEAR_GRID_SIZE - 1, month: 12, day: 31 }, min) < 0) ||
    (max && compare({ year: startYear, month: 1, day: 1 }, max) > 0),
  );

/** 월 선택 격자(3열 × 4행)에서 키로 옮길 달. 처리하지 않는 키면 undefined다. */
export function moveMonthByKey(month: CalendarDate, key: string): CalendarDate | undefined {
  switch (key) {
    case "ArrowLeft":
      return addMonths(month, -1);
    case "ArrowRight":
      return addMonths(month, 1);
    case "ArrowUp":
      return addMonths(month, -3);
    case "ArrowDown":
      return addMonths(month, 3);
    case "Home":
      return firstOfMonth({ year: month.year, month: 1, day: 1 });
    case "End":
      return firstOfMonth({ year: month.year, month: 12, day: 1 });
    case "PageUp":
      return addMonths(month, -12);
    case "PageDown":
      return addMonths(month, 12);
    default:
      return undefined;
  }
}

/** 연도 선택 격자(3열 × 4행)에서 키로 옮길 연도. 처리하지 않는 키면 undefined다. */
export function moveYearByKey(year: number, key: string): number | undefined {
  const start = yearRangeStart(year);
  switch (key) {
    case "ArrowLeft":
      return year - 1;
    case "ArrowRight":
      return year + 1;
    case "ArrowUp":
      return year - 3;
    case "ArrowDown":
      return year + 3;
    case "Home":
      return start;
    case "End":
      return start + YEAR_GRID_SIZE - 1;
    case "PageUp":
      return year - YEAR_GRID_SIZE;
    case "PageDown":
      return year + YEAR_GRID_SIZE;
    default:
      return undefined;
  }
}

/** 요일 0(일)~6(토). */
const weekday = (date: CalendarDate) => toDate(date).getDay();

/** 그 주의 시작일. weekStartsOn은 0(일)~6(토)이다. */
const startOfWeek = (date: CalendarDate, weekStartsOn: number) =>
  addDays(date, -((weekday(date) - weekStartsOn + 7) % 7));

const endOfWeek = (date: CalendarDate, weekStartsOn: number) =>
  addDays(startOfWeek(date, weekStartsOn), 6);

/** 범위 밖이면 가까운 끝으로 맞춘다. */
export function clamp(date: CalendarDate, min?: CalendarDate, max?: CalendarDate) {
  if (min && compare(date, min) < 0) return min;
  if (max && compare(date, max) > 0) return max;
  return date;
}

export const isOutOfRange = (date: CalendarDate, min?: CalendarDate, max?: CalendarDate) =>
  Boolean((min && compare(date, min) < 0) || (max && compare(date, max) > 0));

/** 한 달 달력의 주 목록. 앞뒤 달의 날짜로 주를 채우고, 늘 6주를 돌려 달마다 높이가 같다. */
export function monthWeeks(month: CalendarDate, weekStartsOn: number): CalendarDay[][] {
  const start = startOfWeek({ year: month.year, month: month.month, day: 1 }, weekStartsOn);
  return Array.from({ length: 6 }, (_, week) =>
    Array.from({ length: 7 }, (_, index) => {
      const date = addDays(start, week * 7 + index);
      return { date, iso: toIso(date), outside: !sameMonth(date, month) };
    }),
  );
}

/** 0~6 범위의 주 시작 요일. 벗어나면 일요일(0)이다. */
export const normalizeWeekStart = (value: number | string | null | undefined) => {
  const number = Number(value);
  return Number.isInteger(number) && number >= 0 && number <= 6 ? number : 0;
};

/** 키 하나가 옮길 날짜. 처리하지 않는 키면 undefined다. */
export function moveByKey(
  date: CalendarDate,
  event: { key: string; shiftKey: boolean },
  weekStartsOn: number,
): CalendarDate | undefined {
  switch (event.key) {
    case "ArrowLeft":
      return addDays(date, -1);
    case "ArrowRight":
      return addDays(date, 1);
    case "ArrowUp":
      return addDays(date, -7);
    case "ArrowDown":
      return addDays(date, 7);
    case "Home":
      return startOfWeek(date, weekStartsOn);
    case "End":
      return endOfWeek(date, weekStartsOn);
    case "PageUp":
      return addMonths(date, event.shiftKey ? -12 : -1);
    case "PageDown":
      return addMonths(date, event.shiftKey ? 12 : 1);
    default:
      return undefined;
  }
}

function build(locale: string) {
  const make = (options: Intl.DateTimeFormatOptions) => {
    try {
      return new Intl.DateTimeFormat(locale, options);
    } catch {
      return new Intl.DateTimeFormat("ko-KR", options);
    }
  };
  const value = make({ year: "numeric", month: "long", day: "numeric", weekday: "short" });
  const full = make({ year: "numeric", month: "long", day: "numeric", weekday: "long" });
  const title = make({ year: "numeric", month: "long" });
  const yearFmt = make({ year: "numeric" });
  const monthShort = make({ month: "short" });
  const monthLong = make({ month: "long" });
  const narrow = make({ weekday: "narrow" });
  const long = make({ weekday: "long" });
  return {
    /** 여는 칸에 보이는 날짜(예: 2026년 6월 15일 (월)). */
    value: (date: CalendarDate) => value.format(toDate(date)),
    /** 날짜 버튼의 이름(예: 2026년 6월 15일 월요일). */
    full: (date: CalendarDate) => full.format(toDate(date)),
    /** 달력 제목(예: 2026년 6월). */
    title: (date: CalendarDate) => title.format(toDate({ ...date, day: 1 })),
    /** 연도 제목(예: 2026년). */
    year: (year: number) => yearFmt.format(toDate({ year, month: 1, day: 1 })),
    /** 12년 연도 범위 제목(예: 2016년 – 2027년). */
    yearRange: (startYear: number) =>
      `${yearFmt.format(toDate({ year: startYear, month: 1, day: 1 }))} – ${yearFmt.format(toDate({ year: startYear + YEAR_GRID_SIZE - 1, month: 1, day: 1 }))}`,
    /** 1~12월 짧은·긴 이름 목록. */
    months: () =>
      Array.from({ length: 12 }, (_, index) => {
        const date = toDate({ year: 2026, month: index + 1, day: 1 });
        return { month: index + 1, short: monthShort.format(date), long: monthLong.format(date) };
      }),
    /** 요일 머리말. weekStartsOn부터 7개. 2026년 1월 4일이 일요일이다. */
    weekdays: (weekStartsOn: number) =>
      Array.from({ length: 7 }, (_, index) => {
        const date = toDate({ year: 2026, month: 1, day: 4 + ((weekStartsOn + index) % 7) });
        return { short: narrow.format(date), long: long.format(date) };
      }),
  };
}

const formatters = new Map<string, ReturnType<typeof build>>();

/** 로캘에 맞춘 글자 만들기. 같은 로캘이면 만든 형식을 다시 쓴다. 모르는 로캘이면 한국어로 쓴다. */
export function formatter(locale: string) {
  let found = formatters.get(locale);
  if (!found) {
    found = build(locale);
    formatters.set(locale, found);
  }
  return found;
}
