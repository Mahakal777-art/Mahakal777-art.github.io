export function dateNumber(value, label = "Date") {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    throw new Error(`${label} is required and must be a valid date.`);
  }
  const [year, month, day] = value.split("-").map(Number);
  const date = new Date(0);
  date.setUTCHours(0, 0, 0, 0);
  date.setUTCFullYear(year, month - 1, day);
  if (date.getUTCFullYear() !== year || date.getUTCMonth() !== month - 1 || date.getUTCDate() !== day) {
    throw new Error(`${label} is not a real calendar date.`);
  }
  return Math.floor(date.getTime() / 86400000);
}

export function dateFromNumber(dayNumber) {
  return new Date(dayNumber * 86400000).toISOString().slice(0, 10);
}

export function addCalendarDays(value, days) {
  const start = dateNumber(value, "Resignation date");
  if (!Number.isInteger(days) || days < 0 || days > 36500) {
    throw new Error("Notice days must be a whole number from 0 to 36,500.");
  }
  return dateFromNumber(start + days);
}

export function finiteNumber(value, label, { min = 0, max = Infinity } = {}) {
  if (value === "" || value === null || value === undefined || !Number.isFinite(Number(value))) {
    throw new Error(`${label} is required and must be a number.`);
  }
  const number = Number(value);
  if (number < min || number > max) throw new Error(`${label} must be between ${min} and ${max}.`);
  return number;
}
