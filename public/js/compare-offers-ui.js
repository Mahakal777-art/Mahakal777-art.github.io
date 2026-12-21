import { calculateSalary } from "./calc/salary.mjs";
import { readSaved, saveData } from "./storage.js";

const form = document.querySelector("#offers-form");
if (form) {
  const fields = [form.elements.offerA, form.elements.offerB];
  const saved = readSaved("offers");
  fields.forEach((field) => { if (typeof saved[field.name] === "string") field.value = saved[field.name]; });
  const money = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 });
  const output = (id) => document.querySelector(`#${id}`);
  const estimate = (ctc) => calculateSalary({ ctc, basicPct: 50, hraPct: 40, employerPfPct: 12, gratuityPct: 4.81, insurance: 0, employeePfPct: 12, professionalTax: 2500 });
  const update = () => {
    saveData("offers", Object.fromEntries(fields.map((field) => [field.name, field.value])));
    const results = fields.map((field) => field.value && Number(field.value) > 0 ? estimate(field.value) : null);
    for (const [index, name] of ["a", "b"].entries()) {
      output(`offer-${name}-ctc`).textContent = results[index] ? money.format(results[index].ctc) : "Enter an amount";
      output(`offer-${name}-monthly`).textContent = results[index] ? money.format(results[index].inHandBeforeTax / 12) : "—";
      const monthly = results[index] ? results[index].inHandBeforeTax / 12 : 0;
      const max = Math.max(...results.filter(Boolean).map((item) => item.inHandBeforeTax / 12), 1);
      const percent = monthly ? Math.round(monthly / max * 100) : 0;
      output(`offer-${name}-bar`).style.width = `${percent}%`;
      output(`offer-${name}-bar`).parentElement.setAttribute("aria-valuenow", String(percent));
    }
    const difference = output("offer-difference");
    if (results.every(Boolean)) {
      const amount = results[1].inHandBeforeTax / 12 - results[0].inHandBeforeTax / 12;
      difference.textContent = `Offer B is ${money.format(Math.abs(amount))} ${amount >= 0 ? "higher" : "lower"} per month before income tax, based on these assumptions.`;
    } else difference.textContent = "Enter both offers to see the estimated monthly difference.";
  };
  form.addEventListener("input", update);
  update();
}
