import test from "node:test";
import assert from "node:assert/strict";
import { calculateSalary } from "../public/js/calc/salary.mjs";
import { calculateExperience } from "../public/js/calc/experience.mjs";
import { calculateNotice } from "../public/js/calc/notice.mjs";
import { ctcAfterHike, sumCTC } from "../public/js/calc/ctc.mjs";

test("salary breakup matches the specified annual CTC example", () => {
  const result = calculateSalary({
    ctc: 1200000, basicPct: 50, hraPct: 40, employerPfPct: 12, gratuityPct: 4.81,
    insurance: 0, employeePfPct: 12, professionalTax: 2500
  });
  assert.equal(result.basic, 600000);
  assert.equal(result.employerPf, 72000);
  assert.equal(result.gratuity, 28860);
  assert.equal(result.gross, 1099140);
  assert.equal(result.hra, 240000);
  assert.equal(result.specialAllowance, 259140);
  assert.equal(result.inHandBeforeTax, 1024640);
});

test("experience dates decompose to 3 years, 2 months and 5 days", () => {
  const result = calculateExperience([{ startDate: "2020-01-15", endDate: "2023-03-20" }], "2023-03-20");
  assert.deepEqual([result.years, result.months, result.days], [3, 2, 5]);
});

test("notice period adds 90 calendar days", () => {
  const result = calculateNotice({ resignationDate: "2026-12-21", noticeDays: 90 });
  assert.equal(result.lastWorkingDay, "2027-03-21");
});

test("overlapping job periods are not double counted", () => {
  const result = calculateExperience([
    { startDate: "2020-01-01", endDate: "2021-01-01" },
    { startDate: "2020-06-01", endDate: "2021-06-01" }
  ], "2021-06-02");
  assert.equal(result.mergedPeriods, 1);
  assert.equal(result.totalDays, 517);
});

test("CTC component sum and hike reject empty or negative values", () => {
  assert.equal(sumCTC([100, 250, 0]), 350);
  assert.equal(ctcAfterHike(100000, 10), 110000);
  assert.throws(() => sumCTC([10, ""]), /required/);
  assert.throws(() => ctcAfterHike(-1, 5), /between/);
});

test("invalid dates and impossible salary structures return clear errors", () => {
  assert.throws(() => calculateExperience([{ startDate: "2020-02-30", endDate: "2021-01-01" }]), /real calendar date/);
  assert.throws(() => calculateSalary({
    ctc: 100, basicPct: 80, hraPct: 80, employerPfPct: 12, gratuityPct: 4.81,
    insurance: 0, employeePfPct: 12, professionalTax: 2500
  }), /negative salary component/);
});
