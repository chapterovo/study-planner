import {
  startOfWeek,
  endOfWeek,
  addWeeks,
  subWeeks,
  format,
  eachDayOfInterval,
} from "date-fns";

export interface WeekDay {
  date: string; // YYYY-MM-DD
  weekday: string; // Monday, Tuesday, etc.
  label: string; // e.g. "Mon 12"
}

function getWeekStart(referenceDate: Date): Date {
  return startOfWeek(referenceDate, { weekStartsOn: 1 });
}

function getWeekEnd(referenceDate: Date): Date {
  return endOfWeek(referenceDate, { weekStartsOn: 1 });
}

export function getWeekDays(referenceDate: Date): WeekDay[] {
  const start = getWeekStart(referenceDate);
  const end = getWeekEnd(referenceDate);
  return eachDayOfInterval({ start, end }).map((day) => ({
    date: format(day, "yyyy-MM-dd"),
    weekday: format(day, "EEEE"),
    label: format(day, "EEE d"),
  }));
}

export function getWeekRange(referenceDate: Date): string {
  const start = getWeekStart(referenceDate);
  const end = getWeekEnd(referenceDate);
  return `${format(start, "MMM d")} - ${format(end, "MMM d, yyyy")}`;
}

export function getNextWeek(referenceDate: Date): Date {
  return addWeeks(referenceDate, 1);
}

export function getPrevWeek(referenceDate: Date): Date {
  return subWeeks(referenceDate, 1);
}

export function getThisWeekStart(): Date {
  return getWeekStart(new Date());
}

export function formatDate(date: Date): string {
  return format(date, "yyyy-MM-dd");
}

export function getTodayString(): string {
  return format(new Date(), "yyyy-MM-dd");
}

export function getCurrentWeekDates(): string[] {
  const start = getWeekStart(new Date());
  const end = getWeekEnd(new Date());
  return eachDayOfInterval({ start, end }).map((d) => format(d, "yyyy-MM-dd"));
}

export function isDateAfterToday(dateStr: string): boolean {
  return dateStr > getTodayString();
}
