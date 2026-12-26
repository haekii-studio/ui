import { describe, expect, it } from "vitest";
import {
  addMonths,
  clamp,
  compareMonth,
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
  setMonth,
  setYear,
  toIso,
  YEAR_GRID_SIZE,
  yearRangeStart,
  yearsInBlock,
} from "./utils/date.js";
import { avatarInitials } from "./utils/initials.js";
import {
  clampTime,
  defaultTime,
  getMeridiem,
  hourOptions,
  isHourDisabled,
  isMeridiemDisabled,
  isMinuteDisabled,
  isTimeOutOfRange,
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
} from "./utils/time.js";

describe("date", () => {
  it("YYYY-MM-DD를 읽고 다시 쓴다", () => {
    expect(parseIso("2026-06-15")).toEqual({ year: 2026, month: 6, day: 15 });
    expect(toIso({ year: 2026, month: 6, day: 5 })).toBe("2026-06-05");
    expect(toIso({ year: 33, month: 1, day: 2 })).toBe("0033-01-02");
  });

  it("형식이 틀리거나 없는 날짜는 undefined다", () => {
    expect(parseIso("2026-6-15")).toBeUndefined();
    expect(parseIso("")).toBeUndefined();
    expect(parseIso(null)).toBeUndefined();
    expect(parseIso("2026-02-30")).toBeUndefined();
    expect(parseIso("2026-13-01")).toBeUndefined();
  });

  it("윤년의 2월 29일만 있는 날짜로 읽는다", () => {
    expect(parseIso("2028-02-29")).toEqual({ year: 2028, month: 2, day: 29 });
    expect(parseIso("2000-02-29")).toEqual({ year: 2000, month: 2, day: 29 });
    expect(parseIso("2026-02-29")).toBeUndefined();
    expect(parseIso("2100-02-29")).toBeUndefined();
  });

  it("달을 옮길 때 없는 날은 그 달의 마지막 날로 맞춘다", () => {
    expect(addMonths({ year: 2026, month: 1, day: 31 }, 1)).toEqual({
      year: 2026,
      month: 2,
      day: 28,
    });
    expect(addMonths({ year: 2028, month: 1, day: 31 }, 1)).toEqual({
      year: 2028,
      month: 2,
      day: 29,
    });
    expect(addMonths({ year: 2026, month: 12, day: 15 }, 1)).toEqual({
      year: 2027,
      month: 1,
      day: 15,
    });
    expect(addMonths({ year: 2026, month: 3, day: 31 }, -13)).toEqual({
      year: 2025,
      month: 2,
      day: 28,
    });
  });

  it("한 달 달력은 늘 6주 7일이고 주 시작 요일을 따른다", () => {
    const weeks = monthWeeks({ year: 2026, month: 2, day: 1 }, 0);
    expect(weeks).toHaveLength(6);
    expect(weeks.every((week) => week.length === 7)).toBe(true);
    // 2026년 2월 1일은 일요일이다.
    expect(weeks[0][0]).toEqual({
      date: { year: 2026, month: 2, day: 1 },
      iso: "2026-02-01",
      outside: false,
    });
    expect(weeks[5][6].outside).toBe(true);
    const monday = monthWeeks({ year: 2026, month: 2, day: 1 }, 1);
    expect(monday[0][0].iso).toBe("2026-01-26");
    expect(monday[0][0].outside).toBe(true);
  });

  it("키로 날짜를 옮긴다", () => {
    const date = { year: 2026, month: 6, day: 15 }; // 월요일
    const key = (name: string, shiftKey = false) => moveByKey(date, { key: name, shiftKey }, 0);
    expect(key("ArrowLeft")).toEqual({ year: 2026, month: 6, day: 14 });
    expect(key("ArrowRight")).toEqual({ year: 2026, month: 6, day: 16 });
    expect(key("ArrowUp")).toEqual({ year: 2026, month: 6, day: 8 });
    expect(key("ArrowDown")).toEqual({ year: 2026, month: 6, day: 22 });
    expect(key("Home")).toEqual({ year: 2026, month: 6, day: 14 });
    expect(key("End")).toEqual({ year: 2026, month: 6, day: 20 });
    expect(key("PageUp")).toEqual({ year: 2026, month: 5, day: 15 });
    expect(key("PageDown", true)).toEqual({ year: 2027, month: 6, day: 15 });
    expect(key("Enter")).toBeUndefined();
    expect(moveByKey(date, { key: "Home", shiftKey: false }, 1)).toEqual(date);
  });

  it("범위 밖이면 가까운 끝으로 맞춘다", () => {
    const min = { year: 2026, month: 6, day: 10 };
    const max = { year: 2026, month: 6, day: 20 };
    expect(clamp({ year: 2026, month: 6, day: 1 }, min, max)).toEqual(min);
    expect(clamp({ year: 2026, month: 7, day: 1 }, min, max)).toEqual(max);
    expect(clamp({ year: 2026, month: 6, day: 15 }, min, max)).toEqual({
      year: 2026,
      month: 6,
      day: 15,
    });
    expect(clamp({ year: 2026, month: 6, day: 1 })).toEqual({ year: 2026, month: 6, day: 1 });
    expect(isOutOfRange({ year: 2026, month: 6, day: 21 }, min, max)).toBe(true);
    expect(isOutOfRange({ year: 2026, month: 6, day: 20 }, min, max)).toBe(false);
  });

  it("날짜·달을 비교하고 주 시작 요일을 다듬는다", () => {
    const day = { year: 2026, month: 6, day: 15 };
    expect(sameDay(day, { ...day })).toBe(true);
    expect(sameDay(undefined, day)).toBe(false);
    expect(compareMonth({ year: 2026, month: 5, day: 31 }, { ...day, day: 1 })).toBeLessThan(0);
    expect(normalizeWeekStart("1")).toBe(1);
    expect(normalizeWeekStart(7)).toBe(0);
    expect(normalizeWeekStart(null)).toBe(0);
  });

  it("로캘에 맞춰 글자를 만들고 같은 로캘이면 다시 쓴다", () => {
    const korean = formatter("ko-KR");
    expect(formatter("ko-KR")).toBe(korean);
    expect(korean.title({ year: 2026, month: 6, day: 15 })).toBe("2026년 6월");
    expect(korean.full({ year: 2026, month: 6, day: 15 })).toBe("2026년 6월 15일 월요일");
    const weekdays = korean.weekdays(0);
    expect(weekdays).toHaveLength(7);
    expect(weekdays[0]).toEqual({ short: "일", long: "일요일" });
    expect(korean.weekdays(1)[0].long).toBe("월요일");
    expect(formatter("en-US").title({ year: 2026, month: 6, day: 1 })).toBe("June 2026");
  });

  it("월·연도 빠른 선택 도우미와 범위 검사를 처리한다", () => {
    expect(yearRangeStart(2026)).toBe(2016);
    expect(yearsInBlock(2016)).toHaveLength(YEAR_GRID_SIZE);
    expect(yearsInBlock(2016)[0]).toBe(2016);
    expect(yearsInBlock(2016)[11]).toBe(2027);
    expect(setYear({ year: 2028, month: 2, day: 29 }, 2026)).toEqual({
      year: 2026,
      month: 2,
      day: 28,
    });
    expect(setMonth({ year: 2026, month: 1, day: 31 }, 2)).toEqual({
      year: 2026,
      month: 2,
      day: 28,
    });

    const min = { year: 2026, month: 3, day: 15 };
    const max = { year: 2026, month: 10, day: 5 };
    expect(isMonthOutOfRange(2026, 2, min, max)).toBe(true);
    expect(isMonthOutOfRange(2026, 3, min, max)).toBe(false);
    expect(isMonthOutOfRange(2026, 11, min, max)).toBe(true);
    expect(isYearOutOfRange(2025, min, max)).toBe(true);
    expect(isYearOutOfRange(2026, min, max)).toBe(false);
    expect(isYearRangeOutOfRange(2004, min, max)).toBe(true);
    expect(isYearRangeOutOfRange(2016, min, max)).toBe(false);

    expect(moveMonthByKey({ year: 2026, month: 5, day: 1 }, "ArrowDown")).toEqual({
      year: 2026,
      month: 8,
      day: 1,
    });
    expect(moveMonthByKey({ year: 2026, month: 5, day: 1 }, "Home")).toEqual({
      year: 2026,
      month: 1,
      day: 1,
    });
    expect(moveYearByKey(2026, "ArrowLeft")).toBe(2025);
    expect(moveYearByKey(2026, "ArrowUp")).toBe(2023);
    expect(moveYearByKey(2026, "Home")).toBe(2016);
    expect(moveYearByKey(2026, "End")).toBe(2027);

    const korean = formatter("ko-KR");
    expect(korean.year(2026)).toBe("2026년");
    expect(korean.yearRange(2016)).toBe("2016년 – 2027년");
    expect(korean.months()).toHaveLength(12);
    expect(korean.months()[0].month).toBe(1);
    expect(formatter("en-US").year(2026)).toBe("2026");
  });
});

