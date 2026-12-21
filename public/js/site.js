import { clearSavedData, getThemePreference, hasCompletedTask, isHintDismissed, setHintDismissed, setThemePreference } from "./storage.js";

const themeButton = document.querySelector("[data-theme-toggle]");
const root = document.documentElement;
const savedTheme = getThemePreference();
if (savedTheme !== "system") root.dataset.theme = savedTheme;
const updateThemeButton = () => {
  if (!themeButton) return;
  const dark = root.dataset.theme === "dark" || (!root.dataset.theme && matchMedia("(prefers-color-scheme: dark)").matches);
  themeButton.textContent = dark ? "Use light theme" : "Use dark theme";
  themeButton.setAttribute("aria-pressed", String(dark));
};
updateThemeButton();
if (themeButton) themeButton.addEventListener("click", () => {
  const dark = root.dataset.theme === "dark" || (!root.dataset.theme && matchMedia("(prefers-color-scheme: dark)").matches);
  const next = dark ? "light" : "dark";
  root.dataset.theme = next;
  setThemePreference(next);
  updateThemeButton();
});

const clearButton = document.querySelector("[data-clear-data]");
const clearStatus = document.querySelector("[data-clear-status]");
if (clearButton && clearStatus) clearButton.addEventListener("click", () => {
  clearStatus.textContent = clearSavedData() ? "Saved data cleared from this browser." : "Browser storage could not be cleared.";
});

const hint = document.querySelector("[data-install-hint]");
const dismissHint = document.querySelector("[data-dismiss-hint]");
const installButton = document.querySelector("[data-install-app]");
let installPrompt;
window.addEventListener("beforeinstallprompt", (event) => {
  event.preventDefault();
  installPrompt = event;
  if (installButton) installButton.hidden = false;
});
const showHint = () => { if (hint && hasCompletedTask() && !isHintDismissed()) hint.hidden = false; };
showHint();
document.addEventListener("naukrikit:task-completed", showHint);
if (dismissHint && hint) dismissHint.addEventListener("click", () => {
  setHintDismissed(true);
  hint.hidden = true;
});
if (installButton) installButton.addEventListener("click", async () => {
  if (!installPrompt) return;
  await installPrompt.prompt();
  await installPrompt.userChoice;
  installPrompt = null;
  installButton.hidden = true;
});

if ("serviceWorker" in navigator) navigator.serviceWorker.register("/sw.js").catch(() => {});
