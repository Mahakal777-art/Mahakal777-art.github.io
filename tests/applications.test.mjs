import test from "node:test";
import assert from "node:assert/strict";
import { filterApplications, isValidApplications, normalizeApplication, normalizeApplications, summarizeApplications } from "../public/js/applications.mjs";

const sample = (overrides = {}) => ({ id: "a1", company: "Acme", role: "Support Analyst", status: "Applied", appliedDate: "2026-12-22", ...overrides });

test("normalizes application text and preserves supported fields", () => {
  const item = normalizeApplication(sample({ notes: "  Round one  ", salary: "600000", url: "https://example.com/job" }));
  assert.equal(item.notes, "Round one");
  assert.equal(item.salary, 600000);
  assert.equal(item.url, "https://example.com/job");
});

test("requires company and role", () => {
  assert.throws(() => normalizeApplication(sample({ company: " " })), /Company and role/);
  assert.throws(() => normalizeApplication(sample({ role: "" })), /Company and role/);
});

test("rejects unsafe job URLs and invalid dates", () => {
  assert.throws(() => normalizeApplication(sample({ url: "javascript:alert(1)" })), /http or https/);
  assert.throws(() => normalizeApplication(sample({ appliedDate: "22-12-2026" })), /valid date/);
  assert.throws(() => normalizeApplication(sample({ appliedDate: "2026-02-31" })), /valid date/);
});

test("validates imported records and duplicate IDs", () => {
  assert.equal(normalizeApplications([sample()]).length, 1);
  assert.equal(isValidApplications([sample()]), true);
  assert.equal(isValidApplications([{ company: "missing ID" }]), false);
  assert.equal(isValidApplications([{ ...sample(), status: "unknown" }]), false);
  assert.throws(() => normalizeApplications([sample(), sample()]), /unique ID/);
  assert.throws(() => normalizeApplications("bad"), /list/);
});

test("filters by status and searchable company, role, location and notes", () => {
  const records = [sample(), sample({ id: "a2", company: "Beta", role: "Engineer", status: "Interview", notes: "Pune" })];
  assert.equal(filterApplications(records, { status: "Interview" }).length, 1);
  assert.equal(filterApplications(records, { query: "pune" }).length, 1);
});

test("summarizes active pipeline, interviews, offers and due follow-ups", () => {
  const records = [
    sample({ followUpDate: "2026-12-21" }),
    sample({ id: "a2", status: "Interview" }),
    sample({ id: "a3", status: "Offer", followUpDate: "2026-12-01" }),
    sample({ id: "a4", status: "Rejected" })
  ];
  const result = summarizeApplications(records);
  assert.deepEqual(result, { total: 4, active: 3, interviews: 1, offers: 1, followUpsDue: 1 });
});
