import { calculateNotice } from "./calc/notice.mjs";
import { exportSavedData, importSavedData, readSaved, saveData } from "./storage.js";

const form = document.querySelector("#switch-form");
if (form) {
  const dateField = form.elements.resignationDate;
  const daysField = form.elements.noticeDays;
  const result = document.querySelector("#switch-last-day");
  const countdown = document.querySelector("#switch-countdown");
  const download = document.querySelector("#download-calendar");
  let lastDay = "";
  const saved = readSaved("job-switch");
  if (typeof saved.resignationDate === "string") dateField.value = saved.resignationDate;
  if (typeof saved.noticeDays === "string") daysField.value = saved.noticeDays;

  const displayDate = (date) => new Intl.DateTimeFormat("en-IN", { dateStyle: "long" }).format(new Date(`${date}T00:00:00`));
  const updateDate = () => {
    if (!dateField.value || daysField.value === "" || !form.checkValidity()) return;
    try {
      const data = { resignationDate: dateField.value, noticeDays: daysField.value };
      const output = calculateNotice(data);
      lastDay = output.lastWorkingDay;
      result.textContent = `Last working day: ${displayDate(lastDay)}`;
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const target = new Date(`${lastDay}T00:00:00`);
      const daysLeft = Math.round((target - today) / 86400000);
      countdown.textContent = daysLeft < 0 ? `This date was ${Math.abs(daysLeft)} days ago.` : daysLeft === 0 ? "That date is today." : `${daysLeft} days remaining.`;
      download.disabled = false;
      saveData("job-switch", data);
    } catch (error) {
      lastDay = "";
      download.disabled = true;
      result.textContent = error.message;
      countdown.textContent = "";
    }
  };
  form.addEventListener("input", () => { updateDate(); updateMilestones(); });
  form.addEventListener("submit", (event) => { event.preventDefault(); if (form.reportValidity()) updateDate(); });
  if (dateField.value && daysField.value !== "") updateDate();

  download.addEventListener("click", () => {
    if (!lastDay) return;
    const date = lastDay.replaceAll("-", "");
    const next = new Date(`${lastDay}T00:00:00`);
    next.setDate(next.getDate() + 1);
    const end = `${next.getFullYear()}${String(next.getMonth() + 1).padStart(2, "0")}${String(next.getDate()).padStart(2, "0")}`;
    const stamp = new Date().toISOString().replaceAll("-", "").replaceAll(":", "").replace(/\.\d{3}Z$/, "Z");
    const alarm = (days) => `BEGIN:VALARM\nACTION:DISPLAY\nDESCRIPTION:Last working day in ${days} days\nTRIGGER:-P${days}D\nEND:VALARM`;
    const content = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//NaukriKit India//Job switch planner//EN", "CALSCALE:GREGORIAN", "BEGIN:VEVENT", `UID:${date}@naukrikit`, `DTSTAMP:${stamp}`, `DTSTART;VALUE=DATE:${date}`, `DTEND;VALUE=DATE:${end}`, "SUMMARY:Last working day", alarm(7), alarm(1), "END:VEVENT", "END:VCALENDAR", ""].join("\r\n");
    const url = URL.createObjectURL(new Blob([content], { type: "text/calendar;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = "last-working-day-reminders.ics";
    link.click();
    URL.revokeObjectURL(url);
  });

  const checklist = readSaved("checklist");
  const completed = Object.values(checklist).filter((value) => value === true).length;
  document.querySelector("#switch-checklist-progress").textContent = `${completed} of 7 items complete`;
  document.querySelector("#switch-checklist-meter").value = Math.min(7, completed);
  const resume = readSaved("resume");
  const resumeName = typeof resume.name === "string" ? resume.name.trim() : "";
  document.querySelector("#switch-resume-status").textContent = resumeName ? `Saved resume for ${resumeName}.` : "No resume fields saved yet.";
  const setMilestone = (name, done, current) => {
    const item = document.querySelector(`[data-milestone="${name}"]`);
    item.classList.toggle("done", done);
    item.classList.toggle("current", current);
    item.querySelector("span").textContent = done ? "Done" : current ? "Next" : "Waiting";
  };
  function updateMilestones() {
    const currentResume = readSaved("resume");
    const currentChecks = readSaved("checklist");
    const dateDone = Boolean(dateField.value && daysField.value !== "" && form.checkValidity());
    const hasResume = currentResume && typeof currentResume === "object";
    const resumeReady = Boolean(hasResume && typeof currentResume.name === "string" && currentResume.name.trim() && [currentResume.email, currentResume.phone, currentResume.summary, currentResume.skills, currentResume.experience, currentResume.projects, currentResume.education].some((value) => typeof value === "string" && value.trim()));
    const interviewDone = Object.values(currentChecks).filter((value) => value === true).length === 7;
    setMilestone("date", dateDone, !dateDone);
    setMilestone("resume", resumeReady, dateDone && !resumeReady);
    setMilestone("interview", interviewDone, dateDone && resumeReady && !interviewDone);
  }
  updateMilestones();

  const transferStatus = document.querySelector("#data-transfer-status");
  document.querySelector("#export-data").addEventListener("click", () => {
    const bundle = exportSavedData();
    if (!bundle) { transferStatus.textContent = "Browser storage could not be read."; return; }
    const url = URL.createObjectURL(new Blob([JSON.stringify(bundle, null, 2)], { type: "application/json" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = "naukrikit-data.json";
    link.click();
    URL.revokeObjectURL(url);
    transferStatus.textContent = "Your local tool data was exported.";
  });
  document.querySelector("#import-data").addEventListener("click", async () => {
    const file = document.querySelector("#import-file").files?.[0];
    if (!file) { transferStatus.textContent = "Choose a JSON file to import."; return; }
    try {
      if (file.size > 1000000) throw new Error("That file is larger than 1 MB.");
      const bundle = JSON.parse(await file.text());
      transferStatus.textContent = importSavedData(bundle) ? "Data imported in this browser. Reload pages to see restored values." : "This file is not a supported NaukriKit export.";
    } catch (error) { transferStatus.textContent = error.message || "The JSON file could not be read."; }
  });
}
