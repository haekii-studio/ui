// 날짜 선택기의 순수 날짜 도우미. 외부 날짜 라이브러리 없이 표준 Date와 Intl.DateTimeFormat만 쓴다.
// 값은 "YYYY-MM-DD" 문자열이고, 계산은 모두 현지 연·월·일(new Date(year, month - 1, day))로 해서
// UTC 변환으로 하루가 밀리지 않게 한다. React·Angular 구현이 이 모듈 하나를 함께 쓴다.

/** 연·월·일 하나. month는 1~12다. */
export interface CalendarDate {
  year: number;
  month: number;
  day: number;
}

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
  const narrow = make({ weekday: "narrow" });
  const long = make({ weekday: "long" });
  return {
    /** 여는 칸에 보이는 날짜(예: 2026년 6월 15일 (월)). */
    value: (date: CalendarDate) => value.format(toDate(date)),
    /** 날짜 버튼의 이름(예: 2026년 6월 15일 월요일). */
    full: (date: CalendarDate) => full.format(toDate(date)),
    /** 달력 제목(예: 2026년 6월). */
    title: (date: CalendarDate) => title.format(toDate({ ...date, day: 1 })),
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
