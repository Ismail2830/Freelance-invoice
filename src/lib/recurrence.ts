import type { RecurrenceFrequency } from "@/generated/prisma/enums";

/**
 * Advances a date by one period of the given frequency. Uses UTC date parts
 * throughout so profiles behave consistently regardless of server timezone.
 * Month/quarter/year additions clamp to the last day of the target month
 * (e.g. Jan 31 + 1 month -> Feb 28/29, not Mar 3) to avoid drifting the
 * "anchor day" forward over repeated generations.
 */
export function addRecurrencePeriod(date: Date, frequency: RecurrenceFrequency): Date {
  const year = date.getUTCFullYear();
  const month = date.getUTCMonth();
  const day = date.getUTCDate();

  if (frequency === "WEEKLY") {
    const next = new Date(date);
    next.setUTCDate(next.getUTCDate() + 7);
    return next;
  }

  const monthsToAdd =
    frequency === "MONTHLY" ? 1 : frequency === "QUARTERLY" ? 3 : 12;

  const targetMonthIndex = month + monthsToAdd;
  const targetYear = year + Math.floor(targetMonthIndex / 12);
  const targetMonth = ((targetMonthIndex % 12) + 12) % 12;
  const lastDayOfTargetMonth = new Date(
    Date.UTC(targetYear, targetMonth + 1, 0),
  ).getUTCDate();

  return new Date(
    Date.UTC(
      targetYear,
      targetMonth,
      Math.min(day, lastDayOfTargetMonth),
      date.getUTCHours(),
      date.getUTCMinutes(),
      date.getUTCSeconds(),
    ),
  );
}

export function addDays(date: Date, days: number): Date {
  const next = new Date(date);
  next.setUTCDate(next.getUTCDate() + days);
  return next;
}

/** Whole-day difference (b - a), ignoring time-of-day. */
export function daysBetween(a: Date, b: Date): number {
  const startOfA = Date.UTC(a.getUTCFullYear(), a.getUTCMonth(), a.getUTCDate());
  const startOfB = Date.UTC(b.getUTCFullYear(), b.getUTCMonth(), b.getUTCDate());
  return Math.round((startOfB - startOfA) / (1000 * 60 * 60 * 24));
}
