import { finiteNumber } from "./dates.mjs";

const currency = (amount) => Math.round((amount + Number.EPSILON) * 100) / 100;

export function calculateSalary(input) {
  const ctc = finiteNumber(input.ctc, "Annual CTC");
  const basicPct = finiteNumber(input.basicPct, "Basic percentage", { max: 100 });
  const hraPct = finiteNumber(input.hraPct, "HRA percentage", { max: 100 });
  const employerPfPct = finiteNumber(input.employerPfPct, "Employer PF percentage", { max: 100 });
  const gratuityPct = finiteNumber(input.gratuityPct, "Gratuity percentage", { max: 100 });
  const insurance = finiteNumber(input.insurance, "Annual insurance");
  const employeePfPct = finiteNumber(input.employeePfPct, "Employee PF percentage", { max: 100 });
  const professionalTax = finiteNumber(input.professionalTax, "Annual professional tax");
  const basic = currency(ctc * basicPct / 100);
  const hra = currency(basic * hraPct / 100);
  const employerPf = currency(basic * employerPfPct / 100);
  const gratuity = currency(basic * gratuityPct / 100);
  const gross = currency(ctc - employerPf - gratuity - insurance);
  const specialAllowance = currency(gross - basic - hra);
  const employeePf = currency(basic * employeePfPct / 100);
  if (gross < 0 || specialAllowance < 0 || employeePf + professionalTax > gross) {
    throw new Error("These inputs produce a negative salary component. Check the CTC, percentages and deductions.");
  }
  return {
    ctc, basic, employerPf, gratuity, insurance, gross, hra, specialAllowance,
    employeePf, professionalTax, inHandBeforeTax: currency(gross - employeePf - professionalTax)
  };
}
