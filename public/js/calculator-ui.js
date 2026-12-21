import { calculateNotice } from "./calc/notice.mjs";
import { calculateSalary } from "./calc/salary.mjs";
import { ctcAfterHike, sumCTC } from "./calc/ctc.mjs";
import { readSaved, saveData } from "./storage.js";

const form = document.querySelector("[data-calculator]");
if (form) {
  const type = form.dataset.calculator;
  const result = document.querySelector("#calculator-result");
  const money = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 2 });
  const fields = [...form.elements].filter((field) => field.name);
  const saved = readSaved(`calculator:${type}`);
  for (const field of fields) {
    if (Object.hasOwn(saved, field.name)) {
      if (field.type === "checkbox") field.checked = saved[field.name] === true;
      else field.value = String(saved[field.name]);
    }
  }
  const buyoutFields = form.querySelector("[data-buyout-fields]");
  const syncBuyout = () => { if (buyoutFields) buyoutFields.hidden = !form.elements.buyout.checked; };
  syncBuyout();
  const values = () => Object.fromEntries(fields.map((field) => [field.name, field.type === "checkbox" ? field.checked : field.value]));
  const persist = () => saveData(`calculator:${type}`, values());
  form.addEventListener("input", persist);
  form.addEventListener("change", () => { syncBuyout(); persist(); });

  function render(lines, isError = false) {
    result.replaceChildren();
    result.hidden = false;
    for (const [index, line] of lines.entries()) {
      const p = document.createElement("p");
      p.textContent = line;
      if (isError) p.className = "error";
      else if (index === 0) p.className = "result-hero result-prompt";
      result.append(p);
    }
  }

  function showPrompt(headingText, figureText, noteText) {
    result.replaceChildren();
    result.hidden = false;
    const heading = document.createElement("h2");
    heading.textContent = headingText;
    const figure = document.createElement("p");
    figure.className = "result-hero result-prompt";
    figure.textContent = figureText;
    const note = document.createElement("p");
    note.className = "result-label";
    note.textContent = noteText;
    result.append(heading, figure, note);
  }

  function renderSalary(output) {
    result.replaceChildren();
    const heading = document.createElement("h2");
    heading.textContent = "Estimated monthly in-hand";
    const figure = document.createElement("p");
    figure.className = "result-hero";
    figure.textContent = money.format(output.inHandBeforeTax / 12);
    const label = document.createElement("p");
    label.className = "result-label";
    label.textContent = `${money.format(output.inHandBeforeTax)} per year · before income tax · estimate only`;
    const rows = document.querySelector("#salary-breakdown");
    rows.replaceChildren();
    const items = [
      ["Basic", output.basic], ["HRA", output.hra], ["Special allowance", output.specialAllowance],
      ["Employer PF", output.employerPf], ["Gratuity", output.gratuity], ["Insurance", output.insurance],
      ["Employee PF", output.employeePf], ["Professional tax", output.professionalTax]
    ];
    for (const [name, value] of items) {
      const row = document.createElement("div");
      row.className = "breakdown-row";
      const title = document.createElement("span");
      title.textContent = name;
      const track = document.createElement("span");
      track.className = "breakdown-track";
      const fill = document.createElement("span");
      fill.className = "breakdown-fill";
      fill.style.width = `${Math.min(100, Math.max(value > 0 ? 2 : 0, value / output.ctc * 100))}%`;
      track.append(fill);
      const formatted = document.createElement("span");
      formatted.textContent = money.format(value);
      row.append(title, track, formatted);
      rows.append(row);
    }
    result.append(heading, figure, label);
  }

  const updateLive = () => {
    persist();
    const data = values();
    try {
      if (type === "salary") {
        if (form.checkValidity()) renderSalary(calculateSalary(data));
        else showPrompt("Estimated monthly in-hand", data.ctc ? "Check the entered values" : "Enter your annual CTC", "Before income tax · estimate only");
      }
      if (type === "notice") {
        if (data.resignationDate && data.noticeDays !== "" && form.checkValidity()) {
          const output = calculateNotice(data);
          render([`Last working day: ${output.lastWorkingDay}`,
            ...(output.buyoutEstimate === null ? [] : [`Buyout estimate: ${money.format(output.buyoutEstimate)}`])]);
        } else showPrompt("Last working day", "Enter a date and notice period", "The resignation date is day zero.");
      }
      if (type === "ctc") {
        const components = [data.component1, data.component2, data.component3, data.component4].filter((value) => value !== "");
        const hasHike = data.currentCTC !== "" && data.hikePct !== "";
        if (components.length || hasHike) {
          const lines = [];
          if (components.length) lines.push(`Sum of compensation components: ${money.format(sumCTC(components))}`);
          if (hasHike) lines.push(`New CTC after hike: ${money.format(ctcAfterHike(data.currentCTC, data.hikePct))}`);
          render(lines);
        } else showPrompt("CTC estimate", "Enter offer details", "Estimate only.");
      }
    } catch (error) { render([error.message], true); }
  };

  form.addEventListener("input", updateLive);
  form.addEventListener("change", updateLive);
  updateLive();
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    if (!form.reportValidity()) return;
    try {
      const data = values();
      if (type === "notice") {
        const output = calculateNotice(data);
        render([`Estimated last working day: ${output.lastWorkingDay}`,
          ...(output.buyoutEstimate === null ? [] : [`Estimated buyout amount: ${money.format(output.buyoutEstimate)}`])]);
      } else if (type === "salary") {
        const output = calculateSalary(data);
        renderSalary(output);
      } else {
        const components = [data.component1, data.component2, data.component3, data.component4].filter((v) => v !== "");
        const lines = [];
        if (components.length) lines.push(`Sum of compensation components: ${money.format(sumCTC(components))}`);
        if (data.currentCTC !== "" && data.hikePct !== "") lines.push(`New CTC after hike: ${money.format(ctcAfterHike(data.currentCTC, data.hikePct))}`);
        if (!lines.length) throw new Error("Enter at least one component, or enter both current CTC and hike percentage.");
        render(lines);
      }
      persist();
    } catch (error) {
      render([error.message], true);
    }
  });
}
