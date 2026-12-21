import { calculateExperience } from "./calc/experience.mjs";
import { readSaved, saveData } from "./storage.js";

const form = document.querySelector("#experience-form");
if (form) {
  const list = document.querySelector("#job-periods");
  const result = document.querySelector("#experience-result");
  let nextId = 0;
  const rowData = (row) => ({
    startDate: row.querySelector("[data-start]").value,
    endDate: row.querySelector("[data-end]").value,
    currentlyWorking: row.querySelector("[data-current]").checked
  });
  const save = () => saveData("experience", [...list.querySelectorAll(".job-row")].map(rowData));
  const today = () => {
    const date = new Date();
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
  };
  function updateExperience() {
    const rows = [...list.querySelectorAll(".job-row")];
    if (!form.checkValidity()) {
      result.replaceChildren();
      const heading = document.createElement("h2");
      heading.textContent = "Total experience";
      const hint = document.createElement("p");
      hint.className = "result-hero result-prompt";
      hint.textContent = "Complete the job dates";
      const note = document.createElement("p");
      note.className = "result-label";
      note.textContent = "Overlapping periods count once.";
      result.append(heading, hint, note);
      return;
    }
    try {
      const output = calculateExperience(rows.map(rowData), today());
      result.replaceChildren();
      const heading = document.createElement("h2");
      heading.textContent = "Total experience";
      const figure = document.createElement("p");
      figure.className = "result-hero result-prompt";
      figure.textContent = `${output.years}y ${output.months}m ${output.days}d`;
      const note = document.createElement("p");
      note.className = "result-label";
      note.textContent = `${output.totalDays} days · overlapping periods merged`;
      result.append(heading, figure, note);
    } catch (error) {
      result.replaceChildren();
      const message = document.createElement("p");
      message.className = "error";
      message.textContent = error.message;
      result.append(message);
    }
  }
  function updateRemoveButtons() {
    const rows = [...list.querySelectorAll(".job-row")];
    rows.forEach((row) => { row.querySelector("[data-remove]").disabled = rows.length === 1; });
  }
  function addRow(data = {}) {
    const id = nextId++;
    const row = document.createElement("fieldset");
    row.className = "job-row";
    const legend = document.createElement("legend");
    legend.textContent = `Job period ${id + 1}`;
    row.append(legend);
    const startLabel = document.createElement("label");
    startLabel.htmlFor = `job-start-${id}`;
    startLabel.textContent = "Start date";
    const start = document.createElement("input");
    start.id = `job-start-${id}`;
    start.type = "date";
    start.required = true;
    start.dataset.start = "true";
    start.value = data.startDate || "";
    const currentLabel = document.createElement("label");
    currentLabel.htmlFor = `job-current-${id}`;
    currentLabel.textContent = "Currently working here";
    const current = document.createElement("input");
    current.id = `job-current-${id}`;
    current.type = "checkbox";
    current.dataset.current = "true";
    current.checked = data.currentlyWorking === true;
    const currentWrap = document.createElement("div");
    currentWrap.append(currentLabel, current);
    const endLabel = document.createElement("label");
    endLabel.htmlFor = `job-end-${id}`;
    endLabel.textContent = "End date (exclusive)";
    const end = document.createElement("input");
    end.id = `job-end-${id}`;
    end.type = "date";
    end.dataset.end = "true";
    end.value = data.endDate || "";
    const endWrap = document.createElement("div");
    endWrap.append(endLabel, end);
    const remove = document.createElement("button");
    remove.type = "button";
    remove.textContent = "Remove period";
    remove.dataset.remove = "true";
    remove.addEventListener("click", () => { row.remove(); updateRemoveButtons(); save(); updateExperience(); });
    const sync = () => { endWrap.hidden = current.checked; end.required = !current.checked; };
    current.addEventListener("change", () => { sync(); save(); updateExperience(); });
    row.addEventListener("input", () => { save(); updateExperience(); });
    row.append(startLabel, start, currentWrap, endWrap, remove);
    list.append(row);
    sync();
    updateRemoveButtons();
    updateExperience();
  }

  const saved = readSaved("experience", []);
  if (Array.isArray(saved) && saved.length) saved.forEach(addRow);
  else addRow();
  document.querySelector("#add-job").addEventListener("click", () => addRow());
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    if (!form.reportValidity()) return;
    updateExperience();
    save();
  });
}
