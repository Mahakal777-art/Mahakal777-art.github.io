import test from "node:test";
import assert from "node:assert/strict";
import { readdir, readFile } from "node:fs/promises";
import { join } from "node:path";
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
    assert.ok(html.includes(`<meta name="google-adsense-account" content="${SITE.adsense}">`), `${page} is missing the account meta`);
    assert.equal(html.split(`adsbygoogle.js?client=${SITE.adsense}`).length - 1, 1, `${page} must have one AdSense script`);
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
    assert.ok(html.includes("OWNER TO REVIEW"), `${guide} is missing its review marker`);
    assert.match(html, /Worked example/i, `${guide} is missing a worked example`);
  }
});
