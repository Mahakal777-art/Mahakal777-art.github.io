import test from "node:test";
import assert from "node:assert/strict";
import { readdir, readFile } from "node:fs/promises";
import { join, relative, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { SITE } from "../site.config.mjs";

async function filesUnder(directory) {
  const files = [];
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    const path = join(directory, entry.name);
    if (entry.isDirectory()) files.push(...await filesUnder(path));
    else files.push(path);
  }
  return files;
}

test("public files contain no unrendered {brand} placeholder", async () => {
  const files = await filesUnder(fileURLToPath(new URL("../public/", import.meta.url)));
  const matches = [];
  for (const file of files) {
    const content = await readFile(file, "utf8");
    if (content.includes("{brand}")) matches.push(file);
  }
  assert.deepEqual(matches, []);
});
test("every HTML page has static AdSense account metadata and script", async () => {
  const pages = (await filesUnder(fileURLToPath(new URL("../public/", import.meta.url)))).filter((path) => path.endsWith(".html"));
  for (const page of pages) {
    const html = await readFile(page, "utf8");
    assert.ok(html.includes('<meta name="google-adsense-account" content="' + SITE.adsense + '">'), page + " is missing the account meta");
    assert.equal(html.split("adsbygoogle.js?client=" + SITE.adsense).length - 1, 1, page + " must have one AdSense script");
  }
});
test("brand and contact email are present in every static HTML page", async () => {
  const pages = (await filesUnder(fileURLToPath(new URL("../public/", import.meta.url)))).filter((path) => path.endsWith(".html"));
  for (const page of pages) {
    const html = await readFile(page, "utf8");
    assert.match(html, /<title>[^<]*\| NaukriKit India<\/title>/, page + " has no static brand in its title");
    assert.ok(html.includes("hemant@shivgangaconsulting.in"), page + " has no static contact email");
    assert.ok(html.includes("data-site-brand>NaukriKit India</span>"), page + " has no static brand text");
  }
});
test("ads.txt has the configured publisher record", async () => {
  const record = await readFile(new URL("../public/ads.txt", import.meta.url), "utf8");
  assert.equal(record, "google.com, pub-4183895966428727, DIRECT, f08c47fec0942fa0\n");
});
test("all eight guides are marked for owner review and include examples", async () => {
  const guides = await filesUnder(fileURLToPath(new URL("../public/guides/", import.meta.url)));
  assert.equal(guides.filter((path) => path.endsWith(".html")).length, 8);
  for (const guide of guides.filter((path) => path.endsWith(".html"))) {
    const html = await readFile(guide, "utf8");
    assert.ok(html.includes("OWNER TO REVIEW"), guide + " is missing its review marker");
    assert.match(html, /Worked example/i, guide + " is missing a worked example");
  }
});
test("HTML canonicals and sitemap use extensionless routes", async () => {
  const root = fileURLToPath(new URL("../public/", import.meta.url));
  const pages = (await filesUnder(root)).filter((path) => path.endsWith(".html"));
  for (const page of pages) {
    const html = await readFile(page, "utf8");
    assert.doesNotMatch(html, /href="\/[^\"]+\.html(?:[?#\"])/i, page + " has an internal HTML link");
    if (page.endsWith(sep + "404.html")) continue;
    const rel = relative(root, page).replaceAll(sep, "/");
    const route = rel === "index.html" ? "/" : "/" + rel.replace(/\.html$/i, "");
    assert.ok(html.includes('<link rel="canonical" href="' + SITE.origin + route + '">'), page + " has the wrong canonical");
  }
  const sitemap = await readFile(new URL("../public/sitemap.xml", import.meta.url), "utf8");
  assert.doesNotMatch(sitemap, /<loc>[^<]+\.html<\/loc>/i);
});
test("all static internal links resolve to a public page or asset", async () => {
  const root = fileURLToPath(new URL("../public/", import.meta.url));
  const files = await filesUnder(root);
  const publicPaths = new Set(files.map((file) => "/" + relative(root, file).replaceAll(sep, "/")));
  for (const page of files.filter((file) => file.endsWith(".html"))) {
    const html = await readFile(page, "utf8");
    for (const [, href] of html.matchAll(/\bhref="([^"#]+(?:#[^"]*)?)"/gi)) {
      if (/^(?:https?:|mailto:|tel:|data:)/i.test(href)) continue;
      const pathname = new URL(href, "https://site.test/").pathname;
      const candidates = pathname === "/" ? ["/index.html"] : pathname.endsWith("/") ? [pathname + "index.html"] : [pathname, pathname + ".html"];
      assert.ok(candidates.some((candidate) => publicPaths.has(candidate)), page + " links to missing " + href);
    }
  }
});
test("resume print rules use A4 output and hide editor controls", async () => {
  const resume = await readFile(new URL("../public/resume.html", import.meta.url), "utf8");
  const styles = await readFile(new URL("../public/css/resume-builder.css", import.meta.url), "utf8");
  const script = await readFile(new URL("../public/js/resume-ui.js", import.meta.url), "utf8");
  assert.doesNotMatch(resume + script, /Your Name/);
  assert.match(styles, /@page\s*\{\s*size:\s*A4/i);
  assert.match(styles, /body\.resume-page form[^}]*display:\s*none/i);
  assert.match(styles, /body\.resume-page \.resume-preview[^}]*box-shadow:\s*none/i);
  assert.match(script, /window\.print\(\)/);
  assert.match(script, /Your resume preview will appear here/);
  assert.match(resume, /data-field="name"/);
  assert.match(resume, /data-field="title"/);
  assert.match(resume, /data-field="city"/);
});
test("resume builder keeps the route, legacy ATS fields and offline assets", async () => {
  const page = await readFile(new URL("../public/resume.html", import.meta.url), "utf8");
  const home = await readFile(new URL("../public/index.html", import.meta.url), "utf8");
  const builder = await readFile(new URL("../public/js/resume-builder.mjs", import.meta.url), "utf8");
  const ui = await readFile(new URL("../public/js/resume-ui.js", import.meta.url), "utf8");
  const worker = await readFile(new URL("../public/sw.js", import.meta.url), "utf8");
  assert.match(home, /href="\/resume"/);
  assert.match(page, /id="resume-form"/);
  assert.match(page, /href="\/"/);
  assert.match(builder, /location: resume\.city/);
  assert.match(builder, /experience: resume\.experience\.map/);
  assert.match(builder, /skills: resume\.skills\.join/);
  assert.match(ui, /saveData\("resume"/);
  assert.match(ui, /removeSaved\("resume"\)/);
  for (const asset of ["/resume", "/css/resume-builder.css", "/js/resume-builder.mjs", "/js/resume-ui.js"]) {
    assert.ok(worker.includes(asset), "offline shell is missing " + asset);
  }
});
test("mobile resume workspace provides an edit/preview switch and long-text wrapping", async () => {
  const styles = await readFile(new URL("../public/css/resume-builder.css", import.meta.url), "utf8");
  const page = await readFile(new URL("../public/resume.html", import.meta.url), "utf8");
  assert.match(page, /data-resume-view="edit"/);
  assert.match(page, /data-resume-view="preview"/);
  assert.match(styles, /@media \(max-width: 899px\)/);
  assert.match(styles, /@media \(max-width: 420px\)/);
  assert.match(styles, /overflow-wrap:\s*anywhere/);
  assert.match(styles, /\.resume-layout\[data-mobile-view="edit"\]/);
  assert.match(styles, /\.resume-layout\[data-mobile-view="preview"\]/);
});
test("browser UI scripts never use innerHTML", async () => {
  const scripts = (await filesUnder(fileURLToPath(new URL("../public/js/", import.meta.url)))).filter((path) => /\.(?:js|mjs)$/.test(path));
  for (const script of scripts) assert.doesNotMatch(await readFile(script, "utf8"), /\.innerHTML\b/, script + " uses innerHTML");
});
test("job application tracker is linked, private, and included in offline assets", async () => {
  const page = await readFile(new URL("../public/applications.html", import.meta.url), "utf8");
  const home = await readFile(new URL("../public/index.html", import.meta.url), "utf8");
  const switchPage = await readFile(new URL("../public/my-job-switch.html", import.meta.url), "utf8");
  const storage = await readFile(new URL("../public/js/storage.js", import.meta.url), "utf8");
  const worker = await readFile(new URL("../public/sw.js", import.meta.url), "utf8");
  assert.match(page, /data-applications/);
  assert.match(page, /applications-ui\.js/);
  assert.match(page, /applications\.css/);
  assert.match(page, /Your records stay in this browser/);
  assert.match(home, /href="\/applications"/);
  assert.match(switchPage, /href="\/applications"/);
  assert.match(storage, /"applications"/);
  for (const asset of ["/applications", "/css/applications.css", "/js/applications.mjs", "/js/applications-ui.js"]) {
    assert.ok(worker.includes(asset), "offline shell is missing " + asset);
  }
});
test("resume keyword checker is linked, local-only and available offline", async () => {
  const page = await readFile(new URL("../public/ats-checker.html", import.meta.url), "utf8");
  const home = await readFile(new URL("../public/index.html", import.meta.url), "utf8");
  const resume = await readFile(new URL("../public/resume.html", import.meta.url), "utf8");
  const worker = await readFile(new URL("../public/sw.js", import.meta.url), "utf8");
  assert.match(page, /Keyword coverage only/);
  assert.match(page, /ats-checker-ui\.js/);
  assert.match(page, /Your text stays in this browser tab/);
  assert.match(home, /href="\/ats-checker"/);
  assert.match(resume, /href="\/ats-checker"/);
  for (const asset of ["/ats-checker", "/css/ats-checker.css", "/js/ats-checker.mjs", "/js/ats-checker-ui.js"]) {
    assert.ok(worker.includes(asset), "offline shell is missing " + asset);
  }
});
