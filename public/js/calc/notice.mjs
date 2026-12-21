import { addCalendarDays, finiteNumber } from "./dates.mjs";

export function calculateNotice({ resignationDate, noticeDays, buyout = false, monthlyBasic = 0, divisor = 30 }) {
  const days = finiteNumber(noticeDays, "Notice period days", { max: 36500 });
  if (!Number.isInteger(days)) throw new Error("Notice period days must be a whole number.");
  const lastWorkingDay = addCalendarDays(resignationDate, days);
  if (!buyout) return { lastWorkingDay, buyoutEstimate: null };
  const basic = finiteNumber(monthlyBasic, "Monthly basic salary");
  const dailyDivisor = finiteNumber(divisor, "Days used in daily-rate calculation", { min: 0.000001, max: 366 });
  return { lastWorkingDay, buyoutEstimate: basic / dailyDivisor * days };
}
