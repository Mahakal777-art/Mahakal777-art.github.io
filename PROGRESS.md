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

- [x] Prepare root GitHub Pages URL `https://mahakal777-art.github.io/` and update extensionless canonicals, sitemap and robots from the Cloudflare origin.
- [x] Publish the static `/public` files from the public `mahakal777-art.github.io` repository using GitHub Pages Actions (no app build or runtime dependency).
- [x] Verify the live Pages URL and all sitemap routes with raw curl; provide the domain entry value for AdSense.

GitHub CLI is authenticated as `Mahakal777-art`; there is no existing root Pages repository. The user requested this move after showing AdSense rejecting the nested workers.dev URL and suggesting its parent host. Keep the existing Cloudflare deployment untouched while publishing GitHub Pages.


- 2026-12-22 deployment evidence: node tests passed 10/10 before publish. Public repository https://github.com/Mahakal777-art/Mahakal777-art.github.io was deployed by GitHub Actions run 50884934771, which succeeded. Raw curl returned HTTP 200 with zero redirects for all 23 extensionless sitemap URLs; each response contained its expected title, static contact email, and exact canonical. The ads.txt request returned HTTP 200 with the configured Google publisher record. A live browser check confirmed the homepage title, grouped tools, quick estimate controls, and visible contact email. Google AdSense review and approval are outside this verification.

## New work (2026-12-22): premium product redesign and relaunch

- [x] Phase 1: Audit current product, visual baseline, and user journeys; preserve formulas and establish the regression baseline.
- [x] Phase 2: Create the refined design system and shared shell across every route.
- [x] Phase 3: Rebuild the home experience around a crisp promise, one useful first action, and clear paths.
- [x] Phase 4: Polish calculators and offer tools with calm inputs, legible results, and helpful explanations.
- [x] Phase 5: Polish resume, cover letter, checklist, and job-switch journeys with return-worthy progress states.
- [x] Phase 6: Bring guides and trust pages into the same high-quality editorial experience.
- [x] Phase 7: Verify functionality, accessibility, keyboard use, responsive layouts, print, links, and console behavior.
- [x] Phase 8: Deploy to GitHub Pages and verify the live release and sitemap routes.

Design direction: editorial and precise, quiet confidence, strong typography, clear hierarchy, polished motion, useful personalization, and no fake metrics or testimonials. Keep plain HTML/CSS/vanilla ES modules, local-only data, and the current calculator formulas and expected values.

Phase 1 audit: the current live home opened successfully but led with a generic headline, undifferentiated tool cards, and no strong empty-state journey. Shared components felt like basic bordered panels, so the next pass prioritizes a distinct editorial hierarchy, calm motion, helpful wayfinding, and evidence-based continuation. Baseline `node --test tests/calculators.test.mjs tests/site.test.mjs` passed 10/10. Formula modules and expected numeric values are locked for this work.
Phase 2 complete: replaced the color/spacing token system, rebuilt the common header/footer and mobile dock, added route-aware navigation and theme labels, regenerated all 24 static HTML files, and kept all 10 targeted tests green.
Phase 3 complete: the home now opens on a clear promise and live salary estimate with practical presets, then guides visitors into Apply / Offer / Switch and a browser-local progress area. Browser review: 360px showed no horizontal overflow and exposed the initial estimate controls; after choosing ₹12L the live result was ₹85,387/month. At 1280px, the estimate and progress areas sat in a balanced two-column layout. The restored desktop preview filled its viewport; the temporary viewport override was reset.
Phase 4 complete: calculator panels received shared result/input styling and live updates for salary, notice and CTC; experience totals update as dates change. Browser checks confirmed ₹85,386.67 per month for ₹12L salary, ₹3,00,000 component sum and ₹13,20,000 after a 10% hike, 21 March 2027 for the notice date, and 3y 2m 5d for the experience example. Clearing a prior CTC result revealed a stale value, so UI state now returns to its prompt across calculators. Calculation modules and original expected values remain unchanged.
Phase 5 complete: resume steps retain live preview/completion, blank sections stay hidden, cover-letter recipient fields now appear in the preview, checklist progress updates, and the switch dashboard keeps the local timeline/data tools. Browser checks showed resume completion 2/10 with live name and summary preview, cover letter company/role rendering, and checklist progress moving 0/7 → 1/7 → 0/7. Test values were cleared afterwards. Empty resume print CSS is covered by a test; print-dialog rendering was attempted but could not be inspected in this browser.
Phase 6 complete: guide and trust pages use a narrower editorial reading measure and the shared shell; all eight original guides remain marked OWNER TO REVIEW.
Phase 7 complete with limits recorded: 15/15 Node tests pass; every public JS module passes `node --check`; 23/23 sitemap routes and `/ads.txt` return HTTP 200 locally with raw HTML, expected titles/email/canonicals, and no redirects; static links resolve. Mobile review at 360px covered home, salary, resume and guide pages; desktop review at 1280px covered home, salary and calculator split layout. Keyboard Tab reached a visible focus ring. Print CSS and hidden empty resume fields have regression coverage, but the browser print preview was not inspectable. Browser console logs and full PWA install/offline behavior are not available to verify in this environment.
Phase 8 complete: final GitHub Pages workflow run `50898009934` succeeded after adding `actions: read`. Raw `curl` (no JavaScript) returned HTTP 200 and zero redirects for all 23 live sitemap URLs; each had the expected title, static contact email, and exact extensionless canonical. `/ads.txt` returned HTTP 200 with the configured record. Live browser accessibility state showed the redesigned home and salary pages; the live ₹12,00,000 estimate displayed ₹85,386.67/month, and the test CTC was cleared after checking. Print preview, browser console logs, native app installation, and offline mode remain NOT VERIFIED.


## NaukriKit 2.0 implementation (2026-12-22)

- [x] Add browser-local job application tracker: company, role, location, work mode, annual CTC, stage, applied date, follow-up date, job URL and notes.
- [x] Add pipeline metrics, search, stage filter, status updates, deletion, JSON export/import with duplicate-ID protection.
- [x] Keep records local-only; no account, API, database, scraping, paid dependency or remote persistence.
- [x] Include application data in the existing full-data backup/import allowlist and service-worker offline shell.
- [x] Link tracker from homepage; add responsive page styles and shared static metadata/footer rendering.
- [x] Add unit/integration tests and a GitHub Actions Node test + syntax-check workflow.
- [ ] Verify final CI green and review rendered page at mobile/desktop widths before merge.
- [ ] Merge only after CI passes; Pages deployment remains main-branch workflow gated.
