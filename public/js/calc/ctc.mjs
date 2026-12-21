import { finiteNumber } from "./dates.mjs";

export function sumCTC(components) {
  if (!Array.isArray(components) || components.length === 0) throw new Error("Add at least one compensation component.");
  return components.reduce((sum, item, index) => sum + finiteNumber(item, `Component ${index + 1}`), 0);
}

export function ctcAfterHike(currentCTC, hikePct) {
  const current = finiteNumber(currentCTC, "Current CTC");
  const hike = finiteNumber(hikePct, "Hike percentage", { max: 10000 });
  return Math.round((current * (1 + hike / 100) + Number.EPSILON) * 100) / 100;
}
