# Times Tables World — launch chain owed (as of 7 Dec 2026)

Repo is complete and committed locally. The following steps need Imad's signed-in Chrome / fleet accounts (standard chain — do not stall the build on them):

1. **GitHub repo** `imadu020/times-tables-world` — create (PAT cannot create repos; cloud-browser step), then push this repo (branch `main`).
2. **Cloudflare Pages** project `times-tables-world` — legacy flow, production branch `main`, framework None, build command EMPTY, output `/`. If the project name is not `times-tables-world`, update `BASE` in build.py and rebuild before pushing. Confirms the live URL https://times-tables-world.pages.dev.
3. **IndexNow** — key file `5e9d785d35b491231eb89fabb0cb7170.txt` is in the repo root; submit all sitemap URLs once live.
4. **GSC** property for the live domain + submit sitemap (verification meta already in every head — fleet account token). Note the five language sections live under one property as /en/ /pt/ /es/ /id/ /fr/ paths.
5. **Bing** Webmaster add/verify + sitemap (msvalidate meta already in head).
6. **GA4** property in account "Imad's Websites" (417567704) → add the gtag block at the marked placeholder in build.py `head()`, rebuild, push.
7. **Adsterra** registration (adult OFF; family-safe categories only — children's education site; Native unit only) → paste the Native invoke code into the single `"native"` slot in `assets/js/ads.js`, push.
   - **Ads status (20 Dec 2026, Imad ads order):** exactly ONE Native slot per page near the tool/result first screen (root: after language cards; language homes: below the quick-practice hero; table pages: right after the table; practice: below the practice box, never inside an active round; chart: between the 12×12 and 20×20 grids, hidden when printing; about: after the hero). Privacy pages + 404 are ad-free (no slot, no loader). Smartlink code removed entirely; NO popunder, NO social bar, no banners (the old page-top leader, page-bottom and in-content banner slots were removed). `build.py` asserts the slot counts on every build.
   - **Owed for ads:** (a) Adsterra site registration for the live domain; (b) Native unit creation — family-safe categories only; (c) paste the real Native invoke code into `assets/js/ads.js` `"native"` (currently EMPTY — no key exists and none was invented; the empty slot self-removes, so nothing shows until then); (d) verify the ad actually fills on PC + phone after pasting.
   - **Download pattern: NOT APPLICABLE** — the printable grids/tables are browser print (`window.print()`), not file downloads. No download button exists and none was invented; there is no download-step ad slot to wire.
8. **WebMint hub card** — add Times Tables World to webmintpk.pages.dev (next free card number) + fleet-directory entries on sibling sites at their next rebuild.
9. **60-day proof test** (from the research report): pass = strong GSC impressions growth in at least 2 of the 5 languages with per-table pages (e.g. "tabuada do 7") entering the top 20 → extend tables structure toward 100 and add worksheets. Fail = keep the engine, re-point effort at the language with the best impressions-per-page.
