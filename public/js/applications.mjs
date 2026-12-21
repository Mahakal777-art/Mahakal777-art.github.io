export const APPLICATION_STATUSES = Object.freeze(["Saved", "Applied", "Assessment", "Interview", "Offer", "Rejected", "Withdrawn"]);
const MAX_APPLICATIONS = 1000;
const text = (value, max = 200) => typeof value === "string" ? value.trim().slice(0, max) : "";

export function normalizeApplication(input) {
  if (!input || typeof input !== "object" || Array.isArray(input)) throw new TypeError("Enter valid application details.");
  const company = text(input.company, 100);
  const role = text(input.role, 120);
  if (input.status != null && input.status !== "" && !APPLICATION_STATUSES.includes(input.status)) throw new TypeError("Choose a supported application stage.");
  const status = APPLICATION_STATUSES.includes(input.status) ? input.status : "Saved";
  const appliedDate = text(input.appliedDate, 10);
  const followUpDate = text(input.followUpDate, 10);
  const url = text(input.url, 500);
  if (!company || !role) throw new TypeError("Company and role are required.");
  for (const date of [appliedDate, followUpDate]) {
    if (date && (!/^\d{4}-\d{2}-\d{2}$/.test(date) || Number.isNaN(Date.parse(date)) || new Date(date + "T00:00:00Z").toISOString().slice(0, 10) !== date)) throw new TypeError("Use a valid date.");
  }
  if (url) {
    let parsed;
    try { parsed = new URL(url); } catch { throw new TypeError("Enter a valid job link."); }
    if (!["http:", "https:"].includes(parsed.protocol)) throw new TypeError("Job links must use http or https.");
  }
  const salary = input.salary === "" || input.salary == null ? null : Number(input.salary);
  if (salary !== null && (!Number.isFinite(salary) || salary < 0 || salary > 1000000000)) throw new TypeError("Enter a valid annual CTC.");
  return {
    id: text(input.id, 80) || "",
    company, role, location: text(input.location, 100),
    workMode: ["On-site", "Hybrid", "Remote"].includes(input.workMode) ? input.workMode : "",
    salary, status, appliedDate, followUpDate, url,
    notes: text(input.notes, 1000),
    updatedAt: text(input.updatedAt, 40) || new Date().toISOString()
  };
}

export function normalizeApplications(value) {
  if (!Array.isArray(value) || value.length > MAX_APPLICATIONS) throw new TypeError("Application data must be a list of up to 1,000 records.");
  const seen = new Set();
  return value.map((item) => {
    const record = normalizeApplication(item);
    if (!record.id || seen.has(record.id)) throw new TypeError("Every application needs a unique ID.");
    seen.add(record.id);
    return record;
  });
}

export function isValidApplications(value) {
  try { normalizeApplications(value); return true; } catch { return false; }
}

export function summarizeApplications(records) {
  const summary = { total: records.length, active: 0, interviews: 0, offers: 0, followUpsDue: 0 };
  const now = new Date();
  const today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
  for (const record of records) {
    if (!["Rejected", "Withdrawn"].includes(record.status)) summary.active += 1;
    if (record.status === "Interview" || record.status === "Assessment") summary.interviews += 1;
    if (record.status === "Offer") summary.offers += 1;
    if (record.followUpDate && record.followUpDate <= today && !["Rejected", "Withdrawn", "Offer"].includes(record.status)) summary.followUpsDue += 1;
  }
  return summary;
}

export function filterApplications(records, { query = "", status = "All" } = {}) {
  const needle = text(query, 120).toLocaleLowerCase("en-IN");
  return records.filter((record) => (status === "All" || record.status === status) &&
    (!needle || [record.company, record.role, record.location, record.notes].some((value) => String(value ?? "").toLocaleLowerCase("en-IN").includes(needle))));
}
