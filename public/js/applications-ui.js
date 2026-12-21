import { filterApplications, normalizeApplication, normalizeApplications, summarizeApplications, APPLICATION_STATUSES } from "./applications.mjs";
import { readSaved, saveData } from "./storage.js";

const root = document.querySelector("[data-applications]");
if (root) {
  const form = root.querySelector("#application-form");
  const list = root.querySelector("#application-list");
  const search = root.querySelector("#application-search");
  const statusFilter = root.querySelector("#application-filter");
  const status = root.querySelector("#application-status");
  let records = [];
  try { records = normalizeApplications(readSaved("applications", [])); } catch { records = []; }

  const formatDate = (value) => value ? new Intl.DateTimeFormat("en-IN", { dateStyle: "medium" }).format(new Date(value + "T00:00:00")) : "Not set";
  const money = (value) => value == null ? "Salary not added" : new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(value) + " / year";
  const save = () => {
    if (!saveData("applications", records)) {
      status.textContent = "Browser storage is unavailable. Export your data before leaving.";
      return false;
    }
    status.textContent = "Saved privately in this browser.";
    return true;
  };
  const updateSummary = () => {
    const summary = summarizeApplications(records);
    root.querySelector('[data-count="total"]').textContent = summary.total;
    root.querySelector('[data-count="active"]').textContent = summary.active;
    root.querySelector('[data-count="interviews"]').textContent = summary.interviews;
    root.querySelector('[data-count="followups"]').textContent = summary.followUpsDue;
    root.querySelector("#application-empty").hidden = records.length > 0;
  };
  const render = () => {
    const visible = filterApplications(records, { query: search.value, status: statusFilter.value });
    list.replaceChildren();
    for (const record of visible) {
      const article = document.createElement("article");
      article.className = "application-card";
      const heading = document.createElement("div");
      heading.className = "application-card-heading";
      const title = document.createElement("div");
      const h3 = document.createElement("h3");
      h3.textContent = record.role;
      const company = document.createElement("p");
      company.className = "muted";
      company.textContent = record.company + (record.location ? " · " + record.location : "");
      title.append(h3, company);
      const badge = document.createElement("span");
      badge.className = "application-status";
      badge.textContent = record.status;
      heading.append(title, badge);
      const meta = document.createElement("p");
      meta.className = "application-meta";
      meta.textContent = [money(record.salary), record.workMode, "Applied: " + formatDate(record.appliedDate), record.followUpDate ? "Follow-up: " + formatDate(record.followUpDate) : ""].filter(Boolean).join(" · ");
      article.append(heading, meta);
      if (record.notes) {
        const notes = document.createElement("p");
        notes.textContent = record.notes;
        article.append(notes);
      }
      const actions = document.createElement("div");
      actions.className = "application-actions";
      if (record.url) {
        const link = document.createElement("a");
        link.href = record.url;
        link.target = "_blank";
        link.rel = "noopener noreferrer";
        link.textContent = "Open job link";
        actions.append(link);
      }
      const select = document.createElement("select");
      select.setAttribute("aria-label", "Update status for " + record.company + " " + record.role);
      for (const item of APPLICATION_STATUSES) {
        const option = document.createElement("option");
        option.value = item;
        option.textContent = item;
        option.selected = item === record.status;
        select.append(option);
      }
      select.addEventListener("change", () => {
        records = records.map((entry) => entry.id === record.id ? { ...entry, status: select.value, updatedAt: new Date().toISOString() } : entry);
        save(); render();
      });
      const remove = document.createElement("button");
      remove.type = "button";
      remove.className = "button secondary";
      remove.textContent = "Delete";
      remove.addEventListener("click", () => {
        records = records.filter((entry) => entry.id !== record.id);
        save(); render();
      });
      actions.append(select, remove);
      article.append(actions);
      list.append(article);
    }
    root.querySelector("#application-no-results").hidden = visible.length > 0 || records.length === 0;
    updateSummary();
  };

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    if (!form.reportValidity()) return;
    if (records.length >= 1000) { status.textContent = "The local tracker limit is 1,000 applications. Export and archive older records."; return; }
    const data = Object.fromEntries(new FormData(form));
    try {
      const record = normalizeApplication(data);
      record.id = crypto.randomUUID();
      records = [record, ...records];
      save();
      form.reset();
      render();
    } catch (error) { status.textContent = error.message; }
  });
  search.addEventListener("input", render);
  statusFilter.addEventListener("change", render);
  root.querySelector("#application-export").addEventListener("click", () => {
    const payload = { product: "NaukriKit India", type: "applications", version: 1, exportedAt: new Date().toISOString(), applications: records };
    const url = URL.createObjectURL(new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" }));
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "naukrikit-applications.json";
    anchor.click();
    URL.revokeObjectURL(url);
    status.textContent = "Application tracker exported.";
  });
  root.querySelector("#application-import").addEventListener("change", async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    try {
      if (file.size > 1000000) throw new Error("File must be under 1 MB.");
      const payload = JSON.parse(await file.text());
      if (payload?.product !== "NaukriKit India" || payload?.type !== "applications" || payload?.version !== 1) throw new Error("This is not a NaukriKit applications export.");
      const incoming = normalizeApplications(payload.applications);
      const merged = new Map(records.map((item) => [item.id, item]));
      for (const item of incoming) if (!merged.has(item.id)) merged.set(item.id, item);
      if (merged.size > 1000) throw new Error("Import would exceed the 1,000 application limit.");
      records = [...merged.values()];
      save(); render();
      status.textContent = incoming.length + " imported records checked; duplicates were skipped.";
    } catch (error) { status.textContent = error.message || "Could not import this file."; }
    event.target.value = "";
  });
  render();
}
