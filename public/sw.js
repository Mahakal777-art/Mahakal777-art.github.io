const CACHE_NAME = "naukrikit-shell-v1.6.0";
const CORE_URLS = [
  "/", "/salary", "/notice", "/experience", "/ctc", "/resume", "/cover-letter", "/guides",
  "/checklist", "/applications", "/ats-checker", "/compare-offers", "/my-job-switch", "/about", "/contact", "/privacy",
  "/terms", "/guides/resume", "/guides/notice-period", "/guides/ctc-vs-in-hand",
  "/guides/salary-breakdown", "/guides/compare-offers", "/guides/overlapping-experience",
  "/guides/ctc-hike", "/guides/notice-buyout", "/404.html",
  "/css/tokens.css", "/css/styles.css", "/css/resume-builder.css", "/css/applications.css", "/css/ats-checker.css", "/favicon.svg", "/manifest.webmanifest",
  "/icons/app-192.png", "/icons/app-512.png", "/js/site.js", "/js/storage.js", "/js/resume-builder.mjs", "/js/applications.mjs", "/js/applications-ui.js", "/js/ats-checker.mjs", "/js/ats-checker-ui.js",
  "/js/home-ui.js", "/js/calculator-ui.js", "/js/resume-ui.js", "/js/cover-letter-ui.js",
  "/js/checklist-ui.js", "/js/compare-offers-ui.js", "/js/job-switch-ui.js",
  "/js/experience-ui.js", "/js/calc/ctc.mjs", "/js/calc/dates.mjs",
  "/js/calc/experience.mjs", "/js/calc/notice.mjs", "/js/calc/salary.mjs"
];
self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(CACHE_NAME).then((cache) => cache.addAll(CORE_URLS)));
  self.skipWaiting();
});
self.addEventListener("activate", (event) => {
  event.waitUntil(caches.keys().then((keys) => Promise.all(
    keys.filter((key) => key.startsWith("naukrikit-shell-") && key !== CACHE_NAME).map((key) => caches.delete(key))
  )).then(() => self.clients.claim()));
});
self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET" || new URL(request.url).origin !== self.location.origin) return;
  event.respondWith((async () => {
    const cached = await caches.match(request, { ignoreSearch: true });
    try {
      const response = await fetch(request);
      if (response.ok) {
        const cache = await caches.open(CACHE_NAME);
        cache.put(request, response.clone());
      }
      return response;
    } catch (error) {
      if (cached) return cached;
      if (request.mode === "navigate") return caches.match("/");
      throw error;
    }
  })());
});
