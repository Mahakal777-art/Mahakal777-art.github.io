import { readSaved, saveData } from "./storage.js";

const form = document.querySelector("#letter-form");
if (form) {
  const fields = [...form.querySelectorAll("[name]")];
  const starter = "Dear Hiring Manager,\n\nI am writing to apply for the role. I am interested in the opportunity and would welcome a conversation about how my experience and skills may fit your team's needs.\n\nThank you for your consideration.\n\nSincerely,";
  const saved = readSaved("cover-letter");
  fields.forEach((field) => { if (typeof saved[field.name] === "string") field.value = saved[field.name]; });
  if (!form.elements.letterBody.value) form.elements.letterBody.value = starter;
  const val = (name) => form.elements[name].value.trim();
  const preview = (name, text) => {
    const output = document.querySelector(`[data-letter="${name}"]`);
    output.textContent = text;
    if (["sender", "senderEmail", "date", "company"].includes(name)) output.hidden = !text;
  };
  const update = () => {
    saveData("cover-letter", Object.fromEntries(fields.map((field) => [field.name, field.value])));
    preview("sender", val("sender"));
    preview("senderEmail", val("senderEmail"));
    preview("date", val("letterDate"));
    preview("company", [val("company"), val("role")].filter(Boolean).join(" · "));
    preview("greeting", val("manager") ? `Dear ${val("manager")},` : "Dear Hiring Manager,");
    preview("body", val("letterBody").replace(/^Dear (Hiring Manager|.+?),\s*/i, ""));
  };
  fields.forEach((field) => field.addEventListener("input", update));
  fields.forEach((field) => field.addEventListener("change", update));
  update();
  function completeLetter() {
    const body = val("letterBody").replace(/^Dear (Hiring Manager|.+?),\s*/i, "");
    return [val("sender"), val("senderEmail"), val("letterDate"), val("company"), val("manager") ? `Dear ${val("manager")},` : "Dear Hiring Manager,", body].filter(Boolean).join("\n\n");
  }
  document.querySelector("#copy-letter").addEventListener("click", async () => {
    const status = document.querySelector("#letter-status");
    try {
      await navigator.clipboard.writeText(completeLetter());
      status.textContent = "Letter copied.";
    } catch {
      const copyField = document.createElement("textarea");
      copyField.value = completeLetter();
      copyField.setAttribute("readonly", "");
      copyField.style.position = "fixed";
      copyField.style.left = "-10000px";
      document.body.append(copyField);
      copyField.select();
      const copied = document.execCommand("copy");
      copyField.remove();
      status.textContent = copied ? "Letter copied." : "Copy is unavailable. Select the preview and copy it.";
    }
  });
  document.querySelector("#print-letter").addEventListener("click", () => window.print());
}
