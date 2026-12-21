import { calculateSalary } from "./calc/salary.mjs";
import { readSaved } from "./storage.js";

const field = document.querySelector("#quick-ctc");
const amount = document.querySelector("#quick-monthly");
const note = document.querySelector("#quick-note");
if (field && amount && note) {
  const money = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 });
  const updateEstimate = () => {
    if (!field.value || !field.validity.valid) {
      amount.textContent = "Enter CTC";
      note.textContent = "Estimate excludes income tax.";
      return;
    }
    try {
      const output = calculateSalary({ ctc: field.value, basicPct: 50, hraPct: 40, employerPfPct: 12, gratuityPct: 4.81, insurance: 0, employeePfPct: 12, professionalTax: 2500 });
      amount.textContent = money.format(output.inHandBeforeTax / 12);
      note.textContent = `${money.format(output.inHandBeforeTax)} estimated per year before income tax.`;
    } catch {
      amount.textContent = "Check the amount";
      note.textContent = "Enter a positive annual CTC.";
    }
  };
  field.addEventListener("input", updateEstimate);
  document.querySelectorAll("[data-ctc-preset]").forEach((button) => button.addEventListener("click", () => {
    field.value = button.dataset.ctcPreset;
    updateEstimate();
    field.focus();
  }));
}

const resume = readSaved("resume");
const checklist = readSaved("checklist");
const resumeFields = ["name", "email", "phone", "location", "website", "summary", "skills", "experience", "projects", "education"];
const resumeDone = resumeFields.filter((key) => typeof resume[key] === "string" && resume[key].trim()).length;
const checklistDone = Object.values(checklist).filter((value) => value === true).length;
const progressCard = document.querySelector("#home-progress");
if (progressCard && (resumeDone || checklistDone)) {
  progressCard.hidden = false;
  const greeting = document.querySelector("#home-greeting");
  const firstName = typeof resume.name === "string" ? resume.name.trim().split(/\s+/)[0] : "";
  greeting.textContent = firstName ? `Your next move, ${firstName}` : "Your next move, at your pace";
  document.querySelector("#home-progress-copy").textContent = `Resume ${resumeDone}/10 fields · Interview checklist ${checklistDone}/7 items complete.`;
  const next = document.querySelector("#home-next-step");
  next.href = resumeDone < 10 ? "/resume" : "/checklist";
  next.textContent = resumeDone < 10 ? "Continue your resume" : checklistDone < 7 ? "Continue your checklist" : "Review your job switch plan";
  if (resumeDone === 10 && checklistDone === 7) next.href = "/my-job-switch";
}
