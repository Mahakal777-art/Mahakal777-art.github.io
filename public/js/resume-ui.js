import { readSaved, removeSaved, saveData } from "./storage.js";
import { createEmptyResume, isValidEmail, isValidIndianPhone, normalizeResume, RESUME_TEMPLATES, toStorageResume } from "./resume-builder.mjs";

const form = document.querySelector("#resume-form");
if (form) {
  const layout = document.querySelector("#resume-layout");
  const preview = document.querySelector("#resume-preview");
  const status = document.querySelector("#resume-status");
  const progress = document.querySelector("#resume-progress");
  const progressText = document.querySelector("#resume-completion");
  const coach = document.querySelector("#resume-next-step");
  const repeaterTypes = ["experience", "education", "skills", "certifications", "projects", "achievements"];
  const repeaterConfig = {
    experience: { title: "Work experience", fields: [
      ["role", "Job title", "text", 140, "e.g. IT Support Engineer"], ["company", "Employer", "text", 140, "Company name"],
      ["location", "Location", "text", 120, "Pune / Remote"], ["startDate", "Start month", "month", 20, ""],
      ["endDate", "End month", "month", 20, "Leave blank if current"],
      ["description", "Responsibilities and results", "textarea", 3000, "Describe work you did, tools used and measurable outcomes."]
    ] },
    education: { title: "Education", fields: [
      ["qualification", "Qualification", "text", 160, "B.E. / B.Com. / HSC"], ["institution", "Institution", "text", 180, "College or university"],
      ["location", "Location", "text", 120, "City"], ["year", "Year", "text", 40, "2022"],
      ["details", "Additional details", "textarea", 1500, "Specialization, grade or relevant coursework (optional)."]
    ] },
    skills: { title: "Skills", fields: [["name", "Skill", "text", 180, "e.g. Linux, SQL, Incident Management"]] },
    certifications: { title: "Certifications", fields: [
      ["name", "Certification", "text", 180, "Certification name"], ["issuer", "Issuing organization", "text", 160, "Provider"], ["year", "Year", "text", 40, "2025"]
    ] },
    projects: { title: "Projects", fields: [
      ["name", "Project name", "text", 180, "Project title"], ["description", "What you built or contributed", "textarea", 2500, "Explain your contribution and tools used."],
      ["link", "Project link (optional)", "url", 500, "https://"]
    ] },
    achievements: { title: "Achievements", fields: [["description", "Achievement", "textarea", 1200, "A verified achievement, award or measurable contribution."]] }
  };
  let resume = normalizeResume(readSaved("resume", {}));
  let nextEntryId = 0;

  function createControl(field, value) {
    const wrapper = document.createElement("div");
    wrapper.className = "resume-repeat-field";
    const label = document.createElement("label");
    const id = "resume-entry-" + (++nextEntryId);
    label.htmlFor = id;
    label.textContent = field[1];
    let control;
    if (field[2] === "textarea") {
      control = document.createElement("textarea");
      control.rows = 3;
    } else {
      control = document.createElement("input");
      control.type = field[2];
    }
    control.id = id;
    control.maxLength = field[3];
    control.dataset.entryField = field[0];
    control.value = value || "";
    if (field[2] === "url") control.inputMode = "url";
    if (field[4]) control.placeholder = field[4];
    wrapper.append(label, control);
    return wrapper;
  }

  function addEntry(type, values = {}) {
    const config = repeaterConfig[type];
    const list = form.querySelector('[data-repeater-list="' + type + '"]');
    if (!config || !list || list.children.length >= 30) return;
    const card = document.createElement("fieldset");
    card.className = "resume-repeat-card";
    const legend = document.createElement("legend");
    legend.textContent = config.title + " " + (list.children.length + 1);
    const remove = document.createElement("button");
    remove.type = "button";
    remove.className = "resume-remove-entry";
    remove.dataset.removeEntry = type;
    remove.textContent = "Remove";
    remove.setAttribute("aria-label", "Remove " + config.title.toLowerCase() + " entry " + (list.children.length + 1));
    const fields = document.createElement("div");
    fields.className = "resume-repeat-grid";
    for (const field of config.fields) fields.append(createControl(field, values[field[0]]));
    card.append(legend, remove, fields);
    list.append(card);
    updateEmptyStates();
  }

  function updateEmptyStates() {
    for (const type of repeaterTypes) {
      const list = form.querySelector('[data-repeater-list="' + type + '"]');
      const empty = form.querySelector('[data-repeater-empty="' + type + '"]');
      if (list && empty) empty.hidden = list.children.length > 0;
    }
  }

  function readEntries(type) {
    const list = form.querySelector('[data-repeater-list="' + type + '"]');
    if (!list) return [];
    return [...list.querySelectorAll(".resume-repeat-card")].map((card) => {
      return Object.fromEntries([...card.querySelectorAll("[data-entry-field]")].map((field) => [field.dataset.entryField, field.value]));
    }).filter((entry) => Object.values(entry).some((value) => String(value || "").trim()));
  }

  function collectResume() {
    const fields = Object.fromEntries([...form.querySelectorAll("[data-field]")].map((field) => [field.dataset.field, field.value]));
    const entries = Object.fromEntries(repeaterTypes.map((type) => [type, readEntries(type)]));
    entries.skillItems = entries.skills.map((item) => item.name);
    delete entries.skills;
    entries.experienceEntries = entries.experience;
    entries.educationEntries = entries.education;
    entries.certificationEntries = entries.certifications;
    entries.projectEntries = entries.projects;
    entries.achievementItems = entries.achievements;
    delete entries.experience;
    delete entries.education;
    delete entries.certifications;
    delete entries.projects;
    delete entries.achievements;
    return normalizeResume({ ...fields, ...entries });
  }

  function appendText(parent, tag, className, value) {
    if (!value) return null;
    const element = document.createElement(tag);
    if (className) element.className = className;
    element.textContent = value;
    parent.append(element);
    return element;
  }
  function makeSection(title, className) {
    const element = document.createElement("section");
    element.className = "resume-section " + (className || "");
    appendText(element, "h2", "", title);
    return element;
  }
  function entryBlock(parent, heading, meta, description) {
    const item = document.createElement("article");
    item.className = "resume-entry";
    appendText(item, "h3", "", heading);
    appendText(item, "p", "resume-entry-meta", meta);
    appendText(item, "p", "resume-entry-copy", description);
    parent.append(item);
  }
  function monthLabel(value) {
    if (!value || !/^\d{4}-\d{2}$/.test(value)) return value || "";
    const parts = value.split("-");
    return new Intl.DateTimeFormat("en-IN", { month: "short", year: "numeric" }).format(new Date(Number(parts[0]), Number(parts[1]) - 1, 1));
  }

  function renderPreview(model) {
    preview.replaceChildren();
    const keys = ["experience", "education", "skills", "certifications", "projects", "achievements"];
    const hasEntries = keys.some((key) => model[key].length);
    const hasContent = [model.name, model.title, model.email, model.phone, model.city, model.website, model.summary].some(Boolean) || hasEntries;
    if (!hasContent) {
      const empty = document.createElement("div");
      empty.className = "resume-empty";
      appendText(empty, "strong", "", "Your resume preview will appear here.");
      appendText(empty, "p", "", "Add your name, contact details and experience. Changes appear here automatically.");
      preview.append(empty);
      return;
    }
    const sheet = document.createElement("div");
    sheet.className = "resume-sheet template-" + model.template;
    const header = document.createElement("header");
    header.className = "resume-sheet-header";
    appendText(header, "h1", "resume-person-name", model.name);
    appendText(header, "p", "resume-person-title", model.title);
    appendText(header, "p", "resume-contact-line", [model.email, model.phone, model.city, model.website].filter(Boolean).join("  •  "));
    sheet.append(header);

    if (model.summary) {
      const block = makeSection("Professional summary", "resume-summary");
      appendText(block, "p", "resume-entry-copy", model.summary);
      sheet.append(block);
    }
    if (model.experience.length) {
      const block = makeSection("Work experience", "resume-experience");
      for (const item of model.experience) {
        const title = [item.role, item.company].filter(Boolean).join(" — ") || item.description.slice(0, 70);
        const dates = [monthLabel(item.startDate), monthLabel(item.endDate) || (item.startDate ? "Present" : "")].filter(Boolean).join(" – ");
        entryBlock(block, title, [item.location, dates].filter(Boolean).join(" · "), item.description);
      }
      sheet.append(block);
    }
    if (model.education.length) {
      const block = makeSection("Education", "resume-education");
      for (const item of model.education) {
        const title = item.qualification || item.institution || item.details.slice(0, 70);
        entryBlock(block, title, [item.institution, item.location, item.year].filter(Boolean).join(" · "), item.details);
      }
      sheet.append(block);
    }
    if (model.skills.length) {
      const block = makeSection("Skills", "resume-skills");
      const list = document.createElement("ul");
      list.className = "resume-skill-list";
      for (const skill of model.skills) appendText(list, "li", "", skill);
      block.append(list);
      sheet.append(block);
    }
    if (model.certifications.length) {
      const block = makeSection("Certifications", "resume-certifications");
      for (const item of model.certifications) entryBlock(block, item.name, [item.issuer, item.year].filter(Boolean).join(" · "), "");
      sheet.append(block);
    }
    if (model.projects.length) {
      const block = makeSection("Projects", "resume-projects");
      for (const item of model.projects) entryBlock(block, item.name, item.link, item.description);
      sheet.append(block);
    }
    if (model.achievements.length) {
      const block = makeSection("Achievements", "resume-achievements");
      const list = document.createElement("ul");
      list.className = "resume-achievement-list";
      for (const item of model.achievements) appendText(list, "li", "", item.description);
      block.append(list);
      sheet.append(block);
    }
    preview.append(sheet);
  }

  function updateCompletion(model) {
    const checks = [
      Boolean(model.name), Boolean(model.title), Boolean(model.email || model.phone), Boolean(model.city),
      Boolean(model.summary), Boolean(model.experience.length), Boolean(model.education.length),
      Boolean(model.skills.length), Boolean(model.certifications.length), Boolean(model.projects.length),
      Boolean(model.achievements.length), Boolean(model.website)
    ];
    const completed = checks.filter(Boolean).length;
    progress.max = checks.length;
    progress.value = completed;
    progressText.textContent = completed + "/" + checks.length;
    const next = [
      [!model.name, "Add your full name to start."],
      [!model.title, "Add the professional title you are targeting."],
      [!model.email && !model.phone, "Add at least one valid contact method."],
      [!model.summary, "Write a concise professional summary."],
      [!model.skills.length, "Add skills relevant to the role."],
      [!model.experience.length && !model.projects.length, "Add experience or a project. Freshers can start with projects."],
      [!model.education.length, "Add your education details."]
    ].find((item) => item[0]);
    coach.textContent = next ? next[1] : "Your details are ready to review. Check dates and claims before printing.";
  }

  function validateContactFields() {
    const email = form.querySelector('[data-field="email"]');
    const phone = form.querySelector('[data-field="phone"]');
    email.setCustomValidity(email.value.trim() && !isValidEmail(email.value) ? "Enter a valid email address." : "");
    phone.setCustomValidity(phone.value.trim() && !isValidIndianPhone(phone.value) ? "Enter a valid Indian mobile number, such as +91 98765 43210." : "");
  }

  function update(persist = true) {
    resume = collectResume();
    validateContactFields();
    updateCompletion(resume);
    renderPreview(resume);
    if (persist) {
      status.textContent = saveData("resume", toStorageResume(resume))
        ? "Saved only in this browser."
        : "Browser storage is unavailable. Print your resume before leaving.";
    }
    updateEmptyStates();
    return resume;
  }

  for (const field of form.querySelectorAll("[data-field]")) {
    const key = field.dataset.field;
    if (typeof resume[key] === "string") field.value = resume[key];
  }
  for (const type of repeaterTypes) {
    const items = resume[type] || [];
    (type === "skills" ? items.map((name) => ({ name })) : items).forEach((item) => addEntry(type, item));
  }

  form.addEventListener("input", (event) => {
    if (event.target.matches("[data-field], [data-entry-field]")) update(true);
  });
  form.addEventListener("change", (event) => {
    if (event.target.matches("select, input[type='month']")) update(true);
  });
  form.addEventListener("click", (event) => {
    const add = event.target.closest("[data-add-entry]");
    if (add) {
      const type = add.dataset.addEntry;
      addEntry(type);
      update(true);
      const first = form.querySelector('[data-repeater-list="' + type + '"] .resume-repeat-card [data-entry-field]');
      if (first) first.focus();
      return;
    }
    const remove = event.target.closest("[data-remove-entry]");
    if (remove) {
      remove.closest(".resume-repeat-card")?.remove();
      update(true);
    }
  });

  document.querySelectorAll("[data-resume-view]").forEach((button) => {
    button.addEventListener("click", () => {
      layout.dataset.mobileView = button.dataset.resumeView;
      document.querySelectorAll("[data-resume-view]").forEach((item) => {
        const active = item === button;
        item.setAttribute("aria-pressed", String(active));
        item.dataset.active = String(active);
      });
    });
  });
  document.querySelector("#print-resume").addEventListener("click", () => {
    update(false);
    if (!form.reportValidity()) return;
    layout.dataset.mobileView = "preview";
    window.print();
  });
  document.querySelector("#clear-resume").addEventListener("click", () => {
    if (!removeSaved("resume")) {
      status.textContent = "Could not remove saved resume data from this browser.";
      return;
    }
    form.reset();
    for (const type of repeaterTypes) form.querySelector('[data-repeater-list="' + type + '"]').replaceChildren();
    resume = createEmptyResume();
    update(false);
    status.textContent = "Resume data removed from this browser.";
  });
  update(false);
}