describe("time", () => {
  it("HH:mm을 읽고 다시 쓰며 잘못된 값은 undefined다", () => {
    expect(parseTime("09:30")).toEqual({ hour: 9, minute: 30 });
    expect(parseTime("00:00")).toEqual({ hour: 0, minute: 0 });
    expect(toTimeIso({ hour: 7, minute: 5 })).toBe("07:05");
    expect(sameTime({ hour: 9, minute: 0 }, { hour: 9, minute: 0 })).toBe(true);
    expect(sameTime(undefined, { hour: 9, minute: 0 })).toBe(false);
    expect(parseTime("9:30")).toBeUndefined();
    expect(parseTime("24:00")).toBeUndefined();
    expect(parseTime("12:60")).toBeUndefined();
    expect(parseTime("")).toBeUndefined();
  });

  it("12시간제와 24시간제 시·오전/오후 변환과 분 간격을 처리한다", () => {
    expect(getMeridiem(0)).toBe("am");
    expect(getMeridiem(12)).toBe("pm");
    expect(to12Hour(0)).toBe(12);
    expect(to12Hour(13)).toBe(1);
    expect(to24Hour(12, "am")).toBe(0);
    expect(to24Hour(12, "pm")).toBe(12);
    expect(to24Hour(3, "pm")).toBe(15);
    expect(hourOptions("12")[0]).toBe(12);
    expect(hourOptions("24")).toHaveLength(24);
    expect(normalizeMinuteStep(15)).toBe(15);
    expect(normalizeMinuteStep(0)).toBe(1);
    expect(normalizeMinuteStep(45)).toBe(1);
    expect(minuteOptions(15)).toEqual([0, 15, 30, 45]);
  });

  it("min·max·step으로 범위와 비활성 여부를 계산하고 유효 시각으로 보정한다", () => {
    const min = { hour: 9, minute: 30 };
    const max = { hour: 17, minute: 0 };
    expect(isTimeOutOfRange({ hour: 9, minute: 15 }, min, max)).toBe(true);
    expect(isTimeOutOfRange({ hour: 9, minute: 30 }, min, max)).toBe(false);
    expect(clampTime({ hour: 8, minute: 0 }, min, max)).toEqual(min);
    expect(clampTime({ hour: 19, minute: 0 }, min, max)).toEqual(max);
    expect(isMeridiemDisabled("am", { hour: 12, minute: 0 }, max, 15)).toBe(true);
    expect(isHourDisabled(8, min, max, 15)).toBe(true);
    expect(isHourDisabled(9, min, max, 15)).toBe(false);
    expect(isMinuteDisabled(9, 15, min, max)).toBe(true);
    expect(isMinuteDisabled(9, 30, min, max)).toBe(false);
    expect(defaultTime(min, max, 15)).toEqual({ hour: 9, minute: 30 });
    expect(resolveHourChange({ hour: 10, minute: 15 }, 9, min, max, 15)).toEqual({
      hour: 9,
      minute: 30,
    });
    // 오전 09:30 -> 오후 전환 시 21:30이 max(17:00) 밖이면 오후 구간 첫 유효 시각(12:00)으로 맞춘다.
    expect(resolveMeridiemChange({ hour: 9, minute: 30 }, "pm", min, max, 15)).toEqual({
      hour: 12,
      minute: 0,
    });
  });

  it("24시간제 자정(00:00)을 24:00이 아니라 00:00으로 표기하고 로캘별 포맷을 캐시한다", () => {
    const ko24 = timeFormatter("ko-KR", "24");
    expect(timeFormatter("ko-KR", "24")).toBe(ko24);
    expect(ko24.value({ hour: 0, minute: 0 })).toBe("00:00");
    expect(ko24.value({ hour: 9, minute: 30 })).toBe("09:30");
    const en12 = timeFormatter("en-US", "12");
    expect(en12.meridiem("am")).toBe("AM");
    expect(en12.meridiem("pm")).toBe("PM");
    expect(en12.hour(9)).toBe("09");
    expect(en12.minute(5)).toBe("05");
  });
});

describe("initials", () => {
  it("한글 이름은 앞 두 글자를 쓴다", () => {
    expect(avatarInitials("김지현")).toBe("김지");
    expect(avatarInitials("김 지현")).toBe("김지");
  });

  it("그 밖의 이름은 단어마다 첫 글자를 두 개까지 대문자로 잇는다", () => {
    expect(avatarInitials("Alex Morgan")).toBe("AM");
    expect(avatarInitials("design team lead")).toBe("DT");
    expect(avatarInitials("alex")).toBe("A");
  });

  it("비었거나 공백뿐이면 빈 글자다", () => {
    expect(avatarInitials(undefined)).toBe("");
    expect(avatarInitials("")).toBe("");
    expect(avatarInitials("   ")).toBe("");
    expect(avatarInitials("  Alex   Morgan  ")).toBe("AM");
  });
});
