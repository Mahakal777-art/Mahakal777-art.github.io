import test from "node:test";
import assert from "node:assert/strict";
import { analyzeKeywordCoverage, extractKeywords } from "../public/js/ats-checker.mjs";

test("extracts relevant unique keywords and ignores common filler", () => {
  const terms = extractKeywords("We are looking for SQL, Linux, SQL and strong communication skills.");
  assert.deepEqual(terms.map((item) => item.term), ["sql", "communication", "linux"]);
});

test("calculates deterministic keyword coverage", () => {
  const result = analyzeKeywordCoverage(
    "Production support engineer with SQL and Linux monitoring experience.",
    "Production support SQL Linux UNIX incident management monitoring."
  );
  assert.equal(result.score, 63);
  assert.deepEqual(result.matched, ["linux", "monitoring", "production", "sql", "support"]);
  assert.ok(result.missing.includes("unix"));
  assert.ok(result.missing.includes("incident"));
});

test("returns zero coverage when the description has no usable terms", () => {
  const result = analyzeKeywordCoverage("My resume text", "the and or but with for");
  assert.equal(result.score, 0);
  assert.equal(result.totalCount, 0);
});

test("requires both input documents", () => {
  assert.throws(() => analyzeKeywordCoverage("", "SQL support"), /both your resume text/);
});
