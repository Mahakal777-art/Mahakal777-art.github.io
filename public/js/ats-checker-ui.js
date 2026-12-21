import { analyzeKeywordCoverage } from "./ats-checker.mjs";
import { readSaved } from "./storage.js";

const form = document.querySelector("#ats-form");
if (form) {
  const resumeField = form.elements.resumeText;
  const jobField = form.elements.jobDescription;
  const status = document.querySelector("#ats-status");
  const results = document.querySelector("#ats-results");
  const savedButton = document.querySelector("#use-saved-resume");
  savedButton.addEventListener("click", () => {
    const saved = readSaved("resume", {});
    const fields = ["name", "email", "phone", "location", "summary", "skills", "experience", "projects", "education"];
    const text = fields.map((key) => typeof saved[key] === "string" ? saved[key].trim() : "").filter(Boolean).join("\n\n");
    if (!text) {
      status.textContent = "No saved resume details found in this browser. Build a resume first or paste your text.";
      return;
    }
    resumeField.value = text;
    status.textContent = "Saved resume details loaded. Review the text before checking.";
  });

  const renderTerms = (target, terms, emptyText) => {
    target.replaceChildren();
    if (!terms.length) {
      const item = document.createElement("li");
      item.textContent = emptyText;
      target.append(item);
      return;
    }
    for (const term of terms) {
      const item = document.createElement("li");
      item.textContent = term;
      target.append(item);
    }
  };

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    if (!form.reportValidity()) return;
    try {
      const result = analyzeKeywordCoverage(resumeField.value, jobField.value);
      document.querySelector("#ats-score").textContent = result.score + "%";
      document.querySelector("#ats-progress").value = result.score;
      document.querySelector("#ats-matched-count").textContent = result.matchedCount + " of " + result.totalCount + " keywords found";
      renderTerms(document.querySelector("#ats-matched"), result.matched, "No matching keywords found.");
      renderTerms(document.querySelector("#ats-missing"), result.missing, "No missing keywords in the selected set.");
      results.hidden = false;
      status.textContent = "Keyword coverage calculated locally. No text was uploaded or saved.";
    } catch (error) {
      results.hidden = true;
      status.textContent = error.message;
    }
  });
}
