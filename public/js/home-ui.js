import { calculateSalary } from "./calc/salary.mjs";
import { readSaved, saveData } from "./storage.js";

const money = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 });
const field = document.querySelector("#quick-ctc");
const amount = document.querySelector("#quick-monthly");
const note = document.querySelector("#quick-note");
if (field && amount && note) {
  const savedValue = readSaved("calculator:salary");
  const savedSalary = savedValue && typeof savedValue === "object" && !Array.isArray(savedValue) ? savedValue : {};
  if (["string", "number"].includes(typeof savedSalary.ctc) && Number(savedSalary.ctc) > 0) field.value = savedSalary.ctc;
  const updateEstimate = (persist = false) => {
    if (!field.value || !field.validity.valid) {
      amount.textContent = "Enter your CTC";
      note.textContent = "Before income tax · estimate only";
      return;
    }
    try {
      const output = calculateSalary({ ctc: field.value, basicPct: 50, hraPct: 40, employerPfPct: 12, gratuityPct: 4.81, insurance: 0, employeePfPct: 12, professionalTax: 2500 });
      amount.textContent = money.format(output.inHandBeforeTax / 12);
      note.textContent = `${money.format(output.inHandBeforeTax)} per year · before income tax`;
      if (persist) saveData("calculator:salary", { ...savedSalary, ctc: field.value });
    } catch {
      amount.textContent = "Check the amount";
      note.textContent = "Enter a positive annual CTC.";
    }
  };
  field.addEventListener("input", () => updateEstimate(true));
  document.querySelectorAll("[data-ctc-preset]").forEach((button) => button.addEventListener("click", () => {
    field.value = button.dataset.ctcPreset;
    updateEstimate(true);
    field.focus();
  }));
  updateEstimate();
}

const savedResume = readSaved("resume");
const savedChecks = readSaved("checklist");
const resume = savedResume && typeof savedResume === "object" && !Array.isArray(savedResume) ? savedResume : {};
const checklist = savedChecks && typeof savedChecks === "object" && !Array.isArray(savedChecks) ? savedChecks : {};
const resumeFields = ["name", "email", "phone", "location", "website", "summary", "skills", "experience", "projects", "education"];
const resumeDone = resumeFields.filter((key) => typeof resume[key] === "string" && resume[key].trim()).length;
const checklistDone = Math.min(Object.values(checklist).filter((value) => value === true).length, 7);
const completed = resumeDone + checklistDone;
const meter = document.querySelector("#home-progress-meter");
if (meter) meter.value = completed;
const count = document.querySelector("#home-progress-count");
if (count) count.textContent = `${completed} of 17`;
const greeting = document.querySelector("#home-greeting");
const copy = document.querySelector("#home-progress-copy");
const next = document.querySelector("#home-next-step");
const firstName = typeof resume.name === "string" ? resume.name.trim().split(/\s+/)[0] : "";
if (greeting && copy && next) {
  if (completed === 0) {
    greeting.textContent = "A little progress is still progress.";
    copy.textContent = "Start with one useful step. Your work is saved in this browser.";
    next.href = "/resume";
    next.textContent = "Begin with my resume →";
  } else if (resumeDone < 10) {
    greeting.textContent = firstName ? `Pick up where you left off, ${firstName}.` : "Pick up where you left off.";
    copy.textContent = `Resume ${resumeDone}/10 fields · interview checklist ${checklistDone}/7 items.`;
    next.href = "/resume";
    next.textContent = "Continue my resume →";
  } else if (checklistDone < 7) {
    greeting.textContent = "Your resume is ready for the next step.";
    copy.textContent = `Resume ${resumeDone}/10 fields · interview checklist ${checklistDone}/7 items.`;
    next.href = "/checklist";
    next.textContent = "Continue my interview plan →";
  } else {
    greeting.textContent = "You’ve covered the essentials.";
    copy.textContent = "Take a breath, then review the dates and details of your next move.";
    next.href = "/my-job-switch";
    next.textContent = "Review my job-switch plan →";
  }
}
