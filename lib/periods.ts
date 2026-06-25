import { formatDate, formatDateRange } from "@/lib/format";
import type { DailyMetric, PeriodContext, PeriodId, PeriodOption } from "@/types";

export const periodOptions: PeriodOption[] = [
  { id: "7d", label: "7 днів", shortLabel: "7 днів" },
  { id: "30d", label: "30 днів", shortLabel: "30 днів" },
  { id: "current-month", label: "Поточний місяць", shortLabel: "Цей місяць" },
  { id: "previous-month", label: "Попередній місяць", shortLabel: "Мин. місяць" },
  { id: "90d", label: "90 днів", shortLabel: "90 днів" },
];

export const defaultPeriodId: PeriodId = "7d";

export function getPeriodContext(daily: DailyMetric[], periodId: PeriodId): PeriodContext {
  const sorted = [...daily].sort((a, b) => a.date.localeCompare(b.date));
  const latest = parseDate(sorted[sorted.length - 1].date);
  const latestDayOfMonth = latest.getUTCDate();

  if (periodId === "current-month") {
    const start = startOfMonth(latest);
    const previousMonthStart = startOfMonth(addMonths(latest, -1));
    const previousMonthEnd = addDays(
      previousMonthStart,
      Math.min(latestDayOfMonth, daysInMonth(previousMonthStart)) - 1,
    );

    return buildContext(
      periodId,
      "Поточний місяць",
      start,
      latest,
      previousMonthStart,
      previousMonthEnd,
      "порівняно з таким самим відрізком попереднього місяця",
    );
  }

  if (periodId === "previous-month") {
    const start = startOfMonth(addMonths(latest, -1));
    const end = endOfMonth(start);
    const comparisonStart = startOfMonth(addMonths(latest, -2));
    const comparisonEnd = endOfMonth(comparisonStart);

    return buildContext(
      periodId,
      "Попередній місяць",
      start,
      end,
      comparisonStart,
      comparisonEnd,
      "порівняно з попереднім календарним місяцем",
    );
  }

  const rollingDays: Record<Exclude<PeriodId, "current-month" | "previous-month">, number> = {
    "7d": 7,
    "30d": 30,
    "90d": 90,
  };
  const days = rollingDays[periodId];
  const start = addDays(latest, -(days - 1));
  const comparisonEnd = addDays(start, -1);
  const comparisonStart = addDays(comparisonEnd, -(days - 1));

  return buildContext(
    periodId,
    periodOptions.find((option) => option.id === periodId)?.label ?? `${days} днів`,
    start,
    latest,
    comparisonStart,
    comparisonEnd,
    "порівняно з попереднім періодом такої самої довжини",
  );
}

export function filterDailyByRange(daily: DailyMetric[], startDate: string, endDate: string) {
  return daily
    .filter((day) => day.date >= startDate && day.date <= endDate)
    .sort((a, b) => a.date.localeCompare(b.date));
}

export function getPeriodDisplay(context: PeriodContext) {
  return `${context.label} · ${formatDateRange(context.startDate, context.endDate)}`;
}

function buildContext(
  id: PeriodId,
  label: string,
  start: Date,
  end: Date,
  comparisonStart: Date,
  comparisonEnd: Date,
  comparisonPrefix: string,
): PeriodContext {
  const startDate = toDateKey(start);
  const endDate = toDateKey(end);
  const comparisonStartDate = toDateKey(comparisonStart);
  const comparisonEndDate = toDateKey(comparisonEnd);

  return {
    id,
    label,
    startDate,
    endDate,
    dayCount: daysBetween(start, end) + 1,
    comparisonLabel: `${comparisonPrefix}: ${formatDate(comparisonStartDate)} - ${formatDate(comparisonEndDate)}`,
    comparisonStartDate,
    comparisonEndDate,
  };
}

function parseDate(date: string) {
  const [year, month, day] = date.split("-").map(Number);

  return new Date(Date.UTC(year, month - 1, day));
}

function toDateKey(date: Date) {
  return date.toISOString().slice(0, 10);
}

function addDays(date: Date, days: number) {
  const next = new Date(date);
  next.setUTCDate(next.getUTCDate() + days);

  return next;
}

function addMonths(date: Date, months: number) {
  const next = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), 1));
  next.setUTCMonth(next.getUTCMonth() + months);

  return next;
}

function startOfMonth(date: Date) {
  return new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), 1));
}

function endOfMonth(date: Date) {
  return new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth() + 1, 0));
}

function daysInMonth(date: Date) {
  return endOfMonth(date).getUTCDate();
}

function daysBetween(start: Date, end: Date) {
  return Math.round((end.getTime() - start.getTime()) / 86400000);
}
