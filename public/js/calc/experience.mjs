import { dateNumber } from "./dates.mjs";

export function calculateExperience(jobs, today = new Date().toISOString().slice(0, 10)) {
  if (!Array.isArray(jobs) || jobs.length === 0) throw new Error("Add at least one job period.");
  const todayDay = dateNumber(today, "Today");
  const ranges = jobs.map((job, index) => {
    const start = dateNumber(job.startDate, `Job ${index + 1} start date`);
    const end = job.currentlyWorking ? todayDay : dateNumber(job.endDate, `Job ${index + 1} end date`);
    if (start > todayDay) throw new Error(`Job ${index + 1} cannot start in the future.`);
    if (end > todayDay) throw new Error(`Job ${index + 1} cannot end in the future.`);
    if (end <= start) throw new Error(`Job ${index + 1} end date must be after its start date.`);
    return { start, end };
  }).sort((a, b) => a.start - b.start || a.end - b.end);

  const merged = [];
  for (const range of ranges) {
    const last = merged[merged.length - 1];
    if (last && range.start < last.end) last.end = Math.max(last.end, range.end);
    else merged.push({ ...range });
  }
  const totalDays = merged.reduce((sum, range) => sum + range.end - range.start, 0);
  const years = Math.floor(totalDays / 365);
  const months = Math.floor((totalDays % 365) / 30);
  const days = totalDays % 365 % 30;
  return { years, months, days, totalDays, mergedPeriods: merged.length };
}
