# NaukriKit India build progress

- [x] Phase 1: Skeleton
- [x] Phase 2: Calculators
- [x] Phase 3: Tests
- [x] Phase 4: Resume and cover letter
- [x] Phase 5: Checklist and content
- [x] Phase 6: Verify
- [x] Phase 7: Deploy

## New work (2026-12-21)

- [x] A. Fix first: static brand/email, extensionless routes and canonicals, clean resume print output.
- [x] B. Redesign: new token-based responsive design, home and salary prototypes reviewed at 360px and 1280px, then applied across the site.
- [x] C. Reasons to return: local job-switch dashboard, calendar export, offer comparison, data import/export, and installable PWA with a conditional hint.
- [ ] D. Domain and AdSense: blocked until DOMAIN is supplied; EMAIL is `hemant@shivgangaconsulting.in` from the user.
- [ ] E. Verify: tests, deployment, curl of sitemap URLs and ads.txt, browser/viewport, offline and install checks.

## Notes

- Starting from an empty project folder on 2026-12-21.
- Phase status is updated only after its checks are complete.
- Phase 1 complete: responsive shared shell, home tool cards, 404 page and single brand/contact config are in `/public`.
- Phase 2 complete: pure experience, notice, salary and CTC calculators; labelled calculator pages; local-only form persistence and clear-data control.
- Phase 3 complete: `node --test` passes 6 tests, including every specified numeric/date case and overlap handling.
- Phase 4 complete: single-column resume preview/print and editable cover letter with copy/print are implemented; fields save locally.
- Phase 5 complete: browser-saved interview checklist, About/Contact/Privacy/Terms, three `OWNER TO REVIEW` guides, and robots/sitemap files are in place.
- Phase 6 complete: 6 Node tests pass; 16 public routes were opened at 360px with no horizontal overflow or console errors; calculator, resume, cover letter, checklist persistence, clear-data, and copy flows were exercised. Print preview itself could not be opened in the in-app browser and remains unverified.
- Phase 7 complete: Cloudflare login succeeded and `naukrikit` was deployed to `https://naukrikit.patilhemantt.workers.dev` (version `4b357a79-1519-480d-8230-c2f9124abf64`). Re-deployed after correcting the custom 404 filename and replacing provisional sitemap/robots hosts. Live checks returned custom 404 status 404, robots and sitemap status 200, and the sitemap contains the live host.
- New work is separate from the original seven completed phases. A–C will be completed before asking for the missing DOMAIN; D and E must wait for it.
- Phase A complete: `site.config.mjs` is the single brand/email/origin source and `scripts/render-site.mjs` writes brand and email into all 18 static HTML pages, extensionless links/canonicals and a matching sitemap/robots file. `tests/site.test.mjs` checks every public file for `{brand}`. The blank resume preview hides the empty contact and all empty sections; its name is blank and has no “Your Name” placeholder.
- Phase B complete: `public/css/tokens.css` is the design-token file. The responsive redesign includes grouped home tools and working quick salary estimate, desktop calculator layouts, compact mobile summary and expandable component bars, collapsible resume steps with filled-field progress, mobile quick nav, visible focus, dark mode and reduced-motion rules. The first mobile salary screenshot showed the full sticky breakdown covering inputs; moved bars below the form and kept only the summary sticky. Rechecked home/salary at 360px and 1280px: 360px home returned ₹85,387 monthly for ₹12,00,000 CTC, salary inputs remained visible, and 1280px showed the split layout. Browser console had no errors/warnings.
- Phase C complete: local job-switch dates/countdown, checklist progress and saved-resume status; `.ics` last-day reminders (7 and 1 day before); two-offer comparison; versioned JSON export/import including experience rows; manifest, 192px/512px PNG icons, versioned offline service worker and conditional install/bookmark hint. Browser checks showed 21 March 2027 for 21 December 2026 + 90 days, generated an `.ics` download, compared ₹10,00,000/₹12,00,000 CTC, and exported then imported the JSON file. Offline mode and native install UI remain unverified.
- Final local checks: `node --test` passes all 7 tests; `node work/check-local-routes.mjs` returned HTTP 200 without redirects for all 17 sitemap URLs and confirmed raw titles, static contact email, exact canonicals, and no internal `.html` links. No `{brand}` occurrences were found in `/public`. No calculator formula or expected test value changed.
- The redesign and feature additions are not deployed. DOMAIN remains a placeholder. The existing `workers.dev` deployment remains the older live version until the user chooses whether to keep that no-cost hostname or provide an owned custom domain. D and E are waiting on that choice.

