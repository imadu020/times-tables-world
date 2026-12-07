# Times Tables World — launch chain owed (as of 7 Dec 2026)

Repo is complete and committed locally. The following steps need Imad's signed-in Chrome / fleet accounts (standard chain — do not stall the build on them):

1. **GitHub repo** `imadu020/times-tables-world` — create (PAT cannot create repos; cloud-browser step), then push this repo (branch `main`).
2. **Cloudflare Pages** project `times-tables-world` — legacy flow, production branch `main`, framework None, build command EMPTY, output `/`. If the project name is not `times-tables-world`, update `BASE` in build.py and rebuild before pushing. Confirms the live URL https://times-tables-world.pages.dev.
3. **IndexNow** — key file `5e9d785d35b491231eb89fabb0cb7170.txt` is in the repo root; submit all sitemap URLs once live.
4. **GSC** property for the live domain + submit sitemap (verification meta already in every head — fleet account token). Note the five language sections live under one property as /en/ /pt/ /es/ /id/ /fr/ paths.
5. **Bing** Webmaster add/verify + sitemap (msvalidate meta already in head).
6. **GA4** property in account "Imad's Websites" (417567704) → add the gtag block at the marked placeholder in build.py `head()`, rebuild, push.
7. **Adsterra** registration (adult OFF; family-safe categories only — children's education site; Native + 300×250 + 728×90 + Smartlink) → paste invoke keys into `assets/js/ads.js` slots + add the labelled Smartlink to the footer in build.py, rebuild, push.
8. **WebMint hub card** — add Times Tables World to webmintpk.pages.dev (next free card number) + fleet-directory entries on sibling sites at their next rebuild.
9. **60-day proof test** (from the research report): pass = strong GSC impressions growth in at least 2 of the 5 languages with per-table pages (e.g. "tabuada do 7") entering the top 20 → extend tables structure toward 100 and add worksheets. Fail = keep the engine, re-point effort at the language with the best impressions-per-page.
