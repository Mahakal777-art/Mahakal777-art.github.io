import test from "node:test";
import assert from "node:assert/strict";
import { createEmptyResume, isValidEmail, isValidIndianPhone, normalizeResume, RESUME_TEMPLATES, toStorageResume } from "../public/js/resume-builder.mjs";

test("provides five distinct professional resume templates", () => {
  assert.equal(RESUME_TEMPLATES.length, 5);
  assert.equal(new Set(RESUME_TEMPLATES.map((item) => item.id)).size, 5);
  assert.ok(RESUME_TEMPLATES.some((item) => item.id === "it-support"));
  assert.ok(RESUME_TEMPLATES.some((item) => item.id === "application-support"));
  assert.ok(RESUME_TEMPLATES.some((item) => item.id === "fresher"));
});
test("creates an empty resume without sample personal data", () => {
  const resume = createEmptyResume();
  assert.equal(resume.name, "");
  assert.equal(resume.email, "");
  assert.equal(resume.template, "simple-professional");
  assert.deepEqual(resume.experience, []);
  assert.deepEqual(resume.skills, []);
});
test("migrates previous single-text resume fields without losing ATS compatibility", () => {
  const migrated = normalizeResume({
    name: "Hemant Patil", location: "Pune", skills: "Linux\nSQL\nIncident Management",
    experience: "Supported banking applications and monitored production incidents.",
    education: "Bachelor of Commerce", projects: "Created a local job tracking workflow."
  });
  assert.equal(migrated.city, "Pune");
  assert.deepEqual(migrated.skills, ["Linux", "SQL", "Incident Management"]);
  assert.equal(migrated.experience[0].description, "Supported banking applications and monitored production incidents.");
  assert.equal(migrated.education[0].details, "Bachelor of Commerce");
  assert.equal(migrated.projects[0].description, "Created a local job tracking workflow.");
  const saved = toStorageResume(migrated);
  assert.equal(saved.location, "Pune");
  assert.match(saved.experience, /banking applications/);
  assert.match(saved.skills, /Incident Management/);
  assert.match(saved.projects, /job tracking workflow/);
});
test("normalizes structured work, education, certification, project and achievement entries", () => {
  const resume = normalizeResume({
    title: "Application Support Analyst", city: "Nashik", template: "application-support",
    experienceEntries: [{ role: "Support Engineer", company: "Example Bank", startDate: "2022-01", description: "Resolved priority incidents." }],
    educationEntries: [{ qualification: "B.Com.", institution: "City College", year: "2021" }],
    skillItems: ["Linux", "SQL", "Marathi communication"],
    certificationEntries: [{ name: "ITIL Foundation", issuer: "PeopleCert", year: "2024" }],
    projectEntries: [{ name: "Ops dashboard", description: "Created an incident dashboard.", link: "https://example.com/project" }],
    achievementItems: [{ description: "Improved documented handover quality." }]
  });
  assert.equal(resume.experience[0].company, "Example Bank");
  assert.equal(resume.education[0].qualification, "B.Com.");
  assert.deepEqual(resume.skills, ["Linux", "SQL", "Marathi communication"]);
  assert.equal(resume.certifications[0].issuer, "PeopleCert");
  assert.equal(resume.projects[0].name, "Ops dashboard");
  assert.equal(resume.achievements[0].description, "Improved documented handover quality.");
  assert.equal(resume.template, "application-support");
});
test("preserves Marathi and English text and long names", () => {
  const longName = "हेमंत भगवत पाटील — Enterprise Application Support and Production Operations Specialist";
  const resume = normalizeResume({ name: longName, summary: "उत्पादन सहाय्य आणि incident management अनुभव." });
  assert.equal(resume.name, longName);
  assert.match(resume.summary, /incident management/);
  assert.equal(toStorageResume(resume).name, longName);
});
test("limits repeaters and trims oversized input safely", () => {
  const resume = normalizeResume({
    name: "A".repeat(250), skillItems: Array.from({ length: 40 }, (_, index) => "Skill " + index),
    experienceEntries: Array.from({ length: 40 }, (_, index) => ({ role: "Role " + index, description: "Work" }))
  });
  assert.equal(resume.name.length, 180);
  assert.equal(resume.skills.length, 30);
  assert.equal(resume.experience.length, 30);
});
test("falls back to a supported template for unknown identifiers", () => {
  assert.equal(normalizeResume({ template: "untrusted-template" }).template, "simple-professional");
});
test("validates common Indian email and mobile-number formats", () => {
  assert.equal(isValidEmail("candidate@example.in"), true);
  assert.equal(isValidEmail("not-an-email"), false);
  assert.equal(isValidEmail("candidate @example.in"), false);
  assert.equal(isValidIndianPhone("9876543210"), true);
  assert.equal(isValidIndianPhone("+91 98765 43210"), true);
  assert.equal(isValidIndianPhone("91-98765-43210"), true);
  assert.equal(isValidIndianPhone("1234567890"), false);
  assert.equal(isValidIndianPhone("98765"), false);
});
test("serializes entries into legacy plain-text fields for ATS checker imports", () => {
  const saved = toStorageResume({
    name: "Candidate", city: "Pune", skills: ["Linux", "SQL"],
    experience: [{ role: "Support Analyst", company: "Bank", description: "Incident triage and monitoring." }],
    education: [{ qualification: "B.Com.", institution: "College" }],
    projects: [{ name: "Status dashboard", description: "Built a local dashboard." }],
    achievements: [{ description: "Resolved 100 documented incidents." }]
  });
  assert.equal(typeof saved.skills, "string");
  assert.equal(typeof saved.experience, "string");
  assert.equal(typeof saved.education, "string");
  assert.equal(typeof saved.projects, "string");
  assert.match(saved.experience, /Support Analyst/);
  assert.match(saved.education, /College/);
  assert.match(saved.projects, /local dashboard/);
  assert.match(saved.achievements, /100 documented incidents/);
  assert.equal(saved.experienceEntries.length, 1);
  assert.equal(saved.skillItems.length, 2);
});
