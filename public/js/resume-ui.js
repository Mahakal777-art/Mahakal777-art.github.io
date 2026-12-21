import { readSaved, saveData } from "./storage.js";

const form = document.querySelector("#resume-form");
if (form) {
  const fields = [...form.querySelectorAll("[name]")];
  const saved = readSaved("resume");
  fields.forEach((field) => { if (typeof saved[field.name] === "string") field.value = saved[field.name]; });
  const progress = document.querySelector("#resume-progress");
  const progressText = document.querySelector("#resume-completion");
  const value = (name) => form.elements[name].value.trim();
  const update = () => {
    saveData("resume", Object.fromEntries(fields.map((field) => [field.name, field.value])));
    const completed = fields.filter((field) => field.value.trim()).length;
    progress.value = completed;
    progressText.textContent = `${completed}/${fields.length}`;
    const coach = document.querySelector("#resume-next-step");
    const advice = [
      [!value("name"), "Add your name to start."],
      [!value("email") && !value("phone"), "Add at least one contact method."],
      [!value("summary"), "Write a short summary for the role you want."],
      [!value("skills"), "List skills that match the role."],
      [!value("experience") && !value("projects"), "Add a role or project with specific work you did."],
      [!value("education"), "Add your education details if you want them included."]
    ].find(([missing]) => missing);
    coach.textContent = advice ? advice[1] : "Your details are filled. Review the preview before printing.";
    const text = (key, content) => {
      const output = document.querySelector(`[data-preview="${key}"]`);
      output.textContent = content;
      const section = output.closest("section");
      if (section) section.hidden = !content;
      if (key === "contact") output.hidden = !content;
    };
    text("name", value("name"));
    text("summary", value("summary"));
    text("skills", value("skills"));
    text("experience", value("experience"));
    text("projects", value("projects"));
    text("education", value("education"));
    const contact = [value("email"), value("phone"), value("location"), value("website")].filter(Boolean).join(" · ");
    text("contact", contact);
  };
  fields.forEach((field) => field.addEventListener("input", update));
  update();
  document.querySelector("#print-resume").addEventListener("click", () => window.print());
}
