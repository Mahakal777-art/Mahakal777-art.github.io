export const RESUME_TEMPLATES = Object.freeze([
  { id: "simple-professional", label: "Simple professional" },
  { id: "modern-corporate", label: "Modern corporate" },
  { id: "it-support", label: "IT support / service desk" },
  { id: "application-support", label: "Application support / production support" },
  { id: "fresher", label: "Fresher resume" }
]);
const TEMPLATE_IDS = new Set(RESUME_TEMPLATES.map((item) => item.id));
const MAX_ENTRIES = 30;
const clean = (value, max = 3000) => typeof value === "string" ? value.trim().slice(0, max) : "";
const lineItems = (value, max = 30) => typeof value === "string"
  ? value.split(/\r?\n|,/).map((item) => clean(item, 180)).filter(Boolean).slice(0, max)
  : [];

function normalizeEntries(value, fields) {
  if (!Array.isArray(value)) return [];
  return value.slice(0, MAX_ENTRIES).map((item) => {
    const source = item && typeof item === "object" && !Array.isArray(item) ? item : {};
    return Object.fromEntries(fields.map(([key, limit]) => [key, clean(source[key], limit)]));
  }).filter((item) => Object.values(item).some(Boolean));
}
function legacyEntry(fields, value, key) {
  const content = clean(value, 5000);
  if (!content) return [];
  const empty = Object.fromEntries(fields.map(([field]) => [field, ""]));
  empty[key] = content;
  return [empty];
}
export function createEmptyResume() {
  return {
    name: "", title: "", email: "", phone: "", city: "", website: "", summary: "",
    experience: [], education: [], skills: [], certifications: [], projects: [], achievements: [],
    template: "simple-professional"
  };
}
export function normalizeResume(input) {
  const source = input && typeof input === "object" && !Array.isArray(input) ? input : {};
  const experienceFields = [["role", 140], ["company", 140], ["location", 120], ["startDate", 20], ["endDate", 20], ["description", 3000]];
  const educationFields = [["qualification", 160], ["institution", 180], ["location", 120], ["year", 40], ["details", 1500]];
  const certificationFields = [["name", 180], ["issuer", 160], ["year", 40]];
  const projectFields = [["name", 180], ["description", 2500], ["link", 500]];
  const achievementFields = [["description", 1200]];
  const experienceInput = Array.isArray(source.experienceEntries) ? source.experienceEntries : Array.isArray(source.experience) ? source.experience : null;
  const educationInput = Array.isArray(source.educationEntries) ? source.educationEntries : Array.isArray(source.education) ? source.education : null;
  const certificationInput = Array.isArray(source.certificationEntries) ? source.certificationEntries : Array.isArray(source.certifications) ? source.certifications : null;
  const projectInput = Array.isArray(source.projectEntries) ? source.projectEntries : Array.isArray(source.projects) ? source.projects : null;
  const achievementInput = Array.isArray(source.achievementItems) ? source.achievementItems : Array.isArray(source.achievements) ? source.achievements : null;
  const skillInput = Array.isArray(source.skillItems) ? source.skillItems : Array.isArray(source.skills) ? source.skills : null;
  const skills = (skillInput
    ? skillInput.map((item) => clean(typeof item === "string" ? item : item?.name, 180))
    : lineItems(source.skills)).filter(Boolean).slice(0, MAX_ENTRIES);
  const experience = experienceInput ? normalizeEntries(experienceInput, experienceFields) : legacyEntry(experienceFields, source.experience, "description");
  const education = educationInput ? normalizeEntries(educationInput, educationFields) : legacyEntry(educationFields, source.education, "details");
  const certifications = certificationInput ? normalizeEntries(certificationInput, certificationFields) : lineItems(source.certifications).map((name) => ({ name, issuer: "", year: "" }));
  const projects = projectInput ? normalizeEntries(projectInput, projectFields) : legacyEntry(projectFields, source.projects, "description");
  const achievements = achievementInput ? normalizeEntries(achievementInput, achievementFields) : lineItems(source.achievements).map((description) => ({ description }));
  return {
    name: clean(source.name, 180), title: clean(source.title, 140), email: clean(source.email, 254),
    phone: clean(source.phone, 32), city: clean(source.city || source.location, 120), website: clean(source.website, 500),
    summary: clean(source.summary, 2500), experience, education, skills, certifications, projects, achievements,
    template: TEMPLATE_IDS.has(source.template) ? source.template : "simple-professional"
  };
}
function experienceText(item) {
  const heading = [item.role, item.company].filter(Boolean).join(" — ");
  const dates = [item.startDate, item.endDate].filter(Boolean).join(" – ");
  return [heading, [item.location, dates].filter(Boolean).join(" · "), item.description].filter(Boolean).join("\n");
}
function educationText(item) {
  return [item.qualification, [item.institution, item.location, item.year].filter(Boolean).join(" · "), item.details].filter(Boolean).join("\n");
}
function projectText(item) {
  return [item.name, item.description, item.link].filter(Boolean).join("\n");
}
function certificationText(item) {
  return [item.name, [item.issuer, item.year].filter(Boolean).join(" · ")].filter(Boolean).join("\n");
}
export function toStorageResume(input) {
  const resume = normalizeResume(input);
  return {
    ...resume, location: resume.city,
    skills: resume.skills.join("\n"),
    experience: resume.experience.map(experienceText).filter(Boolean).join("\n\n"),
    education: resume.education.map(educationText).filter(Boolean).join("\n\n"),
    certifications: resume.certifications.map(certificationText).filter(Boolean).join("\n\n"),
    projects: resume.projects.map(projectText).filter(Boolean).join("\n\n"),
    achievements: resume.achievements.map((item) => item.description).filter(Boolean).join("\n"),
    skillItems: resume.skills, experienceEntries: resume.experience, educationEntries: resume.education,
    certificationEntries: resume.certifications, projectEntries: resume.projects, achievementItems: resume.achievements
  };
}
export function isValidEmail(value) {
  const email = clean(value, 254);
  return email.length > 0 && /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/u.test(email);
}
export function isValidIndianPhone(value) {
  const raw = clean(value, 32);
  if (!raw) return false;
  let digits = raw.replace(/\D/g, "");
  if (digits.length === 12 && digits.startsWith("91")) digits = digits.slice(2);
  return digits.length === 10 && /^[6-9]\d{9}$/.test(digits);
}
