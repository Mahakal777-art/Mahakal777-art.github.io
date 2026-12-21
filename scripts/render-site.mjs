import { readdir, readFile, writeFile } from "node:fs/promises";
import { join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { SITE } from "../site.config.mjs";

const root = resolve(fileURLToPath(new URL("../public", import.meta.url)));
const htmlFiles = [];
async function collect(dir) {
  for (const item of await readdir(dir, { withFileTypes: true })) {
    const path = join(dir, item.name);
    if (item.isDirectory()) await collect(path);
    else if (item.name.endsWith(".html")) htmlFiles.push(path);
  }
}
const escapeHtml = (value) => value.replaceAll("&", "&amp;").replaceAll('"', "&quot;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
const brand = escapeHtml(SITE.brand);
const email = escapeHtml(SITE.email);
const header = `<header class="site-header"><div class="header-inner"><a class="brand" href="/" aria-label="${brand} home"><span class="brand-mark" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M5 18V6l7 8 7-8v12M5 6l7 4 7-4"/></svg></span><span class="brand-copy"><span class="brand-name" data-site-brand>${brand}</span><span class="brand-tagline">YOUR NEXT MOVE, IN FOCUS</span></span></a><nav class="desktop-nav" aria-label="Main navigation"><a data-nav="home" href="/">Home</a><a data-nav="tools" href="/#tools">Tools</a><a data-nav="guides" href="/guides">Guides</a></nav><div class="header-actions"><a class="header-plan" href="/my-job-switch">My plan <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14m-6-6 6 6-6 6"/></svg></a><button class="theme-toggle" type="button" data-theme-toggle aria-label="Switch color theme" aria-pressed="false">Dark mode</button></div></div></header>`;
const footer = `<footer class="site-footer"><div class="footer-inner"><div class="footer-brand-lockup"><a class="brand" href="/" aria-label="${brand} home"><span class="brand-mark" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M5 18V6l7 8 7-8v12M5 6l7 4 7-4"/></svg></span><span class="brand-copy"><span class="brand-name" data-site-brand>${brand}</span><span class="brand-tagline">YOUR NEXT MOVE, IN FOCUS</span></span></a><p>Practical tools for your next career move. Your details stay in this browser.</p></div><nav aria-label="Footer navigation"><a href="/guides">Guides</a><a href="/about">About</a><a href="/contact">Contact</a><a href="/privacy">Privacy</a><a href="/terms">Terms</a></nav><p>Contact <a data-site-email href="mailto:${email}">${email}</a></p><div class="clear-data"><button type="button" data-clear-data>Clear my data</button><span data-clear-status aria-live="polite"></span></div><aside class="install-hint" data-install-hint hidden><span data-install-copy>Save this toolkit: bookmark it for later.</span><button type="button" data-install-app hidden>Install app</button><button type="button" data-dismiss-hint>Dismiss</button></aside></div><nav class="mobile-nav" aria-label="Quick navigation"><a data-nav="home" href="/"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m3 10 9-7 9 7v10h-6v-6H9v6H3z"/></svg><span>Home</span></a><a data-nav="apply" href="/resume"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 3h9l4 4v14H6zM14 3v5h5M9 12h7M9 16h7"/></svg><span>Apply</span></a><a data-nav="offer" href="/salary"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2v20M17 6H9a3 3 0 0 0 0 6h6a3 3 0 0 1 0 6H6"/></svg><span>Offer</span></a><a data-nav="switch" href="/my-job-switch"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h15l-3-3m4 13H5l3 3"/></svg><span>Switch</span></a></nav></footer>`;

await collect(root);
const routes = [];
for (const path of htmlFiles) {
  const rel = relative(root, path).replaceAll("\\", "/");
  const is404 = rel === "404.html";
  const route = rel === "index.html" ? "/" : `/${rel.replace(/\.html$/i, "")}`;
  if (!is404) routes.push(route);
  let html = await readFile(path, "utf8");
  if (["about.html", "contact.html", "privacy.html", "terms.html", "guides.html"].includes(rel) || rel.startsWith("guides/")) {
    html = html.replace(/<main>/i, '<main class="content-page">');
  }
  const title = html.match(/<title>([^<]*)<\/title>/i);
  if (!title) throw new Error(`Missing title in ${rel}`);
  const titleLabel = rel === "index.html" ? "Job preparation tools" : title[1].split("|")[0].trim();
  html = html.replace(title[0], `<title>${titleLabel} | ${brand}</title>`);
  html = html.replace(/<header\b[^>]*class="site-header"[^>]*>[\s\S]*?<\/header>/i, header);
  html = html.replace(/<footer\b[^>]*class="site-footer"[^>]*>[\s\S]*?<\/footer>/i, footer);
  html = html.replace(/(<span\b[^>]*\bdata-site-brand\b[^>]*>)[\s\S]*?(<\/span>)/gi, `$1${brand}$2`);
  html = html.replace(/<a\b(?=[^>]*\bdata-site-email\b)[^>]*>[\s\S]*?<\/a>/gi, `<a data-site-email href="mailto:${email}">${email}</a>`);
  html = html.replace(/href="\/index\.html(?=[#"])/gi, 'href="/');
  html = html.replace(/href="(\/[^"?#]+)\.html(?=[?#"])/gi, 'href="$1');
  if (!html.includes('/css/tokens.css')) html = html.replace('<link rel="stylesheet" href="/css/styles.css">', '<link rel="stylesheet" href="/css/tokens.css"><link rel="stylesheet" href="/css/styles.css">');
  if (!html.includes('rel="manifest"')) html = html.replace("</head>", '<link rel="manifest" href="/manifest.webmanifest">\n</head>');
  const adsMeta = `<meta name="google-adsense-account" content="${SITE.adsense}">`;
  const adsScript = `<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${SITE.adsense}" crossorigin="anonymous"></script>`;
  if (/<meta\s+name="google-adsense-account"[^>]*>/i.test(html)) html = html.replace(/<meta\s+name="google-adsense-account"[^>]*>/i, adsMeta);
  else html = html.replace("</head>", `${adsMeta}\n</head>`);
  const adsScriptPattern = /<script\s+async\s+src="https:\/\/pagead2\.googlesyndication\.com\/pagead\/js\/adsbygoogle\.js\?client=[^"]+"\s+crossorigin="anonymous"><\/script>/gi;
  html = html.replace(adsScriptPattern, "").replace("</head>", `${adsScript}\n</head>`);
  if (!is404) {
    const canonicalTag = `<link rel="canonical" href="${SITE.origin}${route}">`;
    if (/<link\s+rel="canonical"/i.test(html)) html = html.replace(/<link\s+rel="canonical"[^>]*>/i, canonicalTag);
    else html = html.replace("</head>", `${canonicalTag}\n</head>`);
  } else html = html.replace(/<link\s+rel="canonical"[^>]*>/i, "");
  html = html.replace(/^[\t ]+$/gm, "");
  await writeFile(path, html);
}

await writeFile(join(root, "sitemap.xml"), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${routes.sort().map((route) => `  <url><loc>${SITE.origin}${route}</loc></url>`).join("\n")}\n</urlset>\n`);
const robotsPath = join(root, "robots.txt");
let robots = await readFile(robotsPath, "utf8");
robots = robots.replace(/^Sitemap:.*$/m, `Sitemap: ${SITE.origin}/sitemap.xml`);
await writeFile(robotsPath, robots);
console.log(`Rendered ${htmlFiles.length} HTML pages with static brand, email, routes, metadata and app shell.`);