## New work (2026-12-22): free-host release and 10 polish changes

User chose option 1: keep `https://naukrikit.patilhemantt.workers.dev`, retain `workers_dev: true`, and do not register or configure a paid custom domain. The real contact email remains `hemant@shivgangaconsulting.in`.

- [x] D. AdSense-ready setup on workers.dev: static account meta/script, exact `ads.txt`, privacy update, 8 original guides marked for owner review and extensionless metadata.
- [x] F. Ten polish changes: (1) quick estimate presets, (2) personal home progress card, (3) guide library, (4) salary visual breakdown, (5) offer comparison bars, (6) resume next-step coach, (7) checklist progress meter, (8) switch milestone timeline, (9) conditional install/bookmark hint, (10) user-controlled light/dark toggle and responsive micro-interactions.
- [x] E. Deployed to the existing free workers.dev host; verified every sitemap URL and `/ads.txt` with raw curl, checked live browser flows and 360px layout. Console logs, true offline mode and native install prompt remain NOT VERIFIED in this browser environment.

Do not add a custom domain, set `workers_dev` false, or add ad units. Keep calculator formulas and original expected values unchanged. Update this section as each phase completes.

- D and F completed on 2026-12-22. `node --test` passed 10/10; the 23 sitemap routes served locally with HTTP 200 and no redirects; JS syntax checks passed; no `{brand}` or `innerHTML` references were found in `/public`; no checked file exceeded 250 lines. At 360px the home estimate updated from the ₹12 lakh preset to ₹85,387/month, and the salary result stayed sticky; at 1280px the home and calculator showed their desktop layouts. Light/dark switching changed the theme tokens and visible colors. Browser install prompt and true offline-mode behavior still need live verification.
- E completed on 2026-12-22: `npx wrangler deploy` published version `90b23ea8-0bb3-4838-a348-9c6402a93343` at `https://naukrikit.patilhemantt.workers.dev`. Raw `curl` (without JavaScript) returned HTTP 200 and zero redirects for all 23 sitemap URLs; every body contained its expected `<title>`, static contact email and exact extensionless canonical. `/ads.txt` returned HTTP 200 and the expected Google publisher record. Live 360px home estimate returned ₹85,387/month for ₹12 lakh; salary page showed ₹85,386.67/month and a sticky result with no horizontal overflow; its expandable eight-row salary breakdown rendered bar widths (Basic 50%, HRA 20%, etc.). Live offer comparison for ₹10 lakh/₹12 lakh showed ₹71,121/₹85,387 monthly and a ₹14,266 difference. The resume starts at 0/10 with no placeholder name/empty sections. The live checklist showed 0/7 and all seven task labels; the switch dashboard showed its timeline, progress meters, JSON controls and disabled-until-date `.ics` action. NOT VERIFIED: browser console logs, actual browser offline mode, and native installation prompt/installation. The PWA manifest and service worker files are deployed, but this does not prove offline/install behavior.

## New work (2026-12-22): GitHub Pages root site for AdSense submission

- [ ] Prepare root GitHub Pages URL `https://mahakal777-art.github.io/` and update extensionless canonicals, sitemap and robots from the Cloudflare origin.
- [ ] Publish the static `/public` files from a public `mahakal777-art.github.io` repository using GitHub Pages Actions (no app build or runtime dependency).
- [ ] Verify the live Pages URL and all sitemap routes with raw curl; provide the domain entry value for AdSense.

GitHub CLI is authenticated as `Mahakal777-art`; there is no existing root Pages repository. The user requested this move after showing AdSense rejecting the nested workers.dev URL and suggesting its parent host. Keep the existing Cloudflare deployment untouched while publishing GitHub Pages.
