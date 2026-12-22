import { isValidApplications } from "./applications.mjs";

const PREFIX = "naukrikit:";

export function readSaved(key, fallback = {}) {
  try {
    const raw = localStorage.getItem(PREFIX + key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}
export function saveData(key, value) {
  try {
    localStorage.setItem(PREFIX + key, JSON.stringify(value));
    const meaningful = (item) => typeof item === "string" ? item.trim().length > 0 : typeof item === "number" ? item > 0 : item === true || (item && typeof item === "object" && Object.values(item).some(meaningful));
    if (meaningful(value)) {
      localStorage.setItem(PREFIX + "task-completed", "true");
      if (typeof document !== "undefined") document.dispatchEvent(new Event("naukrikit:task-completed"));
    }
    return true;
  } catch { return false; }
}
export function removeSaved(key) {
  if (typeof key !== "string" || !/^[a-z0-9:-]+$/i.test(key)) return false;
  try { localStorage.removeItem(PREFIX + key); return true; } catch { return false; }
}
export function hasCompletedTask() {
  try { return localStorage.getItem(PREFIX + "task-completed") === "true"; } catch { return false; }
}
export function isHintDismissed() {
  try { return localStorage.getItem(PREFIX + "hint-dismissed") === "true"; } catch { return false; }
}
export function setHintDismissed(value) {
  try { localStorage.setItem(PREFIX + "hint-dismissed", value ? "true" : "false"); return true; } catch { return false; }
}
export function getThemePreference() {
  try {
    const saved = JSON.parse(localStorage.getItem(PREFIX + "theme") || "null");
    return saved === "light" || saved === "dark" ? saved : "system";
  } catch { return "system"; }
}
export function setThemePreference(value) {
  if (!["light", "dark", "system"].includes(value)) return false;
  try { localStorage.setItem(PREFIX + "theme", JSON.stringify(value)); return true; } catch { return false; }
}
export function exportSavedData() {
  try {
    const entries = {};
    for (let i = 0; i < localStorage.length; i += 1) {
      const key = localStorage.key(i);
      if (!key?.startsWith(PREFIX) || key.endsWith("task-completed") || key.endsWith("hint-dismissed")) continue;
      entries[key.slice(PREFIX.length)] = JSON.parse(localStorage.getItem(key));
    }
    return { version: 1, exportedAt: new Date().toISOString(), entries };
  } catch { return null; }
}
export function importSavedData(bundle) {
  const allowed = new Set(["resume", "cover-letter", "checklist", "experience", "job-switch", "offers", "applications", "theme", "calculator:salary", "calculator:notice", "calculator:ctc"]);
  if (!bundle || bundle.version !== 1 || !bundle.entries || typeof bundle.entries !== "object" || Array.isArray(bundle.entries)) return false;
  const entries = Object.entries(bundle.entries);
  if (entries.some(([key, value]) => {
    if (!allowed.has(key)) return true;
    if (key === "experience") return !Array.isArray(value);
    if (key === "applications") return !isValidApplications(value);
    if (key === "theme") return !["light", "dark", "system"].includes(value);
    return !value || typeof value !== "object" || Array.isArray(value);
  })) return false;
  try {
    for (const [key, value] of entries) localStorage.setItem(PREFIX + key, JSON.stringify(value));
    localStorage.setItem(PREFIX + "task-completed", "true");
    if (typeof document !== "undefined") document.dispatchEvent(new Event("naukrikit:task-completed"));
    return true;
  } catch { return false; }
}
export function clearSavedData() {
  try {
    for (let i = localStorage.length - 1; i >= 0; i -= 1) {
      const key = localStorage.key(i);
      if (key?.startsWith(PREFIX)) localStorage.removeItem(key);
    }
  } catch { return false; }
  return true;
}
